export type UserRole = "ADMIN" | "DOCTOR" | "PATIENT" | "STAFF";

export interface User {
  id: string;
  name: string | null;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface Doctor {
  id: string;
  userId: string;
  specialty: string;
  licenseNumber: string;
  isAvailable: boolean;
  maxDailyPatients: number;
  currentWorkload: number;
  rating: number;
}

export interface Patient {
  id: string;
  userId: string;
  dateOfBirth: Date;
  gender: string;
  bloodGroup?: string | null;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  fileName: string;
  fileUrl: string;
  rawText?: string | null;
  extractedSymptoms?: string[] | null;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  specialtyNeeded?: string | null;
  createdAt: Date;
}

export interface Assignment {
  id: string;
  patientId: string;
  doctorId: string;
  medicalRecordId?: string | null;
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "COMPLETED";
  notes?: string | null;
  assignedAt: Date;
  completedAt?: Date | null;
}
