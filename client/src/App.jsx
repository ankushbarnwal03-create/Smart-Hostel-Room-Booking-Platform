import { useEffect, useState, useCallback } from "react";
import "./App.css";
import { api } from "./api.js";
import RoomGrid from "./components/RoomGrid.jsx";
import BookingForm from "./components/BookingForm.jsx";
import MyBookings from "./components/MyBookings.jsx";

const TABS = [
  { key: "rooms", label: "Rooms" },
  { key: "book", label: "Book Room" },
  { key: "mine", label: "My Bookings" },
];

export default function App() {
  const [tab, setTab] = useState("rooms");
  const [rooms, setRooms] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  // Rooms aur stats dono ek saath load karna
  const refresh = useCallback(async () => {
    try {
      const [roomData, statData] = await Promise.all([api.getRooms(), api.getStats()]);
      setRooms(roomData);
      setStats(statData);
      setError("");
    } catch {
      setError("Backend se connect nahi ho paya. Check karo ki server chal raha hai.");
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="container">
      <h1>Smart Hostel Room Booking Platform</h1>
      {error && <p className="error">{error}</p>}

      {stats && (
        <div className="cards">
          <div className="card">
            <h3>Total Rooms</h3>
            <p>{stats.totalRooms}</p>
          </div>
          <div className="card">
            <h3>Free Beds</h3>
            <p>{stats.freeBeds}</p>
          </div>
          <div className="card">
            <h3>Occupancy</h3>
            <p>{stats.occupancyPercent}%</p>
          </div>
          <div className="card">
            <h3>Active Bookings</h3>
            <p>{stats.activeBookings}</p>
          </div>
        </div>
      )}

      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={tab === t.key ? "tab active" : "tab"}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "rooms" && <RoomGrid rooms={rooms} />}
      {tab === "book" && <BookingForm onBooked={refresh} />}
      {tab === "mine" && <MyBookings onChanged={refresh} />}
    </div>
  );
}
