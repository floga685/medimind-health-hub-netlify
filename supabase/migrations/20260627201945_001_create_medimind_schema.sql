/*
# MediMind Health Hub — Initial Schema

1. Overview
Creates the full database schema for a role-based healthcare platform with patients and doctors.

2. New Tables
- `profiles`: Extends auth.users with role and common profile data.
- `patient_details`: Detailed health data for patients (blood group, allergies, etc.).
- `medical_records`: Patient-uploaded medical records with file storage references.
- `medicines`: Medicine schedule for patients.
- `medicine_logs`: Tracks medicine adherence (taken/missed).
- `doctor_details`: Doctor registration and verification status.
- `doctor_scans`: Audit log when doctors scan a patient's MediPass QR.
- `chat_history`: SanjeevOne AI chat sessions per patient.

3. Security
- RLS enabled on every table.
- Patients can only access their own data.
- Doctors can scan and view patient data via doctor_scans, but cannot modify it.
- No medical data stored in QR — only patient ID.
*/

-- Profiles: extends auth.users
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('patient', 'doctor')),
  full_name text,
  email text NOT NULL,
  avatar_url text,
  phone text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Patient details
CREATE TABLE IF NOT EXISTS patient_details (
  id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  date_of_birth date,
  gender text CHECK (gender IN ('male', 'female', 'other', 'prefer_not_say')),
  blood_group text CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown')),
  height_cm numeric,
  weight_kg numeric,
  allergies text,
  medical_conditions text,
  emergency_contact_name text,
  emergency_contact_phone text,
  caregiver_name text,
  caregiver_phone text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Medical records
CREATE TABLE IF NOT EXISTS medical_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('report', 'prescription', 'lab_result', 'xray', 'mri_ct', 'vaccination', 'other')),
  hospital_clinic text,
  doctor_name text,
  record_date date NOT NULL,
  notes text,
  file_url text,
  file_name text,
  file_type text,
  created_at timestamptz DEFAULT now()
);

-- Medicines
CREATE TABLE IF NOT EXISTS medicines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  dosage text NOT NULL,
  frequency text NOT NULL CHECK (frequency IN ('once_daily', 'twice_daily', 'thrice_daily', 'four_times_daily', 'as_needed', 'weekly', 'other')),
  time_of_day text[] DEFAULT '{}',
  start_date date NOT NULL,
  end_date date,
  notes text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Medicine logs (adherence tracking)
CREATE TABLE IF NOT EXISTS medicine_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  medicine_id uuid NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  scheduled_date date NOT NULL,
  scheduled_time text NOT NULL,
  status text NOT NULL CHECK (status IN ('taken', 'missed', 'skipped')),
  taken_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Doctor details
CREATE TABLE IF NOT EXISTS doctor_details (
  id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  hospital_name text NOT NULL,
  specialization text NOT NULL,
  medical_reg_number text NOT NULL,
  id_proof_url text,
  verification_status text NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Doctor scan audit log
CREATE TABLE IF NOT EXISTS doctor_scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  scanned_at timestamptz DEFAULT now()
);

-- Chat history (SanjeevOne)
CREATE TABLE IF NOT EXISTS chat_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicine_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;

-- Profiles policies
DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- Patient details policies
DROP POLICY IF EXISTS "select_own_patient_details" ON patient_details;
CREATE POLICY "select_own_patient_details" ON patient_details FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_patient_details" ON patient_details;
CREATE POLICY "insert_own_patient_details" ON patient_details FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_patient_details" ON patient_details;
CREATE POLICY "update_own_patient_details" ON patient_details FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_patient_details" ON patient_details;
CREATE POLICY "delete_own_patient_details" ON patient_details FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- Medical records policies (patient owns; doctor can view via scan)
DROP POLICY IF EXISTS "select_own_records" ON medical_records;
CREATE POLICY "select_own_records" ON medical_records FOR SELECT
  TO authenticated USING (
    auth.uid() = patient_id OR
    EXISTS (
      SELECT 1 FROM doctor_scans ds
      WHERE ds.doctor_id = auth.uid() AND ds.patient_id = medical_records.patient_id
    )
  );

DROP POLICY IF EXISTS "insert_own_records" ON medical_records;
CREATE POLICY "insert_own_records" ON medical_records FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = patient_id);

DROP POLICY IF EXISTS "update_own_records" ON medical_records;
CREATE POLICY "update_own_records" ON medical_records FOR UPDATE
  TO authenticated USING (auth.uid() = patient_id) WITH CHECK (auth.uid() = patient_id);

DROP POLICY IF EXISTS "delete_own_records" ON medical_records;
CREATE POLICY "delete_own_records" ON medical_records FOR DELETE
  TO authenticated USING (auth.uid() = patient_id);

-- Medicines policies
DROP POLICY IF EXISTS "select_own_medicines" ON medicines;
CREATE POLICY "select_own_medicines" ON medicines FOR SELECT
  TO authenticated USING (auth.uid() = patient_id);

DROP POLICY IF EXISTS "insert_own_medicines" ON medicines;
CREATE POLICY "insert_own_medicines" ON medicines FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = patient_id);

DROP POLICY IF EXISTS "update_own_medicines" ON medicines;
CREATE POLICY "update_own_medicines" ON medicines FOR UPDATE
  TO authenticated USING (auth.uid() = patient_id) WITH CHECK (auth.uid() = patient_id);

DROP POLICY IF EXISTS "delete_own_medicines" ON medicines;
CREATE POLICY "delete_own_medicines" ON medicines FOR DELETE
  TO authenticated USING (auth.uid() = patient_id);

-- Medicine logs policies
DROP POLICY IF EXISTS "select_own_medicine_logs" ON medicine_logs;
CREATE POLICY "select_own_medicine_logs" ON medicine_logs FOR SELECT
  TO authenticated USING (auth.uid() = patient_id);

DROP POLICY IF EXISTS "insert_own_medicine_logs" ON medicine_logs;
CREATE POLICY "insert_own_medicine_logs" ON medicine_logs FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = patient_id);

DROP POLICY IF EXISTS "update_own_medicine_logs" ON medicine_logs;
CREATE POLICY "update_own_medicine_logs" ON medicine_logs FOR UPDATE
  TO authenticated USING (auth.uid() = patient_id) WITH CHECK (auth.uid() = patient_id);

DROP POLICY IF EXISTS "delete_own_medicine_logs" ON medicine_logs;
CREATE POLICY "delete_own_medicine_logs" ON medicine_logs FOR DELETE
  TO authenticated USING (auth.uid() = patient_id);

-- Doctor details policies
DROP POLICY IF EXISTS "select_own_doctor_details" ON doctor_details;
CREATE POLICY "select_own_doctor_details" ON doctor_details FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_doctor_details" ON doctor_details;
CREATE POLICY "insert_own_doctor_details" ON doctor_details FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_doctor_details" ON doctor_details;
CREATE POLICY "update_own_doctor_details" ON doctor_details FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_doctor_details" ON doctor_details;
CREATE POLICY "delete_own_doctor_details" ON doctor_details FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- Doctor scans policies (doctors can insert their scans, patients can see who scanned them)
DROP POLICY IF EXISTS "select_own_scans" ON doctor_scans;
CREATE POLICY "select_own_scans" ON doctor_scans FOR SELECT
  TO authenticated USING (auth.uid() = doctor_id OR auth.uid() = patient_id);

DROP POLICY IF EXISTS "insert_doctor_scans" ON doctor_scans;
CREATE POLICY "insert_doctor_scans" ON doctor_scans FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = doctor_id);

-- Chat history policies
DROP POLICY IF EXISTS "select_own_chat" ON chat_history;
CREATE POLICY "select_own_chat" ON chat_history FOR SELECT
  TO authenticated USING (auth.uid() = patient_id);

DROP POLICY IF EXISTS "insert_own_chat" ON chat_history;
CREATE POLICY "insert_own_chat" ON chat_history FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = patient_id);

DROP POLICY IF EXISTS "update_own_chat" ON chat_history;
CREATE POLICY "update_own_chat" ON chat_history FOR UPDATE
  TO authenticated USING (auth.uid() = patient_id) WITH CHECK (auth.uid() = patient_id);

DROP POLICY IF EXISTS "delete_own_chat" ON chat_history;
CREATE POLICY "delete_own_chat" ON chat_history FOR DELETE
  TO authenticated USING (auth.uid() = patient_id);
