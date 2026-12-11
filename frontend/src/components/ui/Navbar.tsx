import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sprout,
  Search,
  Bell,
  ChevronDown,
  LogOut,
  ShieldCheck,
  User,
  CreditCard,
  Globe,
  Tractor,
  Menu,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { user, role, setRole, logout } = useAuth();
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState('English');
  const navigate = useNavigate();

  const roles: { key: UserRole; label: string; icon: string }[] = [
    { key: 'farmer', label: 'Farmer', icon: '🌾' },
    { key: 'labour', label: 'Labourer', icon: '👷' },
    { key: 'buyer', label: 'Buyer / Trader', icon: '🛒' },
    { key: 'seller', label: 'Agri-Input Seller', icon: '🏪' },
    { key: 'agriculture_expert', label: 'Agri Expert', icon: '🔬' },
    { key: 'animal_seller', label: 'Livestock Owner', icon: '🐄' },
    { key: 'admin', label: 'Admin', icon: '🛡️' },
  ];

  const languages = [
    { code: 'en', label: 'English' },
    { code: 'ta', label: 'தமிழ் (Tamil)' },
    { code: 'hi', label: 'हिन्दी (Hindi)' },
    { code: 'te', label: 'తెలుగు (Telugu)' },
  ];

  const activeRoleObj = roles.find((r) => r.key === role) || roles[0];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FFFDF7]/95 backdrop-blur-md px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between border-b border-emerald-900/10 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
      {/* Brand & Mobile Hamburger */}
      <div className="flex items-center space-x-2.5">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="md:hidden p-2 rounded-xl text-stone-600 hover:bg-[#E8F5E9] hover:text-[#1B5E20] transition-colors"
            title="Toggle Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <Link to="/dashboard" className="flex items-center space-x-2 group">
          <div className="w-9 h-9 rounded-xl bg-[#2E7D32] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
            <Sprout className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-1">
              <span className="text-lg sm:text-xl font-black tracking-tight text-[#1B5E20]">
                AgriConnect<span className="text-[#2E7D32]"> AI</span>
              </span>
            </div>
            <span className="hidden sm:block text-[10px] font-semibold text-[#6D4C41] tracking-wide">
              {activeRoleObj.label} Ecosystem
            </span>
          </div>
        </Link>
      </div>

      {/* Global Search Bar (Desktop) */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-[#546E7A]" />
          <input
            type="text"
            placeholder="Search crops, mandi prices, workers, diseases, schemes..."
            className="w-full bg-white border border-emerald-900/15 rounded-xl pl-10 pr-4 py-2 text-xs text-[#263238] placeholder-[#546E7A] focus:outline-none focus:border-[#2E7D32] focus:ring-1 focus:ring-[#2E7D32] transition-all shadow-xs"
          />
        </div>
      </div>

      {/* Action Items & Role Switcher */}
      <div className="flex items-center space-x-1.5 sm:space-x-3">
        {/* Language Selector */}
        <div className="relative">
          <button
            onClick={() => setLangDropdownOpen(!langDropdownOpen)}
            className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl border border-emerald-900/15 bg-white text-xs font-semibold text-[#263238] hover:bg-[#E8F5E9] transition-all shadow-xs"
            title="Choose Language"
          >
            <Globe className="w-3.5 h-3.5 text-[#2E7D32]" />
            <span className="hidden md:inline">{currentLang}</span>
            <ChevronDown className="w-3 h-3 text-[#546E7A]" />
          </button>

          {langDropdownOpen && (
            <div className="absolute right-0 mt-2 w-44 rounded-2xl bg-white border border-emerald-900/15 py-2 shadow-xl z-50 animate-in fade-in zoom-in-95">
              <div className="px-3 py-1 text-[10px] font-bold text-[#546E7A] uppercase tracking-wider">
                Select Language
              </div>
              {languages.map((l) => (
                <button
                  key={l.code}
                  onClick={() => {
                    setCurrentLang(l.label);
                    setLangDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center justify-between hover:bg-[#E8F5E9] text-[#263238] transition-colors ${
                    currentLang === l.label ? 'text-[#2E7D32] font-bold bg-[#E8F5E9]' : ''
                  }`}
                >
                  <span>{l.label}</span>
                  {currentLang === l.label && <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32]"></span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Role Switcher Pill */}
        <div className="relative">
          <button
            onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
            className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-[#2E7D32]/30 bg-[#E8F5E9] text-xs font-bold text-[#1B5E20] hover:bg-[#E8F5E9]/80 transition-all shadow-xs"
          >
            <span>{activeRoleObj.icon}</span>
            <span className="hidden sm:inline">Role: {activeRoleObj.label}</span>
            <ChevronDown className="w-3 h-3 text-[#2E7D32]" />
          </button>

          {roleDropdownOpen && (
            <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white border border-emerald-900/15 py-2 shadow-xl z-50 animate-in fade-in zoom-in-95">
              <div className="px-3 py-1 text-[10px] font-bold text-[#2E7D32] uppercase tracking-wider">
                Switch Role Context
              </div>
              {roles.map((r) => (
                <button
                  key={r.key}
                  onClick={() => {
                    setRole(r.key);
                    setRoleDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center justify-between hover:bg-[#E8F5E9] transition-colors ${
                    role === r.key ? 'text-[#2E7D32] font-bold bg-[#E8F5E9]' : 'text-[#263238]'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <span>{r.icon}</span>
                    <span>{r.label}</span>
                  </div>
                  {role === r.key && <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32]"></span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Profile Avatar & Menu */}
        <div className="relative">
          <button
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            className="flex items-center space-x-1.5 p-1 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 transition-all shadow-xs"
          >
            <img
              src={user?.avatar_url || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=300&q=80'}
              alt={user?.full_name}
              className="w-7 h-7 rounded-lg object-cover ring-1 ring-[#2E7D32]/50"
            />
            <ChevronDown className="w-3 h-3 text-stone-500" />
          </button>

          {userDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-emerald-900/15 p-2 shadow-xl z-50 animate-in fade-in zoom-in-95 text-xs">
              <div className="px-3 py-2 border-b border-stone-100">
                <p className="font-bold text-[#263238] truncate">{user?.full_name}</p>
                <p className="text-[10px] text-[#546E7A] truncate">{user?.email}</p>
                <span className="inline-block mt-1 font-mono text-[9px] text-[#2E7D32] font-bold">
                  {user?.agriconnect_id || 'AC-FAR-ERD-000001'}
                </span>
              </div>

              <div className="py-1 space-y-0.5">
                <Link
                  to="/profile"
                  onClick={() => setUserDropdownOpen(false)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-xl text-[#263238] hover:bg-[#E8F5E9] hover:text-[#1B5E20] font-semibold"
                >
                  <User className="w-3.5 h-3.5 text-[#2E7D32]" />
                  <span>Profile & Settings</span>
                </Link>

                <Link
                  to="/id-card"
                  onClick={() => setUserDropdownOpen(false)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-xl text-[#263238] hover:bg-[#E8F5E9] hover:text-[#1B5E20] font-semibold"
                >
                  <CreditCard className="w-3.5 h-3.5 text-[#2E7D32]" />
                  <span>Digital ID Card</span>
                </Link>
              </div>

              <div className="pt-1 border-t border-stone-100">
                <button
                  onClick={() => {
                    setUserDropdownOpen(false);
                    logout();
                    navigate('/auth/login');
                  }}
                  className="w-full text-left flex items-center space-x-2 px-3 py-2 rounded-xl text-[#C62828] hover:bg-rose-50 font-bold"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
