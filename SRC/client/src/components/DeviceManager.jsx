// components/DeviceManager.jsx
import { useState, useEffect } from "react";

export default function DeviceManager({ patient, onBack }) {
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingBattery, setEditingBattery] = useState(false);
  const [batteryValue, setBatteryValue] = useState(100);
  const [formData, setFormData] = useState({
    batteryLevel: 100,
    hasEmergencyButton: true,
    healthConcernAlert: false,
    streetAddress: "",
    postalCode: "",
    city: "",
    province: "",
    country: ""
  });

  const fetchDevice = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/devices/${patient.patientID}`);
      const data = await res.json();
      if (data.ok) {
        setDevice(data.device);
        if (data.device) {
          setBatteryValue(data.device.batteryLevel);
        }
      } else {
        setError(data.error || "Failed to load device");
      }
    } catch (err) {
      setError("Connection error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevice();
  }, [patient.patientID]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleAddDevice = async (e) => {
    e.preventDefault();
    setError("");
    
    try {
      const res = await fetch("/api/devices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, patientID: patient.patientID }),
      });
      const data = await res.json();

      if (data.ok) {
        alert("Device added successfully!");
        setShowForm(false);
        fetchDevice();
      } else {
        setError(data.error || "Failed to add device");
      }
    } catch (err) {
      setError("Connection error: " + err.message);
    }
  };

  const handleUpdateBattery = async () => {
    try {
      const res = await fetch(`/api/devices/${patient.patientID}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batteryLevel: batteryValue }),
      });
      const data = await res.json();

      if (data.ok) {
        setDevice({ ...device, batteryLevel: batteryValue });
        setEditingBattery(false);
        alert("Battery level updated!");
      } else {
        alert(data.error || "Failed to update battery");
      }
    } catch (err) {
      alert("Connection error: " + err.message);
    }
  };

  const handleDeleteDevice = async () => {
    if (!window.confirm("Are you sure you want to delete this device?")) {
      return;
    }

    try {
      const res = await fetch(`/api/devices/${patient.patientID}`, {
        method: "DELETE"
      });
      const data = await res.json();

      if (data.ok) {
        alert("Device deleted successfully!");
        setDevice(null);
      } else {
        alert(data.error || "Failed to delete device");
      }
    } catch (err) {
      alert("Connection error: " + err.message);
    }
  };

  if (loading) return <div className="loading">Loading device info...</div>;

  return (
    <div className="device-manager">
      <button className="btn-back" onClick={onBack}>← Back to Patients</button>
      
      <h2>Device Manager</h2>
      <p className="subtitle">
        Patient: <strong>{patient.firstName} {patient.lastName}</strong>
      </p>

      {error && <p className="error-message">{error}</p>}

      {device ? (
        <div className="device-info">
          <h3>Current Device</h3>
          <div className="info-card">
            <div className="info-row">
              <span className="label">Battery Level:</span>
              <span className="value">
                {editingBattery ? (
                  <div className="battery-edit">
                    <input
                      type="number"
                      value={batteryValue}
                      onChange={(e) => setBatteryValue(Number(e.target.value))}
                      min={1}
                      max={100}
                      style={{ width: "80px", marginRight: "0.5rem" }}
                    />
                    <button className="btn-small btn-success" onClick={handleUpdateBattery}>
                      Save
                    </button>
                    <button 
                      className="btn-small btn-secondary" 
                      onClick={() => { setEditingBattery(false); setBatteryValue(device.batteryLevel); }}
                      style={{ marginLeft: "0.25rem" }}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="battery-bar">
                      <div 
                        className="battery-fill" 
                        style={{ width: `${device.batteryLevel}%` }}
                      />
                    </div>
                    {device.batteryLevel}%
                    <button 
                      className="btn-small btn-info" 
                      onClick={() => setEditingBattery(true)}
                      style={{ marginLeft: "0.5rem" }}
                    >
                      Adjust
                    </button>
                  </>
                )}
              </span>
            </div>
            <div className="info-row">
              <span className="label">Emergency Button:</span>
              <span className="value">{device.hasEmergencyButton ? "Yes" : "No"}</span>
            </div>
            <div className="info-row">
              <span className="label">Health Alert:</span>
              <span className="value">{device.healthConcernAlert ? "Active" : "Normal"}</span>
            </div>
            
            {device.streetAddress && (
              <>
                <h4>Location</h4>
                <div className="info-row">
                  <span className="label">Address:</span>
                  <span className="value">{device.streetAddress}</span>
                </div>
                <div className="info-row">
                  <span className="label">City:</span>
                  <span className="value">{device.city}, {device.province}</span>
                </div>
                <div className="info-row">
                  <span className="label">Postal Code:</span>
                  <span className="value">{device.postalCode}</span>
                </div>
                <div className="info-row">
                  <span className="label">Country:</span>
                  <span className="value">{device.country}</span>
                </div>
              </>
            )}
          </div>
          
          <button className="btn-danger" onClick={handleDeleteDevice}>
            Delete Device
          </button>
        </div>
      ) : (
        <div className="no-device">
          <p>No device assigned to this patient.</p>
          
          {!showForm ? (
            <button className="btn-primary" onClick={() => setShowForm(true)}>
              Add Device
            </button>
          ) : (
            <form onSubmit={handleAddDevice} className="device-form">
              <h3>Add New Device</h3>
              
              <div className="form-group">
                <label>Battery Level (%)</label>
                <input
                  type="number"
                  name="batteryLevel"
                  value={formData.batteryLevel}
                  onChange={handleChange}
                  min={1}
                  max={100}
                />
              </div>

              <div className="form-group checkbox">
                <label>
                  <input
                    type="checkbox"
                    name="hasEmergencyButton"
                    checked={formData.hasEmergencyButton}
                    onChange={handleChange}
                  />
                  Has Emergency Button
                </label>
              </div>

              <div className="form-group checkbox">
                <label>
                  <input
                    type="checkbox"
                    name="healthConcernAlert"
                    checked={formData.healthConcernAlert}
                    onChange={handleChange}
                  />
                  Health Concern Alert
                </label>
              </div>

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
                    <input name="city" value={formData.city} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label>Province</label>
                    <input name="province" value={formData.province} onChange={handleChange} />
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
                    <input name="country" value={formData.country} onChange={handleChange} />
                  </div>
                </div>
              </fieldset>

              <div className="form-actions">
                <button type="submit" className="btn-primary">Add Device</button>
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
