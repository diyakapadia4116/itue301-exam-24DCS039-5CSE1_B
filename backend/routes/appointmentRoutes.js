const express = require('express');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const auth_guard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validate_appointment = require('../middleware/validateAppointment');
const appointment_events = require('../events/appointmentEvents');

const router = express.Router();

// Allowed forward-only status transitions for doctors
const next_status_map = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed'
};

// POST /api/v1/appointments - Patient books an appointment
router.post(
  '/',
  auth_guard,
  authorize('patient'),
  validate_appointment,
  async (req, res, next) => {
    try {
      const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;

      // (a) Verify doctor exists and is available
      const doctor = await Doctor.findById(doctorId);
      if (!doctor || !doctor.isAvailable) {
        return res.status(400).json({
          success: false,
          message: 'Selected doctor does not exist or is currently unavailable.'
        });
      }

      // Normalize date to UTC midnight so same-day bookings compare equal
      const parsed_date = new Date(date);
      const normalized_date = new Date(
        Date.UTC(
          parsed_date.getUTCFullYear(),
          parsed_date.getUTCMonth(),
          parsed_date.getUTCDate()
        )
      );

      // (b) Check for slot clash (ignore cancelled appointments)
      const existing_appointment = await Appointment.findOne({
        doctorId,
        date: normalized_date,
        timeSlot,
        status: { $ne: 'cancelled' }
      });

      if (existing_appointment) {
        return res.status(409).json({
          success: false,
          message: 'This slot is already booked for the selected doctor.'
        });
      }

      // (c) Compute fee on server (80% rounded for video, 100% for in-person)
      const computed_fee =
        visitType === 'video'
          ? Math.round(doctor.consultationFee * 0.8)
          : doctor.consultationFee;

      // (d) Generate unique appointmentNo
      const random_digits = Math.floor(100 + Math.random() * 900);
      const appointment_no = `MS${Date.now()}${random_digits}`;

      // (e) Save appointment
      const appointment = await Appointment.create({
        appointmentNo: appointment_no,
        patientId: req.user.id,
        doctorId,
        date: normalized_date,
        timeSlot,
        visitType,
        fee: computed_fee,
        status: 'booked'
      });

      // Emit background reminder event without blocking the 201 response
      appointment_events.emit('appointment-booked', {
        appointmentNo: appointment.appointmentNo,
        doctorName: doctor.name,
        date: normalized_date.toISOString().split('T')[0],
        timeSlot: appointment.timeSlot
      });

      return res.status(201).json({
        success: true,
        appointment
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/appointments/my - Patient's own appointments sorted newest first
router.get('/my', auth_guard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointments
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/appointments/:id/cancel - Owner cancels a booked appointment
router.patch('/:id/cancel', auth_guard, async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.'
      });
    }

    // Only the patient who owns the appointment can cancel it
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only cancel your own appointments.'
      });
    }

    // Only appointments with status 'booked' can be cancelled
    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked appointments can be cancelled.'
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointment
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/appointments/:id/status - Doctor moves appointment forward one step
router.patch(
  '/:id/status',
  auth_guard,
  authorize('doctor'),
  async (req, res, next) => {
    try {
      const { status } = req.body;
      const appointment = await Appointment.findById(req.params.id);

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Appointment not found.'
        });
      }

      const expected_next = next_status_map[appointment.status];
      if (!expected_next || status !== expected_next) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from '${appointment.status}' to '${status}'.`
        });
      }

      appointment.status = status;
      await appointment.save();

      return res.status(200).json({
        success: true,
        appointment
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
