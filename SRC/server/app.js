// app.js
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());                 // so Vite (5173) can call this later
app.use(express.json());         // parse JSON bodies

// 1) Simple health check
app.get("/api/ping", (req, res) => {
  res.json({ ok: true, message: "Server is running" });
});

app.get("/api/db-test", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT 1 AS value");
    res.json({ ok: true, rows });
  } catch (err) {
    console.error("DB error:", err); // full error in terminal

    res.status(500).json({
      ok: false,
      error: "Database connection failed",
      details: {
        code: err.code,
        errno: err.errno,
        sqlState: err.sqlState,
        message: err.message,
      },
    });
  }
});



// 3) First real route: list patients with caregiver
app.get("/api/patients", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.patientID,
              p.firstName,
              p.lastName,
              p.volumeLevel,
              p.caregiverID
       FROM Patient p
       ORDER BY p.lastName, p.firstName`
    );
    res.json(rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Failed to fetch patients" });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server listening on http://localhost:${PORT}`);
});
