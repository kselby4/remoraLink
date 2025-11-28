// controllers/patientController.js
const db = require("../db");

// GET /api/patients - Get all patients with caregiver info
exports.getAllPatients = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT 
         p.patientID,
         p.firstName,
         p.lastName,
         p.dateOfBirth,
         p.phone,
         p.allergies,
         p.dementiaStage,
         p.caregiverID,
         c.firstName AS caregiverFirstName,
         c.lastName AS caregiverLastName,
         pr.volumeLevel,
         pr.communicationLanguage,
         pr.voiceType
       FROM Patient p
       LEFT JOIN Caregiver c ON p.caregiverID = c.caregiverID
       LEFT JOIN Preferences pr ON p.patientID = pr.patientID
       ORDER BY p.lastName, p.firstName`
    );
    res.json({ ok: true, patients: rows });
  } catch (err) {
    console.error("Get all patients error:", err);
    res.status(500).json({ ok: false, error: "Failed to fetch patients" });
  }
};

// GET /api/patients/severe - Get severe dementia patients with caregiver
exports.getSeverePatients = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT 
         p.patientID,
         p.firstName AS patientFirstName,
         p.lastName AS patientLastName,
         p.dementiaStage,
         p.phone,
         c.caregiverID,
         c.firstName AS caregiverFirstName,
         c.lastName AS caregiverLastName,
         c.email AS caregiverEmail
       FROM Patient p
       JOIN Caregiver c ON p.caregiverID = c.caregiverID
       WHERE p.dementiaStage = 'Severe'
       ORDER BY p.lastName, p.firstName`
    );
    res.json({ ok: true, patients: rows });
  } catch (err) {
    console.error("Get severe patients error:", err);
    res.status(500).json({ ok: false, error: "Failed to fetch severe patients" });
  }
};

// GET /api/patients/caregiver/:caregiverID - Get patients for a caregiver
exports.getPatientsByCaregiver = async (req, res) => {
  try {
    const { caregiverID } = req.params;
    
    const [rows] = await db.query(
      `SELECT 
         p.patientID,
         p.firstName,
         p.lastName,
         p.dateOfBirth,
         p.phone,
         p.allergies,
         p.emergencyContactName,
         p.emergencyContactPhone,
         p.dementiaStage,
         pr.volumeLevel,
         pr.communicationLanguage,
         pr.voiceType
       FROM Patient p
       LEFT JOIN Preferences pr ON p.patientID = pr.patientID
       WHERE p.caregiverID = ?
       ORDER BY p.lastName, p.firstName`,
      [caregiverID]
    );
    res.json({ ok: true, patients: rows });
  } catch (err) {
    console.error("Get patients by caregiver error:", err);
    res.status(500).json({ ok: false, error: "Failed to fetch patients" });
  }
};

// GET /api/patients/:patientID - Get single patient
exports.getPatientById = async (req, res) => {
  try {
    const { patientID } = req.params;
    
    const [rows] = await db.query(
      `SELECT 
         p.*,
         pr.volumeLevel,
         pr.communicationLanguage,
         pr.voiceType,
         l.streetAddress,
         l.postalCode,
         l.city,
         l.province,
         l.country
       FROM Patient p
       LEFT JOIN Preferences pr ON p.patientID = pr.patientID
       LEFT JOIN Location l ON p.patientID = l.patientID
       WHERE p.patientID = ?`,
      [patientID]
    );

    if (rows.length === 0) {
      return res.status(404).json({ ok: false, error: "Patient not found" });
    }

    res.json({ ok: true, patient: rows[0] });
  } catch (err) {
    console.error("Get patient error:", err);
    res.status(500).json({ ok: false, error: "Failed to fetch patient" });
  }
};

// POST /api/patients - Create a new patient
exports.createPatient = async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    const {
      firstName,
      lastName,
      dateOfBirth,
      phone,
      allergies,
      emergencyContactName,
      emergencyContactPhone,
      dementiaStage,
      caregiverID,
      // Optional preferences
      volumeLevel,
      communicationLanguage,
      voiceType,
      // Optional location
      streetAddress,
      postalCode,
      city,
      province,
      country
    } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !caregiverID) {
      return res.status(400).json({ 
        ok: false, 
        error: "First name, last name, and caregiver ID are required" 
      });
    }

    // Insert patient
    const [patientResult] = await connection.query(
      `INSERT INTO Patient 
       (firstName, lastName, dateOfBirth, phone, allergies, 
        emergencyContactName, emergencyContactPhone, dementiaStage, caregiverID)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [firstName, lastName, dateOfBirth || null, phone || null, allergies || null,
       emergencyContactName || null, emergencyContactPhone || null, 
       dementiaStage || null, caregiverID]
    );

    const newPatientID = patientResult.insertId;

    // Insert preferences if any provided
    if (volumeLevel || communicationLanguage || voiceType) {
      await connection.query(
        `INSERT INTO Preferences (patientID, volumeLevel, communicationLanguage, voiceType)
         VALUES (?, ?, ?, ?)`,
        [newPatientID, volumeLevel || 5, communicationLanguage || 'English', voiceType || 'F']
      );
    }

    // Insert location if any provided
    if (streetAddress || postalCode || city || province || country) {
      // Location requires Device to exist first (FK constraint)
      await connection.query(
        `INSERT INTO Device (patientID, batteryLevel, hasEmergencyButton, healthConcernAlert)
         VALUES (?, 100, TRUE, FALSE)`,
        [newPatientID]
      );
      
      await connection.query(
        `INSERT INTO Location (patientID, streetAddress, postalCode, city, province, country)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [newPatientID, streetAddress || null, postalCode || null, 
         city || null, province || null, country || null]
      );
    }

    await connection.commit();

    res.status(201).json({ 
      ok: true, 
      message: "Patient created successfully",
      patientID: newPatientID 
    });
  } catch (err) {
    await connection.rollback();
    console.error("Create patient error:", err);
    res.status(500).json({ ok: false, error: "Failed to create patient" });
  } finally {
    connection.release();
  }
};

// PUT /api/patients/:patientID/caregiver - Update patient's caregiver
exports.updatePatientCaregiver = async (req, res) => {
  try {
    const { patientID } = req.params;
    const { caregiverID } = req.body;

    if (!caregiverID) {
      return res.status(400).json({ ok: false, error: "Caregiver ID is required" });
    }

    // Verify caregiver exists
    const [caregiverCheck] = await db.query(
      `SELECT caregiverID FROM Caregiver WHERE caregiverID = ?`,
      [caregiverID]
    );

    if (caregiverCheck.length === 0) {
      return res.status(404).json({ ok: false, error: "Caregiver not found" });
    }

    // Update patient's caregiver
    const [result] = await db.query(
      `UPDATE Patient SET caregiverID = ? WHERE patientID = ?`,
      [caregiverID, patientID]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ ok: false, error: "Patient not found" });
    }

    res.json({ ok: true, message: "Caregiver updated successfully" });
  } catch (err) {
    console.error("Update caregiver error:", err);
    res.status(500).json({ ok: false, error: "Failed to update caregiver" });
  }
};

// DELETE /api/patients/:patientID - Delete a patient
exports.deletePatient = async (req, res) => {
  try {
    const { patientID } = req.params;
    const { caregiverID } = req.query; // To return updated list

    // Delete the patient (cascades to Preferences, Device, Location, Reminder)
    const [result] = await db.query(
      `DELETE FROM Patient WHERE patientID = ?`,
      [patientID]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ ok: false, error: "Patient not found" });
    }

    // If caregiverID provided, return updated patient list
    if (caregiverID) {
      const [rows] = await db.query(
        `SELECT 
           p.patientID,
           p.firstName,
           p.lastName,
           p.dateOfBirth,
           p.phone,
           p.dementiaStage
         FROM Patient p
         WHERE p.caregiverID = ?
         ORDER BY p.lastName, p.firstName`,
        [caregiverID]
      );
      return res.json({ 
        ok: true, 
        message: "Patient deleted successfully",
        patients: rows 
      });
    }

    res.json({ ok: true, message: "Patient deleted successfully" });
  } catch (err) {
    console.error("Delete patient error:", err);
    res.status(500).json({ ok: false, error: "Failed to delete patient" });
  }
};


