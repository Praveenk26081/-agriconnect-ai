import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  User,
  Tractor,
  Globe,
  Lock,
  CreditCard,
  QrCode,
  ShieldCheck,
  Camera,
  CheckCircle2,
  Save,
  LogOut,
  MapPin,
  Bell,
  Palette,
  Eye,
  Building,
  Smartphone,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Share2,
  Printer,
  RotateCw,
  Sparkles,
  DollarSign,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { UserRole } from '../../types';
import { SettingsToggle } from './components/SettingsToggle';
import {
  SecurityModal,
  PaymentMethodsModal,
  LogoutConfirmModal,
} from './components/SettingsModals';

export const SettingsPage: React.FC = () => {
  const { user, role, setRole, updateProfile, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // Active Tab: 'profile' | 'farm' | 'preferences' | 'security' | 'card'
  const [activeTab, setActiveTab] = useState<'profile' | 'farm' | 'preferences' | 'security' | 'card'>('profile');
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Modals state
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Tab 1: Profile Form State
  const [fullName, setFullName] = useState(user?.full_name || 'Rajesh Patel');
  const [email, setEmail] = useState(user?.email || 'rajesh.farmer@agriconnect.ai');
  const [phone, setPhone] = useState(user?.phone || '+91 9876543210');
  const [bio, setBio] = useState(user?.bio || 'Organic vegetable & grain producer specializing in hybrid tomato, sharbati wheat and basmati rice.');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=300&q=80');
  const [village, setVillage] = useState(user?.village || 'Village GT Road');
  const [taluk, setTaluk] = useState(user?.taluk || 'Samrala');
  const [district, setDistrict] = useState(user?.district || 'Ludhiana');
  const [state, setState] = useState(user?.state || 'Punjab');
  const [pincode, setPincode] = useState(user?.pincode || '141114');

  // Tab 2: Farm Form State
  const [farmName, setFarmName] = useState('Ludhiana Organic Farm & Fields');
  const [farmSize, setFarmSize] = useState(user?.farm_size_acres?.toString() || '15.5');
  const [soilType, setSoilType] = useState(user?.soil_type || 'Alluvial Sandy Loam');
  const [irrigation, setIrrigation] = useState(user?.irrigation_type || 'Drip & Tube Well System');
  const [crops, setCrops] = useState((user?.primary_crops || ['Hybrid Tomato', 'Sharbati Wheat', 'Basmati Rice']).join(', '));
  const [gpsCoords, setGpsCoords] = useState('30.9010° N, 75.8573° E');

  // Tab 3: Preferences State
  const [language, setLanguage] = useState(() => localStorage.getItem('agri_pref_lang') || user?.preferred_language || 'en');
  const [largeText, setLargeText] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [notifWeather, setNotifWeather] = useState(true);
  const [notifDisease, setNotifDisease] = useState(true);
  const [notifMarket, setNotifMarket] = useState(true);
  const [notifOrders, setNotifOrders] = useState(true);
  const [notifGovt, setNotifGovt] = useState(true);

  // Tab 4: Security & Payouts State
  const [bankAccount, setBankAccount] = useState('State Bank of India ••••4012 (Verified)');
  const [upiId, setUpiId] = useState('rajesh.patel@okaxis');

  const agriId = user?.agriconnect_id || 'AC-FAR-ERD-000001';
  const verificationUrl = `${window.location.origin}/verify/${agriId}`;

  // 12 Regional Indian Languages
  const languagesList = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
    { code: 'te', label: 'Telugu', native: 'తెలుగు' },
    { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
    { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
    { code: 'bn', label: 'Bengali', native: 'বাংলা' },
    { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
    { code: 'mr', label: 'Marathi', native: 'मराठी' },
    { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
    { code: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ' },
    { code: 'as', label: 'Assamese', native: 'অসমীয়া' },
  ];

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        setAvatarUrl(reader.result as string);
        updateProfile({ avatar_url: reader.result as string });
        showToast('✓ Profile photo updated successfully!');
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      full_name: fullName,
      phone,
      bio,
      village,
      taluk,
      district,
      state,
      pincode,
    });
    showToast('✓ Profile details saved successfully!');
  };

  const handleSaveFarm = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      farm_size_acres: parseFloat(farmSize) || 15.5,
      soil_type: soilType,
      irrigation_type: irrigation,
      primary_crops: crops.split(',').map((c) => c.trim()),
    });
    showToast('✓ Farm records updated successfully!');
  };

  const handleLanguageSelect = (code: string) => {
    setLanguage(code);
    localStorage.setItem('agri_pref_lang', code);
    updateProfile({ preferred_language: code });
    showToast(`✓ Language updated to ${languagesList.find((l) => l.code === code)?.label}!`);
  };

  const showToast = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-24 text-[#263238]">
      {/* ==================================================== */}
      {/* 1. TOP PROFILE HERO BANNER                           */}
      {/* ==================================================== */}
      <div className="bg-white rounded-3xl border border-emerald-900/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            {/* Avatar with Camera Overlay */}
            <div className="relative flex-shrink-0">
              <img
                src={avatarUrl}
                alt={fullName}
                className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl object-cover ring-3 ring-[#2E7D32]/30 shadow-sm"
              />
              <label
                htmlFor="profile-avatar-input"
                className="absolute -bottom-1.5 -right-1.5 p-1.5 rounded-xl bg-[#2E7D32] text-white cursor-pointer hover:bg-[#1B5E20] shadow-md transition-transform hover:scale-105"
                title="Change Profile Photo"
              >
                <Camera className="w-3.5 h-3.5" />
                <input
                  id="profile-avatar-input"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Name & Identity */}
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <h2 className="text-xl sm:text-2xl font-black text-[#263238] tracking-tight">{fullName}</h2>
                <span className="flex items-center text-[10px] font-black uppercase text-[#1B5E20] bg-[#E8F5E9] px-2.5 py-0.5 rounded-full border border-[#2E7D32]/25">
                  <ShieldCheck className="w-3 h-3 mr-1 text-[#2E7D32]" />
                  <span>Verified</span>
                </span>
              </div>
              <p className="text-xs text-[#546E7A] font-medium">{email}</p>
              <p className="text-xs font-semibold text-[#2E7D32] flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>{village}, {district} • {state}</span>
              </p>
            </div>
          </div>

          {/* Quick Actions (Digital ID Pill + Workspace Selector) */}
          <div className="flex flex-col items-start sm:items-end space-y-2">
            <span className="font-mono text-xs font-black text-[#1B5E20] bg-[#E8F5E9] px-3 py-1 rounded-xl border border-[#2E7D32]/25">
              {agriId}
            </span>
            <div className="flex items-center space-x-2">
              <span className="text-[11px] text-[#546E7A] font-bold">Role:</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#2E7D32] text-white">
                {role.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Role Switcher Chips */}
        <div className="mt-5 pt-4 border-t border-stone-100 flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-bold text-[#546E7A] whitespace-nowrap mr-1">Switch Workspace:</span>
          {[
            { r: 'farmer', label: 'Farmer 🌾' },
            { r: 'labour', label: 'Labour 👷' },
            { r: 'buyer', label: 'Buyer 🛒' },
            { r: 'trader', label: 'Trader 🤝' },
            { r: 'seller', label: 'Seller 🏪' },
            { r: 'agriculture_expert', label: 'Expert 🔬' },
            { r: 'veterinarian', label: 'Vet 🩺' },
            { r: 'admin', label: 'Admin 🛡️' },
          ].map((item) => (
            <button
              key={item.r}
              type="button"
              onClick={() => setRole(item.r as UserRole)}
              className={`px-3 py-1 rounded-xl font-bold whitespace-nowrap text-[11px] border transition-all ${
                role === item.r
                  ? 'bg-[#2E7D32] text-white border-[#2E7D32] shadow-xs'
                  : 'bg-[#FFFDF7] border-stone-200 text-[#263238] hover:bg-stone-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Save Confirmation Toast */}
      {saveToast && (
        <div className="p-3.5 rounded-2xl bg-[#E8F5E9] border border-[#2E7D32]/30 text-xs text-[#1B5E20] font-bold flex items-center space-x-2 animate-in fade-in shadow-xs">
          <Sparkles className="w-4 h-4 text-[#2E7D32]" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* ==================================================== */}
      {/* 2. SIMPLE & PROFESSIONAL TAB NAVIGATION              */}
      {/* ==================================================== */}
      <div className="flex items-center space-x-2 border-b border-emerald-900/10 pb-1 overflow-x-auto">
        {[
          { key: 'profile', label: 'Personal Profile', icon: User },
          { key: 'farm', label: 'Farm & Land', icon: Tractor },
          { key: 'preferences', label: 'Preferences & Language', icon: Globe },
          { key: 'security', label: 'Security & Payouts', icon: Lock },
          { key: 'card', label: 'Digital Agri ID', icon: QrCode },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center space-x-2 whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-[#2E7D32] text-white shadow-xs'
                  : 'bg-white border border-stone-200 text-[#546E7A] hover:bg-[#E8F5E9] hover:text-[#1B5E20]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ==================================================== */}
      {/* TAB 1: PERSONAL PROFILE FORM                         */}
      {/* ==================================================== */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl border border-emerald-900/10 shadow-xs p-6 space-y-5">
          <div className="border-b border-stone-100 pb-3">
            <h3 className="text-sm font-black text-[#263238]">Personal Information & Location</h3>
            <p className="text-xs text-[#546E7A] font-medium">Keep your legal contact details and residential address up to date</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-[#546E7A] mb-1">Full Legal Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3.5 py-2.5 font-bold text-[#263238] focus:outline-none focus:border-[#2E7D32]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#546E7A] mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3.5 py-2.5 font-bold text-[#263238] focus:outline-none focus:border-[#2E7D32]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#546E7A] mb-1">Verified Phone Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3.5 py-2.5 font-bold text-[#263238] focus:outline-none focus:border-[#2E7D32]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#546E7A] mb-1">Postal Pincode</label>
              <input
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3.5 py-2.5 font-bold text-[#263238] focus:outline-none focus:border-[#2E7D32]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#546E7A] mb-1 text-xs">Farmer Bio & Specialization</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl p-3 text-xs font-medium text-[#263238] focus:outline-none focus:border-[#2E7D32]"
            />
          </div>

          {/* Location details */}
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3 text-xs">
            <span className="font-bold text-[#546E7A] uppercase text-[11px]">Location & Postal Jurisdiction</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[10px] text-[#546E7A] font-semibold mb-0.5">Village</label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 font-bold text-[#263238]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#546E7A] font-semibold mb-0.5">Taluk / Tehsil</label>
                <input
                  type="text"
                  value={taluk}
                  onChange={(e) => setTaluk(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 font-bold text-[#263238]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#546E7A] font-semibold mb-0.5">District</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 font-bold text-[#263238]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#546E7A] font-semibold mb-0.5">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 font-bold text-[#263238]"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center space-x-1.5 transition-all cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Profile Changes</span>
            </button>
          </div>
        </form>
      )}

      {/* ==================================================== */}
      {/* TAB 2: FARM & LANDHOLDING FORM                       */}
      {/* ==================================================== */}
      {activeTab === 'farm' && (
        <form onSubmit={handleSaveFarm} className="bg-white rounded-3xl border border-emerald-900/10 shadow-xs p-6 space-y-5">
          <div className="border-b border-stone-100 pb-3">
            <h3 className="text-sm font-black text-[#263238]">Farm Landholding & Agronomic Profile</h3>
            <p className="text-xs text-[#546E7A] font-medium">Manage your soil type, acreage, irrigation equipment and GPS coordinates</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-[#546E7A] mb-1">Farm / Estate Name</label>
              <input
                type="text"
                required
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3.5 py-2.5 font-bold text-[#263238]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#546E7A] mb-1">Total Land Size (Acres)</label>
              <input
                type="number"
                step="0.5"
                required
                value={farmSize}
                onChange={(e) => setFarmSize(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3.5 py-2.5 font-bold text-[#263238]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#546E7A] mb-1">Primary Soil Type</label>
              <select
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3.5 py-2.5 font-bold text-[#263238]"
              >
                <option value="Alluvial Sandy Loam">Alluvial Sandy Loam</option>
                <option value="Deep Alluvial Clay Loam">Deep Alluvial Clay Loam</option>
                <option value="Black Cotton Soil">Black Cotton Soil</option>
                <option value="Red Sandy Soil">Red Sandy Soil</option>
                <option value="Clayey Loam">Clayey Loam</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#546E7A] mb-1">Irrigation System</label>
              <input
                type="text"
                value={irrigation}
                onChange={(e) => setIrrigation(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3.5 py-2.5 font-bold text-[#263238]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#546E7A] mb-1 text-xs">Primary Crops Grown (Comma Separated)</label>
            <input
              type="text"
              value={crops}
              onChange={(e) => setCrops(e.target.value)}
              className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-[#263238]"
            />
          </div>

          <div className="p-3.5 rounded-2xl bg-[#E8F5E9]/60 border border-[#2E7D32]/25 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2 text-[#1B5E20]">
              <MapPin className="w-4 h-4 text-[#2E7D32]" />
              <div>
                <span className="font-bold block text-[11px]">GPS Field Coordinates</span>
                <span className="font-mono text-[11px] text-[#1B5E20]">{gpsCoords}</span>
              </div>
            </div>
            <span className="text-[10px] font-bold text-[#2E7D32] bg-white px-2 py-0.5 rounded-md border border-stone-200">
              GIS Satellite Linked
            </span>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center space-x-1.5 transition-all cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Update Farm Records</span>
            </button>
          </div>
        </form>
      )}

      {/* ==================================================== */}
      {/* TAB 3: PREFERENCES & LOCALIZATION                    */}
      {/* ==================================================== */}
      {activeTab === 'preferences' && (
        <div className="bg-white rounded-3xl border border-emerald-900/10 shadow-xs p-6 space-y-6">
          {/* 12-Language Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <div>
                <h3 className="text-sm font-black text-[#263238]">Application Language</h3>
                <p className="text-xs text-[#546E7A] font-medium">Select your preferred Indian regional language</p>
              </div>
              <button
                type="button"
                onClick={() => handleLanguageSelect('en')}
                className="text-[11px] font-bold text-[#2E7D32] hover:underline"
              >
                Reset to English
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {languagesList.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => handleLanguageSelect(l.code)}
                  className={`p-2.5 rounded-2xl border text-xs font-bold transition-all flex items-center justify-between ${
                    language === l.code
                      ? 'bg-[#2E7D32] text-white border-[#2E7D32] shadow-xs'
                      : 'bg-[#FFFDF7] border-stone-200 text-[#263238] hover:bg-stone-50'
                  }`}
                >
                  <span>{l.native}</span>
                  <span className={`text-[10px] ${language === l.code ? 'text-emerald-100' : 'text-[#546E7A]'}`}>
                    {l.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Theme & Display */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold text-[#263238]">Theme Appearance</h4>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {[
                { mode: 'light', label: 'Sunlight Natural ☀️' },
                { mode: 'dark', label: 'Dark Mode 🌙' },
                { mode: 'system', label: 'System Default ⚙️' },
              ].map((t) => (
                <button
                  key={t.mode}
                  type="button"
                  onClick={toggleTheme}
                  className={`py-2 px-3 rounded-2xl font-bold border transition-all text-center ${
                    theme === t.mode || (t.mode === 'light' && theme !== 'dark')
                      ? 'bg-[#2E7D32] text-white border-[#2E7D32]'
                      : 'bg-white border-stone-200 text-[#263238] hover:bg-stone-50'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notification Alerts */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold text-[#263238]">Instant Notification Preferences</h4>
            <div className="divide-y divide-stone-100 rounded-2xl border border-stone-200 overflow-hidden bg-[#FFFDF7]">
              <div className="p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#263238]">Weather & Rain Storm Advisories</p>
                  <p className="text-[11px] text-[#546E7A]">Alerts for heavy rainfall and frost warnings</p>
                </div>
                <SettingsToggle checked={notifWeather} onChange={setNotifWeather} />
              </div>

              <div className="p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#263238]">Crop Disease & Spore Outbreaks</p>
                  <p className="text-[11px] text-[#546E7A]">Local pest warnings and leaf blight updates</p>
                </div>
                <SettingsToggle checked={notifDisease} onChange={setNotifDisease} />
              </div>

              <div className="p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#263238]">Produce Orders & Escrow Payouts</p>
                  <p className="text-[11px] text-[#546E7A]">Buyer order updates and payment credits</p>
                </div>
                <SettingsToggle checked={notifOrders} onChange={setNotifOrders} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* TAB 4: SECURITY & PAYOUTS                            */}
      {/* ==================================================== */}
      {activeTab === 'security' && (
        <div className="bg-white rounded-3xl border border-emerald-900/10 shadow-xs p-6 space-y-6">
          <div className="border-b border-stone-100 pb-3">
            <h3 className="text-sm font-black text-[#263238]">Security, 2FA & Banking Payouts</h3>
            <p className="text-xs text-[#546E7A] font-medium">Protect your account credentials and configure direct bank escrow settlements</p>
          </div>

          {/* Banking Setup Card */}
          <div className="p-4 rounded-2xl bg-[#FFFDF7] border border-stone-200 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#263238] flex items-center space-x-1.5">
                <Building className="w-4 h-4 text-[#2E7D32]" />
                <span>Primary Bank Account & UPI Setup</span>
              </span>
              <button
                onClick={() => setPaymentModalOpen(true)}
                className="text-[11px] font-bold text-[#2E7D32] hover:underline"
              >
                Change Banking
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-xl bg-white border border-stone-200">
                <span className="text-[10px] text-[#546E7A] block">Linked Bank Account</span>
                <span className="font-black text-[#263238] text-xs">{bankAccount}</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-stone-200">
                <span className="text-[10px] text-[#546E7A] block">Primary Mandi UPI ID</span>
                <span className="font-black text-[#2E7D32] text-xs">{upiId}</span>
              </div>
            </div>
          </div>

          {/* Password & 2FA */}
          <div className="p-4 rounded-2xl bg-[#FFFDF7] border border-stone-200 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#263238] flex items-center space-x-1.5">
                <Lock className="w-4 h-4 text-[#2E7D32]" />
                <span>Account Password & 2FA Authentication</span>
              </span>
              <button
                onClick={() => setSecurityModalOpen(true)}
                className="text-[11px] font-bold text-[#2E7D32] hover:underline"
              >
                Update Password
              </button>
            </div>

            <p className="text-[11px] text-[#546E7A]">
              Two-Factor Authentication (2FA) is active. SMS verification codes are sent to {phone}.
            </p>
          </div>

          {/* Active Sessions */}
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2 text-xs">
            <span className="font-bold text-[#546E7A] uppercase text-[11px]">Authorized Device Sessions</span>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-stone-200">
              <div className="flex items-center space-x-2">
                <Smartphone className="w-4 h-4 text-[#2E7D32]" />
                <div>
                  <p className="font-bold text-[#263238]">Current Browser Session (Windows 11)</p>
                  <p className="text-[10px] text-[#546E7A]">Ludhiana, India • Active Now</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-[#2E7D32] bg-[#E8F5E9] px-2 py-0.5 rounded-full">
                Active
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* TAB 5: DIGITAL AGRI ID CARD                          */}
      {/* ==================================================== */}
      {activeTab === 'card' && (
        <div className="bg-white rounded-3xl border border-emerald-900/10 shadow-xs p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h3 className="text-sm font-black text-[#263238]">Digital AgriConnect ID Card</h3>
              <p className="text-xs text-[#546E7A] font-medium">Application-level credential with QR verification gateway</p>
            </div>
            <button
              onClick={() => setIsCardFlipped(!isCardFlipped)}
              className="text-xs font-bold text-[#2E7D32] hover:underline flex items-center space-x-1"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Flip Card</span>
            </button>
          </div>

          {/* Interactive Card */}
          <div className="max-w-md mx-auto cursor-pointer" onClick={() => setIsCardFlipped(!isCardFlipped)}>
            {!isCardFlipped ? (
              <div className="rounded-3xl p-6 bg-gradient-to-br from-[#1B5E20] via-[#2E7D32] to-[#388E3C] text-white shadow-xl space-y-4 border border-emerald-400/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">🌾</span>
                    <div>
                      <h4 className="text-xs font-black tracking-wide">AGRICONNECT AI</h4>
                      <p className="text-[8px] text-emerald-200 tracking-wider uppercase font-bold">
                        Digital Agricultural Ecosystem
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-amber-400 text-stone-900 shadow">
                    {role.replace('_', ' ')}
                  </span>
                </div>

                <div className="flex items-center space-x-3.5 pt-1">
                  <img
                    src={avatarUrl}
                    alt={fullName}
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-white/60 shadow-md"
                  />
                  <div>
                    <h5 className="text-sm font-black text-white">{fullName}</h5>
                    <p className="text-[11px] text-emerald-100">{village}, {district}</p>
                    <p className="font-mono text-xs font-black text-amber-300 pt-0.5">{agriId}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-emerald-400/30 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[9px] text-emerald-200 block">Status</span>
                    <span className="font-bold flex items-center space-x-1 text-white text-[11px]">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                      <span>Verified Profile</span>
                    </span>
                  </div>
                  <div className="bg-white p-1 rounded-lg">
                    <QRCodeSVG value={verificationUrl} size={40} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl p-6 bg-[#263238] text-white shadow-xl space-y-3 border border-stone-600 min-h-[190px]">
                <h4 className="text-xs font-black uppercase text-emerald-400">Card Verification Details</h4>
                <div className="space-y-1.5 text-xs text-stone-300">
                  <p><strong>Taluk:</strong> {taluk}, {state}</p>
                  <p><strong>Landholding:</strong> {farmSize} Acres ({soilType})</p>
                  <p><strong>Registry Code:</strong> PB-LDH-2026</p>
                </div>
                <p className="text-[10px] text-stone-400 pt-2 border-t border-stone-700">
                  Tap card to flip back to front
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-center space-x-3 pt-2 text-xs">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl font-bold text-[#263238] bg-stone-100 hover:bg-stone-200 flex items-center space-x-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Card</span>
            </button>
            <Link
              to={`/verify/${agriId}`}
              target="_blank"
              className="px-4 py-2 rounded-xl font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] flex items-center space-x-1.5"
            >
              <span>Verify Gateway</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* 3. SIMPLE SIGN OUT BAR                               */}
      {/* ==================================================== */}
      <div className="bg-white rounded-3xl border border-rose-200 p-5 shadow-xs flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-2xl bg-rose-50 text-[#C62828] flex items-center justify-center">
            <LogOut className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black text-[#C62828]">Sign Out of AgriConnect</h4>
            <p className="text-[11px] text-[#546E7A]">End your active session securely on this device</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setLogoutConfirmOpen(true)}
          className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#C62828] hover:bg-rose-800 shadow-xs cursor-pointer transition-all"
        >
          Sign Out
        </button>
      </div>

      {/* MODALS */}
      <SecurityModal isOpen={securityModalOpen} onClose={() => setSecurityModalOpen(false)} />
      <PaymentMethodsModal isOpen={paymentModalOpen} onClose={() => setPaymentModalOpen(false)} />
      <LogoutConfirmModal
        isOpen={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirmThisDevice={() => {
          logout();
          navigate('/auth/login');
        }}
        onConfirmAllDevices={() => {
          logout();
          navigate('/auth/login');
        }}
      />
    </div>
  );
};

export default SettingsPage;
