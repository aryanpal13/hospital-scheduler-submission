'use client';

import React, { useMemo } from 'react';
import { format, isSameDay, isAfter, isEqual, differenceInMinutes, parseISO, startOfDay, setMinutes, setHours, addMinutes } from 'date-fns';
import { User, Clock } from 'lucide-react';
import { AppointmentCard } from './ui/AppointmentCard';
import { appointmentService } from '../services/appointmentService';
import type { Appointment, Doctor, PopulatedAppointment, TimeSlot } from '@/types';

/**
 * Constants imported from types/index.ts
 */
const DEFAULT_CALENDAR_CONFIG = {
  startHour: 8,     // 8 AM
  endHour: 18,      // 6 PM
  slotDuration: 30, // 30 minutes
};

const PIXELS_PER_MINUTE = 2; // Fixed scale: 60px per 30 min slot

interface DayViewProps {
  appointments: Appointment[];
  doctor: Doctor | undefined;
  date: Date;
  loading: boolean;
  error: Error | null;
}

// --- Utility Functions (for DayView specific logic) ---

/**
 * Generates 30-minute TimeSlots from startHour to endHour for a given date.
 */
const generateTimeSlots = (date: Date): TimeSlot[] => {
  const { startHour, endHour, slotDuration } = DEFAULT_CALENDAR_CONFIG;
  const slots: TimeSlot[] = [];
  const currentDate = startOfDay(date);
  let currentTime = setMinutes(setHours(currentDate, startHour), 0);

  // Loop until the start time reaches the end hour (18:00)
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

/**
 * A type that extends PopulatedAppointment with parsed Date objects for layout calculation.
 */
type ScheduledAppointment = PopulatedAppointment & {
    start: Date;
    end: Date;
};

/**
 * Calculates positioning and width for DayView appointments to handle overlaps.
 * Uses a simple column packing algorithm.
 */
const calculateLayout = (populatedAppointments: PopulatedAppointment[]) => {
  if (populatedAppointments.length === 0) return {};

  const scheduled: ScheduledAppointment[] = populatedAppointments.map((apt) => ({
    ...apt,
    start: parseISO(apt.startTime),
    end: parseISO(apt.endTime),
  }));

  scheduled.sort((a, b) => a.start.getTime() - b.start.getTime());

  const columns: ScheduledAppointment[][] = [];
  const aptLayout: { [key: string]: { column: number; top?: string; height?: string; left?: string; width?: string } } = {};

  // 1. Assign columns to appointments
  scheduled.forEach((apt) => {
    let foundColumnIndex = -1;
    for (let i = 0; i < columns.length; i++) {
      const lastAptInColumn = columns[i][columns[i].length - 1];
      // Check if this appointment starts when or after the previous one in the column ends
      if (isAfter(apt.start, lastAptInColumn.end) || isEqual(apt.start, lastAptInColumn.end)) {
        foundColumnIndex = i;
        break;
      }
    }

    if (foundColumnIndex !== -1) {
      columns[foundColumnIndex].push(apt);
      aptLayout[apt.id] = { column: foundColumnIndex };
    } else {
      columns.push([apt]);
      aptLayout[apt.id] = { column: columns.length - 1 };
    }
  });

  // 2. Calculate Final Layout (Top, Height, Width, Left)
  const totalColumns = columns.length;

  scheduled.forEach((apt) => {
    const info = aptLayout[apt.id];
    const duration = differenceInMinutes(apt.end, apt.start);
    const startMinutes = apt.start.getHours() * 60 + apt.start.getMinutes();
    const offsetMinutes = startMinutes - DEFAULT_CALENDAR_CONFIG.startHour * 60;

    // Dimensions relative to the grid start (8:00 AM)
    const top = offsetMinutes * PIXELS_PER_MINUTE;
    const height = duration * PIXELS_PER_MINUTE;

    // Width/Left calculation based on total columns
    const columnWidth = 100 / (totalColumns || 1); // Avoid division by zero
    const left = info.column * columnWidth;
    const width = columnWidth;

    aptLayout[apt.id] = {
      ...info,
      top: `${top}px`,
      height: `${height}px`,
      left: `${left}%`,
      width: `${width}%`,
    };
  });

  return aptLayout;
};

/**
 * DayView Component
 * Renders a daily timeline view with appointments.
 */
export function DayView({ appointments, doctor, date, loading, error }: DayViewProps) {
    const EmptyState = ({ message, icon: Icon = Clock, title }: { message: string, icon?: React.ElementType, title?: string }) => (
        <div className="flex flex-col items-center justify-center p-12 text-gray-400">
          {Icon && <Icon size={32} />}
          {title && <h4 className="mt-4 text-lg font-semibold">{title}</h4>}
          <p className="mt-4 text-sm text-center">{message}</p>
        </div>
    );

    const timeSlots = useMemo(() => generateTimeSlots(date), [date]);

  const populatedAppointments = useMemo((): PopulatedAppointment[] => appointments
    .map(apt => appointmentService.getPopulatedAppointment(apt))
    .filter((apt): apt is PopulatedAppointment => apt !== null),
    [appointments]
  );

  const layout = useMemo(() => calculateLayout(populatedAppointments), [populatedAppointments]);

  const totalDurationMinutes = DEFAULT_CALENDAR_CONFIG.endHour * 60 - DEFAULT_CALENDAR_CONFIG.startHour * 60;
  const timeGridHeight = `${totalDurationMinutes * PIXELS_PER_MINUTE}px`;

  const now = new Date();
  const isViewingToday = isSameDay(date, now);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const startMinutes = DEFAULT_CALENDAR_CONFIG.startHour * 60;
  const timeIndicatorTop = Math.max(0, (currentMinutes - startMinutes) * PIXELS_PER_MINUTE);

  if (loading || error) return null; // Handled by ScheduleView wrapper

  if (!doctor) {
    return (
      <EmptyState
        icon={User}
        title="No Doctor Selected"
        message="Please select a doctor to view their daily schedule."
      />
    );
  }

  return (
    <div className="day-view pt-4">
      <div className="mb-4">
        <h3 className="text-xl font-bold text-gray-900">
          Dr. {doctor.name} - {doctor.specialty}
        </h3>
        <p className="text-sm text-gray-600">
          {format(date, 'EEEE, MMMM d, yyyy')}
        </p>
      </div>

      <div className="flex bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xl">
        {/* Time Column (Fixed Width) */}
        <div className="w-[15%] min-w-[80px] flex flex-col pt-[15px] border-r border-gray-100 bg-gray-50 sticky left-0 z-20">
          {timeSlots.map((slot, index) => (
            <div
              key={index}
              className="text-xs text-gray-500 pr-2 text-right"
              style={{ height: `${DEFAULT_CALENDAR_CONFIG.slotDuration * PIXELS_PER_MINUTE}px` }}
            >
              {slot.label}
            </div>
          ))}
        </div>

        {/* Appointment Area (Relative Width) */}
        <div className="flex-1 relative">
          <div className="relative w-full min-h-[300px]" style={{ height: timeGridHeight }}>
            {/* Background Grid Lines (30-minute intervals) */}
            {timeSlots.map((slot, index) => (
              <div
                key={index}
                className={`absolute w-full border-b ${index % 2 === 0 ? 'border-gray-100' : 'border-gray-200'} `}
                style={{ top: `${index * 60}px`, height: `${DEFAULT_CALENDAR_CONFIG.slotDuration * PIXELS_PER_MINUTE}px` }}
              />
            ))}

            {/* Current Time Indicator (Bonus) */}
            {isViewingToday && timeIndicatorTop > 0 && timeIndicatorTop < totalDurationMinutes * PIXELS_PER_MINUTE && (
              <div
                className="absolute w-full border-t-2 border-red-500 z-30 pointer-events-none transition-all duration-1000 ease-linear"
                style={{ top: `${timeIndicatorTop}px` }}
              >
                <div className="absolute -left-2 top-[-7px] w-3 h-3 bg-red-500 rounded-full" />
                <span className="absolute right-2 top-[-10px] text-[0.6rem] font-bold text-red-500 bg-white px-1 rounded-sm shadow-sm">
                  {format(now, 'h:mm a')}
                </span>
              </div>
            )}

            {/* Render Appointments */}
            {populatedAppointments.map((apt) => {
              const { top, height, left, width } = layout[apt.id] || {};
              return (
                <div
                  key={apt.id}
                  className="absolute p-0.5"
                  style={{ top, height, left, width, zIndex: 35 }}
                >
                  <AppointmentCard
                    appointment={apt}
                    patient={apt.patient}
                    compact={false}
                  />
                </div>
              );
            })}
          </div>
          {populatedAppointments.length === 0 && doctor && <EmptyState message={`No appointments scheduled for Dr. ${doctor.name} on this day.`} />}
        </div>
      </div>
    </div>
  );
}