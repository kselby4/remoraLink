// components/ReminderForm.jsx
import { useState, useEffect } from "react";

export default function ReminderForm({ patient, caregiverID, onSuccess, onCancel }) {
  const [medications, setMedications] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [formData, setFormData] = useState({
    eventTime: "",
    scheduledTime: "",
    medicationID: "",
    eventDescription: "",
    notes: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Fetch medications for dropdown
    fetch("/api/reminders/medications")
      .then((res) => res.json())
      .then((data) => {
        if (data.ok) setMedications(data.medications);
      });

    // Fetch existing reminders
    fetch(`/api/reminders/patient/${patient.patientID}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.ok) setReminders(data.reminders);
      });
  }, [patient.patientID]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          patientID: patient.patientID,
          caregiverID,
          medicationID: formData.medicationID || null
        }),
      });
      const data = await res.json();

      if (data.ok) {
        alert("Reminder created successfully!");
        // Refresh reminders list
        const updated = await fetch(`/api/reminders/patient/${patient.patientID}`);
        const updatedData = await updated.json();
        if (updatedData.ok) setReminders(updatedData.reminders);
        
        // Reset form
        setFormData({
          eventTime: "",
          scheduledTime: "",
          medicationID: "",
          eventDescription: "",
          notes: ""
        });
      } else {
        setError(data.error || "Failed to create reminder");
      }
    } catch (err) {
      setError("Connection error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReminder = async (reminderID) => {
    if (!window.confirm("Delete this reminder?")) return;

    try {
      const res = await fetch(`/api/reminders/${reminderID}`, { method: "DELETE" });
      const data = await res.json();
      if (data.ok) {
        setReminders(reminders.filter((r) => r.reminderID !== reminderID));
      }
    } catch (err) {
      alert("Failed to delete reminder");
    }
  };

  return (
    <div className="reminder-form">
      <button className="btn-back" onClick={onCancel}>← Back to Patients</button>
      
      <h2>Reminders</h2>
      <p className="subtitle">
        Patient: <strong>{patient.firstName} {patient.lastName}</strong>
      </p>

      <div className="reminder-sections">
        <div className="section-left">
          <h3>Create New Reminder</h3>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Event Time *</label>
              <input
                type="datetime-local"
                name="eventTime"
                value={formData.eventTime}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Scheduled Time</label>
              <input
                type="datetime-local"
                name="scheduledTime"
                value={formData.scheduledTime}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Medication (Optional)</label>
              <select
                name="medicationID"
                value={formData.medicationID}
                onChange={handleChange}
              >
                <option value="">-- None --</option>
                {medications.map((m) => (
                  <option key={m.medicationID} value={m.medicationID}>
                    {m.name} ({m.strength}) - {m.dosageForm}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Event Description</label>
              <input
                name="eventDescription"
                value={formData.eventDescription}
                onChange={handleChange}
                placeholder="e.g., Take morning medication"
              />
            </div>

            <div className="form-group">
              <label>Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                placeholder="Additional notes..."
              />
            </div>

            {error && <p className="error-message">{error}</p>}

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Creating..." : "Create Reminder"}
            </button>
          </form>
        </div>

        <div className="section-right">
          <h3>Existing Reminders</h3>
          
          {reminders.length === 0 ? (
            <p className="no-data">No reminders yet.</p>
          ) : (
            <div className="reminder-list">
              {reminders.map((r) => (
                <div key={r.reminderID} className={`reminder-card ${r.isComplete ? "completed" : ""}`}>
                  <div className="reminder-header">
                    <span className="reminder-time">
                      {new Date(r.eventTime).toLocaleString()}
                    </span>
                    <button 
                      className="btn-small btn-danger"
                      onClick={() => handleDeleteReminder(r.reminderID)}
                    >
                      Delete
                    </button>
                  </div>
                  {r.eventDescription && (
                    <p className="reminder-desc">{r.eventDescription}</p>
                  )}
                  {r.medicationName && (
                    <p className="reminder-med">
                      Medication: {r.medicationName} ({r.strength})
                    </p>
                  )}
                  {r.notes && (
                    <p className="reminder-notes">Notes: {r.notes}</p>
                  )}
                  <span className={`status ${r.isComplete ? "done" : "pending"}`}>
                    {r.isComplete ? "Complete" : "Pending"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
