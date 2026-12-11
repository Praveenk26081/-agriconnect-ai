import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Camera,
  ShieldCheck,
  CreditCard,
  Building,
  Key,
  Smartphone,
  Cpu,
  MapPin,
  HelpCircle,
  FileText,
  Download,
  LogOut,
  Send,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { UserProfile } from '../../../types';

interface ModalBaseProps {
  isOpen: boolean;
  onClose: () => void;
}

// 1. EDIT PROFILE MODAL
interface EditProfileModalProps extends ModalBaseProps {
  user: UserProfile | null;
  onSave: (updated: Partial<UserProfile>) => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose, user, onSave }) => {
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [address, setAddress] = useState(`${user?.village || 'Village GT Road'}, ${user?.taluk || 'Samrala'}`);
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');

  if (!isOpen) return null;

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        setAvatarUrl(reader.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      full_name: fullName,
      phone,
      bio,
      avatar_url: avatarUrl,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/15 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 className="text-sm font-black text-[#263238]">Edit Farmer Profile</h3>
          <button onClick={onClose} className="p-1 rounded-xl text-stone-400 hover:bg-stone-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Avatar Upload */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <img
                src={avatarUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=300&q=80'}
                alt="Profile"
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#2E7D32]/30"
              />
              <label
                htmlFor="modal-avatar-upload"
                className="absolute -bottom-1 -right-1 p-1 rounded-lg bg-[#2E7D32] text-white cursor-pointer hover:bg-[#1B5E20] shadow"
              >
                <Camera className="w-3.5 h-3.5" />
                <input
                  id="modal-avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <p className="font-bold text-[#263238]">Profile Photo</p>
              <p className="text-[11px] text-[#546E7A]">PNG, JPG up to 5MB</p>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#546E7A] mb-1">Full Legal Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238] focus:outline-none focus:border-[#2E7D32]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#546E7A] mb-1">Phone Number (Verified)</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238] focus:outline-none focus:border-[#2E7D32]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#546E7A] mb-1">Farmer Bio</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl p-2.5 font-medium text-[#263238] focus:outline-none focus:border-[#2E7D32]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
          >
            Save Profile Changes
          </button>
        </form>
      </div>
    </div>
  );
};

// 2. FARM INFORMATION & GPS MODAL
interface FarmInfoModalProps extends ModalBaseProps {
  user: UserProfile | null;
  onSave: (data: Partial<UserProfile>) => void;
}

export const FarmInfoModal: React.FC<FarmInfoModalProps> = ({ isOpen, onClose, user, onSave }) => {
  const [farmName, setFarmName] = useState('Ludhiana Organic Farm & Fields');
  const [farmSize, setFarmSize] = useState(user?.farm_size_acres?.toString() || '15.5');
  const [soilType, setSoilType] = useState(user?.soil_type || 'Alluvial Loam');
  const [irrigation, setIrrigation] = useState(user?.irrigation_type || 'Tube Well & Drip System');
  const [crops, setCrops] = useState((user?.primary_crops || ['Sharbati Wheat', 'Basmati Rice', 'Tomato']).join(', '));
  const [gpsCoords, setGpsCoords] = useState('30.9010° N, 75.8573° E (Ludhiana Belt)');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      farm_size_acres: parseFloat(farmSize) || 0,
      soil_type: soilType,
      irrigation_type: irrigation,
      primary_crops: crops.split(',').map((c) => c.trim()),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/15 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 className="text-sm font-black text-[#263238]">Farm Landholding & GPS Setup</h3>
          <button onClick={onClose} className="p-1 rounded-xl text-stone-400 hover:bg-stone-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-[#546E7A] mb-1">Farm / Estate Name</label>
            <input
              type="text"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Total Acres</label>
              <input
                type="number"
                step="0.5"
                value={farmSize}
                onChange={(e) => setFarmSize(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Soil Type</label>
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
            <label className="block font-semibold text-[#546E7A] mb-1">Irrigation Method</label>
            <input
              type="text"
              value={irrigation}
              onChange={(e) => setIrrigation(e.target.value)}
              className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#546E7A] mb-1">Primary Crops (Comma Separated)</label>
            <input
              type="text"
              value={crops}
              onChange={(e) => setCrops(e.target.value)}
              className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#546E7A] mb-1">GPS Field Location</label>
            <input
              type="text"
              value={gpsCoords}
              onChange={(e) => setGpsCoords(e.target.value)}
              className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-mono text-[11px] text-[#263238]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
          >
            Update Farm Registry
          </button>
        </form>
      </div>
    </div>
  );
};

// 3. CHANGE PASSWORD & 2FA MODAL
export const SecurityModal: React.FC<ModalBaseProps> = ({ isOpen, onClose }) => {
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/15 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 className="text-sm font-black text-[#263238]">Account Security & Password</h3>
          <button onClick={onClose} className="p-1 rounded-xl text-stone-400 hover:bg-stone-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!success ? (
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">New Password</label>
              <input
                type="password"
                required
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="At least 8 characters with numbers"
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
              />
            </div>

            <div className="p-3 rounded-xl bg-[#E8F5E9]/60 border border-[#2E7D32]/25 text-[11px] text-[#1B5E20]">
              ✓ Two-Factor Authentication (2FA) via SMS OTP is enabled for +91 9876543210.
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
            >
              Update Security Credentials
            </button>
          </form>
        ) : (
          <div className="text-center py-6 space-y-2">
            <CheckCircle2 className="w-12 h-12 text-[#2E7D32] mx-auto" />
            <h4 className="text-sm font-black text-[#263238]">Password Successfully Updated!</h4>
            <p className="text-xs text-[#546E7A]">Your session has been securely refreshed.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// 4. LINK BANK & UPI MODAL
export const PaymentMethodsModal: React.FC<ModalBaseProps> = ({ isOpen, onClose }) => {
  const [bankName, setBankName] = useState('State Bank of India (Samrala Branch)');
  const [accountNo, setAccountNo] = useState('••••••••4012');
  const [ifsc, setIfsc] = useState('SBIN0001428');
  const [upiId, setUpiId] = useState('rajesh.patel@okaxis');
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/15 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 className="text-sm font-black text-[#263238]">Direct Bank & UPI Payout Setup</h3>
          <button onClick={onClose} className="p-1 rounded-xl text-stone-400 hover:bg-stone-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-[#546E7A] mb-1">Bank Name</label>
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Account Number</label>
              <input
                type="text"
                value={accountNo}
                onChange={(e) => setAccountNo(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">IFSC Code</label>
              <input
                type="text"
                value={ifsc}
                onChange={(e) => setIfsc(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#546E7A] mb-1">Primary UPI ID for Instant Mandi Settlement</label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
            />
          </div>

          <div className="p-2.5 rounded-xl bg-[#E8F5E9] text-[11px] text-[#1B5E20] font-medium flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>Escrow Protected: Funds credited directly to verified Aadhaar-NPCI account.</span>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
          >
            {saved ? '✓ Payout Details Saved!' : 'Save Banking Information'}
          </button>
        </form>
      </div>
    </div>
  );
};

// 5. ADD IOT DEVICE MODAL
interface AddIoTModalProps extends ModalBaseProps {
  onAdd: (device: any) => void;
}

export const AddIoTModal: React.FC<AddIoTModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [deviceName, setDeviceName] = useState('North Acre Soil Moisture Probe #2');
  const [deviceType, setDeviceType] = useState('Soil Moisture');
  const [sensorModel, setSensorModel] = useState('ESP32 LoRaWan Telemetry Node');
  const [field, setField] = useState('Field B - Sharbati Wheat');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: `iot-${Date.now().toString().substring(8)}`,
      device_name: deviceName,
      device_type: deviceType,
      sensor_model: sensorModel,
      location_field: field,
      battery_level: 96,
      status: 'online',
      last_reading: 'Connecting initial telemetry stream...',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/15 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 className="text-sm font-black text-[#263238]">Connect New IoT Sensor Node</h3>
          <button onClick={onClose} className="p-1 rounded-xl text-stone-400 hover:bg-stone-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-[#546E7A] mb-1">Device Name / Tag</label>
            <input
              type="text"
              required
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Sensor Type</label>
              <select
                value={deviceType}
                onChange={(e) => setDeviceType(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
              >
                <option value="Soil Moisture">Soil Moisture</option>
                <option value="Temperature & Humidity">Temperature & Humidity</option>
                <option value="Water Level">Water Level</option>
                <option value="RTK GPS Boundary">RTK GPS Boundary</option>
                <option value="Drone Sprayer Node">Drone Sprayer Node</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Assigned Field</label>
              <select
                value={field}
                onChange={(e) => setField(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
              >
                <option value="Field A - Tomato">Field A - Tomato</option>
                <option value="Field B - Sharbati Wheat">Field B - Sharbati Wheat</option>
                <option value="Field C - Basmati Rice">Field C - Basmati Rice</option>
                <option value="Central Pump House">Central Pump House</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#546E7A] mb-1">Hardware / Microcontroller Model</label>
            <input
              type="text"
              value={sensorModel}
              onChange={(e) => setSensorModel(e.target.value)}
              className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
          >
            Pair & Establish Telemetry Stream
          </button>
        </form>
      </div>
    </div>
  );
};

// 6. INVOICES & TRANSACTIONS MODAL
export const InvoicesModal: React.FC<ModalBaseProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const invoices = [
    { id: 'INV-2026-0841', date: '28-Feb-2026', title: 'Bio-Neem Organic Fertilizer Batch', amount: '₹14,500', status: 'PAID' },
    { id: 'INV-2026-0790', date: '15-Feb-2026', title: 'Tractor Rotavator Seasonal Rental', amount: '₹7,500', status: 'PAID' },
    { id: 'INV-2026-0612', date: '02-Feb-2026', title: 'Drip Lateral Flush Manifold Purchase', amount: '₹18,500', status: 'PAID' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-emerald-900/15 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 className="text-sm font-black text-[#263238]">GST Invoices & Escrow Receipts</h3>
          <button onClick={onClose} className="p-1 rounded-xl text-stone-400 hover:bg-stone-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1 text-xs">
          {invoices.map((inv) => (
            <div key={inv.id} className="p-3 rounded-2xl bg-[#FFFDF7] border border-stone-200 flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-[#263238]">{inv.id}</span>
                  <span className="px-2 py-0.5 rounded bg-[#E8F5E9] text-[#1B5E20] text-[10px] font-bold">{inv.status}</span>
                </div>
                <p className="text-[#546E7A] mt-0.5">{inv.title}</p>
                <p className="text-[10px] text-stone-400">{inv.date}</p>
              </div>

              <div className="text-right space-y-1">
                <span className="font-black text-sm text-[#2E7D32] block">{inv.amount}</span>
                <button
                  onClick={() => alert(`Downloading official PDF for receipt ${inv.id}`)}
                  className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[#263238] font-bold text-[10px] flex items-center space-x-1"
                >
                  <Download className="w-3 h-3" />
                  <span>PDF</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// 7. BUG REPORT & SUPPORT MODAL
export const BugReportModal: React.FC<ModalBaseProps> = ({ isOpen, onClose }) => {
  const [topic, setTopic] = useState('UI / Navigation Issue');
  const [description, setDescription] = useState('');
  const [sent, setSent] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => {
      setSent(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/15 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 className="text-sm font-black text-[#263238]">Report Issue / Bug</h3>
          <button onClick={onClose} className="p-1 rounded-xl text-stone-400 hover:bg-stone-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Issue Category</label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
              >
                <option value="UI / Navigation Issue">UI / Navigation Issue</option>
                <option value="AI Vision Scanner Error">AI Vision Scanner Error</option>
                <option value="Marketplace Checkout Bug">Marketplace Checkout Bug</option>
                <option value="Sensor Sync Issue">Sensor Sync Issue</option>
                <option value="Other Feedback">Other Feedback</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Description & Steps to Reproduce</label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain what happened, expected behavior, device model..."
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl p-2.5 font-medium text-[#263238]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center justify-center space-x-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Diagnostics to Engineering</span>
            </button>
          </form>
        ) : (
          <div className="text-center py-6 space-y-2">
            <CheckCircle2 className="w-12 h-12 text-[#2E7D32] mx-auto" />
            <h4 className="text-sm font-black text-[#263238]">Report Submitted!</h4>
            <p className="text-xs text-[#546E7A]">Ticket #AGR-BUG-9842 logged. Our team will review within 24 hours.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// 8. LOGOUT CONFIRMATION MODAL
interface LogoutModalProps extends ModalBaseProps {
  onConfirmThisDevice: () => void;
  onConfirmAllDevices: () => void;
}

export const LogoutConfirmModal: React.FC<LogoutModalProps> = ({
  isOpen,
  onClose,
  onConfirmThisDevice,
  onConfirmAllDevices,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-rose-200 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 text-center">
        <div className="w-14 h-14 rounded-full bg-rose-50 text-[#C62828] flex items-center justify-center mx-auto">
          <LogOut className="w-7 h-7" />
        </div>

        <div>
          <h3 className="text-base font-black text-[#263238]">Sign Out of AgriConnect</h3>
          <p className="text-xs text-[#546E7A] mt-1">Choose your sign out preference:</p>
        </div>

        <div className="space-y-2 pt-2">
          <button
            onClick={() => {
              onConfirmThisDevice();
              onClose();
            }}
            className="w-full py-2.5 rounded-xl font-bold text-xs text-white bg-[#C62828] hover:bg-rose-800 shadow-sm"
          >
            Log Out of This Device
          </button>

          <button
            onClick={() => {
              onConfirmAllDevices();
              onClose();
            }}
            className="w-full py-2.5 rounded-xl font-bold text-xs text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200"
          >
            Log Out from All Active Devices
          </button>

          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl font-bold text-xs text-stone-600 hover:bg-stone-100"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
