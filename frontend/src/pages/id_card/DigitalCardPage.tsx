import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  CreditCard,
  Printer,
  Download,
  Share2,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  MapPin,
  Calendar,
  Layers,
  Award,
  ExternalLink,
  RotateCw,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GlassCard } from '../../components/ui/GlassCard';
import { Link } from 'react-router-dom';

export const DigitalCardPage: React.FC = () => {
  const { user, role } = useAuth();
  const [isFlipped, setIsFlipped] = useState(false);
  const [copied, setCopied] = useState(false);

  const agriId = user?.agriconnect_id || 'Pending ID';
  const verificationUrl = `${window.location.origin}${import.meta.env.BASE_URL}verify/${agriId}`;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(verificationUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-emerald-900/10">
        <div>
          <div className="flex items-center space-x-2">
            <CreditCard className="w-6 h-6 text-[#2E7D32]" />
            <h1 className="text-2xl sm:text-3xl font-black text-[#263238]">
              AgriConnect Digital ID Card
            </h1>
          </div>
          <p className="text-xs text-[#546E7A] mt-1 font-medium">
            Application-level verified agricultural credential with instant QR verification gateway
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopyLink}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-[#263238] border border-stone-200 hover:bg-[#E8F5E9] flex items-center space-x-1.5 transition-all shadow-xs"
          >
            <Share2 className="w-3.5 h-3.5 text-[#2E7D32]" />
            <span>{copied ? 'Link Copied!' : 'Share Profile URL'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center space-x-1.5 transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {/* Non-Government Identity Notice */}
      <div className="p-3.5 rounded-2xl bg-[#FFF8E1] border border-[#F9A825]/30 flex items-center space-x-3 text-xs text-[#6D4C41]">
        <AlertTriangle className="w-5 h-5 text-[#F9A825] flex-shrink-0" />
        <p className="text-[11px] text-[#263238]">
          <strong>Application Credential Notice:</strong> This card is an AgriConnect application-level digital profile ID. It does not represent an Aadhaar, government issued identity, or statutory certification.
        </p>
      </div>

      {/* Interactive ID Card Display */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* The Card View (7 cols) */}
        <div className="md:col-span-7 flex flex-col items-center">
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="w-full max-w-md cursor-pointer transition-transform duration-300 hover:scale-[1.01]"
          >
            {!isFlipped ? (
              /* Front of Card */
              <div className="rounded-3xl p-6 bg-gradient-to-br from-[#1B5E20] via-[#2E7D32] to-[#388E3C] text-white shadow-xl space-y-4 border border-emerald-400/30 relative overflow-hidden">
                <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-white/5 pointer-events-none"></div>

                {/* Card Top */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">🌾</span>
                    <div>
                      <h3 className="text-sm font-black tracking-wide">AGRICONNECT AI</h3>
                      <p className="text-[9px] text-emerald-200 tracking-wider uppercase font-bold">
                        Digital Agricultural Ecosystem
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-400 text-stone-900 shadow">
                    {user?.role?.replace('_', ' ') || 'FARMER'}
                  </span>
                </div>

                {/* Profile Details */}
                <div className="flex items-center space-x-4 pt-2">
                  <img
                    src={user?.avatar_url || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=300&q=80'}
                    alt={user?.full_name}
                    className="w-16 h-16 rounded-2xl object-cover ring-2 ring-white/60 shadow-md flex-shrink-0"
                  />
                  <div className="space-y-0.5">
                    <h4 className="text-base font-black text-white">{user?.full_name}</h4>
                    <p className="text-xs text-emerald-100 font-semibold">{user?.district || 'Ludhiana'}, {user?.state || 'Punjab'}</p>
                    <p className="font-mono text-xs font-black text-amber-300 tracking-wider pt-0.5">{agriId}</p>
                  </div>
                </div>

                {/* Card Bottom / QR Seal */}
                <div className="pt-3 border-t border-emerald-400/30 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-emerald-200 block">Status</span>
                    <span className="font-bold flex items-center space-x-1 text-white">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                      <span>Verified Profile</span>
                    </span>
                  </div>

                  <div className="bg-white p-1.5 rounded-xl shadow-md">
                    <QRCodeSVG value={verificationUrl} size={48} level="M" />
                  </div>
                </div>
              </div>
            ) : (
              /* Back of Card */
              <div className="rounded-3xl p-6 bg-[#263238] text-white shadow-xl space-y-4 border border-stone-600 relative overflow-hidden min-h-[220px]">
                <div className="flex items-center justify-between border-b border-stone-700 pb-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400">
                    Profile Verification Seal
                  </h4>
                  <span className="text-[10px] text-stone-400">Scan to Verify</span>
                </div>

                <div className="space-y-2 text-xs text-stone-300">
                  <p><strong>Taluk/Village:</strong> {user?.taluk || 'Samrala'}, {user?.village || 'Village GT Road'}</p>
                  <p><strong>Primary Attributes:</strong> {user?.farm_size_acres ? `${user.farm_size_acres} Acres (${user.soil_type || 'Loam'})` : user?.skills?.join(', ') || 'Agricultural Member'}</p>
                  <p><strong>Issued By:</strong> AgriConnect Platform Engine</p>
                </div>

                <div className="pt-2 border-t border-stone-700 text-[10px] text-stone-400">
                  Tap card again to flip back to front view
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsFlipped(!isFlipped)}
            className="mt-3 text-xs font-bold text-[#2E7D32] hover:underline flex items-center space-x-1"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Click Card to Flip & View Back</span>
          </button>
        </div>

        {/* Verification Link Gateway (5 cols) */}
        <div className="md:col-span-5 bg-white rounded-2xl border border-emerald-900/15 p-5 shadow-sm space-y-4 text-xs">
          <h3 className="text-sm font-black text-[#263238] border-b border-stone-100 pb-2">
            Public Verification QR Gateway
          </h3>

          <p className="text-[#546E7A] leading-relaxed">
            Anyone can scan the QR code to verify your AgriConnect registered role, farm location, and trust score on the public ledger.
          </p>

          <div className="p-3 rounded-xl bg-[#FFFDF7] border border-stone-200 font-mono text-[11px] text-[#263238] break-all">
            {verificationUrl}
          </div>

          <Link
            to={`/verify/${agriId}`}
            target="_blank"
            className="w-full py-2.5 rounded-xl font-bold text-center text-xs text-[#2E7D32] bg-[#E8F5E9] hover:bg-[#E8F5E9]/80 flex items-center justify-center space-x-1.5 transition-colors"
          >
            <span>Open Public Verification Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
