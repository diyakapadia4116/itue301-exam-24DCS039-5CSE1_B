const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const connect_db = require('./config/db');
const request_logger = require('./middleware/requestLogger');
const {
  not_found_handler,
  global_error_handler
} = require('./middleware/errorHandler');

// Register event listeners once at server startup
require('./listeners/reminderListener');

const auth_routes = require('./routes/authRoutes');
const doctor_routes = require('./routes/doctorRoutes');
const appointment_routes = require('./routes/appointmentRoutes');

const app = express();

// Enable CORS and parse JSON request bodies
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());

// Global request logger middleware
app.use(request_logger);

// Mount API v1 routes
app.use('/api/v1/auth', auth_routes);
app.use('/api/v1/doctors', doctor_routes);
app.use('/api/v1/appointments', appointment_routes);

// 404 and global error handlers (must be registered last)
app.use(not_found_handler);
app.use(global_error_handler);

const port = process.env.PORT || 5000;

connect_db()
  .then(() => {
    app.listen(port, () => {
      console.log(`MediSlot backend running on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
