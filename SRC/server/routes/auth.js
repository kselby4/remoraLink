// routes/auth.js
const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

// POST /api/auth/login - Caregiver login
router.post("/login", authController.login);

// GET /api/auth/caregiver/:id - Get caregiver info
router.get("/caregiver/:id", authController.getCaregiverById);

// GET /api/auth/caregivers - Get all caregivers (for dropdown)
router.get("/caregivers", authController.getAllCaregivers);

module.exports = router;


