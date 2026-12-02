const BASE = "http://localhost:5000/api";

// Common fetch helper: error aaye to server ka message throw karta hai
async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Kuch galat ho gaya");
  return json;
}

export const api = {
  getStats: () => request("/stats"),
  getRooms: () => request("/rooms"),
  getBookings: (rollNo) =>
    request(`/bookings${rollNo ? `?rollNo=${encodeURIComponent(rollNo)}` : ""}`),
  createBooking: (data) => request("/bookings", { method: "POST", body: JSON.stringify(data) }),
  cancelBooking: (id) => request(`/bookings/${id}/cancel`, { method: "PATCH" }),
};
