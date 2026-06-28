import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase, type DoctorDetails } from '@/lib/supabase';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { Stethoscope, Save, Loader2, Building, Award, FileText, CheckCircle, Clock, User } from 'lucide-react';

export function DoctorProfile() {
  const { user } = useAuth();
  const [details, setDetails] = useState<DoctorDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    hospital_name: '',
    specialization: '',
    medical_reg_number: '',
  });

  useEffect(() => {
    if (!user) return;
    async function load() {
      const { data } = await supabase.from('doctor_details').select('*').eq('id', user.id).single();
      setDetails(data as DoctorDetails | null);
      setForm({
        hospital_name: data?.hospital_name || '',
        specialization: data?.specialization || '',
        medical_reg_number: data?.medical_reg_number || '',
      });
      setLoading(false);
    }
    load();
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase.from('doctor_details').update({
      hospital_name: form.hospital_name,
      specialization: form.specialization,
      medical_reg_number: form.medical_reg_number,
    }).eq('id', user!.id);
    if (error) {
      toast.error('Failed to save: ' + error.message);
    } else {
      toast.success('Profile updated successfully');
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl gradient-avatar-alt flex items-center justify-center shadow-lg">
          <Stethoscope className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">Doctor Profile</h1>
          <p className="text-xs text-[#94A3B8]">Manage your professional information</p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
      >
        {/* Header */}
        <div className="flex items-center gap-6 mb-8">
          <div className="w-20 h-20 rounded-2xl gradient-avatar-alt flex items-center justify-center text-white font-bold text-2xl shadow-lg glow-accent">
            {user?.full_name?.charAt(0)?.toUpperCase() || 'D'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Dr. {user?.full_name || 'Doctor'}</h2>
            <p className="text-sm text-[#94A3B8]">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
                details?.verification_status === 'verified'
                  ? 'chip-green'
                  : 'chip-yellow'
              }`}>
                {details?.verification_status === 'verified' ? (
                  <><CheckCircle className="w-3 h-3" /> Verified</>
                ) : (
                  <><Clock className="w-3 h-3" /> Pending</>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-2 flex items-center gap-2">
              <Building className="w-4 h-4 text-[#64748B]" /> Hospital / Clinic
            </label>
            <input
              value={form.hospital_name}
              onChange={e => setForm({ ...form, hospital_name: e.target.value })}
              className="glass-input w-full px-4 py-3 text-sm"
              placeholder="City General Hospital"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-2 flex items-center gap-2">
              <Award className="w-4 h-4 text-[#64748B]" /> Specialization
            </label>
            <input
              value={form.specialization}
              onChange={e => setForm({ ...form, specialization: e.target.value })}
              className="glass-input w-full px-4 py-3 text-sm"
              placeholder="Cardiology, Neurology, etc."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#64748B]" /> Medical Reg. Number
            </label>
            <input
              value={form.medical_reg_number}
              onChange={e => setForm({ ...form, medical_reg_number: e.target.value })}
              className="glass-input w-full px-4 py-3 text-sm"
              placeholder="MCI-12345"
            />
          </div>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-3 rounded-xl btn-primary text-sm flex items-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        </div>
      </motion.div>
    </div>
  );
}
