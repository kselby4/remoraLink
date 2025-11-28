// components/AllPatients.jsx
import { useState, useEffect } from "react";

export default function AllPatients({ currentCaregiverID }) {
  const [patients, setPatients] = useState([]);
  const [caregivers, setCaregivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingPatient, setEditingPatient] = useState(null);
  const [selectedCaregiver, setSelectedCaregiver] = useState("");

  useEffect(() => {
    fetchPatients();
    fetchCaregivers();
  }, []);

  const fetchPatients = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/patients");
      const data = await res.json();
      if (data.ok) {
        setPatients(data.patients);
      } else {
        setError(data.error || "Failed to load patients");
      }
    } catch (err) {
      setError("Connection error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCaregivers = async () => {
    try {
      const res = await fetch("/api/auth/caregivers");
      const data = await res.json();
      if (data.ok) {
        // Extra frontend deduplication by caregiverID
        const seen = new Set();
        const unique = data.caregivers.filter(c => {
          if (seen.has(c.caregiverID)) return false;
          seen.add(c.caregiverID);
          return true;
        });
        setCaregivers(unique);
      }
    } catch (err) {
      console.error("Failed to fetch caregivers:", err);
    }
  };

  const handleAssignCaregiver = async (patientID) => {
    if (!selectedCaregiver) {
      alert("Please select a caregiver");
      return;
    }

    try {
      const res = await fetch(`/api/patients/${patientID}/caregiver`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caregiverID: selectedCaregiver }),
      });
      const data = await res.json();

      if (data.ok) {
        alert("Caregiver updated successfully!");
        setEditingPatient(null);
        setSelectedCaregiver("");
        fetchPatients();
      } else {
        alert(data.error || "Failed to update caregiver");
      }
    } catch (err) {
      alert("Connection error: " + err.message);
    }
  };

  const startEditing = (patient) => {
    setEditingPatient(patient.patientID);
    setSelectedCaregiver(patient.caregiverID || "");
  };

  if (loading) return <div className="loading">Loading all patients...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="all-patients">
      <h2>All Patients in System</h2>
      <p className="count">Total: {patients.length} patients</p>

      {patients.length === 0 ? (
        <p className="no-data">No patients in the system.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Patient Name</th>
              <th>DOB</th>
              <th>Dementia Stage</th>
              <th>Caregiver</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p.patientID}>
                <td>{p.patientID}</td>
                <td>{p.firstName} {p.lastName}</td>
                <td>{p.dateOfBirth ? new Date(p.dateOfBirth).toLocaleDateString() : "N/A"}</td>
                <td>
                  <span className={`badge badge-${(p.dementiaStage || "none").toLowerCase()}`}>
                    {p.dementiaStage || "Not Set"}
                  </span>
                </td>
                <td>
                  {editingPatient === p.patientID ? (
                    <select
                      value={selectedCaregiver}
                      onChange={(e) => setSelectedCaregiver(e.target.value)}
                      style={{ width: "150px" }}
                    >
                      <option value="">-- Select --</option>
                      {caregivers.map((c) => (
                        <option key={c.caregiverID} value={c.caregiverID}>
                          {c.firstName} {c.lastName} (ID: {c.caregiverID})
                        </option>
                      ))}
                    </select>
                  ) : (
                    p.caregiverFirstName 
                      ? `${p.caregiverFirstName} ${p.caregiverLastName}` 
                      : "Unassigned"
                  )}
                </td>
                <td className="actions">
                  {editingPatient === p.patientID ? (
                    <>
                      <button 
                        className="btn-small btn-success"
                        onClick={() => handleAssignCaregiver(p.patientID)}
                      >
                        Save
                      </button>
                      <button 
                        className="btn-small btn-secondary"
                        onClick={() => { setEditingPatient(null); setSelectedCaregiver(""); }}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button 
                      className="btn-small btn-info"
                      onClick={() => startEditing(p)}
                    >
                      Change Caregiver
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <button className="btn-refresh" onClick={fetchPatients}>
        Refresh
      </button>
    </div>
  );
}
