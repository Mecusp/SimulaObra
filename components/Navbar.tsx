import React, { useState, useRef, useEffect } from 'react';
import { Home, Trees, Grid, Sparkles, FolderOpen, Save, Settings, User, LogIn, LogOut, LayoutDashboard, Hammer, MapPin, ChevronDown, Check } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userTokens: number;
  session?: any;
  onLoginClick?: () => void;
  onLogoutClick?: () => void;
  onSaveClick?: () => void;
  onOpenClick?: () => void;
  onSettingsClick?: () => void;
  onRequestCredits?: () => void;

  // New Props for Quick Settings
  finishingStandard: number;
  onUpdateFinishing: (val: number) => void;
  selectedState: number;
  onUpdateState: (val: number) => void;
}

const Navbar: React.FC<NavbarProps> = ({
  activeTab, setActiveTab, userTokens, session,
  onLoginClick, onLogoutClick, onSaveClick, onOpenClick, onSettingsClick, onRequestCredits,
  finishingStandard, onUpdateFinishing, selectedState, onUpdateState
}) => {

  const [isFinishesOpen, setIsFinishesOpen] = useState(false);
  const finishesRef = useRef<HTMLDivElement>(null);

  const [isStateOpen, setIsStateOpen] = useState(false);
  const stateRef = useRef<HTMLDivElement>(null);

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (finishesRef.current && !finishesRef.current.contains(event.target as Node)) {
        setIsFinishesOpen(false);
      }
      if (stateRef.current && !stateRef.current.contains(event.target as Node)) {
        setIsStateOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const tabs = [
    { id: 'casa', label: 'Casa', icon: Home },
    { id: 'exterior', label: 'Exterior', icon: Trees },
    { id: 'extras', label: 'Extras', icon: Grid },
  ];

  const states = [
    { val: 1.077, label: 'AC' },
    { val: 0.870, label: 'AL' },
    { val: 0.967, label: 'AP' },
    { val: 0.957, label: 'AM' },
    { val: 0.877, label: 'BA' },
    { val: 0.901, label: 'CE' },
    { val: 0.974, label: 'DF' },
    { val: 0.884, label: 'ES' },
    { val: 0.934, label: 'GO' },
    { val: 0.922, label: 'MA' },
    { val: 1.006, label: 'MT' },
    { val: 0.921, label: 'MS' },
    { val: 0.887, label: 'MG' },
    { val: 0.967, label: 'PA' },
    { val: 0.929, label: 'PB' },
    { val: 1.029, label: 'PR' },
    { val: 0.847, label: 'PE' },
    { val: 0.893, label: 'PI' },
    { val: 1.045, label: 'RJ' },
    { val: 0.884, label: 'RN' },
    { val: 0.949, label: 'RS' },
    { val: 1.054, label: 'RO' },
    { val: 1.032, label: 'RR' },
    { val: 1.073, label: 'SC' },
    { val: 1.000, label: 'SP' },
    { val: 0.845, label: 'SE' },
    { val: 0.978, label: 'TO' },
  ].sort((a, b) => a.label.localeCompare(b.label));

  const currentStateLabel = states.find(s => Math.abs(s.val - selectedState) < 0.0001)?.label || 'SP';

  return (
    <nav className="h-16 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between px-4 z-[100] shrink-0 select-none shadow-2xl relative">

      {/* --- LEFT: BRAND & QUICK SETTINGS --- */}
      <div className="flex items-center gap-6">
        {/* BRAND */}
        <div className="flex items-center gap-2 pr-4 border-r border-zinc-800">
          <div className="bg-gradient-to-br from-primary-600 to-indigo-600 rounded-lg p-1.5 shadow-lg shadow-primary-500/20">
            <LayoutDashboard size={20} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight text-white hidden xl:block">
            Simula<span className="text-primary-400">Obra</span>
          </span>
        </div>

        {/* QUICK SETTINGS GROUP: ACABAMENTOS & ESTADO */}
        <div className="flex items-center gap-3">

          {/* 1. ACABAMENTOS (Dropdown) */}
          <div className="relative" ref={finishesRef}>
            <button
              onClick={() => setIsFinishesOpen(!isFinishesOpen)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all border ${isFinishesOpen
                ? 'bg-zinc-800 text-white border-zinc-700'
                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                }`}
            >
              <Hammer size={14} />
              <span className="hidden lg:inline">Acabamento</span>
              <ChevronDown size={12} className={`transition-transform ${isFinishesOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* DROPDOWN PANEL */}
            {isFinishesOpen && (
              <div className="absolute top-full left-0 mt-3 w-72 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl p-4 z-[100] animate-in slide-in-from-top-2 fade-in duration-200 ring-1 ring-black/50">
                {/* Header */}
                <div className="flex justify-between items-center mb-4 pb-2 border-b border-zinc-800">
                  <div className="flex items-center gap-2 text-white font-semibold text-sm">
                    <Hammer size={14} className="text-primary-500" />
                    <span>Padrão de Acabamento</span>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded">
                    {(finishingStandard || 0.318).toFixed(3)}
                  </span>
                </div>

                {/* Slider */}
                <div className="relative py-2">
                  <input
                    type="range"
                    min="0.318"
                    max="0.380"
                    step="0.001"
                    value={finishingStandard || 0.318}
                    onChange={(e) => onUpdateFinishing(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-primary-500 hover:accent-primary-400 focus:outline-none"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-500 mt-2 font-medium uppercase tracking-wider">
                    <span>Simples</span>
                    <span className="text-zinc-400">Médio</span>
                    <span>Luxo</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 2. ESTADO (Custom Dropdown) */}
          <div className="relative" ref={stateRef}>
            <button
              onClick={() => setIsStateOpen(!isStateOpen)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all border min-w-[90px] justify-between ${isStateOpen
                ? 'bg-zinc-800 text-white border-zinc-700'
                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                }`}
            >
              <div className="flex items-center gap-2">
                <MapPin size={14} />
                <span>{currentStateLabel}</span>
              </div>
              <ChevronDown size={12} className={`transition-transform ${isStateOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* CUSTOM DROPDOWN LIST */}
            {isStateOpen && (
              <div className="absolute top-full left-0 mt-3 w-40 max-h-80 overflow-y-auto bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl z-[100] animate-in slide-in-from-top-2 fade-in duration-200 ring-1 ring-black/50 custom-scrollbar">
                <div className="sticky top-0 bg-zinc-950/95 backdrop-blur-sm border-b border-zinc-800 px-3 py-2 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                  Selecione UF
                </div>
                <div className="p-1.5 space-y-0.5">
                  {states.map((state) => {
                    const isSelected = Math.abs(state.val - selectedState) < 0.0001;
                    return (
                      <button
                        key={state.label}
                        onClick={() => {
                          onUpdateState(state.val);
                          setIsStateOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors ${isSelected
                          ? 'bg-primary-600 text-white font-bold'
                          : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                          }`}
                      >
                        <span>{state.label}</span>
                        {isSelected && <Check size={12} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* --- CENTER: TABS --- */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="flex items-center bg-zinc-900 p-1 rounded-xl border border-zinc-800 shadow-inner">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all duration-300 ${isActive
                  ? 'bg-zinc-800 text-white shadow-sm ring-1 ring-zinc-700'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
                  }`}
              >
                <Icon size={16} className={isActive ? "text-primary-400" : ""} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* --- RIGHT: ACTIONS & CREDITS --- */}
      <div className="flex items-center gap-4">

        {/* FEATURE ACTIONS */}
        <div className="flex items-center gap-1 bg-zinc-900/50 rounded-lg p-1 border border-zinc-800/50">
          <button
            onClick={onSaveClick}
            className="p-2 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            title="Salvar Projeto"
          >
            <Save size={18} />
          </button>
          <button
            onClick={onOpenClick}
            className="p-2 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            title="Abrir Projeto"
          >
            <FolderOpen size={18} />
          </button>
        </div>

        {/* CREDITS DISPLAY (LINEAR & PILL) */}
        <button
          onClick={onRequestCredits}
          className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all active:scale-95 group relative shadow-lg overflow-hidden ${userTokens <= 0
            ? 'bg-red-500/10 border-red-500/50 text-red-200 animate-pulse hover:bg-red-500/20'
            : 'bg-amber-500/5 border-amber-500/20 text-amber-200 hover:bg-amber-500/20 hover:border-amber-500/40'
            }`}
        >
          {userTokens <= 0 && <div className="absolute inset-0 bg-red-500/20 animate-ping opacity-20 rounded-full" />}

          <Sparkles size={14} className={userTokens <= 0 ? "text-red-400" : "text-amber-400"} fill={userTokens > 0 ? "currentColor" : "none"} />

          <div className="flex items-center gap-1.5 leading-none">
            <span className="text-[10px] font-bold opacity-80 uppercase tracking-widest mt-px">Créditos:</span>
            <span className={`text-sm font-bold font-mono ${userTokens <= 0 ? 'text-red-100' : 'text-amber-100'}`}>
              {Math.floor(userTokens).toLocaleString()}
            </span>
          </div>
        </button>

        {/* USER & SETTINGS */}
        <div className="flex items-center gap-3 pl-3 border-l border-zinc-800">


          {session ? (
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className={`w-9 h-9 rounded-full bg-gradient-to-tr from-zinc-800 to-zinc-700 border flex items-center justify-center text-zinc-300 transition-all shadow-md overflow-hidden ${isProfileOpen ? 'border-primary-500 ring-2 ring-primary-500/20 text-white' : 'border-zinc-600 hover:text-white hover:border-zinc-500'}`}
              >
                {/* Fallback to User Icon if no avatar_url (assuming session.user.user_metadata.avatar_url exists or just generic) */}
                <User size={16} />
              </button>

              {/* PROFILE DROPDOWN */}
              {isProfileOpen && (
                <div className="absolute top-full right-0 mt-3 w-80 bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl z-[100] animate-in slide-in-from-top-2 fade-in duration-200 ring-1 ring-black/50 overflow-hidden text-left">

                  {/* User Info Header */}
                  <div className="p-5 border-b border-zinc-800 bg-zinc-950/50">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400">
                        <User size={24} />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <h4 className="text-white font-bold truncate text-sm">
                          {session.user.user_metadata?.full_name || "Usuário"}
                        </h4>
                        <p className="text-zinc-500 text-xs truncate font-mono">
                          {session.user.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Stats / Usage Section */}
                  <div className="p-5 space-y-5">

                    {/* PLAN BADGE */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-zinc-400 font-medium uppercase tracking-wider">Seu Plano</span>
                      <span className={`text-xs px-2 py-0.5 rounded border ${userTokens > 5000 ? 'bg-primary-500/10 border-primary-500/30 text-primary-300' : 'bg-zinc-800 border-zinc-700 text-zinc-400'}`}>
                        {userTokens > 5000 ? 'PRO PLAN' : 'FREE TIER'}
                      </span>
                    </div>

                    {/* DATA USAGE (Simulated Project Limits) */}
                    <div className="space-y-2">
                      {(() => {
                        const isPro = userTokens > 5000;
                        const maxStorage = isPro ? 20 : 1; // GB
                        const maxStorageMB = maxStorage * 1024;
                        // Simulate usage based on "used" percentage look
                        // Free: uses ~80% of 1GB -> 800MB
                        // Pro: uses ~20% of 20GB -> 4GB
                        const usedMB = isPro ? 4250 : 850;
                        const usedGB = usedMB / 1024;

                        const percentage = (usedMB / maxStorageMB) * 100;

                        const displayUsed = isPro ? `${usedGB.toFixed(1)} GB` : `${usedMB} MB`;
                        const displayMax = `${maxStorage} GB`;

                        return (
                          <>
                            <div className="flex justify-between text-xs text-zinc-400">
                              <span>Armazenamento</span>
                              <span className="font-mono text-[10px]">{displayUsed} / {displayMax}</span>
                            </div>
                            <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-1000 ${isPro ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <p className="text-[10px] text-zinc-600 leading-tight">
                              {isPro
                                ? "Você tem 15.8 GB livres para novos projetos."
                                : "Atualize para o plano PRO e tenha 20x mais espaço."}
                            </p>
                          </>
                        );
                      })()}
                    </div>

                  </div>

                  {/* Actions Footer */}
                  <div className="p-2 border-t border-zinc-800 bg-zinc-950/30 gap-1 flex flex-col">
                    <button
                      onClick={() => {
                        if (onRequestCredits) onRequestCredits();
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors text-left"
                    >
                      <Sparkles size={14} className="text-primary-500" />
                      Gerenciar Plano
                    </button>

                    <button
                      onClick={onLogoutClick}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-left"
                    >
                      <LogOut size={14} />
                      Sair do Sistema
                    </button>
                  </div>

                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onLoginClick}
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all shadow-lg shadow-primary-500/20"
            >
              Entrar
            </button>
          )}
        </div>

      </div>
    </nav>
  );
};

export default Navbar;