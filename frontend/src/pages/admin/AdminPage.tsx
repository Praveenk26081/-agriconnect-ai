import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  Bell,
  Search,
} from 'lucide-react';
import { GlassCard } from '../../components/ui/GlassCard';
import { api, isApiConfigured } from '../../services/api';
import { supabase, isSupabaseConfigured } from '../../services/supabase';

interface AdminStats {
  total_users: number;
  farmers_count: number;
  buyers_count: number;
  total_marketplace_products: number;
  total_trade_volume: number;
  ai_scans_processed: number;
  open_labour_jobs: number;
}

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  joined: string;
}

export const AdminPage: React.FC = () => {
  const [broadcastText, setBroadcastText] = useState('');
  const [broadcastStatus, setBroadcastStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState<AdminStats>({
    total_users: 0,
    farmers_count: 0,
    buyers_count: 0,
    total_marketplace_products: 0,
    total_trade_volume: 0,
    ai_scans_processed: 0,
    open_labour_jobs: 0,
  });
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadAdminData = async () => {
      try {
        if (isApiConfigured) {
          const [statsRes, usersRes] = await Promise.all([
            api.get('/admin/stats'),
            api.get('/admin/users'),
          ]);
          if (active) {
            if (statsRes.data) setStats(statsRes.data);
            if (Array.isArray(usersRes.data)) setUsers(usersRes.data);
          }
        } else if (isSupabaseConfigured && supabase) {
          const { data: profiles } = await supabase
            .from('profiles')
            .select('id, full_name, email, role, is_verified, created_at')
            .limit(100);
          if (active && profiles) {
            setUsers(
              profiles.map((p: any) => ({
                id: p.id,
                name: p.full_name || p.email,
                email: p.email,
                role: p.role,
                status: p.is_verified ? 'Verified' : 'Pending Verification',
                joined: (p.created_at || '').slice(0, 10),
              }))
            );
            setStats((prev) => ({
              ...prev,
              total_users: profiles.length,
              farmers_count: profiles.filter((p: any) => p.role === 'farmer').length,
              buyers_count: profiles.filter((p: any) => p.role === 'buyer' || p.role === 'trader').length,
            }));
          }
        }
      } catch (err) {
        console.warn('Unable to load live admin telemetry:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAdminData();
    return () => {
      active = false;
    };
  }, []);

  const handleVerify = async (id: string) => {
    try {
      if (isApiConfigured) {
        await api.patch(`/admin/users/${id}/verify`);
      } else if (isSupabaseConfigured && supabase) {
        await supabase.from('profiles').update({ is_verified: true }).eq('id', id);
      }
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status: 'Verified' } : u)));
    } catch {
      // ignore error
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastText.trim()) return;
    try {
      if (isApiConfigured) {
        const res = await api.post('/notifications/broadcast', {
          title: 'Platform Admin Advisory',
          message: broadcastText.trim(),
          target_role: 'all',
        });
        setBroadcastStatus(res.data?.message || 'Broadcast dispatched successfully.');
      } else {
        setBroadcastStatus('Connect Backend API (`VITE_API_URL`) to deliver live broadcasts.');
      }
      setBroadcastText('');
    } catch (err: any) {
      setBroadcastStatus(err?.response?.data?.detail || 'Broadcast dispatch failed.');
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-emerald-900/10">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-6 h-6 text-[#C62828]" />
            <h1 className="text-2xl sm:text-3xl font-black text-[#263238]">
              Platform Admin & Moderation Console
            </h1>
          </div>
          <p className="text-xs text-[#546E7A] mt-1 font-medium">
            Live database metrics oversight, account verification approvals & emergency broadcasts
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-5">
          <span className="text-xs text-[#546E7A] font-semibold">Registered Platform Users</span>
          <p className="text-2xl font-black text-[#263238] mt-1">{stats.total_users}</p>
          <span className="text-[11px] text-[#2E7D32] font-semibold">
            {stats.farmers_count} Farmers • {stats.buyers_count} Buyers
          </span>
        </GlassCard>

        <GlassCard className="p-5">
          <span className="text-xs text-[#546E7A] font-semibold">Total Escrow Volume</span>
          <p className="text-2xl font-black text-[#2E7D32] mt-1">₹{stats.total_trade_volume.toLocaleString()}</p>
          <span className="text-[11px] text-[#546E7A]">{stats.total_marketplace_products} Active Listings</span>
        </GlassCard>

        <GlassCard className="p-5">
          <span className="text-xs text-[#546E7A] font-semibold">AI Diagnostic Scans</span>
          <p className="text-2xl font-black text-[#6D4C41] mt-1">{stats.ai_scans_processed}</p>
          <span className="text-[11px] text-[#2E7D32]">Recorded Crop Diary & Vision Scans</span>
        </GlassCard>

        <GlassCard className="p-5">
          <span className="text-xs text-[#546E7A] font-semibold">Active Farm Jobs</span>
          <p className="text-2xl font-black text-[#F9A825] mt-1">{stats.open_labour_jobs} Open</p>
          <span className="text-[11px] text-[#546E7A]">Live Labour Marketplace</span>
        </GlassCard>
      </div>

      <div className="bg-white rounded-2xl border border-emerald-900/15 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-3">
          <div>
            <h3 className="text-sm font-black text-[#263238]">User Accounts & Verification Approvals</h3>
            <p className="text-xs text-[#546E7A]">Review registered accounts and Digital AgriConnect ID issuance</p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-[#546E7A]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-[#546E7A]">Loading registered accounts...</td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-[#546E7A]">No user accounts returned from backend registry yet.</td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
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
                    <td className="p-3 text-[#546E7A]">{u.joined}</td>
                    <td className="p-3 text-right space-x-2">
                      {u.status !== 'Verified' && (
                        <button
                          onClick={() => handleVerify(u.id)}
                          className="px-2.5 py-1 rounded-lg text-[10px] font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20]"
                        >
                          Approve
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="max-w-xl bg-white rounded-2xl border border-emerald-900/15 p-6 shadow-sm space-y-3">
        <h3 className="text-sm font-black text-[#263238] flex items-center space-x-2">
          <Bell className="w-4 h-4 text-[#C62828]" />
          <span>Emergency System-Wide Broadcast</span>
        </h3>
        <p className="text-xs text-[#546E7A]">
          Send urgent weather alerts or mandi advisories to all {stats.total_users} registered users
        </p>

        <form onSubmit={handleSendBroadcast} className="space-y-3">
          <textarea
            rows={3}
            required
            value={broadcastText}
            onChange={(e) => setBroadcastText(e.target.value)}
            placeholder="Enter advisory message..."
            className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl p-3 text-xs text-[#263238]"
          />

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-[#C62828] hover:bg-red-800 shadow-sm"
          >
            Dispatch Emergency Broadcast
          </button>

          {broadcastStatus && (
            <p className="text-xs font-semibold text-[#1B5E20]">{broadcastStatus}</p>
          )}
        </form>
      </div>
    </div>
  );
};
