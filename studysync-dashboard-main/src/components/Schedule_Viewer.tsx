import React, { useEffect, useState } from "react";
import axios from "axios";

function Schedule() {
  const [schedule, setSchedule] = useState([]);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/schedule")
      .then(res => setSchedule(res.data.schedule))
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <h2>My Schedule</h2>
      <ul>
        {schedule.map((cls, idx) => (
          <li key={idx}>
            {cls.course} — {cls.day} {cls.start}-{cls.end} @ {cls.location}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Schedule;
