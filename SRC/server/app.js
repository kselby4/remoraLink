// app.js
const express = require("express");
const cors = require("cors");

// Import routes
const authRoutes = require("./routes/auth");
const patientRoutes = require("./routes/patients");
const deviceRoutes = require("./routes/devices");
const reminderRoutes = require("./routes/reminders");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Health check
app.get("/api/ping", (req, res) => {
  res.json({ ok: true, message: "Server is running" });
});

// Mount routes
app.use("/api/auth", authRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/devices", deviceRoutes);
app.use("/api/reminders", reminderRoutes);

app.listen(PORT, () => {
  console.log(`✅ Server listening on http://localhost:${PORT}`);
});
