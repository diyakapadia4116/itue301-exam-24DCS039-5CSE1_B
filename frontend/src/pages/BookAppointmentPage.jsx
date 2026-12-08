import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const api_url = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const allowed_time_slots = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30'
];

function BookAppointmentPage() {
  const { token } = useAuth();

  const [doctors, set_doctors] = useState([]);
  const [doctors_loading, set_doctors_loading] = useState(true);
  const [selected_doctor_id, set_selected_doctor_id] = useState('');
  const [date, set_date] = useState('');
  const [time_slot, set_time_slot] = useState('09:00');
  const [visit_type, set_visit_type] = useState('in-person');

  const [submitting, set_submitting] = useState(false);
  const [error_msg, set_error_msg] = useState('');
  const [booked_appointment_no, set_booked_appointment_no] = useState('');

  // Load doctor list from GET /api/v1/doctors
  useEffect(() => {
    async function fetch_doctors() {
      set_doctors_loading(true);
      try {
        const response = await fetch(`${api_url}/doctors`);
        const data = await response.json();
        if (response.ok && data.doctors) {
          set_doctors(data.doctors);
          // Preselect the first available doctor if present
          const first_available = data.doctors.find((doc) => doc.isAvailable);
          if (first_available) {
            set_selected_doctor_id(first_available._id);
          }
        }
      } catch (err) {
        set_error_msg('Unable to load doctors list.');
      } finally {
        set_doctors_loading(false);
      }
    }

    fetch_doctors();
  }, []);

  // Derive payable fee during render (not stored in a separate state variable)
  const selected_doctor = doctors.find((doc) => doc._id === selected_doctor_id);
  const payable_fee = selected_doctor
    ? visit_type === 'video'
      ? Math.round(selected_doctor.consultationFee * 0.8)
      : selected_doctor.consultationFee
    : 0;

  async function handle_book(e) {
    e.preventDefault();
    set_error_msg('');
    set_booked_appointment_no('');
    set_submitting(true);

    try {
      const response = await fetch(`${api_url}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          doctorId: selected_doctor_id,
          date,
          timeSlot: time_slot,
          visitType: visit_type
        })
      });

      const data = await response.json();
      if (!response.ok) {
        set_error_msg(data.message || 'Failed to book appointment.');
        return;
      }

      set_booked_appointment_no(data.appointment.appointmentNo);
    } catch (err) {
      set_error_msg('Network error while booking appointment.');
    } finally {
      set_submitting(false);
    }
  }

  return (
    <div className="page_container">
      <div className="form_card">
        <h2>Book an Appointment</h2>
        <p className="subtitle">
          Select a doctor, date, time slot, and visit type. Video visits get a 20% discount.
        </p>

        {doctors_loading && <p className="loading_text">Loading doctors...</p>}
        {error_msg && <div className="alert_error">{error_msg}</div>}
        {booked_appointment_no && (
          <div className="alert_success">
            Appointment booked! Your Appointment No is{' '}
            <strong>{booked_appointment_no}</strong>
          </div>
        )}

        <form onSubmit={handle_book} className="form_stack">
          <div className="form_group">
            <label htmlFor="doctor_select">Doctor</label>
            <select
              id="doctor_select"
              value={selected_doctor_id}
              onChange={(e) => set_selected_doctor_id(e.target.value)}
              required
            >
              <option value="">-- Select Doctor --</option>
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} ({doc.specialization}) - ₹{doc.consultationFee}
                  {!doc.isAvailable ? ' [Unavailable]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form_group">
            <label htmlFor="date_input">Date</label>
            <input
              id="date_input"
              type="date"
              value={date}
              onChange={(e) => set_date(e.target.value)}
              required
            />
          </div>

          <div className="form_group">
            <label htmlFor="slot_select">Time Slot</label>
            <select
              id="slot_select"
              value={time_slot}
              onChange={(e) => set_time_slot(e.target.value)}
              required
            >
              {allowed_time_slots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div className="form_group">
            <label htmlFor="visit_type_select">Visit Type</label>
            <select
              id="visit_type_select"
              value={visit_type}
              onChange={(e) => set_visit_type(e.target.value)}
            >
              <option value="in-person">in-person</option>
              <option value="video">video (20% off)</option>
            </select>
          </div>

          <div className="fee_banner">
            Payable fee: <strong>₹{payable_fee}</strong>
          </div>

          <button
            type="submit"
            className="btn_primary"
            disabled={submitting || doctors_loading}
          >
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default BookAppointmentPage;
