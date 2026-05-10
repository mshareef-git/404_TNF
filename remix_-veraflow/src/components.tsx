/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  Search, 
  TrendingUp, 
  User, 
  Plus, 
  X,
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  MessageCircle,
  Share2,
  ChevronRight,
  Upload,
  Link as LinkIcon,
  FileText,
  Clock,
  Globe,
  Award,
  ArrowRight,
  BrainCircuit
} from 'lucide-react';
import { Verdict, Expert, Claim } from './mockData';
import { useAuth } from './contexts/AuthContext';

// --- Shared Components ---

export const Avatar = ({ 
  src, 
  name, 
  size = 'md', 
  className = "" 
}: { 
  src?: string, 
  name?: string, 
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl',
  className?: string,
  key?: string | number
}) => {
  const themes = [
    'from-emerald-400 to-cyan-500 text-white',
    'from-brand-deep to-brand-green text-brand-green',
    'from-orange-400 to-rose-500 text-white',
    'from-sky-400 to-indigo-500 text-white',
    'from-violet-400 to-fuchsia-500 text-white',
    'from-amber-400 to-orange-600 text-white',
  ];

  const getTheme = (str?: string) => {
    if (!str) return themes[0];
    const index = str.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return themes[index % themes.length];
  };

  const getInitials = (str?: string) => {
    if (!str) return 'VF';
    const parts = str.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return str.slice(0, 2).toUpperCase();
  };

  const sizeClasses = {
    xs: 'w-6 h-6 text-[8px]',
    sm: 'w-8 h-8 text-[10px]',
    md: 'w-10 h-10 text-xs',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-32 h-32 text-3xl'
  };

  const themeClass = getTheme(name || src);
  const initials = getInitials(name);

  // Note: We are deliberately returning a colored badge with initials instead of the image src 
  // to satisfy the user's request for "random colored profile instead of image" for a cleaner look.
  return (
    <div className={`${sizeClasses[size]} bg-gradient-to-br ${themeClass} rounded-2xl flex items-center justify-center font-black tracking-tighter border-2 border-white shadow-lg ring-1 ring-black/5 shrink-0 select-none ${className}`}>
      {initials}
    </div>
  );
};

export const Badge = ({ type, children }: { type: Verdict | React.ReactNode, children: React.ReactNode }) => {
  const getColors = () => {
    switch (type) {
      case 'True': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'False': return 'bg-rose-50 text-rose-600 border-rose-100';
      case 'Misleading': return 'bg-orange-50 text-orange-600 border-orange-100';
      case 'Needs Context': return 'bg-sky-50 text-sky-600 border-sky-100';
      default: return 'bg-slate-50 text-slate-500 border-slate-100';
    }
  };

  return (
    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getColors()}`}>
      {children}
    </span>
  );
};

export const TrustScore = ({ score }: { score: number }) => {
  const getColor = () => {
    if (score >= 80) return 'text-brand-green';
    if (score >= 50) return 'text-orange-500';
    return 'text-red-500';
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-12 h-12 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90">
          <circle
            cx="24"
            cy="24"
            r="20"
            fill="transparent"
            stroke="currentColor"
            strokeWidth="4"
            className="text-slate-100"
          />
          <circle
            cx="24"
            cy="24"
            r="20"
            fill="transparent"
            stroke="currentColor"
            strokeWidth="4"
            strokeDasharray={125.6}
            strokeDashoffset={125.6 * (1 - score / 100)}
            className={getColor()}
            strokeLinecap="round"
          />
        </svg>
        <span className={`absolute text-xs font-bold ${getColor()}`}>{score}</span>
      </div>
      <span className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider font-bold">Trust</span>
    </div>
  );
};

// --- Navbar & Navigation ---

export const Navbar = ({ activeTab, setActiveTab, onAnalyzeClick }: { activeTab: string, setActiveTab: (t: string) => void, onAnalyzeClick: () => void }) => {
  const { user, signIn, signOut } = useAuth();
  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'trending', label: 'Trending' },
    { id: 'experts', label: 'Experts' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-[#072E27]/5 px-8 py-6 hidden md:flex items-center justify-between">
    <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('home')}>
      <div className="w-8 h-8 bg-brand-green rounded-lg flex items-center justify-center">
        <ShieldCheck className="w-5 h-5 text-white" />
      </div>
      <span className="text-xl font-bold tracking-tight text-brand-deep">VeraFlow</span>
    </div>
    <div className="flex items-center gap-8">
      {[
        { id: 'home', label: 'Home' },
        { id: 'trending', label: 'Trending' },
        { id: 'experts', label: 'Ranking' },
      ].map((item) => (
        <button 
          key={item.id} 
          onClick={() => setActiveTab(item.id)}
          className={`text-sm font-black uppercase tracking-widest transition-all cursor-pointer ${
            activeTab === item.id 
              ? 'text-brand-green border-b-2 border-brand-green pb-1' 
              : 'text-[#11593F]/40 hover:text-brand-deep'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
    <div className="flex items-center gap-6">
      <button onClick={onAnalyzeClick} className="flex items-center gap-2 bg-brand-deep text-white px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-brand-deep/10">
        <Plus className="w-4 h-4 text-brand-green" />
        New Verification
      </button>
      
      {!user ? (
        <button onClick={signIn} className="text-sm font-black uppercase tracking-widest text-[#11593F]/60 hover:text-brand-deep transition-all">Login</button>
      ) : (
        <div className="flex items-center gap-4 group relative">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-black text-brand-deep uppercase tracking-widest">{user.displayName}</span>
            <button onClick={signOut} className="text-[8px] font-bold text-red-500 uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">Sign Out</button>
          </div>
          <button onClick={() => setActiveTab('profile')}>
            <Avatar 
              src={user.photoURL || ''} 
              name={user.displayName || ''} 
              size="md"
              className={activeTab === 'profile' ? 'ring-2 ring-brand-green' : ''}
            />
          </button>
        </div>
      )}
    </div>
    </nav>
  );
};

export const BottomNav = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => (
  <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white/90 backdrop-blur-xl border-t border-slate-100 px-6 py-3 pb-8 flex items-center justify-between">
    {[
      { id: 'home', icon: Home, label: 'Home' },
      { id: 'trending', icon: TrendingUp, label: 'Trends' },
      { id: 'verify', icon: Plus, label: 'Verify', special: true },
      { id: 'experts', icon: Award, label: 'Ranking' },
      { id: 'profile', icon: User, label: 'Profile' },
    ].map((item) => (
      <button
        key={item.label}
        onClick={() => setActiveTab(item.id === 'verify' ? 'home' : item.id)}
        className={`flex flex-col items-center gap-1 transition-all ${
          activeTab === item.id ? 'text-brand-green' : 'text-slate-400'
        }`}
      >
        {item.special ? (
          <div className="w-12 h-12 bg-brand-deep rounded-2xl flex items-center justify-center -mt-8 shadow-lg shadow-brand-deep/20 border-4 border-white">
            <Plus className="text-brand-green w-6 h-6" />
          </div>
        ) : (
          <item.icon className="w-6 h-6" />
        )}
        <span className="text-[10px] font-bold uppercase tracking-wide">{item.label}</span>
      </button>
    ))}
  </nav>
);

// --- Section Components ---

export const Hero = ({ onAnalyze }: { onAnalyze: (data: { text?: string, imageBase64?: string, isExpertRequested?: boolean }) => void }) => {
  const [inputMode, setInputMode] = React.useState<'initial' | 'text' | 'link'>('initial');
  const [inputValue, setInputValue] = React.useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    if (inputValue.trim()) {
      onAnalyze({ text: inputValue, isExpertRequested: false });
      setInputValue('');
      setInputMode('initial');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onAnalyze({ imageBase64: reader.result as string, isExpertRequested: false });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="pt-24 md:pt-40 px-6 max-w-4xl mx-auto text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="inline-flex items-center gap-2 bg-[#F9FBFA] border border-[#11593F]/10 px-4 py-1.5 rounded-full mb-6">
          <div className="w-2 h-2 rounded-full bg-brand-green animate-pulse shadow-[0_0_8px_#04BF68]" />
          <span className="text-[10px] font-black text-[#11593F]/60 uppercase tracking-[0.2em]">Medical Intelligence</span>
        </div>
        <h1 className="text-5xl md:text-7xl editorial-title text-brand-deep mb-6">
          Check the pulse <br />
          <span className="text-brand-green">of truth.</span>
        </h1>
        <p className="text-lg md:text-xl text-[#11593F]/70 mb-10 max-w-2xl mx-auto leading-relaxed">
          AI-powered healthcare verification to stop viral misinformation in its tracks.
        </p>
        
        <AnimatePresence mode="wait">
          {inputMode === 'initial' ? (
            <motion.div 
              key="initial"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col md:flex-row items-center justify-center gap-4"
            >
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full md:flex-1 bg-brand-deep text-white px-8 py-5 rounded-full font-bold flex items-center justify-center gap-3 shadow-lg shadow-brand-deep/10 hover:scale-105 transition-transform"
              >
                <Upload className="w-5 h-5 text-brand-green" />
                Drop Screenshot
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                className="hidden" 
              />
              <button 
                onClick={() => setInputMode('link')}
                className="w-full md:flex-1 bg-white text-brand-deep border border-[#11593F]/10 px-8 py-5 rounded-full font-bold flex items-center justify-center gap-3 hover:bg-[#F9FBFA] transition-colors"
              >
                <LinkIcon className="w-5 h-5 text-[#11593F]/40" />
                Paste Link
              </button>
              <button 
                onClick={() => setInputMode('text')}
                className="w-full md:flex-1 bg-white text-brand-deep border border-[#11593F]/10 px-8 py-5 rounded-full font-bold flex items-center justify-center gap-3 hover:bg-[#F9FBFA] transition-colors"
              >
                <FileText className="w-5 h-5 text-[#11593F]/40" />
                Drop Text
              </button>
            </motion.div>
          ) : (
            <motion.div 
              key="input"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="max-w-2xl mx-auto space-y-4"
            >
              <div className="relative group">
                <button 
                  onClick={() => {
                    setInputMode('initial');
                    setInputValue('');
                  }}
                  className="absolute -top-12 right-0 p-2 text-[#11593F]/40 hover:text-brand-deep transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                {inputMode === 'text' ? (
                  <textarea 
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    autoFocus
                    placeholder="Paste a health claim from WhatsApp, Telegram, or social media..." 
                    className="w-full bg-[#F9FBFA] border border-[#11593F]/10 rounded-[32px] px-8 py-8 text-xl font-medium focus:outline-none focus:ring-4 focus:ring-brand-green/10 h-64 resize-none shadow-sm transition-all group-hover:bg-white"
                  />
                ) : (
                  <input 
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    autoFocus
                    placeholder="Paste news link or social media post URL..." 
                    className="w-full bg-[#F9FBFA] border border-[#11593F]/10 rounded-full px-8 py-8 text-xl font-medium focus:outline-none focus:ring-4 focus:ring-brand-green/10 shadow-sm transition-all group-hover:bg-white"
                  />
                )}
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={handleSubmit}
                  disabled={!inputValue.trim()}
                  className={`flex-1 py-6 rounded-[28px] font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-3 transition-all ${
                    inputValue.trim() ? 'bg-brand-green text-white shadow-xl shadow-brand-green/10 active:scale-95' : 'bg-slate-100 text-slate-300'
                  }`}
                >
                  <BrainCircuit className="w-5 h-5" />
                  AI Quick Analysis
                </button>
                <button 
                  onClick={() => {
                    if (inputValue.trim()) {
                      onAnalyze({ text: inputValue, isExpertRequested: true });
                      setInputValue('');
                      setInputMode('initial');
                    }
                  }}
                  disabled={!inputValue.trim()}
                  className={`flex-1 py-6 rounded-[28px] font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-3 transition-all ${
                    inputValue.trim() ? 'bg-brand-deep text-white shadow-xl shadow-brand-deep/10 active:scale-95' : 'bg-slate-100 text-slate-300'
                  }`}
                >
                  <Award className="w-5 h-5 text-brand-green" />
                  Request Expert Review
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export const ClaimCard = ({ claim, onClick }: { claim: Claim, onClick: () => void, key?: string }) => (
  <motion.div
    whileHover={{ y: -6 }}
    onClick={onClick}
    className="bg-white border border-[#11593F]/5 rounded-[40px] p-8 cursor-pointer shadow-sm hover:shadow-2xl hover:shadow-brand-green/5 transition-all duration-500 group"
  >
    <div className="flex justify-between items-center mb-6">
      <div className="flex items-center gap-3">
        <Badge type={claim.verdict}>{claim.verdict}</Badge>
        <span className="text-[10px] font-black text-[#11593F]/30 uppercase tracking-[0.15em]">{claim.timestamp}</span>
      </div>
      <div className="flex items-center gap-1.5 opacity-40 group-hover:opacity-100 transition-opacity">
        <div className={`w-1.5 h-1.5 rounded-full ${claim.severity === 'High' ? 'bg-red-500' : 'bg-orange-400'}`} />
        <span className="text-[9px] font-black text-brand-deep uppercase tracking-tighter">{claim.severity} Priority</span>
      </div>
    </div>
    
    <p className="text-brand-deep text-xl font-bold leading-[1.3] mb-10 group-hover:text-brand-green transition-colors">
      {claim.text}
    </p>
    
    <div className="flex items-center justify-between pt-8 border-t border-[#11593F]/5">
      <div className="flex items-center gap-3">
        <div className="flex -space-x-3">
          {claim.experts.slice(0, 3).map((e, index) => (
            <Avatar 
              key={e.id || index} 
              src={e.avatar} 
              name={e.name} 
              size="sm" 
              className="relative z-[3] group-hover:z-[10] transition-all"
            />
          ))}
        </div>
        <span className="text-[10px] font-black text-brand-deep uppercase tracking-widest">{claim.experts.length}+ Reviews</span>
      </div>
      <div className="flex flex-col items-end">
        <span className="text-[10px] font-black text-[#11593F]/30 uppercase tracking-widest leading-none mb-1">Trust Score</span>
        <span className={`text-2xl font-black ${claim.trustScore > 70 ? 'text-brand-green' : 'text-orange-500'}`}>{claim.trustScore}%</span>
      </div>
    </div>
  </motion.div>
);

export const RegionalAlert = () => (
  <div className="mx-6 mb-8 bg-[#F27D26]/5 border border-[#F27D26]/20 rounded-2xl p-5 flex items-center justify-between overflow-hidden relative">
    <div className="flex items-center gap-4 relative z-10">
      <div className="w-2 h-2 bg-[#F27D26] rounded-full animate-ping" />
      <div>
        <h4 className="text-[10px] font-black uppercase tracking-[0.15em] text-[#F27D26]">Regional Alert: Global</h4>
        <p className="text-sm font-bold text-[#072E27] mt-1">Viral health claims regarding vaccine variants detected.</p>
      </div>
    </div>
    <ChevronRight className="w-5 h-5 text-[#F27D26] relative z-10" />
  </div>
);
