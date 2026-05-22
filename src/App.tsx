import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Share2, Edit3, FolderInput, Heart, Lock, Unlock, Trash2, 
  FileText, Video, Image, AudioLines, Library, Download, FileArchive,
  Search, Mic, HardDrive, Sparkles, User, Settings, ShieldCheck, 
  Check, Plus, Flame, ArrowRight, LockKeyhole, History, Award, 
  Compass, Laptop, Smartphone, HelpCircle, ChevronRight, Info
} from 'lucide-react';
import { VirtualFile, SearchResult, AppState, UserProfile } from './types';
import FileDetailsModal from './components/FileDetailsModal';
import StorageAnalysis from './components/StorageAnalysis';

export default function App() {
  // App navigation and system states
  const [currentStep, setCurrentStep] = useState<AppState['currentStep']>('splash');
  const [activeTab, setActiveTab] = useState<AppState['activeTab']>('home');
  const [selectedFile, setSelectedFile] = useState<VirtualFile | null>(null);
  
  // Real database backends
  const [files, setFiles] = useState<VirtualFile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([
    "my passport details",
    "rent agreement doc",
    "Hawaii sunset clip",
    "duplicate photos"
  ]);
  const [categoryFilter, setCategoryFilter] = useState<'all' | string>('all');
  const [usedAISearch, setUsedAISearch] = useState(false);

  // Secure Vault Pin State
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [vaultInputPin, setVaultInputPin] = useState('');
  const [vaultError, setVaultError] = useState<string | null>(null);
  const [securePinAttemptFile, setSecurePinAttemptFile] = useState<VirtualFile | null>(null);

  // Simulated Voice Commands State
  const [isListening, setIsListening] = useState(false);
  const [voiceWaveforms, setVoiceWaveforms] = useState<number[]>([]);
  const listenTimerRef = useRef<NodeJS.Timeout | null>(null);

  // App Profile and Premium Status
  const [profile, setProfile] = useState<UserProfile>({
    name: "Mubareeq",
    avatarUrl: "",
    isPremium: false,
    permissions: {
      storage: false,
      media: false,
      notifications: false,
      microphone: false
    }
  });

  // Simulator: Creating files
  const [isCreatingFile, setIsCreatingFile] = useState(false);
  const [newFileForm, setNewFileForm] = useState({
    name: '',
    category: 'document',
    sizeMB: '',
    description: '',
    folder: 'Downloads'
  });

  // Animated Device Scan State
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStageText, setScanStageText] = useState('Initializing indexing engine...');

  // Floating Search Bubble collapsed state
  const [isBubbleOpen, setIsBubbleOpen] = useState(false);
  const [bubbleSearchText, setBubbleSearchText] = useState('');

  // Fetch initial file set
  const loadFiles = async () => {
    try {
      // Include locked files in the index so we can lock/unlock and browse them cleanly
      const response = await fetch('/api/files?includeLocked=true');
      if (response.ok) {
        const data = await response.json();
        setFiles(data.files || []);
      }
    } catch (err) {
      console.error("Failed to load virtual smartphone file storage", err);
    }
  };

  useEffect(() => {
    loadFiles();
  }, []);

  // Timer controls for transitions
  useEffect(() => {
    if (currentStep === 'splash') {
      const timer = setTimeout(() => {
        setCurrentStep('onboarding');
      }, 3500); // 3.5s splash animation
      return () => clearTimeout(timer);
    }
  }, [currentStep]);

  // Scanning animation sequence
  useEffect(() => {
    if (currentStep === 'scanning') {
      const stages = [
        { progress: 15, text: "Scanning storage directories..." },
        { progress: 35, text: "Cataloging 2,544 Photos & Videos..." },
        { progress: 60, text: "Analyzing document templates & PDF resume texts..." },
        { progress: 85, text: "Gemini vectorizing file summaries for semantic search..." },
        { progress: 100, text: "Finalizing organization structure... Smart Index ready!" }
      ];

      let currentStageIdx = 0;
      const interval = setInterval(() => {
        setScanProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              setCurrentStep('main');
            }, 800);
            return 100;
          }
          const next = prev + 4;
          const currentStage = stages.find(s => next <= s.progress) || stages[stages.length - 1];
          setScanStageText(currentStage.text);
          return Math.min(next, 100);
        });
      }, 150);

      return () => clearInterval(interval);
    }
  }, [currentStep]);

  // Perform live API searches when input changes or on submit
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.trim() !== "") {
        triggerSearch(searchQuery);
      } else {
        setSearchResults([]);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, categoryFilter]);

  const triggerSearch = async (queryStr: string) => {
    if (!queryStr || queryStr.trim() === '') return;
    setIsSearching(true);
    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: queryStr,
          categoryFilter: categoryFilter
        })
      });

      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.results || []);
        setUsedAISearch(data.usedAI);
      }
    } catch (e) {
      console.error("Failed executing semantic search", e);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectHistory = (term: string) => {
    setSearchQuery(term);
    triggerSearch(term);
  };

  const handleCreateFileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileForm.name) {
      alert("Please provide a name for the file.");
      return;
    }

    try {
      const response = await fetch('/api/files/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          name: newFileForm.name,
          category: newFileForm.category,
          size: (parseFloat(newFileForm.sizeMB) || 1) * 1024 * 1024, // MB to bytes
          folder: newFileForm.folder,
          description: newFileForm.description || "Synthesised document."
        })
      });

      if (response.ok) {
        setIsCreatingFile(false);
        setNewFileForm({
          name: '',
          category: 'document',
          sizeMB: '',
          description: '',
          folder: 'Downloads'
        });
        loadFiles();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Onboarding screens control
  const [onboardingIndex, setOnboardingIndex] = useState(0);
  const onboardingScreens = [
    {
      title: "Fast File Discovery",
      description: "Instantly search offline and online files like documents, 4K videos, voice messages, and PDFs in real-time.",
      accentBg: "from-blue-600/20 to-cyan-500/10",
      graphic: (
        <div className="relative w-48 h-48 bg-slate-900/5 backdrop-blur-md rounded-3xl border border-white/20 flex flex-col items-center justify-center overflow-hidden">
          <div className="p-4 bg-blue-600 rounded-2xl text-white shadow-xl animate-bounce">
            <Search className="w-8 h-8" />
          </div>
          <div className="absolute top-4 left-4 p-2.5 bg-cyan-500/20 rounded-xl text-cyan-600 font-mono text-xs font-bold">PDF</div>
          <div className="absolute bottom-4 right-4 p-2.5 bg-amber-500/20 rounded-xl text-amber-600 font-mono text-xs font-bold">APK</div>
          <span className="text-[10px] text-slate-400 mt-4 tracking-widest font-bold uppercase">Indexing Smart Data</span>
        </div>
      )
    },
    {
      title: "AI Smart Organizing",
      description: "Let Gemini automatically tag, categorize and describe every asset in your filesystem for natural semantic recall.",
      accentBg: "from-indigo-600/20 to-purple-500/10",
      graphic: (
        <div className="relative w-48 h-48 bg-slate-900/5 backdrop-blur-md rounded-3xl border border-white/20 flex flex-col items-center justify-center overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-cyan-500">
            <Sparkles className="w-12 h-12 animate-pulse" />
          </div>
          <div className="w-28 h-2 ml-4 bg-slate-200 rounded-full animate-pulse my-1 bg-gradient-to-r from-blue-400 to-cyan-400" />
          <div className="w-20 h-2 mr-6 bg-slate-200 rounded-full animate-pulse my-1 bg-gradient-to-r from-cyan-400 to-indigo-500" />
          <span className="text-[10px] text-slate-400 mt-16 tracking-widest font-bold uppercase">Model Loading...</span>
        </div>
      )
    },
    {
      title: "Biometric Secure Vault",
      description: "Safeguard high privacy tax materials, passcodes, and private photos inside the military-grade vault.",
      accentBg: "from-rose-600/20 to-rose-500/10",
      graphic: (
        <div className="relative w-48 h-48 bg-slate-900/5 backdrop-blur-md rounded-3xl border border-white/20 flex flex-col items-center justify-center overflow-hidden">
          <div className="p-4 bg-rose-600 rounded-2xl text-white shadow-xl">
            <LockKeyhole className="w-8 h-8" />
          </div>
          <span className="text-[10px] text-rose-600 font-extrabold mt-4 tracking-widest uppercase">AES-256 Encrypted</span>
        </div>
      )
    }
  ];

  // Simulated microphone listening
  const handleStartVoiceMock = () => {
    if (!profile.permissions.microphone) {
      alert("Voice search requires microphone permissions. Please enable it in Settings or Permission Setup step.");
      return;
    }
    
    setIsListening(true);
    setVoiceWaveforms([30, 60, 45, 90, 20, 75, 50, 80, 45, 30]);
    
    // Simulate speech-to-text options with timeout
    if (listenTimerRef.current) clearTimeout(listenTimerRef.current);
    
    listenTimerRef.current = setTimeout(() => {
      const possibleVoiceQueries = [
        "Find my contract PDF paper",
        "Show beach volleyball photos",
        "Where is the presentation about launch?",
        "Confidential passcode draft text"
      ];
      const randomQuery = possibleVoiceQueries[Math.floor(Math.random() * possibleVoiceQueries.length)];
      setSearchQuery(randomQuery);
      setIsListening(false);
      triggerSearch(randomQuery);
      
      // Save query to search history
      if (!searchHistory.includes(randomQuery)) {
        setSearchHistory(prev => [randomQuery, ...prev].slice(0, 8));
      }
    }, 3000);
  };

  // Helper formatting for file sizes
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1012;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const verifySecureVaultAccess = (file: VirtualFile) => {
    if (file.isLocked && !vaultUnlocked) {
      setSecurePinAttemptFile(file);
      setVaultInputPin('');
      setVaultError(null);
    } else {
      setSelectedFile(file);
    }
  };

  const submitPinCode = () => {
    if (vaultInputPin === '1234') {
      setVaultUnlocked(true);
      setVaultError(null);
      const target = securePinAttemptFile;
      setSecurePinAttemptFile(null);
      if (target) {
        setSelectedFile(target);
      }
    } else {
      setVaultError("Invalid PIN Code. Correct standard default is 1234");
      setVaultInputPin('');
    }
  };

  const getFileCategoryColor = (category: string) => {
    switch (category) {
      case 'image': return 'bg-blue-500/10 text-blue-600';
      case 'video': return 'bg-cyan-500/10 text-cyan-600';
      case 'document': return 'bg-amber-500/10 text-amber-600';
      case 'audio': return 'bg-emerald-500/15 text-emerald-600';
      case 'apk': return 'bg-purple-500/10 text-purple-600';
      case 'archive': return 'bg-slate-500/10 text-slate-600';
      default: return 'bg-sky-500/10 text-sky-600';
    }
  };

  const getFileCategoryIcon = (category: string) => {
    switch (category) {
      case 'image': return <Image className="w-5 h-5 text-blue-600" />;
      case 'video': return <Video className="w-5 h-5 text-cyan-600" />;
      case 'document': return <FileText className="w-5 h-5 text-amber-600" />;
      case 'audio': return <AudioLines className="w-5 h-5 text-emerald-600" />;
      case 'apk': return <Library className="w-5 h-5 text-purple-600" />;
      case 'download': return <Download className="w-5 h-5 text-pink-600" />;
      default: return <FileArchive className="w-5 h-5 text-slate-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-slate-100 flex flex-col md:flex-row antialiased select-none font-sans">
      
      {/* LEFT SIDE: DESKTOP BRAND EXHIBITION SHOWCASE */}
      <div className="hidden lg:flex flex-col justify-between w-[48%] p-10 select-text shrink-0">
        <div className="space-y-6 max-w-lg">
          <div className="flex items-center gap-3">
            <span className="px-3.5 py-1.5 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-black text-sm tracking-widest shadow-lg shadow-blue-500/10">
              FINDIT
            </span>
            <span className="text-xs bg-slate-800 text-slate-300 px-2 rounded-full font-bold py-0.5 uppercase tracking-wider font-mono">
              v2.1 Smart OS
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl xl:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-cyan-300 tracking-tight leading-tight">
              Locate any file <br/>on your phone instantly.
            </h1>
            <p className="text-slate-400 text-sm xl:text-base leading-relaxed">
              FindIt is an intelligent next-generation storage system powered by Gemini 3.5. 
              Search with natural questions, organize structures seamlessly, and protect secret credentials under a highly private biometric lock.
            </p>
          </div>

          {/* Core Feature List Box */}
          <div className="grid grid-cols-2 gap-4 pt-6">
            <div className="p-4 bg-slate-800/40 border border-slate-700/50 rounded-2xl space-y-2">
              <Sparkles className="w-6 h-6 text-cyan-400" />
              <h4 className="font-bold text-slate-100 text-xs uppercase tracking-wider">Natural Language API</h4>
              <p className="text-[11px] text-slate-400 leading-normal">
                No strict keywords. Query concepts like &quot;where is my travel contract summary&quot; and instantly get your PDF file.
              </p>
            </div>

            <div className="p-4 bg-slate-800/40 border border-slate-700/50 rounded-2xl space-y-2">
              <Mic className="w-6 h-6 text-emerald-400 animate-pulse" />
              <h4 className="font-bold text-slate-100 text-xs uppercase tracking-wider">Voice Command</h4>
              <p className="text-[11px] text-slate-400 leading-normal">
                Toggle hands-free assistant mode to state memory instructions aloud. Powered by neural STT layers.
              </p>
            </div>

            <div className="p-4 bg-slate-800/40 border border-slate-700/50 rounded-2xl space-y-2">
              <LockKeyhole className="w-6 h-6 text-rose-400" />
              <h4 className="font-bold text-slate-100 text-xs uppercase tracking-wider">Encrypted PIN Lock</h4>
              <p className="text-[11px] text-slate-400 leading-normal">
                Place confidential items like code files, passwords, or personal credentials inside the vault securely.
              </p>
            </div>

            <div className="p-4 bg-slate-800/40 border border-slate-700/50 rounded-2xl space-y-2">
              <Flame className="w-6 h-6 text-amber-400" />
              <h4 className="font-bold text-slate-100 text-xs uppercase tracking-wider">Storage Reclaimer</h4>
              <p className="text-[11px] text-slate-400 leading-normal">
                Interactive statistics pinpoint duplicate photographs, unused massive APK installation packages, and unwanted junk cache folders.
              </p>
            </div>
          </div>
        </div>

        {/* Live environment monitoring and credits */}
        <div className="pt-6 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500 max-w-lg">
          <div>
            <p className="font-mono">User: {profile.name} (mubareeq@gmail.com)</p>
            <p className="text-[10px] text-slate-600 mt-1">Simulated Android API 34. System optimized on UTC timestamps.</p>
          </div>
          <div className="p-3 bg-blue-500/5 rounded-2xl border border-blue-500/10 text-right flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
            <span className="font-bold text-blue-400 text-[11px]">Server Live & Interactive</span>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: INTERACTIVE SMARTPHONE EMULATOR FRAME */}
      <div id="emulator-housing" className="flex-1 flex items-center justify-center p-3 sm:p-6 md:p-10 select-none">
        <div className="bg-slate-950 w-full max-w-md h-[860px] rounded-[48px] border-[12px] border-slate-800 shadow-2xl overflow-hidden relative flex flex-col scale-100 transition-all focus-within:border-blue-600/60 shadow-blue-500/5">
          
          {/* Status bar speaker notch */}
          <div className="absolute top-0 inset-x-0 h-7 bg-slate-950 flex justify-between px-7 items-center z-40 text-[10px] font-semibold text-slate-400">
            <span>20:40</span>
            <div className="w-20 h-4 bg-black rounded-b-xl absolute left-1/2 -translate-x-1/2 top-0 flex items-center justify-center">
              <div className="w-10 h-1 bg-slate-800 rounded-full"></div>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span>LTE</span>
              <div className="w-4 h-2 bg-slate-400 rounded-sm"></div>
            </div>
          </div>

          {/* MAIN SIMULATOR APPLICATION CANVAS */}
          <div className="flex-1 overflow-hidden pt-7 bg-slate-50 text-slate-900 flex flex-col relative">
            
            {/* 1. SPLASH SCREEN LOOP */}
            {currentStep === 'splash' && (
              <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-950 to-indigo-950 flex flex-col items-center justify-between p-12 text-center z-50">
                <div className="flex-1 flex flex-col items-center justify-center space-y-6">
                  {/* Glowing FindIt Icon */}
                  <div className="w-24 h-24 bg-gradient-to-tr from-blue-600 via-blue-500 to-cyan-400 rounded-[32px] p-0.5 shadow-2xl shadow-blue-500/40 relative animate-pulse flex items-center justify-center">
                    <div className="w-[94%] h-[94%] bg-slate-950 rounded-[30px] flex items-center justify-center">
                      <Search className="w-10 h-10 text-white animate-bounce" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-cyan-300 tracking-wider">
                      FINDIT
                    </h2>
                    <p className="text-sm font-semibold text-cyan-400 font-mono tracking-widest uppercase">
                      AI File Manager
                    </p>
                  </div>

                  {/* Scanning pulse */}
                  <div className="pt-6 relative flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-blue-500/20 absolute animate-ping"></div>
                    <div className="w-6 h-6 rounded-full bg-cyan-400/40 relative animate-pulse"></div>
                  </div>
                </div>

                <div className="space-y-4 w-full">
                  <p className="text-xs text-slate-400 font-medium">Find Anything Instantly</p>
                  <div className="h-1 w-24 bg-slate-800 mx-auto rounded-full overflow-hidden">
                    <div className="h-full w-2/3 bg-blue-500 rounded-full animate-infinite"></div>
                  </div>
                  <button 
                    onClick={() => setCurrentStep('onboarding')}
                    className="text-[11px] text-slate-400 underline decoration-slate-600 hover:text-white transition-colors"
                  >
                    Skip to Onboarding
                  </button>
                </div>
              </div>
            )}

            {/* 2. ONBOARDING SCREEN */}
            {currentStep === 'onboarding' && (
              <div className="absolute inset-0 bg-white flex flex-col justify-between p-8 z-40">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono font-bold text-blue-600">FINDIT ASSIST</span>
                  <button 
                    onClick={() => setCurrentStep('permission')} 
                    className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
                  >
                    Skip
                  </button>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center space-y-8 text-center">
                  {onboardingScreens[onboardingIndex].graphic}

                  <div className="space-y-3 px-2">
                    <h3 className="text-2xl font-bold text-slate-950 font-sans tracking-tight leading-none">
                      {onboardingScreens[onboardingIndex].title}
                    </h3>
                    <p className="text-sm text-slate-500 leading-relaxed text-center">
                      {onboardingScreens[onboardingIndex].description}
                    </p>
                  </div>

                  {/* Dot sliders indicators */}
                  <div className="flex gap-2.5">
                    {onboardingScreens.map((_, i) => (
                      <span 
                        key={i} 
                        className={`h-2 rounded-full transition-all ${onboardingIndex === i ? 'w-6 bg-blue-600' : 'w-2 bg-slate-200'}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex justify-between gap-4">
                  {onboardingIndex > 0 ? (
                    <button
                      onClick={() => setOnboardingIndex(p => p - 1)}
                      className="flex-1 py-3 text-slate-600 hover:bg-slate-100 rounded-2xl text-sm font-semibold transition-colors"
                    >
                      Back
                    </button>
                  ) : <div className="flex-1"></div>}

                  <button
                    onClick={() => {
                      if (onboardingIndex < onboardingScreens.length - 1) {
                        setOnboardingIndex(p => p + 1);
                      } else {
                        setCurrentStep('permission');
                      }
                    }}
                    className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-sm font-bold transition-all shadow-md active:scale-95 text-center"
                  >
                    {onboardingIndex === onboardingScreens.length - 1 ? "Get Started" : "Next"}
                  </button>
                </div>
              </div>
            )}

            {/* 3. PERMISSION SETUP SCREEN */}
            {currentStep === 'permission' && (
              <div className="absolute inset-0 bg-slate-50 flex flex-col justify-between p-8 z-40">
                <div className="space-y-3">
                  <span className="text-[11px] bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-bold uppercase tracking-wider font-mono">
                    System Permissions Required
                  </span>
                  <h3 className="text-2xl font-bold text-slate-950 tracking-tight leading-tight">
                    Before we scan your device files
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    We process indexing fully sandboxed to assure security. Grant approvals below so FindIt tools can discover documents.
                  </p>
                </div>

                {/* Permissions checklist grid */}
                <div className="flex-1 my-6 space-y-3 overflow-y-auto">
                  <div 
                    onClick={() => setProfile(p => ({ ...p, permissions: { ...p.permissions, storage: !p.permissions.storage } }))}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${profile.permissions.storage ? 'bg-white border-blue-500 shadow-sm' : 'bg-slate-100 border-slate-200'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${profile.permissions.storage ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-600'}`}>
                        <HardDrive className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <h4 className="font-bold text-slate-900 text-sm">Storage Access</h4>
                        <p className="text-[11px] text-slate-500">Required to browse and index PDFs, Docs.</p>
                      </div>
                    </div>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${profile.permissions.storage ? 'bg-blue-500 border-blue-600 text-white' : 'bg-white border-slate-300 text-transparent'}`}>
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  </div>

                  <div 
                    onClick={() => setProfile(p => ({ ...p, permissions: { ...p.permissions, media: !p.permissions.media } }))}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${profile.permissions.media ? 'bg-white border-blue-500 shadow-sm' : 'bg-slate-100 border-slate-200'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${profile.permissions.media ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-600'}`}>
                        <Image className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <h4 className="font-bold text-slate-900 text-sm">Media Access</h4>
                        <p className="text-[11px] text-slate-500">Access photographs, screenshots, movies.</p>
                      </div>
                    </div>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${profile.permissions.media ? 'bg-blue-500 border-blue-600 text-white' : 'bg-white border-slate-300 text-transparent'}`}>
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  </div>

                  <div 
                    onClick={() => setProfile(p => ({ ...p, permissions: { ...p.permissions, microphone: !p.permissions.microphone } }))}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${profile.permissions.microphone ? 'bg-white border-blue-500 shadow-sm' : 'bg-slate-100 border-slate-200'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${profile.permissions.microphone ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-600'}`}>
                        <Mic className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <h4 className="font-bold text-slate-900 text-sm">Voice Search Microphone</h4>
                        <p className="text-[11px] text-slate-500">Trigger smart AI query commands by voice.</p>
                      </div>
                    </div>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${profile.permissions.microphone ? 'bg-blue-500 border-blue-600 text-white' : 'bg-white border-slate-300 text-transparent'}`}>
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  </div>

                  <div 
                    onClick={() => setProfile(p => ({ ...p, permissions: { ...p.permissions, notifications: !p.permissions.notifications } }))}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${profile.permissions.notifications ? 'bg-white border-blue-500 shadow-sm' : 'bg-slate-100 border-slate-200'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${profile.permissions.notifications ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-600'}`}>
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <h4 className="font-bold text-slate-900 text-sm">Notifications Alerts</h4>
                        <p className="text-[11px] text-slate-500">Notify of duplicates or heavy download assets.</p>
                      </div>
                    </div>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${profile.permissions.notifications ? 'bg-blue-500 border-blue-600 text-white' : 'bg-white border-slate-300 text-transparent'}`}>
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={() => {
                      // Grant all on quick toggle
                      setProfile(p => ({
                        ...p,
                        permissions: { storage: true, media: true, notifications: true, microphone: true }
                      }));
                    }}
                    className="w-full text-center text-xs text-blue-600 font-bold hover:underline py-2"
                  >
                    Select All Permissions
                  </button>

                  <button
                    onClick={() => {
                      if (!profile.permissions.storage || !profile.permissions.media) {
                        alert("Storage and Media permissions are absolutely recommended to let us discover existing documents.");
                      }
                      setCurrentStep('scanning');
                    }}
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all shadow-md active:scale-95 text-center"
                  >
                    Allow & Begin Setup
                  </button>
                </div>
              </div>
            )}

            {/* 4. DEVICE FILE SCANNING SCREEN */}
            {currentStep === 'scanning' && (
              <div className="absolute inset-0 bg-slate-950 text-white flex flex-col justify-between p-10 z-40">
                <div className="text-center pt-8 space-y-2">
                  <span className="text-xs text-cyan-400 font-bold font-mono uppercase tracking-widest block">
                    Device Indexer
                  </span>
                  <h3 className="text-2xl font-black text-white tracking-tight">Analyzing Device Files</h3>
                  <p className="text-xs text-slate-400">Discovering hidden images, PDFs, APKs and media files...</p>
                </div>

                {/* Progress Circle & Text */}
                <div className="flex-1 flex flex-col items-center justify-center space-y-6">
                  <div className="relative w-40 h-40 flex items-center justify-center">
                    {/* SVG Progress Circle */}
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="80"
                        cy="80"
                        r="68"
                        className="stroke-slate-800"
                        strokeWidth="8"
                        fill="transparent"
                      />
                      <circle
                        cx="80"
                        cy="80"
                        r="68"
                        className="stroke-blue-500 transition-all duration-300"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={2 * Math.PI * 68}
                        strokeDashoffset={2 * Math.PI * 68 * (1 - scanProgress / 100)}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute text-center flex flex-col items-center">
                      <span className="text-3xl font-black text-white">{scanProgress}%</span>
                      <span className="text-[9px] text-slate-400 font-mono">INDEX SPEED: fast</span>
                    </div>
                  </div>

                  <p className="text-slate-400 font-semibold text-xs text-center font-mono max-w-xs animate-pulse">
                    &quot;{scanStageText}&quot;
                  </p>
                </div>

                <div className="text-center text-xs text-slate-500 pb-4">
                  <div className="flex justify-center gap-1.5 items-center mb-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
                    <span>AI engine processing locally</span>
                  </div>
                  <span>Takes up to 5 seconds depending on your memory</span>
                </div>
              </div>
            )}

            {/* MAIN APP SHELL: bottom navigation active tabs */}
            <div className="flex-1 flex flex-col min-h-0 overflow-y-auto w-full">
              
              {/* BACKEND STATUS WARNING OR CONTEXT CHECKS */}
              {activeTab === 'home' && (
                <div className="bg-slate-900 text-white px-5 pt-10 pb-5 overflow-hidden rounded-b-3xl shrink-0 space-y-5 shadow-lg border-b border-slate-800 relative">
                  {/* Decorative glowing background gradients */}
                  <div className="absolute -top-12 -right-12 w-28 h-28 bg-blue-500/20 rounded-full blur-2xl"></div>
                  
                  {/* Row 1: Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 bg-slate-800 rounded-2xl flex items-center justify-center font-bold text-lg text-blue-400 border border-slate-700 relative overflow-hidden">
                        {profile.isPremium ? (
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-amber-500 to-yellow-400 text-[8px] font-black text-slate-900 py-0.5 text-center">PRO</div>
                        ) : "M"}
                      </div>
                      <div className="text-left">
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-slate-400 font-medium">Welcome back,</span>
                          {profile.isPremium && <Award className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />}
                        </div>
                        <h4 className="font-extrabold text-white text-sm leading-tight">{profile.name} 👋</h4>
                      </div>
                    </div>

                    {/* Premium action pill or status indicator */}
                    <button 
                      onClick={() => setProfile(p => ({ ...p, isPremium: !p.isPremium }))}
                      className={`text-xs px-3.5 py-1.5 rounded-full font-bold transition-all flex items-center gap-1.5 active:scale-95 ${profile.isPremium ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-black shadow-lg shadow-amber-500/10' : 'bg-slate-800 text-slate-300 hover:bg-slate-700/80'}`}
                    >
                      {profile.isPremium ? (
                        <>
                          <Award className="w-3.5 h-3.5 text-slate-950 fill-slate-950" />
                          <span>Premium Active</span>
                        </>
                      ) : (
                        <span>Get AI Pro</span>
                      )}
                    </button>
                  </div>

                  {/* High fidelity search input triggers transition to search screen */}
                  <div 
                    onClick={() => {
                      setActiveTab('search');
                      // Focus search in next cycle
                    }}
                    className="bg-slate-800/80 border border-slate-700 rounded-2xl p-3.5 flex items-center justify-between cursor-pointer text-slate-400 hover:border-slate-600 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <Search className="w-4 h-4 text-blue-400" />
                      <span className="text-xs select-none">Search files, photos, &quot;passport&quot;...</span>
                    </div>
                    <div className="p-1 bg-slate-700/60 rounded-lg hover:bg-slate-700 text-cyan-400 transition-colors">
                      <Mic className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW TAB PORTS */}
              <div className="flex-1 p-5 overflow-y-auto space-y-6">

                {/* 1. HOME TAB INTERACTIVE PANELS */}
                {activeTab === 'home' && (
                  <>
                    {/* Category Fast access grid */}
                    <div className="space-y-3">
                      <h4 className="font-bold text-slate-950 text-xs uppercase tracking-wider block">Quick Category Access</h4>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { category: 'image', label: "Photos", icon: getFileCategoryIcon('image'), col: 'bg-blue-500/10 border-blue-500/20', cl: 'text-blue-600' },
                          { category: 'video', label: "Videos", icon: getFileCategoryIcon('video'), col: 'bg-cyan-500/10 border-cyan-500/20', cl: 'text-cyan-600' },
                          { category: 'document', label: "PDF & Docs", icon: getFileCategoryIcon('document'), col: 'bg-amber-500/10 border-amber-500/20', cl: 'text-amber-600' },
                          { category: 'audio', label: "Music", icon: getFileCategoryIcon('audio'), col: 'bg-emerald-500/15 border-emerald-500/20', cl: 'text-emerald-600' },
                          { category: 'apk', label: "APKs", icon: getFileCategoryIcon('apk'), col: 'bg-purple-500/10 border-purple-500/20', cl: 'text-purple-600' },
                          { category: 'download', label: "Downloads", icon: getFileCategoryIcon('download'), col: 'bg-pink-500/10 border-pink-500/20', cl: 'text-pink-600' }
                        ].map((cat) => {
                          const matchingFiles = files.filter(f => f.category === cat.category);
                          const totalCatSize = matchingFiles.reduce((acc, currentVal) => acc + currentVal.size, 0);

                          return (
                            <button
                              key={cat.category}
                              onClick={() => {
                                setCategoryFilter(cat.category);
                                setActiveTab('categories');
                              }}
                              className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between h-28 transform transition-all active:scale-95 duration-100 ${cat.col} bg-white`}
                            >
                              <div className="p-1.5 rounded-xl bg-white shadow-sm inline-block w-fit">
                                {cat.icon}
                              </div>
                              <div className="text-left mt-2">
                                <span className="font-bold text-slate-900 text-xs block truncate leading-tight">{cat.label}</span>
                                <span className="text-[10px] text-slate-500 block font-mono mt-0.5">{matchingFiles.length} files</span>
                                <span className="text-[9px] text-slate-400 block font-mono">
                                  {formatBytes(totalCatSize)}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* AI RECOMMENDATIONS WIDGET IN CONTECT */}
                    <div className="bg-gradient-to-br from-slate-900 to-indigo-950 p-4 rounded-3xl text-white shadow-sm space-y-4 border border-indigo-500/20 relative overflow-hidden">
                      <div className="absolute top-2 right-2 opacity-10">
                        <Sparkles className="w-16 h-16 text-white" />
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
                        <h4 className="font-extrabold text-sm tracking-wide">AI Recommendation Dashboard</h4>
                      </div>

                      {/* Display key stats/recommendation snippet */}
                      <div className="space-y-2 text-xs">
                        {files.some(f => f.category === 'apk') && (
                          <div className="flex items-start gap-2 bg-white/5 p-2 rounded-xl">
                            <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full mt-1.5"></span>
                            <p className="text-slate-300 text-[11px] leading-relaxed">
                              <span className="font-bold text-yellow-400">APKs Clean opportunity</span>: Unused, heavy setup kits are taking valuable memory in Downloads folder.
                            </p>
                          </div>
                        )}

                        <div className="flex items-start gap-2 bg-white/5 p-2 rounded-xl">
                          <span className="w-1.5 h-1.5 bg-rose-400 rounded-full mt-1.5"></span>
                          <p className="text-slate-300 text-[11px] leading-relaxed">
                            <span className="font-bold text-rose-400">Duplicate detection</span>: Two identical volleyball photos exist with the exact same binary fingerprint.
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => setActiveTab('storage')}
                        className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 py-2.5 rounded-xl text-center text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                      >
                        <span>Optimize Now via Analytics</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* RECENT FILES TIMELINE INDEX */}
                    <div className="space-y-3 text-left">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-slate-950 text-xs uppercase tracking-wider block">Recent timeline Activity</h4>
                        <span className="text-[10px] text-slate-400 font-medium">Automatic realtime sorting</span>
                      </div>

                      <div className="space-y-2.5">
                        {files
                          .filter(f => !f.isLocked) // Hide locked items automatically on home recent indexes
                          .slice(0, 5)
                          .map((file) => (
                            <div 
                              key={file.id}
                              onClick={() => verifySecureVaultAccess(file)}
                              className="p-3 bg-white hover:bg-slate-50 border border-slate-100 hover:border-slate-200 rounded-2xl flex items-center justify-between transition-all cursor-pointer group"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className={`p-2 rounded-xl ${getFileCategoryColor(file.category)}`}>
                                  {getFileCategoryIcon(file.category)}
                                </div>
                                <div className="min-w-0">
                                  <h5 className="font-bold text-slate-900 text-xs break-all truncate group-hover:text-blue-600 transition-colors">
                                    {file.name}
                                  </h5>
                                  <span className="text-[10px] text-slate-500 block mt-0.5">
                                    {file.folder} • {formatBytes(file.size)}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                {file.isFavorite && (
                                  <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                                )}
                                <span className="text-[10px] text-slate-400 font-mono font-medium">
                                  {new Date(file.modifiedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </>
                )}

                {/* 2. SEARCH TAB */}
                {activeTab === 'search' && (
                  <div className="space-y-5">
                    {/* Search bar widget */}
                    <div className="space-y-3">
                      <div className="relative">
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search files using AI natural queries..."
                          className="w-full pl-5 pr-14 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900 shadow-sm"
                        />
                        <button
                          onClick={handleStartVoiceMock}
                          className={`absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 rounded-xl transition-all ${isListening ? 'bg-rose-500 text-white animate-pulse shadow-lg' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}
                          title="Simulate Voice Command Search"
                        >
                          <Mic className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Quick query tags */}
                      <div className="flex flex-wrap gap-1.5 pb-2">
                        {[
                          { value: 'all', label: "All Items" },
                          { value: 'document', label: "PDF Documents" },
                          { value: 'image', label: "Photos Only" },
                          { value: 'video', label: "Videos" },
                          { value: 'audio', label: "Voice Notes" }
                        ].map((filter) => (
                          <button
                            key={filter.value}
                            onClick={() => {
                              setCategoryFilter(filter.value);
                            }}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all ${categoryFilter === filter.value ? 'bg-slate-900 text-white' : 'bg-white border border-slate-100 text-slate-500 hover:bg-slate-100'}`}
                          >
                            {filter.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* AI VOICE SEARCH RADAR PORT MODAL OVERLAY MOCK */}
                    {isListening && (
                      <div className="bg-slate-950 text-white p-5 rounded-3xl space-y-4 animate-fadeIn border border-blue-500/20 shadow-xl">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-widest leading-none">
                            REC Waveform active
                          </span>
                          <button onClick={() => setIsListening(false)} className="text-slate-400 hover:text-white">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="text-center space-y-3">
                          <h4 className="font-extrabold text-sm text-cyan-400">Listening to Memory Command...</h4>
                          <p className="text-xs text-slate-400 italic">Try saying: &quot;Find my developer resume PDF&quot;</p>
                          
                          {/* Animated speaker visual columns */}
                          <div className="flex justify-center items-end gap-1 h-14 py-2">
                            {voiceWaveforms.map((h, i) => (
                              <div
                                key={i}
                                style={{ height: `${Math.random() * h + 15}%` }}
                                className="w-1.5 bg-gradient-to-t from-blue-600 to-cyan-400 rounded-full animate-pulse transition-all duration-150"
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* DYNAMIC SEARCH RESULTS SCROLLER */}
                    {searchResults.length > 0 ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between bg-blue-50/50 p-2.5 rounded-xl border border-blue-50 text-[11px]">
                          <span className="text-blue-700 font-bold flex items-center gap-1 text-[11px]">
                            <Sparkles className="w-3.5 h-3.5 fill-blue-500 text-blue-500 animate-pulse" />
                            {usedAISearch ? "Gemini-3.5 Cognitive Context Enabled" : "Local Database Index Matching"}
                          </span>
                          <span className="text-slate-400 font-medium">Relevance Rank sorted</span>
                        </div>

                        <div className="space-y-2.5">
                          {searchResults.map(({ file, relevanceScore, aiExplanation }) => (
                            <div
                              key={file.id}
                              onClick={() => verifySecureVaultAccess(file)}
                              className="bg-white p-4 rounded-2xl border border-slate-100 hover:border-slate-200 hover:shadow-sm cursor-pointer transition-all space-y-3"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className={`p-2 rounded-xl shrink-0 ${getFileCategoryColor(file.category)}`}>
                                    {getFileCategoryIcon(file.category)}
                                  </div>
                                  <div className="min-w-0 text-left">
                                    <h5 className="font-bold text-slate-950 text-xs break-all truncate">
                                      {file.name}
                                    </h5>
                                    <span className="text-[10px] text-slate-500 block font-mono">
                                      {file.folder} • {formatBytes(file.size)}
                                    </span>
                                  </div>
                                </div>

                                <span className="text-[10px] font-mono font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md shrink-0">
                                  {Math.round(relevanceScore * 100)}% Match
                                </span>
                              </div>

                              {/* AI Explanation bubble */}
                              {aiExplanation && (
                                <p className="text-[11px] bg-slate-50/80 p-2 rounded-xl text-slate-600 italic border-l-2 border-cyan-400 leading-relaxed text-left">
                                  {aiExplanation}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : searchQuery.trim() !== "" ? (
                      <div className="text-center py-12 space-y-2">
                        <Info className="w-8 h-8 text-slate-400 mx-auto" />
                        <h5 className="font-bold text-slate-900 text-sm">No matched files cataloged</h5>
                        <p className="text-xs text-slate-500 max-w-xs mx-auto text-center leading-relaxed">
                          Your smartphone index didn&apos;t return files matching &quot;{searchQuery}&quot;. Try adding synonyms or creating a simulated asset in Categories tab to test!
                        </p>
                      </div>
                    ) : (
                      // Search History list
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider block">Recent Search Queries</h5>
                          <button 
                            onClick={() => setSearchHistory([])} 
                            className="text-[10px] text-slate-500 hover:text-slate-800"
                          >
                            Clear history
                          </button>
                        </div>
                        {searchHistory.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {searchHistory.map((queryText, i) => (
                              <button
                                key={i}
                                onClick={() => handleSelectHistory(queryText)}
                                className="px-3.5 py-2 bg-slate-100/80 hover:bg-slate-200/80 rounded-xl text-xs text-slate-700 font-medium transition-colors flex items-center gap-1.5"
                              >
                                <History className="w-3.5 h-3.5 text-slate-400" />
                                <span>{queryText}</span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-400 text-center py-4">Search history is clear.</p>
                        )}

                        {/* Interactive search hints */}
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2 text-left">
                          <h6 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                            <span>Try Semantic Natural queries!</span>
                          </h6>
                          <p className="text-[11px] text-slate-500 leading-relaxed">
                            Instead of rigid filenames, type descriptive context and John&apos;s records or sunset clips:
                          </p>
                          <ul className="text-[11px] space-y-1 font-mono text-blue-600">
                            <li>• &quot;contract template papers for landlord&quot;</li>
                            <li>• &quot;where is target receipt summary&quot;</li>
                            <li>• &quot;acoustic tracks background sound&quot;</li>
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. CATEGORIES INDEX & MOCK CREATOR */}
                {activeTab === 'categories' && (
                  <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">File System Browse</h4>
                        <p className="text-xs text-slate-500">Filter through cataloged categories or simulate custom additions</p>
                      </div>
                      
                      {/* Button to show creator */}
                      <button
                        onClick={() => setIsCreatingFile(!isCreatingFile)}
                        className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 animate-pulse"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add File SDK Mock</span>
                      </button>
                    </div>

                    {/* MOCK CREATIONAL PANEL SIMULATOR */}
                    {isCreatingFile && (
                      <form onSubmit={handleCreateFileSubmit} className="bg-slate-900/5 border border-blue-200/50 p-4 rounded-2xl space-y-4 shadow-inner">
                        <div className="flex items-center justify-between border-b pb-2">
                          <h5 className="font-extrabold text-blue-800 text-xs flex items-center gap-1">
                            <Plus className="w-4 h-4" /> Custom File Injector
                          </h5>
                          <button type="button" onClick={() => setIsCreatingFile(false)} className="text-slate-500 hover:text-slate-700">
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="space-y-3 text-xs">
                          <div className="space-y-1">
                            <label className="font-semibold text-slate-600">File Name (must include extension)</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Flight_Tickets_Summer_2026.pdf"
                              value={newFileForm.name}
                              onChange={(e) => setNewFileForm(p => ({ ...p, name: e.target.value }))}
                              className="w-full px-3 py-2 bg-white border rounded-lg"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="font-semibold text-slate-600">Category Type</label>
                              <select
                                value={newFileForm.category}
                                onChange={(e) => setNewFileForm(p => ({ ...p, category: e.target.value }))}
                                className="w-full px-3 py-2 bg-white border rounded-lg"
                              >
                                <option value="document">Document</option>
                                <option value="image">Image</option>
                                <option value="video">Video</option>
                                <option value="audio">Audio</option>
                                <option value="apk">APK</option>
                              </select>
                            </div>

                            <div className="space-y-1">
                              <label className="font-semibold text-slate-600">File Size (MB)</label>
                              <input
                                type="number"
                                required
                                placeholder="e.g. 14.5"
                                value={newFileForm.sizeMB}
                                onChange={(e) => setNewFileForm(p => ({ ...p, sizeMB: e.target.value }))}
                                className="w-full px-3 py-2 bg-white border rounded-lg"
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="font-semibold text-slate-600">Destination Folder</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Documents/Personal"
                              value={newFileForm.folder}
                              onChange={(e) => setNewFileForm(p => ({ ...p, folder: e.target.value }))}
                              className="w-full px-3 py-2 bg-white border rounded-lg"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="font-semibold text-slate-600">AI Semantic Metadata Description</label>
                            <textarea
                              rows={2}
                              placeholder="e.g. Signed flight passes for Cairo Egypt trip with John on flight LH235."
                              value={newFileForm.description}
                              onChange={(e) => setNewFileForm(p => ({ ...p, description: e.target.value }))}
                              className="w-full px-3 py-2 bg-white border rounded-lg"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2 bg-slate-950 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors"
                        >
                          Synthesize mock file into Smartphone
                        </button>
                      </form>
                    )}

                    {/* ACTIVE CATEGORY SHOWCASE FILTER */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-500 uppercase tracking-widest">Active filtered category view</span>
                        {categoryFilter !== 'all' && (
                          <button onClick={() => setCategoryFilter('all')} className="text-blue-600 font-bold hover:underline">
                            Show All Files
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {[
                          { val: 'all', lbl: 'All' },
                          { val: 'image', lbl: 'Photos' },
                          { val: 'video', lbl: 'Videos' },
                          { val: 'document', lbl: 'Documents' },
                          { val: 'audio', lbl: 'Music' },
                          { val: 'apk', lbl: 'APKs' },
                          { val: 'archive', lbl: 'Archives' },
                          { val: 'locked', lbl: '🔐 Secure Vault' }
                        ].map((cat) => (
                          <button
                            key={cat.val}
                            onClick={() => setCategoryFilter(cat.val)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold select-none transition-all ${categoryFilter === cat.val ? 'bg-blue-600 text-white' : 'bg-slate-100 border text-slate-600 hover:bg-slate-200'}`}
                          >
                            {cat.lbl}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* CATEGORY RESULTS CONTAINER GRID */}
                    <div className="space-y-3">
                      {files
                        .filter(f => {
                          if (categoryFilter === 'all') return true;
                          if (categoryFilter === 'locked') return f.isLocked;
                          return f.category === categoryFilter;
                        })
                        .map((file) => (
                          <div
                            key={file.id}
                            onClick={() => verifySecureVaultAccess(file)}
                            className="p-3.5 bg-white hover:bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between cursor-pointer transition-all group hover:border-slate-200"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className={`p-2 rounded-xl text-slate-600 font-bold ${getFileCategoryColor(file.category)}`}>
                                {getFileCategoryIcon(file.category)}
                              </div>
                              <div className="text-left min-w-0">
                                <h5 className="font-bold text-slate-900 text-xs truncate break-all group-hover:text-blue-600 transition-colors">
                                  {file.name}
                                </h5>
                                <span className="text-[10px] text-slate-400 block mt-0.5">
                                  {file.folder} • {formatBytes(file.size)}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {file.isLocked && (
                                <Lock className="w-3.5 h-3.5 text-rose-500" />
                              )}
                              {file.isFavorite && (
                                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                              )}
                              <ChevronRight className="w-4 h-4 text-slate-400" />
                            </div>
                          </div>
                        ))}

                      {files.filter(f => {
                        if (categoryFilter === 'all') return true;
                        if (categoryFilter === 'locked') return f.isLocked;
                        return f.category === categoryFilter;
                      }).length === 0 && (
                        <p className="text-xs text-center text-slate-400 py-12">No files cataloged under the &quot;{categoryFilter}&quot; group.</p>
                      )}
                    </div>
                  </div>
                )}

                {/* 4. STORAGE ANALYTICS TAB */}
                {activeTab === 'storage' && (
                  <StorageAnalysis 
                    files={files} 
                    onRefresh={loadFiles} 
                    onFileSelect={(f) => verifySecureVaultAccess(f)} 
                  />
                )}

                {/* 5. USER PROFILE & SETTINGS TAB */}
                {activeTab === 'profile' && (
                  <div className="space-y-6 text-left">
                    {/* Upper profile widget card */}
                    <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 p-6 rounded-3xl text-white text-center space-y-3 relative overflow-hidden border border-indigo-500/10">
                      <div className="absolute top-2 right-2 flex gap-1 font-mono text-[8px] tracking-wider text-slate-400 bg-black px-2 py-0.5 rounded">
                        <span>SYS API: OK</span>
                      </div>
                      
                      <div className="w-20 h-20 bg-slate-800 rounded-full mx-auto border-4 border-indigo-400/20 shadow-xl flex items-center justify-center font-bold text-2xl relative">
                        {profile.isPremium ? (
                          <div className="w-full h-full rounded-full border-2 border-amber-400 flex items-center justify-center text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-300">
                            M
                          </div>
                        ) : "M"}
                        
                        {profile.isPremium && (
                          <div className="absolute bottom-0 right-0 bg-amber-500 text-slate-950 p-1 rounded-full shadow-lg border-2 border-slate-950">
                            <Award className="w-3 h-3 text-slate-950 fill-slate-950" />
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <h4 className="font-extrabold text-white text-base leading-tight">{profile.name}</h4>
                        <p className="text-xs text-slate-400 font-mono">mubareeq@gmail.com</p>
                      </div>

                      {/* Upgrade Banner state */}
                      <button
                        onClick={() => setProfile(p => ({ ...p, isPremium: !p.isPremium }))}
                        className={`inline-block text-xs px-4 py-1.5 rounded-full font-bold transition-all ${profile.isPremium ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-black' : 'bg-white/10 text-white hover:bg-white/20'}`}
                      >
                        {profile.isPremium ? "✦ Unlimited Premium Active" : "✦ Go Premium for Unlimited Vault"}
                      </button>
                    </div>

                    {/* Secondary system config rows */}
                    <div className="space-y-3">
                      <h4 className="font-bold text-slate-950 text-xs uppercase tracking-wider block">System Settings</h4>
                      
                      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden divide-y divide-slate-50 text-slate-800">
                        <div className="p-4 flex items-center justify-between text-sm">
                          <div>
                            <span className="font-bold text-slate-900 block text-xs">Simulated Dark Mode UI</span>
                            <span className="text-[10px] text-slate-500">Enable high contrast night interface</span>
                          </div>
                          <div className="w-10 h-6 bg-slate-200 rounded-full p-1 cursor-pointer flex justify-start">
                            <div className="w-4 h-4 bg-white rounded-full p-0.5 shadow-sm"></div>
                          </div>
                        </div>

                        <div className="p-4 flex items-center justify-between text-sm">
                          <div>
                            <span className="font-bold text-slate-900 block text-xs">Global Index Language</span>
                            <span className="text-[10px] text-slate-500">English Language pre-loaded on device</span>
                          </div>
                          <span className="text-xs text-slate-400 font-bold">English (US)</span>
                        </div>

                        <div className="p-4 flex items-center justify-between text-sm">
                          <div>
                            <span className="font-bold text-slate-900 block text-xs">Storage Cloud Backup Synchronization</span>
                            <span className="text-[10px] text-slate-500">Backup metadata safe on external servers</span>
                          </div>
                          <div className="w-10 h-6 bg-blue-600 rounded-full p-1 cursor-pointer flex justify-end">
                            <div className="w-4 h-4 bg-white rounded-full p-0.5 shadow-sm"></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Developer details documentation info */}
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2 text-xs">
                      <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                        <HelpCircle className="w-4 h-4 text-slate-500" />
                        <span>About FindIt Mobile Indexer</span>
                      </h5>
                      <p className="text-slate-500 leading-relaxed text-[11px]">
                        FindIt is an sandbox simulation utilizing an Express Node system API proxying model request content through standard model calls in a hosted container. Under biometric lock restrictions, metadata stays protected at all stages.
                      </p>
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* UNLOCKED PIN POPUP OVERLAY */}
            {securePinAttemptFile && (
              <div className="absolute inset-0 bg-slate-950/95 z-50 flex items-center justify-center p-6 text-white text-center">
                <div className="w-full max-w-xs space-y-6">
                  {/* Lock badge header */}
                  <div className="space-y-2">
                    <div className="w-14 h-14 bg-rose-500/20 rounded-full flex items-center justify-center text-rose-500 mx-auto border border-rose-500/20">
                      <LockKeyhole className="w-7 h-7" />
                    </div>
                    <h4 className="font-bold text-lg text-white">Biometric Vault Secure Guard</h4>
                    <p className="text-xs text-slate-400">
                      The file <span className="text-rose-400 font-mono break-all">{securePinAttemptFile.name}</span> is protected inside the secure Vault.
                    </p>
                  </div>

                  {/* Input visual dots display */}
                  <div className="space-y-2">
                    <div className="flex justify-center gap-4 py-2">
                      {[1, 2, 3, 4].map((dotIndex) => (
                        <div
                          key={dotIndex}
                          className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${vaultInputPin.length >= dotIndex ? 'bg-cyan-400 border-cyan-400 shadow-md ring-2 ring-cyan-500/30' : 'border-slate-700 bg-transparent'}`}
                        />
                      ))}
                    </div>
                    {vaultError ? (
                      <p className="text-rose-500 text-xs font-bold animate-pulse">{vaultError}</p>
                    ) : (
                      <p className="text-[10px] text-slate-500 font-mono">Input Default PIN Code standard: <span className="text-cyan-400 font-bold">1234</span></p>
                    )}
                  </div>

                  {/* Keypad custom controller */}
                  <div className="grid grid-cols-3 gap-3 max-w-[240px] mx-auto">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((keyDigit) => (
                      <button
                        key={keyDigit}
                        onClick={() => {
                          if (vaultInputPin.length < 4) {
                            setVaultInputPin(p => p + keyDigit);
                          }
                        }}
                        className="py-3.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-xl text-sm font-extrabold text-white transition-all active:scale-95"
                      >
                        {keyDigit}
                      </button>
                    ))}
                    
                    <button
                      onClick={() => setVaultInputPin('')}
                      className="py-3.5 text-xs text-slate-400 hover:text-white font-medium"
                    >
                      Clear
                    </button>
                    
                    <button
                      onClick={() => {
                        if (vaultInputPin.length < 4) {
                          setVaultInputPin(p => p + '0');
                        }
                      }}
                      className="py-3.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-xl text-sm font-extrabold text-white transition-all"
                    >
                      0
                    </button>

                    <button
                      onClick={() => setVaultInputPin(p => p.slice(0, -1))}
                      className="py-3.5 text-xs text-slate-400 hover:text-white font-medium"
                    >
                      Del
                    </button>
                  </div>

                  {/* Pin confirmation submit */}
                  <div className="pt-2 flex gap-3">
                    <button
                      onClick={() => setSecurePinAttemptFile(null)}
                      className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold text-slate-300 transition-colors"
                    >
                      Cancel Search
                    </button>
                    
                    <button
                      disabled={vaultInputPin.length < 4}
                      onClick={submitPinCode}
                      className="flex-1 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-xl text-xs font-extrabold transition-all disabled:opacity-50"
                    >
                      Confirm PIN
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* FIXED BOTTOM NAVIGATION BAR TAB CONTROL */}
            {currentStep === 'main' && (
              <div className="h-16 bg-white border-t border-slate-100 flex items-center justify-between px-6 shrink-0 z-30 relative shadow-inner">
                {[
                  { id: 'home', label: "Home", icon: <Compass className="w-5 h-5" /> },
                  { id: 'search', label: "Search", icon: <Search className="w-5 h-5" /> },
                  { id: 'categories', label: "Categories", icon: <FolderInput className="w-5 h-5" /> },
                  { id: 'storage', label: "Storage", icon: <HardDrive className="w-5 h-5" /> },
                  { id: 'profile', label: "Profile", icon: <User className="w-5 h-5" /> }
                ].map((tabItem) => (
                  <button
                    key={tabItem.id}
                    onClick={() => setActiveTab(tabItem.id as AppState['activeTab'])}
                    className={`flex flex-col items-center justify-center p-1.5 transition-all text-xs focus:outline-none ${activeTab === tabItem.id ? 'text-blue-600 font-extrabold scale-110' : 'text-slate-400 hover:text-slate-600 font-medium'}`}
                  >
                    {tabItem.icon}
                    <span className="text-[10px] mt-0.5 block">{tabItem.label}</span>
                  </button>
                ))}
              </div>
            )}

            {/* FLOATING RECOMMENDATION BUBBLE ACCORDING TO RECOM’S */}
            {currentStep === 'main' && activeTab !== 'search' && (
              <div className="absolute bottom-20 right-4 z-40 text-right">
                {isBubbleOpen && (
                  <div className="bg-slate-950 p-4 rounded-2xl text-white shadow-2xl border border-slate-800 max-w-[220px] mb-2 animate-fadeIn text-left space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-[10px] font-bold text-cyan-400 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> FindIt Bubble
                      </span>
                      <button onClick={() => setIsBubbleOpen(false)} className="text-slate-500 hover:text-white">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    
                    <span className="text-[10px] text-slate-400 block leading-normal">
                      Quick semantic parser bubble context. Search from anywhere!
                    </span>

                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="Type keywords..."
                        value={bubbleSearchText}
                        onChange={(e) => setBubbleSearchText(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 text-xs p-1.5 rounded text-white"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            setSearchQuery(bubbleSearchText);
                            setActiveTab('search');
                            triggerSearch(bubbleSearchText);
                            setIsBubbleOpen(false);
                            setBubbleSearchText('');
                          }
                        }}
                      />
                    </div>
                  </div>
                )}
                
                <button
                  onClick={() => setIsBubbleOpen(!isBubbleOpen)}
                  className="w-12 h-12 bg-gradient-to-tr from-blue-600 to-cyan-500 text-white rounded-full flex items-center justify-center shadow-lg active:scale-95 hover:shadow-cyan-500/10 transition-all border border-white/20"
                  title="Universal AI Quick Search Bubble"
                >
                  <Sparkles className="w-5 h-5 text-white" />
                </button>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* DETAILED ACTIVE METADATA PREVIEW MODAL FRAME */}
      {selectedFile && (
        <FileDetailsModal 
          file={selectedFile} 
          onClose={() => setSelectedFile(null)} 
          onActionComplete={() => {
            setSelectedFile(null);
            loadFiles();
          }} 
        />
      )}

    </div>
  );
}
