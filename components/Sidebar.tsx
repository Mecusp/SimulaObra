import React, { useState } from 'react';
import {
    MousePointer2, Ruler, Eye, EyeOff,
    Home, Box, ArrowUpFromLine, Layers,
    PanelTop, Frame, Grid, Umbrella, RectangleHorizontal,
    ChevronDown, ChevronRight, ChevronLeft, Wrench,
    Utensils, Bath, Droplets, // NEW ICONS
    TreePine, Fence, BrickWall, DoorOpen, Footprints, Flower, Tractor, // EXTERIOR ICONS
    FileText, Sun, Sofa, Wind, Sparkles, Briefcase, HardHat, // PROJECT/EXTRA ICONS
    Triangle, Square, // SHAPES
    MoveDiagonal // SCALE ICON
} from 'lucide-react';
import { ShapeType, ToolMode, CalculationInput } from '../types';
import { LayoutTemplate } from 'lucide-react';

interface SidebarProps {
    activeTab: string;
    tool: ToolMode;
    setTool: (t: ToolMode) => void;
    isImageLoaded: boolean;
    onSelectShape: (type: ShapeType, mode: 'polygon' | 'line' | 'icon') => void;
    input: CalculationInput;
    toggleGroupVisibility: (group: string) => void;
    hiddenGroups: string[];
    collapsed: boolean;
    setCollapsed: (c: boolean) => void;
    toggleBoardItem: (boardType: 'project_board' | 'extras_board', itemKey: string) => void;
    setInput: (input: CalculationInput) => void;
    isCalibrated?: boolean;
    userTokens: number;
    onRequestCredits: () => void; // NEW PROP
}

const BoardItem = ({ label, active, onClick, icon: Icon }: any) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-3 w-full p-2 rounded-lg border transition-all text-left group mb-1.5 ${active
            ? 'bg-primary-900/20 border-primary-500/50'
            : 'bg-zinc-900/30 border-zinc-800/50 hover:bg-zinc-800'
            }`}
    >
        <div className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${active ? 'bg-primary-500 text-white' : 'bg-zinc-950 border border-zinc-800 text-zinc-500 group-hover:text-primary-400'
            }`}>
            <Icon size={14} />
        </div>
        <span className={`text-xs font-medium ${active ? 'text-white' : 'text-zinc-300 group-hover:text-white'}`}>{label}</span>
        {active && <div className="ml-auto w-2 h-2 rounded-full bg-primary-500 animate-pulse" />}
    </button>
);

const Sidebar: React.FC<SidebarProps> = ({
    activeTab, tool, setTool, isImageLoaded, onSelectShape, input, setInput, hiddenGroups, toggleGroupVisibility, collapsed, setCollapsed, toggleBoardItem, isCalibrated, userTokens, onRequestCredits
}) => {

    const [activeSection, setActiveSection] = useState<string | null>(null);
    const hasTokens = userTokens > 0;

    const toggleSection = (id: string) => {
        setActiveSection(prev => prev === id ? null : id);
    };

    // Freemium Interceptor for Extras/Projects
    const safeToggleBoardItem = (boardType: 'project_board' | 'extras_board', itemKey: string) => {
        if (!hasTokens) {
            onRequestCredits();
            return;
        }
        toggleBoardItem(boardType, itemKey);
    };

    // --- COLLAPSED STATE (Rail Mode) ---
    if (collapsed) {
        return (
            <aside className="w-14 bg-zinc-950 border-r border-zinc-800 flex flex-col h-full z-40 relative shadow-xl shrink-0 items-center py-4 transition-all">
                <button
                    onClick={() => setCollapsed(false)}
                    className="w-9 h-9 bg-zinc-900 border border-zinc-700 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 shadow-md transition-all mb-6"
                    title="Expandir Ferramentas"
                >
                    <ChevronRight size={18} />
                </button>

                {/* Minimal Tool Indicators */}
                <div className="flex flex-col gap-4 items-center w-full">
                    <button
                        onClick={() => setTool('select')}
                        className={`p-2 rounded-lg transition-colors ${tool === 'select' ? 'bg-zinc-800 text-white' : 'text-zinc-600 hover:text-zinc-400'}`}
                        title="Selecionar"
                    >
                        <MousePointer2 size={18} />
                    </button>

                    {/* Scale Tool (Icon Only) */}
                    <button
                        onClick={() => setTool('scale')}
                        className={`p-2 rounded-lg transition-colors ${tool === 'scale' ? 'bg-zinc-800 text-white' : 'text-zinc-600 hover:text-zinc-400'}`}
                        title="Escala"
                    >
                        <MoveDiagonal size={18} />
                    </button>

                    <div className="w-8 h-px bg-zinc-800/50" />

                    {/* Active Tab Indicator Icon */}
                    <div className="text-zinc-500" title={`Aba Atual: ${activeTab}`}>
                        {activeTab === 'casa' && <Home size={18} />}
                        {activeTab === 'exterior' && <TreePine size={18} />}
                        {activeTab === 'projetos' && <Ruler size={18} />}
                        {activeTab === 'extras' && <Box size={18} />}
                    </div>
                </div>
            </aside>
        );
    }

    // --- Components ---
    const ToolButton = ({ mode, icon: Icon, label, onClickOverride, compact = false }: { mode: ToolMode, icon: any, label: string, onClickOverride?: () => void, compact?: boolean }) => (
        <button
            onClick={onClickOverride || (() => setTool(mode))}
            disabled={!isImageLoaded} // Only image load blocks tools
            title={label} // Browser Tooltip
            className={`${compact ? 'w-10 h-10 justify-center' : 'w-full h-9 px-3 gap-3'} flex items-center rounded-lg transition-all duration-200 group relative mb-1 ${tool === mode ? 'bg-zinc-800 text-white border border-zinc-700 shadow-sm' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200 disabled:opacity-50'
                }`}
        >
            <Icon size={compact ? 18 : 16} />
            {!compact && <span className="text-xs font-medium">{label}</span>}
        </button>
    );

    const DrawItem = ({ icon: Icon, label, type, mode = 'polygon' }: { icon: any, label: string, type: ShapeType, mode?: 'polygon' | 'line' | 'icon' }) => (
        <button
            onClick={() => {
                // ALLOW selection even without tokens (Freemium/Ludic logic)
                // Block happens at finishShape
                if (mode === 'icon') {
                    setTool('icon_stamp');
                    onSelectShape(type, 'icon');
                } else {
                    onSelectShape(type, mode);
                }
            }}
            disabled={!isImageLoaded} // Allow click even if no tokens!
            title={label}
            className="flex items-center gap-3 w-full p-2 rounded-lg border border-zinc-800/50 bg-zinc-900/30 hover:bg-zinc-800 transition-all text-left group disabled:opacity-50 mb-1.5"
        >
            <div className="w-6 h-6 rounded bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-500 group-hover:text-primary-400 transition-colors">
                <Icon size={14} />
            </div>
            <span className="text-xs text-zinc-300 group-hover:text-white font-medium">{label}</span>
            {/* Shortcut indicator removed upon request */}
        </button>
    );

    const Section = ({ id, title, icon: Icon, children }: any) => {
        const isHidden = hiddenGroups.includes(id);
        const isOpen = activeSection === id;

        return (
            <div className={`mb-2 border rounded-lg overflow-hidden transition-all duration-300 ${isOpen ? 'bg-zinc-900/40 border-zinc-700' : 'bg-zinc-900/20 border-zinc-800'}`}>
                <div className="flex items-center justify-between bg-zinc-900 p-1 pr-2">
                    <button
                        onClick={() => toggleSection(id)}
                        className="flex-1 flex items-center gap-2 p-2 hover:bg-zinc-800/50 rounded transition-colors text-left"
                    >
                        <Icon size={14} className={isOpen ? "text-primary-400" : "text-zinc-600"} />
                        <span className={`text-xs font-bold uppercase tracking-wider transition-colors ${isOpen ? "text-white" : "text-zinc-500"}`}>{title}</span>
                        {isOpen ? <ChevronDown size={12} className="ml-auto text-zinc-400" /> : <ChevronRight size={12} className="ml-auto text-zinc-600" />}
                    </button>
                    <button
                        onClick={() => toggleGroupVisibility(id)}
                        className={`p-1.5 rounded hover:bg-zinc-800 transition-colors ${isHidden ? 'text-zinc-600' : 'text-primary-400'}`}
                        title={isHidden ? "Mostrar no Canvas" : "Ocultar no Canvas"}
                    >
                        {isHidden ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                </div>

                {isOpen && (
                    <div className={`p-2 border-t border-zinc-800/50 transition-opacity animate-in slide-in-from-top-2 duration-200 ${isHidden ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
                        {children}
                    </div>
                )}
            </div>
        );
    };

    const handleMeasureClick = () => {
        if (!isCalibrated) {
            alert("⚠️ Configure a escala antes de medir.");
            setTool('scale');
        } else {
            setTool('measure');
        }
    };

    return (
        <aside className="w-64 bg-zinc-950 border-r border-zinc-800 flex flex-col h-full z-40 relative shadow-xl shrink-0 transition-all">

            {/* HEADER TOOLS */}
            <div className="p-4 border-b border-zinc-800 shrink-0 flex items-center justify-between">
                <div>
                    <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1">Ferramentas</h3>
                </div>
                {/* Collapse Button */}
                <button onClick={() => setCollapsed(true)} className="text-zinc-500 hover:text-white transition-colors" title="Recolher">
                    <ChevronLeft size={18} />
                </button>
            </div>

            {/* MAIN TOOLS ROW (Compact) */}
            <div className="px-4 py-3 border-b border-zinc-800 shrink-0 flex items-center justify-center gap-2">
                <ToolButton mode="select" icon={MousePointer2} label="Selecionar (V)" compact />
                <div className="w-px h-6 bg-zinc-800 mx-1" />
                <ToolButton mode="scale" icon={MoveDiagonal} label="Calibrar Escala" compact />
                <ToolButton mode="measure" icon={Ruler} label="Régua de Medição (M)" onClickOverride={handleMeasureClick} compact />
            </div>

            {/* CONTENT */}
            <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
                {activeTab === 'casa' && (
                    <>
                        {/* GRUPO 1: CONSTRUÇÃO */}
                        <Section id="construction" title="Construção" icon={Home}>
                            <DrawItem type="garage" label="Garagem / Varanda" icon={Box} />
                            <DrawItem type="standard" label="Térreo" icon={LayoutTemplate} />
                            <DrawItem type="high_ceiling" label="Térreo (Pé Direito Alto)" icon={ArrowUpFromLine} />
                            <DrawItem type="superior" label="Pavimento Superior" icon={Layers} />

                            <div className="my-2 border-t border-zinc-800/50 pt-2">
                                <span className="text-[9px] text-zinc-500 uppercase font-bold pl-1 mb-1 block">Cômodos Específicos</span>
                                <DrawItem type="kitchen" label="Cozinha" icon={Utensils} mode="icon" />
                                <DrawItem type="bathroom" label="Banheiro" icon={Bath} mode="icon" />
                                <DrawItem type="lavabo" label="Lavabo" icon={Droplets} mode="icon" />
                            </div>
                        </Section>

                        {/* GRUPO 2: FACHADA */}
                        <Section id="facade" title="Fachada" icon={PanelTop}>
                            <div className="mb-2">
                                <DrawItem type="facade_door" label="Porta Principal" icon={Frame} mode="line" />
                                <DrawItem type="facade_window" label="Janela Fachada" icon={Grid} mode="line" />
                                <DrawItem type="facade_cladding" label="Revestimento Decorativo" icon={RectangleHorizontal} mode="line" />
                            </div>
                        </Section>

                        <Section id="roof" title="Coberturas" icon={Umbrella}>
                            <DrawItem type="eaves" label="Beiral" icon={RectangleHorizontal} />
                            <DrawItem type="marquise" label="Marquise" icon={PanelTop} />
                            <DrawItem type="roof_base" label="Telhado" icon={Triangle} />
                            <DrawItem type="pergola" label="Pergolado" icon={Grid} />
                        </Section>
                    </>
                )}

                {activeTab === 'exterior' && (
                    <>
                        {/* TERRAIN */}
                        <Section id="terrain_group" title="Terreno" icon={TreePine}>
                            <DrawItem type="terrain" label="Demarcar Terreno" icon={Box} />
                            <DrawItem type="earthwork" label="Mov. Terra" icon={Tractor} mode="icon" />
                        </Section>

                        {/* WALLS & GATES */}
                        <Section id="walls" title="Muros & Portões" icon={Fence}>
                            <DrawItem type="retaining_wall" label="Muro de Arrimo" icon={BrickWall} mode="line" />
                            <DrawItem type="wall" label="Muro de Divisa" icon={Fence} mode="line" />
                            <DrawItem type="gate" label="Portão (Veículo/Social)" icon={DoorOpen} mode="line" />
                        </Section>

                        {/* FLOORS & GARDEN */}
                        <Section id="exterior_floors" title="Pisos & Jardim" icon={Footprints}>
                            <DrawItem type="porcelain_floor" label="Piso Porcelanato Ext." icon={Grid} />
                            <DrawItem type="sidewalk" label="Calçada" icon={Footprints} />
                            <DrawItem type="grass" label="Área Gramada" icon={Flower} />
                            <DrawItem type="deck" label="Deck Madeira" icon={Layers} />
                        </Section>

                        {/* POOL */}
                        <Section id="pool_group" title="Lazer" icon={Umbrella}>
                            <DrawItem type="pool" label="Piscina" icon={Umbrella} />
                        </Section>
                    </>
                )}

                {activeTab === 'extras' && (
                    <>
                        {/* --- PROJETOS (Merged) --- */}
                        <Section id="projects_merged" title="Projetos Técnicos" icon={Briefcase}>
                            <BoardItem label="Topografia" active={input.boardProjects?.includes('topography')} onClick={() => safeToggleBoardItem('project_board', 'topography')} icon={Ruler} />
                            <BoardItem label="Arquitetônico" active={input.boardProjects?.includes('architectural')} onClick={() => safeToggleBoardItem('project_board', 'architectural')} icon={Ruler} />
                            <BoardItem label="Engenharia" active={input.boardProjects?.includes('engineering')} onClick={() => safeToggleBoardItem('project_board', 'engineering')} icon={Wrench} />

                            <BoardItem label="Sondagem" active={input.boardProjects?.includes('sondagem')} onClick={() => safeToggleBoardItem('project_board', 'sondagem')} icon={HardHat} />

                            <BoardItem label="Taxas Legais (Pref/ART)" active={input.boardProjects?.includes('legal_fees')} onClick={() => safeToggleBoardItem('project_board', 'legal_fees')} icon={FileText} />
                        </Section>

                        {/* --- EXTRAS --- */}
                        <Section id="extra_energy" title="Energia & Clima" icon={Sun}>
                            <BoardItem label="Aquecimento Solar" active={input.boardExtras?.includes('solar')} onClick={() => safeToggleBoardItem('extras_board', 'solar')} icon={Sun} />
                            <BoardItem label="Energia Fotovoltaica" active={input.boardExtras?.includes('photovoltaic')} onClick={() => safeToggleBoardItem('extras_board', 'photovoltaic')} icon={Sun} />
                            <BoardItem label="Ar Condicionado" active={input.boardExtras?.includes('ac')} onClick={() => safeToggleBoardItem('extras_board', 'ac')} icon={Wind} />
                        </Section>

                        <Section id="extra_services" title="Serviços" icon={Sparkles}>
                            <BoardItem label="Paisagismo" active={input.boardExtras?.includes('landscaping')} onClick={() => safeToggleBoardItem('extras_board', 'landscaping')} icon={TreePine} />
                            <BoardItem label="Limpeza Final" active={input.boardExtras?.includes('cleaning')} onClick={() => safeToggleBoardItem('extras_board', 'cleaning')} icon={Sparkles} />
                            <BoardItem label="Documentação Obra" active={input.boardExtras?.includes('documentation')} onClick={() => toggleBoardItem('extras_board', 'documentation')} icon={FileText} />
                            <BoardItem label="Engenheiro de Obra" active={input.boardExtras?.includes('work_engineer')} onClick={() => toggleBoardItem('extras_board', 'work_engineer')} icon={HardHat} />
                        </Section>
                    </>
                )}
            </div>

            {/* FOOTER */}
            <div className="p-3 border-t border-zinc-800 bg-zinc-900/50 shrink-0">
                <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${isImageLoaded ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                    <span className="text-xs text-zinc-400">
                        {isImageLoaded ? 'Planta Carregada' : 'Aguardando Importação'}
                    </span>
                </div>
            </div>

        </aside>
    );
};

export default Sidebar;