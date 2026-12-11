import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sprout, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../services/supabase';
import { isApiConfigured } from '../../services/api';

export const LoginPage: React.FC = () => {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your registered email and password.');
      return;
    }

    setLoading(true);
    const result = await login(email.trim(), password);
    setLoading(false);

    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setErrorMessage(result.error || 'Authentication failed. Please check your credentials.');
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    const result = await loginWithGoogle();
    if (!result.success) {
      setErrorMessage(result.error || 'Google Sign-In failed.');
    }
  };

  const authReady = isSupabaseConfigured || isApiConfigured;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 bg-[#FFFDF7] text-[#263238]">
      <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 border border-emerald-900/15 shadow-xl space-y-6">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#2E7D32] mx-auto flex items-center justify-center shadow-md shadow-emerald-700/20">
            <Sprout className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-black text-[#263238]">AgriConnect AI</h2>
          <p className="text-xs text-[#546E7A] font-medium">Sign in to access your authenticated workspace</p>
        </div>

        {!authReady && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              Backend authentication endpoint is not configured (`VITE_API_URL` or `VITE_SUPABASE_URL`). Protected routes remain strictly locked until connected.
            </span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-[#C62828] text-xs font-medium flex items-center space-x-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Google Sign-In Button */}
        {isSupabaseConfigured && (
          <>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 px-4 rounded-xl bg-white border border-stone-200 hover:bg-stone-50 text-xs font-bold text-[#263238] flex items-center justify-center space-x-2 transition-all shadow-xs cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z" />
                <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29v-3.09h-3.98A11.86 11.86 0 001 12c0 1.92.46 3.74 1.545 5.38l3.98-3.09z" />
                <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-stone-200" />
              <span className="flex-shrink mx-3 text-[10px] font-bold text-[#546E7A] uppercase tracking-wider">Or sign in with email</span>
              <div className="flex-grow border-t border-stone-200" />
            </div>
          </>
        )}

        {/* Email & Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#546E7A] mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-2.5 w-4 h-4 text-[#546E7A]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#263238] focus:outline-none focus:border-[#2E7D32]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#546E7A] mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-2.5 w-4 h-4 text-[#546E7A]" />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#263238] focus:outline-none focus:border-[#2E7D32]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end text-xs pt-1">
            <Link to="/auth/forgot-password" className="text-[#2E7D32] font-bold hover:underline">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] disabled:opacity-60 shadow-sm flex items-center justify-center space-x-2 transition-all cursor-pointer"
          >
            <span>{loading ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-[#546E7A] pt-2 border-t border-stone-100">
          New to AgriConnect AI?{' '}
          <Link to="/auth/register" className="text-[#2E7D32] font-bold hover:underline">
            Create Digital Account
          </Link>
        </p>
      </div>
    </div>
  );
};
