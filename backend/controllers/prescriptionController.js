const Prescription = require('../models/Prescription');
const Appointment = require('../models/Appointment');
const PDFDocument = require('pdfkit');

exports.createPrescription = async (req, res) => {
  try {
    const { appointmentId, medications, notes } = req.body;

    const appointment = await Appointment.findById(appointmentId)
      .populate('patientId')
      .populate('doctorId');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (appointment.doctorId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const prescription = await Prescription.create({
      appointmentId,
      doctorId: req.user._id,
      patientId: appointment.patientId._id,
      medications,
      notes
    });

    const populatedPrescription = await Prescription.findById(prescription._id)
      .populate('patientId', 'name email phone dob gender')
      .populate('doctorId', 'name email specialization')
      .populate('appointmentId');

    res.status(201).json({
      success: true,
      prescription: populatedPrescription
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyPrescriptions = async (req, res) => {
  try {
    const query = req.user.role === 'patient'
      ? { patientId: req.user._id }
      : { doctorId: req.user._id };

    const prescriptions = await Prescription.find(query)
      .populate('patientId', 'name email phone dob gender')
      .populate('doctorId', 'name email specialization')
      .populate('appointmentId')
      .sort({ issuedAt: -1 });

    res.json({
      success: true,
      count: prescriptions.length,
      prescriptions
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPrescriptionById = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patientId', 'name email phone dob gender')
      .populate('doctorId', 'name email specialization')
      .populate('appointmentId');

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    if (req.user.role === 'patient' && prescription.patientId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (req.user.role === 'doctor' && prescription.doctorId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({
      success: true,
      prescription
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.downloadPrescriptionPDF = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patientId', 'name email phone dob gender address')
      .populate('doctorId', 'name email specialization')
      .populate('appointmentId');

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    if (req.user.role === 'patient' && prescription.patientId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (req.user.role === 'doctor' && prescription.doctorId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=prescription-${prescription._id}.pdf`);

    doc.pipe(res);

    doc.fontSize(20).text('Medical Prescription', { align: 'center' });
    doc.moveDown();

    doc.fontSize(12).text(`Date: ${new Date(prescription.issuedAt).toLocaleDateString()}`, { align: 'right' });
    doc.moveDown();

    doc.fontSize(14).text('Doctor Information:', { underline: true });
    doc.fontSize(11).text(`Name: Dr. ${prescription.doctorId.name}`);
    doc.text(`Specialization: ${prescription.doctorId.specialization || 'General Practitioner'}`);
    doc.text(`Email: ${prescription.doctorId.email}`);
    doc.moveDown();

    doc.fontSize(14).text('Patient Information:', { underline: true });
    doc.fontSize(11).text(`Name: ${prescription.patientId.name}`);
    doc.text(`Date of Birth: ${prescription.patientId.dob ? new Date(prescription.patientId.dob).toLocaleDateString() : 'N/A'}`);
    doc.text(`Gender: ${prescription.patientId.gender || 'N/A'}`);
    doc.text(`Phone: ${prescription.patientId.phone || 'N/A'}`);
    doc.moveDown();

    doc.fontSize(14).text('Medications:', { underline: true });
    doc.moveDown(0.5);

    prescription.medications.forEach((med, index) => {
      doc.fontSize(12).text(`${index + 1}. ${med.name}`, { bold: true });
      doc.fontSize(10).text(`   Dose: ${med.dose}`);
      doc.text(`   Frequency: ${med.frequency}`);
      doc.text(`   Duration: ${med.duration}`);
      if (med.instructions) {
        doc.text(`   Instructions: ${med.instructions}`);
      }
      doc.moveDown(0.5);
    });

    if (prescription.notes) {
      doc.moveDown();
      doc.fontSize(14).text('Additional Notes:', { underline: true });
      doc.fontSize(11).text(prescription.notes);
    }

    doc.moveDown(2);
    doc.fontSize(10).text('_________________________', { align: 'right' });
    doc.text(`Dr. ${prescription.doctorId.name}`, { align: 'right' });

    doc.end();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
