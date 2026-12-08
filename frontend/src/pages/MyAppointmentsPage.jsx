import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const api_url = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, set_appointments] = useState([]);
  const [loading, set_loading] = useState(true);
  const [error, set_error] = useState('');

  // Client-side filter states
  const [status_filter, set_status_filter] = useState('All');
  const [visit_type_filter, set_visit_type_filter] = useState('All');

  useEffect(() => {
    async function load_appointments() {
      set_loading(true);
      set_error('');

      try {
        const response = await fetch(`${api_url}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        // If token is invalid or expired, log out and redirect to LoginPage
        if (response.status === 401) {
          logout();
          navigate('/');
          return;
        }

        const data = await response.json();
        if (!response.ok) {
          set_error('Unable to load your appointments. Please try again.');
          return;
        }

        set_appointments(data.appointments || []);
      } catch (err) {
        set_error('Unable to load your appointments. Please try again.');
      } finally {
        set_loading(false);
      }
    }

    load_appointments();
  }, [token, logout, navigate]);

  // Cancel appointment via PATCH /api/v1/appointments/:id/cancel and update state in place
  async function handle_cancel(appointment_no) {
    const target_appt = appointments.find(
      (item) => item.appointmentNo === appointment_no
    );
    if (!target_appt) return;

    try {
      const response = await fetch(
        `${api_url}/appointments/${target_appt._id}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        set_error(data.message || 'Could not cancel appointment.');
        return;
      }

      // Update only the cancelled appointment in state (no full re-fetch)
      set_appointments((prev_list) =>
        prev_list.map((item) =>
          item._id === data.appointment._id ? data.appointment : item
        )
      );
    } catch (err) {
      set_error('Network error while cancelling appointment.');
    }
  }

  // Combine status and visit-type filters on the already-fetched array
  const filtered_appointments = appointments.filter(
    (item) =>
      (status_filter === 'All' || item.status === status_filter) &&
      (visit_type_filter === 'All' || item.visitType === visit_type_filter)
  );

  return (
    <div className="page_container">
      <div className="page_header_row">
        <h2>My Appointments</h2>

        <div className="filter_bar">
          <div className="filter_group">
            <label htmlFor="status_filter">Status:</label>
            <select
              id="status_filter"
              value={status_filter}
              onChange={(e) => set_status_filter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="booked">booked</option>
              <option value="checked-in">checked-in</option>
              <option value="in-consultation">in-consultation</option>
              <option value="completed">completed</option>
              <option value="cancelled">cancelled</option>
            </select>
          </div>

          <div className="filter_group">
            <label htmlFor="visit_type_filter">Visit Type:</label>
            <select
              id="visit_type_filter"
              value={visit_type_filter}
              onChange={(e) => set_visit_type_filter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="in-person">in-person</option>
              <option value="video">video</option>
            </select>
          </div>
        </div>
      </div>

      {loading && <p className="loading_text">Loading your appointments...</p>}
      {error && <div className="alert_error">{error}</div>}

      {!loading && !error && filtered_appointments.length === 0 && (
        <p className="empty_text">No appointments found matching the selected filters.</p>
      )}

      <div className="cards_grid">
        {filtered_appointments.map((appt) => (
          <AppointmentCard
            key={appt._id}
            appointmentNo={appt.appointmentNo}
            doctorName={appt.doctorId?.name || 'Unknown Doctor'}
            date={appt.date}
            timeSlot={appt.timeSlot}
            visitType={appt.visitType}
            status={appt.status}
            fee={appt.fee}
            onCancel={handle_cancel}
          />
        ))}
      </div>
    </div>
  );
}

export default MyAppointmentsPage;
