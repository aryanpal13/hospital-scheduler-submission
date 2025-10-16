import { useState, useEffect, useMemo } from 'react';
import type { Appointment, Doctor } from '@/types';
import { appointmentService } from '@/services/appointmentService';

/**
 * Hook parameters
 */
interface UseAppointmentsParams {
  doctorId: string;
  date: Date;
  startDate?: Date;
  endDate?: Date;
}

/**
 * Hook return value
 */
interface UseAppointmentsReturn {
  appointments: Appointment[];
  doctor: Doctor | undefined;
  loading: boolean;
  error: Error | null;
  doctors: Doctor[];
}

/**
 * useAppointments Hook
 * Fetches and manages appointment data for a given doctor and date/date range.
 */
export function useAppointments(params: UseAppointmentsParams): UseAppointmentsReturn {
  const { doctorId, date, startDate, endDate } = params;

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  // Memoize doctor retrieval
  const doctor = useMemo(() => appointmentService.getDoctorById(doctorId), [doctorId]);

  // Memoize all doctors for the selector
  const allDoctors = useMemo(() => appointmentService.getAllDoctors(), []);

  // Fetch appointments when dependencies change
  useEffect(() => {
    let active = true;

    const fetchAppointments = () => {
      setLoading(true);
      setError(null);

      if (!doctorId) {
        if (active) {
          setAppointments([]);
          setLoading(false);
        }
        return;
      }

      try {
        let fetchedAppointments: Appointment[];
        if (startDate && endDate) {
          // Fetch for week view (date range)
          fetchedAppointments = appointmentService.getAppointmentsByDoctorAndDateRange(
            doctorId,
            startDate,
            endDate
          );
        } else {
          // Fetch for day view (single date)
          fetchedAppointments = appointmentService.getAppointmentsByDoctorAndDate(
            doctorId,
            date
          );
        }

        if (active) {
          setAppointments(fetchedAppointments);
        }
      } catch (err) {
        console.error("Appointment fetch error:", err);
        if (active) {
          setError(new Error('Failed to load appointments.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchAppointments();

    return () => {
      active = false;
    };
  }, [doctorId, date, startDate, endDate]);

  return {
    appointments,
    doctor,
    loading,
    error,
    doctors: allDoctors,
  };
}
