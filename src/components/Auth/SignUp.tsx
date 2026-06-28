import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Heart, Eye, EyeOff, ArrowLeft, Loader2, Stethoscope } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { motion } from 'framer-motion';

export function SignUp() {
  const [searchParams] = useSearchParams();
  const role = (searchParams.get('role') as 'patient' | 'doctor') || 'patient';
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [hospitalName, setHospitalName] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [medRegNumber, setMedRegNumber] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error('Please enter your full name');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    const { error } = await signUp(email, password, role, fullName);
    if (error) {
      setLoading(false);
      toast.error(error.message);
      return;
    }

    if (role === 'doctor' && hospitalName && specialization && medRegNumber) {
      const { data: session } = await supabase.auth.getSession();
      if (session.session?.user) {
        await supabase.from('doctor_details').update({
          hospital_name: hospitalName,
          specialization: specialization,
          medical_reg_number: medRegNumber,
        }).eq('id', session.session.user.id);
      }
    }

    setLoading(false);
    toast.success('Account created successfully! Please sign in.');
    navigate(`/signin?role=${role}`);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#6366F1]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#14B8A6]/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-sm text-[#94A3B8] hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass-card p-8"
        >
          <div className="text-center mb-8">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg ${
              role === 'doctor' ? 'gradient-avatar-alt' : 'gradient-avatar'
            }`}>
              {role === 'doctor' ? <Stethoscope className="w-8 h-8 text-white" /> : <Heart className="w-8 h-8 text-white" />}
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">Sign up as {role}</h1>
            <p className="text-sm text-[#94A3B8]">Create your account to get started</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#94A3B8] mb-2">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="glass-input w-full px-4 py-3.5 text-sm"
                placeholder="John Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#94A3B8] mb-2">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="glass-input w-full px-4 py-3.5 text-sm"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#94A3B8] mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="glass-input w-full px-4 py-3.5 text-sm pr-12"
                  placeholder="Min 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {role === 'doctor' && (
              <div className="space-y-5 pt-3 border-t border-[#1E293B]">
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Hospital Name</label>
                  <input
                    type="text"
                    value={hospitalName}
                    onChange={(e) => setHospitalName(e.target.value)}
                    className="glass-input w-full px-4 py-3.5 text-sm"
                    placeholder="City General Hospital"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Specialization</label>
                  <input
                    type="text"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    className="glass-input w-full px-4 py-3.5 text-sm"
                    placeholder="Cardiology"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Medical Reg. Number</label>
                  <input
                    type="text"
                    value={medRegNumber}
                    onChange={(e) => setMedRegNumber(e.target.value)}
                    className="glass-input w-full px-4 py-3.5 text-sm"
                    placeholder="MCI-12345"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl btn-primary text-sm disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Account
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-[#94A3B8]">
            Already have an account?{' '}
            <button
              onClick={() => navigate(`/signin?role=${role}`)}
              className="text-[#818CF8] font-medium hover:text-white transition-colors"
            >
              Sign In
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
