'use client';

import React, { useMemo } from 'react';
import { addDays, startOfWeek, format } from 'date-fns';
import { Calendar, List, Grid, ArrowLeft, ArrowRight } from 'lucide-react';
import type { CalendarView, Doctor, Appointment } from '@/types';
import { useAppointments } from '../hooks/useAppointments';
import { DoctorSelector } from './DoctorSelector';
import { DayView } from './DayView';
import { WeekView } from './WeekView';

interface ScheduleViewProps {
  selectedDoctorId: string;
  selectedDate: Date;
  view: CalendarView;
  onDoctorChange: (doctorId: string) => void;
  onDateChange: (date: Date) => void;
  onViewChange: (view: CalendarView) => void;
}

/**
 * Gets the start of the week (Monday).
 */
const getWeekStart = (date: Date) => startOfWeek(date, { weekStartsOn: 1 }); // 1 = Monday

interface DateNavigatorProps {
  date: Date;
  view: CalendarView;
  onDateChange: (date: Date) => void;
}

/**
 * Component for Date Navigation
 */
function DateNavigator({ date, view, onDateChange }: DateNavigatorProps) {
  const isWeekView = view === 'week';

  const handleDayChange = (offset: number) => {
    onDateChange(addDays(date, offset));
  };

  const handleWeekChange = (offset: number) => {
    onDateChange(addDays(date, offset * 7));
  };

  const displayDate = isWeekView
    ? format(getWeekStart(date), 'MMM d') + ' - ' + format(addDays(getWeekStart(date), 6), 'MMM d, yyyy')
    : format(date, 'EEEE, MMM d, yyyy');

  const handler = isWeekView ? handleWeekChange : handleDayChange;

  return (
    <div className="flex items-center space-x-2">
      <button
        onClick={() => handler(-1)}
        className="p-2 rounded-full hover:bg-gray-200 transition-colors"
        aria-label={`Previous ${isWeekView ? 'week' : 'day'}`}
      >
        <ArrowLeft size={16} />
      </button>

      <span className="text-sm font-semibold whitespace-nowrap min-w-[10rem] text-center">
        {displayDate}
      </span>

      <button
        onClick={() => handler(1)}
        className="p-2 rounded-full hover:bg-gray-200 transition-colors"
        aria-label={`Next ${isWeekView ? 'week' : 'day'}`}
      >
        <ArrowRight size={16} />
      </button>

      <button
        onClick={() => onDateChange(new Date())}
        className="ml-2 px-3 py-1 text-xs font-medium text-blue-600 border border-blue-600 rounded-full hover:bg-blue-50 transition-colors hidden sm:block"
      >
        Today
      </button>
    </div>
  );
}

interface EmptyStateProps {
    loading?: boolean;
    error?: Error | null;
    icon?: React.ElementType;
    title?: string;
    message?: string;
}

/**
 * Generic Empty/Loading/Error State Component
 */
function EmptyState({ loading, error, icon: Icon, title, message }: EmptyStateProps) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-gray-500">
        <svg className="animate-spin h-8 w-8 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="mt-4 font-medium text-sm">Loading Schedule...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-red-500">
        <Calendar size={24} />
        <p className="mt-4 font-medium text-sm">Error: {error.message}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-center p-12 text-gray-400">
      {Icon && <Icon size={32} />}
      {title && <h4 className="mt-4 text-lg font-semibold">{title}</h4>}
      <p className="mt-1 text-sm text-center">{message}</p>
    </div>
  );
}

/**
 * ScheduleView Component
 * This is the main container component for the schedule interface.
 */
export function ScheduleView({
  selectedDoctorId,
  selectedDate,
  view,
  onDoctorChange,
  onDateChange,
  onViewChange,
}: ScheduleViewProps) {
  const weekStart = useMemo(() => getWeekStart(selectedDate), [selectedDate]);

  // Use the custom headless hook
  const { appointments, doctor, loading, error, doctors } = useAppointments({
    doctorId: selectedDoctorId,
    date: selectedDate,
    startDate: view === 'week' ? weekStart : undefined,
    endDate: view === 'week' ? addDays(weekStart, 6) : undefined,
  });

  return (
    <div className="bg-white rounded-2xl shadow-2xl border border-gray-100">
      {/* Header with controls */}
      <div className="border-b border-gray-200 p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          {/* Left: Doctor Selector */}
          <div className="w-full lg:w-auto flex flex-col sm:flex-row sm:items-center gap-4">
            <DoctorSelector
              selectedDoctorId={selectedDoctorId}
              onDoctorChange={onDoctorChange}
              doctors={doctors}
            />
          </div>

          {/* Right: Date Navigation & View Toggle */}
          <div className="w-full lg:w-auto flex flex-col sm:flex-row sm:items-center justify-end gap-4">
            <DateNavigator
              date={selectedDate}
              view={view}
              onDateChange={onDateChange}
            />

            {/* View Toggle Buttons (Day/Week) */}
            <div className="flex gap-2 rounded-lg bg-gray-100 p-1">
              <button
                className={`px-3 py-1 text-sm font-medium rounded-lg transition-all flex items-center ${view === 'day' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-700 hover:bg-gray-200'}`}
                onClick={() => onViewChange('day')}
                aria-label="Switch to Day View"
              >
                <List size={16} className="mr-1" />
                Day
              </button>
              <button
                className={`px-3 py-1 text-sm font-medium rounded-lg transition-all flex items-center ${view === 'week' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-700 hover:bg-gray-200'}`}
                onClick={() => onViewChange('week')}
                aria-label="Switch to Week View"
              >
                <Grid size={16} className="mr-1" />
                Week
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar View */}
      <div className="p-4 sm:p-6 lg:p-8 min-h-[500px]">
        {!selectedDoctorId ? (
          <EmptyState icon={Calendar} title="Select a Doctor" message="Please choose a doctor from the dropdown above to view their schedule." />
        ) : loading || error ? (
          <EmptyState loading={loading} error={error} />
        ) : view === 'day' ? (
          <DayView
            appointments={appointments}
            doctor={doctor}
            date={selectedDate}
            loading={loading}
            error={error}
          />
        ) : (
          <WeekView
            appointments={appointments}
            doctor={doctor}
            weekStartDate={weekStart}
            loading={loading}
            error={error}
          />
        )}
      </div>
    </div>
  );
}