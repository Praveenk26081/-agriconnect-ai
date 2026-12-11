import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { api, isApiConfigured } from '../services/api';

export interface RegisterData {
  full_name: string;
  email: string;
  password: string;
  phone?: string;
  role: UserRole;
  state?: string;
  district?: string;
  taluk?: string;
  village?: string;
  preferred_language?: string;
  farm_size_acres?: number;
  soil_type?: string;
  primary_crops?: string[];
  skills?: string[];
  daily_wage?: number;
  company_name?: string;
  business_name?: string;
  specialization?: string;
  qualification?: string;
  livestock_types?: string[];
}

export interface OnboardingData {
  role: UserRole;
  state: string;
  district: string;
  taluk?: string;
  village?: string;
  preferred_language: string;
  farm_size_acres?: number;
  soil_type?: string;
  primary_crops?: string[];
  skills?: string[];
  daily_wage?: number;
  company_name?: string;
  specialization?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  isOnboardingOpen: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  updateProfile: (data: Partial<UserProfile>) => Promise<{ success: boolean; error?: string }>;
  completeOnboarding: (data: OnboardingData) => Promise<{ success: boolean; error?: string }>;
  setIsOnboardingOpen: (open: boolean) => void;
}

export const generateAgriConnectID = (roleType: UserRole) => {
  const prefixMap: Record<UserRole, string> = {
    farmer: 'AC-FAR',
    labour: 'AC-LAB',
    buyer: 'AC-BUY',
    trader: 'AC-TRD',
    seller: 'AC-SEL',
    agriculture_expert: 'AC-EXP',
    veterinarian: 'AC-VET',
    equipment_owner: 'AC-EQP',
    transport_provider: 'AC-TRP',
    animal_seller: 'AC-ANI',
    admin: 'AC-ADM',
  };
  const prefix = prefixMap[roleType] || 'AC-FAR';
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-ERD-${rand}`;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_USER_KEY = 'agri_active_user';
const STORAGE_TOKEN_KEY = 'agri_token';
const ACCOUNTS_STORAGE_KEY = 'agri_registered_accounts_v2';
const SESSIONS_STORAGE_KEY = 'agri_active_sessions_v2';

interface StoredAccount {
  profile: UserProfile;
  saltHex: string;
  hashHex: string;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const buf = new ArrayBuffer(hex.length / 2);
  const arr = new Uint8Array(buf);
  for (let i = 0; i < arr.length; i++) {
    arr[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return arr;
}

async function hashPasswordPBKDF2(password: string, saltHex: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToBytes(saltHex),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return bytesToHex(new Uint8Array(digest));
}

function readAccountsMap(): Record<string, StoredAccount> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeAccountsMap(map: Record<string, StoredAccount>) {
  localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(map));
}

function readSessionsMap(): Record<string, { userId: string; expiresAt: number }> {
  try {
    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeSessionsMap(map: Record<string, { userId: string; expiresAt: number }>) {
  localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(map));
}

function readStoredSession(): UserProfile | null {
  try {
    const token = localStorage.getItem(STORAGE_TOKEN_KEY);
    const saved = localStorage.getItem(STORAGE_USER_KEY);
    if (!token || !saved) {
      return null;
    }
    const parsed = JSON.parse(saved) as UserProfile;
    if (!parsed || !parsed.id || !parsed.email || !parsed.role) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => readStoredSession());
  const [role, setRoleState] = useState<UserRole>(() => readStoredSession()?.role || 'farmer');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  const persistSession = (profile: UserProfile | null, token?: string | null) => {
    if (profile && token) {
      localStorage.setItem(STORAGE_TOKEN_KEY, token);
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(profile));
      setUser(profile);
      setRoleState(profile.role);
    } else if (profile && localStorage.getItem(STORAGE_TOKEN_KEY)) {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(profile));
      setUser(profile);
      setRoleState(profile.role);
    } else {
      localStorage.removeItem(STORAGE_TOKEN_KEY);
      localStorage.removeItem(STORAGE_USER_KEY);
      setUser(null);
      setRoleState('farmer');
    }
  };

  useEffect(() => {
    let active = true;

    const verifyExistingSession = async () => {
      try {
        if (isSupabaseConfigured && supabase) {
          const { data } = await supabase.auth.getSession();
          const session = data?.session;
          if (session?.user && active) {
            const u = session.user;
            const meta = u.user_metadata || {};
            const profile: UserProfile = {
              id: u.id,
              full_name: meta.full_name || meta.name || u.email?.split('@')[0] || 'Member',
              email: u.email || '',
              phone: meta.phone,
              role: (meta.role as UserRole) || 'farmer',
              agriconnect_id: meta.agriconnect_id || generateAgriConnectID((meta.role as UserRole) || 'farmer'),
              state: meta.state,
              district: meta.district,
              preferred_language: meta.preferred_language || 'en',
              avatar_url: meta.avatar_url || meta.picture,
              is_verified: Boolean(meta.role && meta.agriconnect_id),
            };
            persistSession(profile, session.access_token);
            setIsOnboardingOpen(!meta.role || !meta.agriconnect_id);
            setIsLoading(false);
            return;
          }
        }

        const existingToken = localStorage.getItem(STORAGE_TOKEN_KEY);
        if (existingToken && isApiConfigured) {
          try {
            const res = await api.get('/auth/profile');
            if (res.data && active) {
              const p = res.data;
              const profile: UserProfile = {
                id: p.id,
                full_name: p.full_name || p.email?.split('@')[0] || 'Member',
                email: p.email,
                phone: p.phone,
                role: p.role as UserRole,
                agriconnect_id: p.agriconnect_id || generateAgriConnectID(p.role as UserRole),
                location_city: p.location_city,
                location_state: p.location_state,
                district: p.location_city,
                state: p.location_state,
                preferred_language: p.preferred_language || 'en',
                avatar_url: p.avatar_url,
                bio: p.bio,
                is_verified: true,
              };
              persistSession(profile, existingToken);
            }
          } catch {
            if (active) persistSession(null, null);
          }
        } else if (existingToken && !isSupabaseConfigured && !isApiConfigured) {
          // Verify token digest against issued session registry (reject forged/spoofed tokens)
          const tokenDigest = await sha256Hex(existingToken);
          const sessions = readSessionsMap();
          const sess = sessions[tokenDigest];
          const storedUser = readStoredSession();
          if (!sess || !storedUser || sess.userId !== storedUser.id || Date.now() > sess.expiresAt) {
            if (active) persistSession(null, null);
          }
        } else if (!existingToken && active) {
          persistSession(null, null);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    verifyExistingSession();

    if (!isSupabaseConfigured || !supabase) {
      return () => {
        active = false;
      };
    }

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        persistSession(null, null);
        return;
      }
      if (session?.user) {
        const u = session.user;
        const meta = u.user_metadata || {};
        const roleVal = (meta.role as UserRole) || 'farmer';
        const profile: UserProfile = {
          id: u.id,
          full_name: meta.full_name || meta.name || u.email?.split('@')[0] || 'Member',
          email: u.email || '',
          phone: meta.phone,
          role: roleVal,
          agriconnect_id: meta.agriconnect_id || generateAgriConnectID(roleVal),
          state: meta.state,
          district: meta.district,
          preferred_language: meta.preferred_language || 'en',
          avatar_url: meta.avatar_url || meta.picture,
          is_verified: Boolean(meta.role && meta.agriconnect_id),
        };
        persistSession(profile, session.access_token);
        setIsOnboardingOpen(!meta.role || !meta.agriconnect_id);
      }
    });

    return () => {
      active = false;
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { success: false, error: 'Email and password are required.' };
    }

    setIsLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error || !data.user || !data.session) {
          persistSession(null, null);
          return { success: false, error: error?.message || 'Invalid email or password.' };
        }
        const meta = data.user.user_metadata || {};
        const userRole = (meta.role as UserRole) || 'farmer';
        const profile: UserProfile = {
          id: data.user.id,
          full_name: meta.full_name || cleanEmail.split('@')[0],
          email: data.user.email || cleanEmail,
          phone: meta.phone,
          role: userRole,
          agriconnect_id: meta.agriconnect_id || generateAgriConnectID(userRole),
          state: meta.state,
          district: meta.district,
          preferred_language: meta.preferred_language || 'en',
          avatar_url: meta.avatar_url,
          is_verified: true,
        };
        persistSession(profile, data.session.access_token);
        return { success: true };
      }

      if (isApiConfigured) {
        const loginRes = await api.post('/auth/login', { email: cleanEmail, password });
        const token = loginRes.data?.access_token;
        if (!token) {
          return { success: false, error: 'Server did not issue an authentication token.' };
        }
        localStorage.setItem(STORAGE_TOKEN_KEY, token);
        const profileRes = await api.get('/auth/profile');
        const p = profileRes.data;
        const userRole = (p.role as UserRole) || 'farmer';
        const profile: UserProfile = {
          id: p.id,
          full_name: p.full_name || cleanEmail.split('@')[0],
          email: p.email || cleanEmail,
          phone: p.phone,
          role: userRole,
          agriconnect_id: p.agriconnect_id || generateAgriConnectID(userRole),
          location_city: p.location_city,
          location_state: p.location_state,
          district: p.location_city,
          state: p.location_state,
          preferred_language: p.preferred_language || 'en',
          avatar_url: p.avatar_url,
          bio: p.bio,
          is_verified: true,
        };
        persistSession(profile, token);
        return { success: true };
      }

      // Serverless static deployment (GitHub Pages without remote VITE_API_URL / Supabase):
      // Strict PBKDF2-SHA256 verification against registered accounts (zero default/demo users).
      const accounts = readAccountsMap();
      const account = accounts[cleanEmail];
      if (!account) {
        persistSession(null, null);
        return {
          success: false,
          error: 'Invalid email or password. Please register an account first if you are new.',
        };
      }

      const candidateHash = await hashPasswordPBKDF2(password, account.saltHex);
      if (candidateHash !== account.hashHex) {
        persistSession(null, null);
        return { success: false, error: 'Invalid email or password.' };
      }

      const rawBytes = new Uint8Array(32);
      window.crypto.getRandomValues(rawBytes);
      const sessionToken = bytesToHex(rawBytes);
      const tokenDigest = await sha256Hex(sessionToken);

      const sessions = readSessionsMap();
      sessions[tokenDigest] = {
        userId: account.profile.id,
        expiresAt: Date.now() + 24 * 60 * 60 * 1000,
      };
      writeSessionsMap(sessions);

      persistSession(account.profile, sessionToken);
      return { success: true };
    } catch (err: any) {
      persistSession(null, null);
      const detail = err?.response?.data?.detail || err?.message || 'Authentication failed.';
      return { success: false, error: detail };
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Google OAuth is available when Supabase environment variables are configured.',
      };
    }
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + import.meta.env.BASE_URL + 'dashboard',
        },
      });
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Google authentication failed.' };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterData) => {
    const cleanEmail = data.email.trim().toLowerCase();
    if (!data.password || data.password.length < 8) {
      return { success: false, error: 'Password must be at least 8 characters long.' };
    }

    const safeRole: UserRole = data.role === 'admin' ? 'farmer' : data.role;

    setIsLoading(true);
    try {
      const generatedId = generateAgriConnectID(safeRole);

      if (isSupabaseConfigured && supabase) {
        const { data: sbData, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: data.password,
          options: {
            data: {
              full_name: data.full_name,
              role: safeRole,
              phone: data.phone,
              agriconnect_id: generatedId,
              state: data.state || '',
              district: data.district || '',
              preferred_language: data.preferred_language || 'en',
            },
          },
        });
        if (error || !sbData.user) {
          return { success: false, error: error?.message || 'Registration failed.' };
        }
        if (sbData.session) {
          const newUser: UserProfile = {
            id: sbData.user.id,
            full_name: data.full_name,
            email: cleanEmail,
            phone: data.phone,
            role: safeRole,
            agriconnect_id: generatedId,
            state: data.state,
            district: data.district,
            taluk: data.taluk,
            village: data.village,
            preferred_language: data.preferred_language || 'en',
            is_verified: true,
          };
          persistSession(newUser, sbData.session.access_token);
        }
        return { success: true };
      }

      if (isApiConfigured) {
        await api.post('/auth/register', {
          full_name: data.full_name,
          email: cleanEmail,
          password: data.password,
          phone: data.phone || null,
          role: safeRole,
          location_city: data.district || null,
          location_state: data.state || null,
        });
        return await login(cleanEmail, data.password);
      }

      // Serverless static Web Crypto registration (PBKDF2 salted password digest)
      const accounts = readAccountsMap();
      if (accounts[cleanEmail]) {
        return { success: false, error: 'An account with this email already exists.' };
      }

      const saltBytes = new Uint8Array(16);
      window.crypto.getRandomValues(saltBytes);
      const saltHex = bytesToHex(saltBytes);
      const hashHex = await hashPasswordPBKDF2(data.password, saltHex);

      const newProfile: UserProfile = {
        id: 'usr-' + bytesToHex(window.crypto.getRandomValues(new Uint8Array(8))),
        full_name: data.full_name.trim(),
        email: cleanEmail,
        phone: data.phone,
        role: safeRole,
        agriconnect_id: generatedId,
        state: data.state,
        district: data.district,
        location_city: data.district,
        location_state: data.state,
        taluk: data.taluk,
        village: data.village,
        preferred_language: data.preferred_language || 'en',
        farm_size_acres: data.farm_size_acres,
        soil_type: data.soil_type,
        primary_crops: data.primary_crops,
        skills: data.skills,
        daily_wage: data.daily_wage,
        company_name: data.company_name,
        business_name: data.business_name,
        specialization: data.specialization,
        qualification: data.qualification,
        livestock_types: data.livestock_types,
        is_verified: true,
      };

      accounts[cleanEmail] = { profile: newProfile, saltHex, hashHex };
      writeAccountsMap(accounts);

      return await login(cleanEmail, data.password);
    } catch (err: any) {
      const detail = err?.response?.data?.detail || err?.message || 'Registration failed.';
      return { success: false, error: detail };
    } finally {
      setIsLoading(false);
    }
  };

  const completeOnboarding = async (data: OnboardingData) => {
    if (!user) return { success: false, error: 'Not authenticated.' };
    const generatedId = user.agriconnect_id || generateAgriConnectID(user.role);
    const updatedUser: UserProfile = {
      ...user,
      state: data.state,
      district: data.district,
      location_city: data.district,
      location_state: data.state,
      taluk: data.taluk,
      village: data.village,
      preferred_language: data.preferred_language,
      agriconnect_id: generatedId,
      farm_size_acres: data.farm_size_acres,
      soil_type: data.soil_type,
      primary_crops: data.primary_crops,
      skills: data.skills,
      daily_wage: data.daily_wage,
      company_name: data.company_name,
      specialization: data.specialization,
      is_verified: true,
    };

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({
        data: {
          agriconnect_id: generatedId,
          state: data.state,
          district: data.district,
          preferred_language: data.preferred_language,
        },
      });
      if (error) {
        return { success: false, error: error.message };
      }
    }

    persistSession(updatedUser);
    setIsOnboardingOpen(false);
    return { success: true };
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem(STORAGE_TOKEN_KEY);
      if (token && !isSupabaseConfigured && !isApiConfigured) {
        const digest = await sha256Hex(token);
        const sessions = readSessionsMap();
        delete sessions[digest];
        writeSessionsMap(sessions);
      }
      if (isSupabaseConfigured && supabase) {
        await supabase.auth.signOut();
      }
    } catch {
      // Clear local session regardless
    }
    persistSession(null, null);
    setIsLoading(false);
  };

  const resetPassword = async (email: string) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Email password recovery requires Supabase email configuration.',
      };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!user) {
      return { success: false, error: 'Authentication required.' };
    }
    const { role: _ignoredRole, ...safeUpdates } = data;
    const updated = { ...user, ...safeUpdates };

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: updated.full_name,
          phone: updated.phone,
          state: updated.state,
          district: updated.district,
          preferred_language: updated.preferred_language,
        },
      });
      if (error) {
        return { success: false, error: error.message };
      }
    } else if (isApiConfigured) {
      try {
        await api.put('/auth/profile', {
          full_name: updated.full_name,
          phone: updated.phone,
          location_city: updated.district || updated.location_city,
          location_state: updated.state || updated.location_state,
          bio: updated.bio,
        });
      } catch (err: any) {
        return { success: false, error: err?.response?.data?.detail || 'Failed to save profile to server.' };
      }
    } else {
      const accounts = readAccountsMap();
      if (accounts[user.email.toLowerCase()]) {
        accounts[user.email.toLowerCase()].profile = updated;
        writeAccountsMap(accounts);
      }
    }

    persistSession(updated);
    return { success: true };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated: Boolean(user && localStorage.getItem(STORAGE_TOKEN_KEY)),
        isLoading,
        isOnboardingOpen,
        login,
        loginWithGoogle,
        register,
        logout,
        resetPassword,
        updateProfile,
        completeOnboarding,
        setIsOnboardingOpen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
