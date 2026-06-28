import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { supabase, type PatientDetails, type MedicalRecord, type Medicine, type Profile } from '@/lib/supabase';
import {
  User, FileText, Pill, ArrowLeft, Heart, Calendar, AlertTriangle,
  Phone, Ruler, Weight, Droplet, ChevronRight, Shield, Activity
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export function ViewPatient() {
  const { patientId } = useParams<{ patientId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Profile | null>(null);
  const [details, setDetails] = useState<PatientDetails | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'summary' | 'records' | 'medicines'>('summary');

  useEffect(() => {
    if (!patientId || !user) return;
    async function loadPatient() {
      const { data: scan } = await supabase
        .from('doctor_scans')
        .select('*')
        .eq('doctor_id', user!.id)
        .eq('patient_id', patientId)
        .maybeSingle();

      if (!scan) {
        toast.error('You must scan this patient first to view their records');
        navigate('/doctor/scan');
        return;
      }

      const [profile, patientDetails, recs, meds] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', patientId).single().then(r => r.data),
        supabase.from('patient_details').select('*').eq('id', patientId).single().then(r => r.data),
        supabase.from('medical_records').select('*').eq('patient_id', patientId).order('record_date', { ascending: false }).then(r => r.data || []),
        supabase.from('medicines').select('*').eq('patient_id', patientId).eq('is_active', true).then(r => r.data || []),
      ]);

      setPatient(profile as Profile | null);
      setDetails(patientDetails as PatientDetails | null);
      setRecords(recs as MedicalRecord[]);
      setMedicines(meds as Medicine[]);
      setLoading(false);
    }
    loadPatient();
  }, [patientId, user, navigate]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-96 w-full" />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-[#94A3B8]">
        <AlertTriangle className="w-10 h-10 mb-3 text-[#F59E0B]" />
        <p className="text-sm">Patient not found or access denied</p>
      </div>
    );
  }

  const age = details?.date_of_birth
    ? Math.floor((new Date().getTime() - new Date(details.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : null;

  const bmi = details?.height_cm && details?.weight_kg
    ? (details.weight_kg / ((details.height_cm / 100) ** 2)).toFixed(1)
    : null;

  return (
    <div className="space-y-6 max-w-5xl">
      <button
        onClick={() => navigate('/doctor/dashboard')}
        className="flex items-center gap-2 text-sm text-[#94A3B8] hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      {/* Patient Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl gradient-avatar flex items-center justify-center text-white font-bold text-2xl shadow-lg glow-accent">
            {patient.full_name?.charAt(0)?.toUpperCase() || 'P'}
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-white">{patient.full_name}</h1>
            <div className="flex items-center gap-3 mt-1 flex-wrap">
              <span className="text-xs font-medium px-2.5 py-1 rounded-full chip-blue">
                {age !== null ? `${age} years` : 'Age unknown'}
              </span>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full chip-teal">
                {details?.gender || 'Gender unknown'}
              </span>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full chip-red">
                {details?.blood_group || 'Blood group unknown'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs text-[#64748B]">
            <Shield className="w-3.5 h-3.5" />
            <span>Read-only</span>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-2 rounded-xl p-1 border border-[#1E293B] bg-[#0F172A]/60">
        {(['summary', 'records', 'medicines'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab
                ? 'bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white shadow-sm'
                : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            {tab === 'summary' ? 'Health Summary' : tab === 'records' ? 'Medical Records' : 'Medicines'}
          </button>
        ))}
      </div>

      {/* Summary Tab */}
      {activeTab === 'summary' && (
        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <InfoCard icon={Ruler} label="Height" value={details?.height_cm ? `${details.height_cm} cm` : 'Not set'} />
            <InfoCard icon={Weight} label="Weight" value={details?.weight_kg ? `${details.weight_kg} kg` : 'Not set'} />
            <InfoCard icon={Activity} label="BMI" value={bmi || 'Not calculable'} />
            <InfoCard icon={Droplet} label="Blood Group" value={details?.blood_group || 'Not set'} />
            <InfoCard icon={Heart} label="Allergies" value={details?.allergies || 'None reported'} color="pink" />
            <InfoCard icon={AlertTriangle} label="Conditions" value={details?.medical_conditions || 'None reported'} />
          </div>
          <div className="glass-card p-6">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#818CF8]" /> Emergency Contacts
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#1E293B]/60 border border-[#1E293B]">
                <p className="text-xs text-[#94A3B8] mb-1">Emergency Contact</p>
                <p className="text-sm font-medium text-white">{details?.emergency_contact_name || 'Not set'}</p>
                <p className="text-xs text-[#64748B] mt-0.5">{details?.emergency_contact_phone || 'No phone'}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#1E293B]/60 border border-[#1E293B]">
                <p className="text-xs text-[#94A3B8] mb-1">Caregiver</p>
                <p className="text-sm font-medium text-white">{details?.caregiver_name || 'Not set'}</p>
                <p className="text-xs text-[#64748B] mt-0.5">{details?.caregiver_phone || 'No phone'}</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Records Tab */}
      {activeTab === 'records' && (
        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          {records.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-[#94A3B8] glass-card">
              <FileText className="w-10 h-10 mb-3 text-[#64748B]" />
              <p className="text-sm">No medical records available</p>
            </div>
          ) : (
            records.map(record => (
              <div key={record.id} className="glass-card p-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6366F1]/10 to-[#14B8A6]/10 flex items-center justify-center shrink-0">
                    <FileText className="w-6 h-6 text-[#818CF8]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-white">{record.title}</h4>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <span className="text-xs text-[#94A3B8]">{record.category.replace('_', ' ')}</span>
                      <span className="text-xs text-[#94A3B8]">{format(new Date(record.record_date), 'MMM d, yyyy')}</span>
                      {record.hospital_clinic && (
                        <span className="text-xs text-[#94A3B8]">{record.hospital_clinic}</span>
                      )}
                    </div>
                    {record.doctor_name && (
                      <p className="text-xs text-[#94A3B8] mt-1">Doctor: {record.doctor_name}</p>
                    )}
                    {record.notes && (
                      <p className="text-xs text-[#94A3B8] mt-2">{record.notes}</p>
                    )}
                    {record.file_url && (
                      <a
                        href={record.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 mt-3 px-3 py-2 rounded-xl bg-[#6366F1]/10 text-[#818CF8] text-xs font-medium hover:bg-[#6366F1]/20 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        {record.file_name || 'View File'}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </motion.div>
      )}

      {/* Medicines Tab */}
      {activeTab === 'medicines' && (
        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          {medicines.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-[#94A3B8] glass-card">
              <Pill className="w-10 h-10 mb-3 text-[#64748B]" />
              <p className="text-sm">No active medicines</p>
            </div>
          ) : (
            medicines.map(med => (
              <div key={med.id} className="glass-card p-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#14B8A6]/10 flex items-center justify-center shrink-0">
                    <Pill className="w-6 h-6 text-[#2DD4BF]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-white">{med.name}</h4>
                    <p className="text-xs text-[#94A3B8]">{med.dosage} · {med.frequency.replace('_', ' ')} · {med.time_of_day.join(', ')}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      {format(new Date(med.start_date), 'MMM d')}{med.end_date ? ` - ${format(new Date(med.end_date), 'MMM d')}` : ' (ongoing)'}
                    </p>
                    {med.notes && <p className="text-xs text-[#94A3B8] mt-2">{med.notes}</p>}
                  </div>
                </div>
              </div>
            ))
          )}
        </motion.div>
      )}
    </div>
  );
}

function InfoCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: string; color?: string }) {
  return (
    <div className="glass-card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
        color === 'pink' ? 'bg-[#F472B6]/10' : 'bg-gradient-to-br from-[#6366F1]/10 to-[#14B8A6]/10'
      }`}>
        <Icon className={`w-6 h-6 ${color === 'pink' ? 'text-[#F472B6]' : 'text-[#818CF8]'}`} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-[#94A3B8]">{label}</p>
        <p className="text-sm font-bold text-white truncate">{value}</p>
      </div>
    </div>
  );
}
