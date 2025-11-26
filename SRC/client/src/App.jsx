import { useState } from "react";

function jsonPretty(data) {
  if (!data) return "";
  try {
    return JSON.stringify(data, null, 2);
  } catch {
    return String(data);
  }
}

export default function App() {
  const [pingResult, setPingResult] = useState(null);
  const [dbTestResult, setDbTestResult] = useState(null);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const callPing = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/ping");
      const data = await res.json();
      setPingResult(data);
    } catch (e) {
      setError("Ping failed: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const callDbTest = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/db-test");
      const data = await res.json();
      setDbTestResult(data);
    } catch (e) {
      setError("DB test failed: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const loadPatients = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/patients");
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      setPatients(data);
    } catch (e) {
      setError("Loading patients failed: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "1.5rem", fontFamily: "system-ui, sans-serif" }}>
      <h1>Medical Device – Frontend Test</h1>

      <p>
        Use these buttons to test the <code>/api</code> endpoints on your Express
        server.
      </p>

      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1rem" }}>
        <button onClick={callPing}>Test /api/ping</button>
        <button onClick={callDbTest}>Test /api/db-test</button>
        <button onClick={loadPatients}>Load /api/patients</button>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <h2>/api/ping result</h2>
      <pre
        style={{
          background: "#f4f4f4",
          padding: "0.75rem",
          borderRadius: "4px",
        }}
      >
        {jsonPretty(pingResult) || "Click 'Test /api/ping' to see result"}
      </pre>

      <h2>/api/db-test result</h2>
      <pre
        style={{
          background: "#f4f4f4",
          padding: "0.75rem",
          borderRadius: "4px",
        }}
      >
        {jsonPretty(dbTestResult) || "Click 'Test /api/db-test' to see result"}
      </pre>

      <h2>Patients (/api/patients)</h2>
      {patients.length === 0 ? (
        <p>No patients loaded yet. Click 'Load /api/patients'.</p>
      ) : (
        <table
          style={{
            borderCollapse: "collapse",
            minWidth: "400px",
          }}
        >
          <thead>
            <tr>
              <th style={{ border: "1px solid #ccc", padding: "4px 8px" }}>
                ID
              </th>
              <th style={{ border: "1px solid #ccc", padding: "4px 8px" }}>
                Name
              </th>
              <th style={{ border: "1px solid #ccc", padding: "4px 8px" }}>
                Volume
              </th>
              <th style={{ border: "1px solid #ccc", padding: "4px 8px" }}>
                Caregiver ID
              </th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p.patientID}>
                <td style={{ border: "1px solid #ccc", padding: "4px 8px" }}>
                  {p.patientID}
                </td>
                <td style={{ border: "1px solid #ccc", padding: "4px 8px" }}>
                  {p.firstName} {p.lastName}
                </td>
                <td style={{ border: "1px solid #ccc", padding: "4px 8px" }}>
                  {p.volumeLevel}
                </td>
                <td style={{ border: "1px solid #ccc", padding: "4px 8px" }}>
                  {p.caregiverID}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
