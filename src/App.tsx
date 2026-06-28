import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { Layout } from '@/components/Layout/Layout';
import { LandingPage } from '@/components/LandingPage';
import { RoleSelection } from '@/components/Auth/RoleSelection';
import { SignIn } from '@/components/Auth/SignIn';
import { SignUp } from '@/components/Auth/SignUp';
import { PatientDashboard } from '@/components/Patient/Dashboard';
import { PatientProfile } from '@/components/Patient/Profile';
import { MedicalRecords } from '@/components/Patient/MedicalRecords';
import { Medicines } from '@/components/Patient/Medicines';
import { AIChat } from '@/components/Patient/AIChat';
import { MediPass } from '@/components/Patient/MediPass';
import { DoctorDashboard } from '@/components/Doctor/Dashboard';
import { DoctorProfile } from '@/components/Doctor/DoctorProfile';
import { ScanQR } from '@/components/Doctor/ScanQR';
import { ViewPatient } from '@/components/Doctor/ViewPatient';
import { motion, AnimatePresence } from 'framer-motion';

function PageWrapper({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

function LoadingSpinner({ color = 'indigo' }: { color?: 'indigo' | 'teal' }) {
  const borderColor = color === 'indigo' ? 'border-[#6366F1]' : 'border-[#14B8A6]';
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0F172A] to-[#1E293B]">
      <div className="flex flex-col items-center gap-4">
        <div className={`w-10 h-10 border-[3px] ${borderColor} border-t-transparent rounded-full animate-spin`} />
        <p className="text-sm text-[#94A3B8] font-medium">Loading...</p>
      </div>
    </div>
  );
}

function PatientRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner color="indigo" />;
  if (!user) return <Navigate to="/signin" />;
  if (user.role !== 'patient') return <Navigate to="/doctor/dashboard" />;
  return <Layout><PageWrapper>{children}</PageWrapper></Layout>;
}

function DoctorRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner color="teal" />;
  if (!user) return <Navigate to="/signin" />;
  if (user.role !== 'doctor') return <Navigate to="/patient/dashboard" />;
  return <Layout><PageWrapper>{children}</PageWrapper></Layout>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner />;
  if (user) return <Navigate to={`/${user.role}/dashboard`} />;
  return <PageWrapper>{children}</PageWrapper>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/signin" element={<PublicRoute><SignIn /></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><SignUp /></PublicRoute>} />
      <Route path="/role" element={<PublicRoute><RoleSelection /></PublicRoute>} />

      <Route path="/patient/dashboard" element={<PatientRoute><PatientDashboard /></PatientRoute>} />
      <Route path="/patient/profile" element={<PatientRoute><PatientProfile /></PatientRoute>} />
      <Route path="/patient/records" element={<PatientRoute><MedicalRecords /></PatientRoute>} />
      <Route path="/patient/medicines" element={<PatientRoute><Medicines /></PatientRoute>} />
      <Route path="/patient/ai-chat" element={<PatientRoute><AIChat /></PatientRoute>} />
      <Route path="/patient/medipass" element={<PatientRoute><MediPass /></PatientRoute>} />

      <Route path="/doctor/dashboard" element={<DoctorRoute><DoctorDashboard /></DoctorRoute>} />
      <Route path="/doctor/profile" element={<DoctorRoute><DoctorProfile /></DoctorRoute>} />
      <Route path="/doctor/scan" element={<DoctorRoute><ScanQR /></DoctorRoute>} />
      <Route path="/doctor/patient/:patientId" element={<DoctorRoute><ViewPatient /></DoctorRoute>} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          richColors
          toastOptions={{
            style: {
              background: 'rgba(30, 41, 59, 0.95)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(148, 163, 184, 0.1)',
              color: '#FFFFFF',
            },
          }}
        />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
