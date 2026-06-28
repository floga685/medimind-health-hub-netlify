import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { supabase, type Profile } from '@/lib/supabase';

type AuthContextType = {
  user: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, role: 'patient' | 'doctor', fullName: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  async function refreshProfile() {
    const { data: session } = await supabase.auth.getSession();
    if (session.session?.user) {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.session.user.id)
        .single();
      if (data) setUser(data as Profile);
    } else {
      setUser(null);
    }
  }

  useEffect(() => {
    refreshProfile().then(() => setLoading(false));

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      (async () => {
        await refreshProfile();
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (!error) await refreshProfile();
    return { error };
  }

  async function signUp(email: string, password: string, role: 'patient' | 'doctor', fullName: string) {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { role, full_name: fullName },
      },
    });

    if (authError) return { error: authError };
    if (authData.user) {
      const { error: profileError } = await supabase.from('profiles').insert({
        id: authData.user.id,
        role,
        full_name: fullName,
        email,
      });
      if (profileError) return { error: profileError };

      if (role === 'patient') {
        await supabase.from('patient_details').insert({ id: authData.user.id });
      } else {
        await supabase.from('doctor_details').insert({
          id: authData.user.id,
          hospital_name: '',
          specialization: '',
          medical_reg_number: '',
        });
      }
    }
    return { error: null };
  }

  async function signOut() {
    await supabase.auth.signOut();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
