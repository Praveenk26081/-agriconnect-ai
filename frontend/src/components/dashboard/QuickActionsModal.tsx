import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Tractor,
  Sprout,
  Store,
  DollarSign,
  Camera,
  MessageSquare,
  Users,
  CheckCircle2,
  Upload,
} from 'lucide-react';
import { saveFarmerField } from '../../services/digitalTwinService';
import { useAuth } from '../../context/AuthContext';

interface QuickActionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFieldAdded?: () => void;
}

export const QuickActionsModal: React.FC<QuickActionsModalProps> = ({
  isOpen,
  onClose,
  onFieldAdded,
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form states
  const [fieldName, setFieldName] = useState('');
  const [cropName, setCropName] = useState('');
  const [acres, setAcres] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('');
  const [postContent, setPostContent] = useState('');

  if (!isOpen) return null;

  const handleAddCropSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveFarmerField({
      farmer_id: user?.id || '',
      field_name: fieldName,
      crop_name: cropName,
      area_acres: parseFloat(acres) || 1.0,
      crop_stage: 'Vegetative Growth',
      health_status: 'Healthy',
    });
    setSuccessMsg(`✓ Successfully registered ${cropName} in ${fieldName}!`);
    if (onFieldAdded) onFieldAdded();
    setTimeout(() => {
      setSuccessMsg(null);
      setActiveAction(null);
      onClose();
    }, 1500);
  };

  const handleAddExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(`✓ Logged expense of ₹${Number(expenseAmount).toLocaleString()} for ${expenseCategory}!`);
    setTimeout(() => {
      setSuccessMsg(null);
      setActiveAction(null);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-emerald-900/15 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div>
            <h3 className="text-base font-black text-[#263238]">Quick Farm Actions</h3>
            <p className="text-xs text-[#546E7A]">Create farm entries, log operations, or post to marketplace</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-xl text-stone-400 hover:bg-stone-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {successMsg ? (
          <div className="p-6 text-center space-y-2">
            <CheckCircle2 className="w-12 h-12 text-[#2E7D32] mx-auto" />
            <h4 className="text-sm font-black text-[#263238]">{successMsg}</h4>
          </div>
        ) : activeAction === 'add_crop' ? (
          <form onSubmit={handleAddCropSubmit} className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#2E7D32]">Add Crop Parcel to Farm Digital Twin</span>
              <button
                type="button"
                onClick={() => setActiveAction(null)}
                className="text-[11px] text-[#546E7A] hover:underline"
              >
                Back to Menu
              </button>
            </div>

            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Field Parcel Name</label>
              <input
                type="text"
                required
                value={fieldName}
                onChange={(e) => setFieldName(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#546E7A] mb-1">Crop Name</label>
                <input
                  type="text"
                  required
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#546E7A] mb-1">Area (Acres)</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={acres}
                  onChange={(e) => setAcres(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
            >
              Save Crop to Digital Twin
            </button>
          </form>
        ) : activeAction === 'add_expense' ? (
          <form onSubmit={handleAddExpenseSubmit} className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#2E7D32]">Log Farm Expense</span>
              <button
                type="button"
                onClick={() => setActiveAction(null)}
                className="text-[11px] text-[#546E7A] hover:underline"
              >
                Back to Menu
              </button>
            </div>

            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Expense Category</label>
              <input
                type="text"
                required
                value={expenseCategory}
                onChange={(e) => setExpenseCategory(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#546E7A] mb-1">Amount (₹ INR)</label>
              <input
                type="number"
                required
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
                className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 font-bold text-[#263238]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-bold text-xs text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
            >
              Record Financial Expense
            </button>
          </form>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
            {[
              { label: 'Add Crop', icon: Sprout, action: () => setActiveAction('add_crop'), color: 'bg-emerald-50 text-[#2E7D32]' },
              { label: 'Add Expense', icon: DollarSign, action: () => setActiveAction('add_expense'), color: 'bg-amber-50 text-amber-800' },
              { label: 'Upload Crop Photo', icon: Camera, action: () => { onClose(); navigate('/ai'); }, color: 'bg-cyan-50 text-cyan-800' },
              { label: 'Add Product', icon: Store, action: () => { onClose(); navigate('/marketplace'); }, color: 'bg-purple-50 text-purple-800' },
              { label: 'Create Post', icon: MessageSquare, action: () => { onClose(); navigate('/community'); }, color: 'bg-blue-50 text-blue-800' },
              { label: 'Post Job / Hire', icon: Users, action: () => { onClose(); navigate('/labour'); }, color: 'bg-stone-100 text-[#263238]' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="p-3 rounded-2xl border border-stone-200 hover:border-[#2E7D32] bg-[#FFFDF7] hover:bg-stone-50 flex flex-col items-center justify-center text-center transition-all group"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-1.5 ${item.color} group-hover:scale-105 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-[#263238]">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
