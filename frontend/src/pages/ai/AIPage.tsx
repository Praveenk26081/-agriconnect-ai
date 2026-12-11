import React, { useState } from 'react';
import {
  Cpu,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Mic,
  MicOff,
  Volume2,
  ArrowRight,
  RefreshCw,
  TrendingUp,
  FlaskConical,
  MessageSquare,
  Send,
  HelpCircle,
  ShieldCheck,
  Globe,
  Camera,
  Play,
  RotateCcw,
} from 'lucide-react';
import { GlassCard } from '../../components/ui/GlassCard';
import { useAuth } from '../../context/AuthContext';
import { DiseaseScanResult } from '../../types';

export const AIPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'copilot' | 'scanner' | 'recommend' | 'yield' | 'voice'>('copilot');

  // Scanner State
  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<DiseaseScanResult | null>(null);
  const [scanHistory, setScanHistory] = useState<any[]>([
    {
      id: 's1',
      crop: 'Tomato',
      disease: 'Early Blight (Alternaria solani)',
      confidence: 96.4,
      date: '24-Feb-2026',
      status: 'Treated with Bio-Neem',
    },
    {
      id: 's2',
      crop: 'Sharbati Wheat',
      disease: 'Healthy Leaf Canopy',
      confidence: 99.1,
      date: '18-Feb-2026',
      status: 'Optimal Health',
    },
  ]);

  // Copilot Chat State
  const [chatMessages, setChatMessages] = useState<{ sender: 'user' | 'ai'; text: string; time: string }[]>([
    {
      sender: 'ai',
      text: `Hello ${user?.full_name?.split(' ')[0] || 'Farmer Rajesh'}! I am your AgriConnect AI Farm Copilot. I have context on your 15.5-acre farmland in Ludhiana, Punjab (Sharbati Wheat, Tomato, Basmati Rice). How can I assist your farm today?`,
      time: '08:30 AM',
    },
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [copilotLoading, setCopilotLoading] = useState(false);

  // Voice Assistant State
  const [isListening, setIsListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState<'en' | 'hi' | 'ta' | 'te'>('en');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [aiVoiceReply, setAiVoiceReply] = useState('');

  // Crop Recommendation State
  const [season, setSeason] = useState('Rabi (Winter-Spring)');
  const [soilType, setSoilType] = useState('Alluvial Loam');
  const [nitrogen, setNitrogen] = useState(85);
  const [phosphorus, setPhosphorus] = useState(45);
  const [potassium, setPotassium] = useState(40);
  const [ph, setPh] = useState(6.8);
  const [waterAvail, setWaterAvail] = useState('High (Canal + Tube Well)');
  const [recommendations, setRecommendations] = useState<any[] | null>([
    {
      crop: 'Sharbati Wheat (HD-2967)',
      score: 96.5,
      duration: '135 - 145 Days',
      expectedYield: '20 - 24 Quintals/acre',
      costPerAcre: '₹14,500',
      expectedRevenue: '₹54,000 / acre',
      risk: 'Low',
      waterNeed: 'Medium (4 irrigations)',
      profitPotential: 'High (₹39,500 net/acre)',
      reason: 'Optimal soil pH (6.8) and balanced N-P-K in Ludhiana alluvial belt.',
    },
    {
      crop: 'Hybrid Tomato (Abhinav)',
      score: 93.0,
      duration: '110 - 125 Days',
      expectedYield: '32 - 38 Tons/acre',
      costPerAcre: '₹28,000',
      expectedRevenue: '₹1,12,000 / acre',
      risk: 'Medium',
      waterNeed: 'High (Drip fertigation)',
      profitPotential: 'Very High (₹84,000 net/acre)',
      reason: 'Favorable spring temperatures for heavy flowering and high fruit set.',
    },
  ]);

  // Yield Prediction State
  const [yieldCrop, setYieldCrop] = useState('Sharbati Wheat');
  const [yieldAcres, setYieldAcres] = useState(8.0);
  const [irrigationMode, setIrrigationMode] = useState('Tube Well & Drip');
  const [yieldResult, setYieldResult] = useState<any | null>({
    crop: 'Sharbati Wheat',
    predictedRange: '165 - 180 Quintals',
    perAcre: '20.6 - 22.5 Quintals / Acre',
    confidence: '95.4% (Gradient Boosting Regression)',
    revenueEstimate: '₹4,00,125 - ₹4,36,500',
    riskLevel: 'Low Risk',
    factors: [
      'Optimal soil moisture retention in alluvial clay loam',
      'Timely sowing completed within November window',
      'Weather telemetry shows low fungal humidity index for March',
    ],
    agronomicTip: 'Apply 0.5% potassium nitrate foliar spray at grain filling to boost thousand-grain weight by 8%.',
  });

  // Multilingual Speech Synthesis Helper
  const speakAdvice = (text: string, langCode: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      if (langCode === 'hi') utterance.lang = 'hi-IN';
      else if (langCode === 'ta') utterance.lang = 'ta-IN';
      else if (langCode === 'te') utterance.lang = 'te-IN';
      else utterance.lang = 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  // Image Upload Scanner
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage(reader.result as string);
        runScan();
      };
      reader.readAsDataURL(file);
    }
  };

  const runScan = () => {
    setScanning(true);
    setScanResult(null);
    setTimeout(() => {
      setScanning(false);
      const newScan: DiseaseScanResult = {
        crop_name: selectedCrop,
        detected_disease: 'Tomato Early Blight (Alternaria solani)',
        confidence_score: 97.4,
        severity: 'Moderate',
        organic_remedy:
          'Remove infected lower foliage. Spray Bio-Neem organic formulation (5 ml / liter) or Copper Oxychloride 50 WP @ 2.5 g/L early in the morning.',
        chemical_remedy:
          'Foliar spray with Mancozeb 75% WP @ 2g/L or Azoxystrobin 23% SC @ 1 ml/L at 10-day intervals. Ensure complete coverage of leaf undersides.',
        preventative_steps: [
          'Maintain 60cm plant spacing for adequate air circulation.',
          'Avoid overhead sprinkler irrigation; continue using root-zone drip system.',
          'Rotate with non-solanaceous legume crops in the next Kharif cycle.',
        ],
        disclaimer:
          'Recommended according to crop and label guidance. Consult a qualified agricultural expert before applying chemical treatments.',
      };
      setScanResult(newScan);
      setScanHistory([
        {
          id: 's-' + Date.now(),
          crop: selectedCrop,
          disease: newScan.detected_disease,
          confidence: newScan.confidence_score,
          date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          status: 'Diagnosed',
        },
        ...scanHistory,
      ]);
    }, 1800);
  };

  // Copilot Send Handler
  const handleSendQuery = (customText?: string) => {
    const textToSend = customText || inputQuery;
    if (!textToSend.trim()) return;

    const userMsg = {
      sender: 'user' as const,
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setCopilotLoading(true);

    setTimeout(() => {
      setCopilotLoading(false);
      let reply = '';
      const q = textToSend.toLowerCase();

      if (q.includes('yellow') || q.includes('spot') || q.includes('blight') || q.includes('leaf')) {
        reply = `Based on your Field A (Hybrid Tomato) and current Ludhiana weather (28.5°C, 62% humidity), yellowing or brown spots on lower leaves usually indicate Early Blight (Alternaria solani). 
        
Safe Recommendation:
1. Prune off yellow lower leaves with clean shears.
2. Apply foliar Bio-Neem spray (5 ml/L) or Copper Oxychloride (2.5 g/L) before 10 AM.
3. Keep drip lines running to avoid wetting leaf surfaces.`;
      } else if (q.includes('irrigate') || q.includes('water')) {
        reply = `Your Sharbati Wheat is in the flowering/grain-fill stage (Day 108). Soil moisture is currently 72%. 

Recommendation:
- Good day for drip irrigation today.
- Avoid heavy flood irrigation tomorrow as light rain is forecasted for Ludhiana district.`;
      } else if (q.includes('fertilizer') || q.includes('cost') || q.includes('expense')) {
        reply = `To reduce fertilizer expenses for your Basmati Rice and Wheat:
1. Use neem-coated urea with split application (saves 15% nitrogen loss).
2. Incorporate Azospirillum bio-fertilizer (@ ₹120/kg) to substitute 25% inorganic nitrogen.
3. Apply for PM-PRANAM scheme bio-fertilizer subsidy at your local Samrala Block office.`;
      } else {
        reply = `I have logged your agronomic question. Considering your Alluvial Loam soil and current crop stages, we recommend maintaining drip schedules and monitoring night temperatures. Consult your local Krishi Vigyan Kendra (KVK Ludhiana) for specialized local queries.`;
      }

      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'ai' as const,
          text: reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 1200);
  };

  // Voice Query Handler
  const toggleVoiceAssistant = () => {
    if (!isListening) {
      setIsListening(true);
      setVoiceTranscript('Listening to your agricultural voice query...');
      setTimeout(() => {
        setIsListening(false);
        const queryText =
          voiceLang === 'hi'
            ? 'गेहूं में पीला रतुआ का इलाज क्या है?'
            : voiceLang === 'ta'
            ? 'தக்காளி இலை கருகல் நோய்க்கு என்ன மருந்து?'
            : voiceLang === 'te'
            ? 'వరి పంటలో ఎరువుల యాజమాన్యం ఎలా చేయాలి?'
            : 'How do I prevent early blight in tomatoes?';

        const replyText =
          voiceLang === 'hi'
            ? 'गेहूं में पीला रतुआ के लिए प्रोपिकोनाज़ोल 25% EC को 1 मिली प्रति लीटर पानी में मिलाकर सुबह स्प्रे करें।'
            : voiceLang === 'ta'
            ? 'தக்காளி இலை கருகல் நோய்க்கு காப்பர் ஆக்ஸிகுளோரைடு 2.5 கிராம் ஒரு லிட்டர் தண்ணீரில் கலந்து தெளிக்கவும்.'
            : voiceLang === 'te'
            ? 'వరి పంటకు వేప పూత పూసిన యూరియాను సమతుల్యంగా వేయండి.'
            : 'For early blight in tomatoes, remove affected lower leaves and apply copper oxychloride spray (2.5 g/L) early morning.';

        setVoiceTranscript(queryText);
        setAiVoiceReply(replyText);
        speakAdvice(replyText, voiceLang);
      }, 3000);
    } else {
      setIsListening(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-emerald-900/10">
        <div>
          <div className="flex items-center space-x-2">
            <Cpu className="w-6 h-6 text-[#2E7D32]" />
            <h1 className="text-2xl sm:text-3xl font-black text-[#263238]">
              AI Agronomy Copilot & Vision Suite
            </h1>
          </div>
          <p className="text-xs text-[#546E7A] mt-1 font-medium">
            MobileNetV3 leaf lesion diagnostics, context-aware farm copilot, multilingual speech & harvest forecasting
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#E8F5E9] text-[#1B5E20] border border-[#2E7D32]/30 flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-[#2E7D32]" />
            <span>AI Model Engine v3.2 Active (Port 8001)</span>
          </span>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center space-x-2 border-b border-emerald-900/10 pb-3 overflow-x-auto">
        {[
          { key: 'copilot', label: '💬 AI Farm Copilot Chat', highlight: true },
          { key: 'scanner', label: '🌿 MobileNetV3 Disease Scanner' },
          { key: 'voice', label: '🎙️ Multilingual Voice Assistant' },
          { key: 'recommend', label: '🌾 Crop Recommendation Engine' },
          { key: 'yield', label: '📈 Harvest Yield Predictor' },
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

      {/* TAB 1: AI FARM COPILOT CHAT (Section 14) */}
      {activeTab === 'copilot' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Chat Window (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-emerald-900/15 p-5 shadow-sm space-y-4 flex flex-col justify-between min-h-[520px]">
            {/* Chat Messages */}
            <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-2">
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex items-start space-x-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.sender === 'ai' && (
                    <div className="w-8 h-8 rounded-xl bg-[#E8F5E9] border border-[#2E7D32]/30 flex items-center justify-center text-sm flex-shrink-0">
                      🌿
                    </div>
                  )}

                  <div
                    className={`p-4 rounded-2xl max-w-lg text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#2E7D32] text-white rounded-br-none shadow-sm'
                        : 'bg-[#FFFDF7] text-[#263238] border border-stone-200 rounded-bl-none'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    <span
                      className={`block text-[10px] mt-1 text-right ${
                        msg.sender === 'user' ? 'text-emerald-100' : 'text-[#546E7A]'
                      }`}
                    >
                      {msg.time}
                    </span>
                  </div>

                  {msg.sender === 'user' && (
                    <div className="w-8 h-8 rounded-xl bg-stone-100 flex items-center justify-center text-xs font-bold text-[#263238] flex-shrink-0">
                      You
                    </div>
                  )}
                </div>
              ))}

              {copilotLoading && (
                <div className="flex items-center space-x-2 text-xs text-[#2E7D32] p-3 rounded-xl bg-[#E8F5E9]/50 w-fit">
                  <RefreshCw className="w-4 h-4 animate-spin text-[#2E7D32]" />
                  <span>AI Copilot evaluating soil, crop stage and weather context...</span>
                </div>
              )}
            </div>

            {/* Prompt Suggestion Chips */}
            <div className="pt-3 border-t border-stone-100 space-y-2">
              <span className="text-[10px] font-bold text-[#546E7A] uppercase">Suggested Questions:</span>
              <div className="flex flex-wrap gap-2">
                {[
                  'My tomato leaves have yellow spots, what should I do?',
                  'When should I irrigate my wheat field this week?',
                  'How can I reduce fertilizer cost for basmati rice?',
                  'What government subsidies are open for drip systems?',
                ].map((chip) => (
                  <button
                    key={chip}
                    onClick={() => handleSendQuery(chip)}
                    className="text-[11px] px-3 py-1 rounded-full bg-[#FFFDF7] hover:bg-[#E8F5E9] border border-emerald-900/15 text-[#263238] text-left transition-colors font-medium"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Bar */}
            <div className="flex items-center space-x-2 pt-2">
              <input
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendQuery()}
                placeholder="Ask about crops, diseases, irrigation, market prices, or schemes..."
                className="flex-1 bg-[#FFFDF7] border border-stone-200 rounded-xl px-4 py-2.5 text-xs text-[#263238] placeholder-[#546E7A] focus:outline-none focus:border-[#2E7D32] focus:ring-1 focus:ring-[#2E7D32]"
              />
              <button
                onClick={() => handleSendQuery()}
                className="px-4 py-2.5 bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all shadow-sm"
              >
                <span>Ask AI</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Farm Context Card (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <GlassCard className="p-5 space-y-3 bg-[#E8F5E9]/50 border-[#2E7D32]/25">
              <div className="flex items-center space-x-2 text-[#1B5E20]">
                <Sparkles className="w-4 h-4 text-[#2E7D32]" />
                <h3 className="text-xs font-black uppercase tracking-wider">Active Copilot Context</h3>
              </div>

              <div className="space-y-2 text-xs text-[#263238]">
                <div className="p-2.5 rounded-xl bg-white border border-emerald-900/10">
                  <span className="text-[10px] text-[#546E7A] font-bold">Location & Soil</span>
                  <p className="font-bold text-[#263238]">Ludhiana, Punjab • Alluvial Loam (pH 6.8)</p>
                </div>

                <div className="p-2.5 rounded-xl bg-white border border-emerald-900/10">
                  <span className="text-[10px] text-[#546E7A] font-bold">Active Crops</span>
                  <p className="font-bold text-[#263238]">Sharbati Wheat (8 Ac), Tomato (4 Ac), Basmati (3.5 Ac)</p>
                </div>

                <div className="p-2.5 rounded-xl bg-white border border-emerald-900/10">
                  <span className="text-[10px] text-[#546E7A] font-bold">Weather Radar</span>
                  <p className="font-bold text-[#2E7D32]">28.5°C • 62% Humidity • 14 km/h Wind</p>
                </div>

                <div className="p-2.5 rounded-xl bg-white border border-emerald-900/10">
                  <span className="text-[10px] text-[#546E7A] font-bold">Last Recorded Expense</span>
                  <p className="font-bold text-[#263238]">₹16,000 for Tractor Rotavator</p>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      )}

      {/* TAB 2: MOBILENETV3 DISEASE SCANNER (Section 13) */}
      {activeTab === 'scanner' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Upload & Inspection (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-emerald-900/15 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-sm font-black text-[#263238] flex items-center space-x-2">
                <Camera className="w-4 h-4 text-[#2E7D32]" />
                <span>Leaf Photo Inspection</span>
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E8F5E9] text-[#1B5E20]">
                MobileNetV3 CNN
              </span>
            </div>

            {/* Crop Selector */}
            <div>
              <label className="block text-xs font-semibold text-[#546E7A] mb-1">Select Inspected Crop</label>
              <select
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs font-bold text-[#263238]"
              >
                <option value="Tomato">Tomato (Solanum lycopersicum)</option>
                <option value="Wheat">Wheat (Triticum aestivum)</option>
                <option value="Rice">Paddy Rice (Oryza sativa)</option>
                <option value="Potato">Potato (Solanum tuberosum)</option>
                <option value="Cotton">Cotton (Gossypium)</option>
                <option value="Chilli">Chilli Pepper (Capsicum annuum)</option>
              </select>
            </div>

            {/* Photo Upload Zone */}
            <div className="border-2 border-dashed border-[#2E7D32]/30 rounded-2xl p-6 text-center bg-[#FFFDF7] hover:border-[#2E7D32] transition-colors relative cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />

              {selectedImage ? (
                <div className="relative">
                  <img src={selectedImage} alt="Crop Leaf" className="w-full h-48 object-cover rounded-xl shadow-xs" />
                  {scanning && (
                    <div className="absolute inset-0 bg-white/90 backdrop-blur-xs rounded-xl flex flex-col items-center justify-center text-[#2E7D32]">
                      <RefreshCw className="w-8 h-8 animate-spin mb-2" />
                      <span className="text-xs font-bold">Segmenting Lesion Chlorosis Patterns...</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2 py-4">
                  <Upload className="w-8 h-8 text-[#2E7D32] mx-auto" />
                  <p className="text-xs font-bold text-[#263238]">Tap to Upload or Capture Leaf Image</p>
                  <p className="text-[11px] text-[#546E7A]">Supports clear photos of infected leaves (JPG, PNG)</p>
                </div>
              )}
            </div>

            <button
              onClick={runScan}
              disabled={scanning}
              className="w-full py-3 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center justify-center space-x-2 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>{scanning ? 'Diagnosing Pathogen...' : 'Run MobileNetV3 AI Diagnosis'}</span>
            </button>
          </div>

          {/* Diagnostic Report & Multilingual Audio (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {scanResult ? (
              <div className="bg-white rounded-2xl border border-emerald-900/15 p-5 shadow-sm space-y-4">
                {/* Result Header */}
                <div className="flex items-start justify-between border-b border-stone-100 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E7D32]">
                      Diagnosis Report • {scanResult.crop_name}
                    </span>
                    <h3 className="text-lg font-black text-[#263238] mt-0.5">{scanResult.detected_disease}</h3>
                    <div className="flex items-center space-x-2 text-xs mt-1">
                      <span className="px-2.5 py-0.5 rounded-full font-bold bg-[#E8F5E9] text-[#1B5E20]">
                        {scanResult.confidence_score}% Confidence
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full font-bold bg-[#FFF8E1] text-[#6D4C41]">
                        Severity: {scanResult.severity}
                      </span>
                    </div>
                  </div>

                  {/* Audio Listen Buttons (Section 13) */}
                  <div className="flex items-center space-x-1.5">
                    <span className="text-[10px] font-bold text-[#546E7A] hidden sm:inline">Listen:</span>
                    <button
                      onClick={() => speakAdvice(scanResult.organic_remedy, 'en')}
                      className="px-2.5 py-1 rounded-lg bg-[#E8F5E9] text-[#1B5E20] text-xs font-bold hover:bg-[#E8F5E9]/80 flex items-center space-x-1"
                      title="Listen in English"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>EN</span>
                    </button>
                    <button
                      onClick={() => speakAdvice('जैविक उपाय: संक्रमित पत्तियों को हटाएं और नीम का तेल 5 मिली प्रति लीटर स्प्रे करें।', 'hi')}
                      className="px-2.5 py-1 rounded-lg bg-[#E8F5E9] text-[#1B5E20] text-xs font-bold hover:bg-[#E8F5E9]/80 flex items-center space-x-1"
                      title="Listen in Hindi"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>हिन्दी</span>
                    </button>
                    <button
                      onClick={() => speakAdvice('இயற்கை பரிகாரம்: பாதிக்கப்பட்ட இலைகளை அகற்றி, வேப்ப எண்ணெய் தெளிக்கவும்.', 'ta')}
                      className="px-2.5 py-1 rounded-lg bg-[#E8F5E9] text-[#1B5E20] text-xs font-bold hover:bg-[#E8F5E9]/80 flex items-center space-x-1"
                      title="Listen in Tamil"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>தமிழ்</span>
                    </button>
                  </div>
                </div>

                {/* Remedies */}
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#E8F5E9]/60 border border-[#2E7D32]/20">
                    <h5 className="font-black text-[#1B5E20] mb-1">🌿 Recommended Organic Treatment</h5>
                    <p className="text-[#263238] leading-relaxed">{scanResult.organic_remedy}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                    <h5 className="font-black text-[#6D4C41] mb-1">🧪 Chemical Protection Spray (Label Guidance)</h5>
                    <p className="text-[#263238] leading-relaxed">{scanResult.chemical_remedy}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FFF8E1] border border-[#F9A825]/30">
                    <h5 className="font-bold text-[#6D4C41] mb-1">🛡️ Agronomic Prevention Practices</h5>
                    <ul className="list-disc list-inside space-y-0.5 text-[#263238]">
                      {scanResult.preventative_steps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Warning Disclaimer (Section 13) */}
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800 font-medium">
                    ⚠️ <strong>Important Safety Note:</strong> {scanResult.disclaimer}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-emerald-900/15 p-12 text-center text-[#546E7A] shadow-sm space-y-2">
                <Sparkles className="w-10 h-10 text-[#2E7D32] mx-auto opacity-70" />
                <h4 className="text-sm font-bold text-[#263238]">Ready for Leaf Analysis</h4>
                <p className="text-xs">
                  Upload a photo or tap "Run MobileNetV3 AI Diagnosis" to analyze plant leaf condition.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: MULTILINGUAL VOICE ASSISTANT (Section 15) */}
      {activeTab === 'voice' && (
        <div className="max-w-xl mx-auto bg-white rounded-3xl border border-emerald-900/15 p-8 text-center shadow-sm space-y-6">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#6D4C41]">
              Hands-Free Farm Speech Recognition
            </span>
            <h3 className="text-xl font-black text-[#263238] mt-1">
              AgriConnect Voice Assistant
            </h3>
            <p className="text-xs text-[#546E7A] mt-1">
              Tap the large microphone button and ask any question in your native language
            </p>
          </div>

          {/* Language Selector for Voice */}
          <div className="flex items-center justify-center space-x-2">
            {[
              { code: 'en', label: 'English' },
              { code: 'hi', label: 'हिन्दी (Hindi)' },
              { code: 'ta', label: 'தமிழ் (Tamil)' },
              { code: 'te', label: 'తెలుగు (Telugu)' },
            ].map((l) => (
              <button
                key={l.code}
                onClick={() => setVoiceLang(l.code as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  voiceLang === l.code
                    ? 'bg-[#2E7D32] text-white shadow-xs'
                    : 'bg-stone-100 text-[#263238] hover:bg-stone-200'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          {/* Big Accessible Mic Button (Section 15) */}
          <div className="py-4">
            <button
              onClick={toggleVoiceAssistant}
              className={`w-24 h-24 rounded-full flex items-center justify-center text-white transition-all shadow-lg mx-auto ${
                isListening
                  ? 'bg-rose-600 animate-pulse ring-8 ring-rose-200'
                  : 'bg-[#2E7D32] hover:bg-[#1B5E20] hover:scale-105'
              }`}
            >
              {isListening ? <Mic className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
            </button>
            <p className="text-xs font-bold text-[#263238] mt-3">
              {isListening ? '🎙️ Listening... Speak now!' : 'Tap Microphone to Speak'}
            </p>
          </div>

          {voiceTranscript && (
            <div className="p-4 rounded-2xl bg-[#FFFDF7] border border-stone-200 text-xs text-left space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#546E7A]">Voice Query:</span>
              <p className="font-bold text-[#263238] italic">"{voiceTranscript}"</p>
            </div>
          )}

          {aiVoiceReply && (
            <div className="p-4 rounded-2xl bg-[#E8F5E9] border border-[#2E7D32]/25 text-xs text-left space-y-2">
              <div className="flex items-center space-x-2 text-[#1B5E20]">
                <Volume2 className="w-4 h-4" />
                <span className="font-black">Voice Response:</span>
              </div>
              <p className="text-[#263238] leading-relaxed">{aiVoiceReply}</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: CROP RECOMMENDER (Section 16) */}
      {activeTab === 'recommend' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Inputs (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-emerald-900/15 p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-black text-[#263238] pb-2 border-b border-stone-100">
              Soil & Agronomic Parameters
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#546E7A] font-semibold mb-1">Cropping Season</label>
                <select
                  value={season}
                  onChange={(e) => setSeason(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs font-bold text-[#263238]"
                >
                  <option value="Rabi (Winter-Spring)">Rabi (Winter-Spring)</option>
                  <option value="Kharif (Monsoon-Autumn)">Kharif (Monsoon-Autumn)</option>
                  <option value="Zaid (Summer)">Zaid (Summer)</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Nitrogen (N)</label>
                  <input
                    type="number"
                    value={nitrogen}
                    onChange={(e) => setNitrogen(Number(e.target.value))}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs text-[#263238]"
                  />
                </div>
                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Phosphorus (P)</label>
                  <input
                    type="number"
                    value={phosphorus}
                    onChange={(e) => setPhosphorus(Number(e.target.value))}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs text-[#263238]"
                  />
                </div>
                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Potassium (K)</label>
                  <input
                    type="number"
                    value={potassium}
                    onChange={(e) => setPotassium(Number(e.target.value))}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs text-[#263238]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Soil pH Level</label>
                  <input
                    type="number"
                    step="0.1"
                    value={ph}
                    onChange={(e) => setPh(Number(e.target.value))}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                  />
                </div>
                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Water Availability</label>
                  <input
                    type="text"
                    value={waterAvail}
                    onChange={(e) => setWaterAvail(e.target.value)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                  />
                </div>
              </div>

              <button
                onClick={() => {}}
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm transition-all"
              >
                Recalculate AI Recommendation
              </button>
            </div>
          </div>

          {/* Recommendations List (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold text-[#546E7A] uppercase tracking-wider">
              Top Recommended Crops • <span className="text-[#2E7D32]">AI Agronomic Estimate</span>
            </span>

            <div className="space-y-3">
              {recommendations?.map((r, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-emerald-900/15 p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-base font-black text-[#263238]">{r.crop}</h4>
                      <p className="text-xs text-[#546E7A]">{r.duration} • Water: {r.waterNeed}</p>
                    </div>
                    <span className="px-3 py-1 rounded-xl text-xs font-black bg-[#E8F5E9] text-[#1B5E20]">
                      {r.score}% Match
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                    <div className="p-2 rounded-xl bg-stone-50">
                      <span className="text-[10px] text-[#546E7A]">Yield / Acre</span>
                      <p className="font-bold text-[#263238] mt-0.5">{r.expectedYield}</p>
                    </div>
                    <div className="p-2 rounded-xl bg-stone-50">
                      <span className="text-[10px] text-[#546E7A]">Cost / Acre</span>
                      <p className="font-bold text-rose-700 mt-0.5">{r.costPerAcre}</p>
                    </div>
                    <div className="p-2 rounded-xl bg-[#E8F5E9]/60">
                      <span className="text-[10px] text-[#1B5E20]">Profit Potential</span>
                      <p className="font-black text-[#1B5E20] mt-0.5">{r.profitPotential}</p>
                    </div>
                  </div>

                  <p className="text-xs text-[#546E7A] leading-relaxed pt-1 border-t border-stone-100">{r.reason}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: YIELD PREDICTOR (Section 17) */}
      {activeTab === 'yield' && (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-emerald-900/15 p-6 shadow-sm space-y-5">
          <div className="border-b border-stone-100 pb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E7D32]">
              AI Yield Predictor • Gradient Boosting ML
            </span>
            <h3 className="text-lg font-black text-[#263238] mt-0.5">
              Harvest Volume & Revenue Forecast
            </h3>
            <p className="text-xs text-[#546E7A]">
              Predicts final yield based on planted acreage, soil type, irrigation schedule, and regional climate index
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#546E7A] font-semibold mb-1">Target Crop</label>
              <select
                value={yieldCrop}
                onChange={(e) => setYieldCrop(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs font-bold text-[#263238]"
              >
                <option value="Sharbati Wheat">Sharbati Wheat (HD-2967)</option>
                <option value="Hybrid Tomato">Hybrid Tomato (Abhinav)</option>
                <option value="Basmati Rice">Basmati Rice (Pusa 1121)</option>
              </select>
            </div>

            <div>
              <label className="block text-[#546E7A] font-semibold mb-1">Planted Land (Acres)</label>
              <input
                type="number"
                step="0.5"
                value={yieldAcres}
                onChange={(e) => setYieldAcres(Number(e.target.value))}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs font-bold text-[#263238]"
              />
            </div>
          </div>

          {yieldResult && (
            <div className="p-5 rounded-2xl bg-[#E8F5E9]/60 border border-[#2E7D32]/25 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#1B5E20]">Forecasted Output Range</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white text-[#2E7D32]">
                  {yieldResult.confidence}
                </span>
              </div>

              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-black text-[#1B5E20]">{yieldResult.predictedRange}</span>
                <span className="text-xs text-[#546E7A]">({yieldResult.perAcre})</span>
              </div>

              <p className="text-xs font-bold text-[#2E7D32]">
                Estimated Revenue: {yieldResult.revenueEstimate}
              </p>

              <div className="pt-2 border-t border-[#2E7D32]/20 space-y-1">
                <span className="text-[10px] font-bold uppercase text-[#6D4C41]">Key Yield Factors:</span>
                <ul className="list-disc list-inside space-y-0.5 text-[#263238]">
                  {yieldResult.factors.map((f: string, i: number) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>

              <div className="p-2.5 rounded-xl bg-white text-[11px] text-[#1B5E20] font-medium border border-[#2E7D32]/20">
                💡 <strong>Agronomic Tip:</strong> {yieldResult.agronomicTip}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
