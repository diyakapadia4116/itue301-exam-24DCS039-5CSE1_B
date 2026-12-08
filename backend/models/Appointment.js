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

// Appointment schema: links a patient and a doctor for a specific date and time slot
const appointment_schema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: [true, 'Appointment number is required'],
      unique: true
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient ID is required']
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'Doctor ID is required']
    },
    date: {
      type: Date,
      required: [true, 'Appointment date is required']
    },
    timeSlot: {
      type: String,
      enum: {
        values: allowed_time_slots,
        message: 'Invalid time slot selected'
      },
      required: [true, 'Time slot is required']
    },
    visitType: {
      type: String,
      enum: {
        values: ['in-person', 'video'],
        message: 'Visit type must be in-person or video'
      },
      default: 'in-person'
    },
    fee: {
      type: Number,
      min: [0, 'Fee cannot be negative']
    },
    status: {
      type: String,
      enum: ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'],
      default: 'booked'
    }
  },
  { timestamps: true }
);

// Compound index for fast slot-clash checks
appointment_schema.index({ doctorId: 1, date: 1, timeSlot: 1 });
// Compound index for fetching a patient's appointments sorted by newest date
appointment_schema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointment_schema);
