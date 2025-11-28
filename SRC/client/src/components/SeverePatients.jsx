// components/SeverePatients.jsx
import { useState, useEffect } from "react";

export default function SeverePatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/patients/severe");
      const data = await res.json();
      if (data.ok) {
        setPatients(data.patients);
      } else {
        setError(data.error || "Failed to load severe patients");
      }
    } catch (err) {
      setError("Connection error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading severe patients...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="severe-patients">
      <h2>Severe Dementia Patients</h2>
      <p className="description">
        Patients with severe dementia stage requiring special attention.
      </p>
      <p className="count">Found: {patients.length} patients</p>

      {patients.length === 0 ? (
        <p className="no-data">No patients with severe dementia found.</p>
      ) : (
        <table className="data-table highlight-table">
          <thead>
            <tr>
              <th>Patient ID</th>
              <th>Patient Name</th>
              <th>Phone</th>
              <th>Caregiver Name</th>
              <th>Caregiver Email</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p.patientID}>
                <td>{p.patientID}</td>
                <td>
                  <strong>{p.patientFirstName} {p.patientLastName}</strong>
                </td>
                <td>{p.phone || "N/A"}</td>
                <td>{p.caregiverFirstName} {p.caregiverLastName}</td>
                <td>
                  <a href={`mailto:${p.caregiverEmail}`}>{p.caregiverEmail}</a>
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
