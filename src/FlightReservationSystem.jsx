import { useState, useEffect, useCallback } from "react";

const API = "http://localhost:5000/api";

// ─── STYLES ──────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Clash+Display:wght@400;500;600;700&family=Satoshi:wght@300;400;500;700&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #06090f;
    --bg2: #0c1220;
    --bg3: #111827;
    --blue: #2563eb;
    --blue2: #3b82f6;
    --cyan: #06b6d4;
    --gold: #f59e0b;
    --red: #ef4444;
    --green: #10b981;
    --white: #f1f5f9;
    --muted: #64748b;
    --border: rgba(99,102,241,0.15);
    --card: rgba(255,255,255,0.03);
    --radius: 16px;
    --fh: 'Plus Jakarta Sans', sans-serif;
    --fb: 'Plus Jakarta Sans', sans-serif;
    --shadow: 0 4px 32px rgba(0,0,0,0.4);
  }

  body { background: var(--bg); color: var(--white); font-family: var(--fb); min-height: 100vh; }

  /* ── SCROLLBAR ── */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }

  /* ── NAV ── */
  .nav {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 48px; background: rgba(6,9,15,0.85);
    backdrop-filter: blur(20px); border-bottom: 1px solid var(--border);
    position: sticky; top: 0; z-index: 100;
  }
  .nav-logo {
    font-family: var(--fh); font-size: 1.5rem; font-weight: 800;
    background: linear-gradient(135deg, #60a5fa, #06b6d4);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    cursor: pointer; letter-spacing: -0.5px;
  }
  .nav-logo em { font-style: normal; color: var(--gold); -webkit-text-fill-color: var(--gold); }
  .nav-links { display: flex; gap: 6px; align-items: center; }
  .nav-btn {
    background: none; border: 1px solid transparent; color: var(--muted);
    padding: 8px 16px; border-radius: 8px; cursor: pointer; font-family: var(--fb);
    font-size: 0.85rem; font-weight: 500; transition: all 0.2s;
  }
  .nav-btn:hover { color: var(--white); border-color: var(--border); }
  .nav-btn.active { background: rgba(37,99,235,0.15); color: var(--blue2); border-color: rgba(59,130,246,0.3); }
  .nav-user {
    display: flex; align-items: center; gap: 10px;
    background: var(--card); border: 1px solid var(--border);
    padding: 6px 14px 6px 6px; border-radius: 40px;
  }
  .nav-avatar {
    width: 28px; height: 28px; background: linear-gradient(135deg, var(--blue), var(--cyan));
    border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font-size: 0.7rem; font-weight: 700; color: white;
  }
  .nav-username { font-size: 0.82rem; font-weight: 600; color: var(--white); }
  .logout-btn {
    background: none; border: none; color: var(--muted); cursor: pointer;
    font-size: 0.75rem; padding: 4px 8px; border-radius: 6px; transition: color 0.2s;
  }
  .logout-btn:hover { color: var(--red); }

  /* ── HERO ── */
  .hero {
    position: relative; overflow: hidden;
    padding: 80px 48px 60px; text-align: center;
    background: radial-gradient(ellipse 100% 80% at 50% -20%, rgba(37,99,235,0.2) 0%, transparent 60%),
                radial-gradient(ellipse 60% 50% at 80% 50%, rgba(6,182,212,0.08) 0%, transparent 50%),
                var(--bg);
  }
  .hero-grid {
    position: absolute; inset: 0; opacity: 0.03;
    background-image: linear-gradient(var(--border) 1px, transparent 1px),
                      linear-gradient(90deg, var(--border) 1px, transparent 1px);
    background-size: 40px 40px;
  }
  .hero-tag {
    display: inline-flex; align-items: center; gap: 6px;
    background: rgba(37,99,235,0.1); border: 1px solid rgba(59,130,246,0.2);
    color: var(--blue2); padding: 4px 14px; border-radius: 40px;
    font-size: 0.72rem; font-weight: 600; letter-spacing: 1px;
    text-transform: uppercase; margin-bottom: 20px;
  }
  .hero h1 {
    font-family: var(--fh); font-size: clamp(2.4rem, 6vw, 4rem);
    font-weight: 800; line-height: 1.05; margin-bottom: 14px; letter-spacing: -1.5px;
  }
  .hero h1 .grad {
    background: linear-gradient(135deg, #60a5fa 0%, #06b6d4 50%, #a78bfa 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }
  .hero p { color: var(--muted); font-size: 1rem; margin-bottom: 44px; font-weight: 400; }

  /* ── SEARCH CARD ── */
  .search-card {
    background: rgba(255,255,255,0.04); border: 1px solid var(--border);
    border-radius: 20px; padding: 28px; max-width: 880px;
    margin: 0 auto; backdrop-filter: blur(16px); position: relative; z-index: 1;
    box-shadow: var(--shadow);
  }
  .search-tabs { display: flex; gap: 6px; margin-bottom: 20px; }
  .s-tab {
    background: none; border: 1px solid var(--border); color: var(--muted);
    padding: 6px 16px; border-radius: 8px; cursor: pointer; font-size: 0.82rem;
    font-family: var(--fb); transition: all 0.2s;
  }
  .s-tab.active { background: var(--blue); color: white; border-color: var(--blue); font-weight: 600; }
  .search-row { display: grid; grid-template-columns: 1fr 1fr 120px auto; gap: 10px; align-items: end; }
  .field label {
    display: block; font-size: 0.68rem; text-transform: uppercase;
    letter-spacing: 1.5px; color: var(--muted); margin-bottom: 6px; font-weight: 600;
  }
  .field select, .field input {
    width: 100%; background: rgba(255,255,255,0.05); border: 1px solid var(--border);
    border-radius: 10px; color: var(--white); padding: 11px 14px; font-family: var(--fb);
    font-size: 0.9rem; outline: none; transition: border 0.2s; appearance: none;
  }
  .field select:focus, .field input:focus { border-color: var(--blue2); background: rgba(255,255,255,0.07); }
  .field select option { background: #0c1220; color: var(--white); }
  .search-btn {
    background: linear-gradient(135deg, var(--blue), var(--cyan));
    border: none; color: white; padding: 11px 24px; border-radius: 10px;
    font-family: var(--fh); font-size: 0.9rem; font-weight: 700;
    cursor: pointer; transition: opacity 0.2s, transform 0.1s; white-space: nowrap;
  }
  .search-btn:hover { opacity: 0.9; transform: translateY(-1px); }
  .search-btn:active { transform: translateY(0); }

  /* ── FILTERS ── */
  .filters-bar {
    background: var(--bg2); border: 1px solid var(--border); border-radius: 12px;
    padding: 16px 20px; margin-bottom: 20px;
    display: flex; gap: 12px; align-items: center; flex-wrap: wrap;
  }
  .filters-bar label { font-size: 0.68rem; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }
  .filter-group { display: flex; flex-direction: column; gap: 4px; }
  .filter-group select, .filter-group input {
    background: rgba(255,255,255,0.05); border: 1px solid var(--border);
    border-radius: 8px; color: var(--white); padding: 7px 12px;
    font-family: var(--fb); font-size: 0.82rem; outline: none;
    transition: border 0.2s; min-width: 120px;
  }
  .filter-group select:focus, .filter-group input:focus { border-color: var(--blue2); }
  .filter-group select option { background: #0c1220; }
  .clear-filter {
    background: none; border: 1px solid var(--border); color: var(--muted);
    padding: 7px 14px; border-radius: 8px; cursor: pointer; font-size: 0.8rem;
    transition: all 0.2s; margin-top: 14px;
  }
  .clear-filter:hover { border-color: var(--red); color: var(--red); }

  /* ── RESULTS PAGE ── */
  .results-page { padding: 36px 48px; max-width: 1020px; margin: 0 auto; }
  .results-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
  .results-header h2 { font-family: var(--fh); font-size: 1.4rem; font-weight: 700; letter-spacing: -0.5px; }
  .badge {
    background: rgba(37,99,235,0.15); color: var(--blue2);
    border: 1px solid rgba(59,130,246,0.2);
    border-radius: 40px; padding: 3px 12px; font-size: 0.78rem; font-weight: 700;
  }
  .sort-row { display: flex; gap: 8px; margin-bottom: 16px; }
  .sort-btn {
    background: none; border: 1px solid var(--border); color: var(--muted);
    padding: 5px 12px; border-radius: 6px; cursor: pointer; font-size: 0.78rem;
    transition: all 0.2s; font-family: var(--fb);
  }
  .sort-btn.active { background: rgba(6,182,212,0.1); color: var(--cyan); border-color: var(--cyan); }

  /* ── FLIGHT CARD ── */
  .flight-card {
    background: var(--card); border: 1px solid var(--border); border-radius: var(--radius);
    padding: 20px 26px; margin-bottom: 12px;
    display: grid; grid-template-columns: 140px 1fr auto 1fr 160px 100px;
    align-items: center; gap: 16px; transition: all 0.2s; cursor: default;
  }
  .flight-card:hover { border-color: rgba(59,130,246,0.4); background: rgba(255,255,255,0.05); transform: translateY(-1px); box-shadow: var(--shadow); }
  .airline-logo {
    width: 40px; height: 40px; border-radius: 10px;
    background: linear-gradient(135deg, var(--blue), var(--cyan));
    display: flex; align-items: center; justify-content: center;
    font-weight: 800; font-size: 0.75rem; color: white; letter-spacing: -0.5px; flex-shrink: 0;
  }
  .airline-info { display: flex; align-items: center; gap: 10px; }
  .airline-name { font-weight: 700; font-size: 0.92rem; }
  .flight-id-tag { color: var(--muted); font-size: 0.72rem; margin-top: 2px; }
  .class-pill {
    display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 0.62rem;
    font-weight: 700; letter-spacing: 0.5px; margin-top: 4px;
    background: rgba(6,182,212,0.1); color: var(--cyan); border: 1px solid rgba(6,182,212,0.2);
  }
  .class-pill.business { background: rgba(245,158,11,0.1); color: var(--gold); border-color: rgba(245,158,11,0.2); }
  .time-block { text-align: center; }
  .time { font-family: var(--fh); font-size: 1.6rem; font-weight: 800; letter-spacing: -1px; }
  .airport-code { color: var(--muted); font-size: 0.72rem; font-weight: 600; letter-spacing: 1px; margin-top: 2px; }
  .route-mid { display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .dur-text { font-size: 0.72rem; color: var(--cyan); font-weight: 600; }
  .route-dots { display: flex; align-items: center; gap: 4px; }
  .dot { width: 5px; height: 5px; border-radius: 50%; background: var(--border); }
  .dot.plane { width: auto; height: auto; background: none; font-size: 0.85rem; }
  .price-col { text-align: right; }
  .price { font-family: var(--fh); font-size: 1.5rem; font-weight: 800; color: var(--gold); letter-spacing: -0.5px; }
  .per-p { color: var(--muted); font-size: 0.68rem; margin-top: 1px; }
  .seats-left { font-size: 0.7rem; margin-top: 4px; color: var(--muted); }
  .seats-left.low { color: var(--red); font-weight: 600; }
  .book-btn {
    width: 100%; background: var(--blue); border: none; color: white;
    padding: 10px 0; border-radius: 10px; font-family: var(--fh); font-weight: 700;
    cursor: pointer; transition: all 0.2s; font-size: 0.88rem;
  }
  .book-btn:hover { background: var(--blue2); transform: translateY(-1px); }
  .book-btn:disabled { background: var(--bg3); color: var(--muted); cursor: not-allowed; transform: none; }

  /* ── BOOKING FORM ── */
  .booking-page { padding: 40px 48px; max-width: 700px; margin: 0 auto; }
  .page-title { font-family: var(--fh); font-size: 1.8rem; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 6px; }
  .page-sub { color: var(--muted); margin-bottom: 28px; font-size: 0.88rem; }
  .form-card {
    background: var(--card); border: 1px solid var(--border);
    border-radius: 20px; padding: 28px;
  }
  .form-section-title { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 2px; color: var(--cyan); font-weight: 700; margin-bottom: 16px; }
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 20px; }
  .fg { display: flex; flex-direction: column; gap: 6px; }
  .fg.full { grid-column: span 2; }
  .fg label { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 1.2px; color: var(--muted); font-weight: 600; }
  .fg input, .fg select {
    background: rgba(255,255,255,0.05); border: 1px solid var(--border);
    border-radius: 10px; color: var(--white); padding: 10px 14px;
    font-family: var(--fb); font-size: 0.9rem; outline: none; transition: border 0.2s;
  }
  .fg input:focus, .fg select:focus { border-color: var(--blue2); }
  .fg select option { background: #0c1220; }

  /* ── SUMMARY BOX ── */
  .summary-box {
    background: rgba(37,99,235,0.05); border: 1px solid rgba(59,130,246,0.2);
    border-radius: 14px; padding: 18px; margin: 20px 0;
  }
  .summary-title { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 2px; color: var(--blue2); font-weight: 700; margin-bottom: 12px; }
  .sum-row { display: flex; justify-content: space-between; font-size: 0.86rem; padding: 5px 0; color: var(--muted); }
  .sum-row span:last-child { color: var(--white); font-weight: 500; }
  .sum-total { border-top: 1px solid var(--border); margin-top: 8px; padding-top: 10px; display: flex; justify-content: space-between; }
  .sum-total span:first-child { font-weight: 700; color: var(--white); }
  .sum-total span:last-child { font-family: var(--fh); font-size: 1.2rem; font-weight: 800; color: var(--gold); }

  .confirm-btn {
    width: 100%; background: linear-gradient(135deg, var(--blue), var(--cyan));
    border: none; color: white; padding: 14px; border-radius: 12px;
    font-family: var(--fh); font-size: 1rem; font-weight: 700; cursor: pointer;
    transition: opacity 0.2s, transform 0.1s;
  }
  .confirm-btn:hover { opacity: 0.9; transform: translateY(-1px); }
  .confirm-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  .back-btn {
    background: none; border: 1px solid var(--border); color: var(--muted);
    padding: 9px 18px; border-radius: 9px; cursor: pointer; font-family: var(--fb);
    font-size: 0.83rem; margin-bottom: 24px; transition: all 0.2s; display: inline-flex; align-items: center; gap: 6px;
  }
  .back-btn:hover { border-color: var(--blue2); color: var(--blue2); }

  /* ── CONFIRMATION ── */
  .confirm-page { padding: 60px 48px; max-width: 620px; margin: 0 auto; text-align: center; }
  .success-ring {
    width: 80px; height: 80px; margin: 0 auto 24px;
    border-radius: 50%; background: rgba(16,185,129,0.1);
    border: 2px solid var(--green);
    display: flex; align-items: center; justify-content: center; font-size: 2.2rem;
    animation: pop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }
  @keyframes pop { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  .booking-ref {
    font-family: var(--fh); font-size: 2.4rem; font-weight: 800; letter-spacing: -1px;
    background: linear-gradient(135deg, var(--cyan), var(--blue2));
    -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin: 12px 0;
  }
  .ticket {
    background: var(--card); border: 1px solid var(--border); border-radius: 16px;
    padding: 24px; text-align: left; margin-top: 24px;
  }
  .ticket-row { display: flex; justify-content: space-between; padding: 9px 0; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 0.86rem; }
  .ticket-row:last-child { border-bottom: none; }
  .ticket-row span:first-child { color: var(--muted); }
  .ticket-row span:last-child { font-weight: 600; }

  /* ── MY BOOKINGS ── */
  .bookings-page { padding: 40px 48px; max-width: 960px; margin: 0 auto; }
  .booking-item {
    background: var(--card); border: 1px solid var(--border); border-radius: var(--radius);
    padding: 20px 24px; margin-bottom: 12px;
    display: flex; justify-content: space-between; align-items: center;
    transition: border-color 0.2s;
  }
  .booking-item:hover { border-color: rgba(59,130,246,0.3); }
  .b-route { font-family: var(--fh); font-size: 1.1rem; font-weight: 700; letter-spacing: -0.3px; }
  .b-meta { color: var(--muted); font-size: 0.8rem; margin-top: 4px; }
  .b-right { text-align: right; display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
  .status-pill { padding: 4px 12px; border-radius: 6px; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.5px; }
  .status-pill.confirmed { background: rgba(16,185,129,0.1); color: var(--green); border: 1px solid rgba(16,185,129,0.2); }
  .status-pill.cancelled { background: rgba(239,68,68,0.1); color: var(--red); border: 1px solid rgba(239,68,68,0.2); }
  .cancel-btn {
    background: none; border: 1px solid rgba(239,68,68,0.3); color: var(--red);
    padding: 5px 12px; border-radius: 7px; cursor: pointer; font-size: 0.75rem;
    transition: all 0.2s; font-family: var(--fb); font-weight: 600;
  }
  .cancel-btn:hover { background: rgba(239,68,68,0.1); }

  /* ── AUTH PAGES ── */
  .auth-page {
    min-height: calc(100vh - 65px); display: flex; align-items: center; justify-content: center;
    padding: 40px 20px;
    background: radial-gradient(ellipse 80% 60% at 50% 0%, rgba(37,99,235,0.12) 0%, transparent 60%), var(--bg);
  }
  .auth-card {
    background: rgba(255,255,255,0.03); border: 1px solid var(--border);
    border-radius: 24px; padding: 40px; width: 100%; max-width: 440px;
    box-shadow: var(--shadow);
  }
  .auth-logo { font-family: var(--fh); font-size: 1.6rem; font-weight: 800; margin-bottom: 6px; text-align: center; }
  .auth-logo span { background: linear-gradient(135deg, #60a5fa, #06b6d4); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .auth-sub { color: var(--muted); font-size: 0.85rem; text-align: center; margin-bottom: 32px; }
  .auth-grid { display: flex; flex-direction: column; gap: 14px; }
  .auth-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .auth-btn {
    width: 100%; background: linear-gradient(135deg, var(--blue), var(--cyan));
    border: none; color: white; padding: 13px; border-radius: 12px;
    font-family: var(--fh); font-size: 0.95rem; font-weight: 700; cursor: pointer;
    transition: opacity 0.2s; margin-top: 6px;
  }
  .auth-btn:hover { opacity: 0.9; }
  .auth-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .auth-switch { text-align: center; margin-top: 20px; font-size: 0.83rem; color: var(--muted); }
  .auth-switch button { background: none; border: none; color: var(--blue2); cursor: pointer; font-weight: 600; font-size: 0.83rem; }
  .auth-switch button:hover { text-decoration: underline; }
  .auth-divider { display: flex; align-items: center; gap: 12px; margin: 4px 0; }
  .auth-divider span { color: var(--muted); font-size: 0.75rem; }
  .auth-divider::before, .auth-divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }

  /* ── STATS STRIP ── */
  .stats-strip {
    display: flex; justify-content: center; gap: 48px;
    padding: 28px 48px; border-bottom: 1px solid var(--border);
    background: var(--bg2);
  }
  .stat { text-align: center; }
  .stat-num { font-family: var(--fh); font-size: 1.6rem; font-weight: 800; color: var(--cyan); }
  .stat-label { color: var(--muted); font-size: 0.75rem; margin-top: 2px; }

  /* ── EMPTY ── */
  .empty { text-align: center; padding: 80px 20px; color: var(--muted); }
  .empty-icon { font-size: 3.5rem; margin-bottom: 14px; opacity: 0.5; }
  .empty p { font-size: 0.9rem; }

  /* ── LOADING ── */
  .loading { text-align: center; padding: 60px; color: var(--muted); }
  .spinner {
    width: 36px; height: 36px; border: 3px solid var(--border);
    border-top-color: var(--blue2); border-radius: 50%;
    animation: spin 0.7s linear infinite; margin: 0 auto 16px;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* ── ERROR / SUCCESS ALERTS ── */
  .alert {
    padding: 12px 16px; border-radius: 10px; font-size: 0.85rem;
    font-weight: 500; margin-bottom: 16px;
  }
  .alert.error { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.2); color: #fca5a5; }
  .alert.success { background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.2); color: #6ee7b7; }

  /* ── TOAST ── */
  .toast {
    position: fixed; bottom: 28px; right: 28px;
    padding: 12px 20px; border-radius: 10px; font-weight: 600; font-size: 0.85rem;
    animation: slideUp 0.3s ease; z-index: 999; max-width: 300px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.4);
  }
  .toast.success { background: var(--green); color: white; }
  .toast.error { background: var(--red); color: white; }
  .toast.info { background: var(--blue); color: white; }
  @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

  /* ── SCHEMA ── */
  .schema-page { padding: 40px 48px; max-width: 960px; margin: 0 auto; }
  .sql-block { background: #020810; border: 1px solid var(--border); border-radius: 16px; padding: 28px; overflow-x: auto; }
  .sql-block pre { font-family: 'Courier New', monospace; font-size: 0.78rem; line-height: 1.8; color: #7dd3fc; white-space: pre; }
  .copy-btn {
    background: rgba(6,182,212,0.1); border: 1px solid rgba(6,182,212,0.2); color: var(--cyan);
    padding: 7px 16px; border-radius: 8px; cursor: pointer; font-size: 0.8rem;
    transition: all 0.2s; margin-bottom: 12px; font-family: var(--fb);
  }
  .copy-btn:hover { background: rgba(6,182,212,0.2); }

  @media (max-width: 768px) {
    .nav { padding: 14px 20px; }
    .hero { padding: 50px 20px 40px; }
    .search-row { grid-template-columns: 1fr 1fr; }
    .results-page, .bookings-page, .booking-page { padding: 24px 20px; }
    .flight-card { grid-template-columns: 1fr 1fr; gap: 10px; }
    .form-grid { grid-template-columns: 1fr; }
    .fg.full { grid-column: span 1; }
    .stats-strip { gap: 24px; padding: 20px; }
    .auth-row { grid-template-columns: 1fr; }
  }
`;

const SQL_SCHEMA = `-- FLIGHT RESERVATION SYSTEM — SQL SCHEMA
CREATE TABLE Airport ( airport_code CHAR(3) PRIMARY KEY, city VARCHAR(50), country VARCHAR(50), airport_name VARCHAR(100) );
CREATE TABLE Airline ( airline_id INT PRIMARY KEY AUTO_INCREMENT, name VARCHAR(50), iata_code CHAR(2) UNIQUE );
CREATE TABLE Flight ( flight_id VARCHAR(10) PRIMARY KEY, airline_id INT, from_airport CHAR(3), to_airport CHAR(3), departure_time TIME, arrival_time TIME, duration VARCHAR(10), price DECIMAL(10,2), total_seats INT, available_seats INT, class ENUM('Economy','Business','First') DEFAULT 'Economy', FOREIGN KEY (airline_id) REFERENCES Airline(airline_id), FOREIGN KEY (from_airport) REFERENCES Airport(airport_code), FOREIGN KEY (to_airport) REFERENCES Airport(airport_code) );
CREATE TABLE Passenger ( passenger_id INT PRIMARY KEY AUTO_INCREMENT, full_name VARCHAR(100), email VARCHAR(100) UNIQUE, phone VARCHAR(15), dob DATE, passport_no VARCHAR(20) );
CREATE TABLE Booking ( booking_id VARCHAR(10) PRIMARY KEY, flight_id VARCHAR(10), passenger_id INT, num_passengers INT DEFAULT 1, total_amount DECIMAL(10,2), status ENUM('Confirmed','Cancelled','Pending') DEFAULT 'Confirmed', booked_at DATETIME DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (flight_id) REFERENCES Flight(flight_id), FOREIGN KEY (passenger_id) REFERENCES Passenger(passenger_id) );
CREATE TABLE Payment ( payment_id INT PRIMARY KEY AUTO_INCREMENT, booking_id VARCHAR(10), amount DECIMAL(10,2), method ENUM('Card','UPI','NetBanking','Wallet'), status ENUM('Success','Failed','Pending') DEFAULT 'Pending', paid_at DATETIME DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (booking_id) REFERENCES Booking(booking_id) );`;

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const initials = (name) => name ? name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() : "?";
const fmt = (t) => t ? t.slice(0, 5) : "--:--";
const fmtPrice = (p) => `₹${Number(p).toLocaleString("en-IN")}`;

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");
  const [user, setUser] = useState(null);
  const [airports, setAirports] = useState([]);
  const [airlines, setAirlines] = useState([]);

  // Search
  const [searchForm, setSearchForm] = useState({ from: "", to: "", passengers: "1" });
  const [results, setResults] = useState([]);
  const [filters, setFilters] = useState({ airline: "", class: "", maxPrice: "" });
  const [sort, setSort] = useState("price");
  const [loading, setLoading] = useState(false);

  // Booking
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [bookingForm, setBookingForm] = useState({ payment: "Card" });
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Coupon
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");

  // My Bookings
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  // Auth
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({});
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Toast
  const [toast, setToast] = useState(null);

  const [copied, setCopied] = useState(false);

  // Load airports & airlines on mount
  useEffect(() => {
    fetch(`${API}/airports`).then(r => r.json()).then(setAirports).catch(() => {});
    fetch(`${API}/airlines`).then(r => r.json()).then(setAirlines).catch(() => {});
  }, []);

  useEffect(() => {
    if (toast) { const t = setTimeout(() => setToast(null), 3500); return () => clearTimeout(t); }
  }, [toast]);

  const showToast = (msg, type = "info") => setToast({ msg, type });

  // ── AUTH ────────────────────────────────────────────────────────────────────
  const handleAuth = async () => {
    setAuthError(""); setAuthLoading(true);
    try {
      const endpoint = authMode === "login" ? "/login" : "/register";
      const res = await fetch(`${API}${endpoint}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(authForm)
      });
      const data = await res.json();
      if (!res.ok) { setAuthError(data.error); return; }
      setUser(data);
      showToast(`Welcome, ${data.full_name}! ✈️`, "success");
      setPage("home");
    } catch {
      setAuthError("Connection error. Is the server running?");
    } finally { setAuthLoading(false); }
  };

  // ── SEARCH ──────────────────────────────────────────────────────────────────
  const handleSearch = async () => {
    if (!searchForm.from || !searchForm.to) { showToast("Select origin and destination", "error"); return; }
    if (searchForm.from === searchForm.to) { showToast("Origin and destination must differ", "error"); return; }
    setLoading(true);
    try {
      const params = new URLSearchParams({
        from: searchForm.from, to: searchForm.to,
        passengers: searchForm.passengers,
        ...(filters.airline && { airline: filters.airline }),
        ...(filters.class && { class: filters.class }),
        ...(filters.maxPrice && { maxPrice: filters.maxPrice }),
      });
      const res = await fetch(`${API}/flights?${params}`);
      const data = await res.json();
      setResults(data);
      setPage("results");
    } catch { showToast("Could not fetch flights. Is the server running?", "error"); }
    finally { setLoading(false); }
  };

  // ── BOOK ────────────────────────────────────────────────────────────────────
  const handleApplyCoupon = async () => {
    const cleanCode = couponCode.trim().toUpperCase();
    if (!cleanCode) return;
    setCouponLoading(true); setCouponError("");
    const baseTotal = selectedFlight.price * parseInt(searchForm.passengers);
    try {
      const res = await fetch(`${API}/coupon`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: cleanCode, amount: baseTotal })
      });
      const text = await res.text();
      let data;
      try { data = text ? JSON.parse(text) : {}; } catch { data = { error: text || "Could not validate coupon" }; }
      if (!res.ok) {
        setCouponError(data.error || `Coupon validation failed (${res.status})`);
        setCoupon(null);
      } else {
        setCoupon(data);
        showToast(`✅ Coupon applied! You save ₹${data.discount_amount}`, "success");
      }
    } catch (err) {
      setCouponError(err?.message || "Could not validate coupon");
      setCoupon(null);
    } finally { setCouponLoading(false); }
  };

  const handleBook = (flight) => {
    if (!user) { showToast("Please login to book a flight", "error"); setPage("auth"); return; }
    setSelectedFlight(flight); setCoupon(null); setCouponCode(""); setCouponError(""); setPage("booking");
  };

  const handleConfirm = async () => {
    setBookingLoading(true);
    try {
      const baseTotal = selectedFlight.price * parseInt(searchForm.passengers);
      const total = coupon ? coupon.final_amount : baseTotal;
      const res = await fetch(`${API}/book`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          flight_id: selectedFlight.flight_id,
          passenger_id: user.passenger_id,
          num_passengers: parseInt(searchForm.passengers),
          total_amount: total,
          payment_method: bookingForm.payment
        })
      });
      const data = await res.json();
      if (!res.ok) { showToast(data.error, "error"); return; }
      setConfirmedBooking({ ...data, flight: selectedFlight, total, passengers: searchForm.passengers, payment: bookingForm.payment });
      setPage("confirmed");
      showToast("Booking Confirmed! 🎉", "success");
    } catch { showToast("Booking failed. Try again.", "error"); }
    finally { setBookingLoading(false); }
  };

  // ── MY BOOKINGS ─────────────────────────────────────────────────────────────
  const loadBookings = useCallback(async () => {
    if (!user) return;
    setBookingsLoading(true);
    try {
      const res = await fetch(`${API}/bookings/${user.passenger_id}`);
      const data = await res.json();
      setBookings(data);
    } catch { showToast("Could not load bookings", "error"); }
    finally { setBookingsLoading(false); }
  }, [user]);

  useEffect(() => { if (page === "mybookings") loadBookings(); }, [page, loadBookings]);

  const handleCancel = async (booking_id) => {
    try {
      const res = await fetch(`${API}/cancel/${booking_id}`, { method: "PUT" });
      const data = await res.json();
      if (!res.ok) { showToast(data.error, "error"); return; }
      showToast("Booking cancelled", "info");
      loadBookings();
    } catch { showToast("Cancel failed", "error"); }
  };

  // ── SORTED RESULTS ───────────────────────────────────────────────────────────
  const sortedResults = [...results].sort((a, b) => {
    if (sort === "price") return a.price - b.price;
    if (sort === "duration") return a.duration?.localeCompare(b.duration);
    if (sort === "dep") return a.departure_time?.localeCompare(b.departure_time);
    return 0;
  });

  const airlineInitials = (name) => name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <>
      <style>{styles}</style>
      <div>

        {/* ── NAV ── */}
        <nav className="nav">
          <div className="nav-logo" onClick={() => setPage("home")}>Sky<em>Link</em></div>
          <div className="nav-links">
            <button className={`nav-btn ${page === "home" || page === "results" ? "active" : ""}`} onClick={() => setPage("home")}>✈ Flights</button>
            {user && <button className={`nav-btn ${page === "mybookings" ? "active" : ""}`} onClick={() => setPage("mybookings")}>📋 My Bookings</button>}
            <button className={`nav-btn ${page === "schema" ? "active" : ""}`} onClick={() => setPage("schema")}>🗄 SQL Schema</button>
            {user ? (
              <div className="nav-user">
                <div className="nav-avatar">{initials(user.full_name)}</div>
                <span className="nav-username">{user.full_name.split(" ")[0]}</span>
                <button className="logout-btn" onClick={() => { setUser(null); setPage("home"); showToast("Logged out", "info"); }}>✕</button>
              </div>
            ) : (
              <button className="nav-btn" onClick={() => { setAuthMode("login"); setPage("auth"); }}>Login / Register</button>
            )}
          </div>
        </nav>

        {/* ── HOME ── */}
        {page === "home" && (
          <>
            <div className="hero">
              <div className="hero-grid" />
              <div className="hero-tag">✦ Flight Reservation System</div>
              <h1>Fly Anywhere,<br /><span className="grad">Book Instantly</span></h1>
              <p>Search and book flights across all major Indian and international routes</p>
              <div className="search-card">
                <div className="search-row">
                  <div className="field">
                    <label>From</label>
                    <select value={searchForm.from} onChange={e => setSearchForm({ ...searchForm, from: e.target.value })}>
                      <option value="">Origin City</option>
                      {airports.map(a => <option key={a.airport_code} value={a.airport_code}>{a.city} ({a.airport_code})</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>To</label>
                    <select value={searchForm.to} onChange={e => setSearchForm({ ...searchForm, to: e.target.value })}>
                      <option value="">Destination City</option>
                      {airports.map(a => <option key={a.airport_code} value={a.airport_code}>{a.city} ({a.airport_code})</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Passengers</label>
                    <select value={searchForm.passengers} onChange={e => setSearchForm({ ...searchForm, passengers: e.target.value })}>
                      {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} Pax</option>)}
                    </select>
                  </div>
                  <button className="search-btn" onClick={handleSearch} disabled={loading}>
                    {loading ? "..." : "Search →"}
                  </button>
                </div>
              </div>
            </div>
            <div className="stats-strip">
              <div className="stat"><div className="stat-num">10+</div><div className="stat-label">Flights</div></div>
              <div className="stat"><div className="stat-num">8</div><div className="stat-label">Airports</div></div>
              <div className="stat"><div className="stat-num">5</div><div className="stat-label">Airlines</div></div>
              <div className="stat"><div className="stat-num">100%</div><div className="stat-label">Secure</div></div>
            </div>
          </>
        )}

        {/* ── RESULTS ── */}
        {page === "results" && (
          <div className="results-page">
            <button className="back-btn" onClick={() => setPage("home")}>← Back</button>
            <div className="results-header">
              <h2>{airports.find(a => a.airport_code === searchForm.from)?.city || searchForm.from} → {airports.find(a => a.airport_code === searchForm.to)?.city || searchForm.to}</h2>
              <span className="badge">{results.length} flights</span>
            </div>

            {/* Filters */}
            <div className="filters-bar">
              <div className="filter-group">
                <label>Airline</label>
                <select value={filters.airline} onChange={e => setFilters({ ...filters, airline: e.target.value })}>
                  <option value="">All Airlines</option>
                  {airlines.map(a => <option key={a.name} value={a.name}>{a.name}</option>)}
                </select>
              </div>
              <div className="filter-group">
                <label>Class</label>
                <select value={filters.class} onChange={e => setFilters({ ...filters, class: e.target.value })}>
                  <option value="">All Classes</option>
                  <option>Economy</option>
                  <option>Business</option>
                  <option>First</option>
                </select>
              </div>
              <div className="filter-group">
                <label>Max Price (₹)</label>
                <input type="number" placeholder="e.g. 10000" value={filters.maxPrice} onChange={e => setFilters({ ...filters, maxPrice: e.target.value })} />
              </div>
              <button className="search-btn" style={{ marginTop: 14, padding: "8px 16px", fontSize: "0.82rem" }} onClick={handleSearch}>Apply</button>
              <button className="clear-filter" onClick={() => { setFilters({ airline: "", class: "", maxPrice: "" }); handleSearch(); }}>Clear</button>
            </div>

            {/* Sort */}
            <div className="sort-row">
              <span style={{ color: "var(--muted)", fontSize: "0.78rem", alignSelf: "center" }}>Sort:</span>
              {["price", "dep", "duration"].map(s => (
                <button key={s} className={`sort-btn ${sort === s ? "active" : ""}`} onClick={() => setSort(s)}>
                  {s === "price" ? "💰 Price" : s === "dep" ? "🕐 Departure" : "⏱ Duration"}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="loading"><div className="spinner" /><p>Searching flights...</p></div>
            ) : sortedResults.length === 0 ? (
              <div className="empty"><div className="empty-icon">🔍</div><p>No flights found for this route.</p></div>
            ) : (
              sortedResults.map(f => (
                <div className="flight-card" key={f.flight_id}>
                  <div className="airline-info">
                    <div className="airline-logo">{airlineInitials(f.airline)}</div>
                    <div>
                      <div className="airline-name">{f.airline}</div>
                      <div className="flight-id-tag">{f.flight_id}</div>
                      <span className={`class-pill ${f.class === "Business" ? "business" : ""}`}>{f.class}</span>
                    </div>
                  </div>
                  <div className="time-block">
                    <div className="time">{fmt(f.departure_time)}</div>
                    <div className="airport-code">{f.from_airport}</div>
                    <div style={{ color: "var(--muted)", fontSize: "0.7rem" }}>{f.from_city}</div>
                  </div>
                  <div className="route-mid">
                    <div className="dur-text">{f.duration}</div>
                    <div className="route-dots">
                      <div className="dot" /><div className="dot" />
                      <div className="dot plane">✈</div>
                      <div className="dot" /><div className="dot" />
                    </div>
                    <div style={{ fontSize: "0.65rem", color: "var(--muted)" }}>Direct</div>
                  </div>
                  <div className="time-block">
                    <div className="time">{fmt(f.arrival_time)}</div>
                    <div className="airport-code">{f.to_airport}</div>
                    <div style={{ color: "var(--muted)", fontSize: "0.7rem" }}>{f.to_city}</div>
                  </div>
                  <div className="price-col">
                    <div className="price">{fmtPrice(f.price)}</div>
                    <div className="per-p">per person</div>
                    <div className={`seats-left ${f.available_seats < 15 ? "low" : ""}`}>
                      {f.available_seats < 15 ? `⚠ ${f.available_seats} seats left` : `${f.available_seats} seats`}
                    </div>
                  </div>
                  <button className="book-btn" onClick={() => handleBook(f)} disabled={f.available_seats === 0}>
                    {f.available_seats === 0 ? "Full" : "Book Now"}
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── BOOKING ── */}
        {page === "booking" && selectedFlight && (
          <div className="booking-page">
            <button className="back-btn" onClick={() => setPage("results")}>← Back to Results</button>
            <div className="page-title">Complete Booking</div>
            <p className="page-sub">{selectedFlight.airline} · {selectedFlight.flight_id} · {selectedFlight.from_city} → {selectedFlight.to_city}</p>
            <div className="form-card">
              <div className="form-section-title">Payment Method</div>
              <div className="form-grid">
                <div className="fg full">
                  <label>Payment Method</label>
                  <select value={bookingForm.payment} onChange={e => setBookingForm({ ...bookingForm, payment: e.target.value })}>
                    <option>Card</option><option>UPI</option>
                    <option>NetBanking</option><option>Wallet</option>
                  </select>
                </div>
              </div>
              {/* COUPON BOX */}
              <div style={{ margin: "16px 0", background: "rgba(245,158,11,0.05)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 12, padding: 16 }}>
                <div style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: 2, color: "var(--gold)", fontWeight: 700, marginBottom: 10 }}>🏷️ Apply Discount Code</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    placeholder="Enter coupon code e.g. SKYLINK10"
                    value={couponCode}
                    onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(""); setCoupon(null); }}
                    style={{ flex: 1, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(245,158,11,0.3)", borderRadius: 8, color: "var(--white)", padding: "9px 12px", fontFamily: "var(--fb)", fontSize: "0.88rem", outline: "none" }}
                  />
                  <button onClick={handleApplyCoupon} disabled={couponLoading || !couponCode}
                    style={{ background: "var(--gold)", border: "none", color: "#000", padding: "9px 16px", borderRadius: 8, fontWeight: 700, cursor: "pointer", fontSize: "0.82rem", opacity: (!couponCode || couponLoading) ? 0.5 : 1 }}>
                    {couponLoading ? "..." : "Apply"}
                  </button>
                </div>
                {couponError && <div style={{ color: "#fca5a5", fontSize: "0.78rem", marginTop: 6 }}>❌ {couponError}</div>}
                {coupon && <div style={{ color: "#6ee7b7", fontSize: "0.78rem", marginTop: 6 }}>✅ {coupon.description} — You save {fmtPrice(coupon.discount_amount)}!</div>}
                <div style={{ color: "var(--muted)", fontSize: "0.7rem", marginTop: 8 }}>Try: SKYLINK10 · FIRST20 · SAVE500 · WELCOME15</div>
              </div>

              <div className="summary-box">
                <div className="summary-title">Booking Summary</div>
                <div className="sum-row"><span>Passenger</span><span>{user?.full_name}</span></div>
                <div className="sum-row"><span>Flight</span><span>{selectedFlight.airline} · {selectedFlight.flight_id}</span></div>
                <div className="sum-row"><span>Route</span><span>{selectedFlight.from_airport} → {selectedFlight.to_airport}</span></div>
                <div className="sum-row"><span>Time</span><span>{fmt(selectedFlight.departure_time)} → {fmt(selectedFlight.arrival_time)}</span></div>
                <div className="sum-row"><span>Class</span><span>{selectedFlight.class}</span></div>
                <div className="sum-row"><span>Passengers</span><span>{searchForm.passengers}</span></div>
                <div className="sum-row"><span>Price/Person</span><span>{fmtPrice(selectedFlight.price)}</span></div>
                {coupon && <div className="sum-row"><span style={{color:"var(--green)"}}>Discount ({coupon.code})</span><span style={{color:"var(--green)"}}>- {fmtPrice(coupon.discount_amount)}</span></div>}
                <div className="sum-total">
                  <span>Total Amount</span>
                  <span>{coupon ? fmtPrice(coupon.final_amount) : fmtPrice(selectedFlight.price * parseInt(searchForm.passengers))}</span>
                </div>
              </div>
              <button className="confirm-btn" onClick={handleConfirm} disabled={bookingLoading}>
                {bookingLoading ? "Processing..." : `Confirm & Pay ${coupon ? fmtPrice(coupon.final_amount) : fmtPrice(selectedFlight.price * parseInt(searchForm.passengers))}`}
              </button>
            </div>
          </div>
        )}

        {/* ── CONFIRMED ── */}
        {page === "confirmed" && confirmedBooking && (
          <div className="confirm-page">
            <div className="success-ring">✓</div>
            <h2 style={{ fontFamily: "var(--fh)", fontSize: "2rem", fontWeight: 800, letterSpacing: "-0.5px" }}>Booking Confirmed!</h2>
            <p style={{ color: "var(--muted)", marginTop: 6 }}>Your booking reference</p>
            <div className="booking-ref">{confirmedBooking.booking_id}</div>
            <div className="ticket">
              <div className="ticket-row"><span>Passenger</span><span>{user?.full_name}</span></div>
              <div className="ticket-row"><span>Flight</span><span>{confirmedBooking.flight.airline} · {confirmedBooking.flight.flight_id}</span></div>
              <div className="ticket-row"><span>Route</span><span>{confirmedBooking.flight.from_airport} → {confirmedBooking.flight.to_airport}</span></div>
              <div className="ticket-row"><span>Departure</span><span>{fmt(confirmedBooking.flight.departure_time)}</span></div>
              <div className="ticket-row"><span>Class</span><span>{confirmedBooking.flight.class}</span></div>
              <div className="ticket-row"><span>Passengers</span><span>{confirmedBooking.passengers}</span></div>
              <div className="ticket-row"><span>Payment</span><span>{confirmedBooking.payment}</span></div>
              <div className="ticket-row"><span>Total Paid</span><span style={{ color: "var(--gold)", fontWeight: 700 }}>{fmtPrice(confirmedBooking.total)}</span></div>
              <div className="ticket-row"><span>Status</span><span style={{ color: "var(--green)", fontWeight: 700 }}>✓ Confirmed</span></div>
            </div>
            <button className="confirm-btn" style={{ marginTop: 24 }} onClick={() => setPage("mybookings")}>View My Bookings →</button>
          </div>
        )}

        {/* ── MY BOOKINGS ── */}
        {page === "mybookings" && (
          <div className="bookings-page">
            <div className="page-title">My Bookings</div>
            <p className="page-sub" style={{ marginBottom: 24 }}>All your flight reservations</p>
            {bookingsLoading ? (
              <div className="loading"><div className="spinner" /><p>Loading bookings...</p></div>
            ) : bookings.length === 0 ? (
              <div className="empty"><div className="empty-icon">🎫</div><p>No bookings yet. Search for a flight!</p></div>
            ) : (
              bookings.map(b => (
                <div className="booking-item" key={b.booking_id}>
                  <div>
                    <div className="b-route">{b.from_city} → {b.to_city}</div>
                    <div className="b-meta">{b.airline} · {b.flight_id} · {fmt(b.departure_time)} → {fmt(b.arrival_time)} · {b.class}</div>
                    <div className="b-meta">{b.num_passengers} pax · {fmtPrice(b.total_amount)} · {new Date(b.booked_at).toLocaleDateString("en-IN")}</div>
                    {b.status === "Confirmed" && (
                      <button className="cancel-btn" style={{ marginTop: 8 }} onClick={() => handleCancel(b.booking_id)}>Cancel Booking</button>
                    )}
                  </div>
                  <div className="b-right">
                    <span className={`status-pill ${b.status.toLowerCase()}`}>{b.status}</span>
                    <span style={{ color: "var(--muted)", fontSize: "0.72rem" }}>{b.booking_id}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── AUTH ── */}
        {page === "auth" && (
          <div className="auth-page">
            <div className="auth-card">
              <div className="auth-logo">Sky<span>Link</span></div>
              <div className="auth-sub">{authMode === "login" ? "Welcome back! Login to continue" : "Create your account to get started"}</div>
              {authError && <div className="alert error">{authError}</div>}
              <div className="auth-grid">
                {authMode === "register" && (
                  <div className="auth-row">
                    <div className="fg">
                      <label>Full Name *</label>
                      <input placeholder="Rahul Sharma" value={authForm.full_name || ""} onChange={e => setAuthForm({ ...authForm, full_name: e.target.value })} />
                    </div>
                    <div className="fg">
                      <label>Phone *</label>
                      <input placeholder="9999999999" value={authForm.phone || ""} onChange={e => setAuthForm({ ...authForm, phone: e.target.value })} />
                    </div>
                  </div>
                )}
                <div className="fg">
                  <label>Email *</label>
                  <input type="email" placeholder="you@email.com" value={authForm.email || ""} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} />
                </div>
                {authMode === "login" ? (
                  <div className="fg">
                    <label>Phone (used as password) *</label>
                    <input placeholder="Your registered phone number" value={authForm.phone || ""} onChange={e => setAuthForm({ ...authForm, phone: e.target.value })} />
                  </div>
                ) : (
                  <div className="auth-row">
                    <div className="fg">
                      <label>Date of Birth</label>
                      <input type="date" value={authForm.dob || ""} onChange={e => setAuthForm({ ...authForm, dob: e.target.value })} />
                    </div>
                    <div className="fg">
                      <label>Passport No.</label>
                      <input placeholder="Optional" value={authForm.passport_no || ""} onChange={e => setAuthForm({ ...authForm, passport_no: e.target.value })} />
                    </div>
                  </div>
                )}
                <button className="auth-btn" onClick={handleAuth} disabled={authLoading}>
                  {authLoading ? "Please wait..." : authMode === "login" ? "Login →" : "Create Account →"}
                </button>
              </div>
              <div className="auth-switch">
                {authMode === "login" ? (
                  <>Don't have an account? <button onClick={() => { setAuthMode("register"); setAuthError(""); setAuthForm({}); }}>Register here</button></>
                ) : (
                  <>Already have an account? <button onClick={() => { setAuthMode("login"); setAuthError(""); setAuthForm({}); }}>Login here</button></>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── SQL SCHEMA ── */}
        {page === "schema" && (
          <div className="schema-page">
            <div className="page-title">SQL Schema</div>
            <p className="page-sub" style={{ marginBottom: 20 }}>Complete database schema — ready to run in MySQL</p>
            <button className="copy-btn" onClick={() => { navigator.clipboard.writeText(SQL_SCHEMA); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
              {copied ? "✓ Copied!" : "📋 Copy SQL"}
            </button>
            <div className="sql-block"><pre>{SQL_SCHEMA}</pre></div>
          </div>
        )}

        {/* ── TOAST ── */}
        {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
      </div>
    </>
  );
}

