import React from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, role, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FFFDF7] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#2E7D32]/30 border-t-[#2E7D32] rounded-full animate-spin" />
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
          <ShieldAlert className="w-14 h-14 text-rose-500 mx-auto" />
          <h2 className="text-xl font-bold text-[#263238]">Access Restricted</h2>
          <p className="text-xs text-[#546E7A]">
            This module requires the <span className="font-bold text-[#2E7D32]">[{allowedRoles.join(', ')}]</span> role. Your authenticated account role is <span className="font-bold text-amber-600">[{role}]</span>.
          </p>
          <div className="pt-4 border-t border-stone-200 flex justify-center">
            <Link
              to="/dashboard"
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#2E7D32] hover:bg-[#1B5E20] text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Authorized Dashboard</span>
            </Link>
          </div>
        </GlassCard>
      </div>
    );
  }

  return <>{children}</>;
};
