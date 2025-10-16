'use client';

import React from 'react';
import type { Doctor } from '@/types';

interface DoctorSelectorProps {
  selectedDoctorId: string;
  onDoctorChange: (doctorId: string) => void;
  doctors: Doctor[];
}

/**
 * DoctorSelector Component
 * A dropdown to select a doctor from the list of available doctors.
 */
export function DoctorSelector({
  selectedDoctorId,
  onDoctorChange,
  doctors,
}: DoctorSelectorProps) {
  return (
    <div className="w-full sm:w-64">
      <select
        value={selectedDoctorId}
        onChange={(e) => onDoctorChange(e.target.value)}
        className="block w-full px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white pr-8 transition-shadow duration-300 shadow-sm hover:shadow-md"
      >
        <option value="">Select a doctor...</option>
        {doctors.map((doctor) => (
          <option key={doctor.id} value={doctor.id}>
            Dr. {doctor.name} - {doctor.specialty}
          </option>
        ))}
      </select>
    </div>
  );
}
