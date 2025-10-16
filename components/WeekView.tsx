'use client';

import React, { useMemo, useCallback } from 'react';
import { format, startOfWeek, addDays, isSameDay, differenceInMinutes, parseISO, setMinutes, setHours, addMinutes, startOfDay } from 'date-fns';
import { User } from 'lucide-react';
import { AppointmentCard } from './ui/AppointmentCard';
import { appointmentService } from '../services/appointmentService';
import type { Appointment, Doctor, PopulatedAppointment } from '@/types';

/**
 * Constants
 */
const DEFAULT_CALENDAR_CONFIG = {
  startHour: 8,     // 8 AM
  endHour: 18,      // 6 PM
  slotDuration: 30, // 30 minutes
};

interface WeekViewProps {
  appointments: Appointment[];
  doctor: Doctor | undefined;
  weekStartDate: Date;
  loading: boolean;
  error: Error | null;
}

// --- Utility Functions ---

/**
 * Generates 30-minute TimeSlots.
 */
const generateTimeSlots = (date: Date) => {
  const { startHour, endHour, slotDuration } = DEFAULT_CALENDAR_CONFIG;
  const slots = [];
  const currentDate = startOfDay(date);
  let currentTime = setMinutes(setHours(currentDate, startHour), 0);

  while (currentTime.getHours() < endHour) {
    const nextTime = addMinutes(currentTime, slotDuration);
    if (nextTime.getHours() > endHour && nextTime.getMinutes() > 0) break;

    slots.push({
      start: currentTime,
      end: nextTime,
      label: format(currentTime, 'h:mm a'),
    });
    currentTime = nextTime;
  }
  return slots;
};

// Define props for the local EmptyState component
interface EmptyStateProps {
    message: string;
    icon?: React.ElementType;
    title?: string;
}

/**
 * WeekView Component
 */
export function WeekView({ appointments, doctor, weekStartDate, loading, error }: WeekViewProps) {
  const timeSlots = useMemo(() => generateTimeSlots(weekStartDate), [weekStartDate]);
  const days = useMemo(() => Array.from({ length: 7 }).map((_, i) => addDays(weekStartDate, i)), [weekStartDate]);

  // Helper component for empty states
  const EmptyState = ({ message, icon: Icon = User, title }: EmptyStateProps) => (
    <div className="flex flex-col items-center justify-center p-12 text-gray-400">
      {Icon && <Icon size={32} />}
      {title && <h4 className="mt-4 text-lg font-semibold">{title}</h4>}
      <p className="mt-4 text-sm text-center">{message}</p>
    </div>
  );

  const getAppointmentsForDay = useCallback((date: Date): PopulatedAppointment[] => {
    return appointments
      .map(apt => appointmentService.getPopulatedAppointment(apt))
      // Use a proper type guard to filter out nulls and ensure type safety
      .filter((apt): apt is PopulatedAppointment =>
        apt !== null && isSameDay(parseISO(apt.startTime), date)
      )
      .sort((a, b) => parseISO(a.startTime).getTime() - parseISO(b.startTime).getTime());
  }, [appointments]);

  if (loading || error) return null;

  if (!doctor) {
    return (
      <EmptyState
        icon={User}
        title="No Doctor Selected"
        message="Please select a doctor to view their weekly schedule."
      />
    );
  }

  const weekEnd = addDays(weekStartDate, 6);
  const weekRange = `${format(weekStartDate, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`;
  const PIXELS_PER_SLOT = 60;

  return (
    <div className="week-view pt-4">
      <div className="mb-4">
        <h3 className="text-xl font-bold text-gray-900">
          Dr. {doctor.name} - {doctor.specialty}
        </h3>
        <p className="text-sm text-gray-600">{weekRange}</p>
      </div>

      <div className="border border-gray-200 rounded-xl overflow-x-auto shadow-xl">
        <table className="min-w-full divide-y divide-gray-200 table-fixed sm:min-w-[1000px] lg:min-w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="w-20 p-3 text-xs font-semibold text-gray-600 uppercase tracking-wider sticky left-0 bg-gray-50 z-30">
                Time
              </th>
              {days.map((day, index) => (
                <th
                  key={index}
                  className={`p-3 text-xs font-semibold text-gray-600 uppercase tracking-wider border-l border-gray-200 ${isSameDay(day, new Date()) ? 'bg-blue-100/50' : ''}`}
                >
                  <div className="font-semibold text-sm">{format(day, 'EEE')}</div>
                  <div className={`text-gray-500 text-xs ${isSameDay(day, new Date()) ? 'text-blue-600 font-bold' : ''}`}>{format(day, 'MMM d')}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {timeSlots.map((slot, slotIndex) => (
              <tr key={slotIndex} style={{ height: `${PIXELS_PER_SLOT}px` }} className="relative">
                <td className="w-20 p-1 text-xs text-gray-500 sticky left-0 bg-white border-r border-gray-200 z-10 align-top">
                  {slot.label}
                </td>
                {days.map((day, dayIndex) => {
                  const dayAppointments = getAppointmentsForDay(day);
                  const slotAppointments = dayAppointments.filter(apt => {
                    const aptStart = parseISO(apt.startTime);
                    return differenceInMinutes(aptStart, slot.start) === 0;
                  });

                  return (
                    <td
                      key={dayIndex}
                      className={`p-1 border-l border-gray-100 align-top relative ${isSameDay(day, new Date()) ? 'bg-blue-50/50' : 'hover:bg-gray-50'}`}
                    >
                      {slotAppointments.map(apt => {
                        // The `apt` is already a non-null PopulatedAppointment here
                        const duration = differenceInMinutes(parseISO(apt.endTime), parseISO(apt.startTime));
                        const aptHeight = (duration / DEFAULT_CALENDAR_CONFIG.slotDuration) * PIXELS_PER_SLOT - 4;

                        return (
                          <div
                            key={apt.id}
                            className="absolute w-[calc(100%-0.5rem)]"
                            style={{
                              top: '2px',
                              left: '4px',
                              height: `${aptHeight}px`,
                            }}
                          >
                            <AppointmentCard
                              appointment={apt}
                              patient={apt.patient}
                              compact
                            />
                          </div>
                        );
                      })}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {appointments.length === 0 && (
        <EmptyState
          title="No Appointments"
          message="No appointments scheduled for this week."
        />
      )}
    </div>
  );
}