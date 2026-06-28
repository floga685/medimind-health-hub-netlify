import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

export type Profile = {
  id: string;
  role: 'patient' | 'doctor';
  full_name: string | null;
  email: string;
  avatar_url: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
};

export type PatientDetails = {
  id: string;
  date_of_birth: string | null;
  gender: string | null;
  blood_group: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  allergies: string | null;
  medical_conditions: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  caregiver_name: string | null;
  caregiver_phone: string | null;
};

export type MedicalRecord = {
  id: string;
  patient_id: string;
  title: string;
  category: string;
  hospital_clinic: string | null;
  doctor_name: string | null;
  record_date: string;
  notes: string | null;
  file_url: string | null;
  file_name: string | null;
  file_type: string | null;
  created_at: string;
};

export type Medicine = {
  id: string;
  patient_id: string;
  name: string;
  dosage: string;
  frequency: string;
  time_of_day: string[];
  start_date: string;
  end_date: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
};

export type MedicineLog = {
  id: string;
  medicine_id: string;
  patient_id: string;
  scheduled_date: string;
  scheduled_time: string;
  status: 'taken' | 'missed' | 'skipped';
  taken_at: string | null;
  created_at: string;
};

export type DoctorDetails = {
  id: string;
  hospital_name: string;
  specialization: string;
  medical_reg_number: string;
  id_proof_url: string | null;
  verification_status: 'pending' | 'verified' | 'rejected';
};

export type DoctorScan = {
  id: string;
  doctor_id: string;
  patient_id: string;
  scanned_at: string;
};

export type ChatMessage = {
  id: string;
  patient_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
};
