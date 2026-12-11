import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Sprout,
  Users,
  ShoppingBag,
  Store,
  GraduationCap,
  Stethoscope,
  Tractor,
  Truck,
  Sparkles,
  QrCode,
} from 'lucide-react';
import { useAuth, generateAgriConnectID, OnboardingData } from '../../context/AuthContext';
import { UserRole } from '../../types';

export const OnboardingModal: React.FC = () => {
  const { user, isOnboardingOpen, completeOnboarding, setIsOnboardingOpen } = useAuth();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedRole, setSelectedRole] = useState<UserRole>('farmer');

  // Location & Language
  const [state, setState] = useState('Punjab');
  const [district, setDistrict] = useState('Ludhiana');
  const [taluk, setTaluk] = useState('Samrala');
  const [village, setVillage] = useState('Village GT Road');
  const [language, setLanguage] = useState('en');

  // Role specifics
  const [farmAcres, setFarmAcres] = useState(10.0);
  const [soilType, setSoilType] = useState('Alluvial Loam');
  const [primaryCrops, setPrimaryCrops] = useState('Wheat, Paddy Rice, Tomato');
  const [skills, setSkills] = useState('Combine Harvester, Sowing');
  const [dailyWage, setDailyWage] = useState(850);
  const [companyName, setCompanyName] = useState('');
  const [specialization, setSpecialization] = useState('Plant Pathology & Soil Health');

  if (!isOnboardingOpen) return null;

  const roleCards: { role: UserRole; title: string; desc: string; icon: any }[] = [
    { role: 'farmer', title: 'Farmer', desc: 'Cultivate crops, manage fields & sell produce', icon: Sprout },
    { role: 'labour', title: 'Agricultural Labourer', desc: 'Field operations, harvesting & daily wage jobs', icon: Users },
    { role: 'buyer', title: 'Produce Buyer', desc: 'Direct farm produce procurement with 0% markup', icon: ShoppingBag },
    { role: 'trader', title: 'Mandi Trader', desc: 'Wholesale grain & vegetable market trading', icon: Store },
    { role: 'seller', title: 'Agri-Input Seller', desc: 'Bio-fertilizers, certified seeds & pesticides', icon: Store },
    { role: 'agriculture_expert', title: 'Agri Expert', desc: 'Crop disease diagnostics & agronomic advisories', icon: GraduationCap },
    { role: 'veterinarian', title: 'Veterinarian', desc: 'Livestock cattle health & pedigree advisory', icon: Stethoscope },
    { role: 'equipment_owner', title: 'Equipment Owner', desc: 'Tractors, drones & machinery rental', icon: Tractor },
    { role: 'transport_provider', title: 'Transport Provider', desc: 'Farm-to-mandi freight and logistics', icon: Truck },
  ];

  const handleFinish = async () => {
    const data: OnboardingData = {
      role: selectedRole,
      state,
      district,
      taluk,
      village,
      preferred_language: language,
      farm_size_acres: farmAcres,
      soil_type: soilType,
      primary_crops: primaryCrops.split(',').map((s) => s.trim()),
      skills: skills.split(',').map((s) => s.trim()),
      daily_wage: dailyWage,
      company_name: companyName,
      specialization,
    };
    await completeOnboarding(data);
  };

  const previewID = user?.agriconnect_id || generateAgriConnectID(selectedRole);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 border border-emerald-900/15 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        {/* Step Indicator */}
        <div className="flex items-center justify-between border-b border-stone-100 pb-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#2E7D32]">
              Welcome to AgriConnect AI • Step {step} of 4
            </span>
            <h2 className="text-lg font-black text-[#263238] mt-0.5">
              {step === 1 && 'Select Your Agricultural Role'}
              {step === 2 && 'Set Location & Language'}
              {step === 3 && 'Farm & Professional Details'}
              {step === 4 && 'Your AgriConnect Digital ID Card'}
            </h2>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-black bg-[#E8F5E9] text-[#1B5E20]">
            {Math.round((step / 4) * 100)}% Complete
          </span>
        </div>

        {/* STEP 1: SELECT ROLE */}
        {step === 1 && (
          <div className="space-y-3">
            <p className="text-xs text-[#546E7A]">
              Choose how you will participate in the AgriConnect unified ecosystem:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
              {roleCards.map((rc) => {
                const Icon = rc.icon;
                const isSelected = selectedRole === rc.role;
                return (
                  <button
                    key={rc.role}
                    type="button"
                    onClick={() => setSelectedRole(rc.role)}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex items-start space-x-3 ${
                      isSelected
                        ? 'bg-[#E8F5E9] border-[#2E7D32] ring-2 ring-[#2E7D32]/30 shadow-xs'
                        : 'bg-[#FFFDF7] border-stone-200 hover:border-emerald-300'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        isSelected ? 'bg-[#2E7D32] text-white' : 'bg-stone-100 text-[#263238]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-[#263238]">{rc.title}</h4>
                      <p className="text-[11px] text-[#546E7A] leading-tight mt-0.5">{rc.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full mt-4 py-3 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center justify-center space-x-2"
            >
              <span>Continue to Location</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: LOCATION & LANGUAGE */}
        {step === 2 && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#546E7A] font-semibold mb-1">State</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                >
                  <option value="Punjab">Punjab</option>
                  <option value="Haryana">Haryana</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Andhra Pradesh">Andhra Pradesh</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Madhya Pradesh">Madhya Pradesh</option>
                  <option value="Rajasthan">Rajasthan</option>
                  <option value="Gujarat">Gujarat</option>
                </select>
              </div>

              <div>
                <label className="block text-[#546E7A] font-semibold mb-1">District</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#546E7A] font-semibold mb-1">Taluk / Tehsil</label>
                <input
                  type="text"
                  value={taluk}
                  onChange={(e) => setTaluk(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                />
              </div>

              <div>
                <label className="block text-[#546E7A] font-semibold mb-1">Village / Town</label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#546E7A] font-semibold mb-1">Preferred Language for AI & Voice</label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { code: 'en', label: 'English' },
                  { code: 'hi', label: 'हिन्दी' },
                  { code: 'ta', label: 'தமிழ்' },
                  { code: 'te', label: 'తెలుగు' },
                ].map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLanguage(l.code)}
                    className={`py-2 text-center rounded-xl font-bold border transition-all ${
                      language === l.code
                        ? 'bg-[#2E7D32] text-white border-[#2E7D32]'
                        : 'bg-[#FFFDF7] text-[#263238] border-stone-200'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="py-3 px-4 rounded-xl font-bold text-[#546E7A] bg-stone-100 hover:bg-stone-200 flex items-center space-x-1"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 py-3 rounded-xl font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center justify-center space-x-2"
              >
                <span>Continue to Role Setup</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: ROLE SPECIFIC PARAMETERS */}
        {step === 3 && (
          <div className="space-y-4 text-xs">
            {selectedRole === 'farmer' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#546E7A] font-semibold mb-1">Farm Landholding (Acres)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={farmAcres}
                      onChange={(e) => setFarmAcres(Number(e.target.value))}
                      className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                    />
                  </div>

                  <div>
                    <label className="block text-[#546E7A] font-semibold mb-1">Soil Type</label>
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

                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Primary Crops Grown (Comma Separated)</label>
                  <input
                    type="text"
                    value={primaryCrops}
                    onChange={(e) => setPrimaryCrops(e.target.value)}
                    placeholder="e.g. Wheat, Basmati Rice, Tomato"
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                  />
                </div>
              </>
            )}

            {selectedRole === 'labour' && (
              <>
                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Field Skills (Comma Separated)</label>
                  <input
                    type="text"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="e.g. Combine Harvester, Sowing, Spraying"
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                  />
                </div>

                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Daily Wage Expectation (₹ / Day)</label>
                  <input
                    type="number"
                    value={dailyWage}
                    onChange={(e) => setDailyWage(Number(e.target.value))}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                  />
                </div>
              </>
            )}

            {(selectedRole === 'buyer' || selectedRole === 'trader' || selectedRole === 'seller') && (
              <div>
                <label className="block text-[#546E7A] font-semibold mb-1">Business / Firm / Mandi Agency Name</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Kisan Organics Pvt Ltd"
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                />
              </div>
            )}

            {(selectedRole === 'agriculture_expert' || selectedRole === 'veterinarian') && (
              <div>
                <label className="block text-[#546E7A] font-semibold mb-1">Specialization & Qualification</label>
                <input
                  type="text"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="e.g. Ph.D. Plant Pathology (PAU Ludhiana)"
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                />
              </div>
            )}

            <div className="flex items-center space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="py-3 px-4 rounded-xl font-bold text-[#546E7A] bg-stone-100 hover:bg-stone-200 flex items-center space-x-1"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="flex-1 py-3 rounded-xl font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center justify-center space-x-2"
              >
                <span>Generate Digital ID</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: DIGITAL ID GENERATION PREVIEW */}
        {step === 4 && (
          <div className="space-y-4 text-center text-xs">
            <div className="p-5 rounded-3xl bg-[#E8F5E9] border border-[#2E7D32]/30 space-y-3 max-w-sm mx-auto shadow-sm">
              <div className="flex items-center justify-between border-b border-[#2E7D32]/20 pb-2">
                <span className="font-mono text-xs font-black text-[#1B5E20]">{previewID}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-[#2E7D32] text-white uppercase">
                  {selectedRole}
                </span>
              </div>

              <div className="flex items-center space-x-3 text-left">
                <img
                  src={user?.avatar_url || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=300&q=80'}
                  alt="User"
                  className="w-14 h-14 rounded-2xl object-cover ring-2 ring-[#2E7D32]/40"
                />
                <div>
                  <h4 className="text-sm font-black text-[#263238]">{user?.full_name || 'Agri User'}</h4>
                  <p className="text-[#546E7A]">{village}, {district}</p>
                  <p className="text-[#2E7D32] font-semibold">{state}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#2E7D32]/20 flex items-center justify-between text-[11px] text-[#546E7A]">
                <span>Status: Verified</span>
                <span className="flex items-center space-x-1 font-bold text-[#1B5E20]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>AgriConnect Digital ID</span>
                </span>
              </div>
            </div>

            {/* Non-Government Identity Disclaimer */}
            <div className="p-2.5 rounded-xl bg-[#FFF8E1] border border-[#F9A825]/30 text-[11px] text-[#6D4C41] font-medium max-w-sm mx-auto">
              ℹ️ <strong>Application Notice:</strong> This is an AgriConnect application-level digital profile ID. It does not represent an Aadhaar or official government identity.
            </div>

            <button
              type="button"
              onClick={handleFinish}
              className="w-full py-3 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center justify-center space-x-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Complete Setup & Enter Dashboard</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
