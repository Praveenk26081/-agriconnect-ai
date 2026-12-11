import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { ShieldAlert } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, role, isAuthenticated, isLoading, loginAsDemo } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return (
      <div className="max-w-xl mx-auto my-12 p-4">
        <GlassCard className="border-rose-500/40 text-center py-8 space-y-4">
          <ShieldAlert className="w-14 h-14 text-rose-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Access Restricted</h2>
          <p className="text-xs text-slate-300">
            This module requires the <span className="font-bold text-emerald-400">[{allowedRoles.join(', ')}]</span> role. Your current active role is <span className="font-bold text-amber-400">[{role}]</span>.
          </p>
          <div className="pt-4 border-t border-rose-500/20 flex flex-wrap justify-center gap-2">
            {allowedRoles.map((r) => (
              <button
                key={r}
                onClick={() => loginAsDemo(r)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                Switch to {r.replace('_', ' ').toUpperCase()} Role
              </button>
            ))}
          </div>
        </GlassCard>
      </div>
    );
  }

  return <>{children}</>;
};
