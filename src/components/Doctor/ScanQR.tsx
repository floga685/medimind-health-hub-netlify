import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  Scan, Camera, AlertCircle, X, ChevronRight, User, QrCode
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { Html5Qrcode } from 'html5-qrcode';

export function ScanQR() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [scannedPatient, setScannedPatient] = useState<any>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerDivId = 'qr-scanner';

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const startScan = async () => {
    setScanning(true);
    setCameraError('');
    try {
      scannerRef.current = new Html5Qrcode(scannerDivId);
      await scannerRef.current.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          try {
            const data = JSON.parse(decodedText);
            if (data.type === 'medipass' && data.patientId) {
              await handleScan(data.patientId);
            } else {
              toast.error('Invalid MediPass QR code');
            }
          } catch {
            toast.error('Could not read QR code');
          }
        },
        () => {}
      );
    } catch (err: any) {
      setCameraError(err.message || 'Camera access denied');
      setScanning(false);
    }
  };

  const stopScan = async () => {
    if (scannerRef.current) {
      await scannerRef.current.stop();
      scannerRef.current = null;
    }
    setScanning(false);
  };

  const handleScan = async (patientId: string) => {
    await stopScan();
    const { error: scanError } = await supabase.from('doctor_scans').insert({
      doctor_id: user!.id,
      patient_id: patientId,
    });
    if (scanError) {
      toast.error('Failed to record scan: ' + scanError.message);
      return;
    }
    const { data: patient } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .eq('id', patientId)
      .single();
    if (patient) {
      setScannedPatient(patient);
      toast.success('Patient scanned successfully');
    } else {
      toast.error('Patient not found');
    }
  };

  const handleManualInput = async () => {
    const id = prompt('Enter Patient ID:');
    if (id) {
      await handleScan(id);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl gradient-avatar flex items-center justify-center shadow-lg">
          <Scan className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">Scan MediPass</h1>
          <p className="text-xs text-[#94A3B8]">Scan patient QR code to access records</p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card overflow-hidden"
      >
        {scanning ? (
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-white">Scanning...</p>
              <button
                onClick={stopScan}
                className="p-2 rounded-xl hover:bg-[#EF4444]/10 text-[#EF4444] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div id={scannerDivId} className="w-full rounded-xl overflow-hidden" style={{ minHeight: 300 }} />
            <p className="text-xs text-[#64748B] text-center mt-3">
              Point your camera at the patient's MediPass QR code
            </p>
          </div>
        ) : (
          <div className="p-8">
            <AnimatePresence mode="wait">
              {cameraError ? (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col items-center text-center"
                >
                  <div className="w-14 h-14 rounded-xl bg-[#EF4444]/10 flex items-center justify-center mb-3">
                    <AlertCircle className="w-7 h-7 text-[#EF4444]" />
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1">Camera Error</h3>
                  <p className="text-xs text-[#94A3B8] mb-4">{cameraError}</p>
                  <button onClick={startScan} className="px-5 py-2.5 rounded-xl btn-primary text-sm">Try Again</button>
                </motion.div>
              ) : scannedPatient ? (
                <motion.div
                  key="scanned"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl gradient-avatar flex items-center justify-center text-white font-bold text-sm shadow-md">
                      {scannedPatient.full_name?.charAt(0)?.toUpperCase() || 'P'}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{scannedPatient.full_name || 'Patient'}</h3>
                      <p className="text-xs text-[#94A3B8]">{scannedPatient.email}</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => navigate(`/doctor/patient/${scannedPatient.id}`)}
                      className="flex-1 py-3 rounded-xl btn-primary text-sm flex items-center justify-center gap-2"
                    >
                      <User className="w-4 h-4" />
                      View Records
                    </button>
                    <button
                      onClick={() => { setScannedPatient(null); startScan(); }}
                      className="px-4 py-3 rounded-xl border border-[#1E293B] text-[#94A3B8] font-medium text-sm hover:bg-[#1E293B] hover:text-white transition-all"
                    >
                      Scan Again
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="ready"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col items-center text-center"
                >
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#6366F1]/10 to-[#14B8A6]/10 flex items-center justify-center mb-4">
                    <QrCode className="w-10 h-10 text-[#818CF8]" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">Ready to Scan</h3>
                  <p className="text-sm text-[#94A3B8] mb-6 max-w-xs">
                    Position the patient's MediPass QR code within the camera frame to securely access their records.
                  </p>
                  <div className="flex gap-3">
                    <button onClick={startScan} className="px-6 py-3 rounded-xl btn-primary text-sm flex items-center gap-2">
                      <Camera className="w-4 h-4" />
                      Start Camera
                    </button>
                    <button onClick={handleManualInput} className="px-6 py-3 rounded-xl border border-[#1E293B] text-[#94A3B8] font-medium text-sm hover:bg-[#1E293B] hover:text-white transition-all">
                      Manual Entry
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </div>
  );
}
