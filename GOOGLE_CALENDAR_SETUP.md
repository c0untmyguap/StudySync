# Google Calendar API Setup Guide for StudySync

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Sign in with your Google account
3. Click the project dropdown at the top
4. Click "NEW PROJECT"
5. Enter project name: "StudySync"
6. Click "CREATE"

---

## Step 2: Enable Google Calendar API

1. In Google Cloud Console, go to **APIs & Services** > **Library**
2. Search for "Google Calendar API"
3. Click on it and press **ENABLE**
4. Wait for it to enable

---

## Step 3: Create OAuth 2.0 Credentials

1. Go to **APIs & Services** > **Credentials**
2. Click **+ CREATE CREDENTIALS** > **OAuth client ID**
3. If prompted, configure the OAuth consent screen first:
   - Click "CONFIGURE CONSENT SCREEN"
   - Select "External" user type
   - Fill in app details:
     - **App name**: StudySync
     - **User support email**: your-email@gmail.com
     - **Developer contact**: your-email@gmail.com
   - Click **SAVE AND CONTINUE**
   - On "Scopes" page, click **ADD OR REMOVE SCOPES**
   - Search for and add: `https://www.googleapis.com/auth/calendar`
   - Click **UPDATE** then **SAVE AND CONTINUE**
   - On "Test users" page, add your Gmail address
   - Click **SAVE AND CONTINUE**

4. Back to Credentials, click **+ CREATE CREDENTIALS** > **OAuth client ID**
5. Choose **Desktop application**
6. Click **CREATE**

---

## Step 4: Download Credentials

1. Find your newly created OAuth 2.0 Client ID in the credentials list
2. Click the download button (↓) next to it
3. Save the JSON file as **`google_credentials.json`** in your StudySync root folder:
   ```
   c:\Users\veerm\StudySync\google_credentials.json
   ```

---

## Step 5: Update Backend Configuration

The Google Calendar integration is ready! The API endpoints are:

### Authentication
- `GET /auth/google/url` - Get OAuth login URL
- `GET /auth/google/callback?code=...` - Handle OAuth callback

### Calendar Sync Operations
- `POST /calendar/sync/push` - Push StudySync schedule to Google Calendar
- `POST /calendar/sync/pull` - Import events from Google Calendar
- `POST /calendar/sync/clear` - Clear StudySync events from Google Calendar
- `GET /calendar/status` - Check connection status

---

## Step 6: Configure CORS for OAuth Flow (if needed)

If using OAuth flow in browser, update your allowed origins in `main.py`:

```python
allow_origins=[
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:8080",
    "http://localhost:8081",
    "http://localhost:8082",
    # Add your production domain here
],
```

---

## How It Works

### First-Time Setup
1. User clicks "Connect to Google Calendar" on frontend
2. Frontend redirects to `/auth/google/url`
3. User sees Google login screen
4. User authorizes StudySync to access their calendar
5. User is redirected to `/auth/google/callback?code=...`
6. Backend exchanges code for access tokens
7. User is authenticated!

### Syncing Schedule
1. User can push StudySync schedule to Google Calendar:
   - All classes appear as events in their primary calendar
   - Events titled with course name
   - Location and time preserved
   - Reminders enabled

2. User can pull from Google Calendar:
   - StudySync imports events tagged with "StudySync"
   - Automatic schedule update
   - No manual entry needed

### Keeping Everything Synced
- Manual push: `POST /calendar/sync/push`
- Manual pull: `POST /calendar/sync/pull`
- Auto-sync: (Can be implemented with background jobs)
- Clear all: `POST /calendar/sync/clear`

---

## Frontend Integration

Add this to your frontend (we'll do this next):

```tsx
// Calendar Settings Button
<button onClick={connectGoogleCalendar}>
  Connect to Google Calendar
</button>

// After connecting
<button onClick={syncToCalendar}>
  📅 Sync to Google Calendar (Push)
</button>

<button onClick={importFromCalendar}>
  📅 Import from Google Calendar (Pull)
</button>
```

---

## Troubleshooting

### Error: "google_credentials.json not found"
- Download credentials JSON from Google Cloud Console
- Save as `google_credentials.json` in StudySync root folder

### Error: "Invalid credentials"
- Make sure OAuth consent screen is configured
- Check that Calendar API is enabled
- Ensure credentials are for Desktop application

### Error: "Redirect URI mismatch"
- Add `http://localhost:8000/auth/google/callback` in authorized redirect URIs
- Go to Credentials > Edit OAuth 2.0 Client > Authorized redirect URIs

### Error: "Token expired"
- Tokens automatically refresh
- If still failing, user needs to re-authenticate

---

## Security Notes

⚠️ **Important for Production:**
- Store `google_credentials.json` in environment variables
- Use database for user tokens (not in-memory)
- Implement proper session management
- Use HTTPS for all OAuth flows
- Implement CSRF protection
- Add rate limiting
- Regular security audits

**Current Setup (Development):**
- Tokens stored in memory (lost on restart)
- Single "default_user"
- HTTP only (localhost)

---

## Environment Setup

Create a `.env` file in StudySync root:

```env
OPENAI_API_KEY=your-openai-key
GOOGLE_CREDENTIALS_FILE=google_credentials.json
```

---

## Testing the Integration

### Test Push Sync
```bash
curl -X POST http://localhost:8000/calendar/sync/push
```

### Test Pull Sync
```bash
curl -X POST http://localhost:8000/calendar/sync/pull
```

### Check Status
```bash
curl http://localhost:8000/calendar/status
```

---

## Next Steps

1. ✅ Install dependencies
2. ✅ Create Google Cloud project
3. ✅ Enable Calendar API
4. ✅ Download credentials
5. ⏳ Add frontend buttons for Google Calendar integration
6. ⏳ Test OAuth flow
7. ⏳ Test sync operations

