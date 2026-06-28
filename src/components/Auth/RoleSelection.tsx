import { useNavigate } from 'react-router-dom';
import { Heart, Stethoscope, ArrowRight, Shield, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export function RoleSelection() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#6366F1]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#14B8A6]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#F472B6]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-2xl relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="w-20 h-20 rounded-3xl gradient-avatar flex items-center justify-center mx-auto mb-6 shadow-2xl glow-accent">
            <Heart className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 glow-text">
            MediMind
          </h1>
          <p className="text-[#94A3B8] text-lg">Health Hub</p>
          <div className="flex items-center justify-center gap-4 mt-4 text-xs text-[#64748B]">
            <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> Secure</span>
            <span className="flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> AI-Powered</span>
            <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> HIPAA-Inspired</span>
          </div>
        </motion.div>

        {/* Role Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          <button
            onClick={() => navigate('/signin?role=patient')}
            className="group relative glass-card glass-card-hover p-8 text-left"
          >
            <div className="absolute inset-0 rounded-[20px] bg-gradient-to-br from-[#6366F1]/5 to-[#14B8A6]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative z-10">
              <div className="w-16 h-16 rounded-2xl gradient-avatar flex items-center justify-center mb-6 shadow-lg glow-accent group-hover:scale-105 transition-transform duration-300">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Patient</h2>
              <p className="text-sm text-[#94A3B8] mb-6 leading-relaxed">
                Manage your health records, medicines, and connect with AI health companion.
              </p>
              <div className="flex items-center gap-2 text-[#818CF8] font-medium text-sm group-hover:gap-3 transition-all">
                <span>Continue</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </button>

          <button
            onClick={() => navigate('/signin?role=doctor')}
            className="group relative glass-card glass-card-hover p-8 text-left"
          >
            <div className="absolute inset-0 rounded-[20px] bg-gradient-to-br from-[#14B8A6]/5 to-[#6366F1]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative z-10">
              <div className="w-16 h-16 rounded-2xl gradient-avatar-alt flex items-center justify-center mb-6 shadow-lg glow-accent group-hover:scale-105 transition-transform duration-300">
                <Stethoscope className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Doctor</h2>
              <p className="text-sm text-[#94A3B8] mb-6 leading-relaxed">
                Scan MediPass QR codes, view patient records, and access medical summaries.
              </p>
              <div className="flex items-center gap-2 text-[#2DD4BF] font-medium text-sm group-hover:gap-3 transition-all">
                <span>Continue</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 text-center"
        >
          <p className="text-xs text-[#64748B]">Secure · AI-Powered · Healthcare</p>
        </motion.div>
      </div>
    </div>
  );
}
