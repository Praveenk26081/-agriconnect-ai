import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Plus,
  Bell,
  User,
  Sparkles,
  Tractor,
  Droplets,
  Sprout,
  AlertTriangle,
  Calendar,
  Activity,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  ChevronRight,
  ArrowRight,
  Clock,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { WeatherForecastCard } from '../../components/dashboard/WeatherForecastCard';
import { DigitalTwinMap } from '../../components/dashboard/DigitalTwinMap';
import { AICropDiary } from '../../components/dashboard/AICropDiary';
import { SmartIoTDashboard } from '../../components/dashboard/SmartIoTDashboard';
import { QuickActionsModal } from '../../components/dashboard/QuickActionsModal';
import { NotificationsDrawer } from '../../components/dashboard/NotificationsDrawer';
import {
  FarmField,
  getFarmerFields,
  calculateFarmHealthScore,
} from '../../services/digitalTwinService';

export const DashboardPage: React.FC = () => {
  const { user, role } = useAuth();
  const navigate = useNavigate();

  const [fields, setFields] = useState<FarmField[]>([]);
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [selectedCropStage, setSelectedCropStage] = useState('Fruit/Grain Development');

  const district = user?.district || user?.location_city || '';
  const state = user?.state || user?.location_state || '';
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    loadFields();
  }, [user?.id]);

  const loadFields = async () => {
    const data = await getFarmerFields(user?.id);
    setFields(data);
  };

  const healthScore = calculateFarmHealthScore(fields);
  const totalAcres = fields.reduce((sum, f) => sum + (f.area_acres || 0), 0);
  const totalCost = fields.reduce((sum, f) => sum + (f.expenses_amount || 0), 0);
  const totalRevenue = fields.reduce((sum, f) => sum + (f.expected_revenue_amount || 0), 0);
  const totalProfit = totalRevenue - totalCost;
  const roiMarginPct = totalCost > 0 ? Math.round(((totalProfit / totalCost) * 100) * 10) / 10 : 0;

  // Lifecycle stages
  const stages = [
    { name: 'Seed / Sowing', icon: '🌱' },
    { name: 'Germination', icon: '🌿' },
    { name: 'Vegetative Growth', icon: '🍃' },
    { name: 'Flowering', icon: '🌸' },
    { name: 'Fruit/Grain Development', icon: '🍅' },
    { name: 'Harvest Ready', icon: '🌾' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* ==================================================== */}
      {/* 1. HEADER (AgriConnect AI with Actions)              */}
      {/* ==================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-emerald-900/10">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2E7D32] animate-pulse"></span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#1B5E20] tracking-tight">
              AgriConnect <span className="text-[#2E7D32]">AI</span>
            </h1>
          </div>
          <p className="text-xs sm:text-sm font-bold text-[#6D4C41] mt-0.5 flex flex-wrap items-center gap-1.5">
            <span className="uppercase">{role.replace('_', ' ')}</span>
            {(district || state) && (
              <>
                <span>•</span>
                <span>{[district, state].filter(Boolean).join(', ')}</span>
              </>
            )}
          </p>
        </div>

        {/* Header Action Buttons (+ Button, Notifications, Profile) */}
        <div className="flex items-center space-x-2.5">
          {/* + Button (Quick Actions) */}
          <button
            type="button"
            onClick={() => setQuickActionsOpen(true)}
            className="px-4 py-2 rounded-2xl text-xs font-black text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center space-x-1.5 transition-all cursor-pointer"
            title="Open Quick Action Menu"
          >
            <Plus className="w-4 h-4" />
            <span>Quick Action</span>
          </button>

          {/* Notifications Button */}
          <button
            type="button"
            onClick={() => setNotificationsOpen(true)}
            className="p-2.5 rounded-2xl border border-stone-200 bg-white hover:bg-[#E8F5E9] text-[#263238] shadow-xs relative transition-all"
            title="View Realtime Notifications"
          >
            <Bell className="w-4 h-4 text-[#2E7D32]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white font-bold text-[9px] flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Profile Button */}
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="flex items-center space-x-2 p-1.5 pr-3 rounded-2xl border border-stone-200 bg-white hover:bg-stone-50 shadow-xs transition-all"
            title="View Profile & Settings"
          >
            {user?.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user?.full_name || 'Member'}
                className="w-7 h-7 rounded-xl object-cover ring-1 ring-[#2E7D32]"
              />
            ) : (
              <div className="w-7 h-7 rounded-xl bg-[#2E7D32] text-white flex items-center justify-center text-xs font-black">
                {(user?.full_name || 'M').charAt(0).toUpperCase()}
              </div>
            )}
            <span className="text-xs font-bold text-[#263238] hidden sm:inline">
              {user?.full_name?.split(' ')[0] || 'Account'}
            </span>
          </button>
        </div>
      </div>

      {/* ==================================================== */}
      {/* 2. TODAY'S FORECAST CARD                            */}
      {/* ==================================================== */}
      <WeatherForecastCard district={district} state={state} />

      {/* ==================================================== */}
      {/* 3. FARM DIGITAL TWIN & INTERACTIVE MAP              */}
      {/* ==================================================== */}
      <DigitalTwinMap fields={fields} />

      {/* ==================================================== */}
      {/* 4. AI CROP DIARY & WEEKLY GROWTH TIMELINE           */}
      {/* ==================================================== */}
      <AICropDiary />

      {/* ==================================================== */}
      {/* 5. SMART IOT DASHBOARD (7 Sensors LIVE)             */}
      {/* ==================================================== */}
      <SmartIoTDashboard />

      {/* ==================================================== */}
      {/* 6. MY CROPS & LIFECYCLE STAGE TRACKER               */}
      {/* ==================================================== */}
      <div className="bg-white rounded-3xl border border-emerald-900/10 shadow-[0_2px_8px_rgba(0,0,0,0.03)] p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
              <Sprout className="w-5 h-5 text-[#2E7D32]" />
            </div>
            <div>
              <h3 className="text-sm font-black text-[#263238]">My Crops & Botanical Lifecycle Stage</h3>
              <p className="text-[11px] text-[#546E7A] font-medium">
                {fields.length > 0
                  ? `Active parcel: ${fields[0].field_name} (${fields[0].crop_name})`
                  : 'No crop parcels logged yet — add a field via Quick Action'}
              </p>
            </div>
          </div>

          <span className="text-xs font-bold text-[#1B5E20] bg-[#E8F5E9] px-3 py-1 rounded-xl">
            {fields[0]?.expected_harvest_date ? `Target Harvest: ${fields[0].expected_harvest_date}` : `${fields.length} Parcels`}
          </span>
        </div>

        {/* Botanical Lifecycle Horizontal Tracker */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
          {stages.map((st, idx) => {
            const isCurrent = selectedCropStage === st.name;
            return (
              <button
                key={st.name}
                type="button"
                onClick={() => setSelectedCropStage(st.name)}
                className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center ${
                  isCurrent
                    ? 'bg-[#E8F5E9] border-[#2E7D32] ring-2 ring-[#2E7D32]/30 shadow-xs'
                    : 'bg-[#FFFDF7] border-stone-200 hover:bg-stone-50'
                }`}
              >
                <span className="text-xl mb-1">{st.icon}</span>
                <span className="text-[11px] font-bold text-[#263238] leading-tight">{st.name}</span>
                <span className={`text-[9px] font-black uppercase mt-1 ${isCurrent ? 'text-[#1B5E20]' : 'text-stone-400'}`}>
                  {isCurrent ? 'Current Stage' : `Phase ${idx + 1}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================================================== */}
      {/* 7. FARM HEALTH & AI AGRONOMY RECOMMENDATIONS         */}
      {/* ==================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Farm Health Score (4 cols) */}
        <div className="md:col-span-4 bg-white rounded-3xl border border-emerald-900/10 shadow-[0_2px_8px_rgba(0,0,0,0.03)] p-5 space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <h3 className="text-sm font-black text-[#263238]">Farm Health Score</h3>
              <span className="text-[10px] font-bold text-[#2E7D32] bg-[#E8F5E9] px-2 py-0.5 rounded-md">
                Transparent Index
              </span>
            </div>

            <div className="text-center py-4 space-y-1">
              <span className="text-5xl font-black text-[#2E7D32] tracking-tight">{healthScore}%</span>
              <p className="text-xs font-bold text-[#263238]">
                {fields.length > 0 ? 'Computed from Registered Field Parcels' : 'Add a field parcel to compute Farm Health Score'}
              </p>
              <p className="text-[11px] text-[#546E7A]">Tracking {fields.length} active parcel(s)</p>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-[#546E7A] bg-[#FFFDF7] p-3 rounded-2xl border border-stone-200">
            <div className="flex justify-between">
              <span>Registered Area:</span>
              <span className="font-bold text-[#2E7D32]">{totalAcres.toFixed(1)} Acres</span>
            </div>
            <div className="flex justify-between">
              <span>Crop Health Signals:</span>
              <span className="font-bold text-[#2E7D32]">{fields[0]?.health_status || 'None Logged'}</span>
            </div>
            <div className="flex justify-between">
              <span>Irrigation Status:</span>
              <span className="font-bold text-[#2E7D32]">{fields[0]?.irrigation_status || 'Not Configured'}</span>
            </div>
          </div>
        </div>

        {/* AI Smart Recommendations (8 cols) */}
        <div className="md:col-span-8 bg-white rounded-3xl border border-emerald-900/10 shadow-[0_2px_8px_rgba(0,0,0,0.03)] p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-stone-100 pb-2">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#F9A825]" />
              <h3 className="text-sm font-black text-[#263238]">Smart Farming & AI Recommendations</h3>
            </div>
            <Link to="/ai" className="text-xs font-bold text-[#2E7D32] hover:underline flex items-center space-x-1">
              <span>Open AI Copilot</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-[#E8F5E9]/70 border border-[#2E7D32]/25 space-y-1">
              <span className="font-bold text-[#1B5E20] flex items-center space-x-1">
                <Droplets className="w-3.5 h-3.5 text-[#2E7D32]" />
                <span>Smart Irrigation Advisory</span>
              </span>
              <p className="text-[#263238] text-[11px] leading-relaxed">
                Run Field A drip lines for 35 mins at 08:00 AM. Hold Field C irrigation due to 85% standing moisture.
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-[#FFF8E1] border border-[#F9A825]/30 space-y-1">
              <span className="font-bold text-[#6D4C41] flex items-center space-x-1">
                <AlertTriangle className="w-3.5 h-3.5 text-[#F9A825]" />
                <span>Nutrient & Fertilizer Window</span>
              </span>
              <p className="text-[#263238] text-[11px] leading-relaxed">
                Apply Potassium Nitrate (13-0-45) foliar spray on Tomato block to enhance fruit weight and uniform sizing.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================== */}
      {/* 8. FINANCIAL FARM DATA OVERVIEW                      */}
      {/* ==================================================== */}
      <div className="bg-white rounded-3xl border border-emerald-900/10 shadow-[0_2px_8px_rgba(0,0,0,0.03)] p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-stone-100 pb-2">
          <div className="flex items-center space-x-2">
            <DollarSign className="w-4 h-4 text-[#2E7D32]" />
            <h3 className="text-sm font-black text-[#263238]">Digital Twin Farm Financial Economics</h3>
          </div>
          <span className="text-xs font-bold text-[#546E7A]">
            {fields.length} Active Parcel(s) ({totalAcres.toFixed(1)} Acres)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
            <span className="text-xs font-bold text-[#546E7A] block">Total Farm Expenses</span>
            <span className="text-xl font-black text-rose-700 mt-1 block">
              ₹{totalCost.toLocaleString()}
            </span>
            <span className="text-[10px] text-[#546E7A]">Computed from registered field expenses</span>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
            <span className="text-xs font-bold text-[#546E7A] block">Expected Revenue</span>
            <span className="text-xl font-black text-[#2E7D32] mt-1 block">
              ₹{totalRevenue.toLocaleString()}
            </span>
            <span className="text-[10px] text-[#546E7A]">Aggregated across active crops</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#E8F5E9] border border-[#2E7D32]/30">
            <span className="text-xs font-bold text-[#1B5E20] block">Estimated Net Profit</span>
            <span className="text-xl font-black text-[#1B5E20] mt-1 block">
              ₹{totalProfit.toLocaleString()}
            </span>
            <span className="text-[10px] text-[#1B5E20] font-bold">Margin: {roiMarginPct}% ROI</span>
          </div>
        </div>
      </div>

      {/* MODALS */}
      <QuickActionsModal
        isOpen={quickActionsOpen}
        onClose={() => setQuickActionsOpen(false)}
        onFieldAdded={loadFields}
      />

      <NotificationsDrawer
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />
    </div>
  );
};

export default DashboardPage;
