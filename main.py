import os
from fastapi import FastAPI, Query
from pydantic import BaseModel
from openai import OpenAI
from schedule_sync import (
    add_class, view_schedule, check_conflicts,
    save_schedule, load_schedule,
    total_hours_per_course, busiest_day,
    get_total_weekly_hours, get_course_completion_progress,
    get_daily_breakdown, get_study_recommendations, get_study_plan
)
from google_calendar_sync import GoogleCalendarManager
from fastapi.middleware.cors import CORSMiddleware

# ---------- App Setup ----------
app = FastAPI()

# ✅ Allow frontend (React) to call backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",   # React (CRA)
        "http://localhost:5173",   # React (Vite)
        "http://localhost:8080",   # Vite default dev port
        "http://localhost:8081",   # Alternative dev port
        "http://localhost:8082",   # Current frontend port
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ Initialize OpenAI client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# ✅ Initialize Google Calendar Manager
google_calendar_manager = GoogleCalendarManager()
# ---------- Root + Health ----------
@app.get("/")
def root():
    return {"message": "Hello StudySync"}

@app.get("/ping")
def ping():
    return {"status": "Backend is up and running"}

# ---------- Models ----------
class ClassItem(BaseModel):
    course: str
    day: str
    start: str
    end: str
    location: str

# ---------- Schedule Endpoints ----------
@app.get("/schedule")
def get_schedule():
    return {"schedule": view_schedule()}

@app.post("/add_class")
def add_class_endpoint(item: ClassItem):
    add_class(item.course, item.day, item.start, item.end, item.location)
    return {"message": "Class added successfully"}

@app.get("/conflicts")
def get_conflicts():
    conflicts = check_conflicts()
    formatted = [{"class1": c1, "class2": c2} for c1, c2 in conflicts]
    return {"conflicts": formatted}

# ---------- Analytics Endpoints ----------
@app.get("/analytics/hours")
def get_hours():
    hours_dict = total_hours_per_course()
    courses = list(hours_dict.keys())
    hours = list(hours_dict.values())
    return {"courses": courses, "hours": hours}

@app.get("/analytics/busiest_day")
def get_busiest_day_endpoint():
    result = busiest_day()
    if isinstance(result, tuple) and len(result) == 2:
        day, hours = result
        return {"day": day, "hours": hours}
    elif isinstance(result, dict) and result:
        day, hours = list(result.items())[0]
        return {"day": day, "hours": hours}
    return {"day": None, "hours": 0}   # ✅ safe fallback

# ---------- Progress & Trends Endpoints ----------
@app.get("/progress/weekly_hours")
def get_weekly_hours():
    return {"total_weekly_hours": get_total_weekly_hours()}

@app.get("/progress/course_completion")
def get_course_completion():
    return {"courses": get_course_completion_progress()}

@app.get("/progress/daily_breakdown")
def get_daily_breakdown_endpoint():
    return {"daily_breakdown": get_daily_breakdown()}

# ---------- Study Recommendations Endpoints ----------
@app.get("/recommendations/suggestions")
def get_suggestions():
    return {"recommendations": get_study_recommendations()}

@app.get("/recommendations/study_plan")
def get_study_plan_endpoint():
    return get_study_plan()

# ---------- LLM Endpoints (using gpt-4o-mini) ----------
@app.get("/llm/insights")
def get_insights():
    schedule = view_schedule()
    conflicts = check_conflicts()
    prompt = f"Analyze this schedule: {schedule}. Conflicts: {conflicts}. Provide insights."
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}]
    )
    return {"insights": response.choices[0].message.content}

@app.get("/llm/query")
def query_llm(question: str = Query(...)):
    schedule = view_schedule()
    prompt = f"Schedule: {schedule}. Question: {question}"
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}]
    )
    return {"answer": response.choices[0].message.content}

@app.get("/llm/study_plan")
def get_study_plan():
    schedule = view_schedule()
    hours = total_hours_per_course()
    prompt = f"Create a personalized weekly study plan based on this schedule: {schedule} and workload: {hours}."
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}]
    )
    return {"plan": response.choices[0].message.content}

@app.get("/llm/progress")
def get_progress():
    schedule = view_schedule()
    hours = total_hours_per_course()
    busiest = busiest_day()
    prompt = f"Compare this week's schedule and workload: {schedule}, {hours}, busiest day: {busiest}. Provide a progress update."
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}]
    )
    return {"progress": response.choices[0].message.content}

# ---------- Google Calendar Integration ----------
@app.get("/auth/google/url")
def get_google_auth_url():
    """Get OAuth authorization URL for Google Calendar"""
    try:
        auth_url, state = google_calendar_manager.get_auth_url()
        return {"auth_url": auth_url, "state": state}
    except FileNotFoundError as e:
        return {"error": str(e), "message": "Please set up Google credentials first"}

@app.get("/auth/google/callback")
def google_auth_callback(code: str = Query(...), state: str = Query(None)):
    """Handle Google OAuth callback"""
    try:
        user_id = "default_user"  # In production, get from session/token
        creds = google_calendar_manager.get_credentials(user_id, auth_code=code)
        if creds:
            return {"message": "Successfully authenticated with Google Calendar", "user_id": user_id}
        else:
            return {"error": "Failed to authenticate"}
    except Exception as e:
        return {"error": str(e)}

@app.post("/calendar/sync/push")
def sync_to_google_calendar():
    """Push current StudySync schedule to Google Calendar"""
    try:
        user_id = "default_user"  # In production, get from session/token
        schedule = view_schedule()
        
        if not schedule:
            return {"message": "No classes to sync", "events_created": 0}
        
        event_ids = google_calendar_manager.push_schedule_to_calendar(user_id, schedule)
        return {
            "message": f"Successfully synced {len(event_ids)} events to Google Calendar",
            "events_created": len(event_ids),
            "event_ids": event_ids
        }
    except ValueError as e:
        return {"error": str(e), "message": "Please authenticate with Google Calendar first"}
    except Exception as e:
        return {"error": str(e)}

@app.post("/calendar/sync/pull")
def sync_from_google_calendar():
    """Pull events from Google Calendar into StudySync"""
    try:
        user_id = "default_user"  # In production, get from session/token
        schedule = google_calendar_manager.pull_schedule_from_calendar(user_id)
        
        # Add pulled classes to StudySync schedule
        for class_info in schedule:
            add_class(
                class_info['course'],
                class_info['day'],
                class_info['start'],
                class_info['end'],
                class_info['location']
            )
        
        return {
            "message": f"Successfully imported {len(schedule)} events from Google Calendar",
            "events_imported": len(schedule),
            "schedule": schedule
        }
    except ValueError as e:
        return {"error": str(e), "message": "Please authenticate with Google Calendar first"}
    except Exception as e:
        return {"error": str(e)}

@app.post("/calendar/sync/clear")
def clear_google_calendar_events():
    """Clear all StudySync events from Google Calendar"""
    try:
        user_id = "default_user"  # In production, get from session/token
        deleted_count = google_calendar_manager.clear_studysync_events(user_id)
        return {
            "message": f"Successfully deleted {deleted_count} events from Google Calendar",
            "events_deleted": deleted_count
        }
    except ValueError as e:
        return {"error": str(e), "message": "Please authenticate with Google Calendar first"}
    except Exception as e:
        return {"error": str(e)}

@app.get("/calendar/status")
def get_calendar_sync_status():
    """Check Google Calendar connection status"""
    try:
        user_id = "default_user"
        creds = google_calendar_manager.get_credentials(user_id)
        if creds:
            return {"connected": True, "message": "Connected to Google Calendar"}
        else:
            return {"connected": False, "message": "Not connected to Google Calendar"}
    except Exception as e:
        return {"connected": False, "message": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
