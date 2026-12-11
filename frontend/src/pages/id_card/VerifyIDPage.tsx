import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  AlertTriangle,
  Sprout,
  MapPin,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import { api, isApiConfigured } from '../../services/api';
import { supabase, isSupabaseConfigured } from '../../services/supabase';

interface VerifiedMemberSummary {
  agriconnect_id: string;
  full_name: string;
  role: string;
  location_city?: string;
  location_state?: string;
  bio?: string;
  avatar_url?: string;
}

export const VerifyIDPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const cardId = (id || '').trim();
  const [loading, setLoading] = useState(true);
  const [member, setMember] = useState<VerifiedMemberSummary | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    const verify = async () => {
      if (!cardId) {
        setErrorMsg('No AgriConnect ID specified for verification.');
        setLoading(false);
        return;
      }

      try {
        if (isApiConfigured) {
          const res = await api.get(`/auth/verify/${encodeURIComponent(cardId)}`);
          if (active && res.data) {
            setMember(res.data);
            setLoading(false);
            return;
          }
        }

        if (isSupabaseConfigured && supabase) {
          const { data, error } = await supabase
            .from('profiles')
            .select('agriconnect_id, full_name, role, location_city, location_state, bio, avatar_url')
            .eq('agriconnect_id', cardId)
            .maybeSingle();

          if (!error && data && active) {
            setMember(data as VerifiedMemberSummary);
            setLoading(false);
            return;
          }
        }

        if (active) {
          setErrorMsg(
            isApiConfigured || isSupabaseConfigured
              ? `No registered member record found for ID "${cardId}".`
              : 'Live verification directory is not connected. Sign in to view authenticated credentials.'
          );
        }
      } catch (err: any) {
        if (active) {
          setErrorMsg(err?.response?.data?.detail || `Verification failed for "${cardId}".`);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    verify();
    return () => {
      active = false;
    };
  }, [cardId]);

  return (
    <div className="min-h-screen bg-[#FFFDF7] text-[#263238] flex flex-col justify-between p-4 sm:p-8">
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

      <main className="max-w-lg mx-auto w-full my-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-900/15 shadow-xl space-y-6">
          {loading ? (
            <div className="py-10 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#2E7D32] mx-auto" />
              <p className="text-xs font-semibold text-[#546E7A]">Verifying digital credential against registry...</p>
            </div>
          ) : member ? (
            <>
              <div className="text-center space-y-2">
                <div className="w-16 h-16 rounded-full bg-[#E8F5E9] border-2 border-[#2E7D32] flex items-center justify-center mx-auto text-[#2E7D32]">
                  <ShieldCheck className="w-9 h-9" />
                </div>
                <h2 className="text-xl font-black text-[#263238]">Verified AgriConnect Member</h2>
                <p className="text-xs font-mono font-bold text-[#2E7D32]">{member.agriconnect_id || cardId}</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FFFDF7] border border-stone-200 space-y-3 text-xs">
                <div className="flex items-center space-x-3">
                  {member.avatar_url ? (
                    <img
                      src={member.avatar_url}
                      alt={member.full_name}
                      className="w-14 h-14 rounded-2xl object-cover ring-2 ring-[#2E7D32]/30"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-[#2E7D32] text-white flex items-center justify-center font-black text-lg">
                      {member.full_name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h3 className="text-base font-black text-[#263238]">{member.full_name}</h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#E8F5E9] text-[#1B5E20] uppercase">
                      {member.role.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {(member.location_city || member.location_state || member.bio) && (
                  <div className="pt-2 border-t border-stone-200 space-y-1 text-[#546E7A]">
                    {(member.location_city || member.location_state) && (
                      <p className="flex items-center space-x-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#2E7D32]" />
                        <span>{[member.location_city, member.location_state].filter(Boolean).join(', ')}</span>
                      </p>
                    )}
                    {member.bio && (
                      <p>
                        <strong>Bio:</strong> {member.bio}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="text-center space-y-3 py-6">
              <div className="w-16 h-16 rounded-full bg-amber-50 border-2 border-amber-400 flex items-center justify-center mx-auto text-amber-600">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-black text-[#263238]">Verification Unavailable</h2>
              <p className="text-xs text-[#546E7A]">{errorMsg}</p>
            </div>
          )}

          <div className="p-3 rounded-2xl bg-[#FFF8E1] border border-[#F9A825]/30 text-[11px] text-[#6D4C41]">
            <strong>Application Profile Notice:</strong> This check queries the live AgriConnect directory and does not constitute a government statutory identity or Aadhaar card.
          </div>

          <div className="pt-2 flex items-center justify-center">
            <Link
              to="/auth/login"
              className="py-2.5 px-6 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Sign In to AgriConnect Portal</span>
            </Link>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-[#546E7A] py-4">
        © 2026 AgriConnect AI • Verified Application Identity Gateway
      </footer>
    </div>
  );
};
