# Electronic Health Record (EHR) System

A full-stack Electronic Health Record management system built with Next.js, Node.js, Express, and MongoDB.

## Features

### User Roles & Authentication
- **JWT-based authentication** with role-based access control
- Three user roles: Patient, Doctor, and Admin
- Secure password hashing with bcrypt

### Patient Features
- View and update personal profile
- Book appointments with doctors
- View appointment history and status
- Access and download prescriptions as PDF
- Manage medical history

### Doctor Features
- View daily and weekly schedule
- Manage appointments (accept, reschedule, cancel)
- Access patient medical history
- Create and issue prescriptions
- Add visit notes to patient records

### Admin Features
- Manage users (doctors and patients)
- View system analytics
- Monitor appointments
- Track system usage

### Core Functionality
- Appointment management with conflict prevention
- Prescription module with PDF generation
- Real-time status updates
- Responsive hospital dashboard UI

## Tech Stack

### Frontend
- **Framework**: Next.js 16 with TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP Client**: Axios

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **PDF Generation**: PDFKit

## Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (v5 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (use `.env.example` as template):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ehr_system
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
```

4. Start MongoDB:
```bash
# On macOS with Homebrew
brew services start mongodb-community

# On Linux with systemd
sudo systemctl start mongod

# Or run MongoDB in Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

5. Seed the database with demo data:
```bash
node seed.js
```

6. Start the backend server:
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The backend API will be available at `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Demo Credentials

After running the seed script, you can use these credentials to log in:

### Admin
- Email: `admin@ehr.com`
- Password: `admin123`

### Doctors
- Email: `sarah.johnson@ehr.com` | Password: `doctor123` | Specialization: Cardiology
- Email: `michael.chen@ehr.com` | Password: `doctor123` | Specialization: Orthopedics
- Email: `emily.rodriguez@ehr.com` | Password: `doctor123` | Specialization: Pediatrics
- Email: `james.wilson@ehr.com` | Password: `doctor123` | Specialization: Dermatology

### Patients
- Email: `john.smith@email.com` | Password: `patient123`
- Email: `emma.davis@email.com` | Password: `patient123`
- Email: `robert.brown@email.com` | Password: `patient123`
- Email: `lisa.anderson@email.com` | Password: `patient123`

## API Documentation

See the full API documentation in the backend directory for detailed endpoint information.

## License

MIT License
