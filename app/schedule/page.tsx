 'use client';

import { useState, useEffect, useMemo } from 'react';
import { ScheduleView } from '../../components/ScheduleView'; // Corrected import path
import { appointmentService } from '../../services/appointmentService'; // Corrected import path
import type { CalendarView, AppointmentType } from '@/types';

/**
 * Constants imported from types/index.ts (redefined here for standalone component logic)
 */
const APPOINTMENT_TYPE_CONFIG = {
  'checkup': {
    type: 'checkup',
    label: 'General Checkup',
    color: 'bg-blue-600',
  },
  'consultation': {
    type: 'consultation',
    label: 'Consultation',
    color: 'bg-green-600',
  },
  'follow-up': {
    type: 'follow-up',
    label: 'Follow-up',
    color: 'bg-orange-600',
  },
  'procedure': {
    type: 'procedure',
    label: 'Procedure',
    color: 'bg-purple-600',
  },
};

export default function SchedulePage() {
  const allDoctors = useMemo(() => appointmentService.getAllDoctors(), []);
  
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(allDoctors[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [view, setView] = useState<CalendarView>('day');

  // Set default doctor if none is selected initially (for robust initial state)
  useEffect(() => {
      if (!selectedDoctorId && allDoctors.length > 0) {
          setSelectedDoctorId(allDoctors[0].id);
      }
  }, [selectedDoctorId, allDoctors]);

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6 sm:mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-1">
            Hospital Appointment Schedule
          </h1>
          <p className="text-gray-600">
            View and manage doctor appointments
          </p>
        </header>

        <ScheduleView
          selectedDoctorId={selectedDoctorId}
          selectedDate={selectedDate}
          view={view}
          onDoctorChange={setSelectedDoctorId}
          onDateChange={setSelectedDate}
          onViewChange={setView}
        />

        {/* Legend for Appointment Types (UI Polish) */}
        <div className="mt-8 p-4 bg-white rounded-xl shadow border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 mb-2">Appointment Type Legend:</h4>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
            {Object.values(APPOINTMENT_TYPE_CONFIG).map((config) => (
              <div key={config.type} className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-2 shadow-sm ${config.color}`} />
                <span className="text-gray-600 font-medium">{config.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
