import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Lazy-loaded Doctor Panel (accessible only to users with role === 'doctor')
function DoctorPanel() {
  const { role, user } = useAuth();

  // Redirect non-doctor users to /my-appointments
  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  return (
    <div className="page_container">
      <div className="doctor_panel_card">
        <h2>Doctor Panel</h2>
        <p className="subtitle">
          Welcome, {user?.name}. Manage patient visit status updates from here.
        </p>

        <div className="placeholder_box">
          <h3>Appointment Status Workflow</h3>
          <p>
            Use the status update workflow to move patients forward:
            <strong> booked → checked-in → in-consultation → completed</strong>.
          </p>
          <p className="muted_note">
            (Placeholder for doctor status updates and availability controls.)
          </p>
        </div>
      </div>
    </div>
  );
}

export default DoctorPanel;
