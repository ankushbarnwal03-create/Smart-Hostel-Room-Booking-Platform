const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Data ek JSON file mein save hota hai (koi database nahi)
const DB_FILE = path.join(__dirname, "data", "db.json");

function readDb() {
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}

function writeDb(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// Room mein kitne beds active booking se bhare hain
function occupancy(db, roomId) {
  return db.bookings.filter((b) => b.roomId === roomId && b.status === "active").length;
}

function roomView(db, room) {
  const occupied = occupancy(db, room.id);
  return { ...room, occupied, free: room.beds - occupied, full: occupied >= room.beds };
}

// Saare rooms, optional type filter ke saath
app.get("/api/rooms", (req, res) => {
  const db = readDb();
  const { type } = req.query;
  let rooms = db.rooms.map((r) => roomView(db, r));
  if (type) rooms = rooms.filter((r) => r.type === type);
  res.json(rooms);
});

// Dashboard ke liye overall stats
app.get("/api/stats", (req, res) => {
  const db = readDb();
  const rooms = db.rooms.map((r) => roomView(db, r));
  const totalBeds = rooms.reduce((sum, r) => sum + r.beds, 0);
  const occupiedBeds = rooms.reduce((sum, r) => sum + r.occupied, 0);

  res.json({
    totalRooms: rooms.length,
    totalBeds,
    occupiedBeds,
    freeBeds: totalBeds - occupiedBeds,
    occupancyPercent: totalBeds ? Math.round((occupiedBeds / totalBeds) * 100) : 0,
    activeBookings: db.bookings.filter((b) => b.status === "active").length,
  });
});

// Naya booking. roomId diya ho to wahi room, nahi to "smart allocation":
// type ke andar sabse zyada khaali beds wala room automatically chuna jata hai.
app.post("/api/bookings", (req, res) => {
  const { name, rollNo, roomId, type } = req.body;
  if (!name || !rollNo) {
    return res.status(400).json({ error: "Naam aur roll number zaroori hai" });
  }

  const db = readDb();

  if (db.bookings.some((b) => b.rollNo === rollNo && b.status === "active")) {
    return res.status(409).json({ error: "Is roll number ki booking pehle se active hai" });
  }

  let room;
  if (roomId) {
    room = db.rooms.find((r) => r.id === Number(roomId));
    if (!room) return res.status(404).json({ error: "Room nahi mila" });
  } else {
    const candidates = db.rooms
      .filter((r) => !type || r.type === type)
      .map((r) => roomView(db, r))
      .filter((r) => !r.full)
      .sort((a, b) => b.free - a.free);

    if (candidates.length === 0) {
      return res.status(409).json({ error: "Is type mein koi room khaali nahi hai" });
    }
    room = db.rooms.find((r) => r.id === candidates[0].id);
  }

  if (occupancy(db, room.id) >= room.beds) {
    return res.status(409).json({ error: "Ye room full ho chuka hai" });
  }

  const booking = {
    id: Date.now(),
    name,
    rollNo,
    roomId: room.id,
    status: "active",
    createdAt: new Date().toISOString(),
  };

  db.bookings.push(booking);
  writeDb(db);
  res.status(201).json({ ...booking, roomNumber: room.number });
});

// Bookings ki list, optional roll number se filter
app.get("/api/bookings", (req, res) => {
  const db = readDb();
  const { rollNo } = req.query;

  let bookings = db.bookings;
  if (rollNo) bookings = bookings.filter((b) => b.rollNo === rollNo);

  const result = bookings
    .map((b) => {
      const room = db.rooms.find((r) => r.id === b.roomId);
      return { ...b, roomNumber: room ? room.number : "-" };
    })
    .reverse();

  res.json(result);
});

// Booking cancel karna, isse bed phir se khaali ho jati hai
app.patch("/api/bookings/:id/cancel", (req, res) => {
  const db = readDb();
  const booking = db.bookings.find((b) => b.id === Number(req.params.id));

  if (!booking) return res.status(404).json({ error: "Booking nahi mili" });
  if (booking.status === "cancelled") {
    return res.status(409).json({ error: "Booking pehle se cancel hai" });
  }

  booking.status = "cancelled";
  writeDb(db);
  res.json(booking);
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
