import React, { useState } from 'react';
import {
  Tractor,
  Layers,
  MapPin,
  Sparkles,
  Droplets,
  AlertTriangle,
  ChevronRight,
  X,
  Calendar,
  DollarSign,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react';
import { FarmField } from '../../services/digitalTwinService';

interface DigitalTwinMapProps {
  fields: FarmField[];
  onSelectField?: (field: FarmField) => void;
}

export const DigitalTwinMap: React.FC<DigitalTwinMapProps> = ({ fields, onSelectField }) => {
  const [activeField, setActiveField] = useState<FarmField | null>(fields[0] || null);
  const [modalField, setModalField] = useState<FarmField | null>(null);

  const handleFieldClick = (f: FarmField) => {
    setActiveField(f);
    setModalField(f);
    if (onSelectField) onSelectField(f);
  };

  return (
    <div className="bg-white rounded-3xl border border-emerald-900/10 shadow-[0_2px_8px_rgba(0,0,0,0.03)] p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
            <Tractor className="w-5 h-5 text-[#2E7D32]" />
          </div>
          <div>
            <h3 className="text-sm font-black text-[#263238] flex items-center space-x-2">
              <span>Farm Digital Twin & Interactive Field Map</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#E8F5E9] text-[#1B5E20]">
                {fields.length} Parcels Mapped
              </span>
            </h3>
            <p className="text-[11px] text-[#546E7A] font-medium">
              30.9010° N, 75.8573° E • Real-time satellite NDVI and soil telemetry overlay
            </p>
          </div>
        </div>

        <span className="text-[11px] text-[#2E7D32] font-bold bg-[#E8F5E9] px-2.5 py-1 rounded-xl w-fit">
          Click any field parcel to inspect details
        </span>
      </div>

      {/* Interactive GIS SVG Field Map Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* SVG Interactive Farm Map (7 cols) */}
        <div className="lg:col-span-7 bg-[#FFFDF7] rounded-2xl border border-stone-200 p-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#546E7A] mb-2">
            <span className="flex items-center space-x-1">
              <MapPin className="w-3.5 h-3.5 text-[#2E7D32]" />
              <span>Ludhiana Agro Estate • Perimeter: 15.5 Total Acres</span>
            </span>
            <span className="text-[10px] font-semibold text-stone-400">GIS Satellite Projection</span>
          </div>

          <svg viewBox="0 0 500 280" className="w-full h-auto rounded-xl shadow-inner bg-emerald-950/5 border border-emerald-900/10">
            {/* Background Farm Boundary Grid */}
            <rect x="10" y="10" width="480" height="260" rx="16" fill="#F1F8E9" stroke="#2E7D32" strokeWidth="2" strokeDasharray="6,4" />

            {/* Field A: North Orchard (Tomato) */}
            <g
              onClick={() => handleFieldClick(fields[0])}
              className="cursor-pointer transition-all duration-200 hover:opacity-90"
            >
              <polygon
                points="25,25 240,25 230,140 25,130"
                fill={activeField?.id === fields[0]?.id ? '#A5D6A7' : '#C8E6C9'}
                stroke="#2E7D32"
                strokeWidth={activeField?.id === fields[0]?.id ? 3 : 1.5}
              />
              <text x="50" y="65" fill="#1B5E20" fontSize="13" fontWeight="bold">Field A: Hybrid Tomato</text>
              <text x="50" y="85" fill="#2E7D32" fontSize="11">4.0 Acres • 68% Moisture</text>
              <circle cx="210" cy="45" r="7" fill="#2E7D32" />
            </g>

            {/* Field B: Central Basin (Wheat) */}
            <g
              onClick={() => handleFieldClick(fields[1])}
              className="cursor-pointer transition-all duration-200 hover:opacity-90"
            >
              <polygon
                points="255,25 475,25 465,190 245,160"
                fill={activeField?.id === fields[1]?.id ? '#FFE082' : '#FFF9C4'}
                stroke="#F9A825"
                strokeWidth={activeField?.id === fields[1]?.id ? 3 : 1.5}
              />
              <text x="275" y="75" fill="#E65100" fontSize="13" fontWeight="bold">Field B: Sharbati Wheat</text>
              <text x="275" y="95" fill="#F57F17" fontSize="11">8.0 Acres • Flowering Stage</text>
              <circle cx="445" cy="45" r="7" fill="#F9A825" />
            </g>

            {/* Field C: East Wetland (Basmati Rice) */}
            <g
              onClick={() => handleFieldClick(fields[2])}
              className="cursor-pointer transition-all duration-200 hover:opacity-90"
            >
              <polygon
                points="25,150 230,155 240,255 25,255"
                fill={activeField?.id === fields[2]?.id ? '#80DEEA' : '#B2EBF2'}
                stroke="#00838F"
                strokeWidth={activeField?.id === fields[2]?.id ? 3 : 1.5}
              />
              <text x="45" y="195" fill="#006064" fontSize="13" fontWeight="bold">Field C: Basmati Rice</text>
              <text x="45" y="215" fill="#00838F" fontSize="11">3.5 Acres • Vegetative</text>
              <circle cx="215" cy="180" r="7" fill="#00ACC1" />
            </g>

            {/* Farm Central Well / Pump House */}
            <g onClick={() => alert('Central Irrigation Borewell: 4,200 Litres Storage (Active)')} className="cursor-pointer">
              <rect x="255" y="205" width="210" height="50" rx="8" fill="#ECEFF1" stroke="#546E7A" strokeWidth="1.5" />
              <text x="275" y="235" fill="#263238" fontSize="11" fontWeight="bold">Central Pump Station (Borewell)</text>
            </g>
          </svg>
        </div>

        {/* Selected Field Quick Inspector Card (5 cols) */}
        <div className="lg:col-span-5 bg-[#FFFDF7] rounded-2xl border border-stone-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-[#263238]">{activeField?.field_name}</span>
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-[#E8F5E9] text-[#1B5E20]">
              {activeField?.health_status}
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-[#546E7A]">
            <p><strong>Primary Crop:</strong> {activeField?.crop_name} ({activeField?.crop_variety})</p>
            <p><strong>Area:</strong> {activeField?.area_acres} Acres ({activeField?.soil_type})</p>
            <p><strong>Current Stage:</strong> {activeField?.crop_stage}</p>
            <p><strong>Irrigation:</strong> {activeField?.irrigation_status}</p>
            <p><strong>Expected Harvest:</strong> {activeField?.expected_harvest_date}</p>
          </div>

          {/* Financial summary bar */}
          <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] text-[#546E7A] block">Expenses</span>
              <span className="font-bold text-rose-700">₹{activeField?.expenses_amount?.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#546E7A] block">Expected Revenue</span>
              <span className="font-bold text-[#2E7D32]">₹{activeField?.expected_revenue_amount?.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#546E7A] block">Est. Profit</span>
              <span className="font-black text-[#1B5E20]">₹{activeField?.profit_amount?.toLocaleString()}</span>
            </div>
          </div>

          <button
            onClick={() => setModalField(activeField)}
            className="w-full py-2 rounded-xl text-xs font-bold text-[#2E7D32] bg-[#E8F5E9] hover:bg-[#E8F5E9]/80 border border-[#2E7D32]/20 flex items-center justify-center space-x-1"
          >
            <span>Open Comprehensive Field Telemetry</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* COMPREHENSIVE FIELD DETAILS MODAL */}
      {modalField && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-emerald-900/15 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h3 className="text-base font-black text-[#263238]">{modalField.field_name}</h3>
                <p className="text-xs text-[#2E7D32] font-semibold">{modalField.crop_name} • {modalField.crop_variety}</p>
              </div>
              <button onClick={() => setModalField(null)} className="p-1 rounded-xl text-stone-400 hover:bg-stone-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-[#FFFDF7] border border-stone-200 space-y-1">
                <span className="text-[10px] text-[#546E7A] font-bold block">Field Metrics</span>
                <p><strong>Area:</strong> {modalField.area_acres} Acres</p>
                <p><strong>Soil:</strong> {modalField.soil_type}</p>
                <p><strong>Moisture:</strong> {modalField.soil_moisture_pct}% VWC</p>
                <p><strong>Crop Stage:</strong> {modalField.crop_stage}</p>
              </div>

              <div className="p-3 rounded-2xl bg-[#FFFDF7] border border-stone-200 space-y-1">
                <span className="text-[10px] text-[#546E7A] font-bold block">Agronomy Status</span>
                <p><strong>Health:</strong> {modalField.health_status}</p>
                <p><strong>Disease:</strong> {modalField.disease_status}</p>
                <p><strong>Irrigation:</strong> {modalField.irrigation_status}</p>
                <p><strong>Yield Target:</strong> {modalField.expected_yield_qty} {modalField.yield_unit}</p>
              </div>
            </div>

            {/* Financial Ledger Details */}
            <div className="p-3.5 rounded-2xl bg-[#E8F5E9]/60 border border-[#2E7D32]/25 space-y-2 text-xs">
              <span className="font-bold text-[#1B5E20] block">Parcel Financial Economics</span>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <span className="text-[10px] text-[#546E7A] block">Total Expenses</span>
                  <span className="font-black text-rose-700 text-sm">₹{modalField.expenses_amount?.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#546E7A] block">Projected Revenue</span>
                  <span className="font-black text-[#2E7D32] text-sm">₹{modalField.expected_revenue_amount?.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#546E7A] block">Net Profit</span>
                  <span className="font-black text-[#1B5E20] text-sm">₹{modalField.profit_amount?.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setModalField(null)}
              className="w-full py-2.5 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
            >
              Done / Close Telemetry
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
