import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase, type MedicalRecord } from '@/lib/supabase';
import {
  FileText, Search, Filter, Upload, X, Download, Trash2, Calendar, Building, User, Tag,
  ChevronDown, FileUp, Image, FileSearch, FileBarChart, Syringe, MoreHorizontal
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const categories = [
  { value: 'report', label: 'Report', icon: FileText },
  { value: 'prescription', label: 'Prescription', icon: FileSearch },
  { value: 'lab_result', label: 'Lab Result', icon: FileBarChart },
  { value: 'xray', label: 'X-Ray', icon: Image },
  { value: 'mri_ct', label: 'MRI/CT', icon: Image },
  { value: 'vaccination', label: 'Vaccination', icon: Syringe },
  { value: 'other', label: 'Other', icon: FileUp },
];

export function MedicalRecords() {
  const { user } = useAuth();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: '',
    category: 'report',
    hospital_clinic: '',
    doctor_name: '',
    record_date: format(new Date(), 'yyyy-MM-dd'),
    notes: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user) return;
    loadRecords();
  }, [user]);

  async function loadRecords() {
    if (!user) return;
    const { data } = await supabase
      .from('medical_records')
      .select('*')
      .eq('patient_id', user.id)
      .order('record_date', { ascending: false });
    setRecords(data || []);
    setLoading(false);
  }

  async function handleUpload() {
    if (!form.title || !form.category) {
      toast.error('Please fill in required fields');
      return;
    }
    setUploading(true);

    let fileUrl: string | null = null;
    let fileName: string | null = null;
    let fileType: string | null = null;

    if (file) {
      const fileExt = file.name.split('.').pop();
      const filePath = `${user!.id}/${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('medical-records').upload(filePath, file);
      if (uploadError) {
        toast.error('Upload failed: ' + uploadError.message);
        setUploading(false);
        return;
      }
      const { data } = supabase.storage.from('medical-records').getPublicUrl(filePath);
      fileUrl = data.publicUrl;
      fileName = file.name;
      fileType = file.type;
    }

    const { error } = await supabase.from('medical_records').insert({
      patient_id: user!.id,
      ...form,
      file_url: fileUrl,
      file_name: fileName,
      file_type: fileType,
    });

    if (error) {
      toast.error('Failed to save: ' + error.message);
    } else {
      toast.success('Record added successfully');
      setShowAdd(false);
      setForm({
        title: '',
        category: 'report',
        hospital_clinic: '',
        doctor_name: '',
        record_date: format(new Date(), 'yyyy-MM-dd'),
        notes: '',
      });
      setFile(null);
      await loadRecords();
    }
    setUploading(false);
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from('medical_records').delete().eq('id', id);
    if (error) {
      toast.error('Failed to delete');
    } else {
      toast.success('Record deleted');
      await loadRecords();
    }
  }

  const filtered = records.filter(r => {
    const matchesSearch = !search || r.title.toLowerCase().includes(search.toLowerCase()) ||
      (r.hospital_clinic || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.doctor_name || '').toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !categoryFilter || r.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const groupedByYear = filtered.reduce((acc, r) => {
    const year = new Date(r.record_date).getFullYear();
    if (!acc[year]) acc[year] = [];
    acc[year].push(r);
    return acc;
  }, {} as Record<number, MedicalRecord[]>);

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-avatar flex items-center justify-center shadow-lg">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Medical Records</h1>
            <p className="text-xs text-[#94A3B8]">Manage your health records</p>
          </div>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="px-5 py-2.5 rounded-xl btn-primary text-sm flex items-center gap-2"
        >
          <Upload className="w-4 h-4" />
          Add Record
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search records..."
            className="glass-input w-full pl-10 pr-4 py-3 text-sm"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="glass-input pl-10 pr-8 py-3 text-sm appearance-none"
          >
            <option value="" className="bg-[#1E293B]">All Categories</option>
            {categories.map(c => (
              <option key={c.value} value={c.value} className="bg-[#1E293B]">{c.label}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] pointer-events-none" />
        </div>
      </div>

      {/* Add Modal */}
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
                <h2 className="text-xl font-bold text-white">Add Medical Record</h2>
                <button onClick={() => setShowAdd(false)} className="p-1 rounded-lg hover:bg-[#1E293B] transition-colors">
                  <X className="w-5 h-5 text-[#94A3B8]" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Title *</label>
                  <input
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    className="glass-input w-full px-4 py-3 text-sm"
                    placeholder="e.g., Annual Blood Test"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Category *</label>
                  <div className="grid grid-cols-2 gap-2">
                    {categories.map(c => {
                      const Icon = c.icon;
                      return (
                        <button
                          key={c.value}
                          onClick={() => setForm({ ...form, category: c.value })}
                          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                            form.category === c.value
                              ? 'bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white shadow-lg'
                              : 'bg-[#1E293B]/60 text-[#94A3B8] hover:bg-[#1E293B] border border-[#1E293B]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Hospital / Clinic</label>
                  <input
                    value={form.hospital_clinic}
                    onChange={e => setForm({ ...form, hospital_clinic: e.target.value })}
                    className="glass-input w-full px-4 py-3 text-sm"
                    placeholder="City General Hospital"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Doctor Name</label>
                  <input
                    value={form.doctor_name}
                    onChange={e => setForm({ ...form, doctor_name: e.target.value })}
                    className="glass-input w-full px-4 py-3 text-sm"
                    placeholder="Dr. John Smith"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Date *</label>
                  <input
                    type="date"
                    value={form.record_date}
                    onChange={e => setForm({ ...form, record_date: e.target.value })}
                    className="glass-input w-full px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Notes</label>
                  <textarea
                    value={form.notes}
                    onChange={e => setForm({ ...form, notes: e.target.value })}
                    className="glass-input w-full px-4 py-3 text-sm resize-none"
                    rows={3}
                    placeholder="Additional notes..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">File Upload</label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-[#1E293B] rounded-xl p-6 text-center cursor-pointer hover:border-[#6366F1] transition-colors"
                  >
                    <Upload className="w-8 h-8 text-[#64748B] mx-auto mb-2" />
                    <p className="text-sm text-[#94A3B8]">{file ? file.name : 'Click to upload or drag a file'}</p>
                  </div>
                  <input ref={fileInputRef} type="file" className="hidden" onChange={e => setFile(e.target.files?.[0] || null)} />
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowAdd(false)}
                  className="flex-1 py-3 rounded-xl border border-[#1E293B] text-[#94A3B8] font-medium text-sm hover:bg-[#1E293B] transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="flex-1 py-3 rounded-xl btn-primary text-sm disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {uploading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                  Save Record
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Records Timeline */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton h-24 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-[#94A3B8]">
          <FileText className="w-12 h-12 mb-3 text-[#64748B]" />
          <p className="text-sm">No records found</p>
          <p className="text-xs text-[#64748B] mt-1">Add your first medical record to get started</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedByYear).sort(([a], [b]) => Number(b) - Number(a)).map(([year, yearRecords]) => (
            <div key={year}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-[#6366F1]/10 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-[#818CF8]" />
                </div>
                <h3 className="text-lg font-bold text-white">{year}</h3>
                <div className="flex-1 h-px bg-[#1E293B]" />
              </div>
              <div className="space-y-3">
                {yearRecords.map((record) => (
                  <RecordCard key={record.id} record={record} onDelete={() => handleDelete(record.id)} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RecordCard({ record, onDelete }: { record: MedicalRecord; onDelete: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const cat = categories.find(c => c.value === record.category);
  const Icon = cat?.icon || FileText;

  return (
    <motion.div
      layout
      className="glass-card glass-card-hover p-5"
    >
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6366F1]/10 to-[#14B8A6]/10 flex items-center justify-center shrink-0">
          <Icon className="w-6 h-6 text-[#818CF8]" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-white">{record.title}</h4>
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <span className="text-xs text-[#94A3B8] flex items-center gap-1">
                  <Tag className="w-3 h-3" />
                  {cat?.label}
                </span>
                <span className="text-xs text-[#94A3B8] flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {format(new Date(record.record_date), 'MMM d, yyyy')}
                </span>
                {record.hospital_clinic && (
                  <span className="text-xs text-[#94A3B8] flex items-center gap-1">
                    <Building className="w-3 h-3" />
                    {record.hospital_clinic}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1">
              {record.file_url && (
                <a
                  href={record.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl hover:bg-[#1E293B] transition-colors text-[#94A3B8]"
                  title="Download"
                >
                  <Download className="w-4 h-4" />
                </a>
              )}
              <button
                onClick={onDelete}
                className="p-2 rounded-xl hover:bg-[#EF4444]/10 transition-colors text-[#94A3B8] hover:text-[#F87171]"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setExpanded(!expanded)}
                className="p-2 rounded-xl hover:bg-[#1E293B] transition-colors text-[#94A3B8]"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-3 pt-3 border-t border-[#1E293B]"
            >
              {record.doctor_name && (
                <p className="text-xs text-[#94A3B8] flex items-center gap-1 mb-1">
                  <User className="w-3 h-3" /> Doctor: {record.doctor_name}
                </p>
              )}
              {record.notes && (
                <p className="text-xs text-[#94A3B8] mt-2">{record.notes}</p>
              )}
              {record.file_url && (
                <div className="mt-3">
                  <a
                    href={record.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#6366F1]/10 text-[#818CF8] text-xs font-medium hover:bg-[#6366F1]/20 transition-colors"
                  >
                    <Download className="w-3 h-3" />
                    {record.file_name || 'View File'}
                  </a>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
