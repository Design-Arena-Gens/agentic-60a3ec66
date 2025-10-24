const express = require('express');
const router = express.Router();
const {
  createPrescription,
  getMyPrescriptions,
  getPrescriptionById,
  downloadPrescriptionPDF
} = require('../controllers/prescriptionController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('doctor'), createPrescription);
router.get('/my-prescriptions', protect, getMyPrescriptions);
router.get('/:id', protect, getPrescriptionById);
router.get('/:id/download', protect, downloadPrescriptionPDF);

module.exports = router;
