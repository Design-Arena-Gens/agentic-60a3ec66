'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Calendar, FileText, User, LogOut, Plus, Clock } from 'lucide-react';

interface DoctorDashboardProps {
  user: any;
  onLogout: () => void;
}

export default function DoctorDashboard({ user, onLogout }: DoctorDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [prescriptionData, setPrescriptionData] = useState({
    medications: [{ name: '', dose: '', frequency: '', duration: '', instructions: '' }],
    notes: '',
  });

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await api.get('/appointments/my-appointments');
      setAppointments(response.data.appointments);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (appointmentId: string, status: string) => {
    try {
      await api.put(`/appointments/${appointmentId}`, { status });
      fetchAppointments();
      alert('Appointment status updated!');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update status');
    }
  };

  const handleCreatePrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/prescriptions', {
        appointmentId: selectedAppointment._id,
        ...prescriptionData,
      });
      setShowPrescriptionModal(false);
      setPrescriptionData({
        medications: [{ name: '', dose: '', frequency: '', duration: '', instructions: '' }],
        notes: '',
      });
      alert('Prescription created successfully!');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create prescription');
    }
  };

  const addMedication = () => {
    setPrescriptionData({
      ...prescriptionData,
      medications: [...prescriptionData.medications, { name: '', dose: '', frequency: '', duration: '', instructions: '' }],
    });
  };

  const removeMedication = (index: number) => {
    const newMedications = prescriptionData.medications.filter((_, i) => i !== index);
    setPrescriptionData({ ...prescriptionData, medications: newMedications });
  };

  const updateMedication = (index: number, field: string, value: string) => {
    const newMedications = [...prescriptionData.medications];
    newMedications[index] = { ...newMedications[index], [field]: value };
    setPrescriptionData({ ...prescriptionData, medications: newMedications });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'completed': return 'text-blue-600 bg-blue-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const todayAppointments = appointments.filter((a: any) => {
    const appointmentDate = new Date(a.date).toDateString();
    const today = new Date().toDateString();
    return appointmentDate === today;
  });

  const upcomingAppointments = appointments.filter((a: any) => {
    const appointmentDate = new Date(a.date);
    const today = new Date();
    return appointmentDate > today && (a.status === 'confirmed' || a.status === 'pending');
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-white shadow-lg">
        <div className="p-6 border-b">
          <h1 className="text-2xl font-bold text-blue-600">EHR System</h1>
          <p className="text-sm text-gray-600 mt-1">Doctor Portal</p>
        </div>
        <nav className="p-4 space-y-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
              activeTab === 'overview' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Calendar size={20} />
            <span>Overview</span>
          </button>
          <button
            onClick={() => setActiveTab('appointments')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
              activeTab === 'appointments' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Clock size={20} />
            <span>All Appointments</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
              activeTab === 'profile' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <User size={20} />
            <span>Profile</span>
          </button>
        </nav>
        <div className="absolute bottom-0 w-64 p-4 border-t">
          <button
            onClick={onLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="p-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Welcome, Dr. {user.name}</h2>
            <p className="text-gray-600 mt-1">{user.specialization || 'General Practitioner'}</p>
          </div>

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Today's Appointments</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{todayAppointments.length}</p>
                    </div>
                    <Calendar className="text-blue-600" size={40} />
                  </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Upcoming</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{upcomingAppointments.length}</p>
                    </div>
                    <Clock className="text-green-600" size={40} />
                  </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Total Appointments</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{appointments.length}</p>
                    </div>
                    <FileText className="text-purple-600" size={40} />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-semibold mb-4">Today's Schedule</h3>
                <div className="space-y-4">
                  {todayAppointments.length > 0 ? (
                    todayAppointments.map((appointment: any) => (
                      <div key={appointment._id} className="border rounded-lg p-4 hover:shadow-md transition">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900">{appointment.patientId.name}</p>
                            <p className="text-sm text-gray-600">{appointment.patientId.email}</p>
                            <p className="text-sm text-gray-500 mt-2">
                              {appointment.startTime} - {appointment.endTime}
                            </p>
                            {appointment.reason && (
                              <p className="text-sm text-gray-600 mt-1">Reason: {appointment.reason}</p>
                            )}
                            {appointment.patientId.medicalHistory && (
                              <p className="text-sm text-gray-600 mt-1 bg-yellow-50 p-2 rounded">
                                Medical History: {appointment.patientId.medicalHistory}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-col space-y-2 ml-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(appointment.status)}`}>
                              {appointment.status}
                            </span>
                            {appointment.status === 'pending' && (
                              <button
                                onClick={() => handleUpdateStatus(appointment._id, 'confirmed')}
                                className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700"
                              >
                                Confirm
                              </button>
                            )}
                            {appointment.status === 'confirmed' && (
                              <>
                                <button
                                  onClick={() => handleUpdateStatus(appointment._id, 'completed')}
                                  className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700"
                                >
                                  Complete
                                </button>
                                <button
                                  onClick={() => {
                                    setSelectedAppointment(appointment);
                                    setShowPrescriptionModal(true);
                                  }}
                                  className="bg-purple-600 text-white px-3 py-1 rounded text-xs hover:bg-purple-700"
                                >
                                  Prescribe
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-8">No appointments scheduled for today</p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-semibold mb-4">Upcoming Appointments</h3>
                <div className="space-y-4">
                  {upcomingAppointments.slice(0, 5).map((appointment: any) => (
                    <div key={appointment._id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold text-gray-900">{appointment.patientId.name}</p>
                          <p className="text-sm text-gray-600">{appointment.patientId.email}</p>
                          <p className="text-sm text-gray-500 mt-2">
                            {new Date(appointment.date).toLocaleDateString()} at {appointment.startTime}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(appointment.status)}`}>
                          {appointment.status}
                        </span>
                      </div>
                    </div>
                  ))}
                  {upcomingAppointments.length === 0 && (
                    <p className="text-gray-500 text-center py-8">No upcoming appointments</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b">
                <h3 className="text-xl font-semibold">All Appointments</h3>
              </div>
              <div className="p-6 space-y-4">
                {appointments.map((appointment: any) => (
                  <div key={appointment._id} className="border rounded-lg p-4 hover:shadow-md transition">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{appointment.patientId.name}</p>
                        <p className="text-sm text-gray-600">{appointment.patientId.email} | {appointment.patientId.phone}</p>
                        <p className="text-sm text-gray-500 mt-2">
                          {new Date(appointment.date).toLocaleDateString()} at {appointment.startTime} - {appointment.endTime}
                        </p>
                        {appointment.reason && (
                          <p className="text-sm text-gray-600 mt-1">Reason: {appointment.reason}</p>
                        )}
                        {appointment.notes && (
                          <p className="text-sm text-gray-600 mt-1">Notes: {appointment.notes}</p>
                        )}
                        {appointment.patientId.medicalHistory && (
                          <p className="text-sm text-gray-600 mt-1 bg-yellow-50 p-2 rounded">
                            Medical History: {appointment.patientId.medicalHistory}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col space-y-2 ml-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(appointment.status)}`}>
                          {appointment.status}
                        </span>
                        {appointment.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(appointment._id, 'confirmed')}
                              className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(appointment._id, 'cancelled')}
                              className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {appointment.status === 'confirmed' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(appointment._id, 'completed')}
                              className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700"
                            >
                              Complete
                            </button>
                            <button
                              onClick={() => {
                                setSelectedAppointment(appointment);
                                setShowPrescriptionModal(true);
                              }}
                              className="bg-purple-600 text-white px-3 py-1 rounded text-xs hover:bg-purple-700"
                            >
                              Prescribe
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {appointments.length === 0 && (
                  <p className="text-gray-500 text-center py-8">No appointments found</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b">
                <h3 className="text-xl font-semibold">My Profile</h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <p className="text-gray-900">{user.name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <p className="text-gray-900">{user.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <p className="text-gray-900">{user.phone || 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
                    <p className="text-gray-900">{user.specialization || 'General Practitioner'}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {showPrescriptionModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 my-8">
            <h3 className="text-xl font-semibold mb-4">Create Prescription</h3>
            <p className="text-sm text-gray-600 mb-4">
              Patient: {selectedAppointment.patientId.name} | Date: {new Date(selectedAppointment.date).toLocaleDateString()}
            </p>
            <form onSubmit={handleCreatePrescription} className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700">Medications</label>
                  <button
                    type="button"
                    onClick={addMedication}
                    className="text-blue-600 hover:text-blue-700 text-sm flex items-center"
                  >
                    <Plus size={16} className="mr-1" /> Add Medication
                  </button>
                </div>
                {prescriptionData.medications.map((med, index) => (
                  <div key={index} className="border rounded-lg p-4 mb-3 bg-gray-50">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700">Medication {index + 1}</span>
                      {prescriptionData.medications.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeMedication(index)}
                          className="text-red-600 hover:text-red-700 text-sm"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Medicine name"
                        required
                        value={med.name}
                        onChange={(e) => updateMedication(index, 'name', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Dose (e.g., 500mg)"
                        required
                        value={med.dose}
                        onChange={(e) => updateMedication(index, 'dose', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Frequency (e.g., Twice daily)"
                        required
                        value={med.frequency}
                        onChange={(e) => updateMedication(index, 'frequency', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Duration (e.g., 7 days)"
                        required
                        value={med.duration}
                        onChange={(e) => updateMedication(index, 'duration', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Instructions (optional)"
                        value={med.instructions}
                        onChange={(e) => updateMedication(index, 'instructions', e.target.value)}
                        className="col-span-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
                <textarea
                  value={prescriptionData.notes}
                  onChange={(e) => setPrescriptionData({ ...prescriptionData, notes: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Any additional instructions or notes..."
                />
              </div>
              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  Create Prescription
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPrescriptionModal(false);
                    setSelectedAppointment(null);
                    setPrescriptionData({
                      medications: [{ name: '', dose: '', frequency: '', duration: '', instructions: '' }],
                      notes: '',
                    });
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
