import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Pill,
  Heart,
  FileText,
  MessageSquare,
  QrCode,
  ArrowRight,
  Shield,
  Activity,
  AlertTriangle,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface Medicine {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  end_date: string;
  is_active: boolean;
}

interface Record {
  id: string;
  title: string;
  type: string;
  date: string;
}

interface DashboardStats {
  upcoming: number;
  active: number;
  allergies: string;
  lastRecord: string;
}

export function PatientDashboard() {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [records, setRecords] = useState<Record[]>([]);
  const [patientDetails, setPatientDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    upcoming: 0,
    active: 0,
    allergies: 'None',
    lastRecord: 'Never',
  });

  useEffect(() => {
    if (!user) return;
    loadDashboard();
  }, [user]);

  async function loadDashboard() {
    const { data: pData } = await supabase
      .from('patient_details')
      .select('*, allergies, medical_conditions, date_of_birth, gender, blood_group, height_cm, weight_kg')
      .eq('id', user!.id)
      .single();
    setPatientDetails(pData);

    const { data: mData } = await supabase
      .from('medicines')
      .select('*')
      .eq('patient_id', user!.id)
      .eq('is_active', true)
      .order('start_date', { ascending: false });
    setMedicines(mData || []);

    const { data: rData } = await supabase
      .from('medical_records')
      .select('*')
      .eq('patient_id', user!.id)
      .order('record_date', { ascending: false })
      .limit(5);
    setRecords(rData || []);

    const now = new Date();
    const upcoming = (mData || []).filter((m: Medicine) => {
      if (!m.end_date) return true;
      const endDate = new Date(m.end_date);
      const daysLeft = (endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return daysLeft > 0 && daysLeft <= 7;
    }).length;

    const active = (mData || []).filter((m: Medicine) => m.is_active).length;

    setStats({
      upcoming,
      active,
      allergies: pData?.allergies || 'None',
      lastRecord: rData && rData.length > 0 ? new Date(rData[0].record_date).toLocaleDateString() : 'Never',
    });

    setLoading(false);
  }

  async function markMedicineTaken(medicineId: string) {
    const { error } = await supabase
      .from('medicine_logs')
      .insert({
        medicine_id: medicineId,
        patient_id: user!.id,
        taken_at: new Date().toISOString(),
      });
    if (error) {
      toast.error('Failed to log medicine');
    } else {
      toast.success('Medicine marked as taken');
    }
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card gradient-banner p-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">
              Welcome back, {patientDetails?.full_name || user?.full_name || 'Patient'}
            </h1>
            <p className="text-sm text-[#94A3B8]">Here is your health overview for today.</p>
          </div>
          <div className="w-14 h-14 rounded-2xl gradient-avatar flex items-center justify-center shadow-lg glow-accent hidden sm:flex">
            <Activity className="w-7 h-7 text-white" />
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Medicines"
          value={String(stats.active)}
          icon={Pill}
          color="purple"
          loading={loading}
        />
        <StatCard
          label="Refill Due (7d)"
          value={String(stats.upcoming)}
          icon={AlertTriangle}
          color={stats.upcoming > 0 ? 'pink' : 'green'}
          loading={loading}
        />
        <StatCard
          label="Known Allergies"
          value={stats.allergies === 'None' ? '0' : '1+'}
          icon={Shield}
          color={stats.allergies === 'None' ? 'green' : 'yellow'}
          loading={loading}
        />
        <StatCard
          label="Last Record"
          value={stats.lastRecord}
          icon={FileText}
          color="blue"
          loading={loading}
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <QuickAction to="/patient/ai-chat" icon={Sparkles} label="AI Chat" color="purple" />
        <QuickAction to="/patient/records" icon={FileText} label="Records" color="blue" />
        <QuickAction to="/patient/medicines" icon={Pill} label="Medicines" color="teal" />
        <QuickAction to="/patient/medipass" icon={QrCode} label="MediPass" color="pink" />
      </div>

      {/* Medicines Today */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Medicines Today</h2>
          <Link
            to="/patient/medicines"
            className="text-sm text-[#818CF8] hover:text-white flex items-center gap-1 transition-colors"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="skeleton h-14 w-full" />
            ))}
          </div>
        ) : medicines.length === 0 ? (
          <div className="text-center py-8 text-[#94A3B8]">
            <Pill className="w-8 h-8 mx-auto mb-2 text-[#64748B]" />
            <p className="text-sm">No active medicines</p>
            <Link to="/patient/medicines" className="text-[#818CF8] text-sm hover:text-white transition-colors mt-1 inline-block">
              Add your first medicine
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {medicines.slice(0, 4).map((med) => (
              <div
                key={med.id}
                className="flex items-center gap-4 p-4 rounded-xl bg-[#1E293B]/60 border border-[#1E293B] hover:border-[#1E293B]/80 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366F1]/20 to-[#8B5CF6]/20 flex items-center justify-center shrink-0">
                  <Pill className="w-5 h-5 text-[#A78BFA]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{med.name}</p>
                  <p className="text-xs text-[#94A3B8]">{med.dosage} — {med.frequency}</p>
                </div>
                <button
                  onClick={() => markMedicineTaken(med.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#22C55E]/10 text-[#4ADE80] border border-[#22C55E]/20 hover:bg-[#22C55E]/20 transition-colors"
                >
                  Taken
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Records */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Recent Records</h2>
          <Link
            to="/patient/records"
            className="text-sm text-[#818CF8] hover:text-white flex items-center gap-1 transition-colors"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="skeleton h-14 w-full" />
            ))}
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-8 text-[#94A3B8]">
            <FileText className="w-8 h-8 mx-auto mb-2 text-[#64748B]" />
            <p className="text-sm">No records yet</p>
            <Link to="/patient/records" className="text-[#818CF8] text-sm hover:text-white transition-colors mt-1 inline-block">
              Add your first record
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {records.map((record) => (
              <div
                key={record.id}
                className="flex items-center gap-4 p-4 rounded-xl bg-[#1E293B]/60 border border-[#1E293B] hover:border-[#1E293B]/80 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#14B8A6]/20 to-[#6366F1]/20 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-[#2DD4BF]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{record.title}</p>
                  <p className="text-xs text-[#94A3B8]">
                    {record.type} — {new Date(record.date).toLocaleDateString()}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B]" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, loading }: { label: string; value: string; icon: any; color: string; loading: boolean }) {
  const colorMap: Record<string, string> = {
    purple: 'from-[#6366F1]/20 to-[#8B5CF6]/20 text-[#A78BFA]',
    blue: 'from-[#6366F1]/20 to-[#14B8A6]/20 text-[#818CF8]',
    green: 'from-[#22C55E]/20 to-[#14B8A6]/20 text-[#4ADE80]',
    yellow: 'from-[#F59E0B]/20 to-[#FBBF24]/20 text-[#FBBF24]',
    pink: 'from-[#F472B6]/20 to-[#EF4444]/20 text-[#F472B6]',
    teal: 'from-[#14B8A6]/20 to-[#6366F1]/20 text-[#2DD4BF]',
  };

  return (
    <div className="glass-card p-4">
      {loading ? (
        <div className="skeleton h-16 w-full" />
      ) : (
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colorMap[color] || colorMap.blue} flex items-center justify-center shrink-0`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-xs text-[#94A3B8] mt-0.5">{label}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function QuickAction({ to, icon: Icon, label, color }: { to: string; icon: any; label: string; color: string }) {
  const colorMap: Record<string, string> = {
    purple: 'from-[#8B5CF6]/20 to-[#A78BFA]/20 text-[#A78BFA]',
    blue: 'from-[#6366F1]/20 to-[#818CF8]/20 text-[#818CF8]',
    teal: 'from-[#14B8A6]/20 to-[#2DD4BF]/20 text-[#2DD4BF]',
    pink: 'from-[#F472B6]/20 to-[#F472B6]/20 text-[#F472B6]',
  };

  return (
    <Link
      to={to}
      className="glass-card glass-card-hover p-4 flex flex-col items-center gap-2 text-center"
    >
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colorMap[color] || colorMap.blue} flex items-center justify-center`}>
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-xs font-medium text-[#94A3B8]">{label}</span>
    </Link>
  );
}
