// controllers/authController.js
const db = require("../db");

// POST /api/auth/login
// Uses email + phoneNumber as password (since no password field in DB)
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        ok: false, 
        error: "Email and password are required" 
      });
    }

    // Check caregiver credentials (using phoneNumber as password)
    const [rows] = await db.query(
      `SELECT caregiverID, firstName, lastName, email, phoneNumber, isActive
       FROM Caregiver
       WHERE email = ? AND phoneNumber = ?`,
      [email, password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ 
        ok: false, 
        error: "Invalid email or password" 
      });
    }

    const caregiver = rows[0];
    
    res.json({
      ok: true,
      message: "Login successful",
      caregiver: {
        caregiverID: caregiver.caregiverID,
        firstName: caregiver.firstName,
        lastName: caregiver.lastName,
        email: caregiver.email,
        isActive: caregiver.isActive
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ ok: false, error: "Login failed" });
  }
};

// GET /api/auth/caregiver/:id
exports.getCaregiverById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [rows] = await db.query(
      `SELECT caregiverID, firstName, lastName, email, phoneNumber, isActive, alertsNotification
       FROM Caregiver
       WHERE caregiverID = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ ok: false, error: "Caregiver not found" });
    }

    res.json({ ok: true, caregiver: rows[0] });
  } catch (err) {
    console.error("Get caregiver error:", err);
    res.status(500).json({ ok: false, error: "Failed to fetch caregiver" });
  }
};

// GET /api/auth/caregivers - Get all caregivers (unique only)
exports.getAllCaregivers = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT caregiverID, firstName, lastName, email, isActive
       FROM Caregiver
       ORDER BY lastName, firstName`
    );

    // Remove duplicates by caregiverID (in case DB has duplicate entries)
    const seen = new Set();
    const uniqueCaregivers = rows.filter(c => {
      if (seen.has(c.caregiverID)) {
        return false;
      }
      seen.add(c.caregiverID);
      return true;
    });

    res.json({ ok: true, caregivers: uniqueCaregivers });
  } catch (err) {
    console.error("Get caregivers error:", err);
    res.status(500).json({ ok: false, error: "Failed to fetch caregivers" });
  }
};


