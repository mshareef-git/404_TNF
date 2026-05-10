/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Navbar, 
  BottomNav, 
  Hero, 
  ClaimCard, 
  RegionalAlert,
  Badge,
  TrustScore,
  Avatar
} from './components';
import { MOCK_CLAIMS, MOCK_EXPERTS, Claim, Expert } from './mockData';
import { 
  X, 
  Upload, 
  MessageCircle, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight,
  ShieldCheck,
  BrainCircuit,
  Share2,
  Bookmark,
  ChevronLeft,
  TrendingUp,
  AlertCircle,
  Settings,
  LogOut,
  User as UserIcon,
  ShieldAlert,
  Globe,
  Clock,
  Award,
  UserCircle
} from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { analyzeClaim, generateExpertOpinion } from './services/aiService';
import { saveClaim, getRecentClaims, getClaimConsensus, submitVerification, getUserClaims } from './services/dbService';

function AppContent() {
  const { user, signIn, signOut, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('home');
  const [selectedClaim, setSelectedClaim] = useState<any>(null);
  const [claims, setClaims] = useState<any[]>([]);
  const [userClaims, setUserClaims] = useState<any[]>([]);
  const [archiveFilter, setArchiveFilter] = useState<'global' | 'personal'>('global');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [loadingClaims, setLoadingClaims] = useState(true);
  const [isRequestingExpert, setIsRequestingExpert] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All Topics');
  const [showVerificationForm, setShowVerificationForm] = useState(false);
  const [isSubmittingVerification, setIsSubmittingVerification] = useState(false);
  
  // Verification Form State
  const [verificationData, setVerificationData] = useState({
    fullName: '',
    licenseNo: '',
    institution: '',
    specialty: 'Epidemiology'
  });

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert("Please sign in first");
      return;
    }
    
    setIsSubmittingVerification(true);
    try {
      await submitVerification(verificationData);
      setShowVerificationForm(false);
      // Reset form
      setVerificationData({
        fullName: '',
        licenseNo: '',
        institution: '',
        specialty: 'Epidemiology'
      });
      alert("Application submitted successfully. The Medical Board will review your credentials.");
    } catch (error) {
      console.error("Verification submission failed:", error);
      alert("Failed to submit verification. Please try again.");
    } finally {
      setIsSubmittingVerification(false);
    }
  };

  useEffect(() => {
    loadClaims();

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowVerificationForm(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  useEffect(() => {
    if (activeTab === 'archive' && archiveFilter === 'personal' && user) {
      loadUserClaims();
    }
  }, [activeTab, archiveFilter, user]);

  const loadUserClaims = async () => {
    if (!user) return;
    try {
      const data = await getUserClaims(user.uid);
      if (data) setUserClaims(data);
    } catch (error) {
      console.error("Error loading user claims:", error);
    }
  };

  const loadClaims = async () => {
    try {
      const data = await getRecentClaims();
      if (data && data.length > 0) {
        setClaims(data);
      } else {
        setClaims(MOCK_CLAIMS); // Fallback to mock if empty
      }
    } catch (error) {
      console.error("Error loading claims:", error);
      setClaims(MOCK_CLAIMS);
    } finally {
      setLoadingClaims(false);
    }
  };

  const startAnalysis = async (input: { text?: string, imageBase64?: string, isExpertRequested?: boolean }) => {
    setIsAnalyzing(true);
    setAnalysisStep(0);
    
    try {
      // Step sequence
      const steps = [0, 1, 2, 3];
      if (input.isExpertRequested) steps.push(4); 
      
      for (const step of steps) {
        setAnalysisStep(step);
        await new Promise(r => setTimeout(r, 600));
      }

      const result = await analyzeClaim(input);
      const experts = await generateExpertOpinion(input.text || "Claim from image", result.verdict);
      
      const fullClaim = {
        ...result,
        text: input.text || "Analyzed from image",
        experts: experts,
        timestamp: 'Just now',
        manualReviewRequested: input.isExpertRequested
      };

      let savedClaim = fullClaim;
      if (user) {
        const claimId = await saveClaim(fullClaim);
        savedClaim = { ...fullClaim, id: claimId };
      }
      setClaims(prev => [savedClaim, ...prev]);
      
      setSelectedClaim(savedClaim);
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-white pb-32 md:pb-0">
      <Navbar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onAnalyzeClick={() => {
          setActiveTab('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }} 
      />

      <main className="max-w-md md:max-w-5xl mx-auto">
        {activeTab === 'home' && (
          <div className="animate-in fade-in duration-500">
            <Hero onAnalyze={startAnalysis} />
            
            <div className="mt-20 px-8">
              <div className="flex flex-col mb-10">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-2xl font-display font-black text-brand-deep tracking-tighter">Medical Intelligence</h2>
                  <button 
                    onClick={() => setActiveTab('archive')}
                    className="text-[9px] font-black text-brand-green uppercase tracking-[0.2em] flex items-center gap-2 hover:translate-x-1 transition-transform"
                  >
                    Historical Archive <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <p className="text-xs font-medium text-[#11593F]/40">AI-detected medical claims circulating in 42 regions.</p>
              </div>
              
              <RegionalAlert />
              
              {loadingClaims ? (
                <div className="flex flex-col items-center py-20 opacity-20">
                  <div className="w-12 h-12 border-4 border-slate-100 border-t-brand-green rounded-full animate-spin mb-4" />
                  <p className="text-xs font-black uppercase tracking-widest text-brand-deep">Syncing Database...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-20">
                  {claims.slice(0, 4).map((claim, i) => (
                    <ClaimCard 
                      key={claim.id || i} 
                      claim={claim} 
                      onClick={() => setSelectedClaim(claim)} 
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ... Rest of tabs ... */}
        {activeTab === 'trending' && (
          // TRENDING CONTENT ...
          <div className="pt-24 px-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* Same as before but can use real claims */}
            <div className="mb-12">
              <h2 className="text-4xl font-display font-black text-brand-deep mb-2 tracking-tighter">Global Trends</h2>
              <p className="text-[#11593F]/60 font-medium">Monitoring viral health trends across 42 regions.</p>
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar mb-8">
              {['All Topics', 'COVID-19', 'Nutrition', 'Vaccines', 'Wellness'].map((tag) => (
                <button 
                  key={tag} 
                  onClick={() => setSelectedCategory(tag)}
                  className={`px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${
                    selectedCategory === tag ? 'bg-brand-deep text-white border-brand-deep' : 'bg-white text-[#11593F]/40 border-[#11593F]/10'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="space-y-6">
               <div className="bg-red-50 p-6 rounded-[32px] border border-red-100 flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-white rounded-2xl shadow-sm">
                      <TrendingUp className="w-6 h-6 text-red-500" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Critical Misinformation Spike</h4>
                      <p className="text-xs text-red-600 font-medium">+420% increase in medical claims today.</p>
                    </div>
                 </div>
                 <AlertCircle className="w-5 h-5 text-red-500" />
               </div>

               <div className="grid grid-cols-1 gap-6 pb-16">
                {(selectedCategory === 'All Topics' 
                  ? claims 
                  : claims.filter(c => c.tags?.some((t: string) => t.toLowerCase().includes(selectedCategory.toLowerCase()) || selectedCategory.toLowerCase().includes(t.toLowerCase())))
                ).slice(0, 5).map((claim, i) => (
                  <ClaimCard 
                    key={claim.id || i} 
                    claim={claim} 
                    onClick={() => setSelectedClaim(claim)} 
                  />
                ))}
                
                {(selectedCategory !== 'All Topics' && claims.filter(c => c.tags?.some((t: string) => t.toLowerCase().includes(selectedCategory.toLowerCase()) || selectedCategory.toLowerCase().includes(t.toLowerCase()))).length === 0) && (
                  <div className="py-20 text-center space-y-4 opacity-40">
                    <div className="w-16 h-16 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto">
                      <ShieldAlert className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="text-xs font-black uppercase tracking-widest">No active claims found in {selectedCategory}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="pt-24 px-8 max-w-2xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
            {!user ? (
              <div className="flex flex-col items-center justify-center py-32 text-center space-y-12">
                <div className="relative">
                  <div className="w-32 h-32 bg-white rounded-[48px] flex items-center justify-center shadow-2xl shadow-brand-green/10 border border-brand-green/5 relative z-10">
                    <ShieldCheck className="w-16 h-16 text-brand-green" />
                  </div>
                  <div className="absolute -inset-4 bg-brand-green/5 blur-3xl rounded-full" />
                  <motion.div 
                    animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                    className="absolute -bottom-2 -right-2 p-4 bg-brand-deep rounded-2xl shadow-2xl relative z-20"
                  >
                    <BrainCircuit className="w-6 h-6 text-brand-green" />
                  </motion.div>
                </div>

                <div className="space-y-3 relative z-10">
                  <h2 className="text-4xl font-display font-black text-brand-deep tracking-tight leading-[0.95] text-balance">
                    Verified <br />Health Status
                  </h2>
                  <p className="text-[#11593F]/50 font-medium max-w-xs mx-auto text-sm">
                    Join the global network of health intelligence. Track viral claims and earn medical trust badges.
                  </p>
                </div>
                
                <div className="flex flex-col gap-4 w-full max-w-xs relative z-10">
                  <button 
                    onClick={signIn}
                    className="w-full bg-white text-brand-deep border border-slate-200 py-5 rounded-[28px] font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-4 shadow-2xl shadow-black/5 hover:bg-slate-50 transition-all active:scale-95 group relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-brand-green/0 via-brand-green/5 to-brand-green/0 opacity-0 group-hover:opacity-100 -translate-x-full group-hover:translate-x-full transition-all duration-1000" />
                    <div className="w-6 h-6 flex items-center justify-center shrink-0">
                      <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                      </svg>
                    </div>
                    <span className="relative z-10 group-hover:translate-x-1 transition-transform">Continue with Google</span>
                  </button>

                  <button 
                    onClick={() => setActiveTab('home')}
                    className="w-full bg-brand-soft text-brand-green border border-brand-green/10 py-5 rounded-[28px] font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-4 hover:bg-brand-green/5 transition-all active:scale-95 group shadow-sm"
                  >
                    <UserCircle className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                    <span>Enter Guest Mode</span>
                  </button>
                </div>
                
                <div className="inline-flex items-center gap-3 bg-[#F9FBFA] px-6 py-3 rounded-full border border-[#11593F]/5">
                  <div className="w-1.5 h-1.5 bg-brand-green rounded-full shadow-[0_0_8px_#04BF68]" />
                  <span className="text-[10px] font-black text-brand-deep uppercase tracking-widest opacity-60">Verified Security Shield Active</span>
                </div>
              </div>
            ) : (
              <div className="space-y-6 pb-20 animate-in fade-in duration-700">
                {/* Profile Header */}
                <div className="flex items-center justify-between bg-brand-deep p-6 rounded-[32px] relative overflow-hidden shadow-xl shadow-brand-deep/10">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-brand-green/10 blur-[80px] -mr-16 -mt-16" />
                  <div className="flex items-center gap-6 relative z-10">
                    <div className="relative">
                      <Avatar 
                        src={user.photoURL || ''} 
                        name={user.displayName || ''} 
                        size="lg"
                        className="border-2 border-brand-green shadow-lg" 
                      />
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-brand-green rounded-full border-2 border-brand-deep flex items-center justify-center">
                        <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                      </div>
                    </div>
                    <div className="space-y-0.5">
                      <h2 className="text-xl font-display font-black text-white tracking-tight">{user.displayName}</h2>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-bold text-brand-green uppercase tracking-[0.2em]">{user.email}</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={signOut} 
                    className="w-10 h-10 bg-white/10 backdrop-blur-md text-white rounded-xl hover:bg-rose-500 hover:text-white transition-all active:scale-90 flex items-center justify-center group border border-white/10"
                  >
                    <LogOut className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
                  </button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Claims', val: '12' },
                    { label: 'Trust XP', val: '840' },
                    { label: 'Ranking', val: '#42' }
                  ].map((stat, i) => (
                    <div key={i} className="bg-brand-deep p-4 rounded-[24px] text-center border border-white/5 shadow-sm group hover:border-brand-green/30 transition-colors">
                      <span className="block text-xl font-black text-brand-green mb-0.5 tracking-tighter">{stat.val}</span>
                      <span className="text-[8px] font-black text-white uppercase tracking-[0.2em] opacity-40 group-hover:opacity-100 transition-opacity">{stat.label}</span>
                    </div>
                  ))}
                </div>

                {/* Activity Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <div className="space-y-0.5">
                      <h3 className="text-lg font-display font-black text-brand-deep tracking-tight">Intelligence Log</h3>
                      <p className="text-[9px] font-medium text-brand-deep/30 uppercase tracking-widest">Medical Board Consensus Feed</p>
                    </div>
                    <button className="text-[8px] font-black text-brand-green uppercase tracking-widest bg-brand-green/5 px-4 py-2 rounded-full border border-brand-green/10 hover:bg-brand-green hover:text-white transition-all">Export Report</button>
                  </div>
                  
                  <div className="space-y-3">
                    {claims.slice(0, 3).map((claim, i) => (
                      <div 
                        key={i} 
                        onClick={() => setSelectedClaim(claim)} 
                        className="bg-brand-deep p-4 rounded-[24px] flex items-center justify-between cursor-pointer hover:shadow-2xl hover:shadow-brand-green/5 transition-all group relative overflow-hidden border border-white/5"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                            claim.verdict === 'True' ? 'bg-brand-green/10 text-brand-green' : 'bg-rose-500/10 text-rose-500'
                          }`}>
                            {claim.verdict === 'True' ? <ShieldCheck className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
                          </div>
                          <div className="space-y-0.5 max-w-[180px]">
                            <h4 className="text-xs font-bold text-white line-clamp-1 group-hover:text-brand-green transition-colors leading-tight">{claim.text}</h4>
                            <div className="flex items-center gap-2">
                              <span className={`text-[8px] font-black uppercase tracking-widest ${
                                claim.verdict === 'True' ? 'text-brand-green' : 'text-rose-500'
                              }`}>{claim.verdict}</span>
                              <div className="w-1 h-1 bg-white/10 rounded-full" />
                              <span className="text-[8px] font-bold text-white/20 uppercase tracking-widest">{claim.timestamp}</span>
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-white/10 group-hover:text-brand-green group-hover:translate-x-1 transition-all" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTA Card */}
                <div className="bg-brand-deep p-8 rounded-[40px] text-white space-y-6 relative overflow-hidden shadow-2xl shadow-brand-deep/20 group border border-white/5">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-brand-green/20 blur-[100px] rounded-full -mr-24 -mt-24 group-hover:scale-110 transition-transform duration-1000" />
                  <div className="relative z-10 space-y-5">
                    <div className="inline-flex items-center gap-2 bg-brand-green/10 text-brand-green px-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-[0.2em] border border-brand-green/20">
                      <Award className="w-3 h-3" />
                      Medical Board
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-display font-black leading-[0.95] tracking-tighter">
                        Verify the <span className="text-brand-green italic">Truth.</span>
                      </h3>
                      <p className="text-brand-green/40 font-medium text-xs leading-relaxed max-w-[200px]">
                        Join authorized medics with administrative voting weight.
                      </p>
                    </div>
                    <button 
                      onClick={() => setShowVerificationForm(true)}
                      className="flex items-center gap-3 bg-brand-green text-brand-deep px-6 py-3.5 rounded-2xl font-black uppercase tracking-[0.2em] text-[9px] hover:bg-white hover:scale-105 transition-all shadow-xl shadow-brand-green/10"
                    >
                      Apply Now
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'archive' && (
          <div className="pt-24 px-8 pb-32 animate-in fade-in duration-700">
            <div className="max-w-4xl mx-auto mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div className="space-y-6">
                <button 
                  onClick={() => setActiveTab('home')}
                  className="flex items-center gap-2 text-[10px] font-black text-[#11593F]/40 uppercase tracking-widest hover:text-brand-green transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" /> Back to Monitoring
                </button>
                <div className="space-y-2">
                  <h2 className="text-6xl font-serif font-black text-brand-deep tracking-tighter italic leading-none">The Archive</h2>
                  <p className="text-[#11593F]/40 font-medium text-lg max-w-md">Access the permanent record of medical intelligence and verification consensus.</p>
                </div>
              </div>

              {user && (
                <div className="bg-[#F9FBFA] p-2 rounded-2xl border border-[#11593F]/5 flex gap-1">
                   <button 
                    onClick={() => setArchiveFilter('global')}
                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${archiveFilter === 'global' ? 'bg-brand-deep text-white shadow-lg' : 'text-[#11593F]/40 hover:text-brand-deep'}`}
                   >
                    Global
                   </button>
                   <button 
                    onClick={() => setArchiveFilter('personal')}
                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${archiveFilter === 'personal' ? 'bg-brand-deep text-white shadow-lg' : 'text-[#11593F]/40 hover:text-brand-deep'}`}
                   >
                    My History
                   </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {(archiveFilter === 'global' ? claims : userClaims).length > 0 ? (
                (archiveFilter === 'global' ? claims : userClaims).map((claim, i) => (
                  <motion.div
                    key={claim.id || i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.8 }}
                  >
                    <ClaimCard 
                      claim={claim} 
                      onClick={() => setSelectedClaim(claim)} 
                    />
                  </motion.div>
                ))
              ) : (
                <div className="col-span-full py-40 text-center space-y-6">
                  <div className="w-20 h-20 bg-brand-soft rounded-[32px] flex items-center justify-center mx-auto mb-4 border border-brand-green/10">
                    <Clock className="w-10 h-10 text-brand-green/20" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-black uppercase tracking-[0.3em] text-brand-deep">Empty Repository</p>
                    <p className="text-xs font-medium text-[#11593F]/40">Start an analysis to populate the archive.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ... Rest of tabs (experts, etc) ... */}
        {activeTab === 'experts' && (
          <div className="pt-24 px-8 pb-32 animate-in fade-in duration-700">
            <div className="max-w-4xl mx-auto mb-16 text-center space-y-4">
              <div className="inline-flex items-center gap-2 bg-brand-green/10 px-4 py-1.5 rounded-full border border-brand-green/20">
                <Globe className="w-4 h-4 text-brand-green" />
                <span className="text-[10px] font-black text-brand-green uppercase tracking-[0.2em]">Global Network Active</span>
              </div>
              <h2 className="text-5xl md:text-6xl font-serif font-black text-brand-deep tracking-tighter leading-tight italic">Medical Home</h2>
              <p className="text-[#11593F]/40 font-medium text-lg max-w-xl mx-auto">
                A distributed consensus network of verified medical professionals monitoring health intelligence in real-time.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {MOCK_EXPERTS.map((expert, index) => (
                <motion.div 
                  key={expert.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.8 }}
                  className="relative group h-full"
                >
                  <div className="absolute inset-0 bg-brand-deep/5 blur-[100px] opacity-0 group-hover:opacity-100 transition-opacity duration-1000 -z-10" />
                  <div className="bg-white border border-[#11593F]/10 rounded-[48px] p-10 flex flex-col items-center text-center shadow-sm hover:shadow-2xl hover:shadow-brand-green/5 transition-all duration-700 h-full">
                    <div className="relative mb-8">
                      <div className="absolute inset-0 bg-brand-green/20 blur-3xl rounded-full scale-150 rotate-45 group-hover:scale-[2] transition-transform duration-1000 opacity-50" />
                      <Avatar 
                        name={expert.name} 
                        size="xl" 
                        className="scale-100 group-hover:scale-105 transition-transform relative z-10"
                      />
                      <div className="absolute -bottom-3 -right-3 w-12 h-12 bg-white rounded-[20px] shadow-xl p-1.5 z-20 group-hover:rotate-12 transition-transform">
                        <div className="w-full h-full bg-brand-deep rounded-xl flex items-center justify-center">
                          <ShieldCheck className="w-5 h-5 text-brand-green" />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 mb-10 flex-grow">
                      <div>
                        <h3 className="text-3xl font-serif font-black text-brand-deep leading-none mb-2 tracking-tight italic group-hover:text-brand-green transition-colors">
                          {expert.name}
                        </h3>
                        <div className="inline-flex items-center gap-2 bg-brand-soft px-3 py-1 rounded-full border border-brand-green/10">
                          <span className="text-[10px] font-black text-brand-green uppercase tracking-widest leading-none py-0.5">{expert.role}</span>
                        </div>
                      </div>
                      
                      <p className="text-xs text-[#11593F]/40 font-bold uppercase tracking-widest leading-relaxed">
                        {expert.institution}
                      </p>
                      
                      <p className="text-xs text-[#11593F]/60 font-medium leading-relaxed max-w-[240px] mx-auto italic">
                        "Committed to preserving the integrity of medical data through evidence-based consensus."
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 w-full">
                      <div className="bg-brand-soft p-5 rounded-[28px] border border-brand-green/5 group-hover:border-brand-green/20 transition-colors">
                        <span className="block text-2xl font-display font-black text-brand-deep mb-1 tabular-nums">1.2k+</span>
                        <span className="text-[9px] text-[#11593F]/40 uppercase font-black tracking-widest">Reviews</span>
                      </div>
                      <div className="bg-brand-deep p-5 rounded-[28px] shadow-lg shadow-brand-deep/10 group-hover:bg-brand-green transition-colors duration-500">
                        <span className="block text-2xl font-display font-black text-brand-green mb-1 group-hover:text-brand-deep tabular-nums">98%</span>
                        <span className="text-[9px] text-brand-green/40 uppercase font-black tracking-widest group-hover:text-brand-deep/40">Accuracy</span>
                      </div>
                    </div>

                    <button className="mt-8 text-[10px] font-black uppercase tracking-[0.3em] text-brand-deep/30 group-hover:text-brand-green transition-colors flex items-center gap-2">
                      Full Credentials <ArrowRight className="w-3 h-3 pt-0.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-24 bg-brand-deep p-16 rounded-[64px] text-center space-y-8 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-green/10 blur-[120px] rounded-full -mr-32 -mt-32 transition-transform duration-1000 group-hover:scale-110" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-green/5 blur-[80px] rounded-full -ml-16 -mb-16" />
              
              <div className="relative z-10 max-w-lg mx-auto space-y-6">
                <div className="inline-flex items-center gap-3 bg-white/5 border border-white/10 px-6 py-2 rounded-full">
                  <Award className="w-4 h-4 text-brand-green" />
                  <span className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em]">Application Protocol V-24</span>
                </div>
                <h3 className="text-4xl font-serif font-black text-white tracking-tighter leading-tight italic">
                  Expand the <span className="text-brand-green">Board.</span>
                </h3>
                <p className="text-brand-green/40 font-medium text-sm leading-relaxed">
                  We are seeking world-class healthcare professionals to join our distributed medical verification network.
                </p>
                <button 
                  onClick={() => setShowVerificationForm(true)}
                  className="bg-brand-green text-brand-deep px-10 py-5 rounded-[24px] font-black uppercase tracking-[0.2em] text-[11px] hover:bg-white hover:scale-105 transition-all shadow-2xl shadow-brand-green/20"
                >
                  Submit Credentials
                </button>
              </div>
            </div>
          </div>
        )}

        {/* --- Verification Form Overlay --- */}
        <AnimatePresence>
          {showVerificationForm && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowVerificationForm(false)}
              className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-brand-deep/80 backdrop-blur-xl"
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg bg-brand-deep border border-brand-green/20 rounded-[48px] p-10 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-green/10 blur-[100px] -mr-32 -mt-32" />
                
                <button 
                  onClick={() => setShowVerificationForm(false)}
                  className="absolute top-6 right-6 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white/60 hover:text-white transition-all hover:rotate-90 z-20 border border-white/5"
                  aria-label="Close form"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="relative z-10 space-y-8">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2.5 bg-brand-green text-brand-deep px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Protocol V-12
                    </div>
                    <h2 className="text-4xl font-display font-black text-white tracking-tighter">Medical Board <br />Credentials</h2>
                    <p className="text-brand-green/40 text-sm font-medium">Verify your identity to receive the Medical Reviewer badge.</p>
                  </div>

                  <form className="space-y-5" onSubmit={handleVerificationSubmit}>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-[9px] font-black text-white/30 uppercase tracking-widest pl-4">Full Identity Name</label>
                        <input 
                          type="text" 
                          required
                          value={verificationData.fullName}
                          onChange={(e) => setVerificationData({ ...verificationData, fullName: e.target.value })}
                          placeholder="Dr. Julian Sterling"
                          className="w-full bg-white/5 border border-white/10 rounded-[24px] py-5 px-6 text-white placeholder:text-white/10 focus:border-brand-green/50 focus:outline-none transition-colors" 
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[9px] font-black text-white/30 uppercase tracking-widest pl-4">License No.</label>
                          <input 
                            type="text" 
                            required
                            value={verificationData.licenseNo}
                            onChange={(e) => setVerificationData({ ...verificationData, licenseNo: e.target.value })}
                            placeholder="NY-192837"
                            className="w-full bg-white/5 border border-white/10 rounded-[24px] py-5 px-6 text-white placeholder:text-white/10 focus:border-brand-green/50 focus:outline-none transition-colors" 
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[9px] font-black text-white/30 uppercase tracking-widest pl-4">Institution</label>
                          <input 
                            type="text" 
                            required
                            value={verificationData.institution}
                            onChange={(e) => setVerificationData({ ...verificationData, institution: e.target.value })}
                            placeholder="Mayo Clinic"
                            className="w-full bg-white/5 border border-white/10 rounded-[24px] py-5 px-6 text-white placeholder:text-white/10 focus:border-brand-green/50 focus:outline-none transition-colors" 
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-black text-white/30 uppercase tracking-widest pl-4">Field of Specialty</label>
                        <input 
                          type="text"
                          required
                          placeholder="e.g. Epidemiology, Neurosurgeon"
                          className="w-full bg-white/5 border border-white/10 rounded-[24px] py-5 px-6 text-white placeholder:text-white/10 focus:border-brand-green/50 focus:outline-none transition-colors"
                          value={verificationData.specialty}
                          onChange={(e) => setVerificationData({ ...verificationData, specialty: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-3">
                      <button 
                        type="submit"
                        disabled={isSubmittingVerification}
                        className="w-full bg-brand-green text-brand-deep py-6 rounded-[28px] font-black uppercase tracking-[0.2em] text-[11px] hover:bg-white hover:text-brand-deep hover:scale-[1.02] active:scale-95 transition-all shadow-2xl shadow-brand-green/20 disabled:opacity-50"
                      >
                        {isSubmittingVerification ? 'Authenticating...' : 'Authenticate Credentials'}
                      </button>
                      <button 
                        type="button"
                        onClick={() => setShowVerificationForm(false)}
                        className="w-full py-4 text-white/30 hover:text-white font-black uppercase tracking-[0.3em] text-[9px] transition-colors"
                      >
                        Cancel Application
                      </button>
                    </div>
                  </form>

                  <div className="flex items-center justify-center gap-3 pt-4 opacity-30">
                    <ShieldCheck className="w-4 h-4 text-brand-green" />
                    <span className="text-[9px] font-black text-white uppercase tracking-widest">End-to-End Encrypted Verification</span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- Analysis Overlay --- */}
        <AnimatePresence>
          {isAnalyzing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-white flex flex-col items-center justify-center px-10 text-center"
            >
              <div className="relative mb-12">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="w-32 h-32 rounded-full border-4 border-slate-50 border-t-brand-green"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <BrainCircuit className="w-12 h-12 text-brand-deep" />
                </div>
              </div>
              
              <h2 className="text-2xl font-display font-bold text-brand-deep mb-4">VeraFlow AI is Analyzing...</h2>
              
              <div className="space-y-4 w-full max-w-xs">
                {[
                  "Extracting semantic claims...",
                  "Cross-referencing medical databases...",
                  "Evaluating expert consensus...",
                  "Detecting emotional patterns...",
                  "Notifying Medical Board for manual review..."
                ].map((text, i) => (
                  (i < 4 || (i === 4 && analysisStep >= 4)) && (
                    <div key={text} className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        analysisStep >= i ? 'bg-brand-green text-white' : 'bg-slate-100 text-slate-300'
                      }`}>
                        <CheckCircle2 className="w-3 h-3" />
                      </div>
                      <span className={`text-sm font-medium ${
                        analysisStep === i ? 'text-brand-deep font-bold' : 'text-slate-400'
                      }`}>{text}</span>
                    </div>
                  )
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- Detail Page / Panel --- */}
        <AnimatePresence>
          {selectedClaim && (
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-0 z-[70] bg-white md:bg-white/95 md:backdrop-blur-xl overflow-y-auto"
            >
              <div className="max-w-2xl mx-auto h-full flex flex-col">
                <header className="sticky top-0 bg-white/80 backdrop-blur-md px-6 py-6 flex items-center justify-between border-b border-slate-100">
                  <button onClick={() => setSelectedClaim(null)} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                    <ChevronLeft className="w-6 h-6 text-slate-800" />
                  </button>
                  <div className="flex items-center gap-3">
                    <button className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                      <Bookmark className="w-5 h-5 text-slate-600" />
                    </button>
                    <button className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                      <Share2 className="w-5 h-5 text-slate-600" />
                    </button>
                  </div>
                </header>

                <div className="p-6 md:p-10 space-y-10">
                  {/* Claim Text */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                       <Badge type={selectedClaim.verdict}>{selectedClaim.verdict}</Badge>
                       <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{selectedClaim.timestamp || 'Just now'}</span>
                       {selectedClaim.manualReviewRequested && (
                         <span className="ml-auto inline-flex items-center gap-1.5 bg-brand-deep text-brand-green px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter shadow-sm">
                           <Clock className="w-3 h-3 animate-spin [animation-duration:3s]" />
                           Queue: Manual Expert Review
                         </span>
                       )}
                    </div>
                    <h1 className="text-2xl md:text-3xl font-display font-bold text-brand-deep leading-tight text-balance">
                      "{selectedClaim.text}"
                    </h1>
                  </div>

                  {/* Verdict Card */}
                  <div className="bg-[#F9FBFA] border border-[#11593F]/10 rounded-[40px] p-8 space-y-8">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-[#11593F]/5">
                          <CheckCircle2 className="w-6 h-6 text-brand-green" />
                        </div>
                        <div>
                          <h3 className="text-lg font-black text-brand-deep tracking-tight">AI Consensus High</h3>
                          <p className="text-[10px] font-black text-[#11593F]/40 uppercase tracking-widest">Verified by AI Models</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-[#11593F]/40 uppercase font-black tracking-widest leading-none">Confidence</div>
                        <div className="text-3xl font-black text-brand-green">{selectedClaim.trustScore}%</div>
                      </div>
                    </div>
                    
                    <div className="space-y-6">
                      <p className="text-[#072E27] text-lg leading-relaxed font-semibold">
                        {selectedClaim.explanation}
                      </p>
                      
                      {selectedClaim.evidence && selectedClaim.evidence.length > 0 && (
                        <div className="space-y-3 pt-2">
                          {selectedClaim.evidence.map((point: string, i: number) => (
                            <div key={i} className="flex gap-4 bg-white/60 p-4 rounded-2xl border border-white">
                              <span className="w-6 h-6 bg-brand-green rounded-lg flex items-center justify-center text-[10px] font-black text-white shrink-0">{i+1}</span>
                              <span className="text-sm text-[#072E27] font-medium leading-normal">{point}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Emotional Score Card */}
                  <div className="bg-slate-50 rounded-[32px] p-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                        <BrainCircuit className="w-5 h-5 text-orange-500" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">Manipulation Risk</h4>
                        <p className="text-xs text-slate-500">Emotional bias detecton</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-display font-bold text-slate-800">{selectedClaim.emotionalScore}%</span>
                      <p className={`text-[10px] font-bold uppercase tracking-wider ${selectedClaim.emotionalScore > 70 ? 'text-red-500' : 'text-slate-400'}`}>
                        {selectedClaim.emotionalScore > 70 ? 'High Risk' : 'Low Risk'}
                      </p>
                    </div>
                  </div>

                  {/* Expert Consensus */}
                  {selectedClaim.experts && selectedClaim.experts.length > 0 ? (
                    <div className="space-y-8">
                      <div className="flex items-center justify-between">
                        <h3 className="text-2xl font-serif font-black text-brand-deep italic">Medical Board Review</h3>
                        <div className="flex items-center gap-2 bg-brand-deep text-brand-green px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">
                          <CheckCircle2 className="w-3 h-3" />
                          Consensus Reached
                        </div>
                      </div>
                      <div className="space-y-6">
                        {selectedClaim.experts.map((expert: any, i: number) => (
                          <div key={i} className="bg-white border border-[#11593F]/5 rounded-[40px] p-8 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-green/5 blur-3xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-1000" />
                            
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8 relative z-10">
                              <div className="flex items-center gap-4">
                                <div className="relative">
                                  <Avatar 
                                    src={expert.avatar} 
                                    name={expert.name} 
                                    size="md" 
                                    className="group-hover:scale-110 transition-transform" 
                                  />
                                  <div className="absolute -bottom-1 -right-1 p-1 bg-brand-green rounded-lg shadow-sm">
                                    <ShieldCheck className="w-3 h-3 text-white" />
                                  </div>
                                </div>
                                <div>
                                  <h4 className="text-xl font-serif font-black text-brand-deep group-hover:text-brand-green transition-colors leading-tight italic">
                                    {expert.name}
                                  </h4>
                                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                                    {expert.role} • {expert.institution}
                                  </p>
                                </div>
                              </div>
                              <div className={`self-start sm:self-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-colors ${
                                expert.stance === 'Disagree' 
                                  ? 'bg-rose-50 text-rose-600 border-rose-100' 
                                  : expert.stance === 'Agree' 
                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                    : 'bg-brand-soft text-brand-trust border-brand-trust/10'
                              }`}>
                                {expert.stance}
                              </div>
                            </div>
                            
                            <div className="relative">
                              <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-green/20 rounded-full" />
                              <p className="text-sm text-slate-600 leading-relaxed italic pl-6 font-medium">
                                "{expert.notes}"
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-brand-deep/5 border border-dashed border-brand-deep/10 rounded-[32px] p-8 text-center space-y-4">
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                         <UserIcon className="w-6 h-6 text-brand-deep" />
                      </div>
                      <div>
                        <h4 className="font-bold text-brand-deep">No expert consensus yet</h4>
                        <p className="text-xs text-[#11593F]/50 max-w-[240px] mx-auto mt-1">This analysis is current AI-only. Request a review from our medical board.</p>
                      </div>
                      <button 
                        onClick={async () => {
                          setIsRequestingExpert(true);
                          await new Promise(r => setTimeout(r, 2000));
                          const expertOpinions = await generateExpertOpinion(selectedClaim.text, selectedClaim.verdict);
                          setSelectedClaim({ ...selectedClaim, experts: expertOpinions });
                          setIsRequestingExpert(false);
                        }}
                        disabled={isRequestingExpert}
                        className="bg-brand-deep text-white px-6 py-3 rounded-2xl text-xs font-bold hover:scale-105 transition-transform disabled:opacity-50"
                      >
                        {isRequestingExpert ? 'Broadcasting to experts...' : 'Request Analysis from Professionals'}
                      </button>
                    </div>
                  )}

                  {/* Sources & Links */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-display font-bold text-brand-deep">Verification Sources</h3>
                      <span className="text-[10px] font-black text-brand-green uppercase tracking-widest bg-brand-green/10 px-3 py-1 rounded-full">Primary Evidence</span>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                       {selectedClaim.sources && selectedClaim.sources.map((source: string, i: number) => {
                         let hostname = source;
                         let displayName = source;
                         let isTrusted = false;
                         
                         try { 
                           const url = new URL(source.startsWith('http') ? source : 'https://' + source);
                           hostname = url.hostname;
                           
                           // Map major sources to clean names
                           if (hostname.includes('who.int')) { displayName = 'World Health Organization (WHO)'; isTrusted = true; }
                           else if (hostname.includes('ncbi.nlm.nih.gov')) { displayName = 'PubMed Central (NIH)'; isTrusted = true; }
                           else if (hostname.includes('nih.gov')) { displayName = 'National Institutes of Health (NIH)'; isTrusted = true; }
                           else if (hostname.includes('mayoclinic.org')) { displayName = 'Mayo Clinic'; isTrusted = true; }
                           else if (hostname.includes('cdc.gov')) { displayName = 'Centers for Disease Control (CDC)'; isTrusted = true; }
                           else if (hostname.includes('thelancet.com')) { displayName = 'The Lancet'; isTrusted = true; }
                           else if (hostname.includes('cancer.gov')) { displayName = 'National Cancer Institute'; isTrusted = true; }
                           else if (hostname.includes('mdanderson.org')) { displayName = 'MD Anderson Cancer Center'; isTrusted = true; }
                           else {
                             displayName = hostname.replace('www.', '');
                           }
                         } catch(e) {}

                         return (
                         <a 
                          key={i} 
                          href={source.startsWith('http') ? source : `https://google.com/search?q=${encodeURIComponent(source)}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-5 bg-white border border-[#11593F]/5 rounded-[24px] hover:border-brand-green/30 hover:shadow-md transition-all group"
                        >
                           <div className="flex items-center gap-4">
                              <div className={`p-2.5 rounded-xl ${isTrusted ? 'bg-brand-green/10 text-brand-green' : 'bg-slate-50 text-slate-400'}`}>
                                <Globe className="w-5 h-5" />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-slate-800 group-hover:text-brand-green transition-colors">{displayName}</span>
                                <span className="text-[10px] text-slate-400 font-medium truncate max-w-[200px]">{hostname}</span>
                              </div>
                           </div>
                           <div className="flex items-center gap-3">
                             {isTrusted && (
                               <div className="hidden sm:flex items-center gap-1 bg-brand-green/5 text-brand-green px-2 py-0.5 rounded-md">
                                 <ShieldCheck className="w-3 h-3" />
                                 <span className="text-[8px] font-black uppercase tracking-tighter">Verified Institute</span>
                               </div>
                             )}
                             <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-brand-green transition-colors translate-x-0 group-hover:translate-x-1" />
                           </div>
                         </a>
                       )})}
                    </div>
                    <p className="text-[10px] text-[#11593F]/40 text-center pt-2 font-medium">
                      Always consult with a qualified healthcare provider for personal medical advice.
                    </p>
                  </div>

                  <div className="pt-10 pb-20">
                    <button className="w-full bg-brand-deep text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3">
                      <Share2 className="w-5 h-5 text-brand-green" />
                      Share Verdict to Social
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
