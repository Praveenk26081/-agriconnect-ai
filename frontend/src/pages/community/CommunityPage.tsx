import React, { useState } from 'react';
import {
  MessageSquareHeart,
  MessageSquare,
  ThumbsUp,
  MessageCircle,
  Share2,
  Bookmark,
  Award,
  Sparkles,
  Plus,
  ShieldCheck,
  MapPin,
  Send,
  UserCheck,
  X,
  Phone,
  Calendar,
  Camera,
  Star,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';
import { GlassCard } from '../../components/ui/GlassCard';
import { useAuth } from '../../context/AuthContext';
import { CommunityPost } from '../../types';

export interface ExpertProfile {
  id: string;
  name: string;
  title: string;
  specialization: string;
  qualification: string;
  experienceYears: number;
  rating: number;
  consultationFee: string;
  avatarUrl: string;
  location: string;
  verified: boolean;
}

export const CommunityPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'feed' | 'stories' | 'experts' | 'chat'>('feed');
  const [selectedHashtag, setSelectedHashtag] = useState<string>('all');

  // Posts State (Section 34)
  const [posts, setPosts] = useState<CommunityPost[]>([
    {
      id: 'p1',
      author_name: 'Dr. Ramesh Verma',
      author_role: 'Senior Agronomist',
      author_avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&q=80',
      title: 'Yellow Rust Alert & Early Management Protocol in Wheat',
      content:
        'Morning humidity levels in Ludhiana & Karnal have crossed 65%. If you notice light yellow stripe pustules forming along leaf veins, avoid excess nitrogen and spray Propiconazole 25% EC @ 1ml/L or Bio-Neem organic repellent immediately.',
      image_url: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80',
      post_type: 'expert_tip',
      crop_tag: '#OrganicFarming #WheatRust',
      likes_count: 184,
      comments_count: 32,
      is_liked: false,
      created_at: '2 hours ago',
    },
    {
      id: 'p2',
      author_name: 'Rajesh Patel',
      author_role: 'Organic Farmer',
      author_avatar: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=300&q=80',
      title: 'Drip Fertigation Results in Hybrid Tomato Field',
      content:
        'Reduced irrigation power usage by 38% while achieving 140 Quintals expected yield using automated solenoid valves. Staking with local bamboo is keeping the fruit clusters clean off soil moisture.',
      image_url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
      post_type: 'crop_update',
      crop_tag: '#Tomato #DripIrrigation #PunjabFarming',
      likes_count: 312,
      comments_count: 48,
      is_liked: true,
      created_at: '5 hours ago',
    },
    {
      id: 'p3',
      author_name: 'Suresh Kumar',
      author_role: 'Farm Operator',
      author_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      title: 'Custom Harvester Combine Settings for Long Grain Basmati',
      content:
        'Ensure rotor speed is set below 650 RPM for Pusa 1121 to minimize grain breakage during morning harvest. Sharing blade height tips for zero lodging damage.',
      post_type: 'post',
      crop_tag: '#Paddy #FarmTips #Machinery',
      likes_count: 95,
      comments_count: 14,
      is_liked: false,
      created_at: 'Yesterday',
    },
  ]);

  // Expert Network (Section 36)
  const [experts] = useState<ExpertProfile[]>([
    {
      id: 'e1',
      name: 'Dr. Ramesh Verma',
      title: 'Senior Plant Pathologist',
      specialization: 'Cereal Fungal Blights & Bio-Fungicides',
      qualification: 'Ph.D. Agronomy (PAU Ludhiana)',
      experienceYears: 18,
      rating: 4.95,
      consultationFee: 'Free (KVK Advisory)',
      avatarUrl: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&q=80',
      location: 'PAU Extension Centre, Ludhiana',
      verified: true,
    },
    {
      id: 'e2',
      name: 'Dr. Sunita Deshmukh',
      title: 'Soil Organic Chemist',
      specialization: 'NPK Soil Reclamation & Bio-Fertilizers',
      qualification: 'M.Sc. Soil Science & Agricultural Chemistry',
      experienceYears: 14,
      rating: 4.88,
      consultationFee: 'Free Extension Service',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
      location: 'ICAR Regional Centre, Karnal',
      verified: true,
    },
  ]);

  // Success Stories (Section 35)
  const [stories] = useState([
    {
      id: 'st1',
      farmer: 'Harpreet Singh Sandhu',
      location: 'Moga, Punjab',
      crop: 'Direct Seeded Rice (DSR) + Sharbati Wheat',
      farmSize: '22 Acres',
      technique: 'Solar Drip Fertigation & Laser Levelling',
      beforeYield: '18 Quintals / Acre (Conventional Flood)',
      afterYield: '25.5 Quintals / Acre (DSR + Organic Neem Cake)',
      incomeBoost: '+42% Net Annual Revenue',
      story:
        'Switching from traditional puddling to Direct Seeded Rice saved 35% diesel cost and 40% groundwater pumping time. The soil microbial count improved significantly within two cropping seasons.',
      image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
    },
  ]);

  // Chat State (Section 37)
  const [chatMessages, setChatMessages] = useState<{ sender: 'user' | 'expert'; text: string; time: string }[]>([
    {
      sender: 'expert',
      text: 'Namaste Farmer Rajesh! Dr. Ramesh Verma here from PAU Ludhiana Extension. How is your Sharbati Wheat crop performing this week?',
      time: '10:00 AM',
    },
    {
      sender: 'user',
      text: 'Good morning Doctor! The wheat is at flowering stage. We noticed slight leaf tip yellowing after yesterday morning mist.',
      time: '10:05 AM',
    },
    {
      sender: 'expert',
      text: 'Check if there are pustules on the leaf underside. If it is only tip drying due to cold winds, a foliar spray of 0.5% potassium nitrate will help strengthen grain formation.',
      time: '10:07 AM',
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  // Modals
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostHashtag, setNewPostHashtag] = useState('#Tomato');
  const [selectedExpertForBook, setSelectedExpertForBook] = useState<ExpertProfile | null>(null);
  const [consultationBooked, setConsultationBooked] = useState(false);

  const toggleLike = (postId: string) => {
    setPosts(
      posts.map((p) => {
        if (p.id === postId) {
          return {
            ...p,
            is_liked: !p.is_liked,
            likes_count: p.is_liked ? p.likes_count - 1 : p.likes_count + 1,
          };
        }
        return p;
      })
    );
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    const newPost: CommunityPost = {
      id: 'p-' + Date.now(),
      author_name: user?.full_name || 'Rajesh Patel',
      author_role: user?.role === 'farmer' ? 'Organic Farmer' : 'Agricultural Practitioner',
      author_avatar: user?.avatar_url || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=300&q=80',
      title: newPostTitle,
      content: newPostContent,
      crop_tag: newPostHashtag,
      post_type: 'post',
      likes_count: 0,
      comments_count: 0,
      is_liked: false,
      created_at: 'Just now',
    };
    setPosts([newPost, ...posts]);
    setShowNewPostModal(false);
    setNewPostTitle('');
    setNewPostContent('');
  };

  const handleSendChatMessage = () => {
    if (!chatInput.trim()) return;
    const userMsg = {
      sender: 'user' as const,
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages([...chatMessages, userMsg]);
    setChatInput('');

    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'expert' as const,
          text: 'Thank you for sharing the photo and update. We recommend applying the bio-neem spray before 10 AM. Let us know if you need on-field KVK diagnostic testing.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 1500);
  };

  const hashtags = [
    { key: 'all', label: 'All Topics' },
    { key: '#Tomato', label: '#Tomato' },
    { key: '#Paddy', label: '#Paddy' },
    { key: '#OrganicFarming', label: '#OrganicFarming' },
    { key: '#DripIrrigation', label: '#DripIrrigation' },
    { key: '#FarmTips', label: '#FarmTips' },
  ];

  const filteredPosts = posts.filter(
    (p) => selectedHashtag === 'all' || p.crop_tag?.toLowerCase().includes(selectedHashtag.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-emerald-900/10">
        <div>
          <div className="flex items-center space-x-2">
            <MessageSquareHeart className="w-6 h-6 text-[#2E7D32]" />
            <h1 className="text-2xl sm:text-3xl font-black text-[#263238]">
              Farmer Community & Expert Network
            </h1>
          </div>
          <p className="text-xs text-[#546E7A] mt-1 font-medium">
            Agricultural knowledge sharing, farmer success stories & real-time agronomist consultations
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowNewPostModal(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center space-x-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Share Farm Update</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center space-x-2 border-b border-emerald-900/10 pb-3 overflow-x-auto">
        {[
          { key: 'feed', label: '🌾 Community Discussion Feed' },
          { key: 'stories', label: '🏆 Farmer Success Stories' },
          { key: 'experts', label: '🔬 Agri Experts & KVK Network' },
          { key: 'chat', label: '💬 Expert 1-on-1 Consultation Chat' },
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

      {/* TAB 1: FEED (Section 34) */}
      {activeTab === 'feed' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Feed Column (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            {/* Hashtag Filter Bar */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-1">
              {hashtags.map((h) => (
                <button
                  key={h.key}
                  onClick={() => setSelectedHashtag(h.key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                    selectedHashtag === h.key
                      ? 'bg-[#2E7D32] text-white shadow-xs'
                      : 'bg-white text-[#546E7A] border border-emerald-900/15 hover:bg-[#E8F5E9]'
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>

            {/* Posts List */}
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="bg-white rounded-2xl border border-emerald-900/15 p-5 shadow-sm space-y-3"
              >
                {/* Author Info */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img
                      src={post.author_avatar}
                      alt={post.author_name}
                      className="w-11 h-11 rounded-xl object-cover ring-2 ring-[#2E7D32]/30 shadow-xs"
                    />
                    <div>
                      <h3 className="text-sm font-black text-[#263238] flex items-center space-x-1">
                        <span>{post.author_name}</span>
                        <ShieldCheck className="w-3.5 h-3.5 text-[#2E7D32]" />
                      </h3>
                      <p className="text-[11px] text-[#2E7D32] font-semibold">
                        {post.author_role} • <span className="text-[#546E7A] font-normal">{post.created_at}</span>
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#1B5E20]">
                    {post.crop_tag}
                  </span>
                </div>

                <h4 className="text-base font-black text-[#263238]">{post.title}</h4>
                <p className="text-xs text-[#263238] leading-relaxed whitespace-pre-line">{post.content}</p>

                {post.image_url && (
                  <div className="rounded-xl overflow-hidden max-h-72 w-full bg-stone-100 border border-stone-200">
                    <img src={post.image_url} alt={post.title} className="w-full h-full object-cover" />
                  </div>
                )}

                {/* Actions: Likes, Comments, Share */}
                <div className="flex items-center justify-between pt-3 border-t border-stone-100 text-xs font-semibold text-[#546E7A]">
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => toggleLike(post.id)}
                      className={`flex items-center space-x-1.5 transition-colors ${
                        post.is_liked ? 'text-[#2E7D32] font-bold' : 'hover:text-[#2E7D32]'
                      }`}
                    >
                      <ThumbsUp className={`w-4 h-4 ${post.is_liked ? 'fill-[#2E7D32]' : ''}`} />
                      <span>{post.likes_count} Upvotes</span>
                    </button>

                    <button className="flex items-center space-x-1.5 hover:text-[#2E7D32] transition-colors">
                      <MessageCircle className="w-4 h-4" />
                      <span>{post.comments_count} Comments</span>
                    </button>
                  </div>

                  <button className="flex items-center space-x-1 hover:text-[#2E7D32]">
                    <Share2 className="w-4 h-4" />
                    <span>Share</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Right Sidebar: Trending Topics (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <GlassCard className="p-5 space-y-3 bg-[#E8F5E9]/50 border-[#2E7D32]/25">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#1B5E20]">
                Trending Farmland Topics
              </h3>
              <div className="space-y-2 text-xs text-[#263238]">
                <div className="p-2.5 rounded-xl bg-white border border-emerald-900/10">
                  <p className="font-bold text-[#2E7D32]">#WheatRustManagement</p>
                  <p className="text-[11px] text-[#546E7A]">142 farmers discussing prevention in Punjab</p>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-emerald-900/10">
                  <p className="font-bold text-[#2E7D32]">#TomatoMandiPrices</p>
                  <p className="text-[11px] text-[#546E7A]">Prices trending upward (+12%)</p>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-emerald-900/10">
                  <p className="font-bold text-[#2E7D32]">#KUSUMSolarSubsidy</p>
                  <p className="text-[11px] text-[#546E7A]">Applications open till 15-Aug</p>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      )}

      {/* TAB 2: FARMER SUCCESS STORIES (Section 35) */}
      {activeTab === 'stories' && (
        <div className="space-y-6 max-w-4xl">
          {stories.map((story) => (
            <div
              key={story.id}
              className="bg-white rounded-2xl border border-emerald-900/15 overflow-hidden shadow-sm flex flex-col md:flex-row"
            >
              <div className="md:w-1/3 relative bg-stone-100">
                <img src={story.image} alt={story.farmer} className="w-full h-full object-cover min-h-[220px]" />
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#2E7D32] text-white">
                  Verified Case Study
                </span>
              </div>

              <div className="p-6 md:w-2/3 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-black text-[#263238]">{story.farmer}</h3>
                    <p className="text-xs text-[#2E7D32] font-semibold">{story.location} • {story.farmSize}</p>
                  </div>
                  <span className="px-3 py-1 rounded-xl text-xs font-black bg-[#E8F5E9] text-[#1B5E20]">
                    {story.incomeBoost}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1">
                  <p><strong>Crops & Technique:</strong> {story.crop} ({story.technique})</p>
                  <p><strong>Before:</strong> <span className="text-rose-700">{story.beforeYield}</span></p>
                  <p><strong>After:</strong> <span className="text-[#2E7D32] font-bold">{story.afterYield}</span></p>
                </div>

                <p className="text-xs text-[#546E7A] leading-relaxed">{story.story}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: AGRI EXPERTS (Section 36) */}
      {activeTab === 'experts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {experts.map((exp) => (
            <div
              key={exp.id}
              className="bg-white rounded-2xl border border-emerald-900/15 p-5 shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="flex items-start space-x-3.5">
                <img
                  src={exp.avatarUrl}
                  alt={exp.name}
                  className="w-14 h-14 rounded-2xl object-cover ring-2 ring-[#2E7D32]/30 shadow-xs"
                />
                <div className="space-y-0.5">
                  <h3 className="text-base font-black text-[#263238] flex items-center space-x-1">
                    <span>{exp.name}</span>
                    <ShieldCheck className="w-4 h-4 text-[#2E7D32]" />
                  </h3>
                  <p className="text-xs text-[#2E7D32] font-bold">{exp.title}</p>
                  <p className="text-[11px] text-[#546E7A]">{exp.qualification}</p>
                  <p className="text-[11px] text-[#546E7A]">{exp.location}</p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1">
                <p><strong>Specialization:</strong> {exp.specialization}</p>
                <div className="flex items-center justify-between text-[11px] pt-1">
                  <span className="flex items-center font-bold text-[#F9A825]">
                    <Star className="w-3.5 h-3.5 fill-[#F9A825] mr-1" />
                    {exp.rating} ({exp.experienceYears} Yrs Exp)
                  </span>
                  <span className="font-bold text-[#2E7D32]">{exp.consultationFee}</span>
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <button
                  onClick={() => {
                    setSelectedExpertForBook(exp);
                    setConsultationBooked(false);
                  }}
                  className="flex-1 py-2 text-center text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] rounded-xl shadow-xs"
                >
                  Book Consultation
                </button>
                <button
                  onClick={() => setActiveTab('chat')}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#263238] bg-stone-100 hover:bg-stone-200 flex items-center space-x-1"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Chat</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: REAL-TIME CONSULTATION CHAT (Section 37) */}
      {activeTab === 'chat' && (
        <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-emerald-900/15 p-5 shadow-sm space-y-4 flex flex-col justify-between min-h-[500px]">
          {/* Chat Header */}
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center space-x-3">
              <img
                src="https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&q=80"
                alt="Expert"
                className="w-10 h-10 rounded-xl object-cover ring-2 ring-[#2E7D32]/30"
              />
              <div>
                <h3 className="text-sm font-black text-[#263238]">Dr. Ramesh Verma (Plant Pathologist)</h3>
                <span className="text-[10px] text-[#2E7D32] font-bold flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32] animate-pulse"></span>
                  <span>Online • PAU Extension Advisory</span>
                </span>
              </div>
            </div>

            <a
              href="tel:18001801551"
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#2E7D32] bg-[#E8F5E9] hover:bg-[#E8F5E9]/80 flex items-center space-x-1"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call KVK</span>
            </a>
          </div>

          {/* Messages */}
          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
            {chatMessages.map((msg, i) => (
              <div
                key={i}
                className={`flex items-start space-x-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`p-3.5 rounded-2xl max-w-md text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#2E7D32] text-white rounded-br-none'
                      : 'bg-[#FFFDF7] text-[#263238] border border-stone-200 rounded-bl-none'
                  }`}
                >
                  <p>{msg.text}</p>
                  <span
                    className={`block text-[10px] mt-1 text-right ${
                      msg.sender === 'user' ? 'text-emerald-100' : 'text-[#546E7A]'
                    }`}
                  >
                    {msg.time}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Chat Input */}
          <div className="flex items-center space-x-2 pt-2 border-t border-stone-100">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
              placeholder="Type your agricultural question or upload field leaf photo..."
              className="flex-1 bg-[#FFFDF7] border border-stone-200 rounded-xl px-4 py-2.5 text-xs text-[#263238] focus:outline-none focus:border-[#2E7D32]"
            />
            <button
              onClick={handleSendChatMessage}
              className="px-4 py-2.5 bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-sm"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* MODAL: CREATE POST */}
      {showNewPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/20 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-sm font-black text-[#263238]">Share Farm Update</h3>
              <button onClick={() => setShowNewPostModal(false)} className="text-[#546E7A] hover:bg-stone-100 p-1 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#546E7A] font-semibold mb-1">Post Title</label>
                <input
                  type="text"
                  required
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  placeholder="e.g. Sowing progress in Sharbati Wheat"
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                />
              </div>

              <div>
                <label className="block text-[#546E7A] font-semibold mb-1">Select Crop Hashtag</label>
                <select
                  value={newPostHashtag}
                  onChange={(e) => setNewPostHashtag(e.target.value)}
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                >
                  <option value="#Tomato">#Tomato</option>
                  <option value="#Paddy">#Paddy</option>
                  <option value="#WheatRust">#WheatRust</option>
                  <option value="#OrganicFarming">#OrganicFarming</option>
                  <option value="#DripIrrigation">#DripIrrigation</option>
                </select>
              </div>

              <div>
                <label className="block text-[#546E7A] font-semibold mb-1">Field Insights & Techniques</label>
                <textarea
                  rows={4}
                  required
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="Share your practical experience, yields, bio-fertilizer recipes..."
                  className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl p-3 text-xs text-[#263238]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
              >
                Publish to Farmer Community
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: BOOK CONSULTATION */}
      {selectedExpertForBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/20 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-sm font-black text-[#263238]">Book Agronomist Consultation</h3>
              <button onClick={() => setSelectedExpertForBook(null)} className="text-[#546E7A] hover:bg-stone-100 p-1 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!consultationBooked ? (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-[#FFFDF7] border border-stone-200 space-y-1">
                  <p className="font-bold text-[#263238]">{selectedExpertForBook.name}</p>
                  <p className="text-[#546E7A]">{selectedExpertForBook.title}</p>
                  <p className="text-[#2E7D32] font-semibold">{selectedExpertForBook.location}</p>
                </div>

                <div>
                  <label className="block text-[#546E7A] font-semibold mb-1">Select Consultation Date</label>
                  <input
                    type="date"
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs text-[#263238]"
                  />
                </div>

                <button
                  onClick={() => setConsultationBooked(true)}
                  className="w-full py-3 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
                >
                  Confirm Appointment Schedule
                </button>
              </div>
            ) : (
              <div className="text-center py-4 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-[#2E7D32] mx-auto" />
                <h4 className="text-base font-black text-[#263238]">Consultation Confirmed!</h4>
                <p className="text-xs text-[#546E7A]">
                  Appointment booked with {selectedExpertForBook.name}. An SMS reminder has been sent.
                </p>
                <button
                  onClick={() => setSelectedExpertForBook(null)}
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
