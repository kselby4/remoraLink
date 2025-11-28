// components/PatientForm.jsx
import { useState } from "react";

export default function PatientForm({ caregiverID, onSuccess, onCancel }) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    phone: "",
    allergies: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    dementiaStage: "",
    // Preferences
    volumeLevel: 5,
    communicationLanguage: "English",
    voiceType: "F",
    // Location
    streetAddress: "",
    postalCode: "",
    city: "",
    province: "",
    country: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, caregiverID }),
      });
      const data = await res.json();

      if (data.ok) {
        alert("Patient added successfully!");
        onSuccess();
      } else {
        setError(data.error || "Failed to add patient");
      }
    } catch (err) {
      setError("Connection error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="patient-form">
      <h2>Add New Patient</h2>
      
      <form onSubmit={handleSubmit}>
        <fieldset>
          <legend>Basic Information</legend>
          
          <div className="form-row">
            <div className="form-group">
              <label>First Name *</label>
              <input
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Last Name *</label>
              <input
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Date of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Phone (10 digits)</label>
              <input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                maxLength={10}
                pattern="[0-9]{10}"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Allergies</label>
            <input
              name="allergies"
              value={formData.allergies}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Emergency Contact Name</label>
              <input
                name="emergencyContactName"
                value={formData.emergencyContactName}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Emergency Contact Phone</label>
              <input
                name="emergencyContactPhone"
                value={formData.emergencyContactPhone}
                onChange={handleChange}
                maxLength={10}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Dementia Stage</label>
            <select
              name="dementiaStage"
              value={formData.dementiaStage}
              onChange={handleChange}
            >
              <option value="">-- Select --</option>
              <option value="Mild">Mild</option>
              <option value="Moderate">Moderate</option>
              <option value="Severe">Severe</option>
            </select>
          </div>
        </fieldset>

        <fieldset>
          <legend>Preferences (Optional)</legend>
          
          <div className="form-row">
            <div className="form-group">
              <label>Volume Level (1-10)</label>
              <input
                type="number"
                name="volumeLevel"
                value={formData.volumeLevel}
                onChange={handleChange}
                min={1}
                max={10}
              />
            </div>
            <div className="form-group">
              <label>Language</label>
              <select
                name="communicationLanguage"
                value={formData.communicationLanguage}
                onChange={handleChange}
              >
                <option value="English">English</option>
                <option value="French">French</option>
                <option value="Spanish">Spanish</option>
              </select>
            </div>
            <div className="form-group">
              <label>Voice Type</label>
              <select
                name="voiceType"
                value={formData.voiceType}
                onChange={handleChange}
              >
                <option value="F">Female</option>
                <option value="M">Male</option>
              </select>
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>Location (Optional)</legend>
          
          <div className="form-group">
            <label>Street Address</label>
            <input
              name="streetAddress"
              value={formData.streetAddress}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>City</label>
              <input
                name="city"
                value={formData.city}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Province</label>
              <input
                name="province"
                value={formData.province}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Postal Code</label>
              <input
                name="postalCode"
                value={formData.postalCode}
                onChange={handleChange}
                maxLength={6}
              />
            </div>
            <div className="form-group">
              <label>Country</label>
              <input
                name="country"
                value={formData.country}
                onChange={handleChange}
              />
            </div>
          </div>
        </fieldset>

        {error && <p className="error-message">{error}</p>}

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Adding..." : "Add Patient"}
          </button>
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
