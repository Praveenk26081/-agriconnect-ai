import React, { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { api, isApiConfigured } from '../../services/api';
import { supabase, isSupabaseConfigured } from '../../services/supabase';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  created_at?: string;
  is_read?: boolean;
}

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({ isOpen, onClose }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        if (isApiConfigured) {
          const res = await api.get('/notifications/');
          if (active && Array.isArray(res.data)) {
            setNotifications(res.data);
          }
        } else if (isSupabaseConfigured && supabase) {
          const { data } = await supabase
            .from('notifications')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(20);
          if (active && data) {
            setNotifications(data as NotificationItem[]);
          }
        }
      } catch {
        // Keep empty list when unreachable
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
      <div className="bg-white max-w-sm w-full h-full p-5 border-l border-emerald-900/15 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-200">
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center space-x-2">
              <Bell className="w-5 h-5 text-[#2E7D32]" />
              <h3 className="text-sm font-black text-[#263238]">Notifications Center</h3>
            </div>
            <button onClick={onClose} className="p-1 rounded-xl text-stone-400 hover:bg-stone-100">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-2.5 overflow-y-auto max-h-[80vh] pr-1 text-xs">
            {loading ? (
              <p className="text-center text-[#546E7A] py-8">Loading notifications...</p>
            ) : notifications.length === 0 ? (
              <p className="text-center text-[#546E7A] py-8">No unread notifications right now.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3 rounded-2xl border transition-all ${
                    !n.is_read ? 'bg-[#E8F5E9]/50 border-[#2E7D32]/30' : 'bg-[#FFFDF7] border-stone-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-[#263238] flex items-center space-x-1">
                      {!n.is_read && <span className="w-2 h-2 rounded-full bg-[#2E7D32]"></span>}
                      <span>{n.title}</span>
                    </span>
                    {n.created_at && <span className="text-[10px] text-[#546E7A]">{n.created_at.slice(0, 10)}</span>}
                  </div>
                  <p className="text-[11px] text-[#546E7A] leading-relaxed">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-xs"
        >
          Close Drawer
        </button>
      </div>
    </div>
  );
};
