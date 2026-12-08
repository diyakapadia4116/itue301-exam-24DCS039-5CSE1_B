const mongoose = require('mongoose');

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

const allowed_visit_types = ['in-person', 'video'];

// Validates POST /api/v1/appointments request body before any database call
function validate_appointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  // 1. Check doctorId is a valid MongoDB ObjectId
  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Valid doctorId is required.'
    });
  }

  // 2. Check date is valid and not in the past
  if (!date) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date is required.'
    });
  }

  const parsed_date = new Date(date);
  if (Number.isNaN(parsed_date.getTime())) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment date format.'
    });
  }

  // Normalize both dates to UTC midnight for day-level comparison
  const booking_utc_midnight = Date.UTC(
    parsed_date.getUTCFullYear(),
    parsed_date.getUTCMonth(),
    parsed_date.getUTCDate()
  );

  const now = new Date();
  const today_utc_midnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );

  if (booking_utc_midnight < today_utc_midnight) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.'
    });
  }

  // 3. Check timeSlot is one of the 8 allowed clinic slots
  if (!timeSlot || !allowed_time_slots.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `timeSlot must be one of: ${allowed_time_slots.join(', ')}`
    });
  }

  // 4. Check visitType if provided (defaults to 'in-person' in schema)
  if (visitType !== undefined && !allowed_visit_types.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: 'visitType must be either in-person or video.'
    });
  }

  next();
}

module.exports = validate_appointment;
