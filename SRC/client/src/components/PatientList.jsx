// components/PatientList.jsx
import { useState, useEffect } from "react";

export default function PatientList({ caregiverID, onSelectPatient }) {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPatients = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/patients/caregiver/${caregiverID}`);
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

  useEffect(() => {
    fetchPatients();
  }, [caregiverID]);

  const handleDelete = async (patientID, patientName) => {
    if (!window.confirm(`Are you sure you want to delete ${patientName}?`)) {
      return;
    }

    try {
      const res = await fetch(
        `/api/patients/${patientID}?caregiverID=${caregiverID}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      
      if (data.ok) {
        setPatients(data.patients);
        alert("Patient deleted successfully");
      } else {
        alert(data.error || "Failed to delete patient");
      }
    } catch (err) {
      alert("Connection error: " + err.message);
    }
  };

  if (loading) return <div className="loading">Loading patients...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="patient-list">
      <h2>My Patients</h2>
      
      {patients.length === 0 ? (
        <p className="no-data">No patients assigned to you yet.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>DOB</th>
              <th>Phone</th>
              <th>Dementia Stage</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p.patientID}>
                <td>{p.patientID}</td>
                <td>{p.firstName} {p.lastName}</td>
                <td>{p.dateOfBirth ? new Date(p.dateOfBirth).toLocaleDateString() : "N/A"}</td>
                <td>{p.phone || "N/A"}</td>
                <td>
                  <span className={`badge badge-${(p.dementiaStage || "none").toLowerCase()}`}>
                    {p.dementiaStage || "Not Set"}
                  </span>
                </td>
                <td className="actions">
                  <button 
                    className="btn-small btn-info"
                    onClick={() => onSelectPatient(p, "manageDevice")}
                  >
                    Device
                  </button>
                  <button 
                    className="btn-small btn-success"
                    onClick={() => onSelectPatient(p, "addReminder")}
                  >
                    Reminder
                  </button>
                  <button 
                    className="btn-small btn-danger"
                    onClick={() => handleDelete(p.patientID, `${p.firstName} ${p.lastName}`)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      
      <button className="btn-refresh" onClick={fetchPatients}>
        Refresh List
      </button>
    </div>
  );
}
