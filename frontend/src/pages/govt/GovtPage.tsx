import React, { useState } from 'react';
import {
  Landmark,
  ShieldCheck,
  Search,
  CheckCircle2,
  ExternalLink,
  DollarSign,
  Award,
  Sparkles,
  Filter,
  FileText,
  HelpCircle,
  Clock,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';
import { GlassCard } from '../../components/ui/GlassCard';
import { GovernmentScheme } from '../../types';
import { api, isApiConfigured } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const GovtPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'schemes' | 'eligibility' | 'pmkisan'>('schemes');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [regId, setRegId] = useState('');
  const [pmKisanStatus, setPmKisanStatus] = useState<any | null>(null);

  // Eligibility Wizard State
  const [landAcres, setLandAcres] = useState(4.5);
  const [income, setIncome] = useState(250000);
  const [irrigationType, setIrrigationType] = useState('Tube Well / Open Well');
  const [categoryUser, setCategoryUser] = useState('Farmer');
  const [eligibleResult, setEligibleResult] = useState<any | null>(null);

  // Government Schemes Database (Section 31)
  const schemes: (GovernmentScheme & {
    department: string;
    applicationProcess: string[];
  })[] = [
    {
      id: 's1',
      scheme_name: 'PM-Kisan Samman Nidhi (PM-KISAN)',
      category: 'income_support',
      department: 'Department of Agriculture & Farmers Welfare, Govt of India',
      description: 'Central sector scheme providing income support of ₹6,000 per year in three equal installments to all landholding farmer families.',
      benefits: '₹6,000 / year direct bank transfer (3 installments of ₹2,000 each into Aadhaar-seeded accounts).',
      eligibility_criteria: 'All landholding farmer families with cultivable landholding in their names. Institutional landholders excluded.',
      documents_required: ['Aadhaar Card', 'Land Registry Document (7/12 / Fard)', 'Bank Account Details seeded with NPCI'],
      applicationProcess: [
        'Register online on pmkisan.gov.in portal under Farmer Corner.',
        'Submit e-KYC using OTP or biometric CSC centre.',
        'District Agriculture Officer verifies land records for installment clearance.',
      ],
      state: 'All India',
      district: 'All Districts',
      official_url: 'https://pmkisan.gov.in',
      info_source: 'Official Ministry of Agriculture Portal',
      last_verified: '15-Feb-2026',
    },
    {
      id: 's2',
      scheme_name: 'Pradhan Mantri Krishi Sinchayee Yojana (PMKSY - Per Drop More Crop)',
      category: 'irrigation',
      department: 'Ministry of Agriculture & Farmers Welfare',
      description: 'Micro-irrigation subsidy program promoting drip and sprinkler systems to improve farm water use efficiency and reduce power costs.',
      benefits: 'Up to 55% - 80% subsidy on installation of inline drip laterals, micro-sprinklers, and filter manifolds.',
      eligibility_criteria: 'All farmers owning cultivable agricultural land with assured irrigation water source.',
      documents_required: ['Land Possession Certificate', 'Water Source Proof', 'Soil & Water Test Report', 'Aadhaar Card'],
      applicationProcess: [
        'Submit application through State Horticulture / Agriculture Department portal.',
        'Field officer conducts site pre-inspection for lateral mapping.',
        'Direct subsidy release to empanelled micro-irrigation vendor.',
      ],
      state: 'Punjab / All India',
      district: 'All Districts',
      official_url: 'https://pmksy.gov.in',
      info_source: 'National Portal of India',
      last_verified: '10-Jan-2026',
    },
    {
      id: 's3',
      scheme_name: 'PM-KUSUM Scheme (Solar Agriculture Pumps Component B & C)',
      category: 'solar',
      department: 'Ministry of New and Renewable Energy (MNRE)',
      description: 'Financial support to farmers for setting up standalone solar agriculture pumps (Component B) and solarizing existing grid pumps (Component C).',
      benefits: '60% capital subsidy (30% Central + 30% State) with 30% bank loan support; farmer contribution only 10%.',
      eligibility_criteria: 'Individual farmers, farmer groups, cooperatives, and water user associations with tubewell connections.',
      documents_required: ['Electricity Connection Receipt', 'Land Ownership Fard', 'Aadhaar & Bank Passbook'],
      applicationProcess: [
        'Register on State Renewable Energy Development Agency (PEDA / HAREDA) portal.',
        'Pay 10% farmer share into treasury.',
        'Vendor completes installation and net-metering synchronization within 60 days.',
      ],
      state: 'All India',
      district: 'All Districts',
      official_url: 'https://pmkusum.mnre.gov.in',
      info_source: 'MNRE Official Portal',
      last_verified: '20-Jan-2026',
    },
    {
      id: 's4',
      scheme_name: 'Sub-Mission on Agricultural Mechanization (SMAM)',
      category: 'equipment',
      department: 'Department of Agriculture & Cooperation',
      description: 'Subsidies on purchase of modern farm machinery including laser levellers, rotavators, tractors, and agricultural spraying drones.',
      benefits: '40% - 50% subsidy on farm machinery; up to ₹5,00,000 for Custom Hiring Centres (CHC).',
      eligibility_criteria: 'Individual farmers, cooperative societies, and registered Custom Hiring Centres.',
      documents_required: ['Aadhaar Card', 'Land Registry Copy', 'Tractor RC (for tractor-driven implements)', 'Bank Account'],
      applicationProcess: [
        'Apply online on agrimachinery.nic.in during active allocation window.',
        'Select equipment model and approved manufacturer.',
        'Post-delivery physical verification and direct DBT release.',
      ],
      state: 'All India',
      district: 'All Districts',
      official_url: 'https://agrimachinery.nic.in',
      info_source: 'Department of Agriculture Mechanization Portal',
      last_verified: '05-Feb-2026',
    },
  ];

  const categories = [
    { key: 'all', label: 'All Schemes' },
    { key: 'income_support', label: 'Income Support (PM-Kisan)' },
    { key: 'irrigation', label: 'Micro-Irrigation (Drip & Sprinklers)' },
    { key: 'solar', label: 'Solar Pumps (PM-KUSUM)' },
    { key: 'equipment', label: 'Machinery Subsidies (SMAM)' },
  ];

  const filteredSchemes = schemes.filter((s) => {
    const matchesCat = selectedCategory === 'all' || s.category === selectedCategory;
    const matchesSearch =
      s.scheme_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.benefits.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleTrackPMKisan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isApiConfigured && regId.trim()) {
      try {
        const res = await api.post('/govt/pmkisan/status', { aadhaar_or_reg: regId.trim() });
        if (res.data) {
          setPmKisanStatus({
            regNo: res.data.registration_id,
            name: user?.full_name || res.data.beneficiary_name,
            bankLinked: res.data.bank_account_linked,
            accountSeeded: 'Verified via DBT Lookup',
            lastInstallment: res.data.last_installment_paid,
            nextInstallmentStatus: res.data.status,
            status: res.data.status,
          });
          return;
        }
      } catch {
        // show unavailable message below
      }
    }
    setPmKisanStatus({
      regNo: regId.trim() || 'Not Verified',
      name: user?.full_name || 'Authenticated Applicant',
      bankLinked: false,
      accountSeeded: 'Connect Backend API (`VITE_API_URL`) for live PM-Kisan DBT lookup',
      lastInstallment: 'Unavailable offline',
      nextInstallmentStatus: 'Requires Backend API Connection',
      status: 'Offline / Pending Lookup',
    });
  };

  const handleCheckEligibility = (e: React.FormEvent) => {
    e.preventDefault();
    const list = [];
    if (landAcres <= 5) list.push('PM-Kisan Samman Nidhi (Small/Marginal Landholding Bracket - ₹6,000/yr)');
    if (irrigationType.includes('Tube Well') || irrigationType.includes('Well')) {
      list.push('PM-KUSUM 60% Solar Agriculture Pump Subsidy (3HP - 7.5HP Category)');
    }
    list.push('PMKSY Per Drop More Crop (up to 80% Drip & Sprinkler Subsidy)');
    list.push('Sub-Mission on Agricultural Mechanization (SMAM 50% Equipment Subsidy)');
    list.push('Kisan Credit Card (KCC) 4% Subsidized Crop Loan Facility');

    setEligibleResult({
      count: list.length,
      schemes: list,
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-emerald-900/10">
        <div>
          <div className="flex items-center space-x-2">
            <Landmark className="w-6 h-6 text-[#2E7D32]" />
            <h1 className="text-2xl sm:text-3xl font-black text-[#263238]">
              Government Schemes & Subsidies
            </h1>
          </div>
          <p className="text-xs text-[#546E7A] mt-1 font-medium">
            Verified agricultural welfare programs, PM-Kisan tracking, solar pump subsidies & eligibility matching
          </p>
        </div>
      </div>

      {/* Official Government Disclaimer (Section 31) */}
      <div className="p-4 rounded-2xl bg-[#FFF8E1] border border-[#F9A825]/30 flex items-start space-x-3 text-xs text-[#6D4C41]">
        <AlertTriangle className="w-5 h-5 text-[#F9A825] flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Official Government Advisory Notice</p>
          <p className="text-[11px] text-[#263238] mt-0.5 leading-relaxed">
            Please verify eligibility and current guidelines with the official government portals. AgriConnect AI provides structured informational guidance and is not an official government department.
          </p>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center space-x-2 border-b border-emerald-900/10 pb-3 overflow-x-auto">
        {[
          { key: 'schemes', label: `Verified Schemes Directory (${schemes.length})` },
          { key: 'eligibility', label: '🎯 Subsidy Eligibility Wizard' },
          { key: 'pmkisan', label: '💳 PM-Kisan Status Tracker' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === tab.key
                ? 'bg-[#2E7D32] text-white shadow-sm font-bold'
                : 'text-[#546E7A] hover:bg-[#E8F5E9] hover:text-[#1B5E20]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: SCHEMES DIRECTORY (Section 31) */}
      {activeTab === 'schemes' && (
        <div className="space-y-6">
          {/* Search & Category Filter Bar */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#546E7A]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search PM-Kisan, solar pumps, drip irrigation, machinery subsidies..."
                className="w-full bg-white border border-emerald-900/15 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#263238] placeholder-[#546E7A] focus:outline-none focus:border-[#2E7D32] shadow-xs"
              />
            </div>

            <div className="flex items-center space-x-2 overflow-x-auto pb-1">
              {categories.map((c) => (
                <button
                  key={c.key}
                  onClick={() => setSelectedCategory(c.key)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    selectedCategory === c.key
                      ? 'bg-[#2E7D32] text-white shadow-sm font-bold'
                      : 'bg-white text-[#546E7A] border border-emerald-900/15 hover:bg-[#E8F5E9] hover:text-[#1B5E20]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Schemes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredSchemes.map((scheme) => (
              <div
                key={scheme.id}
                className="bg-white rounded-2xl border border-emerald-900/15 p-6 shadow-sm space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E7D32]">
                        {scheme.department}
                      </span>
                      <h3 className="text-base font-black text-[#263238] mt-0.5">{scheme.scheme_name}</h3>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#1B5E20] whitespace-nowrap">
                      Verified {scheme.last_verified}
                    </span>
                  </div>

                  <p className="text-xs text-[#546E7A] leading-relaxed">{scheme.description}</p>

                  <div className="p-3 rounded-xl bg-[#E8F5E9]/60 border border-[#2E7D32]/25 text-xs">
                    <span className="font-bold text-[#1B5E20] block">Scheme Benefits:</span>
                    <p className="text-[#263238] font-semibold mt-0.5">{scheme.benefits}</p>
                  </div>

                  <div className="text-xs space-y-1">
                    <span className="font-bold text-[#546E7A]">Eligibility:</span>
                    <p className="text-[#263238]">{scheme.eligibility_criteria}</p>
                  </div>

                  <div className="text-xs space-y-1">
                    <span className="font-bold text-[#546E7A]">Documents Required:</span>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {scheme.documents_required.map((doc, idx) => (
                        <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-stone-100 text-[#263238] font-medium">
                          ✓ {doc}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                  <span className="text-[10px] text-[#546E7A]">Source: {scheme.info_source}</span>
                  <a
                    href={scheme.official_url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-xs flex items-center space-x-1.5"
                  >
                    <span>Apply on Official Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: ELIGIBILITY WIZARD */}
      {activeTab === 'eligibility' && (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-emerald-900/15 p-6 shadow-sm space-y-5">
          <div className="border-b border-stone-100 pb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E7D32]">
              Instant Subsidy Evaluator
            </span>
            <h3 className="text-lg font-black text-[#263238] mt-0.5">
              Agricultural Scheme Eligibility Matcher
            </h3>
            <p className="text-xs text-[#546E7A]">
              Enter your landholding, irrigation setup, and household details to discover matching state and central subsidies
            </p>
          </div>

          <form onSubmit={handleCheckEligibility} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-[#546E7A] mb-1">Landholding Size (Acres)</label>
                <input
                  type="number"
                  step="0.5"
                  value={landAcres}
                  onChange={(e) => setLandAcres(Number(e.target.value))}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs font-bold text-[#263238]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#546E7A] mb-1">Annual Farm Income (₹)</label>
                <input
                  type="number"
                  value={income}
                  onChange={(e) => setIncome(Number(e.target.value))}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs font-bold text-[#263238]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Primary Irrigation Source</label>
              <select
                value={irrigationType}
                onChange={(e) => setIrrigationType(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs font-bold text-[#263238]"
              >
                <option value="Tube Well / Open Well">Tube Well / Open Well (Grid/Diesel Powered)</option>
                <option value="Canal Irrigation">Canal Irrigation Supply</option>
                <option value="Rainfed Land">Rainfed Land (No perennial source)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center justify-center space-x-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Evaluate Eligible Subsidies</span>
            </button>
          </form>

          {eligibleResult && (
            <div className="p-5 rounded-2xl bg-[#E8F5E9]/60 border border-[#2E7D32]/25 space-y-3 text-xs">
              <h4 className="text-sm font-black text-[#1B5E20]">
                ✓ Found {eligibleResult.count} Subsidies Matching Your Farm Profile:
              </h4>
              <ul className="space-y-2">
                {eligibleResult.schemes.map((schemeName: string, idx: number) => (
                  <li key={idx} className="p-3 rounded-xl bg-white border border-emerald-900/10 flex items-start space-x-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#2E7D32] flex-shrink-0 mt-0.5" />
                    <span className="font-bold text-[#263238]">{schemeName}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PM-KISAN TRACKER */}
      {activeTab === 'pmkisan' && (
        <div className="max-w-xl mx-auto bg-white rounded-2xl border border-emerald-900/15 p-6 shadow-sm space-y-5">
          <div className="border-b border-stone-100 pb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E7D32]">
              Direct Beneficiary Portal
            </span>
            <h3 className="text-lg font-black text-[#263238] mt-0.5">
              PM-Kisan Payout & Installment Tracker
            </h3>
            <p className="text-xs text-[#546E7A]">
              Check beneficiary Aadhaar seeding and installment credit records on central portal
            </p>
          </div>

          <form onSubmit={handleTrackPMKisan} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Enter Aadhaar or PM-Kisan Registration ID</label>
              <div className="relative">
                <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#546E7A]" />
                <input
                  type="text"
                  value={regId}
                  onChange={(e) => setRegId(e.target.value)}
                  placeholder="e.g. 987654321012 or PMK-PB- Samrala"
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#263238] font-bold"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
            >
              Verify Beneficiary Status
            </button>
          </form>

          {pmKisanStatus && (
            <div className="p-4 rounded-xl bg-[#E8F5E9]/60 border border-[#2E7D32]/25 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-[#2E7D32]/20 pb-2">
                <span className="font-bold text-[#263238]">Beneficiary: {pmKisanStatus.name}</span>
                <span className="font-bold text-[#2E7D32] bg-white px-2 py-0.5 rounded border border-[#2E7D32]/30">
                  {pmKisanStatus.status}
                </span>
              </div>
              <p className="text-[#263238]"><strong>Aadhaar Seeding:</strong> {pmKisanStatus.accountSeeded}</p>
              <p className="text-[#2E7D32] font-semibold">{pmKisanStatus.lastInstallment}</p>
              <p className="text-[#546E7A] text-[11px]">{pmKisanStatus.nextInstallmentStatus}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
