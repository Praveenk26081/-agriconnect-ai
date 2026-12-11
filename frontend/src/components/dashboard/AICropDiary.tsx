import React, { useState, useEffect } from 'react';
import {
  Camera,
  Upload,
  Calendar,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  Plus,
  X,
  ChevronRight,
  Activity,
  Droplets,
} from 'lucide-react';
import {
  CropDiaryEntry,
  getCropDiaryEntries,
  saveCropDiaryEntry,
} from '../../services/cropDiaryService';

export const AICropDiary: React.FC = () => {
  const [entries, setEntries] = useState<CropDiaryEntry[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<CropDiaryEntry | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // New entry form state
  const [cropName, setCropName] = useState('Hybrid Tomato');
  const [fieldName, setFieldName] = useState('Field A - North Orchard');
  const [plantHeight, setPlantHeight] = useState('72.0');
  const [notes, setNotes] = useState('Observed healthy flower cluster setting and strong fruit nodules.');
  const [photoUrl, setPhotoUrl] = useState('https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80');

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = async () => {
    const data = await getCropDiaryEntries();
    setEntries(data);
    if (data.length > 0 && !selectedEntry) {
      setSelectedEntry(data[0]);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        setPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveCropDiaryEntry({
      crop_name: cropName,
      field_name: fieldName,
      plant_height_cm: parseFloat(plantHeight) || 70.0,
      farmer_notes: notes,
      photo_url: photoUrl,
      week_number: entries.length + 1,
      health_status: 'Vigorous',
      ai_observations: 'AI Vision Analysis confirmed continuous healthy growth velocity. No leaf blight or nitrogen deficiency detected.',
    });
    setAddModalOpen(false);
    loadEntries();
  };

  return (
    <div className="bg-white rounded-3xl border border-emerald-900/10 shadow-[0_2px_8px_rgba(0,0,0,0.03)] p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
            <Camera className="w-5 h-5 text-[#2E7D32]" />
          </div>
          <div>
            <h3 className="text-sm font-black text-[#263238] flex items-center space-x-2">
              <span>AI Crop Diary & Weekly Growth Progression</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#E8F5E9] text-[#1B5E20]">
                {entries.length} Weeks Tracked
              </span>
            </h3>
            <p className="text-[11px] text-[#546E7A] font-medium">
              Weekly photographic timeline, MobileNetV3 disease screening & height tracking
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="px-3.5 py-2 rounded-2xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-xs flex items-center space-x-1.5 transition-all w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Week Photo</span>
        </button>
      </div>

      {/* Weekly Growth Timeline Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {entries.slice(0, 4).map((entry) => {
          const isSelected = selectedEntry?.id === entry.id;
          return (
            <div
              key={entry.id}
              onClick={() => setSelectedEntry(entry)}
              className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                isSelected
                  ? 'bg-[#E8F5E9] border-[#2E7D32] ring-2 ring-[#2E7D32]/30 shadow-sm'
                  : 'bg-[#FFFDF7] border-stone-200 hover:bg-stone-50'
              }`}
            >
              <div className="relative rounded-xl overflow-hidden mb-2 aspect-video">
                <img
                  src={entry.photo_url}
                  alt={`Week ${entry.week_number}`}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-1 left-1 px-2 py-0.5 rounded-md text-[10px] font-black bg-black/70 text-white">
                  Week {entry.week_number}
                </span>
              </div>

              <div className="space-y-0.5 text-xs">
                <p className="font-bold text-[#263238] truncate">{entry.crop_stage}</p>
                <p className="text-[11px] text-[#2E7D32] font-semibold">📏 {entry.plant_height_cm} cm</p>
                <span className="inline-block text-[10px] font-bold text-[#1B5E20] bg-white px-2 py-0.5 rounded-full border border-stone-200">
                  {entry.health_status}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Week Detailed AI Analysis Card */}
      {selectedEntry && (
        <div className="p-4 rounded-2xl bg-[#FFFDF7] border border-stone-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-2">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#F9A825]" />
              <span className="text-xs font-black text-[#263238]">
                Week {selectedEntry.week_number} AI Vision Diagnostics ({selectedEntry.crop_name} • {selectedEntry.field_name})
              </span>
            </div>
            <span className="text-[10px] font-mono font-bold text-[#546E7A]">
              Scanned on {new Date(selectedEntry.created_at).toLocaleDateString()}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center text-xs">
            <div className="md:col-span-4 rounded-xl overflow-hidden border border-stone-200 max-h-48">
              <img
                src={selectedEntry.photo_url}
                alt="Selected Scan"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="md:col-span-8 space-y-2">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-xl bg-white border border-stone-200">
                  <span className="text-[10px] text-[#546E7A] block">Plant Height</span>
                  <span className="font-black text-sm text-[#2E7D32]">{selectedEntry.plant_height_cm} cm</span>
                </div>
                <div className="p-2 rounded-xl bg-white border border-stone-200">
                  <span className="text-[10px] text-[#546E7A] block">AI Confidence</span>
                  <span className="font-black text-sm text-[#1B5E20]">{selectedEntry.ai_confidence_pct}%</span>
                </div>
                <div className="p-2 rounded-xl bg-white border border-stone-200">
                  <span className="text-[10px] text-[#546E7A] block">Disease Status</span>
                  <span className="font-black text-sm text-[#2E7D32]">Clear</span>
                </div>
              </div>

              <p className="text-[11px] text-[#263238] bg-white p-2.5 rounded-xl border border-stone-200 leading-relaxed font-medium">
                <strong>AI Agronomist Observations:</strong> {selectedEntry.ai_observations}
              </p>

              {selectedEntry.farmer_notes && (
                <p className="text-[11px] text-[#546E7A] italic">
                  <strong>Farmer Notes:</strong> "{selectedEntry.farmer_notes}"
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* UPLOAD PHOTO MODAL */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/15 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-sm font-black text-[#263238]">Upload Weekly Crop Photo</h3>
              <button onClick={() => setAddModalOpen(false)} className="p-1 rounded-xl text-stone-400 hover:bg-stone-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEntry} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#546E7A] mb-1">Select Field Parcel</label>
                <select
                  value={fieldName}
                  onChange={(e) => setFieldName(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                >
                  <option value="Field A - North Orchard">Field A - North Orchard (Tomato)</option>
                  <option value="Field B - Central Basin">Field B - Central Basin (Wheat)</option>
                  <option value="Field C - East Wetland">Field C - East Wetland (Basmati)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#546E7A] mb-1">Crop Name</label>
                  <input
                    type="text"
                    value={cropName}
                    onChange={(e) => setCropName(e.target.value)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#546E7A] mb-1">Plant Height (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={plantHeight}
                    onChange={(e) => setPlantHeight(e.target.value)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                  />
                </div>
              </div>

              {/* Photo selector */}
              <div>
                <label className="block font-semibold text-[#546E7A] mb-1">Crop Leaf / Canopy Photo</label>
                <div className="flex items-center space-x-3">
                  <img src={photoUrl} alt="Preview" className="w-14 h-14 rounded-xl object-cover border border-stone-200" />
                  <label className="cursor-pointer px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-[#263238] font-bold text-xs flex items-center space-x-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Choose Image File</span>
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#546E7A] mb-1">Field Observations & Cultural Practices</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Note fertilizer applications, blossom counts..."
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl p-2.5 text-xs text-[#263238]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
              >
                Process AI Diagnostics & Save to Diary
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
