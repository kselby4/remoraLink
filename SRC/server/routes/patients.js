// routes/patients.js
const express = require("express");
const router = express.Router();
const patientController = require("../controllers/patientController");

// GET /api/patients - Get all patients in the system
router.get("/", patientController.getAllPatients);

// GET /api/patients/severe - Get all severe dementia patients
router.get("/severe", patientController.getSeverePatients);

// GET /api/patients/caregiver/:caregiverID - Get patients for a specific caregiver
router.get("/caregiver/:caregiverID", patientController.getPatientsByCaregiver);

// GET /api/patients/:patientID - Get single patient details
router.get("/:patientID", patientController.getPatientById);

// POST /api/patients - Add a new patient
router.post("/", patientController.createPatient);

// PUT /api/patients/:patientID/caregiver - Update patient's caregiver
router.put("/:patientID/caregiver", patientController.updatePatientCaregiver);

// DELETE /api/patients/:patientID - Delete a patient
router.delete("/:patientID", patientController.deletePatient);

module.exports = router;


