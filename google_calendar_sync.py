import os
import json
from datetime import datetime, timedelta
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google_auth_httplib2 import AuthorizedHttp
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

# Google Calendar API scopes
SCOPES = ['https://www.googleapis.com/auth/calendar']

# Store for user tokens (in production, use database)
user_tokens = {}

class GoogleCalendarManager:
    def __init__(self, credentials_file='google_credentials.json'):
        self.credentials_file = credentials_file
        self.service = None
    
    def get_credentials(self, user_id, auth_code=None, redirect_uri='http://localhost:8000/auth/google/callback'):
        """
        Get or create Google OAuth credentials for a user
        
        Args:
            user_id: Unique identifier for the user
            auth_code: Authorization code from OAuth flow
            redirect_uri: Redirect URI for OAuth callback
        
        Returns:
            Credentials object if successful, None otherwise
        """
        if not os.path.exists(self.credentials_file):
            raise FileNotFoundError(f"{self.credentials_file} not found. Please download it from Google Cloud Console.")
        
        # If user already has token, use it
        if user_id in user_tokens:
            creds = Credentials.from_authorized_user_info(user_tokens[user_id], SCOPES)
            if creds.expired and creds.refresh_token:
                creds.refresh(Request())
                user_tokens[user_id] = json.loads(creds.to_json())
            return creds
        
        # If auth_code provided, exchange for token
        if auth_code:
            flow = InstalledAppFlow.from_client_secrets_file(
                self.credentials_file, SCOPES, redirect_uri=redirect_uri
            )
            creds = flow.fetch_token(code=auth_code)
            user_tokens[user_id] = creds
            return Credentials.from_authorized_user_info(creds, SCOPES)
        
        return None
    
    def create_auth_flow(self, redirect_uri='http://localhost:8000/auth/google/callback'):
        """Create OAuth flow for user authorization"""
        flow = InstalledAppFlow.from_client_secrets_file(
            self.credentials_file, SCOPES, redirect_uri=redirect_uri
        )
        return flow
    
    def build_service(self, creds):
        """Build Google Calendar service with credentials"""
        return build('calendar', 'v3', credentials=creds)
    
    def push_schedule_to_calendar(self, user_id, schedule, calendar_id='primary'):
        """
        Push StudySync schedule to Google Calendar
        
        Args:
            user_id: User identifier
            schedule: List of class dictionaries with course, day, start, end, location
            calendar_id: Google Calendar ID (default: primary)
        
        Returns:
            List of created event IDs
        """
        creds = self.get_credentials(user_id)
        if not creds:
            raise ValueError("User not authenticated with Google Calendar")
        
        service = self.build_service(creds)
        created_events = []
        
        # Define day mapping (assuming schedule uses full day names)
        days_map = {
            'Monday': 0, 'Tuesday': 1, 'Wednesday': 2, 'Thursday': 3,
            'Friday': 4, 'Saturday': 5, 'Sunday': 6
        }
        
        # Get next Monday as reference date
        today = datetime.now()
        monday = today - timedelta(days=today.weekday())
        
        for class_info in schedule:
            try:
                course = class_info.get('course', 'Class')
                day = class_info.get('day', '')
                start_time = class_info.get('start', '09:00')
                end_time = class_info.get('end', '10:00')
                location = class_info.get('location', '')
                
                # Calculate event date
                if day in days_map:
                    day_offset = days_map[day]
                    event_date = monday + timedelta(days=day_offset)
                else:
                    event_date = monday
                
                # Parse times and create datetime objects
                start_dt = datetime.strptime(f"{event_date.date()} {start_time}", "%Y-%m-%d %H:%M")
                end_dt = datetime.strptime(f"{event_date.date()} {end_time}", "%Y-%m-%d %H:%M")
                
                # Create event
                event = {
                    'summary': course,
                    'location': location,
                    'start': {'dateTime': start_dt.isoformat(), 'timeZone': 'UTC'},
                    'end': {'dateTime': end_dt.isoformat(), 'timeZone': 'UTC'},
                    'description': f'StudySync: {course} class',
                    'reminders': {
                        'useDefault': True,
                    },
                }
                
                # Insert event
                created_event = service.events().insert(
                    calendarId=calendar_id, body=event
                ).execute()
                
                created_events.append(created_event['id'])
                print(f"Event created: {created_event['summary']} - {created_event['id']}")
            
            except Exception as e:
                print(f"Error creating event for {class_info}: {str(e)}")
        
        return created_events
    
    def pull_schedule_from_calendar(self, user_id, calendar_id='primary', max_results=50):
        """
        Pull events from Google Calendar into StudySync format
        
        Args:
            user_id: User identifier
            calendar_id: Google Calendar ID (default: primary)
            max_results: Maximum number of events to fetch
        
        Returns:
            List of schedule items in StudySync format
        """
        creds = self.get_credentials(user_id)
        if not creds:
            raise ValueError("User not authenticated with Google Calendar")
        
        service = self.build_service(creds)
        schedule = []
        
        try:
            # Get events from this week onwards
            now = datetime.utcnow().isoformat() + 'Z'
            
            events_result = service.events().list(
                calendarId=calendar_id,
                timeMin=now,
                maxResults=max_results,
                singleEvents=True,
                orderBy='startTime',
                q='StudySync'  # Only pull StudySync events
            ).execute()
            
            events = events_result.get('items', [])
            
            # Convert to StudySync format
            for event in events:
                if 'dateTime' not in event.get('start', {}):
                    continue  # Skip all-day events
                
                start_dt = datetime.fromisoformat(event['start']['dateTime'].replace('Z', '+00:00'))
                end_dt = datetime.fromisoformat(event['end']['dateTime'].replace('Z', '+00:00'))
                
                # Map day number to day name
                day_names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
                day_name = day_names[start_dt.weekday()]
                
                schedule_item = {
                    'course': event.get('summary', 'Class'),
                    'day': day_name,
                    'start': start_dt.strftime('%H:%M'),
                    'end': end_dt.strftime('%H:%M'),
                    'location': event.get('location', ''),
                    'google_event_id': event['id']
                }
                
                schedule.append(schedule_item)
        
        except HttpError as e:
            print(f"Error pulling events: {str(e)}")
        
        return schedule
    
    def clear_studysync_events(self, user_id, calendar_id='primary'):
        """
        Clear all StudySync events from Google Calendar
        
        Args:
            user_id: User identifier
            calendar_id: Google Calendar ID
        
        Returns:
            Number of events deleted
        """
        creds = self.get_credentials(user_id)
        if not creds:
            raise ValueError("User not authenticated with Google Calendar")
        
        service = self.build_service(creds)
        deleted_count = 0
        
        try:
            # Get all StudySync events
            now = (datetime.utcnow() - timedelta(days=365)).isoformat() + 'Z'
            
            events_result = service.events().list(
                calendarId=calendar_id,
                timeMin=now,
                q='StudySync',
                showDeleted=False
            ).execute()
            
            events = events_result.get('items', [])
            
            # Delete each event
            for event in events:
                try:
                    service.events().delete(
                        calendarId=calendar_id,
                        eventId=event['id']
                    ).execute()
                    deleted_count += 1
                except HttpError as e:
                    print(f"Error deleting event {event['id']}: {str(e)}")
        
        except HttpError as e:
            print(f"Error fetching events: {str(e)}")
        
        return deleted_count
    
    def get_auth_url(self, state=''):
        """
        Get OAuth authorization URL for user to visit
        
        Args:
            state: Optional state parameter for CSRF protection
        
        Returns:
            Authorization URL
        """
        flow = self.create_auth_flow()
        auth_url, state = flow.authorization_url(
            access_type='offline',
            include_granted_scopes='true',
            state=state
        )
        return auth_url, state
