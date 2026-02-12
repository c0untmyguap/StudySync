import React, { useEffect, useState } from "react";
import axios from "axios";

interface ConflictItem {
  class1: { course: string };
  class2: { course: string };
}

export default function Conflicts() {
  const [conflicts, setConflicts] = useState<ConflictItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/conflicts")
      .then((res) => setConflicts(res.data.conflicts || []))
      .catch((err) => console.error("Conflict fetch error:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p>Checking for conflicts...</p>;
  }

  return (
    <div>
      <h2>Schedule Conflicts</h2>
      {conflicts.length === 0 ? (
        <p>No conflicts 🎉</p>
      ) : (
        <ul>
          {conflicts.map((c, idx) => (
            <li key={idx}>
              {c.class1.course} overlaps with {c.class2.course}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
