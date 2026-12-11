import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  ShieldCheck,
  Cpu,
  Store,
  Users,
  Landmark,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  Tractor,
  MapPin,
  QrCode,
  Globe,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FFFDF7] text-[#263238] selection:bg-[#E8F5E9] selection:text-[#1B5E20] overflow-x-hidden">
      {/* Landing Header */}
      <header className="sticky top-0 z-50 w-full bg-[#FFFDF7]/95 backdrop-blur-md px-4 sm:px-8 lg:px-12 py-3 flex items-center justify-between border-b border-emerald-900/10 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="flex items-center space-x-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#2E7D32] flex items-center justify-center text-white shadow-sm">
            <Sprout className="w-6 h-6" />
          </div>
          <span className="text-xl font-black tracking-tight text-[#1B5E20]">
            AgriConnect<span className="text-[#2E7D32]"> AI</span>
          </span>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-3">
          <Link
            to="/auth/login"
            className="px-4 py-2 rounded-xl text-xs font-bold text-[#263238] hover:bg-[#E8F5E9] hover:text-[#1B5E20] transition-all"
          >
            Sign In
          </Link>
          <Link
            to="/auth/register"
            className="px-4 sm:px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm transition-all"
          >
            Get Started Free
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 sm:pt-20 pb-16 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-[#E8F5E9] border border-[#2E7D32]/25 text-[#1B5E20] text-xs font-bold shadow-xs">
          <Sparkles className="w-4 h-4 text-[#F9A825]" />
          <span>Next-Gen Enterprise Agricultural Ecosystem</span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight max-w-4xl mx-auto text-[#263238]">
          Empowering Farmers & Agri-Trade with{' '}
          <span className="text-[#2E7D32]">AI Precision & Smart Commerce</span>
        </h1>

        <p className="text-sm sm:text-base text-[#546E7A] max-w-2xl mx-auto leading-relaxed font-medium">
          AgriConnect AI bridges Farmers, Buyers, Labourers, Agronomists, and Government Schemes on a single unified platform. Featuring real-time crop disease diagnostics, Digital Twin GIS maps, direct B2B trading, and IoT hardware telemetry.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/dashboard"
            className="w-full sm:w-auto px-7 py-3.5 rounded-2xl font-black text-xs sm:text-sm text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-md flex items-center justify-center space-x-2 transition-all"
          >
            <span>Explore Live Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/ai"
            className="w-full sm:w-auto px-7 py-3.5 rounded-2xl font-bold text-xs sm:text-sm text-[#263238] bg-white border border-stone-200 hover:bg-[#E8F5E9] flex items-center justify-center space-x-2 transition-all shadow-xs"
          >
            <Cpu className="w-4 h-4 text-[#2E7D32]" />
            <span>Try AI Plant Vision</span>
          </Link>
        </div>

        {/* Platform Capabilities Strip (No Static Fake Counters) */}
        <div className="pt-8 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
          {[
            { label: 'Strict JWT & RBAC', value: 'Protected', icon: Sprout, color: 'text-[#2E7D32]' },
            { label: 'Crop Disease Vision', value: 'AI Copilot', icon: Cpu, color: 'text-[#2E7D32]' },
            { label: 'Direct Produce Escrow', value: 'Live Market', icon: TrendingUp, color: 'text-[#F9A825]' },
            { label: 'Agri Weather & Schemes', value: 'Real-Time', icon: Landmark, color: 'text-[#2E7D32]' },
          ].map((stat, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-stone-200/80 p-4 text-center shadow-xs">
              <stat.icon className={`w-5 h-5 mx-auto mb-1.5 ${stat.color}`} />
              <p className="text-xl sm:text-2xl font-black text-[#263238]">{stat.value}</p>
              <p className="text-[11px] text-[#546E7A] font-bold mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stakeholder Ecosystem Roles */}
      <section className="py-16 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto border-t border-emerald-900/10 space-y-8">
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-black text-[#263238]">Unified Platform for All Agricultural Roles</h2>
          <p className="text-xs sm:text-sm text-[#546E7A] font-medium">Tailored dashboards, permissions, and specialized workflows</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            {
              role: 'Farmer 🌾',
              desc: 'AI disease scanner, digital twin field maps, crop diary, and farm profit calculators.',
            },
            {
              role: 'Buyer & Trader 🛒',
              desc: 'Direct farm produce marketplace, quality grade listings, and 0% commission escrow.',
            },
            {
              role: 'Labourer 👷',
              desc: 'Agricultural job hiring, daily wage tracking, and verified digital skill badges.',
            },
            {
              role: 'Agri Expert 🔬',
              desc: 'Agronomist consultation queue, soil analysis, and certified diagnosis reports.',
            },
            {
              role: 'Admin 🛡️',
              desc: 'Ecosystem telemetry, verification approvals, and district broadcast alerts.',
            },
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-3xl border border-emerald-900/10 p-5 flex flex-col justify-between shadow-xs space-y-3">
              <div>
                <h3 className="text-base font-black text-[#263238]">{item.role}</h3>
                <p className="text-xs text-[#546E7A] leading-relaxed mt-2 font-medium">{item.desc}</p>
              </div>
              <Link
                to="/dashboard"
                className="inline-flex items-center text-xs font-bold text-[#2E7D32] hover:underline pt-2"
              >
                <span>Enter Workspace</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 text-center text-xs text-[#546E7A] border-t border-emerald-900/10 font-medium">
        © 2026 AgriConnect AI • Empowering Farmers Through Artificial Intelligence
      </footer>
    </div>
  );
};
