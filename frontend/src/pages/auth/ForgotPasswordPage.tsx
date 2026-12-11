import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Mail, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { GlassCard } from '../../components/ui/GlassCard';
import { useAuth } from '../../context/AuthContext';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    const res = await resetPassword(email);
    setLoading(false);
    if (res.success) {
      setSent(true);
    } else {
      setErrorMsg(res.error || 'Unable to process password reset request.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-b from-slate-950 via-emerald-950/20 to-slate-950">
      <GlassCard className="w-full max-w-md p-8 border-emerald-500/30 text-center shadow-2xl">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-700 mx-auto flex items-center justify-center shadow-lg shadow-emerald-600/30 mb-3">
          <Sprout className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-extrabold text-white">Reset Account Password</h2>
        <p className="text-xs text-slate-400 mt-1 mb-6">
          Enter your registered email address to receive password recovery instructions
        </p>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-center space-x-2 text-left">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative text-left">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-slate-900/80 border border-emerald-500/20 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-xs text-slate-950 bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 hover:from-emerald-300 hover:to-teal-200 shadow-lg shadow-emerald-600/30 flex items-center justify-center space-x-2 cursor-pointer transition-all"
            >
              <span>{loading ? 'Sending Request...' : 'Send Reset Instructions'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <div className="space-y-3 py-4">
            <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto animate-bounce" />
            <p className="text-sm font-bold text-white">Password Recovery Initiated</p>
            <p className="text-xs text-slate-300">
              If an account exists for <span className="font-bold text-emerald-400">{email}</span>, password reset instructions have been dispatched.
            </p>
          </div>
        )}

        <p className="text-xs text-slate-400 mt-6 pt-4 border-t border-emerald-500/10">
          Remembered password?{' '}
          <Link to="/auth/login" className="text-emerald-400 font-bold hover:underline">
            Back to Sign In
          </Link>
        </p>
      </GlassCard>
    </div>
  );
};
