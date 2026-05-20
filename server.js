const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ── DATABASE CONNECTION ──────────────────────────────────────────────────────
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Muskan@123',
  database: 'flight_db'
});

db.connect((err) => {
  if (err) {
    console.log('❌ DB Error:', err.message);
  } else {
    console.log('✅ Connected to MySQL!');
  }
});

// ── AUTH: REGISTER ────────────────────────────────────────────────────────────
app.post('/api/register', (req, res) => {
  const { full_name, email, phone, dob, passport_no } = req.body;
  if (!full_name || !email || !phone) {
    return res.status(400).json({ error: 'Name, email and phone are required' });
  }
  const sql = `INSERT INTO Passenger (full_name, email, phone, dob, passport_no)
               VALUES (?, ?, ?, ?, ?)`;
  db.query(sql, [full_name, email, phone, dob || null, passport_no || null], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Email already registered' });
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Registered successfully', passenger_id: result.insertId, full_name, email });
  });
});

// ── AUTH: LOGIN ───────────────────────────────────────────────────────────────
app.post('/api/login', (req, res) => {
  const { email, phone } = req.body;
  if (!email || !phone) return res.status(400).json({ error: 'Email and phone are required' });
  db.query('SELECT * FROM Passenger WHERE email = ? AND phone = ?', [email, phone], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (rows.length === 0) return res.status(401).json({ error: 'Invalid email or phone number' });
    const { passenger_id, full_name, email: userEmail } = rows[0];
    res.json({ message: 'Login successful', passenger_id, full_name, email: userEmail });
  });
});

// ── SEARCH FLIGHTS ────────────────────────────────────────────────────────────
app.get('/api/flights', (req, res) => {
  const { from, to, passengers = 1, minPrice, maxPrice, airline, class: flightClass } = req.query;
  let sql = `
    SELECT f.flight_id, f.departure_time, f.arrival_time, f.duration,
           f.price, f.available_seats, f.class,
           al.name AS airline, a1.city AS from_city, a2.city AS to_city,
           f.from_airport, f.to_airport
    FROM Flight f
    JOIN Airline al ON f.airline_id = al.airline_id
    JOIN Airport a1 ON f.from_airport = a1.airport_code
    JOIN Airport a2 ON f.to_airport = a2.airport_code
    WHERE f.available_seats >= ?
  `;
  const params = [parseInt(passengers)];

  if (from) { sql += ' AND f.from_airport = ?'; params.push(from); }
  if (to)   { sql += ' AND f.to_airport = ?';   params.push(to); }
  if (minPrice) { sql += ' AND f.price >= ?'; params.push(minPrice); }
  if (maxPrice) { sql += ' AND f.price <= ?'; params.push(maxPrice); }
  if (airline)  { sql += ' AND al.name = ?'; params.push(airline); }
  if (flightClass) { sql += ' AND f.class = ?'; params.push(flightClass); }

  sql += ' ORDER BY f.price ASC';

  db.query(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ── BOOK A FLIGHT ─────────────────────────────────────────────────────────────
app.post('/api/book', (req, res) => {
  const { flight_id, passenger_id, num_passengers, total_amount, payment_method } = req.body;
  if (!flight_id || !passenger_id || !num_passengers || !total_amount) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const booking_id = 'BK' + Date.now().toString().slice(-8);

  db.beginTransaction((err) => {
    if (err) return res.status(500).json({ error: err.message });

    // Insert booking
    db.query(
      `INSERT INTO Booking (booking_id, flight_id, passenger_id, num_passengers, total_amount, status)
       VALUES (?, ?, ?, ?, ?, 'Confirmed')`,
      [booking_id, flight_id, passenger_id, num_passengers, total_amount],
      (err) => {
        if (err) {
          return db.rollback(() => res.status(500).json({ error: err.message }));
        }

        // Insert payment
        db.query(
          `INSERT INTO Payment (booking_id, amount, method, status) VALUES (?, ?, ?, 'Success')`,
          [booking_id, total_amount, payment_method || 'Card'],
          (err) => {
            if (err) {
              return db.rollback(() => res.status(500).json({ error: err.message }));
            }

            db.commit((err) => {
              if (err) return db.rollback(() => res.status(500).json({ error: err.message }));
              res.json({ message: 'Booking confirmed!', booking_id });
            });
          }
        );
      }
    );
  });
});

// ── MY BOOKINGS ───────────────────────────────────────────────────────────────
app.get('/api/bookings/:passenger_id', (req, res) => {
  const sql = `
    SELECT b.booking_id, b.num_passengers, b.total_amount, b.status, b.booked_at,
           f.flight_id, f.departure_time, f.arrival_time, f.class,
           al.name AS airline,
           a1.city AS from_city, a2.city AS to_city,
           f.from_airport, f.to_airport
    FROM Booking b
    JOIN Flight f   ON b.flight_id = f.flight_id
    JOIN Airline al ON f.airline_id = al.airline_id
    JOIN Airport a1 ON f.from_airport = a1.airport_code
    JOIN Airport a2 ON f.to_airport   = a2.airport_code
    WHERE b.passenger_id = ?
    ORDER BY b.booked_at DESC
  `;
  db.query(sql, [req.params.passenger_id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ── CANCEL BOOKING ────────────────────────────────────────────────────────────
app.put('/api/cancel/:booking_id', (req, res) => {
  db.query(
    `UPDATE Booking SET status = 'Cancelled' WHERE booking_id = ?`,
    [req.params.booking_id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Booking not found' });
      res.json({ message: 'Booking cancelled successfully' });
    }
  );
});

// ── GET AIRPORTS ──────────────────────────────────────────────────────────────
app.get('/api/airports', (req, res) => {
  db.query('SELECT * FROM Airport ORDER BY city', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ── GET AIRLINES ──────────────────────────────────────────────────────────────
app.get('/api/airlines', (req, res) => {
  db.query('SELECT DISTINCT name FROM Airline ORDER BY name', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ── VALIDATE COUPON ───────────────────────────────────────────────────────────
app.post('/api/coupon', (req, res) => {
  const code = typeof req.body.code === 'string' ? req.body.code.trim().toUpperCase() : '';
  const amount = Number(req.body.amount);

  if (!code) return res.status(400).json({ error: 'Coupon code is required' });
  if (Number.isNaN(amount) || amount <= 0) return res.status(400).json({ error: 'Invalid amount' });

  db.query(
    'SELECT * FROM Coupon WHERE code = ? AND is_active = 1',
    [code],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      if (rows.length === 0) return res.status(404).json({ error: 'Invalid or expired coupon code' });
      const coupon = rows[0];
      let discount = 0;
      if (coupon.type === 'percent') {
        discount = Math.round((amount * coupon.discount) / 100);
      } else {
        discount = Math.min(coupon.discount, amount);
      }
      res.json({
        valid: true,
        code: coupon.code,
        type: coupon.type,
        discount_value: coupon.discount,
        discount_amount: discount,
        final_amount: amount - discount,
        description: coupon.description
      });
    }
  );
});

// ── START SERVER ──────────────────────────────────────────────────────────────
app.listen(5000, () => {
  console.log('🚀 Server running at http://localhost:5000');
});