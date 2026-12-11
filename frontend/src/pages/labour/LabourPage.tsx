import React, { useState } from 'react';
import {
  Users,
  Briefcase,
  Tractor,
  Star,
  MapPin,
  CheckCircle,
  Plus,
  Wrench,
  ShieldCheck,
  Phone,
  MessageSquare,
  Clock,
  DollarSign,
  Calendar,
  X,
  Send,
  UserCheck,
} from 'lucide-react';
import { GlassCard } from '../../components/ui/GlassCard';
import { LaborJob, EquipmentRental } from '../../types';
import { useAuth } from '../../context/AuthContext';

export interface WorkerCard {
  id: string;
  name: string;
  agriId: string;
  avatarUrl: string;
  skills: string[];
  rate: number;
  expYears: number;
  location: string;
  rating: number;
  completedJobs: number;
  isAvailable: boolean;
  phone: string;
}

export const LabourPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'workers' | 'jobs' | 'equipment' | 'applications'>('workers');

  // Workers Data (Section 27)
  const [workers] = useState<WorkerCard[]>([
    {
      id: 'w1',
      name: 'Suresh Kumar',
      agriId: 'AC-LAB-ERD-000235',
      avatarUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=300&q=80',
      skills: ['Combine Harvester Operator', 'Solar Drip Setup', 'Soil Tilling'],
      rate: 850,
      expYears: 8,
      location: 'Samrala, Ludhiana, Punjab',
      rating: 4.9,
      completedJobs: 42,
      isAvailable: true,
      phone: '+91 98765 43210',
    },
    {
      id: 'w2',
      name: 'Rameshwar Lal & Team (4 Workers)',
      agriId: 'AC-LAB-PB-000412',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      skills: ['Manual Sowing & Weeding', 'Paddy Harvesting', 'Orchard Pruning'],
      rate: 750,
      expYears: 12,
      location: 'Khanna, Ludhiana, Punjab',
      rating: 4.85,
      completedJobs: 88,
      isAvailable: true,
      phone: '+91 98765 11223',
    },
    {
      id: 'w3',
      name: 'Manpreet Singh (Drone Pilot)',
      agriId: 'AC-LAB-PB-000591',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
      skills: ['DJI Agras T40 Pilot', 'Foliar Spraying', 'Precision Mapping'],
      rate: 1200,
      expYears: 4,
      location: 'Doraha, Ludhiana, Punjab',
      rating: 4.95,
      completedJobs: 65,
      isAvailable: true,
      phone: '+91 98765 77889',
    },
  ]);

  // Jobs Data (Section 26)
  const [jobs, setJobs] = useState<LaborJob[]>([
    {
      id: 'j1',
      title: 'Combine Harvester Operators for Wheat Harvest',
      employer_name: 'Rajesh Patel (Green Horizon Farm)',
      work_type: 'Harvesting',
      skills_required: ['Combine Harvester', 'Grain Loading'],
      daily_wage: 850,
      duration_days: 4,
      location_district: 'Ludhiana',
      location_state: 'Punjab',
      workers_needed: 4,
      description: 'Experienced operators required for 15-acre wheat crop harvesting. Lunch & tea provided on field.',
      status: 'open',
    },
    {
      id: 'j2',
      title: 'Drip Lateral Setup & Micro-Irrigation Team',
      employer_name: 'Verma Orchards & Nursery',
      work_type: 'Irrigation',
      skills_required: ['Drip Setup', 'Pipe Trenching'],
      daily_wage: 900,
      duration_days: 2,
      location_district: 'Karnal',
      location_state: 'Haryana',
      workers_needed: 2,
      description: 'Installation of inline drip lines in 8-acre citrus orchard. Tools supplied by owner.',
      status: 'open',
    },
  ]);

  // Equipment Data (Section 28)
  const [equipment] = useState<EquipmentRental[]>([
    {
      id: 'eq1',
      title: 'John Deere 5050D 50HP 4WD Tractor',
      owner_name: 'Suresh Machinery Hire',
      equipment_type: 'Tractor',
      rate_per_day: 2500,
      rate_per_hour: 450,
      location_district: 'Ludhiana',
      location_state: 'Punjab',
      image_url: 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&w=600&q=80',
      available: true,
    },
    {
      id: 'eq2',
      title: 'DJI Agras T40 Agriculture Spraying Drone',
      owner_name: 'AgriDrone Solutions Punjab',
      equipment_type: 'Drone Sprayer',
      rate_per_day: 4000,
      rate_per_hour: 600,
      location_district: 'Ludhiana',
      location_state: 'Punjab',
      image_url: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=600&q=80',
      available: true,
    },
    {
      id: 'eq3',
      title: 'Heavy Duty 7-Feet Rotary Tiller / Rotavator',
      owner_name: 'Kisan Cooperative Samrala',
      equipment_type: 'Rotavator',
      rate_per_day: 1200,
      location_district: 'Ludhiana',
      location_state: 'Punjab',
      image_url: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=600&q=80',
      available: true,
    },
  ]);

  // Applications State
  const [applications, setApplications] = useState<any[]>([
    {
      id: 'app-1',
      jobTitle: 'Combine Harvester Operators for Wheat Harvest',
      employer: 'Rajesh Patel',
      wage: '₹850 / day',
      status: 'Approved • Assigned',
      date: '28-Feb-2026',
    },
  ]);

  // Modals
  const [showPostJobModal, setShowPostJobModal] = useState(false);
  const [selectedWorkerForHire, setSelectedWorkerForHire] = useState<WorkerCard | null>(null);
  const [hireSuccess, setHireSuccess] = useState(false);
  const [selectedEquipmentForBook, setSelectedEquipmentForBook] = useState<EquipmentRental | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Form State for Post Job
  const [newJobTitle, setNewJobTitle] = useState('');
  const [newJobType, setNewJobType] = useState('Harvesting');
  const [newJobWage, setNewJobWage] = useState('850');
  const [newJobWorkers, setNewJobWorkers] = useState('3');
  const [newJobDuration, setNewJobDuration] = useState('3');
  const [newJobDesc, setNewJobDesc] = useState('');

  const handlePostJob = (e: React.FormEvent) => {
    e.preventDefault();
    const newJob: LaborJob = {
      id: 'j-' + Math.random().toString(36).substring(2, 9),
      title: newJobTitle || 'Agricultural Field Operations',
      employer_name: user?.full_name || 'Farmer Rajesh Patel',
      work_type: newJobType,
      skills_required: [newJobType, 'Field Work'],
      daily_wage: parseFloat(newJobWage) || 850,
      duration_days: parseInt(newJobDuration) || 3,
      workers_needed: parseInt(newJobWorkers) || 2,
      location_district: 'Ludhiana',
      location_state: 'Punjab',
      description: newJobDesc || 'Daily farm operations required.',
      status: 'open',
    };
    setJobs([newJob, ...jobs]);
    setShowPostJobModal(false);
    setNewJobTitle('');
    setNewJobDesc('');
  };

  const handleApplyJob = (job: LaborJob) => {
    setApplications([
      {
        id: 'app-' + Date.now(),
        jobTitle: job.title,
        employer: job.employer_name,
        wage: `₹${job.daily_wage} / day`,
        status: 'Under Review',
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      },
      ...applications,
    ]);
    alert(`Application submitted to ${job.employer_name}! You can track it under 'My Applications'.`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-emerald-900/10">
        <div>
          <div className="flex items-center space-x-2">
            <Users className="w-6 h-6 text-[#2E7D32]" />
            <h1 className="text-2xl sm:text-3xl font-black text-[#263238]">
              Labour Marketplace & Equipment Rental
            </h1>
          </div>
          <p className="text-xs text-[#546E7A] mt-1 font-medium">
            Hire verified agricultural labourers, find farm jobs, or rent tractors & drone sprayers by day
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowPostJobModal(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center space-x-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Post Farm Job</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center space-x-2 border-b border-emerald-900/10 pb-3 overflow-x-auto">
        {[
          { key: 'workers', label: `Find Workers (${workers.length})` },
          { key: 'jobs', label: `Farm Jobs Board (${jobs.length})` },
          { key: 'equipment', label: `Equipment Rental (${equipment.length})` },
          { key: 'applications', label: `My Applications (${applications.length})` },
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

      {/* TAB 1: FIND WORKERS (Section 27) */}
      {activeTab === 'workers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workers.map((worker) => (
            <div
              key={worker.id}
              className="bg-white rounded-2xl border border-emerald-900/15 p-5 shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <img
                      src={worker.avatarUrl}
                      alt={worker.name}
                      className="w-12 h-12 rounded-xl object-cover ring-2 ring-[#2E7D32]/30 shadow-xs"
                    />
                    <div>
                      <h3 className="text-sm font-black text-[#263238] flex items-center space-x-1">
                        <span>{worker.name}</span>
                        <ShieldCheck className="w-3.5 h-3.5 text-[#2E7D32]" />
                      </h3>
                      <p className="text-[10px] font-mono text-[#546E7A] font-bold">{worker.agriId}</p>
                    </div>
                  </div>

                  <span className="flex items-center text-xs font-bold text-[#F9A825] bg-[#FFF8E1] px-2 py-0.5 rounded-lg border border-[#F9A825]/30">
                    <Star className="w-3.5 h-3.5 fill-[#F9A825] mr-1" />
                    {worker.rating}
                  </span>
                </div>

                {/* Details */}
                <div className="mt-3 space-y-2 text-xs">
                  <p className="text-[#546E7A] flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-[#2E7D32]" />
                    <span>{worker.location}</span>
                  </p>
                  <p className="text-[#263238] font-semibold">
                    Experience: {worker.expYears} Years • Completed: {worker.completedJobs} Jobs
                  </p>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {worker.skills.map((skill, i) => (
                      <span
                        key={i}
                        className="text-[10px] px-2 py-0.5 rounded-full bg-[#E8F5E9] text-[#1B5E20] font-bold"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Wage & Actions */}
              <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                <div>
                  <span className="text-base font-black text-[#2E7D32]">₹{worker.rate}</span>
                  <span className="text-[11px] text-[#546E7A]"> / day</span>
                </div>

                <div className="flex items-center space-x-1.5">
                  <a
                    href={`tel:${worker.phone}`}
                    className="p-2 rounded-xl text-[#2E7D32] bg-[#E8F5E9] hover:bg-[#E8F5E9]/80"
                    title="Call Worker"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => {
                      setSelectedWorkerForHire(worker);
                      setHireSuccess(false);
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-xs"
                  >
                    Hire Worker
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: FARM JOBS BOARD (Section 26) */}
      {activeTab === 'jobs' && (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-white rounded-2xl border border-emerald-900/15 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center space-x-2">
                  <h3 className="text-base font-black text-[#263238]">{job.title}</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#1B5E20]">
                    {job.workers_needed} Workers Needed
                  </span>
                </div>
                <p className="text-xs text-[#2E7D32] font-semibold">
                  Posted by {job.employer_name} • <span className="text-[#546E7A]">{job.location_district}, {job.location_state}</span>
                </p>
                <p className="text-xs text-[#546E7A] leading-relaxed max-w-2xl">{job.description}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {job.skills_required.map((s, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-stone-100 text-[#263238] font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center border-t md:border-t-0 pt-3 md:pt-0 border-stone-100">
                <span className="text-xl font-black text-[#2E7D32]">₹{job.daily_wage} / day</span>
                <span className="text-[11px] text-[#546E7A]">{job.duration_days} Days Project</span>
                <button
                  onClick={() => handleApplyJob(job)}
                  className="mt-2 px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
                >
                  Apply for Job
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: EQUIPMENT RENTAL (Section 28) */}
      {activeTab === 'equipment' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {equipment.map((eq) => (
            <div
              key={eq.id}
              className="bg-white rounded-2xl border border-emerald-900/15 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div className="relative h-48 w-full bg-stone-100 overflow-hidden">
                <img src={eq.image_url} alt={eq.title} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#2E7D32] text-white shadow">
                  {eq.equipment_type}
                </span>
                <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-white/90 text-[#263238] shadow">
                  Available in {eq.location_district}
                </span>
              </div>

              <div className="p-5 space-y-3">
                <div>
                  <h3 className="text-base font-black text-[#263238]">{eq.title}</h3>
                  <p className="text-xs text-[#546E7A] mt-0.5">Owner: {eq.owner_name} • {eq.location_district}</p>
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                  <div>
                    <span className="text-lg font-black text-[#2E7D32]">₹{eq.rate_per_day.toLocaleString()}</span>
                    <span className="text-xs text-[#546E7A]"> / day</span>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedEquipmentForBook(eq);
                      setBookingSuccess(false);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-xs"
                  >
                    Book Rental
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: MY APPLICATIONS */}
      {activeTab === 'applications' && (
        <div className="space-y-3">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-2xl border border-emerald-900/15 p-5 shadow-sm flex items-center justify-between"
            >
              <div>
                <h4 className="text-sm font-bold text-[#263238]">{app.jobTitle}</h4>
                <p className="text-xs text-[#546E7A] mt-0.5">Employer: {app.employer} • {app.wage} • Applied on {app.date}</p>
              </div>
              <span className="px-3 py-1 rounded-xl text-xs font-bold bg-[#E8F5E9] text-[#1B5E20]">
                {app.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* MODAL: POST JOB */}
      {showPostJobModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/20 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-sm font-black text-[#263238]">Post Agricultural Job</h3>
              <button onClick={() => setShowPostJobModal(false)} className="text-[#546E7A] hover:bg-stone-100 p-1 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePostJob} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#546E7A] font-semibold mb-1">Job Title</label>
                <input
                  type="text"
                  required
                  value={newJobTitle}
                  onChange={(e) => setNewJobTitle(e.target.value)}
                  placeholder="e.g. Sowing Operators Needed"
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Work Type</label>
                  <select
                    value={newJobType}
                    onChange={(e) => setNewJobType(e.target.value)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                  >
                    <option value="Harvesting">Harvesting</option>
                    <option value="Planting & Sowing">Planting & Sowing</option>
                    <option value="Irrigation Setup">Irrigation Setup</option>
                    <option value="Spraying">Spraying</option>
                    <option value="Tractor Operator">Tractor Operator</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Daily Wage (₹)</label>
                  <input
                    type="number"
                    value={newJobWage}
                    onChange={(e) => setNewJobWage(e.target.value)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Workers Needed</label>
                  <input
                    type="number"
                    value={newJobWorkers}
                    onChange={(e) => setNewJobWorkers(e.target.value)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                  />
                </div>
                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    value={newJobDuration}
                    onChange={(e) => setNewJobDuration(e.target.value)}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#546E7A] font-semibold mb-1">Job Description & Facilities</label>
                <textarea
                  rows={3}
                  value={newJobDesc}
                  onChange={(e) => setNewJobDesc(e.target.value)}
                  placeholder="Details about farm location, timing, tea/lunch provision..."
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl p-3 text-xs text-[#263238]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
              >
                Publish Job Listing
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: HIRE WORKER */}
      {selectedWorkerForHire && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/20 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-sm font-black text-[#263238]">Hire Agricultural Worker</h3>
              <button onClick={() => setSelectedWorkerForHire(null)} className="text-[#546E7A] hover:bg-stone-100 p-1 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!hireSuccess ? (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-[#FFFDF7] border border-stone-200 space-y-1">
                  <p className="font-bold text-[#263238]">{selectedWorkerForHire.name}</p>
                  <p className="text-[#546E7A]">Daily Wage: ₹{selectedWorkerForHire.rate} / day</p>
                  <p className="text-[#2E7D32] font-semibold">{selectedWorkerForHire.location}</p>
                </div>

                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Select Work Start Date</label>
                  <input
                    type="date"
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                  />
                </div>

                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Expected Days</label>
                  <input
                    type="number"
                    defaultValue={3}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                  />
                </div>

                <button
                  onClick={() => setHireSuccess(true)}
                  className="w-full py-3 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
                >
                  Send Hiring Request & SMS
                </button>
              </div>
            ) : (
              <div className="text-center py-4 space-y-3">
                <CheckCircle className="w-12 h-12 text-[#2E7D32] mx-auto" />
                <h4 className="text-base font-black text-[#263238]">Hiring Request Sent!</h4>
                <p className="text-xs text-[#546E7A]">
                  SMS notification sent to {selectedWorkerForHire.name} ({selectedWorkerForHire.phone}).
                </p>
                <button
                  onClick={() => setSelectedWorkerForHire(null)}
                  className="w-full py-2 rounded-xl text-xs font-bold text-white bg-[#2E7D32]"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: BOOK EQUIPMENT */}
      {selectedEquipmentForBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/20 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-sm font-black text-[#263238]">Book Machinery Rental</h3>
              <button onClick={() => setSelectedEquipmentForBook(null)} className="text-[#546E7A] hover:bg-stone-100 p-1 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!bookingSuccess ? (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-[#FFFDF7] border border-stone-200 space-y-1">
                  <p className="font-bold text-[#263238]">{selectedEquipmentForBook.title}</p>
                  <p className="text-[#546E7A]">Owner: {selectedEquipmentForBook.owner_name}</p>
                  <p className="font-black text-[#2E7D32]">₹{selectedEquipmentForBook.rate_per_day} / day</p>
                </div>

                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Rental Booking Date</label>
                  <input
                    type="date"
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                  />
                </div>

                <button
                  onClick={() => setBookingSuccess(true)}
                  className="w-full py-3 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
                >
                  Confirm Equipment Reservation
                </button>
              </div>
            ) : (
              <div className="text-center py-4 space-y-3">
                <CheckCircle className="w-12 h-12 text-[#2E7D32] mx-auto" />
                <h4 className="text-base font-black text-[#263238]">Reservation Confirmed!</h4>
                <p className="text-xs text-[#546E7A]">
                  Machinery hold confirmed for {selectedEquipmentForBook.title}.
                </p>
                <button
                  onClick={() => setSelectedEquipmentForBook(null)}
                  className="w-full py-2 rounded-xl text-xs font-bold text-white bg-[#2E7D32]"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
