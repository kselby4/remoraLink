// routes/reminders.js
const express = require("express");
const router = express.Router();
const reminderController = require("../controllers/reminderController");

// GET /api/reminders/patient/:patientID - Get reminders for a patient
router.get("/patient/:patientID", reminderController.getRemindersByPatient);

// GET /api/reminders/medications - Get all medications (for dropdown)
router.get("/medications", reminderController.getAllMedications);

// POST /api/reminders - Create a new reminder
router.post("/", reminderController.createReminder);

// DELETE /api/reminders/:reminderID - Delete a reminder
router.delete("/:reminderID", reminderController.deleteReminder);

module.exports = router;


