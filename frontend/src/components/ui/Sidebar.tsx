import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Tractor,
  Store,
  Users,
  MessageSquareHeart,
  Cpu,
  Landmark,
  ShieldAlert,
  UserCircle,
  Sparkles,
  CreditCard,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const { role } = useAuth();

  const navItems: {
    label: string;
    path: string;
    icon: any;
    badge?: string;
    highlight?: boolean;
    roles?: UserRole[];
  }[] = [
    { label: 'Home Dashboard', path: '/dashboard', icon: Home },
    {
      label: 'My Farm & Crops',
      path: '/farmer',
      icon: Tractor,
      badge: 'Fields',
      roles: ['farmer', 'agriculture_expert', 'admin'],
    },
    {
      label: 'AI Farm Copilot',
      path: '/ai',
      icon: Cpu,
      badge: 'Vision ML',
      highlight: true,
      roles: ['farmer', 'agriculture_expert', 'seller', 'admin'],
    },
    {
      label: 'Agri Marketplace',
      path: '/marketplace',
      icon: Store,
      badge: 'Direct',
    },
    {
      label: 'Labour & Machinery',
      path: '/labour',
      icon: Users,
      badge: 'Hiring',
      roles: ['farmer', 'labour', 'animal_seller', 'admin'],
    },
    {
      label: 'Government Schemes',
      path: '/govt',
      icon: Landmark,
      badge: 'Subsidies',
      roles: ['farmer', 'labour', 'agriculture_expert', 'admin'],
    },
    {
      label: 'Farmer Community',
      path: '/community',
      icon: MessageSquareHeart,
      badge: 'Social',
    },
    {
      label: 'Digital Agri ID',
      path: '/id-card',
      icon: CreditCard,
      badge: 'Verified',
    },
    {
      label: 'Admin Control',
      path: '/admin',
      icon: ShieldAlert,
      roles: ['admin'],
    },
    {
      label: 'Profile & Settings',
      path: '/profile',
      icon: UserCircle,
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full space-y-4">
      <div className="space-y-4">
        {/* Mobile Header with Close Button */}
        <div className="flex items-center justify-between md:hidden pb-2 border-b border-stone-100">
          <div className="flex items-center space-x-2">
            <span className="text-lg">🌾</span>
            <span className="font-black text-sm text-[#1B5E20]">AgriConnect Navigation</span>
          </div>
          {onClose && (
            <button onClick={onClose} className="p-1 rounded-xl text-stone-400 hover:bg-stone-100">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Active Role Identifier Pill */}
        <div className="px-3.5 py-2.5 rounded-2xl bg-[#E8F5E9] border border-[#2E7D32]/20 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-[#546E7A]">Current Context</p>
            <p className="text-xs font-black text-[#1B5E20] capitalize">{role.replace('_', ' ')}</p>
          </div>
          <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-[#2E7D32] text-white shadow-xs">
            Active
          </span>
        </div>

        {/* Navigation Group Header */}
        <div className="px-3 pt-1">
          <p className="text-[11px] font-bold text-[#546E7A] uppercase tracking-wider">
            Menu Navigation
          </p>
        </div>

        {/* Menu Links */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            if (item.roles && !item.roles.includes(role)) return null;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => {
                  if (onClose) onClose();
                }}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#2E7D32] text-white shadow-xs font-bold'
                      : 'text-[#263238] hover:bg-[#E8F5E9] hover:text-[#1B5E20]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center space-x-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#2E7D32]'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold tracking-wide ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : item.highlight
                            ? 'bg-[#FFF8E1] text-[#F9A825] border border-[#F9A825]/40'
                            : 'bg-[#E8F5E9] text-[#2E7D32] border border-[#2E7D32]/20'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* AI Assistant Banner */}
      <div className="p-3.5 rounded-2xl bg-[#E8F5E9] border border-[#2E7D32]/20 space-y-2">
        <div className="flex items-center space-x-2 text-[#1B5E20]">
          <Sparkles className="w-4 h-4 text-[#2E7D32]" />
          <span className="text-xs font-black uppercase tracking-wide">AI Leaf Diagnostic</span>
        </div>
        <p className="text-[11px] text-[#263238] leading-tight font-medium">
          MobileNetV3 vision model for instant crop disease detection.
        </p>
        <NavLink
          to="/ai"
          onClick={() => {
            if (onClose) onClose();
          }}
          className="block text-center py-2 text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] rounded-xl transition-all shadow-xs"
        >
          Scan Crop Leaf
        </NavLink>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden md:flex flex-col justify-between w-64 bg-white border-r border-emerald-900/10 p-4 transition-all duration-300 shadow-[1px_0_4px_rgba(0,0,0,0.02)] min-h-[calc(100vh-65px)]">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Out Drawer Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity animate-in fade-in"
            onClick={onClose}
          />

          {/* Drawer panel */}
          <div className="relative w-72 max-w-[85vw] bg-white h-full p-4 shadow-2xl overflow-y-auto animate-in slide-in-from-left duration-200 z-50">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
