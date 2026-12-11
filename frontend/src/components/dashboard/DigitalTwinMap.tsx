import React, { useEffect, useState } from 'react';
import {
  Tractor,
  MapPin,
  ChevronRight,
  X,
} from 'lucide-react';
import { FarmField } from '../../services/digitalTwinService';

interface DigitalTwinMapProps {
  fields: FarmField[];
  onSelectField?: (field: FarmField) => void;
}

const PARCEL_SLOTS = [
  { points: '25,25 240,25 230,140 25,130', fill: '#C8E6C9', activeFill: '#A5D6A7', stroke: '#2E7D32', x: 45, y: 68 },
  { points: '255,25 475,25 465,190 245,160', fill: '#FFF9C4', activeFill: '#FFE082', stroke: '#F9A825', x: 270, y: 78 },
  { points: '25,150 230,155 240,255 25,255', fill: '#B2EBF2', activeFill: '#80DEEA', stroke: '#00838F', x: 45, y: 195 },
  { points: '255,205 465,205 465,255 255,255', fill: '#DCEDC8', activeFill: '#AED581', stroke: '#558B2F', x: 270, y: 230 },
];

export const DigitalTwinMap: React.FC<DigitalTwinMapProps> = ({ fields, onSelectField }) => {
  const [activeField, setActiveField] = useState<FarmField | null>(fields[0] || null);
  const [modalField, setModalField] = useState<FarmField | null>(null);

  useEffect(() => {
    if (fields.length === 0) {
      setActiveField(null);
    } else if (!activeField || !fields.some((f) => f.id === activeField.id)) {
      setActiveField(fields[0]);
    }
  }, [fields]);

  const handleFieldClick = (f: FarmField) => {
    setActiveField(f);
    setModalField(f);
    if (onSelectField) onSelectField(f);
  };

  const totalAcres = fields.reduce((sum, f) => sum + (f.area_acres || 0), 0);

  return (
    <div className="bg-white rounded-3xl border border-emerald-900/10 shadow-[0_2px_8px_rgba(0,0,0,0.03)] p-5 space-y-4">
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
              {fields.length > 0
                ? `Total Registered Area: ${totalAcres.toFixed(1)} Acres`
                : 'No field parcels mapped yet — add a parcel via Quick Action (+)'}
            </p>
          </div>
        </div>

        {fields.length > 0 && (
          <span className="text-[11px] text-[#2E7D32] font-bold bg-[#E8F5E9] px-2.5 py-1 rounded-xl w-fit">
            Click any field parcel to inspect details
          </span>
        )}
      </div>

      {fields.length === 0 ? (
        <div className="py-10 text-center text-xs text-[#546E7A] bg-[#FFFDF7] rounded-2xl border border-dashed border-stone-300">
          No field parcels mapped yet. Click <strong>Quick Action</strong> in the top right to register your farm parcels and crops.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7 bg-[#FFFDF7] rounded-2xl border border-stone-200 p-4 relative overflow-hidden">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#546E7A] mb-2">
              <span className="flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-[#2E7D32]" />
                <span>Registered Estate • {totalAcres.toFixed(1)} Total Acres</span>
              </span>
              <span className="text-[10px] font-semibold text-stone-400">Digital Parcel Layout</span>
            </div>

            <svg viewBox="0 0 500 280" className="w-full h-auto rounded-xl shadow-inner bg-emerald-950/5 border border-emerald-900/10">
              <rect x="10" y="10" width="480" height="260" rx="16" fill="#F1F8E9" stroke="#2E7D32" strokeWidth="2" strokeDasharray="6,4" />

              {fields.slice(0, 4).map((f, idx) => {
                const slot = PARCEL_SLOTS[idx];
                const isSelected = activeField?.id === f.id;
                return (
                  <g
                    key={f.id}
                    onClick={() => handleFieldClick(f)}
                    className="cursor-pointer transition-all duration-200 hover:opacity-90"
                  >
                    <polygon
                      points={slot.points}
                      fill={isSelected ? slot.activeFill : slot.fill}
                      stroke={slot.stroke}
                      strokeWidth={isSelected ? 3 : 1.5}
                    />
                    <text x={slot.x} y={slot.y} fill="#1B5E20" fontSize="12" fontWeight="bold">
                      {f.field_name}: {f.crop_name}
                    </text>
                    <text x={slot.x} y={slot.y + 18} fill="#2E7D32" fontSize="10">
                      {f.area_acres} Acres • {f.crop_stage}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {activeField && (
            <div className="lg:col-span-5 bg-[#FFFDF7] rounded-2xl border border-stone-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#263238]">{activeField.field_name}</span>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-[#E8F5E9] text-[#1B5E20]">
                  {activeField.health_status}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-[#546E7A]">
                <p><strong>Primary Crop:</strong> {activeField.crop_name} ({activeField.crop_variety || 'Standard'})</p>
                <p><strong>Area:</strong> {activeField.area_acres} Acres ({activeField.soil_type})</p>
                <p><strong>Current Stage:</strong> {activeField.crop_stage}</p>
                <p><strong>Irrigation:</strong> {activeField.irrigation_status}</p>
                <p><strong>Expected Harvest:</strong> {activeField.expected_harvest_date || 'Not set'}</p>
              </div>

              <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-[#546E7A] block">Expenses</span>
                  <span className="font-bold text-rose-700">₹{activeField.expenses_amount.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#546E7A] block">Expected Revenue</span>
                  <span className="font-bold text-[#2E7D32]">₹{activeField.expected_revenue_amount.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#546E7A] block">Est. Profit</span>
                  <span className="font-black text-[#1B5E20]">₹{activeField.profit_amount.toLocaleString()}</span>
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
          )}
        </div>
      )}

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

            <div className="p-3.5 rounded-2xl bg-[#E8F5E9]/60 border border-[#2E7D32]/25 space-y-2 text-xs">
              <span className="font-bold text-[#1B5E20] block">Parcel Financial Economics</span>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <span className="text-[10px] text-[#546E7A] block">Total Expenses</span>
                  <span className="font-black text-rose-700 text-sm">₹{modalField.expenses_amount.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#546E7A] block">Projected Revenue</span>
                  <span className="font-black text-[#2E7D32] text-sm">₹{modalField.expected_revenue_amount.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#546E7A] block">Net Profit</span>
                  <span className="font-black text-[#1B5E20] text-sm">₹{modalField.profit_amount.toLocaleString()}</span>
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
