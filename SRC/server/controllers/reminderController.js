// controllers/reminderController.js
const db = require("../db");

// GET /api/reminders/patient/:patientID - Get reminders for a patient
exports.getRemindersByPatient = async (req, res) => {
  try {
    const { patientID } = req.params;

    const [rows] = await db.query(
      `SELECT 
         r.reminderID,
         r.patientID,
         r.caregiverID,
         r.eventTime,
         r.eventDescription,
         r.scheduledTime,
         r.notes,
         r.isComplete,
         m.medicationID,
         m.name AS medicationName,
         m.strength,
         m.dosageForm,
         m.directions
       FROM Reminder r
       LEFT JOIN Medication m ON r.medicationID = m.medicationID
       WHERE r.patientID = ?
       ORDER BY r.eventTime DESC`,
      [patientID]
    );

    res.json({ ok: true, reminders: rows });
  } catch (err) {
    console.error("Get reminders error:", err);
    res.status(500).json({ ok: false, error: "Failed to fetch reminders" });
  }
};

// GET /api/reminders/medications - Get all medications
exports.getAllMedications = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT medicationID, name, description, strength, dosageForm, directions
       FROM Medication
       ORDER BY name`
    );
    res.json({ ok: true, medications: rows });
  } catch (err) {
    console.error("Get medications error:", err);
    res.status(500).json({ ok: false, error: "Failed to fetch medications" });
  }
};

// POST /api/reminders - Create a new reminder
exports.createReminder = async (req, res) => {
  try {
    const {
      patientID,
      caregiverID,
      eventTime,
      medicationID,
      eventDescription,
      scheduledTime,
      notes
    } = req.body;

    if (!patientID || !eventTime) {
      return res.status(400).json({ 
        ok: false, 
        error: "Patient ID and event time are required" 
      });
    }

    const [result] = await db.query(
      `INSERT INTO Reminder 
       (patientID, caregiverID, eventTime, medicationID, eventDescription, scheduledTime, notes, isComplete)
       VALUES (?, ?, ?, ?, ?, ?, ?, FALSE)`,
      [patientID, caregiverID || null, eventTime, medicationID || null,
       eventDescription || null, scheduledTime || null, notes || null]
    );

    res.status(201).json({ 
      ok: true, 
      message: "Reminder created successfully",
      reminderID: result.insertId 
    });
  } catch (err) {
    console.error("Create reminder error:", err);
    res.status(500).json({ ok: false, error: "Failed to create reminder" });
  }
};

// DELETE /api/reminders/:reminderID - Delete a reminder
exports.deleteReminder = async (req, res) => {
  try {
    const { reminderID } = req.params;

    const [result] = await db.query(
      `DELETE FROM Reminder WHERE reminderID = ?`,
      [reminderID]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ ok: false, error: "Reminder not found" });
    }

    res.json({ ok: true, message: "Reminder deleted successfully" });
  } catch (err) {
    console.error("Delete reminder error:", err);
    res.status(500).json({ ok: false, error: "Failed to delete reminder" });
  }
};


