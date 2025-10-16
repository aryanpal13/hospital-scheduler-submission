import type { Appointment, Doctor, Patient, PopulatedAppointment, AppointmentStatus } from '@/types';
import {
  MOCK_APPOINTMENTS,
  MOCK_DOCTORS,
  MOCK_PATIENTS,
  getDoctorById,
  getPatientById,
  getAppointmentsByDoctorAndDate,
  getAppointmentsByDoctorAndDateRange,
} from '@/data/mockData';

/**
 * AppointmentService class
 * Provides methods to access and manipulate appointment data, following the required service layer pattern.
 */
class AppointmentService {
  /**
   * Get all doctors
   */
  getAllDoctors(): Doctor[] {
    return MOCK_DOCTORS;
  }

  /**
   * Get doctor by ID
   */
  getDoctorById(id: string): Doctor | undefined {
    return getDoctorById(id);
  }

  /**
   * Get patient by ID
   */
  getPatientById(id: string): Patient | undefined {
    return getPatientById(id);
  }

  /**
   * Get appointments for a specific doctor on a specific date
   */
  getAppointmentsByDoctorAndDate(doctorId: string, date: Date): Appointment[] {
    return getAppointmentsByDoctorAndDate(doctorId, date);
  }

  /**
   * Get appointments for a specific doctor within a date range (for week view)
   */
  getAppointmentsByDoctorAndDateRange(
    doctorId: string,
    startDate: Date,
    endDate: Date
  ): Appointment[] {
    return getAppointmentsByDoctorAndDateRange(doctorId, startDate, endDate);
  }

  /**
   * Get a populated appointment (with patient and doctor objects)
   */
  getPopulatedAppointment(appointment: Appointment): PopulatedAppointment | null {
    const doctor = this.getDoctorById(appointment.doctorId);
    const patient = this.getPatientById(appointment.patientId);

    if (!doctor || !patient) return null;

    // Use a deep copy to prevent mutation issues, though unnecessary with mock data, it's good practice.
    return { ...appointment, doctor, patient };
  }
}

/**
 * Export a singleton instance of the service.
 */
export const appointmentService = new AppointmentService();
