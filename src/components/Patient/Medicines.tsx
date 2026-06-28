import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase, type Medicine, type MedicineLog } from '@/lib/supabase';
import {
  Pill, Plus, X, Clock, Calendar, Check, AlertCircle, Trash2,
  TrendingUp, Activity, ChevronRight
} from 'lucide-react';
import { format, subDays, isSameDay } from 'date-fns';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const frequencies = [
  { value: 'once_daily', label: 'Once Daily' },
  { value: 'twice_daily', label: 'Twice Daily' },
  { value: 'thrice_daily', label: 'Thrice Daily' },
  { value: 'four_times_daily', label: 'Four Times Daily' },
  { value: 'as_needed', label: 'As Needed' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'other', label: 'Other' },
];

const timeSlots = ['Morning', 'Afternoon', 'Evening', 'Night'];

export function Medicines() {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [logs, setLogs] = useState<MedicineLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'today' | 'all' | 'adherence'>('today');

  const [form, setForm] = useState({
    name: '',
    dosage: '',
    frequency: 'once_daily',
    time_of_day: ['Morning'] as string[],
    start_date: format(new Date(), 'yyyy-MM-dd'),
    end_date: '',
    notes: '',
  });

  useEffect(() => {
    if (!user) return;
    loadData();
  }, [user]);

  async function loadData() {
    const [meds, logsData] = await Promise.all([
      supabase.from('medicines').select('*').eq('patient_id', user!.id).order('created_at', { ascending: false }).then(r => r.data || []),
      supabase.from('medicine_logs').select('*').eq('patient_id', user!.id).then(r => r.data || []),
    ]);
    setMedicines(meds as Medicine[]);
    setLogs(logsData as MedicineLog[]);
    setLoading(false);
  }

  async function handleAdd() {
    if (!form.name || !form.dosage) {
      toast.error('Please fill in required fields');
      return;
    }
    const { error } = await supabase.from('medicines').insert({
      patient_id: user!.id,
      ...form,
      is_active: true,
    });
    if (error) {
      toast.error('Failed to add: ' + error.message);
    } else {
      toast.success('Medicine added');
      setShowAdd(false);
      setForm({ name: '', dosage: '', frequency: 'once_daily', time_of_day: ['Morning'], start_date: format(new Date(), 'yyyy-MM-dd'), end_date: '', notes: '' });
      await loadData();
    }
  }

  async function handleMarkStatus(medId: string, status: 'taken' | 'missed' | 'skipped') {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const med = medicines.find(m => m.id === medId);
    if (!med) return;
    const existingLog = logs.find(l => l.medicine_id === medId && l.scheduled_date === dateStr);

    if (existingLog) {
      await supabase.from('medicine_logs').update({ status, taken_at: status === 'taken' ? new Date().toISOString() : null }).eq('id', existingLog.id);
    } else {
      await supabase.from('medicine_logs').insert({
        medicine_id: medId, patient_id: user!.id, scheduled_date: dateStr,
        scheduled_time: med.time_of_day[0] || 'Morning', status,
        taken_at: status === 'taken' ? new Date().toISOString() : null,
      });
    }
    toast.success(status === 'taken' ? 'Marked as taken' : status === 'missed' ? 'Marked as missed' : 'Marked as skipped');
    await loadData();
  }

  async function handleDelete(medId: string) {
    const { error } = await supabase.from('medicines').delete().eq('id', medId);
    if (error) {
      toast.error('Failed to delete');
    } else {
      toast.success('Medicine removed');
      await loadData();
    }
  }

  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  const activeMedicines = medicines.filter(m => {
    const start = m.start_date;
    const end = m.end_date;
    return start <= dateStr && (!end || end >= dateStr) && m.is_active;
  });

  const takenCount = logs.filter(l => l.status === 'taken').length;
  const missedCount = logs.filter(l => l.status === 'missed').length;
  const totalLogs = logs.length;
  const overallAdherence = totalLogs > 0 ? Math.round((takenCount / totalLogs) * 100) : 100;

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), i);
    const dStr = format(d, 'yyyy-MM-dd');
    const dayLogs = logs.filter(l => l.scheduled_date === dStr);
    const dayTaken = dayLogs.filter(l => l.status === 'taken').length;
    const dayTotal = dayLogs.length;
    return { day: format(d, 'EEE'), fullDate: dStr, adherence: dayTotal > 0 ? Math.round((dayTaken / dayTotal) * 100) : null, taken: dayTaken, total: dayTotal };
  }).reverse();

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-avatar flex items-center justify-center shadow-lg">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Medicines</h1>
            <p className="text-xs text-[#94A3B8]">Track and manage your medications</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl p-1 border border-[#1E293B] bg-[#0F172A]/60">
            {(['today', 'all', 'adherence'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  viewMode === mode
                    ? 'bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white shadow-sm'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                {mode === 'today' ? "Today's" : mode === 'all' ? 'All' : 'Adherence'}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="px-4 py-2.5 rounded-xl btn-primary text-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowAdd(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="glass-card w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Add Medicine</h2>
                <button onClick={() => setShowAdd(false)} className="p-1 rounded-lg hover:bg-[#1E293B] transition-colors">
                  <X className="w-5 h-5 text-[#94A3B8]" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Medicine Name *</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="glass-input w-full px-4 py-3 text-sm" placeholder="e.g., Paracetamol" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Dosage *</label>
                  <input value={form.dosage} onChange={e => setForm({ ...form, dosage: e.target.value })} className="glass-input w-full px-4 py-3 text-sm" placeholder="e.g., 500mg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Frequency</label>
                  <div className="grid grid-cols-2 gap-2">
                    {frequencies.map(f => (
                      <button key={f.value} onClick={() => setForm({ ...form, frequency: f.value })} className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        form.frequency === f.value ? 'bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white shadow-md' : 'bg-[#1E293B]/60 text-[#94A3B8] hover:bg-[#1E293B] border border-[#1E293B]'
                      }`}>{f.label}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Time of Day</label>
                  <div className="flex flex-wrap gap-2">
                    {timeSlots.map(slot => (
                      <button key={slot} onClick={() => setForm({ ...form, time_of_day: form.time_of_day.includes(slot) ? form.time_of_day.filter(t => t !== slot) : [...form.time_of_day, slot] })} className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                        form.time_of_day.includes(slot) ? 'bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white shadow-md' : 'bg-[#1E293B]/60 text-[#94A3B8] hover:bg-[#1E293B] border border-[#1E293B]'
                      }`}>{slot}</button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#94A3B8] mb-2">Start Date</label>
                    <input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} className="glass-input w-full px-4 py-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#94A3B8] mb-2">End Date</label>
                    <input type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} className="glass-input w-full px-4 py-3 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Notes</label>
                  <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="glass-input w-full px-4 py-3 text-sm resize-none" rows={2} placeholder="Additional instructions..." />
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <button onClick={() => setShowAdd(false)} className="flex-1 py-3 rounded-xl border border-[#1E293B] text-[#94A3B8] font-medium text-sm hover:bg-[#1E293B] transition-all">Cancel</button>
                <button onClick={handleAdd} className="flex-1 py-3 rounded-xl btn-primary text-sm">Add Medicine</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {viewMode === 'today' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {Array.from({ length: 7 }, (_, i) => {
              const d = subDays(new Date(), 3 - i);
              const isActive = isSameDay(d, selectedDate);
              return (
                <button key={i} onClick={() => setSelectedDate(d)} className={`flex flex-col items-center px-4 py-3 rounded-xl min-w-[72px] transition-all ${
                  isActive ? 'bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white shadow-md' : 'bg-[#1E293B]/60 text-[#94A3B8] hover:bg-[#1E293B]'
                }`}>
                  <span className="text-xs font-medium">{format(d, 'EEE')}</span>
                  <span className="text-lg font-bold">{format(d, 'd')}</span>
                </button>
              );
            })}
          </div>
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#818CF8]" />
              Medicines for {format(selectedDate, 'EEEE, MMMM d')}
            </h3>
            {loading ? (
              <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="skeleton h-16 w-full" />)}</div>
            ) : activeMedicines.length === 0 ? (
              <div className="flex flex-col items-center py-12 text-[#94A3B8]">
                <Pill className="w-10 h-10 mb-3 text-[#64748B]" />
                <p className="text-sm">No medicines for this date</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeMedicines.map(med => {
                  const log = logs.find(l => l.medicine_id === med.id && l.scheduled_date === dateStr);
                  return (
                    <div key={med.id} className="flex items-center gap-4 p-4 rounded-xl bg-[#1E293B]/60 border border-[#1E293B] hover:border-[#1E293B]/80 transition-all">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${log?.status === 'taken' ? 'bg-[#22C55E]/10' : 'bg-[#6366F1]/10'}`}>
                        <Pill className={`w-6 h-6 ${log?.status === 'taken' ? 'text-[#4ADE80]' : 'text-[#818CF8]'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-white">{med.name}</h4>
                        <p className="text-xs text-[#94A3B8]">{med.dosage} · {med.frequency.replace('_', ' ')} · {med.time_of_day.join(', ')}</p>
                        {med.notes && <p className="text-xs text-[#64748B] mt-1">{med.notes}</p>}
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => handleMarkStatus(med.id, 'taken')} className={`p-2 rounded-xl transition-all ${log?.status === 'taken' ? 'bg-[#22C55E]/10 text-[#4ADE80]' : 'bg-[#1E293B] text-[#64748B] hover:bg-[#22C55E]/10 hover:text-[#4ADE80]'}`} title="Taken"><Check className="w-4 h-4" /></button>
                        <button onClick={() => handleMarkStatus(med.id, 'missed')} className={`p-2 rounded-xl transition-all ${log?.status === 'missed' ? 'bg-[#EF4444]/10 text-[#F87171]' : 'bg-[#1E293B] text-[#64748B] hover:bg-[#EF4444]/10 hover:text-[#F87171]'}`} title="Missed"><AlertCircle className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(med.id)} className="p-2 rounded-xl bg-[#1E293B] text-[#64748B] hover:bg-[#EF4444]/10 hover:text-[#F87171] transition-all" title="Delete"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {viewMode === 'all' && (
        <div className="glass-card p-6">
          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="skeleton h-16 w-full" />)}</div>
          ) : medicines.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-[#94A3B8]">
              <Pill className="w-10 h-10 mb-3 text-[#64748B]" />
              <p className="text-sm">No medicines added yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {medicines.map(med => (
                <div key={med.id} className="flex items-center gap-4 p-4 rounded-xl bg-[#1E293B]/60 border border-[#1E293B] hover:border-[#1E293B]/80 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-[#6366F1]/10 flex items-center justify-center shrink-0">
                    <Pill className="w-6 h-6 text-[#818CF8]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-white">{med.name}</h4>
                    <p className="text-xs text-[#94A3B8]">{med.dosage} · {med.frequency.replace('_', ' ')}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">{med.time_of_day.join(', ')} · {format(new Date(med.start_date), 'MMM d')}{med.end_date ? ` - ${format(new Date(med.end_date), 'MMM d')}` : ''}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${med.is_active ? 'chip-green' : 'chip-blue'}`}>{med.is_active ? 'Active' : 'Inactive'}</span>
                    <button onClick={() => handleDelete(med.id)} className="p-2 rounded-xl hover:bg-[#EF4444]/10 text-[#64748B] hover:text-[#F87171] transition-all"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {viewMode === 'adherence' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard label="Overall Adherence" value={`${overallAdherence}%`} icon={TrendingUp} color="teal" />
            <StatCard label="Total Taken" value={String(takenCount)} icon={Check} color="green" />
            <StatCard label="Total Missed" value={String(missedCount)} icon={AlertCircle} color="pink" />
          </div>
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#14B8A6]" /> Last 7 Days Adherence
            </h3>
            <div className="flex items-end gap-3 h-40">
              {last7Days.map(d => (
                <div key={d.fullDate} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full flex flex-col items-center gap-1">
                    <div className="w-full bg-[#1E293B] rounded-t-xl relative overflow-hidden" style={{ height: 120 }}>
                      {d.adherence !== null && (
                        <div className="absolute bottom-0 left-0 right-0 rounded-t-xl transition-all duration-500" style={{
                          height: `${d.adherence}%`,
                          background: d.adherence >= 80 ? 'linear-gradient(to top, #14B8A6, #10B981)' : d.adherence >= 50 ? 'linear-gradient(to top, #F59E0B, #FBBF24)' : 'linear-gradient(to top, #EF4444, #F87171)',
                        }} />
                      )}
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-medium text-[#94A3B8]">{d.day}</p>
                    <p className="text-[10px] text-[#64748B]">{d.adherence !== null ? `${d.adherence}%` : 'No data'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }: { label: string; value: string; icon: any; color: string }) {
  const colors: Record<string, string> = {
    teal: 'from-[#14B8A6]/20 to-[#2DD4BF]/20 text-[#2DD4BF]',
    green: 'from-[#22C55E]/20 to-[#4ADE80]/20 text-[#4ADE80]',
    pink: 'from-[#F472B6]/20 to-[#EF4444]/20 text-[#F472B6]',
  };
  return (
    <div className="glass-card p-6 flex items-center gap-4">
      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${colors[color] || colors.teal} flex items-center justify-center shadow-md`}>
        <Icon className="w-7 h-7" />
      </div>
      <div>
        <p className="text-sm font-medium text-[#94A3B8]">{label}</p>
        <p className="text-3xl font-bold text-white">{value}</p>
      </div>
    </div>
  );
}
