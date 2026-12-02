import { useState } from "react";
import { api } from "../api.js";

export default function MyBookings({ onChanged }) {
  const [rollNo, setRollNo] = useState("");
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");

  const search = async (e) => {
    e.preventDefault();
    setError("");
    if (!rollNo.trim()) return setError("Pehle roll number daalo");
    try {
      setBookings(await api.getBookings(rollNo.trim()));
    } catch (err) {
      setError(err.message);
    }
  };

  const cancel = async (id) => {
    setError("");
    try {
      await api.cancelBooking(id);
      setBookings(await api.getBookings(rollNo.trim()));
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="box">
      <h2>My Bookings</h2>
      <form onSubmit={search} className="form inline">
        <input
          placeholder="Roll number daalo"
          value={rollNo}
          onChange={(e) => setRollNo(e.target.value)}
        />
        <button type="submit">Dhoondho</button>
      </form>

      {error && <p className="error">{error}</p>}

      {bookings && bookings.length === 0 && <p>Is roll number se koi booking nahi mili.</p>}

      {bookings && bookings.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Naam</th>
              <th>Room</th>
              <th>Status</th>
              <th>Date</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>{b.name}</td>
                <td>{b.roomNumber}</td>
                <td>
                  <span className={`badge ${b.status === "active" ? "badge-green" : "badge-gray"}`}>
                    {b.status}
                  </span>
                </td>
                <td>{new Date(b.createdAt).toLocaleDateString()}</td>
                <td>
                  {b.status === "active" && (
                    <button className="danger" onClick={() => cancel(b.id)}>
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
