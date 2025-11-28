// components/Dashboard.jsx
import { useState } from "react";
import PatientList from "./PatientList";
import PatientForm from "./PatientForm";
import DeviceManager from "./DeviceManager";
import ReminderForm from "./ReminderForm";
import AllPatients from "./AllPatients";
import SeverePatients from "./SeverePatients";

export default function Dashboard({ caregiver, onLogout }) {
  const [activeView, setActiveView] = useState("myPatients");
  const [selectedPatient, setSelectedPatient] = useState(null);

  const handlePatientSelect = (patient, view) => {
    setSelectedPatient(patient);
    setActiveView(view);
  };

  const handleBack = () => {
    setSelectedPatient(null);
    setActiveView("myPatients");
  };

  const renderView = () => {
    switch (activeView) {
      case "myPatients":
        return (
          <PatientList 
            caregiverID={caregiver.caregiverID} 
            onSelectPatient={handlePatientSelect}
          />
        );
      case "addPatient":
        return (
          <PatientForm 
            caregiverID={caregiver.caregiverID} 
            onSuccess={handleBack}
            onCancel={handleBack}
          />
        );
      case "manageDevice":
        return (
          <DeviceManager 
            patient={selectedPatient} 
            onBack={handleBack}
          />
        );
      case "addReminder":
        return (
          <ReminderForm 
            patient={selectedPatient}
            caregiverID={caregiver.caregiverID}
            onSuccess={handleBack}
            onCancel={handleBack}
          />
        );
      case "allPatients":
        return <AllPatients currentCaregiverID={caregiver.caregiverID} />;
      case "severePatients":
        return <SeverePatients />;
      default:
        return null;
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <div className="header-logo">
            <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="2" y="2" width="36" height="36" rx="6" fill="white"/>
              <path d="M20 8v24M8 20h24" stroke="#dc2626" strokeWidth="4" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="header-text">
            <h1>Medical Device System</h1>
            <span className="welcome">
              Welcome, {caregiver.firstName} {caregiver.lastName}
            </span>
          </div>
        </div>
        <button onClick={onLogout} className="btn-logout">
          Logout
        </button>
      </header>

      <div className="dashboard-content">
        <nav className="sidebar">
          <h3>Navigation</h3>
          <ul>
            <li>
              <button 
                className={activeView === "myPatients" ? "active" : ""}
                onClick={() => { setSelectedPatient(null); setActiveView("myPatients"); }}
              >
                My Patients
              </button>
            </li>
            <li>
              <button 
                className={activeView === "addPatient" ? "active" : ""}
                onClick={() => setActiveView("addPatient")}
              >
                Add New Patient
              </button>
            </li>
            <li>
              <button 
                className={activeView === "allPatients" ? "active" : ""}
                onClick={() => setActiveView("allPatients")}
              >
                All Patients
              </button>
            </li>
            <li>
              <button 
                className={activeView === "severePatients" ? "active" : ""}
                onClick={() => setActiveView("severePatients")}
              >
                Severe Patients
              </button>
            </li>
          </ul>
        </nav>

        <main className="main-content">
          {renderView()}
        </main>
      </div>
    </div>
  );
}
