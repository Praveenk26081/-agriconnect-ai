import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, User, Mail, Lock, Phone, MapPin, ArrowRight, CheckCircle2, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';
import { useAuth, generateAgriConnectID } from '../../context/AuthContext';
import { UserRole } from '../../types';

export const RegisterPage: React.FC = () => {
  const [role, setRole] = useState<UserRole>('farmer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [state, setState] = useState('Punjab');
  const [district, setDistrict] = useState('Ludhiana');
  const [taluk, setTaluk] = useState('Samrala');
  const [village, setVillage] = useState('Village GT Road');
  const [language, setLanguage] = useState('en');

  // Role Specific Fields
  const [farmAcres, setFarmAcres] = useState('10.0');
  const [soilType, setSoilType] = useState('Alluvial Loam');
  const [primaryCrops, setPrimaryCrops] = useState('Wheat, Basmati Rice, Tomato');
  const [skills, setSkills] = useState('Combine Harvester, Drip Irrigation Setup');
  const [dailyWage, setDailyWage] = useState('850');
  const [companyName, setCompanyName] = useState('');
  const [specialization, setSpecialization] = useState('Plant Pathology & Soil Health');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const roleConfigs: { role: UserRole; title: string; icon: string }[] = [
    { role: 'farmer', title: 'Farmer', icon: '🌾' },
    { role: 'labour', title: 'Labourer', icon: '👷' },
    { role: 'buyer', title: 'Buyer', icon: '🛒' },
    { role: 'trader', title: 'Trader', icon: '🤝' },
    { role: 'seller', title: 'Agro Seller', icon: '🏪' },
    { role: 'agriculture_expert', title: 'Expert', icon: '🔬' },
    { role: 'veterinarian', title: 'Vet', icon: '🩺' },
    { role: 'equipment_owner', title: 'Machinery', icon: '🚜' },
    { role: 'transport_provider', title: 'Logistics', icon: '🚚' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const res = await register({
      full_name: fullName,
      email,
      phone,
      password,
      role,
      state,
      district,
      taluk,
      village,
      preferred_language: language,
      farm_size_acres: role === 'farmer' ? parseFloat(farmAcres) || 0 : undefined,
      soil_type: role === 'farmer' ? soilType : undefined,
      primary_crops: role === 'farmer' ? primaryCrops.split(',').map((s) => s.trim()) : undefined,
      skills: role === 'labour' ? skills.split(',').map((s) => s.trim()) : undefined,
      daily_wage: role === 'labour' ? parseFloat(dailyWage) || 850 : undefined,
      company_name: role === 'buyer' || role === 'trader' || role === 'seller' ? companyName : undefined,
      specialization: role === 'agriculture_expert' || role === 'veterinarian' ? specialization : undefined,
    });

    setLoading(false);
    if (res.success) {
      navigate('/dashboard');
    } else {
      setErrorMsg(res.error || 'Registration failed');
    }
  };

  const previewID = generateAgriConnectID(role);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[#FFFDF7] text-[#263238]">
      <div className="w-full max-w-2xl p-6 sm:p-8 bg-white border border-emerald-900/15 rounded-3xl shadow-xl space-y-6">
        <div className="text-center space-y-1.5">
          <div className="w-14 h-14 rounded-2xl bg-[#2E7D32] mx-auto flex items-center justify-center shadow-md mb-2">
            <Sprout className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-black text-[#263238] tracking-tight">Join AgriConnect AI</h2>
          <p className="text-xs text-[#2E7D32] font-bold">Create your Digital Agricultural Identity Profile</p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Role Selector Grid */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#546E7A]">1. Select Your Platform Role</label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {roleConfigs.map((rc) => (
              <button
                key={rc.role}
                type="button"
                onClick={() => setRole(rc.role)}
                className={`p-2.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center ${
                  role === rc.role
                    ? 'bg-[#E8F5E9] border-[#2E7D32] ring-2 ring-[#2E7D32]/30 shadow-xs'
                    : 'bg-[#FFFDF7] border-stone-200 hover:bg-stone-50'
                }`}
              >
                <span className="text-lg">{rc.icon}</span>
                <span className="text-[11px] font-black text-[#263238] mt-1">{rc.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-2.5 w-4 h-4 text-[#546E7A]" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Rajesh Patel"
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl pl-10 pr-4 py-2 font-bold text-[#263238] focus:outline-none focus:border-[#2E7D32]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-2.5 w-4 h-4 text-[#546E7A]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rajesh.farmer@agriconnect.ai"
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl pl-10 pr-4 py-2 font-bold text-[#263238] focus:outline-none focus:border-[#2E7D32]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-2.5 w-4 h-4 text-[#546E7A]" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl pl-10 pr-4 py-2 font-bold text-[#263238] focus:outline-none focus:border-[#2E7D32]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-2.5 w-4 h-4 text-[#546E7A]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl pl-10 pr-4 py-2 font-bold text-[#263238] focus:outline-none focus:border-[#2E7D32]"
                />
              </div>
            </div>
          </div>

          {/* Location Details */}
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
            <span className="text-[11px] font-bold text-[#546E7A] uppercase">2. Location & Native Language</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <label className="block text-[10px] text-[#546E7A] font-semibold mb-0.5">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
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
                <label className="block text-[10px] text-[#546E7A] font-semibold mb-0.5">Taluk / Tehsil</label>
                <input
                  type="text"
                  value={taluk}
                  onChange={(e) => setTaluk(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 font-bold text-[#263238]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#546E7A] font-semibold mb-0.5">Village</label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 font-bold text-[#263238]"
                />
              </div>
            </div>
          </div>

          {/* Role specific inputs */}
          {role === 'farmer' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#546E7A] mb-1">Land Size (Acres)</label>
                <input
                  type="number"
                  step="0.5"
                  value={farmAcres}
                  onChange={(e) => setFarmAcres(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#546E7A] mb-1">Primary Soil Type</label>
                <select
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                >
                  <option value="Alluvial Loam">Alluvial Loam</option>
                  <option value="Black Cotton Soil">Black Cotton Soil</option>
                  <option value="Red Sandy Soil">Red Sandy Soil</option>
                  <option value="Clayey Loam">Clayey Loam</option>
                </select>
              </div>
            </div>
          )}

          {/* Digital ID preview banner */}
          <div className="p-3 rounded-2xl bg-[#E8F5E9]/60 border border-[#2E7D32]/25 flex items-center justify-between">
            <div className="flex items-center space-x-2 text-[#1B5E20]">
              <ShieldCheck className="w-5 h-5 text-[#2E7D32]" />
              <div>
                <span className="text-[10px] text-[#546E7A] font-bold block">Assigned Digital ID:</span>
                <span className="font-mono font-black text-xs text-[#1B5E20]">{previewID}</span>
              </div>
            </div>
            <span className="text-[10px] font-bold text-[#546E7A]">Auto-Generated</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center justify-center space-x-2 transition-all cursor-pointer"
          >
            <span>{loading ? 'Creating Account & Profile...' : 'Complete Registration'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-[#546E7A] pt-2 border-t border-stone-100">
          Already registered?{' '}
          <Link to="/auth/login" className="text-[#2E7D32] font-bold hover:underline">
            Sign In to Existing Profile
          </Link>
        </p>
      </div>
    </div>
  );
};
