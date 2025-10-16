import React from 'react';
import { differenceInMinutes, parseISO, format } from 'date-fns';
import { Clock } from 'lucide-react';
// Assuming types and config are imported or defined here for standalone use, 
// but since the project structure uses '@/types', we rely on that for the app environment.

const APPOINTMENT_TYPE_CONFIG = {
  'checkup': {
    type: 'checkup',
    label: 'General Checkup',
    color: 'bg-blue-600 border-blue-700',
    defaultDuration: 30,
  },
  'consultation': {
    type: 'consultation',
    label: 'Consultation',
    color: 'bg-green-600 border-green-700',
    defaultDuration: 60,
  },
  'follow-up': {
    type: 'follow-up',
    label: 'Follow-up',
    color: 'bg-orange-600 border-orange-700',
    defaultDuration: 30,
  },
  'procedure': {
    type: 'procedure',
    label: 'Procedure',
    color: 'bg-purple-600 border-purple-700',
    defaultDuration: 90,
  },
};

interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  type: keyof typeof APPOINTMENT_TYPE_CONFIG;
  startTime: string;
  endTime: string;
}

interface Patient {
  id: string;
  name: string;
}

interface AppointmentCardProps {
    appointment: Appointment;
    patient: Patient;
    compact?: boolean;
}

/**
 * AppointmentCard Component
 * Displays a single appointment with appropriate styling and color-coding.
 */
export function AppointmentCard({ appointment, patient, compact = false }: AppointmentCardProps) {
  const config = APPOINTMENT_TYPE_CONFIG[appointment.type];
  const duration = differenceInMinutes(parseISO(appointment.endTime), parseISO(appointment.startTime));
  const startTime = format(parseISO(appointment.startTime), 'h:mm a');

  return (
    <div
      className={`p-1 rounded-lg shadow-md text-white overflow-hidden border-l-4 transition-all duration-150 cursor-pointer 
        ${config.color} 
        ${compact ? 'text-[0.7rem] leading-tight opacity-95 h-full' : 'text-sm h-full'}
      `}
      title={`${patient.name} (${config.label}) - ${startTime} for ${duration} min`}
    >
      <div className="font-semibold truncate">{patient.name}</div>
      <div className={`${compact ? 'text-[0.6rem]' : 'text-xs'} opacity-90 truncate`}>
        {config.label}
      </div>
      {!compact && (
        <div className="text-xs opacity-70 mt-1 flex items-center">
          <Clock size={10} className="mr-1" />
          {startTime} ({duration} min)
        </div>
      )}
    </div>
  );
}
