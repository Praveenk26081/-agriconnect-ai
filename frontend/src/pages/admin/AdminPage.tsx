import React, { useState } from 'react';
import {
  ShieldAlert,
  Users,
  TrendingUp,
  Cpu,
  Store,
  CheckCircle,
  XCircle,
  Bell,
  Search,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
} from 'lucide-react';
import { GlassCard } from '../../components/ui/GlassCard';

export const AdminPage: React.FC = () => {
  const [broadcastText, setBroadcastText] = useState('');
  const [broadcastSent, setBroadcastSent] = useState(false);

  const [users, setUsers] = useState([
    { id: 'u1', name: 'Rajesh Patel', email: 'rajesh.patel@agriconnect.ai', role: 'Farmer', status: 'Verified', date: '12-Aug-2025' },
    { id: 'u2', name: 'Anita Sharma', email: 'anita.buyer@agriconnect.ai', role: 'Buyer', status: 'Verified', date: '01-Sep-2025' },
    { id: 'u3', name: 'Suresh Kumar', email: 'suresh.labour@agriconnect.ai', role: 'Labourer', status: 'Pending Verification', date: '15-Oct-2025' },
    { id: 'u4', name: 'Dr. Ramesh Verma', email: 'dr.verma@agriconnect.ai', role: 'Expert', status: 'Verified', date: '20-Jul-2025' },
  ]);

  const handleVerify = (id: string) => {
    setUsers(users.map((u) => (u.id === id ? { ...u, status: 'Verified' } : u)));
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    setBroadcastSent(true);
    setTimeout(() => {
      setBroadcastSent(false);
      setBroadcastText('');
    }, 3000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-emerald-900/10">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-6 h-6 text-[#C62828]" />
            <h1 className="text-2xl sm:text-3xl font-black text-[#263238]">
              Platform Admin & Moderation Console
            </h1>
          </div>
          <p className="text-xs text-[#546E7A] mt-1 font-medium">
            System metrics oversight, user verification approvals, marketplace audit & emergency broadcasts
          </p>
        </div>
      </div>

      {/* Admin Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-5">
          <span className="text-xs text-[#546E7A] font-semibold">Total Platform Users</span>
          <p className="text-2xl font-black text-[#263238] mt-1">14,850</p>
          <span className="text-[11px] text-[#2E7D32] font-semibold">9,200 Farmers • 3,400 Buyers</span>
        </GlassCard>

        <GlassCard className="p-5">
          <span className="text-xs text-[#546E7A] font-semibold">Total Escrow Volume</span>
          <p className="text-2xl font-black text-[#2E7D32] mt-1">₹1,84,50,000</p>
          <span className="text-[11px] text-[#546E7A]">850 Direct Listings</span>
        </GlassCard>

        <GlassCard className="p-5">
          <span className="text-xs text-[#546E7A] font-semibold">AI Diagnostic Scans</span>
          <p className="text-2xl font-black text-[#6D4C41] mt-1">42,100</p>
          <span className="text-[11px] text-[#2E7D32]">MobileNetV3 Accuracy: 98.2%</span>
        </GlassCard>

        <GlassCard className="p-5">
          <span className="text-xs text-[#546E7A] font-semibold">Active Farm Jobs</span>
          <p className="text-2xl font-black text-[#F9A825] mt-1">120 Open</p>
          <span className="text-[11px] text-[#546E7A]">1,450 Labourers Onboarded</span>
        </GlassCard>
      </div>

      {/* User Moderation Directory Table */}
      <div className="bg-white rounded-2xl border border-emerald-900/15 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-3">
          <div>
            <h3 className="text-sm font-black text-[#263238]">User Accounts & Verification Approvals</h3>
            <p className="text-xs text-[#546E7A]">Review KYC credentials and Digital AgriConnect ID issuance</p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-[#546E7A]" />
            <input
              type="text"
              placeholder="Search user or email..."
              className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-[#263238]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#263238]">
            <thead className="bg-stone-50 text-[#546E7A] uppercase text-[10px]">
              <tr>
                <th className="p-3">User Name</th>
                <th className="p-3">Email Address</th>
                <th className="p-3">Role</th>
                <th className="p-3">Status</th>
                <th className="p-3">Joined Date</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-stone-50/60">
                  <td className="p-3 font-bold text-[#263238]">{u.name}</td>
                  <td className="p-3 text-[#546E7A]">{u.email}</td>
                  <td className="p-3 font-semibold text-[#2E7D32]">{u.role}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.status === 'Verified' ? 'bg-[#E8F5E9] text-[#1B5E20]' : 'bg-[#FFF8E1] text-[#6D4C41]'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="p-3 text-[#546E7A]">{u.date}</td>
                  <td className="p-3 text-right space-x-2">
                    {u.status !== 'Verified' && (
                      <button
                        onClick={() => handleVerify(u.id)}
                        className="px-2.5 py-1 rounded-lg text-[10px] font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20]"
                      >
                        Approve
                      </button>
                    )}
                    <button className="px-2.5 py-1 rounded-lg text-[10px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100">
                      Flag
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Emergency Broadcast Notification Generator */}
      <div className="max-w-xl bg-white rounded-2xl border border-emerald-900/15 p-6 shadow-sm space-y-3">
        <h3 className="text-sm font-black text-[#263238] flex items-center space-x-2">
          <Bell className="w-4 h-4 text-[#C62828]" />
          <span>Emergency System-Wide Broadcast</span>
        </h3>
        <p className="text-xs text-[#546E7A]">
          Send urgent weather alerts or mandi advisories to all 14,850 active platform users
        </p>

        <form onSubmit={handleSendBroadcast} className="space-y-3">
          <textarea
            rows={3}
            value={broadcastText}
            onChange={(e) => setBroadcastText(e.target.value)}
            placeholder="e.g. Weather Warning: Thunderstorms & hail expected across Northern Punjab tonight. Cover harvested crops."
            className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl p-3 text-xs text-[#263238]"
          />

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-[#C62828] hover:bg-red-800 shadow-sm"
          >
            {broadcastSent ? '✓ Broadcast Delivered to 14,850 Users!' : 'Dispatch Emergency Broadcast'}
          </button>
        </form>
      </div>
    </div>
  );
};
