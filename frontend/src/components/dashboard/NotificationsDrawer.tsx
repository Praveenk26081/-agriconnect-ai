import React from 'react';
import {
  Bell,
  X,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  CloudRain,
  Package,
  Sparkles,
} from 'lucide-react';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'alert' | 'weather' | 'order' | 'payment' | 'info';
  time: string;
  read: boolean;
}

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const notifications: NotificationItem[] = [
    {
      id: 'n1',
      title: 'Rain Storm Warning',
      message: 'Ludhiana Agromet advisory indicates isolated heavy showers in 72 hours. Fasten greenhouse plastic sheets.',
      type: 'weather',
      time: '15 mins ago',
      read: false,
    },
    {
      id: 'n2',
      title: 'Produce Direct Order Received',
      message: 'Anita Sharma (Delhi Organic Agro) placed an order for 20 Quintals of Hybrid Tomato at ₹3,200/Q.',
      type: 'order',
      time: '1 hour ago',
      read: false,
    },
    {
      id: 'n3',
      title: 'Escrow Payout Settled',
      message: '₹48,000 released directly to your SBI Account (••••4012) for Basmati Rice consignment.',
      type: 'payment',
      time: '3 hours ago',
      read: true,
    },
    {
      id: 'n4',
      title: 'Soil Moisture Advisory',
      message: 'Field A soil moisture probe measured 68% VWC. Drip irrigation automated cycle successfully completed.',
      type: 'info',
      time: '5 hours ago',
      read: true,
    },
  ];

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
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3 rounded-2xl border transition-all ${
                  !n.read ? 'bg-[#E8F5E9]/50 border-[#2E7D32]/30' : 'bg-[#FFFDF7] border-stone-200'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-[#263238] flex items-center space-x-1">
                    {!n.read && <span className="w-2 h-2 rounded-full bg-[#2E7D32]"></span>}
                    <span>{n.title}</span>
                  </span>
                  <span className="text-[10px] text-[#546E7A]">{n.time}</span>
                </div>
                <p className="text-[11px] text-[#546E7A] leading-relaxed">{n.message}</p>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl font-bold text-xs text-[#263238] bg-stone-100 hover:bg-stone-200"
        >
          Close Drawer
        </button>
      </div>
    </div>
  );
};
