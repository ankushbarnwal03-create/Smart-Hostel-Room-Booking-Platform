import { useState } from "react";

export default function RoomGrid({ rooms }) {
  const [type, setType] = useState("all");
  const shown = type === "all" ? rooms : rooms.filter((r) => r.type === type);

  return (
    <div className="box">
      <div className="toolbar">
        <h2>Rooms</h2>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">Sabhi types</option>
          <option value="single">Single</option>
          <option value="double">Double</option>
          <option value="triple">Triple</option>
        </select>
      </div>

      <div className="room-grid">
        {shown.map((r) => {
          const percent = Math.round((r.occupied / r.beds) * 100);
          return (
            <div className={`room-card ${r.full ? "full" : ""}`} key={r.id}>
              <div className="room-head">
                <strong>Room {r.number}</strong>
                <span className={`badge ${r.full ? "badge-red" : "badge-green"}`}>
                  {r.full ? "Full" : `${r.free} free`}
                </span>
              </div>
              <p>
                Floor {r.floor} · {r.type} · Rs {r.fee}/month
              </p>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${percent}%` }} />
              </div>
              <small>
                {r.occupied} / {r.beds} beds bhare hain
              </small>
            </div>
          );
        })}
      </div>
    </div>
  );
}
