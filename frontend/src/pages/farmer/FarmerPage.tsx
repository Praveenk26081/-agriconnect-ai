import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Tractor,
  Sprout,
  DollarSign,
  Calendar,
  AlertTriangle,
  Plus,
  TrendingUp,
  MapPin,
  Activity,
  CheckCircle2,
  Trash2,
  Edit,
  ArrowRight,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  X,
  Droplets,
  Layers,
  Thermometer,
  Camera,
  Image as ImageIcon,
  FileSpreadsheet,
  Download,
  PieChart,
  HelpCircle,
  Clock,
  Mic,
} from 'lucide-react';
import { GlassCard } from '../../components/ui/GlassCard';
import { useAuth } from '../../context/AuthContext';
import { Farm, Crop, CropExpense, CropYield } from '../../types';

export const CROP_LIFECYCLE_STAGES = [
  'Planning',
  'Seed Selection',
  'Sowing',
  'Germination',
  'Vegetative Growth',
  'Flowering',
  'Fruit/Grain Development',
  'Harvest',
  'Selling',
];

export interface DiaryEntry {
  id: string;
  cropName: string;
  field: string;
  weekNumber: number;
  date: string;
  plantHeightCm: number;
  growthStage: string;
  imageUrl: string;
  observations: string;
  weatherNote: string;
}

export const FarmerPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'farms' | 'crops' | 'diary' | 'calculator' | 'expenses'>('crops');

  // Farms State
  const [farms, setFarms] = useState<Farm[]>(() => {
    const saved = localStorage.getItem('agri_farms');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      {
        id: '10000000-0000-0000-0000-000000000001',
        farmer_id: user?.id || '00000000-0000-0000-0000-000000000001',
        farm_name: 'Green Horizon Organic Farmland',
        total_area_acres: 15.5,
        soil_type: 'Alluvial Loam',
        irrigation_source: 'Tube Well & Drip System',
        address: 'Village GT Road, Samrala',
        district: 'Ludhiana',
        state: 'Punjab',
        latitude: 30.901,
        longitude: 75.8573,
        farm_image_url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
      },
    ];
  });

  // Crops State
  const [crops, setCrops] = useState<Crop[]>(() => {
    const saved = localStorage.getItem('agri_crops');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      {
        id: '20000000-0000-0000-0000-000000000001',
        farm_id: '10000000-0000-0000-0000-000000000001',
        crop_name: 'Sharbati Wheat',
        variety: 'HD-2967 (Rust-Resistant)',
        area_planted_acres: 8.0,
        planting_date: '2025-11-15',
        expected_harvest_date: '2026-04-10',
        growth_stage: 'Flowering',
        health_status: 'Optimal',
        notes: 'Under drip fertigation with bio-neem organic cake.',
      },
      {
        id: '20000000-0000-0000-0000-000000000002',
        farm_id: '10000000-0000-0000-0000-000000000001',
        crop_name: 'Hybrid Tomato',
        variety: 'Abhinav High-Yield',
        area_planted_acres: 4.0,
        planting_date: '2026-01-10',
        expected_harvest_date: '2026-05-15',
        growth_stage: 'Fruit/Grain Development',
        health_status: 'Optimal',
        notes: 'Staking completed. High blossom count.',
      },
      {
        id: '20000000-0000-0000-0000-000000000003',
        farm_id: '10000000-0000-0000-0000-000000000001',
        crop_name: 'Basmati Rice',
        variety: 'Pusa 1121 Extra Long',
        area_planted_acres: 3.5,
        planting_date: '2026-06-20',
        expected_harvest_date: '2026-10-30',
        growth_stage: 'Vegetative Growth',
        health_status: 'Healthy',
        notes: 'Alternate Wetting & Drying irrigation schedule active.',
      },
    ];
  });

  // AI Crop Diary Entries (Section 11)
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([
    {
      id: 'd1',
      cropName: 'Hybrid Tomato',
      field: 'Field A - North Orchard',
      weekNumber: 1,
      date: '17-Jan-2026',
      plantHeightCm: 12,
      growthStage: 'Germination & Seedling',
      imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb22521?auto=format&fit=crop&w=600&q=80',
      observations: 'Uniform seedling emergence across all 4 raised beds. Drip lines tested.',
      weatherNote: '22°C • Clear skies',
    },
    {
      id: 'd2',
      cropName: 'Hybrid Tomato',
      field: 'Field A - North Orchard',
      weekNumber: 2,
      date: '24-Jan-2026',
      plantHeightCm: 26,
      growthStage: 'Vegetative Growth',
      imageUrl: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=600&q=80',
      observations: 'Second true leaf cluster established. Bio-neem soil drench applied.',
      weatherNote: '24°C • Light morning mist',
    },
    {
      id: 'd3',
      cropName: 'Hybrid Tomato',
      field: 'Field A - North Orchard',
      weekNumber: 3,
      date: '31-Jan-2026',
      plantHeightCm: 48,
      growthStage: 'Early Flowering',
      imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb22521?auto=format&fit=crop&w=600&q=80',
      observations: 'Bamboo staking completed. First yellow flower clusters blooming.',
      weatherNote: '26°C • Sunny',
    },
    {
      id: 'd4',
      cropName: 'Hybrid Tomato',
      field: 'Field A - North Orchard',
      weekNumber: 4,
      date: '07-Feb-2026',
      plantHeightCm: 68,
      growthStage: 'Fruit Formation',
      imageUrl: 'https://images.unsplash.com/photo-1582281298055-e25b84a30b0b?auto=format&fit=crop&w=600&q=80',
      observations: 'Green fruit clusters developing (avg 8 fruits per branch). High vigour.',
      weatherNote: '27.5°C • Moderate humidity',
    },
  ]);

  // Expenses State (Section 12)
  const [expenses, setExpenses] = useState<CropExpense[]>(() => {
    const saved = localStorage.getItem('agri_expenses');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      { id: 'e1', farm_id: 'f1', farmer_id: 'u1', category: 'Seeds', amount: 24000, description: 'Certified Sharbati Wheat HD-2967 (8 bags)', expense_date: '2025-11-10' },
      { id: 'e2', farm_id: 'f1', farmer_id: 'u1', category: 'Fertilizer', amount: 38000, description: 'Organic Neem Cake & Bio-NPK Packs', expense_date: '2025-11-20' },
      { id: 'e3', farm_id: 'f1', farmer_id: 'u1', category: 'Labour', amount: 45000, description: 'Field preparation & sowing team daily wages', expense_date: '2025-11-25' },
      { id: 'e4', farm_id: 'f1', farmer_id: 'u1', category: 'Irrigation', amount: 12500, description: 'Drip lateral filter maintenance & electricity', expense_date: '2025-12-15' },
      { id: 'e5', farm_id: 'f1', farmer_id: 'u1', category: 'Pesticide', amount: 18000, description: 'Bio-fungicide spray & organic pest repellent', expense_date: '2026-01-14' },
      { id: 'e6', farm_id: 'f1', farmer_id: 'u1', category: 'Equipment', amount: 16000, description: 'Tractor rotavator hiring for 12 hours', expense_date: '2026-01-20' },
    ];
  });

  // Crop Expense & Profit Calculator Inputs (Section 12)
  const [calcCropName, setCalcCropName] = useState('Sharbati Wheat');
  const [calcAcres, setCalcAcres] = useState(8.0);
  const [calcExpectedYieldQtl, setCalcExpectedYieldQtl] = useState(165); // Quintals
  const [calcSellingPricePerQtl, setCalcSellingPricePerQtl] = useState(2425); // ₹/Qtl

  // Itemized costs for calculator
  const [calcCostSeeds, setCalcCostSeeds] = useState(24000);
  const [calcCostFertilizer, setCalcCostFertilizer] = useState(38000);
  const [calcCostPesticides, setCalcCostPesticides] = useState(18000);
  const [calcCostLabour, setCalcCostLabour] = useState(45000);
  const [calcCostIrrigation, setCalcCostIrrigation] = useState(12500);
  const [calcCostMachinery, setCalcCostMachinery] = useState(16000);
  const [calcCostTransport, setCalcCostTransport] = useState(8000);
  const [calcCostOther, setCalcCostOther] = useState(6000);

  // Dynamic Calculator Outputs (Section 12 Formulae)
  const calcTotalCost =
    calcCostSeeds +
    calcCostFertilizer +
    calcCostPesticides +
    calcCostLabour +
    calcCostIrrigation +
    calcCostMachinery +
    calcCostTransport +
    calcCostOther;

  const calcCostPerAcre = calcAcres > 0 ? Math.round(calcTotalCost / calcAcres) : 0;
  const calcExpectedRevenue = calcExpectedYieldQtl * calcSellingPricePerQtl;
  const calcEstimatedProfit = calcExpectedRevenue - calcTotalCost;
  const calcBreakEvenPrice = calcExpectedYieldQtl > 0 ? Math.round(calcTotalCost / calcExpectedYieldQtl) : 0;
  const calcProfitMarginPct = calcExpectedRevenue > 0 ? Math.round((calcEstimatedProfit / calcExpectedRevenue) * 100) : 0;

  // Persist State
  useEffect(() => {
    localStorage.setItem('agri_farms', JSON.stringify(farms));
  }, [farms]);

  useEffect(() => {
    localStorage.setItem('agri_crops', JSON.stringify(crops));
  }, [crops]);

  useEffect(() => {
    localStorage.setItem('agri_expenses', JSON.stringify(expenses));
  }, [expenses]);

  // Modals
  const [showAddCropModal, setShowAddCropModal] = useState(false);
  const [showAddDiaryModal, setShowAddDiaryModal] = useState(false);
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);

  // Form State for Add Crop
  const [newCropName, setNewCropName] = useState('Sharbati Wheat');
  const [newCropVariety, setNewCropVariety] = useState('HD-3086');
  const [newCropAcres, setNewCropAcres] = useState('5.0');
  const [newCropPlantingDate, setNewCropPlantingDate] = useState('2026-03-01');
  const [newCropHarvestDate, setNewCropHarvestDate] = useState('2026-07-15');
  const [newCropStage, setNewCropStage] = useState('Sowing');
  const [newCropHealth, setNewCropHealth] = useState('Optimal');

  // Form State for Add Diary
  const [diaryCrop, setDiaryCrop] = useState('Hybrid Tomato');
  const [diaryHeight, setDiaryHeight] = useState('75');
  const [diaryObs, setDiaryObs] = useState('');

  // Form State for Add Expense
  const [newExpenseCat, setNewExpenseCat] = useState('Seeds');
  const [newExpenseAmt, setNewExpenseAmt] = useState('15000');
  const [newExpenseDesc, setNewExpenseDesc] = useState('');
  const [newExpenseDate, setNewExpenseDate] = useState('2026-03-01');

  // Handlers
  const handleAddCrop = (e: React.FormEvent) => {
    e.preventDefault();
    const newCrop: Crop = {
      id: 'crop-' + Math.random().toString(36).substring(2, 9),
      farm_id: farms[0]?.id || 'f1',
      crop_name: newCropName,
      variety: newCropVariety,
      area_planted_acres: parseFloat(newCropAcres) || 4.0,
      planting_date: newCropPlantingDate,
      expected_harvest_date: newCropHarvestDate,
      growth_stage: newCropStage,
      health_status: newCropHealth,
      notes: 'Active cultivation cycle logged',
    };
    setCrops([newCrop, ...crops]);
    setShowAddCropModal(false);
  };

  const handleDeleteCrop = (id: string) => {
    setCrops(crops.filter((c) => c.id !== id));
  };

  const handleAdvanceStage = (cropId: string) => {
    setCrops(
      crops.map((c) => {
        if (c.id === cropId) {
          const currentIndex = CROP_LIFECYCLE_STAGES.indexOf(c.growth_stage);
          const nextIndex = Math.min(currentIndex + 1, CROP_LIFECYCLE_STAGES.length - 1);
          return {
            ...c,
            growth_stage: CROP_LIFECYCLE_STAGES[nextIndex],
          };
        }
        return c;
      })
    );
  };

  const handleAddDiary = (e: React.FormEvent) => {
    e.preventDefault();
    const newEntry: DiaryEntry = {
      id: 'd-' + Math.random().toString(36).substring(2, 9),
      cropName: diaryCrop,
      field: 'Field A - North Orchard',
      weekNumber: diaryEntries.length + 1,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      plantHeightCm: parseFloat(diaryHeight) || 70,
      growthStage: 'Fruit Formation',
      imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb22521?auto=format&fit=crop&w=600&q=80',
      observations: diaryObs || 'Healthy canopy density, regular fertigation applied.',
      weatherNote: '28°C • Optimal humidity',
    };
    setDiaryEntries([...diaryEntries, newEntry]);
    setShowAddDiaryModal(false);
    setDiaryObs('');
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const newExp: CropExpense = {
      id: 'exp-' + Math.random().toString(36).substring(2, 9),
      farm_id: farms[0]?.id || 'f1',
      farmer_id: user?.id || 'u1',
      category: newExpenseCat,
      amount: parseFloat(newExpenseAmt) || 0,
      description: newExpenseDesc || `${newExpenseCat} farm supplies`,
      expense_date: newExpenseDate,
    };
    setExpenses([newExp, ...expenses]);
    setShowAddExpenseModal(false);
    setNewExpenseDesc('');
  };

  const totalExpenseSum = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'ID,Category,Amount,Description,Date\n' +
      expenses.map((e) => `${e.id},${e.category},${e.amount},"${e.description}",${e.expense_date}`).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `agriconnect_farm_expenses_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-emerald-900/10">
        <div>
          <div className="flex items-center space-x-2">
            <Tractor className="w-6 h-6 text-[#2E7D32]" />
            <h1 className="text-2xl sm:text-3xl font-black text-[#263238]">
              Crop Management & Farm Diary
            </h1>
          </div>
          <p className="text-xs text-[#546E7A] mt-1 font-medium">
            9-Stage crop lifecycle tracking, visual weekly AI growth diary & itemized profit calculator
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowAddDiaryModal(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#263238] bg-white hover:bg-[#E8F5E9] border border-emerald-900/15 shadow-sm flex items-center space-x-1.5 transition-all"
          >
            <Camera className="w-4 h-4 text-[#2E7D32]" />
            <span>Add Diary Photo</span>
          </button>
          <button
            onClick={() => setShowAddCropModal(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center space-x-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Plant New Crop</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center space-x-2 border-b border-emerald-900/10 pb-3 overflow-x-auto">
        {[
          { key: 'crops', label: `Active Crops (${crops.length})` },
          { key: 'diary', label: `AI Crop Diary (${diaryEntries.length} Weeks)` },
          { key: 'calculator', label: 'Crop Expense & Profit Calculator' },
          { key: 'expenses', label: `Expense Ledger (₹${totalExpenseSum.toLocaleString()})` },
          { key: 'farms', label: `Landholdings (${farms.length})` },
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

      {/* TAB 1: CROPS & 9-STAGE TIMELINE (Section 10) */}
      {activeTab === 'crops' && (
        <div className="space-y-6">
          {crops.map((crop) => {
            const currentStageIndex = CROP_LIFECYCLE_STAGES.indexOf(crop.growth_stage);
            const progressPercent = Math.round(((currentStageIndex + 1) / CROP_LIFECYCLE_STAGES.length) * 100);

            return (
              <div
                key={crop.id}
                className="bg-white rounded-2xl border border-emerald-900/15 p-5 sm:p-6 shadow-sm space-y-5"
              >
                {/* Crop Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start space-x-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#E8F5E9] border border-[#2E7D32]/30 flex items-center justify-center text-xl flex-shrink-0 shadow-xs">
                      🌾
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-lg font-black text-[#263238]">{crop.crop_name}</h3>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#1B5E20]">
                          {crop.area_planted_acres} Acres
                        </span>
                      </div>
                      <p className="text-xs text-[#2E7D32] font-bold mt-0.5">{crop.variety}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="px-3 py-1 rounded-xl text-xs font-bold bg-[#E8F5E9] text-[#1B5E20] border border-[#2E7D32]/25 flex items-center space-x-1.5">
                      <Activity className="w-3.5 h-3.5 text-[#2E7D32]" />
                      <span>Health: {crop.health_status}</span>
                    </span>

                    <button
                      onClick={() => handleDeleteCrop(crop.id)}
                      className="p-2 rounded-xl text-[#546E7A] hover:text-[#C62828] hover:bg-rose-50 transition-colors"
                      title="Remove Crop"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 9-Stage Visual Lifecycle Stepper (Section 10) */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#263238]">
                      Current Stage: <span className="text-[#2E7D32] font-black">{crop.growth_stage}</span> (Stage {currentStageIndex + 1} of 9)
                    </span>
                    <span className="text-[#2E7D32] font-black">{progressPercent}% Completed</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2.5 rounded-full bg-stone-100 overflow-hidden border border-stone-200">
                    <div
                      className="h-full bg-[#2E7D32] transition-all duration-500 rounded-full"
                      style={{ width: `${progressPercent}%` }}
                    ></div>
                  </div>

                  {/* 9 Stage Markers */}
                  <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5 pt-1 text-center">
                    {CROP_LIFECYCLE_STAGES.map((stage, idx) => {
                      const isCompleted = idx <= currentStageIndex;
                      const isCurrent = idx === currentStageIndex;
                      return (
                        <div
                          key={stage}
                          className={`p-1.5 rounded-lg text-[10px] font-bold truncate transition-all ${
                            isCurrent
                              ? 'bg-[#2E7D32] text-white shadow-xs'
                              : isCompleted
                              ? 'bg-[#E8F5E9] text-[#1B5E20] border border-[#2E7D32]/20'
                              : 'bg-stone-50 text-stone-400'
                          }`}
                          title={stage}
                        >
                          {stage}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Crop Metadata & Actions Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-stone-100 text-xs">
                  <div>
                    <span className="text-[10px] text-[#546E7A] font-bold uppercase">Sowing Date</span>
                    <p className="font-bold text-[#263238] mt-0.5">{crop.planting_date}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#546E7A] font-bold uppercase">Expected Harvest</span>
                    <p className="font-bold text-[#2E7D32] mt-0.5">{crop.expected_harvest_date || 'TBD'}</p>
                  </div>
                  <div className="flex items-center justify-end space-x-2">
                    <Link
                      to="/ai"
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-[#2E7D32] bg-[#E8F5E9] hover:bg-[#E8F5E9]/80 border border-[#2E7D32]/30 flex items-center space-x-1"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Scan Disease</span>
                    </Link>

                    {currentStageIndex < CROP_LIFECYCLE_STAGES.length - 1 && (
                      <button
                        onClick={() => handleAdvanceStage(crop.id)}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] flex items-center space-x-1 shadow-xs"
                      >
                        <span>Advance Stage</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: AI CROP DIARY (Section 11) */}
      {activeTab === 'diary' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#E8F5E9] border border-[#2E7D32]/25">
            <div className="flex items-center space-x-3">
              <Camera className="w-6 h-6 text-[#2E7D32]" />
              <div>
                <h3 className="text-sm font-black text-[#1B5E20]">Visual Crop Growth Comparison</h3>
                <p className="text-xs text-[#263238]">Weekly photo progression analyzed by AI vision heuristics</p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#2E7D32] px-3 py-1 rounded-xl bg-white border border-[#2E7D32]/30">
              Active Crop: Hybrid Tomato
            </span>
          </div>

          {/* Weekly Timeline Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {diaryEntries.map((entry) => (
              <div
                key={entry.id}
                className="bg-white rounded-2xl border border-emerald-900/15 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div className="relative h-44 w-full bg-stone-100 overflow-hidden">
                  <img src={entry.imageUrl} alt={entry.growthStage} className="w-full h-full object-cover" />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#2E7D32] text-white shadow">
                    Week {entry.weekNumber}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/90 text-[#263238] shadow">
                    {entry.date}
                  </span>
                </div>

                <div className="p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-[#263238]">{entry.growthStage}</span>
                    <span className="text-[#2E7D32] font-black">{entry.plantHeightCm} cm</span>
                  </div>
                  <p className="text-[11px] text-[#546E7A] leading-relaxed">{entry.observations}</p>
                  <div className="pt-2 border-t border-stone-100 text-[10px] text-[#6D4C41] flex items-center justify-between">
                    <span>{entry.weatherNote}</span>
                    <span className="font-semibold text-[#2E7D32]">✓ Logged</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* AI Comparison Summary Card */}
          <GlassCard className="bg-[#FFF8E1] border-[#F9A825]/30 p-5 space-y-2">
            <div className="flex items-center space-x-2 text-[#6D4C41]">
              <Sparkles className="w-4 h-4 text-[#F9A825]" />
              <h3 className="text-xs font-black uppercase tracking-wider">AI Crop Diary Insight</h3>
            </div>
            <p className="text-xs text-[#263238] leading-relaxed">
              Plant height accelerated by <strong>+20 cm between Week 3 and Week 4</strong> following bio-neem soil enrichment. Leaf chlorophyll surface area indicates high vegetative vigour with zero detected foliar blights.
            </p>
          </GlassCard>
        </div>
      )}

      {/* TAB 3: CROP EXPENSE & PROFIT CALCULATOR (Section 12) */}
      {activeTab === 'calculator' && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-[#E8F5E9] border border-[#2E7D32]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-black text-[#1B5E20]">Crop Profit & Break-Even Calculator</h3>
              <p className="text-xs text-[#263238]">
                Formula: Expected Revenue = Expected Yield (Qtl) × Price, Estimated Profit = Revenue - Total Cost
              </p>
            </div>
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center space-x-1.5 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Export Ledger CSV</span>
            </button>
          </div>

          {/* Key Metric Financial Banner */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <GlassCard className="p-4">
              <span className="text-[10px] font-bold uppercase text-[#546E7A]">Total Investment</span>
              <p className="text-2xl font-black text-rose-700 mt-1">₹{calcTotalCost.toLocaleString()}</p>
              <p className="text-[11px] text-[#546E7A] mt-0.5">₹{calcCostPerAcre.toLocaleString()} / Acre</p>
            </GlassCard>

            <GlassCard className="p-4">
              <span className="text-[10px] font-bold uppercase text-[#546E7A]">Expected Revenue</span>
              <p className="text-2xl font-black text-[#2E7D32] mt-1">₹{calcExpectedRevenue.toLocaleString()}</p>
              <p className="text-[11px] text-[#546E7A] mt-0.5">{calcExpectedYieldQtl} Qtl @ ₹{calcSellingPricePerQtl}/Qtl</p>
            </GlassCard>

            <GlassCard className="p-4 bg-[#E8F5E9]/50 border-[#2E7D32]/30">
              <span className="text-[10px] font-bold uppercase text-[#1B5E20]">Estimated Net Profit</span>
              <p className="text-2xl font-black text-[#1B5E20] mt-1">₹{calcEstimatedProfit.toLocaleString()}</p>
              <span className="text-[11px] font-bold text-[#2E7D32] mt-0.5 inline-block">{calcProfitMarginPct}% Profit Margin</span>
            </GlassCard>

            <GlassCard className="p-4">
              <span className="text-[10px] font-bold uppercase text-[#546E7A]">Break-Even Mandi Price</span>
              <p className="text-2xl font-black text-[#6D4C41] mt-1">₹{calcBreakEvenPrice.toLocaleString()}</p>
              <p className="text-[11px] text-[#546E7A] mt-0.5">Minimum selling price per Qtl</p>
            </GlassCard>
          </div>

          {/* Editable Parameters & Itemized Cost Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Harvest & Price Inputs (5 cols) */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-emerald-900/15 p-5 shadow-sm space-y-4">
              <h4 className="text-sm font-extrabold text-[#263238] pb-2 border-b border-stone-100">
                Harvest & Landholding Parameters
              </h4>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Target Crop Name</label>
                  <input
                    type="text"
                    value={calcCropName}
                    onChange={(e) => setCalcCropName(e.target.value)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs font-bold text-[#263238]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#546E7A] font-semibold mb-1">Cultivated Acres</label>
                    <input
                      type="number"
                      step="0.5"
                      value={calcAcres}
                      onChange={(e) => setCalcAcres(parseFloat(e.target.value) || 0)}
                      className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs font-bold text-[#263238]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#546E7A] font-semibold mb-1">Expected Output (Qtl)</label>
                    <input
                      type="number"
                      value={calcExpectedYieldQtl}
                      onChange={(e) => setCalcExpectedYieldQtl(parseFloat(e.target.value) || 0)}
                      className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs font-bold text-[#263238]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Expected Mandi Selling Price (₹/Quintal)</label>
                  <input
                    type="number"
                    value={calcSellingPricePerQtl}
                    onChange={(e) => setCalcSellingPricePerQtl(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs font-bold text-[#263238]"
                  />
                  <p className="text-[10px] text-[#546E7A] mt-1">Current MSP benchmark: ₹2,275/Qtl</p>
                </div>
              </div>
            </div>

            {/* Right: Itemized Cost Breakdown Inputs (7 cols) */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-emerald-900/15 p-5 shadow-sm space-y-4">
              <h4 className="text-sm font-extrabold text-[#263238] pb-2 border-b border-stone-100">
                Itemized Cost Breakdown (₹)
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Seeds (₹)</label>
                  <input
                    type="number"
                    value={calcCostSeeds}
                    onChange={(e) => setCalcCostSeeds(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs text-[#263238]"
                  />
                </div>

                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Fertilizer (₹)</label>
                  <input
                    type="number"
                    value={calcCostFertilizer}
                    onChange={(e) => setCalcCostFertilizer(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs text-[#263238]"
                  />
                </div>

                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Pesticides (₹)</label>
                  <input
                    type="number"
                    value={calcCostPesticides}
                    onChange={(e) => setCalcCostPesticides(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs text-[#263238]"
                  />
                </div>

                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Labour (₹)</label>
                  <input
                    type="number"
                    value={calcCostLabour}
                    onChange={(e) => setCalcCostLabour(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs text-[#263238]"
                  />
                </div>

                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Irrigation (₹)</label>
                  <input
                    type="number"
                    value={calcCostIrrigation}
                    onChange={(e) => setCalcCostIrrigation(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs text-[#263238]"
                  />
                </div>

                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Machinery (₹)</label>
                  <input
                    type="number"
                    value={calcCostMachinery}
                    onChange={(e) => setCalcCostMachinery(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs text-[#263238]"
                  />
                </div>

                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Transport (₹)</label>
                  <input
                    type="number"
                    value={calcCostTransport}
                    onChange={(e) => setCalcCostTransport(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs text-[#263238]"
                  />
                </div>

                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Other (₹)</label>
                  <input
                    type="number"
                    value={calcCostOther}
                    onChange={(e) => setCalcCostOther(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs text-[#263238]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: EXPENSES LEDGER (Section 12) */}
      {activeTab === 'expenses' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#263238]">Itemized Farm Expenses</h3>
              <p className="text-xs text-[#546E7A]">Total recorded investment: ₹{totalExpenseSum.toLocaleString()}</p>
            </div>
            <button
              onClick={() => setShowAddExpenseModal(true)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] flex items-center space-x-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Record Expense</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="bg-white rounded-2xl border border-emerald-900/15 p-4 flex items-center justify-between shadow-xs"
              >
                <div>
                  <h4 className="text-xs font-bold text-[#263238]">{exp.description}</h4>
                  <div className="flex items-center space-x-2 text-[10px] text-[#546E7A] mt-0.5">
                    <span className="px-2 py-0.5 rounded bg-[#E8F5E9] text-[#1B5E20] font-bold">{exp.category}</span>
                    <span>•</span>
                    <span>{exp.expense_date}</span>
                  </div>
                </div>
                <span className="text-sm font-black text-rose-700">₹{exp.amount.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: FARMS */}
      {activeTab === 'farms' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {farms.map((farm) => (
            <div
              key={farm.id}
              className="bg-white rounded-2xl border border-emerald-900/15 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              {farm.farm_image_url && (
                <div className="h-44 w-full relative overflow-hidden">
                  <img src={farm.farm_image_url} alt={farm.farm_name} className="w-full h-full object-cover" />
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-[11px] font-black uppercase bg-[#2E7D32] text-white shadow">
                    {farm.total_area_acres} Acres
                  </span>
                  <div className="absolute bottom-3 left-4 text-white">
                    <h3 className="text-lg font-black">{farm.farm_name}</h3>
                    <p className="text-xs flex items-center space-x-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{farm.address}, {farm.district}</span>
                    </p>
                  </div>
                </div>
              )}

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                    <span className="text-[10px] text-[#546E7A] font-bold uppercase">Soil Type</span>
                    <p className="font-bold text-[#263238] mt-1">{farm.soil_type}</p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                    <span className="text-[10px] text-[#546E7A] font-bold uppercase">Irrigation Source</span>
                    <p className="font-bold text-[#263238] mt-1">{farm.irrigation_source}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-stone-100 text-xs">
                  <span className="text-[#546E7A]">
                    Active Crops: <strong className="text-[#2E7D32]">{crops.filter((c) => c.farm_id === farm.id).length}</strong>
                  </span>
                  <button
                    onClick={() => setActiveTab('crops')}
                    className="px-3 py-1.5 rounded-xl font-bold bg-[#2E7D32] hover:bg-[#1B5E20] text-white flex items-center space-x-1"
                  >
                    <span>View Crops</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL: ADD CROP */}
      {showAddCropModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/20 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-sm font-black text-[#263238]">Plant New Crop Cycle</h3>
              <button onClick={() => setShowAddCropModal(false)} className="text-[#546E7A] hover:bg-stone-100 p-1 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCrop} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">Crop Name</label>
                  <input
                    type="text"
                    required
                    value={newCropName}
                    onChange={(e) => setNewCropName(e.target.value)}
                    placeholder="e.g. Sharbati Wheat"
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">Planted Acres</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={newCropAcres}
                    onChange={(e) => setNewCropAcres(e.target.value)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Seed Variety</label>
                <input
                  type="text"
                  value={newCropVariety}
                  onChange={(e) => setNewCropVariety(e.target.value)}
                  placeholder="HD-2967"
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">Planting Date</label>
                  <input
                    type="date"
                    value={newCropPlantingDate}
                    onChange={(e) => setNewCropPlantingDate(e.target.value)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">Expected Harvest</label>
                  <input
                    type="date"
                    value={newCropHarvestDate}
                    onChange={(e) => setNewCropHarvestDate(e.target.value)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
              >
                Log Crop Sowing
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD DIARY */}
      {showAddDiaryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/20 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-sm font-black text-[#263238]">Add AI Crop Diary Photo</h3>
              <button onClick={() => setShowAddDiaryModal(false)} className="text-[#546E7A] hover:bg-stone-100 p-1 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddDiary} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Crop</label>
                <select
                  value={diaryCrop}
                  onChange={(e) => setDiaryCrop(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                >
                  <option value="Hybrid Tomato">Hybrid Tomato (Field A)</option>
                  <option value="Sharbati Wheat">Sharbati Wheat (Field B)</option>
                  <option value="Basmati Rice">Basmati Rice (Field C)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Measured Plant Height (cm)</label>
                <input
                  type="number"
                  value={diaryHeight}
                  onChange={(e) => setDiaryHeight(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Growth Observations / Notes</label>
                <textarea
                  rows={3}
                  value={diaryObs}
                  onChange={(e) => setDiaryObs(e.target.value)}
                  placeholder="e.g. Vigorous canopy growth, flower clusters opening, bio-fertilizer applied."
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl p-3 text-xs text-[#263238]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center justify-center space-x-1.5"
              >
                <Camera className="w-4 h-4" />
                <span>Save Diary Log</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD EXPENSE */}
      {showAddExpenseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/20 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-sm font-black text-[#263238]">Record Farm Expense</h3>
              <button onClick={() => setShowAddExpenseModal(false)} className="text-[#546E7A] hover:bg-stone-100 p-1 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddExpense} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Category</label>
                <select
                  value={newExpenseCat}
                  onChange={(e) => setNewExpenseCat(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                >
                  <option value="Seeds">Seeds</option>
                  <option value="Fertilizer">Fertilizer</option>
                  <option value="Labour">Labour Wages</option>
                  <option value="Irrigation">Irrigation & Power</option>
                  <option value="Pesticide">Pesticides / Bio-Control</option>
                  <option value="Equipment">Equipment Hire</option>
                  <option value="Transport">Transport / Logistics</option>
                  <option value="Other">Other Operational</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={newExpenseAmt}
                  onChange={(e) => setNewExpenseAmt(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Description / Notes</label>
                <input
                  type="text"
                  value={newExpenseDesc}
                  onChange={(e) => setNewExpenseDesc(e.target.value)}
                  placeholder="e.g. 5 bags of bio-neem organic cake"
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Date</label>
                <input
                  type="date"
                  value={newExpenseDate}
                  onChange={(e) => setNewExpenseDate(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
              >
                Save Expense
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
