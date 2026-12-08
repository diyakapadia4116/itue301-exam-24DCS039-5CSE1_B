// Colour-map object for appointment status pill badges
const status_colour_map = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280'
};

// Format ISO date string or Date object as DD/MM/YYYY
function format_date_ddmmyyyy(raw_date) {
  const date_obj = new Date(raw_date);
  if (Number.isNaN(date_obj.getTime())) {
    return 'N/A';
  }
  const day = String(date_obj.getUTCDate()).padStart(2, '0');
  const month = String(date_obj.getUTCMonth() + 1).padStart(2, '0');
  const year = date_obj.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

// Presentational component: receives data and onCancel callback via props
function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) {
  const badge_colour = status_colour_map[status] || '#6b7280';

  return (
    <div className="appointment_card">
      <div className="card_header">
        <span className="appointment_no">{appointmentNo}</span>
        <div className="card_badges">
          {visitType === 'video' && <span className="video_tag">VIDEO</span>}
          <span
            className="status_pill"
            style={{ backgroundColor: badge_colour }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="card_body">
        <p>
          <strong>Doctor:</strong> {doctorName}
        </p>
        <p>
          <strong>Date:</strong> {format_date_ddmmyyyy(date)}
        </p>
        <p>
          <strong>Time Slot:</strong> {timeSlot}
        </p>
        <p>
          <strong>Visit Type:</strong> {visitType}
        </p>
        <p>
          <strong>Fee:</strong> ₹{fee}
        </p>
      </div>

      {status === 'booked' && (
        <div className="card_footer">
          <button
            type="button"
            className="btn_cancel"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

export default AppointmentCard;
