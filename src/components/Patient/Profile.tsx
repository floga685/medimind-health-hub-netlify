import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase, type PatientDetails } from '@/lib/supabase';
import { toast } from 'sonner';
import { Loader2, Save, User, Heart, AlertTriangle } from 'lucide-react';

export function PatientProfile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [details, setDetails] = useState<Partial<PatientDetails>>({});

  useEffect(() => {
    if (!user) return;
    loadDetails();
  }, [user]);

  async function loadDetails() {
    const { data } = await supabase
      .from('patient_details')
      .select('*')
      .eq('id', user!.id)
      .single();
    if (data) {
      setDetails(data);
    } else {
      setDetails({
        id: user!.id,
        full_name: user!.full_name || '',
      });
    }
    setLoading(false);
  }

  async function handleSave() {
    setSaving(true);
    const { error } = await supabase
      .from('patient_details')
      .upsert({
        id: user!.id,
        full_name: details.full_name || '',
        date_of_birth: details.date_of_birth || null,
        gender: details.gender || null,
        blood_group: details.blood_group || null,
        height_cm: details.height_cm || null,
        weight_kg: details.weight_kg || null,
        allergies: details.allergies || null,
        medical_conditions: details.medical_conditions || null,
        emergency_contact: details.emergency_contact || null,
      });
    setSaving(false);
    if (error) {
      toast.error('Failed to save profile');
    } else {
      toast.success('Profile saved');
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-[3px] border-[#6366F1] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl gradient-avatar flex items-center justify-center shadow-lg">
          <User className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">Profile</h1>
          <p className="text-xs text-[#94A3B8]">Manage your personal and health information</p>
        </div>
      </div>

      {/* Basic Info */}
      <div className="glass-card p-6">
        <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <User className="w-4 h-4 text-[#818CF8]" /> Basic Information
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#94A3B8] mb-2">Full Name</label>
            <input
              value={details.full_name || ''}
              onChange={(e) => setDetails(prev => ({ ...prev, full_name: e.target.value }))}
              className="glass-input w-full px-4 py-3 text-sm"
              placeholder="Your full name"
            />
          </div>
          <div>
            <label className="block text-xs text-[#94A3B8] mb-2">Date of Birth</label>
            <input
              type="date"
              value={details.date_of_birth || ''}
              onChange={(e) => setDetails(prev => ({ ...prev, date_of_birth: e.target.value }))}
              className="glass-input w-full px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#94A3B8] mb-2">Gender</label>
            <select
              value={details.gender || ''}
              onChange={(e) => setDetails(prev => ({ ...prev, gender: e.target.value }))}
              className="glass-input w-full px-4 py-3 text-sm"
            >
              <option value="" className="bg-[#1E293B] text-[#94A3B8]">Select</option>
              <option value="male" className="bg-[#1E293B]">Male</option>
              <option value="female" className="bg-[#1E293B]">Female</option>
              <option value="other" className="bg-[#1E293B]">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#94A3B8] mb-2">Blood Group</label>
            <input
              value={details.blood_group || ''}
              onChange={(e) => setDetails(prev => ({ ...prev, blood_group: e.target.value }))}
              className="glass-input w-full px-4 py-3 text-sm"
              placeholder="A+, O-, etc."
            />
          </div>
        </div>
      </div>

      {/* Body Stats */}
      <div className="glass-card p-6">
        <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Heart className="w-4 h-4 text-[#F472B6]" /> Body Stats
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#94A3B8] mb-2">Height (cm)</label>
            <input
              type="number"
              value={details.height_cm || ''}
              onChange={(e) => setDetails(prev => ({ ...prev, height_cm: e.target.value ? Number(e.target.value) : null }))}
              className="glass-input w-full px-4 py-3 text-sm"
              placeholder="175"
            />
          </div>
          <div>
            <label className="block text-xs text-[#94A3B8] mb-2">Weight (kg)</label>
            <input
              type="number"
              value={details.weight_kg || ''}
              onChange={(e) => setDetails(prev => ({ ...prev, weight_kg: e.target.value ? Number(e.target.value) : null }))}
              className="glass-input w-full px-4 py-3 text-sm"
              placeholder="70"
            />
          </div>
        </div>
        {details.height_cm && details.weight_kg && (
          <div className="mt-4 p-4 rounded-xl bg-[#1E293B]/60 border border-[#1E293B]">
            <p className="text-xs text-[#94A3B8]">BMI</p>
            <p className="text-lg font-bold text-white">
              {((details.weight_kg / (details.height_cm / 100) ** 2)).toFixed(1)}
            </p>
            <p className="text-xs text-[#64748B] mt-1">
              {(() => {
                const bmi = (details.weight_kg! / (details.height_cm! / 100) ** 2);
                if (bmi < 18.5) return 'Underweight';
                if (bmi < 25) return 'Normal';
                if (bmi < 30) return 'Overweight';
                return 'Obese';
              })()}
            </p>
          </div>
        )}
      </div>

      {/* Health Info */}
      <div className="glass-card p-6">
        <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#F59E0B]" /> Health Information
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-[#94A3B8] mb-2">Allergies</label>
            <textarea
              value={details.allergies || ''}
              onChange={(e) => setDetails(prev => ({ ...prev, allergies: e.target.value }))}
              className="glass-input w-full px-4 py-3 text-sm min-h-[80px] resize-none"
              placeholder="e.g., Penicillin, Peanuts, etc."
            />
          </div>
          <div>
            <label className="block text-xs text-[#94A3B8] mb-2">Medical Conditions</label>
            <textarea
              value={details.medical_conditions || ''}
              onChange={(e) => setDetails(prev => ({ ...prev, medical_conditions: e.target.value }))}
              className="glass-input w-full px-4 py-3 text-sm min-h-[80px] resize-none"
              placeholder="e.g., Hypertension, Diabetes, etc."
            />
          </div>
          <div>
            <label className="block text-xs text-[#94A3B8] mb-2">Emergency Contact</label>
            <input
              value={details.emergency_contact || ''}
              onChange={(e) => setDetails(prev => ({ ...prev, emergency_contact: e.target.value }))}
              className="glass-input w-full px-4 py-3 text-sm"
              placeholder="Name - Phone number"
            />
          </div>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full py-3.5 rounded-xl btn-primary text-sm flex items-center justify-center gap-2"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Save Profile
      </button>
    </div>
  );
}
