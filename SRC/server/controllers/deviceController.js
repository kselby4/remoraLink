// controllers/deviceController.js
const db = require("../db");

// GET /api/devices/:patientID - Get device for a patient
exports.getDeviceByPatient = async (req, res) => {
  try {
    const { patientID } = req.params;

    const [rows] = await db.query(
      `SELECT 
         d.patientID,
         d.batteryLevel,
         d.hasEmergencyButton,
         d.healthConcernAlert,
         l.streetAddress,
         l.postalCode,
         l.city,
         l.province,
         l.country
       FROM Device d
       LEFT JOIN Location l ON d.patientID = l.patientID
       WHERE d.patientID = ?`,
      [patientID]
    );

    if (rows.length === 0) {
      return res.json({ 
        ok: true, 
        device: null,
        message: "No device found for this patient" 
      });
    }

    res.json({ ok: true, device: rows[0] });
  } catch (err) {
    console.error("Get device error:", err);
    res.status(500).json({ ok: false, error: "Failed to fetch device" });
  }
};

// POST /api/devices - Create a device for a patient
exports.createDevice = async (req, res) => {
  try {
    const {
      patientID,
      batteryLevel,
      hasEmergencyButton,
      healthConcernAlert,
      // Optional location
      streetAddress,
      postalCode,
      city,
      province,
      country
    } = req.body;

    if (!patientID) {
      return res.status(400).json({ 
        ok: false, 
        error: "Patient ID is required" 
      });
    }

    // Check if device already exists
    const [existing] = await db.query(
      `SELECT patientID FROM Device WHERE patientID = ?`,
      [patientID]
    );

    if (existing.length > 0) {
      return res.status(409).json({ 
        ok: false, 
        error: "Device already exists for this patient" 
      });
    }

    // Insert device
    await db.query(
      `INSERT INTO Device (patientID, batteryLevel, hasEmergencyButton, healthConcernAlert)
       VALUES (?, ?, ?, ?)`,
      [patientID, batteryLevel || 100, 
       hasEmergencyButton !== undefined ? hasEmergencyButton : true,
       healthConcernAlert !== undefined ? healthConcernAlert : false]
    );

    // Insert location if provided
    if (streetAddress || postalCode || city || province || country) {
      await db.query(
        `INSERT INTO Location (patientID, streetAddress, postalCode, city, province, country)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [patientID, streetAddress || null, postalCode || null,
         city || null, province || null, country || null]
      );
    }

    res.status(201).json({ 
      ok: true, 
      message: "Device created successfully" 
    });
  } catch (err) {
    console.error("Create device error:", err);
    res.status(500).json({ ok: false, error: "Failed to create device" });
  }
};

// PUT /api/devices/:patientID - Update device (battery level, etc.)
exports.updateDevice = async (req, res) => {
  try {
    const { patientID } = req.params;
    const { batteryLevel, hasEmergencyButton, healthConcernAlert } = req.body;

    // Build dynamic update query
    const updates = [];
    const values = [];

    if (batteryLevel !== undefined) {
      updates.push("batteryLevel = ?");
      values.push(batteryLevel);
    }
    if (hasEmergencyButton !== undefined) {
      updates.push("hasEmergencyButton = ?");
      values.push(hasEmergencyButton);
    }
    if (healthConcernAlert !== undefined) {
      updates.push("healthConcernAlert = ?");
      values.push(healthConcernAlert);
    }

    if (updates.length === 0) {
      return res.status(400).json({ ok: false, error: "No fields to update" });
    }

    values.push(patientID);

    const [result] = await db.query(
      `UPDATE Device SET ${updates.join(", ")} WHERE patientID = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ ok: false, error: "Device not found" });
    }

    res.json({ ok: true, message: "Device updated successfully" });
  } catch (err) {
    console.error("Update device error:", err);
    res.status(500).json({ ok: false, error: "Failed to update device" });
  }
};

// DELETE /api/devices/:patientID - Delete a patient's device
exports.deleteDevice = async (req, res) => {
  try {
    const { patientID } = req.params;

    // Location will cascade delete when Device is deleted
    const [result] = await db.query(
      `DELETE FROM Device WHERE patientID = ?`,
      [patientID]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        ok: false, 
        error: "No device found for this patient" 
      });
    }

    res.json({ ok: true, message: "Device deleted successfully" });
  } catch (err) {
    console.error("Delete device error:", err);
    res.status(500).json({ ok: false, error: "Failed to delete device" });
  }
};

