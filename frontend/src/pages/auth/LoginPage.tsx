import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sprout, Mail, Lock, ArrowRight, CheckCircle2, AlertCircle, Sparkles, ShieldCheck } from 'lucide-react';
import { useAuth, DEMO_USERS } from '../../context/AuthContext';
import { UserRole } from '../../types';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('farmer');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const { login, loginWithGoogle, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const roleLabels: { role: UserRole; label: string; icon: string }[] = [
    { role: 'farmer', label: 'Farmer', icon: '🌾' },
    { role: 'labour', label: 'Labour', icon: '👷' },
    { role: 'buyer', label: 'Buyer', icon: '🛒' },
    { role: 'trader', label: 'Trader', icon: '🤝' },
    { role: 'seller', label: 'Seller', icon: '🏪' },
    { role: 'agriculture_expert', label: 'Expert', icon: '🔬' },
    { role: 'veterinarian', label: 'Vet', icon: '🩺' },
    { role: 'equipment_owner', label: 'Machinery', icon: '🚜' },
    { role: 'transport_provider', label: 'Logistics', icon: '🚚' },
    { role: 'admin', label: 'Admin', icon: '🛡️' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const result = await login(email || (DEMO_USERS[selectedRole]?.email ?? 'rajesh.farmer@agriconnect.ai'), password, selectedRole);
    setLoading(false);

    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setErrorMessage(result.error || 'Authentication failed');
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMessage('');
    setGoogleLoading(true);
    const result = await loginWithGoogle();
    setGoogleLoading(false);
    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setErrorMessage(result.error || 'Google login failed');
    }
  };

  const handleQuickDemoLogin = (r: UserRole) => {
    loginAsDemo(r);
    navigate(from, { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[#FFFDF7] text-[#263238]">
      <div className="w-full max-w-lg p-6 sm:p-8 bg-white border border-emerald-900/15 rounded-3xl shadow-xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-1.5">
          <div className="w-14 h-14 rounded-2xl bg-[#2E7D32] mx-auto flex items-center justify-center shadow-md mb-2">
            <Sprout className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-black text-[#263238] tracking-tight">AgriConnect AI</h2>
          <p className="text-xs text-[#2E7D32] font-bold">Empowering Farmers Through Artificial Intelligence</p>
          <p className="text-[11px] text-[#546E7A]">Sign in with Supabase Authentication or Google OAuth</p>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Continue with Google */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={googleLoading}
          className="w-full py-3 px-4 rounded-2xl border border-stone-200 bg-white hover:bg-stone-50 font-bold text-xs text-[#263238] flex items-center justify-center space-x-3 transition-all shadow-xs"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>{googleLoading ? 'Connecting Google OAuth...' : 'Continue with Google'}</span>
        </button>

        <div className="flex items-center space-x-2 my-2">
          <div className="flex-1 h-px bg-stone-200"></div>
          <span className="text-[10px] uppercase font-bold text-[#546E7A]">or sign in with email</span>
          <div className="flex-1 h-px bg-stone-200"></div>
        </div>

        {/* 1-Click Fast Demo Login for all Roles */}
        <div className="p-3 rounded-2xl bg-[#E8F5E9]/50 border border-[#2E7D32]/20 space-y-2">
          <span className="text-[11px] font-bold text-[#1B5E20] flex items-center space-x-1">
            <Sparkles className="w-3.5 h-3.5 text-[#F9A825]" />
            <span>Instant Demo 1-Click Role Login:</span>
          </span>
          <div className="grid grid-cols-5 gap-1.5">
            {roleLabels.map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => handleQuickDemoLogin(item.role)}
                title={`Login directly as ${item.label}`}
                className="py-1.5 px-1 rounded-xl text-[10px] font-bold transition-all flex flex-col items-center justify-center bg-white border border-stone-200 hover:border-[#2E7D32] hover:bg-[#E8F5E9] text-[#263238]"
              >
                <span className="text-xs">{item.icon}</span>
                <span className="truncate w-full text-center mt-0.5">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Email / Password Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-[#546E7A] mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-2.5 w-4 h-4 text-[#546E7A]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rajesh.farmer@agriconnect.ai"
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#263238] focus:outline-none focus:border-[#2E7D32]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#546E7A] mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-2.5 w-4 h-4 text-[#546E7A]" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="•••••••••••• (Default: AgriConnect@2026)"
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#263238] focus:outline-none focus:border-[#2E7D32]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center text-[#546E7A] cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded border-stone-300 text-[#2E7D32] mr-2" />
              Remember session
            </label>
            <Link to="/auth/forgot-password" className="text-[#2E7D32] font-bold hover:underline">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center justify-center space-x-2 transition-all cursor-pointer"
          >
            <span>{loading ? 'Authenticating with Supabase...' : 'Sign In with Supabase'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-[#546E7A] pt-2 border-t border-stone-100">
          New to AgriConnect AI?{' '}
          <Link to="/auth/register" className="text-[#2E7D32] font-bold hover:underline">
            Create Digital Farmer / Labour Account
          </Link>
        </p>
      </div>
    </div>
  );
};
