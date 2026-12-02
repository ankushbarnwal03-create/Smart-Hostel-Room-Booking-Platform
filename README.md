# Smart Hostel Room Booking Platform

React (Vite) frontend aur Node.js (Express) backend. Data `server/data/db.json` file mein save hota hai.

## Features

- Rooms ki list, type filter (single, double, triple) aur bed occupancy bar
- Booking: naam aur roll number se room book karna
- Smart allocation: room type na chuno to sabse zyada khaali beds wala room automatically milega
- My Bookings: roll number se apni bookings dekhna aur cancel karna
- Dashboard cards: total rooms, free beds, occupancy %, active bookings

## Setup

Backend (pehla terminal):
```bash
cd server
npm install
npm start
```
Server chalega: http://localhost:5000

Frontend (dusra terminal):
```bash
cd client
npm install
npm run dev
```
Browser mein http://localhost:5173 kholo.

## API

| Method | Route | Kaam |
|---|---|---|
| GET | /api/rooms | Saare rooms, occupancy ke saath |
| GET | /api/stats | Overall stats |
| POST | /api/bookings | Naya booking (`name`, `rollNo`, optional `type` ya `roomId`) |
| GET | /api/bookings?rollNo=... | Bookings ki list |
| PATCH | /api/bookings/:id/cancel | Booking cancel karna |

## Rules

- Ek roll number ki ek hi active booking ho sakti hai
- Full room mein booking nahi hoti
- Cancel karne par bed phir se khaali ho jati hai
