import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import SidebarRight from './components/SidebarRight';
import BottomDrawer from './components/BottomDrawer';
import CanvasStage from './components/CanvasStage';
import CalculationReport from './components/CalculationReport'; // NEW
import PDFUploader from './components/PDFUploader';
import { Shape, ShapeType, CalculationInput, ToolMode, CalibrationData, AppStep, CUBFactors, DrawMode } from './types';
import { useOdecamLogic } from './hooks/useOdecamLogic';
import { Settings, CheckCircle2, RotateCcw, Ruler, ArrowRight, FolderOpen } from 'lucide-react';

import { supabase } from './lib/supabase'; // NEW
import { AuthModal } from './components/AuthModal';
import { ProjectListModal } from './components/ProjectListModal'; // NEW
import { LandingPage } from './components/LandingPage'; // NEW

import ScaleModal from './components/ScaleModal'; // NEW
import CreditsModal from './components/CreditsModal'; // NEW
import PlanningModal from './components/PlanningModal'; // NEW
import PlanningSalesModal from './components/PlanningSalesModal'; // NEW STATE
import { ModeSelection } from './components/ModeSelection';
import { SimplifiedMode } from './components/SimplifiedMode';
import { AppMode } from './types';

function App() {
    // --- APP FLOW STATE ---
    const [appStep, setAppStep] = useState<AppStep>('UPLOAD');
    const [appMode, setAppMode] = useState<AppMode | null>(null);

    // --- CORE DATA ---
    const [activeTab, setActiveTab] = useState('casa');
    const [shapes, setShapes] = useState<Shape[]>([]);
    const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);

    // AUTH STATE
    const [session, setSession] = useState<any>(null);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false); // Kept for edge cases, but Landing handles initial
    const [isProjectListOpen, setIsProjectListOpen] = useState(false);

    const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);

    // SCALE MODAL STATE
    const [isScaleModalOpen, setIsScaleModalOpen] = useState(false);
    const [tempScalePixels, setTempScalePixels] = useState(0);
    const [isCreditsModalOpen, setIsCreditsModalOpen] = useState(false);
    const [isPlanningModalOpen, setIsPlanningModalOpen] = useState(false); // NEW STATE
    const [isSalesModalOpen, setIsSalesModalOpen] = useState(false); // NEW STATE

    // TOKEN ECONOMY STATE
    // Initialize from SessionStorage (Demo) initially, but will be overwritten by DB if logged in
    const [userTokens, setUserTokens] = useState<number>(() => {
        const saved = sessionStorage.getItem('odecam_tokens');
        return saved ? parseFloat(saved) : 1000; // CHANGED to 1000
    });

    // THEME STATE


    const prevTotalRef = React.useRef<number>(0);

    // AUTH LISTENER
    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            if (session) fetchProfile(session.user.id);
        });

        // Listen for changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            if (session) {
                fetchProfile(session.user.id);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    // FETCH PROFILE TOKENS
    const fetchProfile = async (userId: string) => {
        const { data, error } = await supabase
            .from('profiles')
            .select('tokens')
            .eq('id', userId)
            .single();

        if (data) {
            setUserTokens(data.tokens); // Sync local state with DB
        }
    };

    // SYNC TOKENS TO DB OR LOCAL
    const handleTokenChange = async (newTokens: number) => {
        setUserTokens(newTokens);

        // 1. Save to Session (Always for resilience)
        sessionStorage.setItem('odecam_tokens', newTokens.toString());

        // 2. If logged in, Save to DB
        if (session) {
            const { error } = await supabase
                .from('profiles')
                .update({ tokens: Math.floor(newTokens) })
                .eq('id', session.user.id);

            if (error) console.error("Error syncing tokens:", error);
        }
    };

    // --- CONFIGURATION ---
    const [calcInput, setCalcInput] = useState<CalculationInput>({
        appMode: 'advanced', // Default
        // Configurações Gerais (Settings Modal)
        estadoFator: 1.0, // SP Base

        // Contadores
        qtdCozinhas: 0, qtdBanheiros: 0, qtdLavabos: 0,
        padraoAcabamento: 0.318,
        acabamentoPintura: 'normal',
        acabamentoEletrica: 'medio',
        acabamentoGesso: 'nao',
        acabamentoMetais: 'medio',
        valorPiso: 70,
        acabamentoBancada: 'granito',
        acabamentoEsquadria: 'normal',
        // Exterior Defaults (Based on Original Logic)
        areaTerreno: 250,
        topografia: 'plano',
        tipoMuro: 'alvenaria',
        incluirPortao: false,
        beiralArea: undefined, // undefined means use auto-calc
        tipoPaisagismo: 'basico',
        tipoPiscina: 'vinil',
        aquecimentoPiscina: false,
        // Projects (Defaults from Legacy)
        hasTopography: true,
        hasArchitectural: true,
        hasInteriors: true,
        interiorsCount: 10,
        hasSondagem: true,
        // sondagemHoles removed (fixed internal)
        hasStructural: true,
        hasElectrical: true,
        hasHydraulic: true,
        hasBankEngineering: false,
        hasLegalFees: true,

        // Extras
        aquecimentoSolar: false,
        tipoSolar: 'prep',
        fotovoltaica: false,
        infraArCondicionado: false,
        qtdPontosAr: 4,

        marcenaria: false,
        padraoMarcenaria: 'medio',

        paisagismo: false,

        limpezaFinal: false,
        documentacaoObra: false,
        engenheiroObra: false,

        // Mobilia
        furnitureCounts: {
            kitchen: 1, gourmet: 0, living: 0, dining: 0,
            laundry: 0, pantry: 0, bedroom: 0, closet: 0,
            linen: 0, bathroom: 0, lavabo: 0, office: 0
        },

        // Board Arrays
        boardProjects: [],
        boardExtras: []
    });

    const [cubFactors, setCubFactors] = useState<CUBFactors>({
        GAR: 0.60, PAD: 1.0, ALTO: 1.25, SUP: 1.20,
        PINTURA_ALTO: 0.007, ELETRICA_ALTO: 0.010, GESSO_COM: 0.023, BANCADA_QUARTZO: 0.260,
        FAC_SIMPLES: 0.05, FAC_NORMAL: 0.15, FAC_SOFISTICADA: 0.35,
        ESQ_MEDIO: 0.14, ESQ_AMPLO: 0.22,
        ALVENARIA_ESTRUTURAL: 0.95, FUNDACAO_PCT: 0.02,
        PROJ_ARQ: 0.02, PROJ_COMP: 0.007
    });

    // --- UI STATES ---
    const [leftCollapsed, setLeftCollapsed] = useState(false); // DEFAULT OPEN

    const [rightCollapsed, setRightCollapsed] = useState(false); // DEFAULT OPEN
    const [showReport, setShowReport] = useState(false); // NEW

    // --- CANVAS & TOOLS ---
    const [bgImage, setBgImage] = useState<string | null>(null);
    const [tool, setTool] = useState<ToolMode>('select');
    const [activeShapeType, setActiveShapeType] = useState<ShapeType>('standard');
    const [activeDrawMode, setActiveDrawMode] = useState<DrawMode>('polygon');

    // --- SCALING ---
    const [scaleData, setScaleData] = useState<CalibrationData>({ scale: 20, isCalibrated: false });

    // Visibility Toggles (Hidden Groups)
    const [hiddenGroups, setHiddenGroups] = useState<string[]>([]);

    // Derived State
    const isImageLoaded = !!bgImage;

    // --- AI REPORT STATE ---
    const [snapshotImage, setSnapshotImage] = useState<string | null>(null);
    const [aiReportContent, setAiReportContent] = useState<string | null>(null);
    const [isGeneratingAI, setIsGeneratingAI] = useState(false);
    const [snapshotTrigger, setSnapshotTrigger] = useState(0);
    const [forceShowAll, setForceShowAll] = useState(false);
    const [isUploaderVisible, setIsUploaderVisible] = useState(false); // NEW STATE for Start Screen Navigation

    // --- PROJECT STATE ---
    const [projectName, setProjectName] = useState("Meu Projeto");

    // --- LOGIC HOOK ---
    const results = useOdecamLogic(calcInput, shapes, scaleData.scale, cubFactors);

    // TOKEN MONITORING LOGIC
    useEffect(() => {
        const currentTotal = results.totalGeral;
        const prevTotal = prevTotalRef.current;

        if (currentTotal > prevTotal) {
            const diff = currentTotal - prevTotal;
            const cost = diff / 1000; // 1 Token per 1000 Reais
            if (cost > 0) {
                // USE NEW HANDLER Instead of setUserTokens direct
                handleTokenChange(Math.max(0, userTokens - cost));
            }
        }

        // Update ref for next cycle
        prevTotalRef.current = currentTotal;
    }, [results.totalGeral]);

    // --- HANDLERS ---

    const handleCalibrateFinish = (pixels: number) => {
        setTempScalePixels(pixels);
        setIsScaleModalOpen(true);
    };

    const handleScaleConfirm = (meters: number) => {
        const newScale = tempScalePixels / meters;
        setScaleData({ scale: newScale, isCalibrated: true });
        setIsScaleModalOpen(false);
        setTool('select');
    };

    const handleImageUpload = (imgData: string) => {
        setBgImage(imgData);
        setAppStep('READY');
        setTool('scale');
        setScaleData({ scale: 20, isCalibrated: false }); // Reset scale to default/uncalibrated
    };

    const handleValidateNewShape = (shape: Shape): boolean => {
        // 1. Basic Token Check
        if (userTokens <= 0) {
            alert("⚠️ Seu saldo de tokens acabou! Adquira mais para continuar simulando.");
            return false;
        }

        // 2. High Cost/Area Check
        if (shape.drawMode !== 'icon' && shape.points && shape.points.length > 2) {
            // Calculate Area in Meters
            // (Simplified Area Calc - standard shoelace formula is in CanvasStage, but we need rough estimate here or rely on passed area)
            // Ideally, CanvasStage should pass the calculated area.
            // For now, let's assume CanvasStage passes the area in the shape object (we might need to add it to Shape type)
            // ACTUALLY: Let's calculate it here roughly or demand CanvasStage to pass it.
            // ... Wait, let's just use the fact that large shapes = high cost.

            // BETTER: CanvasStage calls this validation. We can trust CanvasStage to calculate area.
            // But validation signature is (shape: Shape) -> boolean. The shape object has points.
            // We can re-calculate area if we import the logic, OR update the signature.
        }

        return true;
    };

    // UPDATE: Redefining the validation to accept area/cost directly would be cleaner, but let's stick to the callback prop.
    // Let's implement the Cost Check inside CanvasStage directly? No, App.tsx owns the business logic (tokens/cost factors).
    // Let's Add `onValidateNewShape` to Canvas below.

    const handleValidateShapeCreation = (areaM2: number): boolean => {
        if (userTokens <= 0) {
            setIsCreditsModalOpen(true); // Open "Freemium Nudge" Modal
            return false; // Block creation
        }

        // ESTIMATE COST (Approximation based on active Shape Type)
        // We don't have the exact cost here without recalculating everything, but we can check Area for now.
        // Or assume a generic heavy cost factor like 2500 BRL/m2 for check.
        const estCost = areaM2 * 2000;

        return true;
    };

    const handleRequestCredits = () => {
        setIsCreditsModalOpen(true);
    };

    const toggleGroupVisibility = (group: string) => {
        setHiddenGroups(prev => prev.includes(group) ? prev.filter(g => g !== group) : [...prev, group]);
    };

    const handleAddShape = (type: ShapeType, drawMode: DrawMode) => {
        // Enforce Token Limit
        if (userTokens <= 0) {
            alert("Saldo de tokens insuficiente para simular este item.");
            return;
        }

        // Enforce Single Instance Limits
        if (type === 'earthwork' && shapes.some(s => s.type === 'earthwork')) {
            alert("Apenas uma Movimentação de Terra é permitida por projeto.");
            return;
        }

        setActiveShapeType(type);
        setActiveDrawMode(drawMode);
        setTool(drawMode === 'icon' ? 'icon_stamp' : (drawMode === 'line' ? 'line_pen' : 'pen'));
    };

    const handleShapeSelect = (type: ShapeType, mode: DrawMode) => {
        setActiveShapeType(type);
        setActiveDrawMode(mode);

        // FIX: Correctly switch tool based on mode
        if (mode === 'icon') {
            setTool('icon_stamp');
        } else if (mode === 'line') {
            setTool('line_pen');
        } else {
            setTool('pen');
        }
    };

    const updateShape = (id: string, updates: Partial<Shape>) => {
        setShapes(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    };

    // Allows deleting single or multiple shapes
    const deleteShapes = (ids: string[]) => {
        setShapes(prev => prev.filter(s => !ids.includes(s.id)));
        if (selectedShapeId && ids.includes(selectedShapeId)) {
            setSelectedShapeId(null);
        }
    };

    // --- PLANNING REPORT HANDLERS ---
    const handleGenerateAI = () => {
        // Now opens the Sales/Pitch modal first
        setIsSalesModalOpen(true);
    };

    const handleConfirmPlanning = () => {
        const PLANNING_COST = 500;

        if (userTokens < PLANNING_COST) {
            setIsSalesModalOpen(false);
            setIsCreditsModalOpen(true);
            return;
        }

        // Deduct Cost
        handleTokenChange(userTokens - PLANNING_COST);

        // Transition Modals
        setIsSalesModalOpen(false);
        setIsPlanningModalOpen(true);
    };

    const handleSnapshotCaptured = (dataUrl: string) => {
        // Legacy Snapshot Handler (kept if needed for other features, but disconnected from main button)
        setSnapshotImage(dataUrl);
        setForceShowAll(false);
    };

    // --- SAVE / LOAD HANDLERS ---

    const handleSaveProject = async () => {
        if (!session) {
            alert("Faça login para salvar seus projetos na nuvem.");
            setIsAuthModalOpen(true);
            return;
        }

        // Prepare Data (Initial)
        const projectData = {
            shapes,
            calcInput,
            scaleData,
            bgImage: bgImage
        };

        // Determine Name
        let name = projectName;
        if (!currentProjectId || name === "Meu Projeto") {
            const tempName = window.prompt("Nome do Projeto:", name);
            if (!tempName) return; // Cancelled
            name = tempName;
            setProjectName(name);
        }

        try {
            // --- IMAGE UPLOAD LOGIC ---
            if (bgImage && bgImage.startsWith('data:')) {
                const fileExt = 'png';
                const fileName = `${session.user.id}/${Date.now()}.${fileExt}`;
                const filePath = fileName;

                const res = await fetch(bgImage);
                const blob = await res.blob();

                const { error: uploadError } = await supabase.storage
                    .from('project-files')
                    .upload(filePath, blob, { upsert: true });

                if (uploadError) throw uploadError;

                projectData.bgImage = `storage://${filePath}`;
            }
            if (currentProjectId) {
                // UPDATE
                const { error } = await supabase
                    .from('projects')
                    .update({
                        name: name,
                        data: projectData,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', currentProjectId);

                if (error) throw error;
                alert("Projeto atualizado com sucesso!");
            } else {
                // INSERT (Check Limits First)
                const { count, error: countError } = await supabase
                    .from('projects')
                    .select('*', { count: 'exact', head: true })
                    .eq('user_id', session.user.id);

                if (countError) throw countError;

                const isPremium = userTokens > 10000;
                const limit = isPremium ? 10 : 1;

                if (count !== null && count >= limit) {
                    const msg = isPremium
                        ? `⚠️ Limite de 10 projetos atingido.\n\nDeseja abrir sua lista de projetos para excluir algum antigo?`
                        : `⚠️ Limite de 1 projeto atingido (Versão Grátis).\n\nPara salvar mais, você pode adquirir um pacote ou excluir seu projeto atual. Deseja ver sua lista de projetos?`;

                    if (window.confirm(msg)) {
                        setIsProjectListOpen(true);
                    } else if (!isPremium) {
                        setIsCreditsModalOpen(true);
                    }
                    return;
                }

                const { data, error } = await supabase
                    .from('projects')
                    .insert({
                        user_id: session.user.id,
                        name: name,
                        data: projectData
                    })
                    .select()
                    .single();

                if (error) throw error;
                if (data) {
                    setCurrentProjectId(data.id);
                    alert("Projeto salvo com sucesso!");
                }
            }
        } catch (err: any) {
            console.error("Error saving:", err);
            alert("Erro ao salvar projeto: " + err.message);
        }
    };

    const handleLoadProject = (project: any) => {
        try {
            const data = project.data;
            if (data.shapes) setShapes(data.shapes);
            if (data.calcInput) setCalcInput(data.calcInput);
            if (data.scaleData) setScaleData(data.scaleData);

            // RESTORE IMAGE
            if (data.bgImage) {
                if (data.bgImage.startsWith('storage://')) {
                    const path = data.bgImage.replace('storage://', '');
                    supabase.storage
                        .from('project-files')
                        .createSignedUrl(path, 60 * 60 * 24 * 7) // 7 Days link
                        .then(({ data: signedData }) => {
                            if (signedData) setBgImage(signedData.signedUrl);
                        });
                } else {
                    setBgImage(data.bgImage);
                }
            }

            setCurrentProjectId(project.id);
            if (project.name) setProjectName(project.name);
            setIsProjectListOpen(false);
            setAppStep('READY'); // Reset Step
        } catch (err) {
            console.error(err);
            alert("Erro ao carregar projeto.");
        }
    };

    const toggleBoardItem = (boardType: 'project_board' | 'extras_board', itemKey: string) => {
        // 1. Update Input State
        setCalcInput(prev => {
            const listKey = boardType === 'project_board' ? 'boardProjects' : 'boardExtras';
            const currentList = prev[listKey] || [];
            const newList = currentList.includes(itemKey)
                ? currentList.filter(k => k !== itemKey)
                : [...currentList, itemKey];

            return { ...prev, [listKey]: newList };
        });

        // 2. Ensure Board Shape Exists and Sync Data
        setShapes(prev => {
            const existingBoard = prev.find(s => s.type === boardType);
            if (existingBoard) {
                return prev.map(s => {
                    if (s.id === existingBoard.id) {
                        const currentItems = s.data?.items || [];
                        const newItems = currentItems.includes(itemKey)
                            ? currentItems.filter(k => k !== itemKey)
                            : [...currentItems, itemKey];
                        return { ...s, data: { ...s.data, items: newItems } };
                    }
                    return s;
                });
            }

            // If board doesn't exist, create it
            const newShape: Shape = {
                id: crypto.randomUUID(),
                type: boardType,
                drawMode: 'icon',
                points: boardType === 'project_board' ? [350, 150] : [600, 150],
                label: boardType === 'project_board' ? 'Prancheta Projetos' : 'Prancheta Extras',
                width: 200, height: 300,
                rotation: 0,
                data: { items: [itemKey] }
            };
            return [...prev, newShape];
        });
    };

    // --- RENDER ---
    if (!session) {
        return <LandingPage onLoginSuccess={(s) => setSession(s)} />;
    }

    return (
        <div className={`flex flex-col h-screen w-full overflow-hidden font-sans transition-colors duration-300 bg-zinc-950 text-zinc-100`}>
            {appMode !== 'simplified' && (
                <Navbar
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    userTokens={userTokens}
                    session={session}
                    onLoginClick={() => setIsAuthModalOpen(true)}
                    onLogoutClick={() => {
                        supabase.auth.signOut();
                        setShapes([]);
                        setCurrentProjectId(null);
                        setAppStep('UPLOAD');
                        setBgImage(null);
                        setScaleData({ scale: 20, isCalibrated: false });
                    }}
                    onSaveClick={handleSaveProject}
                    onOpenClick={() => setIsProjectListOpen(true)}

                    onRequestCredits={handleRequestCredits}
                    finishingStandard={calcInput.padraoAcabamento}
                    onUpdateFinishing={(val) => setCalcInput(prev => ({ ...prev, padraoAcabamento: val }))}
                    selectedState={calcInput.estadoFator}
                    onUpdateState={(val) => setCalcInput(prev => ({ ...prev, estadoFator: val }))}
                />
            )}

            {appMode === null ? (
                <ModeSelection onSelectMode={(mode) => {
                    setAppMode(mode);
                    setCalcInput(prev => ({ ...prev, appMode: mode }));
                }} />
            ) : appMode === 'simplified' ? (
                <SimplifiedMode
                    input={calcInput}
                    setInput={setCalcInput}
                    results={results}
                    onBackToModeSelection={() => {
                        setAppMode(null);
                        setCalcInput(prev => ({ ...prev, appMode: undefined }));
                    }}
                />
            ) : (
                <div className="flex flex-1 overflow-hidden relative">

                    {/* SIDEBAR LEFT */}
                    {appStep !== 'UPLOAD' && (
                        <Sidebar
                            activeTab={activeTab}
                            tool={tool}
                            setTool={setTool}
                            isImageLoaded={!!bgImage && appStep === 'READY'}
                            onSelectShape={handleShapeSelect}
                            input={calcInput}
                            setInput={setCalcInput}
                            hiddenGroups={hiddenGroups}
                            toggleGroupVisibility={toggleGroupVisibility}
                            collapsed={leftCollapsed}
                            setCollapsed={setLeftCollapsed}
                            toggleBoardItem={toggleBoardItem}
                            isCalibrated={scaleData.isCalibrated}
                            userTokens={userTokens}
                            onRequestCredits={handleRequestCredits}
                        />
                    )}

                    {/* MAIN CANVAS AREA */}
                    <div className="flex-1 relative flex flex-col min-w-0 bg-zinc-900/50">

                        {/* FLOW: UPLOAD OVERLAY (Centralized) */}
                        {appStep === 'UPLOAD' && (
                            <div className="absolute inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-zinc-950/80">

                                {!isUploaderVisible ? (
                                    /* --- SELECTION MENU (START SCREEN) --- */
                                    <div className="max-w-4xl w-full p-8 flex flex-col items-center animate-in fade-in zoom-in-95 duration-300">
                                        <div className="mb-10 text-center space-y-2">
                                            <h2 className="text-4xl font-bold text-white tracking-tight">Simula<span className="text-primary-500">Obra</span> <span className="text-zinc-600 font-light">|</span> Studio</h2>
                                            <p className="text-zinc-400 text-lg max-w-lg mx-auto leading-relaxed">
                                                A plataforma profissional para orçamentos precisos e gestão visual de custos.
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl">

                                            {/* OPTION 1: LOAD EXISTING */}
                                            <button
                                                onClick={() => setIsProjectListOpen(true)}
                                                className="group relative flex flex-col items-center p-10 rounded-2xl border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 hover:border-primary-500/50 hover:shadow-2xl hover:shadow-primary-500/10 transition-all duration-300 text-center"
                                            >
                                                <div className="w-16 h-16 rounded-2xl bg-zinc-800 group-hover:bg-primary-500/20 text-zinc-400 group-hover:text-primary-400 flex items-center justify-center mb-6 transition-colors">
                                                    <FolderOpen size={32} />
                                                </div>
                                                <h3 className="text-xl font-bold text-white mb-2">Abrir Projeto</h3>
                                                <p className="text-sm text-zinc-500 group-hover:text-zinc-400">
                                                    Carregue seus projetos salvos anteriormente e continue editando.
                                                </p>
                                                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <ArrowRight size={20} className="text-primary-500" />
                                                </div>
                                            </button>

                                            {/* OPTION 2: NEW PROJECT */}
                                            <button
                                                onClick={() => setIsUploaderVisible(true)}
                                                className="group relative flex flex-col items-center p-10 rounded-2xl border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 hover:border-emerald-500/50 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-300 text-center"
                                            >
                                                <div className="w-16 h-16 rounded-2xl bg-zinc-800 group-hover:bg-emerald-500/20 text-zinc-400 group-hover:text-emerald-400 flex items-center justify-center mb-6 transition-colors">
                                                    <div className="relative">
                                                        <Ruler size={32} />
                                                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-zinc-900"></div>
                                                    </div>
                                                </div>
                                                <h3 className="text-xl font-bold text-white mb-2">Novo Projeto</h3>
                                                <p className="text-sm text-zinc-500 group-hover:text-zinc-400">
                                                    Importe uma planta baixa (PDF ou Imagem) para iniciar um novo orçamento.
                                                </p>
                                                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <ArrowRight size={20} className="text-emerald-500" />
                                                </div>
                                            </button>
                                        </div>

                                        <div className="mt-12 flex items-center gap-2 text-zinc-700 text-xs uppercase tracking-widest font-bold">
                                            <span>Versão 2.1.0 (Advanced)</span>
                                        </div>
                                    </div>
                                ) : (
                                    /* --- UPLOAD UI --- */
                                    <div className="max-w-4xl w-full p-8 flex flex-col items-center animate-in slide-in-from-bottom-4 fade-in duration-300">
                                        <div className="w-full flex items-center justify-between mb-6">
                                            <button
                                                onClick={() => setIsUploaderVisible(false)}
                                                className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-zinc-800"
                                            >
                                                <ArrowRight size={18} className="rotate-180" />
                                                <span className="text-sm font-medium">Voltar</span>
                                            </button>
                                            <h2 className="text-2xl font-bold text-white">Upload da Planta</h2>
                                            <div className="w-20"></div> {/* Spacer for center alignment */}
                                        </div>

                                        <p className="text-zinc-400 mb-8 max-w-lg text-center">
                                            Formatos suportados: PDF (Vetorial ou Raster) e Imagens (JPG/PNG).
                                        </p>

                                        <div className="w-full h-[500px] border-2 border-dashed border-zinc-700 rounded-xl overflow-hidden bg-zinc-900 relative shadow-2xl">
                                            <PDFUploader onImageReady={handleImageUpload} onClose={() => { }} />
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* CANVAS (Always mounted) */}
                        <div className="flex-1 relative overflow-hidden">
                            {bgImage && (
                                <CanvasStage
                                    shapes={shapes}
                                    // ... existing props
                                    setShapes={setShapes}
                                    tool={tool}
                                    drawMode={activeDrawMode}
                                    setTool={setTool}
                                    activeShapeType={activeShapeType}
                                    activeTab={activeTab}
                                    bgImage={bgImage}
                                    results={results} // Pass results for potential overlay use
                                    onRequestUpload={() => document.getElementById('file-upload')?.click()}
                                    scaleData={scaleData}
                                    setScaleData={setScaleData}
                                    onCalibrateFinish={handleCalibrateFinish}
                                    onSelectShapeId={setSelectedShapeId}
                                    hiddenGroups={hiddenGroups}
                                    onValidateShapeCreation={handleValidateShapeCreation}
                                    // Snapshot Props
                                    forceShowAll={forceShowAll}
                                    snapshotTrigger={snapshotTrigger}
                                    onSnapshotCaptured={handleSnapshotCaptured}
                                />
                            )}
                        </div>

                        {appStep === 'READY' && (
                            <BottomDrawer
                                input={calcInput}
                                shapes={shapes}
                                updateShape={updateShape}
                                onDeleteShapes={deleteShapes}
                                selectedShapeId={selectedShapeId}
                                scale={scaleData.scale}
                                factors={cubFactors}
                                activeTab={activeTab}
                                results={results}
                                setInput={setCalcInput}
                            />
                        )}
                    </div>

                    {/* SIDEBAR RIGHT */}
                    {appStep !== 'UPLOAD' && (
                        <SidebarRight
                            results={results}
                            collapsed={rightCollapsed}
                            setCollapsed={setRightCollapsed}
                            onGenerateAI={handleGenerateAI}
                        />
                    )}
                </div>
            )}

            {/* MODALS */}
            <ProjectListModal
                isOpen={isProjectListOpen}
                onClose={() => setIsProjectListOpen(false)}
                onLoadProject={handleLoadProject}
                session={session}
            />

            <AuthModal
                isOpen={isAuthModalOpen}
                onClose={() => setIsAuthModalOpen(false)}
                onSuccess={(s) => {
                    setSession(s);
                    setIsAuthModalOpen(false);
                }}
            />



            <ScaleModal
                isOpen={isScaleModalOpen}
                onClose={() => setIsScaleModalOpen(false)}
                onConfirm={handleScaleConfirm}
                pixelDistance={tempScalePixels}
            />

            <CreditsModal
                isOpen={isCreditsModalOpen}
                onClose={() => setIsCreditsModalOpen(false)}
            />

            <PlanningModal
                isOpen={isPlanningModalOpen}
                onClose={() => setIsPlanningModalOpen(false)}
                results={results}
                input={calcInput}
                projectName={projectName}
            />

            <PlanningSalesModal
                isOpen={isSalesModalOpen}
                onClose={() => setIsSalesModalOpen(false)}
                onConfirm={handleConfirmPlanning}
                cost={500}
            />


            <CalculationReport
                isOpen={showReport}
                onClose={() => setShowReport(false)}
                input={calcInput}
                results={results}
                shapes={shapes}
                factors={cubFactors}
                scale={scaleData.scale}
                snapshotImage={snapshotImage}
                aiReportContent={aiReportContent}
                isGeneratingAI={isGeneratingAI}
            />
        </div>
    );
}

export default App;