import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase, type DoctorDetails, type DoctorScan } from '@/lib/supabase';
import { useNavigate } from 'react-router-dom';
import {
  Stethoscope, Scan, Users, Clock, ChevronRight, Shield,
  Activity, CheckCircle, Heart, TrendingUp
} from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

export function DoctorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctorDetails, setDoctorDetails] = useState<DoctorDetails | null>(null);
  const [scans, setScans] = useState<DoctorScan[]>([]);
  const [recentPatients, setRecentPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function loadData() {
      const [details, scansData] = await Promise.all([
        supabase.from('doctor_details').select('*').eq('id', user!.id).single().then(r => r.data),
        supabase.from('doctor_scans').select('*, profiles:patient_id(full_name, id)').eq('doctor_id', user!.id).order('scanned_at', { ascending: false }).limit(10).then(r => r.data || []),
      ]);
      setDoctorDetails(details as DoctorDetails | null);
      setScans(scansData as any[]);
      const uniquePatients = [];
      const seen = new Set();
      for (const scan of scansData as any[]) {
        if (!seen.has(scan.patient_id)) {
          seen.add(scan.patient_id);
          uniquePatients.push(scan);
        }
      }
      setRecentPatients(uniquePatients.slice(0, 5));
      setLoading(false);
    }
    loadData();
  }, [user]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <div className="w-14 h-14 rounded-2xl gradient-avatar-alt flex items-center justify-center text-white font-bold text-xl shadow-lg glow-accent">
          {user?.full_name?.charAt(0)?.toUpperCase() || 'D'}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome, Dr. {user?.full_name?.split(' ')[0] || 'Doctor'}
          </h1>
          <p className="text-sm text-[#94A3B8]">
            {doctorDetails?.specialization} · {doctorDetails?.hospital_name}
          </p>
        </div>
      </motion.div>

      {/* Verification Badge */}
      <div className="flex items-center gap-2">
        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
          doctorDetails?.verification_status === 'verified'
            ? 'chip-green'
            : 'chip-yellow'
        }`}>
          {doctorDetails?.verification_status === 'verified' ? (
            <><CheckCircle className="w-3.5 h-3.5" /> Verified</>
          ) : (
            <><Clock className="w-3.5 h-3.5" /> Pending Verification</>
          )}
        </span>
      </div>

      {/* Scan Button */}
      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => navigate('/doctor/scan')}
        className="w-full glass-card p-8 flex items-center gap-6 hover:scale-[1.01] transition-all cursor-pointer text-left"
      >
        <div className="w-16 h-16 rounded-2xl gradient-avatar flex items-center justify-center shrink-0 shadow-lg glow-accent">
          <Scan className="w-8 h-8 text-white" />
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-white">Scan MediPass QR</h2>
          <p className="text-sm text-[#94A3B8] mt-1">
            Scan a patient's QR code to securely view their medical records and health summary.
          </p>
        </div>
        <ChevronRight className="w-6 h-6 text-[#64748B]" />
      </motion.button>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Patients Scanned" value={String(recentPatients.length)} icon={Users} color="blue" />
        <StatCard label="Total Scans" value={String(scans.length)} icon={Activity} color="teal" />
        <StatCard label="Security Status" value="HIPAA-Inspired" icon={Shield} color="purple" />
      </div>

      {/* Recent Patients */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-[#818CF8]" />
            Recent Patients
          </h2>
        </div>
        {recentPatients.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-[#94A3B8]">
            <Users className="w-10 h-10 mb-3 text-[#64748B]" />
            <p className="text-sm">No patients scanned yet</p>
            <p className="text-xs text-[#64748B] mt-1">Scan a MediPass QR to see patient records</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentPatients.map((scan) => (
              <div
                key={scan.id}
                onClick={() => navigate(`/doctor/patient/${scan.patient_id}`)}
                className="flex items-center gap-4 p-4 rounded-xl bg-[#1E293B]/60 border border-[#1E293B] hover:border-[#6366F1]/30 cursor-pointer transition-all group"
              >
                <div className="w-12 h-12 rounded-xl gradient-avatar flex items-center justify-center text-white font-bold text-sm shadow-md">
                  {scan.profiles?.full_name?.charAt(0)?.toUpperCase() || 'P'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white">{scan.profiles?.full_name || 'Patient'}</p>
                  <p className="text-xs text-[#94A3B8]">Scanned {format(new Date(scan.scanned_at), 'MMM d, h:mm a')}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] group-hover:text-[#818CF8] transition-colors" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }: { label: string; value: string; icon: any; color: string }) {
  const colors: Record<string, string> = {
    blue: 'from-[#6366F1]/20 to-[#818CF8]/20 text-[#818CF8]',
    teal: 'from-[#14B8A6]/20 to-[#2DD4BF]/20 text-[#2DD4BF]',
    purple: 'from-[#8B5CF6]/20 to-[#A78BFA]/20 text-[#A78BFA]',
  };
  return (
    <div className="glass-card p-6 flex items-center gap-4">
      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${colors[color] || colors.blue} flex items-center justify-center shadow-md`}>
        <Icon className="w-7 h-7" />
      </div>
      <div>
        <p className="text-sm font-medium text-[#94A3B8]">{label}</p>
        <p className="text-3xl font-bold text-white">{value}</p>
      </div>
    </div>
  );
}
