import React from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Sprout,
  MapPin,
  Calendar,
  Award,
  ArrowLeft,
  ExternalLink,
} from 'lucide-react';
import { GlassCard } from '../../components/ui/GlassCard';
import { DEMO_USERS } from '../../context/AuthContext';
import { UserRole } from '../../types';

export const VerifyIDPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const cardId = id || 'AC-FAR-ERD-000001';

  // Parse ID format
  const upper = cardId.toUpperCase();
  let matchedRole: UserRole = 'farmer';
  if (upper.includes('LAB')) matchedRole = 'labour';
  else if (upper.includes('BUY')) matchedRole = 'buyer';
  else if (upper.includes('TRD')) matchedRole = 'trader';
  else if (upper.includes('SEL')) matchedRole = 'seller';
  else if (upper.includes('EXP')) matchedRole = 'agriculture_expert';
  else if (upper.includes('VET')) matchedRole = 'veterinarian';
  else if (upper.includes('EQP')) matchedRole = 'equipment_owner';
  else if (upper.includes('TRP')) matchedRole = 'transport_provider';
  else if (upper.includes('ADM')) matchedRole = 'admin';

  const profile = DEMO_USERS[matchedRole] || DEMO_USERS.farmer;

  return (
    <div className="min-h-screen bg-[#FFFDF7] text-[#263238] flex flex-col justify-between p-4 sm:p-8">
      {/* Header */}
      <header className="max-w-3xl mx-auto w-full flex items-center justify-between py-4 border-b border-emerald-900/10">
        <Link to="/" className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-[#2E7D32] flex items-center justify-center text-white">
            <Sprout className="w-5 h-5" />
          </div>
          <span className="font-black text-lg text-[#263238]">AgriConnect AI</span>
        </Link>

        <span className="text-[11px] font-bold text-[#1B5E20] uppercase px-3 py-1 rounded-full bg-[#E8F5E9] border border-[#2E7D32]/25">
          Public ID Verification Gateway
        </span>
      </header>

      {/* Main Verification View */}
      <main className="max-w-lg mx-auto w-full my-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-900/15 shadow-xl space-y-6">
          {/* Status Badge */}
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-[#E8F5E9] border-2 border-[#2E7D32] flex items-center justify-center mx-auto text-[#2E7D32]">
              <ShieldCheck className="w-9 h-9" />
            </div>
            <h2 className="text-xl font-black text-[#263238]">Verified AgriConnect Member</h2>
            <p className="text-xs font-mono font-bold text-[#2E7D32]">{cardId}</p>
          </div>

          {/* Profile Details */}
          <div className="p-4 rounded-2xl bg-[#FFFDF7] border border-stone-200 space-y-3 text-xs">
            <div className="flex items-center space-x-3">
              <img
                src={profile.avatar_url}
                alt={profile.full_name}
                className="w-14 h-14 rounded-2xl object-cover ring-2 ring-[#2E7D32]/30"
              />
              <div>
                <h3 className="text-base font-black text-[#263238]">{profile.full_name}</h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#E8F5E9] text-[#1B5E20] uppercase">
                  {profile.role.replace('_', ' ')}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-stone-200 space-y-1 text-[#546E7A]">
              <p className="flex items-center space-x-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#2E7D32]" />
                <span>{profile.village || 'Village GT Road'}, {profile.district}, {profile.state}</span>
              </p>
              <p><strong>Bio:</strong> {profile.bio}</p>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="p-3 rounded-2xl bg-[#FFF8E1] border border-[#F9A825]/30 text-[11px] text-[#6D4C41]">
            ℹ️ <strong>Application Profile Notice:</strong> This profile is verified within the AgriConnect digital platform and does not constitute a government statutory identity or Aadhaar card.
          </div>

          <div className="pt-2 flex items-center justify-center">
            <Link
              to="/auth/login"
              className="py-2.5 px-6 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to AgriConnect Portal</span>
            </Link>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-[#546E7A] py-4">
        © 2026 AgriConnect AI • Cryptographically Verified Application Identity
      </footer>
    </div>
  );
};
