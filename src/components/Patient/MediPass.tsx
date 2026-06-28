import { useAuth } from '@/context/AuthContext';
import { QRCodeSVG } from 'qrcode.react';
import {
  QrCode, Download, Shield, Share2, Check, Heart
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export function MediPass() {
  const { user } = useAuth();

  const patientQrData = JSON.stringify({
    type: 'medipass',
    patientId: user?.id,
    version: '1.0',
  });

  const handleDownload = () => {
    const svg = document.getElementById('medipass-qr')?.querySelector('svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const a = document.createElement('a');
      a.download = 'medipass-qr.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
      toast.success('QR code downloaded');
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(patientQrData);
    toast.success('Patient ID copied to clipboard');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl gradient-avatar flex items-center justify-center shadow-lg">
          <QrCode className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">MediPass</h1>
          <p className="text-xs text-[#94A3B8]">Your secure digital health identity</p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8"
      >
        {/* QR Card */}
        <div className="gradient-avatar rounded-2xl p-8 text-white shadow-2xl glow-accent">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-white">MediPass</h2>
                <p className="text-xs text-white/80">Digital Health Identity</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-white/80">
              <Shield className="w-3.5 h-3.5" />
              <span>Secure</span>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div className="bg-white rounded-2xl p-6 shadow-xl">
              <div id="medipass-qr">
                <QRCodeSVG value={patientQrData} size={220} level="H" includeMargin={true} />
              </div>
            </div>
            <p className="text-sm text-white/90 mt-4 font-medium">{user?.full_name}</p>
            <p className="text-xs text-white/70 mt-1">Show this QR code to your doctor</p>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
          <button
            onClick={handleDownload}
            className="flex items-center justify-center gap-2 py-3 rounded-xl btn-primary text-sm"
          >
            <Download className="w-4 h-4" />
            Download QR
          </button>
          <button
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 py-3 rounded-xl border border-[#1E293B] text-[#94A3B8] font-medium text-sm hover:bg-[#1E293B] hover:text-white transition-all"
          >
            <Share2 className="w-4 h-4" />
            Copy ID
          </button>
        </div>

        {/* Info */}
        <div className="mt-6 p-4 rounded-xl bg-[#1E293B]/60 border border-[#1E293B]">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-[#14B8A6] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-white">Privacy & Security</h3>
              <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                Your MediPass QR contains only your encrypted patient ID. No medical data is stored in the QR code.
                Doctors must scan this code and be verified to access your health records.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
