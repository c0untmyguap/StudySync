import pandas as pd

# Internal schedule list
schedule = []

# ---------------- Core Functions ----------------
def add_class(course_name, day, start_time, end_time, location):
    schedule.append({
        "course": course_name,
        "day": day,
        "start": start_time,
        "end": end_time,
        "location": location
    })

def view_schedule():
    return sorted(schedule, key=lambda x: (x["day"], x["start"]))

def import_schedule_from_excel(file_path):
    df = pd.read_excel(file_path)
    for _, row in df.iterrows():
        add_class(
            row["Course"],
            row["Day"],
            row["Start Time"],
            row["End Time"],
            row["Location"]
        )

def check_conflicts():
    conflicts = []
    sorted_sched = view_schedule()
    for i in range(len(sorted_sched) - 1):
        curr = sorted_sched[i]
        next_cls = sorted_sched[i + 1]
        if curr["day"] == next_cls["day"] and curr["end"] > next_cls["start"]:
            conflicts.append((curr, next_cls))
    return conflicts

# ---------------- Persistence ----------------
def save_schedule(file_path="schedule.csv"):
    df = pd.DataFrame(schedule)
    df.to_csv(file_path, index=False)

def load_schedule(file_path="schedule.csv"):
    df = pd.read_csv(file_path)
    for _, row in df.iterrows():
        add_class(row["course"], row["day"], row["start"], row["end"], row["location"])

# ---------------- Analytics ----------------
def total_hours_per_course():
    df = pd.DataFrame(schedule)
    hours = {}
    for _, row in df.iterrows():
        start = pd.to_datetime(row["start"])
        end = pd.to_datetime(row["end"])
        duration = (end - start).seconds / 3600
        hours[row["course"]] = hours.get(row["course"], 0) + duration
    return hours

def busiest_day():
    df = pd.DataFrame(schedule)
    day_hours = {}
    for _, row in df.iterrows():
        start = pd.to_datetime(row["start"])
        end = pd.to_datetime(row["end"])
        duration = (end - start).seconds / 3600
        day_hours[row["day"]] = day_hours.get(row["day"], 0) + duration
    return {"day": max(day_hours, key=day_hours.get), "hours": day_hours}

# ---------------- Progress & Trends ----------------
def get_total_weekly_hours():
    """Calculate total weekly study hours"""
    hours_dict = total_hours_per_course()
    return sum(hours_dict.values())

def get_course_completion_progress():
    """Estimate course completion progress based on hours"""
    hours_dict = total_hours_per_course()
    # Assume typical course needs ~45 hours of study
    RECOMMENDED_HOURS = 45
    progress = {}
    for course, hours in hours_dict.items():
        percentage = min((hours / RECOMMENDED_HOURS) * 100, 100)
        progress[course] = {
            "hours": hours,
            "percentage": round(percentage, 1),
            "remaining": max(0, RECOMMENDED_HOURS - hours)
        }
    return progress

def get_daily_breakdown():
    """Get hours breakdown by day"""
    df = pd.DataFrame(schedule)
    if df.empty:
        return {}
    
    day_breakdown = {}
    for _, row in df.iterrows():
        start = pd.to_datetime(row["start"])
        end = pd.to_datetime(row["end"])
        duration = (end - start).seconds / 3600
        day = row["day"]
        if day not in day_breakdown:
            day_breakdown[day] = {"hours": 0, "classes": 0}
        day_breakdown[day]["hours"] += duration
        day_breakdown[day]["classes"] += 1
    return day_breakdown

# ---------------- Study Recommendations ----------------
def get_study_recommendations():
    """Generate personalized study recommendations"""
    recommendations = []
    
    hours_dict = total_hours_per_course()
    total_hours = sum(hours_dict.values())
    conflicts = check_conflicts()
    day_breakdown = get_daily_breakdown()
    
    # Recommendation 1: Break duration
    if total_hours > 0:
        avg_session = total_hours / len(hours_dict) if hours_dict else 0
        if avg_session > 3:
            recommendations.append({
                "type": "break_duration",
                "message": "Consider taking 15-minute breaks every 90 minutes of study",
                "priority": "high"
            })
    
    # Recommendation 2: Study sessions per day
    if len(day_breakdown) > 0:
        avg_classes_per_day = sum(d["classes"] for d in day_breakdown.values()) / len(day_breakdown)
        if avg_classes_per_day > 4:
            recommendations.append({
                "type": "study_sessions",
                "message": "You have many classes per day. Consider grouping study sessions by subject",
                "priority": "high"
            })
    
    # Recommendation 3: Workload warnings
    if day_breakdown:
        busiest = max(day_breakdown.items(), key=lambda x: x[1]["hours"])
        if busiest[1]["hours"] > 8:
            recommendations.append({
                "type": "workload_warning",
                "message": f"Heavy workload detected on {busiest[0]} ({busiest[1]['hours']:.1f} hours). Schedule recovery time.",
                "priority": "high"
            })
    
    # Recommendation 4: Schedule efficiency
    if conflicts:
        recommendations.append({
            "type": "schedule_conflict",
            "message": f"Warning: {len(conflicts)} scheduling conflicts detected. Review your timetable.",
            "priority": "critical"
        })
    else:
        recommendations.append({
            "type": "schedule_efficiency",
            "message": "No scheduling conflicts! Your schedule is well-organized.",
            "priority": "low"
        })
    
    # Recommendation 5: Free time blocks
    if day_breakdown:
        light_days = [day for day, info in day_breakdown.items() if info["hours"] < 4]
        if light_days:
            recommendations.append({
                "type": "free_time",
                "message": f"Good news! {', '.join(light_days)} have lighter schedules - ideal for deep study sessions.",
                "priority": "medium"
            })
    
    return recommendations

def get_study_plan():
    """Generate a weekly study plan"""
    hours_dict = total_hours_per_course()
    day_breakdown = get_daily_breakdown()
    
    plan = {
        "weekly_target": round(sum(hours_dict.values()), 1),
        "recommended_daily_study": round(sum(hours_dict.values()) / 5, 1),  # Assume 5 study days
        "courses": hours_dict,
        "daily_schedule": day_breakdown,
        "focus_areas": [
            {"course": course, "hours": hours, "suggested_sessions": max(1, int(hours / 1.5))}
            for course, hours in sorted(hours_dict.items(), key=lambda x: x[1], reverse=True)[:3]
        ]
    }
    return plan

