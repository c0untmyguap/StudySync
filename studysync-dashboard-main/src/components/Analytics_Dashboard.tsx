import React, { useEffect, useState } from "react";
import axios from "axios";

function Analytics() {
  const [courses, setCourses] = useState<string[]>([]);
  const [hours, setHours] = useState<number[]>([]);
  const [busiest, setBusiest] = useState<{ day: string; hours: number } | null>(null);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/analytics/hours")
      .then(res => {
        setCourses(res.data.courses || []);
        setHours(res.data.hours || []);
      })
      .catch(err => console.error("Hours error:", err));

    axios.get("http://127.0.0.1:8000/analytics/busiest_day")
      .then(res => setBusiest(res.data))
      .catch(err => console.error("Busiest day error:", err));
  }, []);

  return (
    <div>
      <h2>Analytics</h2>

      <h3>Total Hours per Course</h3>
      {courses.length > 0 ? (
        <ul>
          {courses.map((course, idx) => (
            <li key={idx}>{course}: {hours[idx]} hrs</li>
          ))}
        </ul>
      ) : (
        <p>No data available</p>
      )}

      <h3>Busiest Day</h3>
      {busiest ? (
        <p>{busiest.day} — {busiest.hours} hrs</p>
      ) : (
        <p>No data available</p>
      )}
    </div>
  );
}

export default Analytics;
