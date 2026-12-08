const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connect_db = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

// Seed initial doctors (at least 3, one unavailable) and sample patient/doctor accounts
async function seed_data() {
  try {
    await connect_db();

    const doctor_count = await Doctor.countDocuments();
    if (doctor_count === 0) {
      await Doctor.insertMany([
        {
          name: 'Dr. Aarav Mehta',
          specialization: 'Cardiology',
          consultationFee: 800,
          isAvailable: true
        },
        {
          name: 'Dr. Priya Shah',
          specialization: 'Dermatology',
          consultationFee: 500,
          isAvailable: true
        },
        {
          name: 'Dr. Rohan Patel',
          specialization: 'Orthopedics',
          consultationFee: 600,
          isAvailable: true
        },
        {
          name: 'Dr. Neha Desai',
          specialization: 'Pediatrics',
          consultationFee: 450,
          isAvailable: false
        }
      ]);
      console.log('Seeded 4 doctors (1 unavailable).');
    } else {
      console.log('Doctors collection already has data. Skipping doctor seed.');
    }

    // Seed a sample doctor login account (role: 'doctor')
    const existing_doctor_user = await User.findOne({ email: 'doctor@medislot.com' });
    if (!existing_doctor_user) {
      const doctor_password = await bcrypt.hash('doctor123', 10);
      await User.create({
        name: 'Dr. Aarav Mehta',
        email: 'doctor@medislot.com',
        password: doctor_password,
        phone: '9876543210',
        role: 'doctor'
      });
      console.log('Seeded sample doctor user: doctor@medislot.com / doctor123');
    }

    // Seed a sample patient login account (role: 'patient')
    const existing_patient_user = await User.findOne({ email: 'patient@medislot.com' });
    if (!existing_patient_user) {
      const patient_password = await bcrypt.hash('patient123', 10);
      await User.create({
        name: 'Diya Kapadiya',
        email: 'patient@medislot.com',
        password: patient_password,
        phone: '9123456789',
        role: 'patient'
      });
      console.log('Seeded sample patient user: patient@medislot.com / patient123');
    }
  } catch (err) {
    console.error('Seed error:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB disconnected after seeding.');
  }
}

seed_data();
