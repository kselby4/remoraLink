// routes/devices.js
const express = require("express");
const router = express.Router();
const deviceController = require("../controllers/deviceController");

// GET /api/devices/:patientID - Get device for a patient
router.get("/:patientID", deviceController.getDeviceByPatient);

// POST /api/devices - Add a device for a patient
router.post("/", deviceController.createDevice);

// PUT /api/devices/:patientID - Update device (e.g., battery level)
router.put("/:patientID", deviceController.updateDevice);

// DELETE /api/devices/:patientID - Delete a patient's device
router.delete("/:patientID", deviceController.deleteDevice);

module.exports = router;


