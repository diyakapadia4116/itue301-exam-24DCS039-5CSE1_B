const appointment_events = require('../events/appointmentEvents');

// Helper function to wait for a given number of milliseconds
function wait_ms(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Listen for 'appointment-booked' and simulate a 2-second SMS reminder in the background
appointment_events.on('appointment-booked', async (booking_info) => {
  try {
    const start_timestamp = new Date().toISOString();
    console.log(
      `[REMINDER] start at ${start_timestamp} | Appointment: ${booking_info.appointmentNo} | Doctor: ${booking_info.doctorName} | Date: ${booking_info.date} | Slot: ${booking_info.timeSlot}`
    );

    // Simulate 2-second SMS gateway delay
    await wait_ms(2000);

    const done_timestamp = new Date().toISOString();
    console.log(
      `[REMINDER] done at ${done_timestamp} | SMS reminder sent for ${booking_info.appointmentNo}`
    );
  } catch (err) {
    // Catch and log errors so background work never crashes the Express server
    console.error('[REMINDER] error:', err.message);
  }
});
