const EventEmitter = require('events');

// Custom EventEmitter class for appointment-related background events
class AppointmentEvents extends EventEmitter {}

// Export a single shared instance across the entire application
const appointment_events = new AppointmentEvents();

module.exports = appointment_events;
