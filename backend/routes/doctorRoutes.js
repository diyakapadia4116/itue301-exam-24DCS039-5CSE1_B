const express = require('express');
const Doctor = require('../models/Doctor');
const auth_guard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const app_cache = require('../utils/cache');

const router = express.Router();
const doctors_cache_key = 'doctors:all';

// GET /api/v1/doctors - Public endpoint with 60s node-cache
router.get('/', async (req, res, next) => {
  try {
    const cached_doctors = app_cache.get(doctors_cache_key);
    if (cached_doctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        doctors: cached_doctors
      });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    app_cache.set(doctors_cache_key, doctors);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      doctors
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/doctors/:id - Doctor only: toggle availability and invalidate cache
router.patch('/:id', auth_guard, authorize('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.'
      });
    }

    if (typeof req.body.isAvailable === 'boolean') {
      doctor.isAvailable = req.body.isAvailable;
    } else {
      doctor.isAvailable = !doctor.isAvailable;
    }

    await doctor.save();

    // Invalidate cached doctor list so next GET returns fresh data
    app_cache.del(doctors_cache_key);

    return res.status(200).json({
      success: true,
      doctor
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
