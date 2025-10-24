const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Appointment = require('./models/Appointment');
const Prescription = require('./models/Prescription');

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await User.deleteMany();
    await Appointment.deleteMany();
    await Prescription.deleteMany();

    console.log('Cleared existing data');

    const hashedPassword = await bcrypt.hash('admin123', 10);
    const hashedDoctorPassword = await bcrypt.hash('doctor123', 10);
    const hashedPatientPassword = await bcrypt.hash('patient123', 10);

    const admin = await User.create({
      role: 'admin',
      name: 'Admin User',
      email: 'admin@ehr.com',
      password: hashedPassword,
      phone: '555-0100'
    });

    const doctors = await User.insertMany([
      {
        role: 'doctor',
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@ehr.com',
        password: hashedDoctorPassword,
        phone: '555-0101',
        specialization: 'Cardiology',
        dob: new Date('1980-05-15'),
        gender: 'female',
        address: '123 Medical Plaza, New York, NY 10001',
        availabilitySlots: [
          { dayOfWeek: 1, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 2, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 3, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 4, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 5, startTime: '09:00', endTime: '13:00' }
        ]
      },
      {
        role: 'doctor',
        name: 'Dr. Michael Chen',
        email: 'michael.chen@ehr.com',
        password: hashedDoctorPassword,
        phone: '555-0102',
        specialization: 'Orthopedics',
        dob: new Date('1975-08-22'),
        gender: 'male',
        address: '456 Health Center, Los Angeles, CA 90001',
        availabilitySlots: [
          { dayOfWeek: 1, startTime: '10:00', endTime: '18:00' },
          { dayOfWeek: 2, startTime: '10:00', endTime: '18:00' },
          { dayOfWeek: 3, startTime: '10:00', endTime: '18:00' },
          { dayOfWeek: 4, startTime: '10:00', endTime: '18:00' },
          { dayOfWeek: 5, startTime: '10:00', endTime: '14:00' }
        ]
      },
      {
        role: 'doctor',
        name: 'Dr. Emily Rodriguez',
        email: 'emily.rodriguez@ehr.com',
        password: hashedDoctorPassword,
        phone: '555-0103',
        specialization: 'Pediatrics',
        dob: new Date('1985-03-10'),
        gender: 'female',
        address: '789 Children Hospital, Chicago, IL 60601',
        availabilitySlots: [
          { dayOfWeek: 1, startTime: '08:00', endTime: '16:00' },
          { dayOfWeek: 2, startTime: '08:00', endTime: '16:00' },
          { dayOfWeek: 3, startTime: '08:00', endTime: '16:00' },
          { dayOfWeek: 4, startTime: '08:00', endTime: '16:00' },
          { dayOfWeek: 5, startTime: '08:00', endTime: '12:00' }
        ]
      },
      {
        role: 'doctor',
        name: 'Dr. James Wilson',
        email: 'james.wilson@ehr.com',
        password: hashedDoctorPassword,
        phone: '555-0104',
        specialization: 'Dermatology',
        dob: new Date('1978-11-30'),
        gender: 'male',
        address: '321 Skin Care Clinic, Miami, FL 33101',
        availabilitySlots: [
          { dayOfWeek: 1, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 3, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 5, startTime: '09:00', endTime: '17:00' }
        ]
      }
    ]);

    const patients = await User.insertMany([
      {
        role: 'patient',
        name: 'John Smith',
        email: 'john.smith@email.com',
        password: hashedPatientPassword,
        phone: '555-0201',
        dob: new Date('1990-06-15'),
        gender: 'male',
        address: '100 Main Street, Boston, MA 02101',
        medicalHistory: 'Hypertension, Type 2 Diabetes. Allergic to penicillin.'
      },
      {
        role: 'patient',
        name: 'Emma Davis',
        email: 'emma.davis@email.com',
        password: hashedPatientPassword,
        phone: '555-0202',
        dob: new Date('1985-09-20'),
        gender: 'female',
        address: '200 Oak Avenue, Seattle, WA 98101',
        medicalHistory: 'Asthma, seasonal allergies.'
      },
      {
        role: 'patient',
        name: 'Robert Brown',
        email: 'robert.brown@email.com',
        password: hashedPatientPassword,
        phone: '555-0203',
        dob: new Date('1978-12-05'),
        gender: 'male',
        address: '300 Pine Road, Denver, CO 80201',
        medicalHistory: 'Previous knee surgery in 2020. No known allergies.'
      },
      {
        role: 'patient',
        name: 'Lisa Anderson',
        email: 'lisa.anderson@email.com',
        password: hashedPatientPassword,
        phone: '555-0204',
        dob: new Date('1995-04-18'),
        gender: 'female',
        address: '400 Elm Street, Austin, TX 78701',
        medicalHistory: 'No significant medical history.'
      }
    ]);

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    const lastWeek = new Date(today);
    lastWeek.setDate(lastWeek.getDate() - 7);

    const appointments = await Appointment.insertMany([
      {
        patientId: patients[0]._id,
        doctorId: doctors[0]._id,
        date: tomorrow,
        startTime: '10:00',
        endTime: '10:30',
        status: 'confirmed',
        reason: 'Regular checkup for hypertension'
      },
      {
        patientId: patients[1]._id,
        doctorId: doctors[2]._id,
        date: tomorrow,
        startTime: '14:00',
        endTime: '14:30',
        status: 'pending',
        reason: 'Asthma follow-up'
      },
      {
        patientId: patients[2]._id,
        doctorId: doctors[1]._id,
        date: nextWeek,
        startTime: '11:00',
        endTime: '11:30',
        status: 'confirmed',
        reason: 'Knee pain consultation'
      },
      {
        patientId: patients[3]._id,
        doctorId: doctors[3]._id,
        date: nextWeek,
        startTime: '15:00',
        endTime: '15:30',
        status: 'pending',
        reason: 'Skin rash examination'
      },
      {
        patientId: patients[0]._id,
        doctorId: doctors[0]._id,
        date: lastWeek,
        startTime: '09:00',
        endTime: '09:30',
        status: 'completed',
        reason: 'Blood pressure monitoring',
        notes: 'Blood pressure stable. Continue current medication.'
      }
    ]);

    const prescriptions = await Prescription.insertMany([
      {
        appointmentId: appointments[4]._id,
        doctorId: doctors[0]._id,
        patientId: patients[0]._id,
        medications: [
          {
            name: 'Lisinopril',
            dose: '10mg',
            frequency: 'Once daily',
            duration: '30 days',
            instructions: 'Take in the morning with food'
          },
          {
            name: 'Metformin',
            dose: '500mg',
            frequency: 'Twice daily',
            duration: '30 days',
            instructions: 'Take with meals'
          }
        ],
        notes: 'Continue monitoring blood sugar levels. Follow up in 30 days.',
        issuedAt: lastWeek
      }
    ]);

    console.log('Seed data created successfully!');
    console.log('\n=== Login Credentials ===');
    console.log('\nAdmin:');
    console.log('Email: admin@ehr.com');
    console.log('Password: admin123');
    console.log('\nDoctors:');
    console.log('Email: sarah.johnson@ehr.com | Password: doctor123 | Specialization: Cardiology');
    console.log('Email: michael.chen@ehr.com | Password: doctor123 | Specialization: Orthopedics');
    console.log('Email: emily.rodriguez@ehr.com | Password: doctor123 | Specialization: Pediatrics');
    console.log('Email: james.wilson@ehr.com | Password: doctor123 | Specialization: Dermatology');
    console.log('\nPatients:');
    console.log('Email: john.smith@email.com | Password: patient123');
    console.log('Email: emma.davis@email.com | Password: patient123');
    console.log('Email: robert.brown@email.com | Password: patient123');
    console.log('Email: lisa.anderson@email.com | Password: patient123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

connectDB().then(() => seedData());
