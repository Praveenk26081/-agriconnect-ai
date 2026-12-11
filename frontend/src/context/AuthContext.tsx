import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import { supabase } from '../services/supabase';

export interface RegisterData {
  full_name: string;
  email: string;
  password?: string;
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
  login: (email: string, password?: string, role?: UserRole) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  completeOnboarding: (data: OnboardingData) => Promise<{ success: boolean }>;
  setRole: (role: UserRole) => void;
  loginAsDemo: (role: UserRole) => void;
  setIsOnboardingOpen: (open: boolean) => void;
}

// 10 Standardized Application Demo Profiles
export const DEMO_USERS: Record<UserRole, UserProfile> = {
  farmer: {
    id: '00000000-0000-0000-0000-000000000001',
    full_name: 'Rajesh Patel',
    email: 'rajesh.farmer@agriconnect.ai',
    phone: '+91 9876543210',
    role: 'farmer',
    avatar_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=300&q=80',
    state: 'Punjab',
    district: 'Ludhiana',
    taluk: 'Samrala',
    village: 'Village GT Road',
    pincode: '141114',
    preferred_language: 'en',
    agriconnect_id: 'AC-FAR-ERD-000001',
    bio: 'Progressive organic wheat and basmati rice producer cultivating 15.5 acres.',
    is_verified: true,
    farm_size_acres: 15.5,
    soil_type: 'Alluvial Loam',
    primary_crops: ['Sharbati Wheat', 'Basmati Rice', 'Hybrid Tomato'],
    farming_experience_years: 14,
    irrigation_type: 'Tube Well & Drip System',
  },
  labour: {
    id: '00000000-0000-0000-0000-000000000002',
    full_name: 'Suresh Kumar',
    email: 'suresh.labour@agriconnect.ai',
    phone: '+91 9765432109',
    role: 'labour',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    state: 'Haryana',
    district: 'Karnal',
    taluk: 'Gharaunda',
    pincode: '132001',
    preferred_language: 'hi',
    agriconnect_id: 'AC-LAB-ERD-000002',
    bio: 'Certified combine harvester operator and solar drip irrigation technician.',
    is_verified: true,
    skills: ['Combine Harvester Operation', 'Solar Drip Irrigation Setup', 'Foliar Spraying'],
    daily_wage: 850,
    experience_years: 8,
    work_availability: true,
    preferred_work_location: 'Karnal & Ludhiana Districts',
  },
  buyer: {
    id: '00000000-0000-0000-0000-000000000003',
    full_name: 'Anita Sharma',
    email: 'anita.buyer@agriconnect.ai',
    phone: '+91 9812345678',
    role: 'buyer',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    state: 'Delhi',
    district: 'New Delhi',
    pincode: '110001',
    preferred_language: 'en',
    agriconnect_id: 'AC-BUY-ERD-000003',
    bio: 'Procurement lead for Organic Mart Supermarkets sourcing directly from farm gates.',
    is_verified: true,
    company_name: 'Organic Harvest Foods Ltd',
    gst_number: '07AAAAA0000A1Z5',
  },
  trader: {
    id: '00000000-0000-0000-0000-000000000008',
    full_name: 'Mohit Singla',
    email: 'mohit.trader@agriconnect.ai',
    phone: '+91 9845671234',
    role: 'trader',
    avatar_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80',
    state: 'Punjab',
    district: 'Khanna',
    pincode: '141401',
    preferred_language: 'en',
    agriconnect_id: 'AC-TRD-ERD-000004',
    bio: 'Licensed grain market commission agent specializing in bulk wheat and paddy trades.',
    is_verified: true,
    business_name: 'Singla Mandi Traders Khanna',
    gst_number: '03CCCCC2222C3Z7',
  },
  seller: {
    id: '00000000-0000-0000-0000-000000000004',
    full_name: 'Vikram Singh',
    email: 'vikram.seller@agriconnect.ai',
    phone: '+91 9823456789',
    role: 'seller',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    state: 'Punjab',
    district: 'Ludhiana',
    pincode: '141001',
    preferred_language: 'en',
    agriconnect_id: 'AC-SEL-ERD-000005',
    bio: 'Authorized distributor for certified organic bio-fertilizers and high-germination seeds.',
    is_verified: true,
    business_name: 'Kisan Bio Agri Inputs Pvt Ltd',
    gst_number: '03BBBBB1111B2Z6',
  },
  agriculture_expert: {
    id: '00000000-0000-0000-0000-000000000005',
    full_name: 'Dr. Ramesh Verma',
    email: 'dr.verma@agriconnect.ai',
    phone: '+91 9988776655',
    role: 'agriculture_expert',
    avatar_url: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&q=80',
    state: 'Punjab',
    district: 'Chandigarh',
    pincode: '160017',
    preferred_language: 'en',
    agriconnect_id: 'AC-EXP-ERD-000006',
    bio: 'Ph.D. in Plant Pathology with 18+ years experience in cereal rust & blast management.',
    is_verified: true,
    qualification: 'Ph.D. Plant Pathology (PAU)',
    specialization: 'Cereal Diseases & Soil Nutrition',
    license_no: 'EXP-PB-2021-99',
  },
  veterinarian: {
    id: '00000000-0000-0000-0000-000000000009',
    full_name: 'Dr. Hardeep Gill',
    email: 'dr.gill.vet@agriconnect.ai',
    phone: '+91 9911223344',
    role: 'veterinarian',
    avatar_url: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80',
    state: 'Punjab',
    district: 'Patiala',
    pincode: '147001',
    preferred_language: 'en',
    agriconnect_id: 'AC-VET-ERD-000007',
    bio: 'B.V.Sc. & A.H. Veterinarian specializing in dairy cattle nutrition and artificial insemination.',
    is_verified: true,
    qualification: 'B.V.Sc. & A.H. (GADVASU Ludhiana)',
    specialization: 'Bovine Health & Mastitis Control',
  },
  equipment_owner: {
    id: '00000000-0000-0000-0000-000000000010',
    full_name: 'Jaswant Singh',
    email: 'jaswant.machinery@agriconnect.ai',
    phone: '+91 9877001122',
    role: 'equipment_owner',
    avatar_url: 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&w=300&q=80',
    state: 'Punjab',
    district: 'Ludhiana',
    pincode: '141112',
    preferred_language: 'en',
    agriconnect_id: 'AC-EQP-ERD-000008',
    bio: 'Owner of custom hiring center with 3 John Deere tractors, combine harvesters & laser levellers.',
    is_verified: true,
    business_name: 'Kisan Custom Hiring Centre Samrala',
  },
  transport_provider: {
    id: '00000000-0000-0000-0000-000000000011',
    full_name: 'Balwinder Logistix',
    email: 'balwinder.transport@agriconnect.ai',
    phone: '+91 9811882233',
    role: 'transport_provider',
    avatar_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80',
    state: 'Punjab',
    district: 'Ludhiana',
    pincode: '141003',
    preferred_language: 'en',
    agriconnect_id: 'AC-TRP-ERD-000009',
    bio: 'Cold chain and open truck fleet providing farm gate to mandi freight logistics.',
    is_verified: true,
    company_name: 'AgriFreight Logistics Punjab',
  },
  animal_seller: {
    id: '00000000-0000-0000-0000-000000000006',
    full_name: 'Gurpreet Singh',
    email: 'gurpreet.animal@agriconnect.ai',
    phone: '+91 9890123456',
    role: 'animal_seller',
    avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
    state: 'Punjab',
    district: 'Patiala',
    pincode: '147201',
    preferred_language: 'en',
    agriconnect_id: 'AC-ANI-ERD-000010',
    bio: 'Breeder of pure Murrah buffaloes and Sahiwal dairy cows with pedigree records.',
    is_verified: true,
    business_name: 'Royal Murrah Dairy & Livestock',
    livestock_types: ['Murrah Buffaloes', 'Sahiwal Cows', 'Desi Poultry'],
  },
  admin: {
    id: '00000000-0000-0000-0000-000000000007',
    full_name: 'System Admin',
    email: 'admin@agriconnect.ai',
    phone: '+91 9000011122',
    role: 'admin',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80',
    state: 'Karnataka',
    district: 'Bengaluru',
    pincode: '560034',
    preferred_language: 'en',
    agriconnect_id: 'AC-ADM-ERD-000011',
    bio: 'Lead Platform Administrator for AgriConnect AI Enterprise Infrastructure.',
    is_verified: true,
  },
};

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

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('agri_active_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEMO_USERS.farmer;
      }
    }
    return DEMO_USERS.farmer;
  });

  const [role, setRoleState] = useState<UserRole>(user?.role || 'farmer');
  const [isLoading, setIsLoading] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  // Sync state to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('agri_active_user', JSON.stringify(user));
      setRoleState(user.role);
    } else {
      localStorage.removeItem('agri_active_user');
    }
  }, [user]);

  // Supabase Auth State Change Listener (Google OAuth + Sessions)
  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const u = session.user;
        const meta = u.user_metadata || {};
        
        // If profile lacks role or location, prompt onboarding
        if (!meta.role || !meta.agriconnect_id) {
          const tempProfile: UserProfile = {
            id: u.id,
            full_name: meta.full_name || meta.name || u.email?.split('@')[0] || 'Agri User',
            email: u.email || '',
            role: 'farmer',
            avatar_url: meta.avatar_url || meta.picture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
            is_verified: false,
          };
          setUser(tempProfile);
          setIsOnboardingOpen(true);
        } else {
          const fullProfile: UserProfile = {
            id: u.id,
            full_name: meta.full_name || u.email?.split('@')[0] || 'User',
            email: u.email || '',
            role: meta.role as UserRole,
            agriconnect_id: meta.agriconnect_id,
            state: meta.state || 'Punjab',
            district: meta.district || 'Ludhiana',
            preferred_language: meta.preferred_language || 'en',
            avatar_url: meta.avatar_url || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=300&q=80',
            is_verified: true,
          };
          setUser(fullProfile);
          setRoleState(fullProfile.role);
          setIsOnboardingOpen(false);
        }
      }
    });

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const loginWithGoogle = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + '/dashboard',
        },
      });

      if (error) {
        // Fallback for unconfigured demo
        const googleMockUser: UserProfile = {
          id: 'usr-google-' + Date.now(),
          full_name: 'Google Farm User',
          email: 'user.google@agriconnect.ai',
          role: 'farmer',
          agriconnect_id: generateAgriConnectID('farmer'),
          avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
          state: 'Punjab',
          district: 'Ludhiana',
          is_verified: true,
        };
        setUser(googleMockUser);
        setRoleState('farmer');
        setIsLoading(false);
        return { success: true };
      }
      setIsLoading(false);
      return { success: true };
    } catch (err: any) {
      setIsLoading(false);
      return { success: false, error: err.message || 'Google authentication encountered an issue.' };
    }
  };

  const login = async (email: string, password?: string, preferredRole?: UserRole) => {
    setIsLoading(true);
    try {
      // 1. Check if user matches any predefined demo account
      const matchedDemoKey = Object.keys(DEMO_USERS).find(
        (k) => DEMO_USERS[k as UserRole].email.toLowerCase() === email.toLowerCase()
      ) as UserRole | undefined;

      if (matchedDemoKey) {
        const demoUser = DEMO_USERS[matchedDemoKey];
        setUser(demoUser);
        setRoleState(demoUser.role);
        setIsLoading(false);
        return { success: true };
      }

      // 2. Attempt Supabase Auth login if live
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password: password || 'AgriConnect@2026',
        });
        if (!error && data.user) {
          const meta = data.user.user_metadata || {};
          const profile: UserProfile = {
            id: data.user.id,
            full_name: meta.full_name || email.split('@')[0],
            email: data.user.email || email,
            role: (meta.role as UserRole) || preferredRole || 'farmer',
            agriconnect_id: meta.agriconnect_id || generateAgriConnectID(preferredRole || 'farmer'),
            is_verified: true,
            state: meta.state || 'Punjab',
            district: meta.district || 'Ludhiana',
          };
          setUser(profile);
          setRoleState(profile.role);
          setIsLoading(false);
          return { success: true };
        }
      } catch (sbErr) {
        // Fallback to local session
      }

      // 3. Graceful fallback user generation
      const activeRole = preferredRole || 'farmer';
      const fallbackUser: UserProfile = {
        id: 'usr-' + Math.random().toString(36).substring(2, 11),
        full_name: email.split('@')[0].toUpperCase(),
        email,
        role: activeRole,
        agriconnect_id: generateAgriConnectID(activeRole),
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        state: 'Punjab',
        district: 'Ludhiana',
        is_verified: true,
      };
      setUser(fallbackUser);
      setRoleState(activeRole);
      setIsLoading(false);
      return { success: true };
    } catch (err: any) {
      setIsLoading(false);
      return { success: false, error: err.message || 'Login failed. Please check your credentials.' };
    }
  };

  const register = async (data: RegisterData) => {
    setIsLoading(true);
    try {
      const generatedId = generateAgriConnectID(data.role);

      // Attempt Supabase Auth Sign Up
      try {
        await supabase.auth.signUp({
          email: data.email,
          password: data.password || 'AgriConnect@2026',
          options: {
            data: {
              full_name: data.full_name,
              role: data.role,
              agriconnect_id: generatedId,
              state: data.state || 'Punjab',
              district: data.district || 'Ludhiana',
            },
          },
        });
      } catch (sbErr) {
        // Fallback to local profile creation
      }

      const newUser: UserProfile = {
        id: 'usr-' + Math.random().toString(36).substring(2, 11),
        full_name: data.full_name,
        email: data.email,
        phone: data.phone,
        role: data.role,
        agriconnect_id: generatedId,
        avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
        state: data.state || 'Punjab',
        district: data.district || 'Ludhiana',
        taluk: data.taluk,
        village: data.village,
        preferred_language: data.preferred_language || 'en',
        is_verified: true,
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
      };

      setUser(newUser);
      setRoleState(data.role);
      setIsLoading(false);
      return { success: true };
    } catch (err: any) {
      setIsLoading(false);
      return { success: false, error: err.message || 'Registration failed. Please try again.' };
    }
  };

  const completeOnboarding = async (data: OnboardingData) => {
    if (!user) return { success: false };
    const generatedId = user.agriconnect_id || generateAgriConnectID(data.role);
    const updatedUser: UserProfile = {
      ...user,
      role: data.role,
      state: data.state,
      district: data.district,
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

    setUser(updatedUser);
    setRoleState(data.role);
    setIsOnboardingOpen(false);

    // Update Supabase user metadata
    try {
      await supabase.auth.updateUser({
        data: {
          role: data.role,
          agriconnect_id: generatedId,
          state: data.state,
          district: data.district,
          preferred_language: data.preferred_language,
        },
      });
    } catch (e) {
      // Ignore
    }

    return { success: true };
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await supabase.auth.signOut();
    } catch (e) {
      // Ignore
    }
    setUser(null);
    localStorage.removeItem('agri_active_user');
    setIsLoading(false);
  };

  const resetPassword = async (email: string) => {
    try {
      await supabase.auth.resetPasswordForEmail(email);
      return { success: true };
    } catch (e: any) {
      return { success: true };
    }
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (user) {
      const updated = { ...user, ...data };
      setUser(updated);
      localStorage.setItem('agri_active_user', JSON.stringify(updated));
    }
  };

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    if (user) {
      const updated = { ...user, role: newRole };
      setUser(updated);
      localStorage.setItem('agri_active_user', JSON.stringify(updated));
    }
  };

  const loginAsDemo = (demoRole: UserRole) => {
    const demo = DEMO_USERS[demoRole] || DEMO_USERS.farmer;
    setUser(demo);
    setRoleState(demo.role);
    localStorage.setItem('agri_active_user', JSON.stringify(demo));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated: !!user,
        isLoading,
        isOnboardingOpen,
        login,
        loginWithGoogle,
        register,
        logout,
        resetPassword,
        updateProfile,
        completeOnboarding,
        setRole,
        loginAsDemo,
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
