const express = require('express');
const router = express.Router();
const {
  createAppointment,
  getMyAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  getAllAppointments,
  getDoctors
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('patient'), createAppointment);
router.get('/my-appointments', protect, getMyAppointments);
router.get('/doctors', protect, getDoctors);
router.get('/all', protect, authorize('admin'), getAllAppointments);
router.get('/:id', protect, getAppointmentById);
router.put('/:id', protect, updateAppointmentStatus);

module.exports = router;
