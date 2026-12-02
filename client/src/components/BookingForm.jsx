import { useState } from "react";
import { api } from "../api.js";

export default function BookingForm({ onBooked }) {
  const [form, setForm] = useState({ name: "", rollNo: "", type: "" });
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      // type khali ho to undefined jayega, aur server smart allocation karega
      const booking = await api.createBooking({
        name: form.name.trim(),
        rollNo: form.rollNo.trim(),
        type: form.type || undefined,
      });
      setMessage({ type: "success", text: `Booking ho gayi! Aapka room ${booking.roomNumber} hai.` });
      setForm({ name: "", rollNo: "", type: "" });
      onBooked();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="box">
      <h2>Book a Room</h2>
      <form onSubmit={handleSubmit} className="form">
        <label>
          Naam
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>
        <label>
          Roll Number
          <input name="rollNo" value={form.rollNo} onChange={handleChange} required />
        </label>
        <label>
          Room type
          <select name="type" value={form.type} onChange={handleChange}>
            <option value="">Smart allocation (best available)</option>
            <option value="single">Single</option>
            <option value="double">Double</option>
            <option value="triple">Triple</option>
          </select>
        </label>
        <button type="submit" disabled={loading}>
          {loading ? "Booking ho rahi hai..." : "Book Karo"}
        </button>
      </form>

      {message && <p className={message.type === "success" ? "success" : "error"}>{message.text}</p>}
    </div>
  );
}
