import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  MessageSquareHeart,
  Store,
  Sparkles,
  Users,
  UserCircle,
} from 'lucide-react';

export const BottomNav: React.FC = () => {
  const navItems = [
    { label: 'Home', path: '/dashboard', icon: Home },
    { label: 'Community', path: '/community', icon: MessageSquareHeart },
    { label: 'Market', path: '/marketplace', icon: Store },
    { label: 'AI Farm', path: '/ai', icon: Sparkles },
    { label: 'Jobs', path: '/labour', icon: Users },
    { label: 'Profile', path: '/profile', icon: UserCircle },
  ];

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-[#FFFDF7]/95 backdrop-blur-md border-t border-emerald-900/10 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] px-2 py-1.5"
      aria-label="Mobile Navigation"
    >
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-150 ${
                  isActive
                    ? 'bg-[#2E7D32] text-white font-bold shadow-sm'
                    : 'text-[#546E7A] hover:text-[#2E7D32]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-[#546E7A]'}`} />
                  <span
                    className={`text-[11px] leading-tight mt-0.5 ${
                      isActive ? 'text-white font-bold' : 'text-[#546E7A] font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
