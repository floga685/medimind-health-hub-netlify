import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  Sparkles, Pill, QrCode, Stethoscope, Heart, Shield, Zap, ChevronRight,
  ArrowRight, ArrowDown, Clock, Lock, Check, Brain, FileText, Scan,
  Bell, Globe, User, Activity, TrendingUp, Microscope, Phone, MessageSquare,
  AlertTriangle, BarChart3, Watch, Landmark, WatchIcon, Mic, Users,
  Github, ExternalLink, Mail, ChevronDown, Sun, Moon, Menu, X,
  Upload, BarChart, Calendar, Syringe, Eye, Search, Fingerprint,
  BadgeCheck, Server, EyeOff, Database, Fingerprint as FingerprintIcon,
  Layers, Send, Bot, User as UserIcon, MapPin
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Reusable animation wrappers                                        */
/* ------------------------------------------------------------------ */
function FadeIn({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function StaggerContainer({ children, className = '', stagger = 0.1 }: { children: React.ReactNode; className?: string; stagger?: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function StaggerItem({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 30, scale: 0.95 },
        visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function AnimatedCounter({ target, suffix = '', prefix = '', duration = 2 }: { target: number; suffix?: string; prefix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const step = target / (duration * 60);
    const interval = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(interval); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(interval);
  }, [isInView, target, duration]);
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}{count}{suffix}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Floating particles / orbs background                              */
/* ------------------------------------------------------------------ */
function FloatingOrbs() {
  const orbs = [
    { size: 300, color: 'from-[#6366F1]/20', x: '10%', y: '20%', delay: 0 },
    { size: 200, color: 'from-[#14B8A6]/15', x: '70%', y: '15%', delay: 2 },
    { size: 250, color: 'from-[#F472B6]/15', x: '40%', y: '60%', delay: 4 },
    { size: 180, color: 'from-[#8B5CF6]/20', x: '85%', y: '50%', delay: 1 },
    { size: 220, color: 'from-[#6366F1]/10', x: '20%', y: '80%', delay: 3 },
  ];
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {orbs.map((o, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full bg-gradient-to-br ${o.color} to-transparent blur-3xl`}
          style={{ width: o.size, height: o.size, left: o.x, top: o.y }}
          animate={{ y: [0, -30, 0], x: [0, 15, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 8, repeat: Infinity, delay: o.delay, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Navbar                                                              */
/* ------------------------------------------------------------------ */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'AI Demo', href: '#ai-demo' },
    { label: 'Security', href: '#security' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-[#0F172A]/80 backdrop-blur-xl border-b border-[#1E293B]/60'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#14B8A6] flex items-center justify-center shadow-lg">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">MediGuardian AI</span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          {links.map(l => (
            <a key={l.href} href={l.href} className="text-sm text-[#94A3B8] hover:text-white transition-colors">
              {l.label}
            </a>
          ))}
          <button
            onClick={() => navigate('/role')}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white text-sm font-medium shadow-lg hover:shadow-xl transition-all"
          >
            Get Started
          </button>
        </div>
        <button className="md:hidden text-white" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-[#0F172A]/95 backdrop-blur-xl border-b border-[#1E293B]"
          >
            <div className="px-6 py-4 space-y-3">
              {links.map(l => (
                <a key={l.href} href={l.href} onClick={() => setMobileOpen(false)} className="block text-sm text-[#94A3B8] hover:text-white transition-colors">
                  {l.label}
                </a>
              ))}
              <button onClick={() => { navigate('/role'); setMobileOpen(false); }} className="w-full px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white text-sm font-medium shadow-lg">
                Get Started
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero                                                                */
/* ------------------------------------------------------------------ */
function Hero() {
  const navigate = useNavigate();
  const scrollToFeatures = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  const floatingCards = [
    { icon: Brain, label: 'AI Report Analysis', color: 'text-[#A78BFA]', bg: 'bg-[#A78BFA]/10 border-[#A78BFA]/20', x: -20, y: -20, delay: 0 },
    { icon: Pill, label: 'Medicine Reminder', color: 'text-[#14B8A6]', bg: 'bg-[#14B8A6]/10 border-[#14B8A6]/20', x: 20, y: -40, delay: 1 },
    { icon: QrCode, label: 'Emergency QR', color: 'text-[#F472B6]', bg: 'bg-[#F472B6]/10 border-[#F472B6]/20', x: -30, y: 30, delay: 2 },
    { icon: Stethoscope, label: 'Doctor Access', color: 'text-[#818CF8]', bg: 'bg-[#818CF8]/10 border-[#818CF8]/20', x: 30, y: 20, delay: 3 },
    { icon: Scan, label: 'Medicine Scanner', color: 'text-[#2DD4BF]', bg: 'bg-[#2DD4BF]/10 border-[#2DD4BF]/20', x: 10, y: -60, delay: 1.5 },
    { icon: BarChart3, label: 'Health Score', color: 'text-[#FBBF24]', bg: 'bg-[#FBBF24]/10 border-[#FBBF24]/20', x: -40, y: -10, delay: 2.5 },
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      <FloatingOrbs />
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center relative z-10">
        {/* Left */}
        <div className="space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#6366F1]/30 bg-[#6366F1]/10 text-[#818CF8] text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              <span>Next-Gen Healthcare Platform</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.1] tracking-tight">
              Healthcare, <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#6366F1] to-[#14B8A6]">Smarter.</span>{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#14B8A6] to-[#A78BFA]">Safer.</span>{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#A78BFA] to-[#F472B6]">AI Powered.</span>
            </h1>
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="text-lg text-[#94A3B8] leading-relaxed max-w-lg"
          >
            A next-generation digital healthcare ecosystem that securely stores medical records, analyzes health reports using AI, manages medications, reminds patients on time, and enables instant emergency access through secure Patient IDs and QR technology.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap gap-4"
          >
            <button
              onClick={() => navigate('/role')}
              className="group px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white font-semibold text-base shadow-xl shadow-[#6366F1]/20 hover:shadow-[#6366F1]/40 transition-all flex items-center gap-2"
            >
              Get Started
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={scrollToFeatures}
              className="px-7 py-3.5 rounded-xl border border-[#1E293B] text-[#94A3B8] font-semibold text-base hover:border-[#6366F1]/40 hover:text-white transition-all flex items-center gap-2"
            >
              Learn More
              <ChevronDown className="w-4 h-4" />
            </button>
          </motion.div>
        </div>

        {/* Right — Dashboard Preview + Floating Cards */}
        <div className="relative hidden lg:block">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            {/* Dashboard Preview */}
            <div className="relative rounded-2xl border border-[#1E293B] bg-gradient-to-br from-[#1E293B]/90 to-[#0F172A]/90 backdrop-blur-xl p-5 shadow-2xl shadow-[#6366F1]/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#14B8A6] flex items-center justify-center">
                  <Heart className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm font-semibold text-white">MediGuardian AI</span>
                <div className="ml-auto flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-3">
                <div className="p-3 rounded-xl bg-[#0F172A]/60 border border-[#1E293B]">
                  <Pill className="w-5 h-5 text-[#14B8A6] mb-2" />
                  <p className="text-xs text-[#64748B]">Medicines</p>
                  <p className="text-lg font-bold text-white">4</p>
                </div>
                <div className="p-3 rounded-xl bg-[#0F172A]/60 border border-[#1E293B]">
                  <FileText className="w-5 h-5 text-[#818CF8] mb-2" />
                  <p className="text-xs text-[#64748B]">Records</p>
                  <p className="text-lg font-bold text-white">12</p>
                </div>
                <div className="p-3 rounded-xl bg-[#0F172A]/60 border border-[#1E293B]">
                  <Heart className="w-5 h-5 text-[#F472B6] mb-2" />
                  <p className="text-xs text-[#64748B]">Health Score</p>
                  <p className="text-lg font-bold text-white">92</p>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#0F172A]/60 border border-[#1E293B] flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#6366F1] to-[#14B8A6] flex items-center justify-center text-white font-bold text-sm">
                  JD
                </div>
                <div className="flex-1">
                  <p className="text-xs text-[#94A3B8]">Next Reminder</p>
                  <p className="text-sm font-semibold text-white">Paracetamol 500mg</p>
                </div>
                <div className="text-xs text-[#14B8A6] font-medium">8:00 AM</div>
              </div>
            </div>

            {/* Floating Cards */}
            {floatingCards.map((card, i) => (
              <motion.div
                key={i}
                className={`absolute px-4 py-2.5 rounded-xl border ${card.bg} backdrop-blur-sm flex items-center gap-2 shadow-lg`}
                style={{ right: card.x, top: card.y }}
                animate={{ y: [0, -10, 0], rotate: [0, 2, 0, -2, 0] }}
                transition={{ duration: 5, repeat: Infinity, delay: card.delay, ease: 'easeInOut' }}
              >
                <card.icon className={`w-4 h-4 ${card.color}`} />
                <span className="text-xs font-medium text-white whitespace-nowrap">{card.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Trust Indicators                                                    */
/* ------------------------------------------------------------------ */
function TrustIndicators() {
  const stats = [
    { icon: Brain, value: 100, suffix: '%', label: 'AI-Powered Healthcare', gradient: 'from-[#6366F1]/20 to-[#A78BFA]/20 text-[#A78BFA]' },
    { icon: Clock, value: 24, suffix: '/7', label: 'Medicine Assistance', gradient: 'from-[#14B8A6]/20 to-[#2DD4BF]/20 text-[#2DD4BF]' },
    { icon: Lock, value: 100, suffix: '%', label: 'Secure Digital Records', gradient: 'from-[#818CF8]/20 to-[#6366F1]/20 text-[#818CF8]' },
    { icon: Zap, value: 100, suffix: '%', label: 'Smart Emergency Access', gradient: 'from-[#F472B6]/20 to-[#FBBF24]/20 text-[#F472B6]' },
  ];

  return (
    <section className="py-20 relative">
      <div className="max-w-7xl mx-auto px-6">
        <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <StaggerItem key={i}>
              <div className="glass-card p-6 text-center group hover:border-[#6366F1]/20 transition-all duration-500">
                <div className={`w-12 h-12 mx-auto rounded-xl bg-gradient-to-br ${s.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <s.icon className="w-6 h-6" />
                </div>
                <p className="text-3xl font-bold text-white mb-1">
                  <AnimatedCounter target={s.value} suffix={s.suffix} />
                </p>
                <p className="text-sm text-[#94A3B8]">{s.label}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Comparison                                                          */
/* ------------------------------------------------------------------ */
function Comparison() {
  const comparisons = [
    { old: 'Paper Records', new: 'Secure Cloud Storage', icon: Database },
    { old: 'Forgot Medicines', new: 'Smart Reminders', icon: Bell },
    { old: 'Hard-to-read Reports', new: 'AI Explanations', icon: Brain },
    { old: 'Emergency Delays', new: 'Instant QR Access', icon: QrCode },
    { old: 'Scattered Information', new: 'Unified Health Dashboard', icon: Layers },
    { old: 'Manual Tracking', new: 'Automated AI Insights', icon: TrendingUp },
  ];

  return (
    <section className="py-24 relative">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Why This Platform?</h2>
          <p className="text-[#94A3B8] max-w-xl mx-auto">Traditional healthcare leaves gaps. MediGuardian AI fills them with intelligence and security.</p>
        </FadeIn>
        <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {comparisons.map((c, i) => (
            <StaggerItem key={i}>
              <div className="glass-card p-5 group hover:border-[#6366F1]/20 transition-all duration-500">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366F1]/10 to-[#14B8A6]/10 flex items-center justify-center">
                    <c.icon className="w-5 h-5 text-[#818CF8]" />
                  </div>
                  <span className="text-xs font-medium text-[#94A3B8] uppercase tracking-wider">vs</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-[#64748B] line-through">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
                    {c.old}
                  </div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#14B8A6] to-[#2DD4BF]">{c.new}</span>
                  </div>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Features                                                            */
/* ------------------------------------------------------------------ */
function Features() {
  const features = [
    { icon: Brain, title: 'AI Health Assistant', desc: 'Upload blood reports and receive easy-to-understand summaries.', color: 'text-[#A78BFA]', bg: 'from-[#A78BFA]/10 to-[#8B5CF6]/10' },
    { icon: Scan, title: 'Medicine Scanner', desc: 'Upload a medicine image or type its name to learn its purpose and precautions.', color: 'text-[#14B8A6]', bg: 'from-[#14B8A6]/10 to-[#2DD4BF]/10' },
    { icon: Shield, title: 'Medicine Interaction Checker', desc: 'Understand possible interactions between medicines for educational purposes.', color: 'text-[#FBBF24]', bg: 'from-[#FBBF24]/10 to-[#F59E0B]/10' },
    { icon: FileText, title: 'Prescription Scanner', desc: 'Convert prescriptions into organized medicine schedules.', color: 'text-[#818CF8]', bg: 'from-[#818CF8]/10 to-[#6366F1]/10' },
    { icon: Bell, title: 'Smart Medicine Reminder', desc: 'Receive reminders and track medication adherence.', color: 'text-[#F472B6]', bg: 'from-[#F472B6]/10 to-[#F87171]/10' },
    { icon: Phone, title: 'Caregiver Alert System', desc: 'If important medicines are repeatedly missed, notify a trusted caregiver.', color: 'text-[#22C55E]', bg: 'from-[#22C55E]/10 to-[#4ADE80]/10' },
    { icon: QrCode, title: 'Emergency QR', desc: 'Allow emergency responders to access essential health information quickly.', color: 'text-[#EF4444]', bg: 'from-[#EF4444]/10 to-[#F87171]/10' },
    { icon: Stethoscope, title: 'Doctor Portal', desc: 'Doctors can securely retrieve patient information using Patient ID or QR.', color: 'text-[#6366F1]', bg: 'from-[#6366F1]/10 to-[#4F46E5]/10' },
    { icon: BarChart3, title: 'Health Dashboard', desc: 'Manage reports, medicines, reminders, and emergency contacts in one place.', color: 'text-[#2DD4BF]', bg: 'from-[#2DD4BF]/10 to-[#14B8A6]/10' },
  ];

  return (
    <section id="features" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Core Features</h2>
          <p className="text-[#94A3B8] max-w-xl mx-auto">Everything you need to manage your health, powered by cutting-edge AI technology.</p>
        </FadeIn>
        <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <StaggerItem key={i}>
              <div className="glass-card p-6 h-full group hover:border-[#6366F1]/20 transition-all duration-500 cursor-default">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500`}>
                  <f.icon className={`w-6 h-6 ${f.color}`} />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-[#94A3B8] leading-relaxed">{f.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  How It Works                                                        */
/* ------------------------------------------------------------------ */
function HowItWorks() {
  const steps = [
    { number: '01', icon: User, title: 'Create your secure health profile', desc: 'Set up your digital health identity with encrypted records and personal details.' },
    { number: '02', icon: Upload, title: 'Upload reports and prescriptions', desc: 'Add medical records, prescriptions, and lab results to your secure vault.' },
    { number: '03', icon: Brain, title: 'AI organizes and explains', desc: 'Our AI analyzes your health data and provides easy-to-understand summaries.' },
    { number: '04', icon: QrCode, title: 'Secure access for doctors & emergencies', desc: 'Doctors and emergency responders access essential info via Patient ID or QR.' },
  ];

  return (
    <section id="how-it-works" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">How It Works</h2>
          <p className="text-[#94A3B8] max-w-xl mx-auto">Four simple steps to transform your healthcare experience.</p>
        </FadeIn>
        <div className="relative grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Connecting line */}
          <div className="hidden lg:block absolute top-16 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-[#6366F1]/40 via-[#14B8A6]/40 to-[#A78BFA]/40" />
          {steps.map((s, i) => (
            <FadeIn key={i} delay={i * 0.15}>
              <div className="relative text-center">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[#6366F1]/10 to-[#14B8A6]/10 border border-[#6366F1]/20 flex items-center justify-center mb-5 z-10 relative">
                  <s.icon className="w-7 h-7 text-[#818CF8]" />
                </div>
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-[#6366F1]/20 font-bold text-5xl z-0">{s.number}</div>
                <h3 className="text-lg font-semibold text-white mb-2 relative z-10">{s.title}</h3>
                <p className="text-sm text-[#94A3B8] leading-relaxed relative z-10">{s.desc}</p>
                {i < steps.length - 1 && (
                  <div className="lg:hidden flex justify-center my-4">
                    <ArrowDown className="w-5 h-5 text-[#6366F1]/40" />
                  </div>
                )}
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  AI Showcase                                                         */
/* ------------------------------------------------------------------ */
function AIShowcase() {
  const [activeDemo, setActiveDemo] = useState(0);
  const demos = [
    {
      title: 'Blood Report Analysis',
      messages: [
        { role: 'user', text: 'Explain my blood report.' },
        { role: 'ai', text: 'Your Vitamin D level appears lower than the typical reference range. Consider discussing supplementation and lifestyle changes with your doctor. This summary is for educational purposes only.' },
      ],
    },
    {
      title: 'Medicine Interaction',
      messages: [
        { role: 'user', text: 'Can these medicines usually be taken together?' },
        { role: 'ai', text: 'Here are common considerations and precautions. Always consult your healthcare provider before combining medications. Some combinations may require timing adjustments or dietary changes.' },
      ],
    },
  ];

  return (
    <section id="ai-demo" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">AI in Action</h2>
          <p className="text-[#94A3B8] max-w-xl mx-auto">See how SanjeevOne, your AI health companion, provides intelligent, personalized guidance.</p>
        </FadeIn>
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <FadeIn>
            <div className="flex gap-3 mb-6">
              {demos.map((d, i) => (
                <button
                  key={i}
                  onClick={() => setActiveDemo(i)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeDemo === i
                      ? 'bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white shadow-lg'
                      : 'bg-[#1E293B]/60 text-[#94A3B8] border border-[#1E293B] hover:border-[#6366F1]/30'
                  }`}
                >
                  {d.title}
                </button>
              ))}
            </div>
            <div className="glass-card p-6 space-y-4 max-h-[500px] overflow-y-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDemo}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-4"
                >
                  {demos[activeDemo].messages.map((msg, j) => (
                    <div key={j} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      {msg.role === 'ai' && (
                        <div className="w-8 h-8 rounded-lg gradient-avatar-purple flex items-center justify-center shrink-0 mt-1">
                          <Bot className="w-4 h-4 text-white" />
                        </div>
                      )}
                      <div className={`max-w-[85%] px-4 py-3 rounded-xl text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white'
                          : 'bg-[#1E293B]/60 border border-[#1E293B] text-[#E2E8F0]'
                      }`}>
                        {msg.text}
                      </div>
                      {msg.role === 'user' && (
                        <div className="w-8 h-8 rounded-lg gradient-avatar flex items-center justify-center shrink-0 mt-1">
                          <UserIcon className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </FadeIn>
          <FadeIn delay={0.2}>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#A78BFA]/10 to-[#8B5CF6]/10 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-[#A78BFA]" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">SanjeevOne AI</h3>
                  <p className="text-sm text-[#94A3B8]">Your 24/7 Health Companion</p>
                </div>
              </div>
              <div className="space-y-4">
                {[
                  { icon: Brain, text: 'Analyzes blood reports and explains results in plain language' },
                  { icon: Shield, text: 'Checks medicine interactions for safer medication management' },
                  { icon: Heart, text: 'Provides personalized health tips based on your profile' },
                  { icon: MessageSquare, text: 'Answers any health-related questions with empathy and clarity' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-[#1E293B]/40 border border-[#1E293B]/60">
                    <item.icon className="w-5 h-5 text-[#818CF8] shrink-0 mt-0.5" />
                    <p className="text-sm text-[#94A3B8]">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Emergency Scenario                                                  */
/* ------------------------------------------------------------------ */
function EmergencyScenario() {
  return (
    <section className="py-24 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-[#EF4444]/5 via-transparent to-transparent" />
      <div className="max-w-7xl mx-auto px-6 relative">
        <FadeIn className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#EF4444]/30 bg-[#EF4444]/10 text-[#F87171] text-sm font-medium mb-6">
            <AlertTriangle className="w-4 h-4" />
            <span>Every Second Matters</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Emergency Access in Seconds</h2>
          <p className="text-[#94A3B8] max-w-2xl mx-auto">
            When a patient becomes unconscious, healthcare professionals can scan their QR code or enter the Patient ID to instantly access life-critical information.
          </p>
        </FadeIn>
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { icon: Droplet, label: 'Blood Group', value: 'A+', color: 'text-[#EF4444]' },
            { icon: Shield, label: 'Allergies', value: 'Penicillin', color: 'text-[#F59E0B]' },
            { icon: Pill, label: 'Current Medicines', value: 'Metformin', color: 'text-[#14B8A6]' },
            { icon: Phone, label: 'Emergency Contacts', value: '+1 555 0123', color: 'text-[#818CF8]' },
            { icon: Brain, label: 'AI Health Summary', value: 'Diabetes', color: 'text-[#A78BFA]' },
          ].map((item, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <div className="glass-card p-5 text-center h-full border-[#EF4444]/10 hover:border-[#EF4444]/30 transition-all">
                <div className={`w-12 h-12 mx-auto rounded-xl bg-gradient-to-br from-[#EF4444]/10 to-[#F87171]/10 flex items-center justify-center mb-3`}>
                  <item.icon className={`w-6 h-6 ${item.color}`} />
                </div>
                <p className="text-xs text-[#64748B] mb-1">{item.label}</p>
                <p className="text-sm font-bold text-white">{item.value}</p>
              </div>
            </FadeIn>
          ))}
        </div>
        <FadeIn delay={0.3} className="mt-10 text-center">
          <div className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#EF4444]/20 bg-[#EF4444]/5 text-[#F87171] text-sm font-medium">
            <Zap className="w-4 h-4" />
            Technology that helps save valuable time when it matters most.
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Droplet icon (not in lucide) substitute                             */
/* ------------------------------------------------------------------ */
function Droplet(props: any) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4.1-4-6.5c-.5 2.4-2 5-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Security                                                            */
/* ------------------------------------------------------------------ */
function Security() {
  const badges = [
    { icon: Lock, label: 'End-to-End Encryption' },
    { icon: Shield, label: 'JWT Authentication' },
    { icon: EyeOff, label: 'Protected Medical Records' },
    { icon: Fingerprint, label: 'Secure Patient IDs' },
    { icon: BadgeCheck, label: 'Role-Based Access' },
    { icon: Server, label: 'Private AI Processing' },
  ];

  return (
    <section id="security" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Your Data, Your Privacy</h2>
          <p className="text-[#94A3B8] max-w-xl mx-auto">Enterprise-grade security at every layer. Your health data is protected with industry-leading standards.</p>
        </FadeIn>
        <StaggerContainer className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {badges.map((b, i) => (
            <StaggerItem key={i}>
              <div className="glass-card p-6 text-center group hover:border-[#6366F1]/20 transition-all">
                <div className="w-14 h-14 mx-auto rounded-xl bg-gradient-to-br from-[#6366F1]/10 to-[#14B8A6]/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <b.icon className="w-7 h-7 text-[#818CF8]" />
                </div>
                <p className="text-sm font-semibold text-white">{b.label}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Testimonials                                                        */
/* ------------------------------------------------------------------ */
function Testimonials() {
  const testimonials = [
    {
      role: 'Patient',
      name: 'Sarah Mitchell',
      text: 'MediGuardian AI helped me understand my blood report in minutes. I no longer feel confused when the doctor explains complex results.',
      avatar: 'SM',
      gradient: 'from-[#6366F1] to-[#4F46E5]',
    },
    {
      role: 'Doctor',
      name: 'Dr. Arjun Patel',
      text: 'The QR-based patient access system is revolutionary. In emergency situations, I can instantly access critical allergies and medication history.',
      avatar: 'AP',
      gradient: 'from-[#14B8A6] to-[#0D9488]',
    },
    {
      role: 'Caregiver',
      name: 'Robert Chen',
      text: 'The caregiver alerts give me peace of mind. When my father misses important medicines, I get notified immediately.',
      avatar: 'RC',
      gradient: 'from-[#F472B6] to-[#EC4899]',
    },
  ];

  return (
    <section className="py-24 relative">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Trusted by Patients, Doctors, and Caregivers</h2>
          <p className="text-[#94A3B8] max-w-xl mx-auto">Real stories from people who transformed their healthcare experience.</p>
        </FadeIn>
        <StaggerContainer className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <StaggerItem key={i}>
              <div className="glass-card p-6 h-full flex flex-col">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${t.gradient} flex items-center justify-center text-white font-bold text-sm`}>
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-[#64748B]">{t.role}</p>
                  </div>
                </div>
                <p className="text-sm text-[#94A3B8] leading-relaxed flex-1">"{t.text}"</p>
                <div className="flex gap-1 mt-4">
                  {[1, 2, 3, 4, 5].map(s => (
                    <div key={s} className="w-4 h-4 rounded-full bg-gradient-to-br from-[#FBBF24] to-[#F59E0B]" />
                  ))}
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Future Roadmap                                                      */
/* ------------------------------------------------------------------ */
function Roadmap() {
  const items = [
    { icon: Watch, title: 'Wearable Device Integration', desc: 'Sync data from Apple Watch, Fitbit, and other health devices.' },
    { icon: Landmark, title: 'Hospital Integration', desc: 'Direct data sharing with partnered hospitals and clinics.' },
    { icon: WatchIcon, title: 'Smartwatch Medicine Alerts', desc: 'Get haptic reminders on your smartwatch for critical doses.' },
    { icon: Mic, title: 'Voice Assistant', desc: 'Ask SanjeevOne health questions using voice commands.' },
    { icon: Users, title: 'Family Health Dashboard', desc: 'Monitor the health of family members from a single dashboard.' },
    { icon: TrendingUp, title: 'Predictive AI Health Insights', desc: 'AI predicts potential health risks based on your data trends.' },
  ];

  return (
    <section className="py-24 relative">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Future Roadmap</h2>
          <p className="text-[#94A3B8] max-w-xl mx-auto">We are continuously building the future of healthcare technology.</p>
        </FadeIn>
        <div className="relative">
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-[#6366F1]/40 via-[#14B8A6]/40 to-[#A78BFA]/40 hidden md:block" />
          <div className="space-y-8">
            {items.map((item, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <div className={`flex items-center gap-6 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                  <div className={`flex-1 ${i % 2 === 0 ? 'md:text-right' : 'md:text-left'}`}>
                    <div className="glass-card p-5 inline-block text-left md:max-w-sm">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6366F1]/10 to-[#14B8A6]/10 flex items-center justify-center">
                          <item.icon className="w-4 h-4 text-[#818CF8]" />
                        </div>
                        <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                      </div>
                      <p className="text-xs text-[#94A3B8]">{item.desc}</p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6366F1] to-[#14B8A6] flex items-center justify-center text-white font-bold text-xs shrink-0 z-10 border-4 border-[#0F172A]">
                    {i + 1}
                  </div>
                  <div className="flex-1 hidden md:block" />
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Final CTA                                                           */
/* ------------------------------------------------------------------ */
function FinalCTA() {
  const navigate = useNavigate();
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-[#6366F1]/10 via-[#14B8A6]/10 to-[#A78BFA]/10" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#6366F1]/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#14B8A6]/20 rounded-full blur-3xl" />
      <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
        <FadeIn>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6 leading-tight">
            Take Control of Your Health{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#6366F1] to-[#14B8A6]">Today.</span>
          </h2>
          <p className="text-lg text-[#94A3B8] mb-10 leading-relaxed">
            Manage your health records, understand your medicines, receive intelligent reminders, and stay prepared for emergencies with one secure platform.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate('/role')}
              className="group px-8 py-4 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white font-semibold text-base shadow-xl shadow-[#6366F1]/20 hover:shadow-[#6366F1]/40 transition-all flex items-center gap-2"
            >
              Get Started
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => toast.info('Demo video not developed yet. Coming soon!')}
              className="px-8 py-4 rounded-xl border border-[#1E293B] text-[#94A3B8] font-semibold text-base hover:border-[#6366F1]/40 hover:text-white transition-all flex items-center gap-2"
            >
              Watch Demo
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Footer                                                              */
/* ------------------------------------------------------------------ */
function Footer() {
  return (
    <footer className="border-t border-[#1E293B] py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-10 mb-10">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#14B8A6] flex items-center justify-center">
                <Heart className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold text-white">MediGuardian AI</span>
            </div>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Next-generation healthcare powered by AI. Secure, intelligent, and accessible.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Product</h4>
            <div className="space-y-3">
              {['Features', 'Security', 'AI Assistant', 'Emergency QR'].map(l => (
                <a key={l} href="#" className="block text-sm text-[#94A3B8] hover:text-white transition-colors">{l}</a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Company</h4>
            <div className="space-y-3">
              {['About', 'Privacy', 'Terms', 'Contact'].map(l => (
                <a key={l} href="#" className="block text-sm text-[#94A3B8] hover:text-white transition-colors">{l}</a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Connect</h4>
            <div className="flex gap-3">
              <a href="#" className="w-10 h-10 rounded-xl bg-[#1E293B] flex items-center justify-center text-[#94A3B8] hover:text-white hover:bg-[#1E293B]/80 transition-all">
                <Github className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-xl bg-[#1E293B] flex items-center justify-center text-[#94A3B8] hover:text-white hover:bg-[#1E293B]/80 transition-all">
                <Mail className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-xl bg-[#1E293B] flex items-center justify-center text-[#94A3B8] hover:text-white hover:bg-[#1E293B]/80 transition-all">
                <ExternalLink className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-[#1E293B] pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#64748B]">Hackathon Project</p>
          <p className="text-xs text-[#64748B]">Made with <span className="text-[#F472B6]">love</span> using React, Vite, Supabase, and Groq AI</p>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Landing Page component                                         */
/* ------------------------------------------------------------------ */
export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0F172A] text-white overflow-x-hidden">
      <Navbar />
      <Hero />
      <TrustIndicators />
      <Comparison />
      <Features />
      <HowItWorks />
      <AIShowcase />
      <EmergencyScenario />
      <Security />
      <Testimonials />
      <Roadmap />
      <FinalCTA />
      <Footer />
    </div>
  );
}
