import { useState, useEffect } from "react";

// ─── MOCK DATABASE (simulates your DBMS backend) ───────────────────────────
const DB = {
  airports: [
    { code: "DEL", city: "Delhi", country: "India" },
    { code: "BOM", city: "Mumbai", country: "India" },
    { code: "BLR", city: "Bangalore", country: "India" },
    { code: "MAA", city: "Chennai", country: "India" },
    { code: "CCU", city: "Kolkata", country: "India" },
    { code: "HYD", city: "Hyderabad", country: "India" },
    { code: "DXB", city: "Dubai", country: "UAE" },
    { code: "LHR", city: "London", country: "UK" },
  ],
  flights: [
    { id: "F001", airline: "AirIndia", from: "DEL", to: "BOM", dep: "06:00", arr: "08:10", duration: "2h 10m", price: 4200, seats: 45, class: "Economy" },
    { id: "F002", airline: "IndiGo", from: "DEL", to: "BOM", dep: "09:30", arr: "11:35", duration: "2h 05m", price: 3800, seats: 12, class: "Economy" },
    { id: "F003", airline: "SpiceJet", from: "DEL", to: "BOM", dep: "13:00", arr: "15:20", duration: "2h 20m", price: 3500, seats: 30, class: "Economy" },
    { id: "F004", airline: "AirIndia", from: "DEL", to: "BOM", dep: "18:45", arr: "21:00", duration: "2h 15m", price: 5800, seats: 8, class: "Business" },
    { id: "F005", airline: "IndiGo", from: "BOM", to: "BLR", dep: "07:15", arr: "08:45", duration: "1h 30m", price: 2900, seats: 55, class: "Economy" },
    { id: "F006", airline: "AirIndia", from: "BOM", to: "DEL", dep: "10:00", arr: "12:15", duration: "2h 15m", price: 4500, seats: 20, class: "Economy" },
    { id: "F007", airline: "Vistara", from: "DEL", to: "BLR", dep: "07:00", arr: "09:40", duration: "2h 40m", price: 5200, seats: 18, class: "Economy" },
    { id: "F008", airline: "Vistara", from: "BLR", to: "HYD", dep: "11:00", arr: "12:10", duration: "1h 10m", price: 2200, seats: 40, class: "Economy" },
    { id: "F009", airline: "AirIndia", from: "DEL", to: "DXB", dep: "03:30", arr: "05:45", duration: "3h 15m", price: 12500, seats: 22, class: "Economy" },
    { id: "F010", airline: "Emirates", from: "DXB", to: "LHR", dep: "08:00", arr: "12:30", duration: "7h 30m", price: 32000, seats: 15, class: "Business" },
  ],
  bookings: [],
  nextBookingId: 1,
};

const searchFlights = (from, to) =>
  DB.flights.filter((f) => f.from === from && f.to === to);

const createBooking = (flight, passenger, passengers) => {
  const booking = {
    id: `BK${String(DB.nextBookingId).padStart(4, "0")}`,
    flightId: flight.id,
    flight,
    passenger,
    passengers,
    total: flight.price * passengers,
    status: "Confirmed",
    bookedAt: new Date().toLocaleString(),
  };
  DB.bookings.push(booking);
  flight.seats -= passengers;
  DB.nextBookingId++;
  return booking;
};

// ─── SQL SCHEMA (shown in project docs) ──────────────────────────────────
const SQL_SCHEMA = `-- ============================================
--   FLIGHT RESERVATION SYSTEM — SQL SCHEMA
-- ============================================

CREATE TABLE Airport (
  airport_code   CHAR(3)      PRIMARY KEY,
  city           VARCHAR(50)  NOT NULL,
  country        VARCHAR(50)  NOT NULL,
  airport_name   VARCHAR(100)
);

CREATE TABLE Airline (
  airline_id     INT          PRIMARY KEY AUTO_INCREMENT,
  name           VARCHAR(50)  NOT NULL,
  iata_code      CHAR(2)      UNIQUE NOT NULL
);

CREATE TABLE Flight (
  flight_id      VARCHAR(10)  PRIMARY KEY,
  airline_id     INT          NOT NULL,
  from_airport   CHAR(3)      NOT NULL,
  to_airport     CHAR(3)      NOT NULL,
  departure_time TIME         NOT NULL,
  arrival_time   TIME         NOT NULL,
  duration       VARCHAR(10),
  price          DECIMAL(10,2) NOT NULL,
  total_seats    INT          NOT NULL,
  available_seats INT         NOT NULL,
  class          ENUM('Economy','Business','First') DEFAULT 'Economy',
  FOREIGN KEY (airline_id)   REFERENCES Airline(airline_id),
  FOREIGN KEY (from_airport) REFERENCES Airport(airport_code),
  FOREIGN KEY (to_airport)   REFERENCES Airport(airport_code)
);

CREATE TABLE Passenger (
  passenger_id   INT          PRIMARY KEY AUTO_INCREMENT,
  full_name      VARCHAR(100) NOT NULL,
  email          VARCHAR(100) UNIQUE NOT NULL,
  phone          VARCHAR(15),
  dob            DATE,
  passport_no    VARCHAR(20)
);

CREATE TABLE Booking (
  booking_id     VARCHAR(10)  PRIMARY KEY,
  flight_id      VARCHAR(10)  NOT NULL,
  passenger_id   INT          NOT NULL,
  num_passengers INT          DEFAULT 1,
  total_amount   DECIMAL(10,2) NOT NULL,
  status         ENUM('Confirmed','Cancelled','Pending') DEFAULT 'Confirmed',
  booked_at      DATETIME     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (flight_id)    REFERENCES Flight(flight_id),
  FOREIGN KEY (passenger_id) REFERENCES Passenger(passenger_id)
);

CREATE TABLE Payment (
  payment_id     INT          PRIMARY KEY AUTO_INCREMENT,
  booking_id     VARCHAR(10)  NOT NULL,
  amount         DECIMAL(10,2) NOT NULL,
  method         ENUM('Card','UPI','NetBanking','Wallet') NOT NULL,
  status         ENUM('Success','Failed','Pending') DEFAULT 'Pending',
  paid_at        DATETIME     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id)   REFERENCES Booking(booking_id)
);

-- ── KEY QUERIES ──────────────────────────────────
-- Search flights:
SELECT f.*, al.name AS airline_name, a1.city AS from_city, a2.city AS to_city
FROM Flight f
JOIN Airline al ON f.airline_id = al.airline_id
JOIN Airport a1 ON f.from_airport = a1.airport_code
JOIN Airport a2 ON f.to_airport  = a2.airport_code
WHERE f.from_airport = 'DEL' AND f.to_airport = 'BOM'
  AND f.available_seats >= 1;

-- Book a flight (transaction):
START TRANSACTION;
  INSERT INTO Booking VALUES ('BK0001','F001',1,2,8400,'Confirmed',NOW());
  UPDATE Flight SET available_seats = available_seats - 2 WHERE flight_id='F001';
  INSERT INTO Payment(booking_id,amount,method,status) VALUES('BK0001',8400,'UPI','Success');
COMMIT;

-- Cancel booking:
UPDATE Booking SET status='Cancelled' WHERE booking_id='BK0001';
UPDATE Flight f JOIN Booking b ON f.flight_id=b.flight_id
SET f.available_seats = f.available_seats + b.num_passengers
WHERE b.booking_id='BK0001';

-- My bookings:
SELECT b.booking_id, f.flight_id, a1.city AS from_city, a2.city AS to_city,
       f.departure_time, f.arrival_time, b.total_amount, b.status
FROM Booking b
JOIN Flight f   ON b.flight_id    = f.flight_id
JOIN Airport a1 ON f.from_airport = a1.airport_code
JOIN Airport a2 ON f.to_airport   = a2.airport_code
WHERE b.passenger_id = 1;`;

// ─── STYLES ──────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --sky: #0a1628;
    --sky2: #0d2044;
    --blue: #1a4fd6;
    --accent: #38bdf8;
    --gold: #f59e0b;
    --white: #f0f6ff;
    --muted: #7a98c2;
    --card: rgba(255,255,255,0.05);
    --border: rgba(56,189,248,0.15);
    --radius: 16px;
    --font-h: 'Syne', sans-serif;
    --font-b: 'DM Sans', sans-serif;
  }

  body { background: var(--sky); color: var(--white); font-family: var(--font-b); min-height: 100vh; }

  .app { min-height: 100vh; }

  /* NAV */
  .nav {
    display: flex; align-items: center; justify-content: space-between;
    padding: 18px 40px; background: rgba(10,22,40,0.9);
    backdrop-filter: blur(12px); border-bottom: 1px solid var(--border);
    position: sticky; top: 0; z-index: 100;
  }
  .nav-logo { font-family: var(--font-h); font-size: 1.4rem; font-weight: 800; color: var(--accent); letter-spacing: -0.5px; cursor: pointer; }
  .nav-logo span { color: var(--gold); }
  .nav-links { display: flex; gap: 8px; }
  .nav-btn {
    background: none; border: 1px solid var(--border); color: var(--muted);
    padding: 8px 18px; border-radius: 40px; cursor: pointer; font-family: var(--font-b);
    font-size: 0.85rem; transition: all 0.2s;
  }
  .nav-btn:hover, .nav-btn.active { background: var(--accent); color: var(--sky); border-color: var(--accent); font-weight: 600; }

  /* HERO */
  .hero {
    background: linear-gradient(135deg, #0a1628 0%, #0d2044 50%, #0a1628 100%);
    padding: 70px 40px 50px; text-align: center; position: relative; overflow: hidden;
  }
  .hero::before {
    content: ''; position: absolute; inset: 0;
    background: radial-gradient(ellipse 80% 60% at 50% 0%, rgba(26,79,214,0.25) 0%, transparent 70%);
  }
  .hero-tag { font-size: 0.75rem; letter-spacing: 3px; text-transform: uppercase; color: var(--accent); margin-bottom: 14px; }
  .hero h1 { font-family: var(--font-h); font-size: clamp(2rem, 5vw, 3.5rem); font-weight: 800; line-height: 1.1; margin-bottom: 12px; }
  .hero h1 span { color: var(--accent); }
  .hero p { color: var(--muted); font-size: 1rem; margin-bottom: 40px; }

  /* SEARCH CARD */
  .search-card {
    background: rgba(255,255,255,0.06); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 32px; max-width: 820px;
    margin: 0 auto; backdrop-filter: blur(10px); position: relative; z-index: 1;
  }
  .search-row { display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 12px; align-items: end; }
  .field label { display: block; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 1.5px; color: var(--muted); margin-bottom: 6px; }
  .field select, .field input {
    width: 100%; background: rgba(255,255,255,0.07); border: 1px solid var(--border);
    border-radius: 10px; color: var(--white); padding: 12px 16px; font-family: var(--font-b);
    font-size: 0.95rem; outline: none; transition: border 0.2s; appearance: none;
  }
  .field select:focus, .field input:focus { border-color: var(--accent); }
  .field select option { background: #0d2044; }
  .search-btn {
    background: linear-gradient(135deg, var(--blue), var(--accent));
    border: none; color: white; padding: 12px 28px; border-radius: 10px;
    font-family: var(--font-h); font-size: 0.95rem; font-weight: 700;
    cursor: pointer; transition: opacity 0.2s; white-space: nowrap;
  }
  .search-btn:hover { opacity: 0.85; }

  /* RESULTS */
  .results-page { padding: 40px; max-width: 960px; margin: 0 auto; }
  .results-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  .results-header h2 { font-family: var(--font-h); font-size: 1.4rem; }
  .badge { background: var(--accent); color: var(--sky); border-radius: 40px; padding: 3px 12px; font-size: 0.8rem; font-weight: 700; }

  /* FLIGHT CARD */
  .flight-card {
    background: var(--card); border: 1px solid var(--border); border-radius: var(--radius);
    padding: 22px 28px; margin-bottom: 14px; display: grid;
    grid-template-columns: 1fr auto 1fr auto auto; align-items: center; gap: 20px;
    transition: border-color 0.2s, transform 0.2s;
  }
  .flight-card:hover { border-color: var(--accent); transform: translateY(-2px); }
  .airline-name { font-family: var(--font-h); font-weight: 700; font-size: 1rem; }
  .flight-id { color: var(--muted); font-size: 0.78rem; }
  .time-block { text-align: center; }
  .time { font-family: var(--font-h); font-size: 1.5rem; font-weight: 800; }
  .airport { color: var(--muted); font-size: 0.78rem; }
  .route-line { display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .duration { font-size: 0.75rem; color: var(--accent); }
  .line { width: 90px; height: 1px; background: var(--border); position: relative; }
  .line::after { content: '✈'; position: absolute; top: -9px; right: -4px; font-size: 0.85rem; color: var(--accent); }
  .price-block { text-align: right; }
  .price { font-family: var(--font-h); font-size: 1.6rem; font-weight: 800; color: var(--gold); }
  .per-person { color: var(--muted); font-size: 0.72rem; }
  .seats { font-size: 0.75rem; color: var(--muted); margin-top: 2px; }
  .seats.low { color: #f87171; }
  .book-btn {
    background: var(--blue); border: none; color: white; padding: 10px 22px;
    border-radius: 10px; font-family: var(--font-h); font-weight: 700; cursor: pointer;
    transition: background 0.2s; font-size: 0.9rem;
  }
  .book-btn:hover { background: var(--accent); color: var(--sky); }
  .class-pill {
    display: inline-block; background: rgba(56,189,248,0.1); border: 1px solid var(--border);
    color: var(--accent); border-radius: 40px; padding: 2px 10px; font-size: 0.7rem; margin-top: 4px;
  }

  /* BOOKING FORM */
  .booking-page { padding: 40px; max-width: 680px; margin: 0 auto; }
  .booking-page h2 { font-family: var(--font-h); font-size: 1.6rem; margin-bottom: 6px; }
  .booking-page .sub { color: var(--muted); margin-bottom: 28px; font-size: 0.9rem; }
  .form-card { background: var(--card); border: 1px solid var(--border); border-radius: var(--radius); padding: 28px; }
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .form-group { display: flex; flex-direction: column; gap: 6px; }
  .form-group.full { grid-column: span 2; }
  .form-group label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 1.5px; color: var(--muted); }
  .form-group input, .form-group select {
    background: rgba(255,255,255,0.06); border: 1px solid var(--border);
    border-radius: 10px; color: var(--white); padding: 11px 14px;
    font-family: var(--font-b); font-size: 0.92rem; outline: none; transition: border 0.2s;
  }
  .form-group input:focus, .form-group select:focus { border-color: var(--accent); }
  .form-group select option { background: #0d2044; }
  .summary-box {
    background: rgba(56,189,248,0.06); border: 1px solid var(--border);
    border-radius: 12px; padding: 18px; margin: 20px 0;
  }
  .summary-box h4 { font-family: var(--font-h); margin-bottom: 10px; color: var(--accent); }
  .summary-row { display: flex; justify-content: space-between; font-size: 0.88rem; margin-bottom: 6px; }
  .summary-row.total { border-top: 1px solid var(--border); padding-top: 8px; margin-top: 6px; font-weight: 700; color: var(--gold); }
  .confirm-btn {
    width: 100%; background: linear-gradient(135deg, var(--blue), var(--accent));
    border: none; color: white; padding: 14px; border-radius: 12px;
    font-family: var(--font-h); font-size: 1rem; font-weight: 700; cursor: pointer;
    transition: opacity 0.2s; margin-top: 8px;
  }
  .confirm-btn:hover { opacity: 0.85; }
  .back-btn {
    background: none; border: 1px solid var(--border); color: var(--muted);
    padding: 10px 20px; border-radius: 10px; cursor: pointer; font-family: var(--font-b);
    font-size: 0.85rem; margin-bottom: 20px; transition: all 0.2s;
  }
  .back-btn:hover { border-color: var(--accent); color: var(--accent); }

  /* CONFIRMATION */
  .confirm-page { padding: 60px 40px; max-width: 600px; margin: 0 auto; text-align: center; }
  .check-circle { width: 72px; height: 72px; background: rgba(56,189,248,0.15); border: 2px solid var(--accent); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2rem; margin: 0 auto 20px; }
  .confirm-page h2 { font-family: var(--font-h); font-size: 2rem; margin-bottom: 8px; }
  .booking-ref { font-family: var(--font-h); font-size: 2.2rem; color: var(--accent); margin: 16px 0; }
  .ticket-card {
    background: var(--card); border: 1px solid var(--border); border-radius: var(--radius);
    padding: 24px; text-align: left; margin-top: 24px;
  }
  .ticket-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--border); font-size: 0.88rem; }
  .ticket-row:last-child { border-bottom: none; }
  .ticket-row span:first-child { color: var(--muted); }

  /* MY BOOKINGS */
  .bookings-page { padding: 40px; max-width: 900px; margin: 0 auto; }
  .bookings-page h2 { font-family: var(--font-h); font-size: 1.6rem; margin-bottom: 6px; }
  .bookings-page .sub { color: var(--muted); margin-bottom: 28px; font-size: 0.9rem; }
  .booking-item {
    background: var(--card); border: 1px solid var(--border); border-radius: var(--radius);
    padding: 22px 28px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: center;
  }
  .booking-route { font-family: var(--font-h); font-size: 1.1rem; font-weight: 700; }
  .booking-meta { color: var(--muted); font-size: 0.82rem; margin-top: 4px; }
  .status-pill { padding: 4px 14px; border-radius: 40px; font-size: 0.75rem; font-weight: 700; }
  .status-pill.confirmed { background: rgba(56,189,248,0.15); color: var(--accent); border: 1px solid var(--accent); }
  .status-pill.cancelled { background: rgba(248,113,113,0.15); color: #f87171; border: 1px solid #f87171; }
  .cancel-btn {
    background: none; border: 1px solid #f87171; color: #f87171;
    padding: 6px 14px; border-radius: 8px; cursor: pointer; font-size: 0.8rem;
    transition: all 0.2s; font-family: var(--font-b); margin-top: 6px;
  }
  .cancel-btn:hover { background: rgba(248,113,113,0.15); }
  .empty-state { text-align: center; padding: 80px 20px; color: var(--muted); }
  .empty-state .icon { font-size: 3rem; margin-bottom: 12px; }

  /* SCHEMA PAGE */
  .schema-page { padding: 40px; max-width: 900px; margin: 0 auto; }
  .schema-page h2 { font-family: var(--font-h); font-size: 1.6rem; margin-bottom: 6px; }
  .schema-page .sub { color: var(--muted); margin-bottom: 28px; font-size: 0.9rem; }
  .sql-block {
    background: #020d1c; border: 1px solid var(--border); border-radius: var(--radius);
    padding: 28px; overflow-x: auto;
  }
  .sql-block pre { font-family: 'Courier New', monospace; font-size: 0.8rem; line-height: 1.7; color: #93c5fd; white-space: pre; }
  .copy-btn {
    background: rgba(56,189,248,0.1); border: 1px solid var(--border); color: var(--accent);
    padding: 8px 18px; border-radius: 8px; cursor: pointer; font-family: var(--font-b);
    font-size: 0.82rem; transition: all 0.2s; margin-bottom: 12px;
  }
  .copy-btn:hover { background: rgba(56,189,248,0.2); }

  /* NO RESULTS */
  .no-results { text-align: center; padding: 80px 20px; color: var(--muted); }
  .no-results .icon { font-size: 3rem; margin-bottom: 12px; }

  /* TOAST */
  .toast {
    position: fixed; bottom: 30px; right: 30px; background: var(--accent); color: var(--sky);
    padding: 12px 22px; border-radius: 10px; font-weight: 700; font-size: 0.9rem;
    animation: slideIn 0.3s ease; z-index: 999;
  }
  @keyframes slideIn { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

  @media (max-width: 700px) {
    .search-row { grid-template-columns: 1fr 1fr; }
    .flight-card { grid-template-columns: 1fr 1fr; gap: 12px; }
    .form-grid { grid-template-columns: 1fr; }
    .form-group.full { grid-column: span 1; }
    .nav { padding: 14px 20px; }
    .hero { padding: 50px 20px 36px; }
  }
`;

// ─── APP ────────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");
  const [searchForm, setSearchForm] = useState({ from: "", to: "", date: "", passengers: "1" });
  const [results, setResults] = useState([]);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [bookingForm, setBookingForm] = useState({ name: "", email: "", phone: "", payment: "Card" });
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [toast, setToast] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (toast) { const t = setTimeout(() => setToast(""), 3000); return () => clearTimeout(t); }
  }, [toast]);

  const showToast = (msg) => setToast(msg);

  const handleSearch = () => {
    if (!searchForm.from || !searchForm.to) { showToast("Please select origin and destination"); return; }
    if (searchForm.from === searchForm.to) { showToast("Origin and destination must be different"); return; }
    const found = searchFlights(searchForm.from, searchForm.to);
    setResults(found);
    setPage("results");
  };

  const handleBook = (flight) => {
    setSelectedFlight(flight);
    setBookingForm({ name: "", email: "", phone: "", payment: "Card" });
    setPage("booking");
  };

  const handleConfirm = () => {
    if (!bookingForm.name || !bookingForm.email || !bookingForm.phone) {
      showToast("Please fill all required fields"); return;
    }
    const booking = createBooking(selectedFlight, bookingForm, parseInt(searchForm.passengers || 1));
    setConfirmedBooking(booking);
    setBookings([...DB.bookings]);
    setPage("confirmed");
    showToast("Booking Confirmed! ✈️");
  };

  const handleCancel = (bookingId) => {
    const b = DB.bookings.find((x) => x.id === bookingId);
    if (b) { b.status = "Cancelled"; b.flight.seats += b.passengers; }
    setBookings([...DB.bookings]);
    showToast("Booking cancelled");
  };

  const airports = DB.airports;

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        {/* NAV */}
        <nav className="nav">
          <div className="nav-logo" onClick={() => setPage("home")}>Sky<span>Link</span></div>
          <div className="nav-links">
            <button className={`nav-btn ${page === "home" || page === "results" ? "active" : ""}`} onClick={() => setPage("home")}>✈ Search</button>
            <button className={`nav-btn ${page === "mybookings" ? "active" : ""}`} onClick={() => { setBookings([...DB.bookings]); setPage("mybookings"); }}>📋 My Bookings</button>
            <button className={`nav-btn ${page === "schema" ? "active" : ""}`} onClick={() => setPage("schema")}>🗄 SQL Schema</button>
          </div>
        </nav>

        {/* HOME */}
        {page === "home" && (
          <div>
            <div className="hero">
              <div className="hero-tag">✦ Flight Reservation System</div>
              <h1>Fly Anywhere,<br /><span>Book Instantly</span></h1>
              <p>Search flights across all major routes</p>
              <div className="search-card">
                <div className="search-row">
                  <div className="field">
                    <label>From</label>
                    <select value={searchForm.from} onChange={e => setSearchForm({ ...searchForm, from: e.target.value })}>
                      <option value="">Select Origin</option>
                      {airports.map(a => <option key={a.code} value={a.code}>{a.city} ({a.code})</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>To</label>
                    <select value={searchForm.to} onChange={e => setSearchForm({ ...searchForm, to: e.target.value })}>
                      <option value="">Select Destination</option>
                      {airports.map(a => <option key={a.code} value={a.code}>{a.city} ({a.code})</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Passengers</label>
                    <select value={searchForm.passengers} onChange={e => setSearchForm({ ...searchForm, passengers: e.target.value })}>
                      {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} Passenger{n > 1 ? "s" : ""}</option>)}
                    </select>
                  </div>
                  <button className="search-btn" onClick={handleSearch}>Search Flights</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* RESULTS */}
        {page === "results" && (
          <div className="results-page">
            <button className="back-btn" onClick={() => setPage("home")}>← Back to Search</button>
            <div className="results-header">
              <h2>
                {DB.airports.find(a => a.code === searchForm.from)?.city} →{" "}
                {DB.airports.find(a => a.code === searchForm.to)?.city}
              </h2>
              <span className="badge">{results.length} flights</span>
            </div>
            {results.length === 0 ? (
              <div className="no-results">
                <div className="icon">🔍</div>
                <p>No flights found for this route.</p>
              </div>
            ) : (
              results.map(f => (
                <div className="flight-card" key={f.id}>
                  <div>
                    <div className="airline-name">{f.airline}</div>
                    <div className="flight-id">{f.id}</div>
                    <span className="class-pill">{f.class}</span>
                  </div>
                  <div className="time-block">
                    <div className="time">{f.dep}</div>
                    <div className="airport">{f.from}</div>
                  </div>
                  <div className="route-line">
                    <div className="duration">{f.duration}</div>
                    <div className="line"></div>
                  </div>
                  <div className="time-block">
                    <div className="time">{f.arr}</div>
                    <div className="airport">{f.to}</div>
                  </div>
                  <div className="price-block">
                    <div className="price">₹{f.price.toLocaleString()}</div>
                    <div className="per-person">per person</div>
                    <div className={`seats ${f.seats < 15 ? "low" : ""}`}>
                      {f.seats < 15 ? `⚠ Only ${f.seats} seats left` : `${f.seats} seats available`}
                    </div>
                  </div>
                  <button className="book-btn" onClick={() => handleBook(f)} disabled={f.seats === 0}>
                    {f.seats === 0 ? "Full" : "Book"}
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* BOOKING */}
        {page === "booking" && selectedFlight && (
          <div className="booking-page">
            <button className="back-btn" onClick={() => setPage("results")}>← Back to Results</button>
            <h2>Passenger Details</h2>
            <p className="sub">Complete your booking for {selectedFlight.airline} · {selectedFlight.id}</p>
            <div className="form-card">
              <div className="form-grid">
                <div className="form-group full">
                  <label>Full Name *</label>
                  <input placeholder="As on government ID" value={bookingForm.name} onChange={e => setBookingForm({ ...bookingForm, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input type="email" placeholder="you@email.com" value={bookingForm.email} onChange={e => setBookingForm({ ...bookingForm, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Phone *</label>
                  <input placeholder="+91 98765 43210" value={bookingForm.phone} onChange={e => setBookingForm({ ...bookingForm, phone: e.target.value })} />
                </div>
                <div className="form-group full">
                  <label>Payment Method</label>
                  <select value={bookingForm.payment} onChange={e => setBookingForm({ ...bookingForm, payment: e.target.value })}>
                    <option>Card</option>
                    <option>UPI</option>
                    <option>NetBanking</option>
                    <option>Wallet</option>
                  </select>
                </div>
              </div>
              <div className="summary-box">
                <h4>Booking Summary</h4>
                <div className="summary-row"><span>Flight</span><span>{selectedFlight.airline} {selectedFlight.id}</span></div>
                <div className="summary-row"><span>Route</span><span>{selectedFlight.from} → {selectedFlight.to}</span></div>
                <div className="summary-row"><span>Departure</span><span>{selectedFlight.dep} → {selectedFlight.arr}</span></div>
                <div className="summary-row"><span>Class</span><span>{selectedFlight.class}</span></div>
                <div className="summary-row"><span>Passengers</span><span>{searchForm.passengers}</span></div>
                <div className="summary-row"><span>Price/Person</span><span>₹{selectedFlight.price.toLocaleString()}</span></div>
                <div className="summary-row total"><span>Total Amount</span><span>₹{(selectedFlight.price * parseInt(searchForm.passengers)).toLocaleString()}</span></div>
              </div>
              <button className="confirm-btn" onClick={handleConfirm}>Confirm & Pay ₹{(selectedFlight.price * parseInt(searchForm.passengers)).toLocaleString()}</button>
            </div>
          </div>
        )}

        {/* CONFIRMED */}
        {page === "confirmed" && confirmedBooking && (
          <div className="confirm-page">
            <div className="check-circle">✓</div>
            <h2>Booking Confirmed!</h2>
            <p style={{ color: "var(--muted)" }}>Your booking reference number is</p>
            <div className="booking-ref">{confirmedBooking.id}</div>
            <p style={{ color: "var(--muted)", fontSize: "0.85rem" }}>A confirmation has been sent to {confirmedBooking.passenger.email}</p>
            <div className="ticket-card">
              <div className="ticket-row"><span>Passenger</span><span>{confirmedBooking.passenger.name}</span></div>
              <div className="ticket-row"><span>Flight</span><span>{confirmedBooking.flight.airline} · {confirmedBooking.flight.id}</span></div>
              <div className="ticket-row"><span>Route</span><span>{confirmedBooking.flight.from} → {confirmedBooking.flight.to}</span></div>
              <div className="ticket-row"><span>Departure</span><span>{confirmedBooking.flight.dep}</span></div>
              <div className="ticket-row"><span>Class</span><span>{confirmedBooking.flight.class}</span></div>
              <div className="ticket-row"><span>Passengers</span><span>{confirmedBooking.passengers}</span></div>
              <div className="ticket-row"><span>Total Paid</span><span style={{ color: "var(--gold)", fontWeight: 700 }}>₹{confirmedBooking.total.toLocaleString()}</span></div>
              <div className="ticket-row"><span>Status</span><span style={{ color: "var(--accent)", fontWeight: 700 }}>{confirmedBooking.status}</span></div>
            </div>
            <button className="confirm-btn" style={{ marginTop: 24 }} onClick={() => { setBookings([...DB.bookings]); setPage("mybookings"); }}>View My Bookings</button>
          </div>
        )}

        {/* MY BOOKINGS */}
        {page === "mybookings" && (
          <div className="bookings-page">
            <h2>My Bookings</h2>
            <p className="sub">All your flight reservations in one place</p>
            {bookings.length === 0 ? (
              <div className="empty-state">
                <div className="icon">🎫</div>
                <p>No bookings yet. Search for a flight to get started!</p>
              </div>
            ) : (
              bookings.map(b => (
                <div className="booking-item" key={b.id}>
                  <div>
                    <div className="booking-route">{b.flight.from} → {b.flight.to}</div>
                    <div className="booking-meta">{b.flight.airline} · {b.flight.id} · {b.flight.dep} | {b.passengers} pax | ₹{b.total.toLocaleString()}</div>
                    <div className="booking-meta">Booked: {b.bookedAt}</div>
                    {b.status !== "Cancelled" && (
                      <button className="cancel-btn" onClick={() => handleCancel(b.id)}>Cancel Booking</button>
                    )}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className={`status-pill ${b.status.toLowerCase()}`}>{b.status}</div>
                    <div style={{ color: "var(--muted)", fontSize: "0.78rem", marginTop: 6 }}>{b.id}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* SQL SCHEMA */}
        {page === "schema" && (
          <div className="schema-page">
            <h2>SQL Schema</h2>
            <p className="sub">Complete database schema for the Flight Reservation System — ready to run in MySQL / PostgreSQL</p>
            <button className="copy-btn" onClick={() => { navigator.clipboard.writeText(SQL_SCHEMA); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
              {copied ? "✓ Copied!" : "📋 Copy SQL"}
            </button>
            <div className="sql-block">
              <pre>{SQL_SCHEMA}</pre>
            </div>
          </div>
        )}

        {toast && <div className="toast">{toast}</div>}
      </div>
    </>
  );
}