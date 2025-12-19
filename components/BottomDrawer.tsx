import React, { useState, useEffect } from 'react';
import {
    X, ChevronRight, Home, Layout, Maximize2, PaintBucket,
    ArrowUpRight, Cuboid, DollarSign, Hammer, CreditCard,
    Ruler, Info, Waves, Zap, Check, Flower2, Sofa,
    RotateCcw, CheckSquare, Square, Trash2, ListChecks, ChevronDown, ChevronUp
} from 'lucide-react';
import { CalculationInput, Shape, ShapeType, CUBFactors } from '../types';

interface BottomDrawerProps {
    input: CalculationInput;
    shapes: Shape[];
    updateShape: (id: string, updates: Partial<Shape>) => void;
    onDeleteShapes: (ids: string[]) => void;
    selectedShapeId: string | null;
    scale: number;
    factors: CUBFactors;
    activeTab: string;
    results: any; // Passing full results for breakdown access
    setInput: React.Dispatch<React.SetStateAction<CalculationInput>>; // Needed for updates
}

// Map ShapeTypes to Parent Groups
const GROUP_MAP: Record<string, string[]> = {
    'Construção & Estrutura': ['garage', 'standard', 'high_ceiling', 'superior'],
    'Cômodos': ['kitchen', 'bathroom', 'lavabo'],
    'Fachada': ['facade_door', 'facade_window', 'facade_cladding'],
    'Coberturas': ['roof_base', 'pergola', 'eaves', 'marquise', 'roof_fiber', 'roof_thermo', 'roof_slab', 'roof_ceramic', 'roof_ceramic_no_ceiling', 'roof_ceramic_ceiling'],
    'Esquadrias': ['frame_door', 'frame_window'],
    'Exterior & Lazer': ['terrain', 'retaining_wall', 'wall', 'gate', 'pool', 'deck', 'garden', 'porcelain_floor', 'sidewalk', 'grass', 'earthwork'],
    // Projects and Extras will be handled via breakdown, not shape groups
};

// Friendly Names
const TYPE_LABELS: Record<string, string> = {
    garage: 'Garagem/Varanda', standard: 'Térreo Padrão', high_ceiling: 'Térreo Alto', superior: 'Pav. Superior',
    kitchen: 'Cozinha', bathroom: 'Banheiro', lavabo: 'Lavabo',
    facade_door: 'Porta Principal', facade_window: 'Janela Fachada', facade_cladding: 'Revestimento Decorativo',
    roof_fiber: 'Fibrocimento', roof_thermo: 'Termoacústica', roof_slab: 'Laje Imp.',
    roof_ceramic: 'Telha Cerâmica', roof_ceramic_no_ceiling: 'Cerâmica s/ Forro', roof_ceramic_ceiling: 'Cerâmica c/ Forro',
    roof_base: 'Telhado', pergola: 'Pergolado', eaves: 'Beiral', marquise: 'Marquise',
    frame_door: 'Porta', frame_window: 'Janela',
    pool: 'Piscina', deck: 'Deck Madeira', garden: 'Jardim',
    terrain: 'Terreno (Limpeza)', retaining_wall: 'Muro de Arrimo', wall: 'Muro de Divisa', gate: 'Portão',
    porcelain_floor: 'Piso Porcelanato Ext.', sidewalk: 'Calçada', grass: 'Grama',
    project_board: 'Projetos', extras_board: 'Prancheta Extras',
    earthwork: 'Movimentação de Terra'
};

// Color Dot (MUST MATCH CANVASSTAGE HEXES VISUALLY)
const getColor = (t: string) => {
    // Icons
    if (t === 'kitchen') return 'bg-orange-500';
    if (t === 'bathroom') return 'bg-blue-500';
    if (t === 'lavabo') return 'bg-cyan-500';

    // Construction
    if (t === 'garage') return 'bg-cyan-500';
    if (t === 'standard') return 'bg-emerald-500';
    if (t === 'high_ceiling') return 'bg-purple-500';
    if (t === 'superior') return 'bg-orange-500';

    // Roofs
    if (t === 'roof_fiber') return 'bg-yellow-500';
    if (t === 'roof_thermo') return 'bg-slate-400';
    if (t === 'roof_ceramic') return 'bg-red-500';
    if (t === 'roof_slab') return 'bg-zinc-500';
    if (t === 'roof_base') return 'bg-orange-600';
    if (t === 'pergola') return 'bg-amber-700';
    if (t === 'eaves') return 'bg-zinc-400';
    if (t === 'marquise') return 'bg-stone-500';

    // Facade
    if (t === 'facade_door') return 'bg-pink-500';
    if (t === 'facade_window') return 'bg-pink-600';
    if (t.startsWith('facade')) return 'bg-pink-700';

    // Exterior
    if (t === 'terrain') return 'bg-yellow-300';
    if (t === 'retaining_wall') return 'bg-red-600';
    if (t === 'wall') return 'bg-orange-500';
    if (t === 'gate') return 'bg-teal-500';
    if (t === 'pool') return 'bg-sky-500';
    if (t === 'deck') return 'bg-amber-600';
    if (t === 'porcelain_floor') return 'bg-slate-400';
    if (t === 'sidewalk') return 'bg-zinc-500';
    if (t === 'grass' || t === 'garden') return 'bg-lime-500';
    if (t === 'earthwork') return 'bg-amber-900'; // Dark Brown

    return 'bg-blue-500';
};

// --- Helper to Calculate Metric for Display ---
const calculateShapeMetric = (shape: Shape, scale: number): number => {
    if (shape.type === 'earthwork') return 0; // Default to 0 until user inputs override
    if (shape.drawMode === 'icon') return 1; // Count as 1 unit
    if (scale === 0) return 0;

    if (shape.drawMode === 'line') {
        let len = 0;
        for (let i = 0; i < shape.points.length - 2; i += 2) {
            const dx = shape.points[i + 2] - shape.points[i];
            const dy = shape.points[i + 3] - shape.points[i + 1];
            len += Math.sqrt(dx * dx + dy * dy);
        }
        return len / scale;
    } else {
        let area = 0;
        for (let i = 0; i < shape.points.length; i += 2) {
            const x1 = shape.points[i];
            const y1 = shape.points[i + 1];
            const x2 = shape.points[(i + 2) % shape.points.length];
            const y2 = shape.points[(i + 3) % shape.points.length];
            area += (x1 * y2) - (x2 * y1);
        }
        return Math.abs(area / 2) / (scale * scale);
    }
};

const getShapeCost = (shape: Shape, metric: number, factors: CUBFactors, baseCub: number): number => {
    // Virtual Items (Extras, Projects) have pre-calculated cost stored in customCost
    if (shape.data && (shape.data as any).isVirtual) return shape.customCost || 0;

    // EARTHWORK (Special Case: Icon but uses Metric)
    if (shape.type === 'earthwork') {
        const vol = metric || 0;
        return vol * 0.008 * baseCub;
    }

    if (metric === 0) return 0;

    // ICONS COST
    if (shape.drawMode === 'icon') {
        if (shape.type === 'kitchen') return 2.0 * baseCub;
        if (shape.type === 'bathroom') return 1.75 * baseCub;
        if (shape.type === 'lavabo') return 1.25 * baseCub;
        return 0;
    }

    // Construction
    if (['garage', 'standard', 'high_ceiling', 'superior'].includes(shape.type)) {
        let factor = 1.0;
        if (shape.type === 'garage') factor = factors.GAR;
        if (shape.type === 'standard') factor = factors.PAD;
        if (shape.type === 'high_ceiling') factor = factors.ALTO;
        if (shape.type === 'superior') factor = factors.SUP;

        const hasSlab = shape.hasSlab !== undefined ? shape.hasSlab : (shape.type !== 'garage');
        if (!hasSlab) factor -= 0.10;

        return metric * factor * baseCub;
    }

    // FACADE ITEMS-EXPLICIT LOGIC
    if (shape.type.startsWith('facade_')) {
        const h = shape.customHeight || (shape.type === 'facade_window' ? 1.2 : 2.1);
        const area = (shape.drawMode === 'line') ? metric * h : metric;

        // Door
        if (shape.type === 'facade_door') {
            const spec = shape.customSpec || 'aluminum';
            let f = 1.0;
            if (spec === 'slatted_aluminum') f = 1.5;
            else if (spec === 'wood') f = 1.3;
            else if (spec === 'pvc') f = 0.9;
            else if (spec === 'acm') f = 1.6;

            // Base factor for door is 0.5 of CUB
            return area * f * baseCub * 0.5;
        }

        // Window
        if (shape.type === 'facade_window') {
            const spec = shape.customSpec || 'gold_line';
            let f = 0.4;
            if (spec === 'glass_curtain') f = 0.6;
            return area * f * baseCub;
        }

        // Cladding
        if (shape.type === 'facade_cladding') {
            const spec = shape.customSpec || 'porcelain';
            let f = 0.08;
            if (spec === 'natural_stone') f = 0.12;
            if (spec === 'slatted_aluminum') f = 0.25;
            return area * f * baseCub;
        }

        // Fallback
        return area * factors.FAC_NORMAL * baseCub;
    }

    // FRAMES
    if (shape.type.startsWith('frame_')) {
        const h = shape.customHeight || (shape.type === 'frame_door' ? 2.1 : 1.2);
        const area = (shape.drawMode === 'line') ? metric * h : metric;
        let factor = factors.ESQ_MEDIO;
        if (shape.customSpec === 'pvc') factor = 0.45;
        if (shape.customSpec === 'gold') factor = factors.ESQ_AMPLO;
        if (shape.customSpec === 'veneziana') factor = 0.38;
        return area * factor * baseCub;
    }

    // ROOF
    if (shape.type.startsWith('roof_')) {
        let factor = 0;
        if (shape.type === 'roof_thermo') factor = 0.03;
        if (shape.type === 'roof_slab') factor = 0.04;
        if (shape.type === 'roof_ceramic') factor = 0.10;
        if (shape.type === 'roof_ceramic_no_ceiling') factor = 0.06;
        if (shape.type === 'roof_ceramic_ceiling') factor = 0.10;
        return metric * baseCub * factor;
    }

    // EXTERIOR CALCS
    if (shape.type === 'terrain') {
        return shape.hasCleaning ? metric * 0.006 * baseCub : 0;
    }
    // Earthwork moved to top
    if (shape.type === 'retaining_wall') {
        // H2.0 -> 0.14
        const factor = 0.14;
        const earthwork = (shape.earthworkVolume || 0) * (0.008 * baseCub);
        const h = shape.customHeight || 2.0;
        return (metric * h * factor * baseCub) + earthwork;
    }
    if (shape.type === 'wall') {
        const h = shape.customHeight || 2.2;
        const factor = shape.customSpec === 'alambrado' ? 0.04 : 0.12;
        const foundation = metric * 0.05 * baseCub;
        return (metric * h * factor * baseCub) + foundation;
    }
    if (shape.type === 'gate') {
        return 3.0 * baseCub;
    }
    if (shape.type === 'porcelain_floor') {
        const costMat = shape.customCost || 70;
        const delta = Math.max(0, (costMat / 3085) - 0.0227);
        return metric * baseCub * (0.12 + delta);
    }
    if (shape.type === 'sidewalk') {
        const f = shape.customSpec === 'pedra_portuguesa' ? 0.09 : 0.05;
        return metric * baseCub * f;
    }
    if (shape.type === 'grass' || shape.type === 'garden') {
        return metric * baseCub * 0.008;
    }
    if (shape.type === 'pool') {
        const fPool = shape.customSpec === 'revestida' ? 1.5 : 1.0;
        return metric * baseCub * fPool;
    }
    if (shape.type === 'deck') {
        return metric * baseCub * 0.12;
    }

    return 0;
};

// --- Row Component ---
interface ShapeGroupRowProps {
    shapes: Shape[]; // All shapes in this group
    onUpdate: (id: string, updates: Partial<Shape>) => void;
    onDelete: (ids: string[]) => void;
    scale: number;
    factors: CUBFactors;
    baseCub: number;
    input?: CalculationInput;
    setInput?: React.Dispatch<React.SetStateAction<CalculationInput>>;
    breakdown?: any[]; // Full breakdown array from useOdecamLogic
}

const ShapeGroupRow: React.FC<ShapeGroupRowProps> = ({ shapes, scale, factors, baseCub, onUpdate, onDelete, input, setInput, breakdown }) => {

    if (shapes.length === 0) return null;
    const firstShape = shapes[0];
    const isIcon = firstShape.drawMode === 'icon';
    const isLinear = firstShape.drawMode === 'line';
    const isConstruction = ['garage', 'standard', 'high_ceiling', 'superior'].includes(firstShape.type);
    const isOverridden = shapes.some(s => s.overrideValue !== undefined);

    // Aggregate Metric
    let totalMetric = 0;

    // Calculate total cost using breakdown values if available, else fallback to local estimation
    let totalCost = 0;

    shapes.forEach(s => {
        const m = s.overrideValue !== undefined ? s.overrideValue : calculateShapeMetric(s, scale);
        totalMetric += m;

        // SYNC LOGIC: Check if this shape has a specific entry in breakdown
        let cost = 0;
        if (breakdown) {
            // Find item in breakdown by shape ID
            const item = breakdown.find(b => b.id === s.id);
            if (item) {
                cost = item.value;
            } else {
                // Determine if this shape type normally generates a direct cost in breakdown
                // Structure, Exterior, Facade, Roof -> YES
                // Kitchen/Bath Icons -> NO (They generate Deltas separately)
                const isDirectCostItem = ['garage', 'standard', 'high_ceiling', 'superior', 'roof', 'facade', 'exterior'].some(k => s.type.startsWith(k) || ['retaining_wall', 'wall', 'gate', 'pool', 'deck', 'porcelain_floor', 'sidewalk', 'grass', 'garden', 'earthwork', 'terrain'].includes(s.type));

                if (isDirectCostItem) {
                    // It should be in breakdown but isn't? Maybe 0 cost or bug. Fallback to 0.
                    cost = 0;
                } else {
                    // For icons (Kitchen/Bath), legacy logic uses Delta. 
                    // BottomDrawer legacy showed 2.0 * CUB per item.
                    // This creates a discrepancy.
                    // To be strictly correct with "Valores" tab, we should show 0 IF they are included in base.
                    // However, users might expect a value here.
                    // Let's stick to breakdown priority. If not in breakdown, fallback to local calc for UX feedback?
                    // NO. User requested "precisa as duas serem o mesmo valor".
                    // If Sidebar says X and Drawer says Y, it's bad.
                    // Since Icons generate Deltas which are summed in "Complements", it's hard to attribute to specific icon.
                    // We will fallback to getShapeCost ONLY for items that are clearly not in breakdown logic yet.
                    cost = getShapeCost(s, m, factors, baseCub);
                }
            }
        } else {
            // No breakdown provided (shouldn't happen in final app), use local calc
            cost = getShapeCost(s, m, factors, baseCub);
        }

        totalCost += cost;
    });

    // POOL HEATING ADDITION (Only if pool and using local logic? Logic above likely captured the breakdown value which includes heating if applicable)
    // `useOdecamLogic` breakdown value for pool INCLUDES heating.
    // So if we used breakdown, we don't add it again.
    // Check if we used breakdown for the first shape
    const usedBreakdown = breakdown && breakdown.some(b => b.id === firstShape.id);
    if (!usedBreakdown && firstShape.type === 'pool' && input?.aquecimentoPiscina) {
        totalCost += 2.5 * baseCub;
    }

    const fmtCost = totalCost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

    // Local State for Input Editing
    const [localMetric, setLocalMetric] = useState(totalMetric.toFixed(2));

    useEffect(() => {
        setLocalMetric(totalMetric.toFixed(2));
    }, [totalMetric]);

    const handleCommitMetric = () => {
        const val = parseFloat(localMetric);
        // Only update if value is valid and different
        if (!isNaN(val) && Math.abs(val - totalMetric) > 0.01) {
            // Apply total to first shape, zero others to maintain group total = input
            onUpdate(shapes[0].id, { overrideValue: val });
            for (let i = 1; i < shapes.length; i++) {
                onUpdate(shapes[i].id, { overrideValue: 0 });
            }
        }
    };

    const handleResetMetric = () => {
        shapes.forEach(s => onUpdate(s.id, { overrideValue: undefined }));
    };

    // Force Rebuild Comment
    return (
        <div className="grid grid-cols-12 gap-4 px-6 py-3 border-b border-zinc-800/50 items-center hover:bg-zinc-900/40 transition-colors group">
            {/* Col 1: Label */}
            <div className="col-span-3 flex items-center gap-3">
                <div className={"w-3 h-3 rounded-full " + getColor(firstShape.type) + " shadow-sm"} />
                <span className="text-sm font-medium text-zinc-300">
                    {(firstShape.data && (firstShape.data as any).isVirtual && (firstShape.data as any).label)
                        ? (firstShape.data as any).label
                        : (TYPE_LABELS[firstShape.type] || firstShape.type)}
                </span>
            </div>

            {/* Col 2: Metric (Editable) */}
            <div className="col-span-2 flex items-center">
                {isIcon && firstShape.type !== 'earthwork' ? (
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{shapes.length}</span>
                        <span className="text-xs text-zinc-500 font-mono">un</span>
                    </div>
                ) : (
                    <div className="relative w-full group/input">
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            className={"w-full bg-zinc-900 border rounded px-2 py-1.5 text-right font-mono text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all " + (isOverridden ? "border-amber-500/50 text-amber-400 font-bold" : "border-zinc-800 text-zinc-300")}
                            value={localMetric}
                            onChange={(e) => setLocalMetric(e.target.value)}
                            onBlur={handleCommitMetric}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.currentTarget.blur();
                                }
                            }}
                        />
                        <span className="absolute right-7 top-1.5 text-xs text-zinc-600 pointer-events-none">{firstShape.type === 'earthwork' ? 'm³' : (isLinear ? 'm' : 'm²')}</span>

                        {/* Reset Override Button */}
                        {isOverridden && (
                            <button
                                onClick={handleResetMetric}
                                className="absolute -right-3 top-1/2 -translate-y-1/2 p-1 text-amber-500 hover:text-white bg-zinc-800 rounded-full shadow-lg opacity-80 hover:opacity-100 transition-all"
                                title="Restaurar valor calculado do desenho"
                            >
                                <RotateCcw size={10} />
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Col 3: Cost & Attributes */}
            <div className="col-span-6 flex items-center gap-4">
                <div className="bg-zinc-950/50 border border-zinc-800 px-3 py-1.5 rounded flex items-center gap-2 min-w-[120px]">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold">Est.</span>
                    <span className="text-sm font-mono text-emerald-400 font-bold">{fmtCost}</span>
                </div>

                {/* Construction: Slab & Structure (Applies to all in group) */}
                {isConstruction && (
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => shapes.forEach(s => onUpdate(s.id, { hasSlab: !s.hasSlab }))}
                            className={"flex items-center gap-2 px-3 py-1.5 rounded border transition-all " + (firstShape.hasSlab ? "bg-primary-900/30 border-primary-500/50 text-primary-300" : "bg-zinc-900 border-zinc-700 text-zinc-500")}
                        >
                            {firstShape.hasSlab ? <CheckSquare size={14} /> : <Square size={14} />}
                            <span className="text-xs font-medium">Laje</span>
                        </button>

                        {/* Structure System Selector */}
                        <select
                            value={firstShape.structuralSystem || 'concreto'}
                            onChange={(e) => shapes.forEach(s => onUpdate(s.id, { structuralSystem: e.target.value as any }))}
                            className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white outline-none focus:border-primary-500 max-w-[140px]"
                        >
                            <option value="concreto">Concreto Armado</option>
                            <option value="alvenaria_estrutural">Alvenaria Estrutural</option>
                        </select>
                    </div>
                )}

                {/* Linear Height (Applies to all) & Specific Exterior Inputs */}
                {(isLinear || firstShape.type === 'retaining_wall' || firstShape.type === 'wall' || firstShape.type === 'gate' || firstShape.type === 'facade_cladding') && (
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-bold text-zinc-500">Alt:</span>
                        <input
                            type="number"
                            step="0.1"
                            className="w-14 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white outline-none focus:border-primary-500"
                            value={firstShape.customHeight || (firstShape.type.includes('door') ? 2.1 : (firstShape.type === 'retaining_wall' ? 2.0 : 2.2))}
                            onChange={(e) => shapes.forEach(s => onUpdate(s.id, { customHeight: parseFloat(e.target.value) }))}
                        />
                    </div>
                )}

                {/* Retaining Wall: Earthwork Volume */}
                {firstShape.type === 'retaining_wall' && (
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-bold text-zinc-500">Terra(m³):</span>
                        <input
                            type="number"
                            step="1"
                            className="w-16 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white outline-none focus:border-primary-500"
                            value={firstShape.earthworkVolume || 0}
                            onChange={(e) => shapes.forEach(s => onUpdate(s.id, { earthworkVolume: parseFloat(e.target.value) }))}
                        />
                    </div>
                )}

                {/* Porcelain Floor: Cost */}
                {firstShape.type === 'porcelain_floor' && (
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-bold text-zinc-500">R$/m²:</span>
                        <input
                            type="number"
                            step="5"
                            className="w-16 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white outline-none focus:border-primary-500"
                            value={firstShape.customCost || 70}
                            onChange={(e) => shapes.forEach(s => onUpdate(s.id, { customCost: parseFloat(e.target.value) }))}
                        />
                    </div>
                )}

                {/* SPECS: Wall, Sidewalk, Pool, Frames, Facade Items, AND NEW ROOF */}
                {(firstShape.type === 'roof_base' || firstShape.type === 'pergola' ||
                    firstShape.type.startsWith('frame_') || firstShape.type === 'pool' || firstShape.type === 'wall' || firstShape.type === 'sidewalk' || firstShape.type === 'gate' || firstShape.type.startsWith('roof_') || firstShape.type.startsWith('facade_')) && (
                        <div className="flex items-center gap-2">
                            {/* PERGOLA CHECKBOX */}
                            {firstShape.type === 'pergola' && (
                                <label className="flex items-center gap-1 cursor-pointer select-none mr-2 bg-zinc-900 border border-zinc-700 px-2 py-1 rounded hover:bg-zinc-800">
                                    <input
                                        type="checkbox"
                                        checked={!!firstShape.isPergolaCovered}
                                        onChange={(e) => shapes.forEach(s => onUpdate(s.id, { isPergolaCovered: e.target.checked }))}
                                        className="rounded border-zinc-700 bg-zinc-900 text-primary-500 focus:ring-primary-500 w-3 h-3"
                                    />
                                    <span className="text-[10px] uppercase font-bold text-zinc-400">Coberto</span>
                                </label>
                            )}

                            <select
                                className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white outline-none focus:border-primary-500 max-w-[140px]"
                                value={
                                    firstShape.type === 'roof_base' ? (firstShape.roofMaterial || 'fiber') :
                                        firstShape.type === 'pergola' ? (firstShape.pergolaMaterial || 'wood') :
                                            firstShape.type.startsWith('roof_') ? firstShape.type :
                                                (firstShape.customSpec ||
                                                    (firstShape.type === 'facade_door' ? 'aluminum' :
                                                        firstShape.type === 'facade_window' ? 'gold_line' :
                                                            firstShape.type === 'facade_cladding' ? 'porcelain' :
                                                                firstShape.type === 'pool' ? 'vinil' :
                                                                    firstShape.type === 'wall' ? 'alvenaria' :
                                                                        firstShape.type === 'sidewalk' ? 'concreto' :
                                                                            firstShape.type === 'gate' ? 'aluminio' : 'aluminio'))}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    // REF_ROOF
                                    if (firstShape.type === 'roof_base') {
                                        shapes.forEach(s => onUpdate(s.id, { roofMaterial: val as any }));
                                    } else if (firstShape.type === 'pergola') {
                                        shapes.forEach(s => onUpdate(s.id, { pergolaMaterial: val as any }));
                                    } else if (firstShape.type.startsWith('roof_')) { // Old types
                                        shapes.forEach(s => onUpdate(s.id, { type: val as any }));
                                    } else if (firstShape.type === 'pool') {
                                        if (setInput && input) setInput({ ...input, tipoPiscina: val as any });
                                        shapes.forEach(s => onUpdate(s.id, { customSpec: val }));
                                    } else {
                                        shapes.forEach(s => onUpdate(s.id, { customSpec: val }));
                                    }
                                }}
                            >
                                {/* ROOF BASE OPTIONS ONLY */}
                                {firstShape.type === 'roof_base' && (
                                    <>
                                        <option value="fiber">Fibrocimento</option>
                                        <option value="thermo">Termoacústica</option>
                                        <option value="slab">Laje Impermeabilizada</option>
                                        <option value="ceramic_no_ceiling">Cerâmica s/ Forro</option>
                                        <option value="ceramic_ceiling">Cerâmica c/ Forro</option>
                                    </>
                                )}
                                {/* PERGOLA OPTIONS */}
                                {firstShape.type === 'pergola' && (
                                    <>
                                        <option value="wood">Madeira</option>
                                        <option value="steel">Aço Galvanizado</option>
                                        <option value="aluminum">Alumínio</option>
                                    </>
                                )}

                                {firstShape.type.startsWith('roof_') && (
                                    <>
                                        <option value="roof_fiber">Fibrocimento</option>
                                        <option value="roof_thermo">Termoacústica</option>
                                        <option value="roof_slab">Laje Impermeabilizada</option>
                                        <option value="roof_ceramic_no_ceiling">Cerâmica s/ Forro</option>
                                        <option value="roof_ceramic_ceiling">Cerâmica c/ Forro</option>
                                    </>
                                )}
                                {firstShape.type === 'pool' && (
                                    <>
                                        <option value="vinil">Vinil</option>
                                        <option value="revestida">Alvenaria</option>
                                    </>
                                )}
                                {/* FACADE DOOR MATERIALS */}
                                {firstShape.type === 'facade_door' && (
                                    <>
                                        <option value="aluminum">Alumínio</option>
                                        <option value="slatted_aluminum">Alum. Ripado</option>
                                        <option value="wood">Madeira</option>
                                        <option value="pvc">PVC</option>
                                        <option value="acm">ACM</option>
                                    </>
                                )}
                                {/* FACADE WINDOW TYPES */}
                                {firstShape.type === 'facade_window' && (
                                    <>
                                        <option value="gold_line">Linha Gold</option>
                                        <option value="glass_curtain">Pele de Vidro</option>
                                    </>
                                )}
                                {/* FACADE CLADDING TYPES */}
                                {firstShape.type === 'facade_cladding' && (
                                    <>
                                        <option value="porcelain">Porcelanato</option>
                                        <option value="natural_stone">Pedra Natural</option>
                                        <option value="slatted_aluminum">Ripado Alum.</option>
                                    </>
                                )}
                                {firstShape.type === 'wall' && (
                                    <>
                                        <option value="alvenaria">Alvenaria</option>
                                        <option value="alambrado">Alambrado</option>
                                    </>
                                )}
                                {firstShape.type === 'sidewalk' && (
                                    <>
                                        <option value="concreto">Concreto</option>
                                        <option value="pedra_portuguesa">Pedra Port.</option>
                                    </>
                                )}
                                {firstShape.type === 'gate' && (
                                    <>
                                        <option value="aluminio">Alumínio</option>
                                        <option value="ferro">Ferro</option>
                                        <option value="madeira">Madeira</option>
                                    </>
                                )}
                                {firstShape.type.startsWith('frame_') && (
                                    <>
                                        <option value="aluminio">Alumínio</option>
                                        <option value="gold">Gold</option>
                                        <option value="pvc">PVC</option>
                                        <option value="veneziana">Venez.</option>
                                    </>
                                )}
                            </select>
                        </div>
                    )}

                {/* --- NEW EXTERIOR CONTROLS --- */}

                {/* 1. Terrain Controls */}
                {firstShape.type === 'terrain' && (
                    <div className="flex items-center gap-2 ml-4">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                className="rounded border-zinc-700 bg-zinc-900 text-primary-500 focus:ring-primary-500"
                                checked={!!firstShape.hasCleaning}
                                onChange={(e) => {
                                    shapes.forEach(s => onUpdate(s.id, { hasCleaning: e.target.checked }));
                                }}
                            />
                            <span className="text-xs font-medium text-zinc-400">Limpeza Vegetal</span>
                        </label>
                    </div>
                )}

                {/* 2. Earthwork Controls */}
                {firstShape.type === 'earthwork' && (
                    <div className="flex items-center gap-3 ml-4">
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-zinc-500 font-medium whitespace-nowrap">Ação:</span>
                            <select
                                className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white"
                                value={firstShape.earthworkType || 'cut'}
                                onChange={(e) => {
                                    shapes.forEach(s => onUpdate(s.id, { earthworkType: e.target.value as any }));
                                }}
                            >
                                <option value="cut">Retirar</option>
                                <option value="fill">Colocar</option>
                            </select>
                        </div>
                    </div>
                )}

                {/* 2. Retaining Wall Height */}
                {firstShape.type === 'retaining_wall' && (
                    <div className="flex items-center gap-2 ml-4">
                        <span className="text-xs text-zinc-500 font-medium whitespace-nowrap">Altura:</span>
                        <select
                            className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white"
                            value={firstShape.customHeight || 1.0}
                            onChange={(e) => {
                                const val = parseFloat(e.target.value);
                                shapes.forEach(s => onUpdate(s.id, { customHeight: val }));
                            }}
                        >
                            <option value="1.0">1.0m</option>
                            <option value="1.5">1.5m</option>
                            <option value="2.0">2.0m</option>
                            <option value="2.5">2.5m</option>
                            <option value="3.0">3.0m</option>
                        </select>
                    </div>
                )}

                {/* 3. Wall Height */}
                {firstShape.type === 'wall' && (
                    <div className="flex items-center gap-2 ml-4">
                        <span className="text-xs text-zinc-500 font-medium whitespace-nowrap">Altura (m):</span>
                        <input
                            type="number"
                            className="w-16 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white"
                            value={firstShape.customHeight || 2.0}
                            step="0.1"
                            onChange={(e) => {
                                const val = parseFloat(e.target.value) || 0;
                                shapes.forEach(s => onUpdate(s.id, { customHeight: val }));
                            }}
                        />
                    </div>
                )}

                {/* POOL HEATING TOGGLE (User Request) */}
                {firstShape.type === 'pool' && input && setInput && (
                    <button
                        onClick={() => setInput(prev => ({ ...prev, aquecimentoPiscina: !prev.aquecimentoPiscina }))}
                        className={"flex items-center gap-2 px-3 py-1.5 rounded border transition-all " + (input.aquecimentoPiscina ? "bg-amber-900/30 border-amber-500/50 text-amber-300" : "bg-zinc-900 border-zinc-700 text-zinc-500")}
                        title="Incluir Aquecimento Solar para Piscina"
                    >
                        {input.aquecimentoPiscina ? <CheckSquare size={14} /> : <Square size={14} />}
                        <span className="text-xs font-medium">Aquecimento</span>
                    </button>
                )}

                {/* --- EXTRAS UI CONTROLS --- */}
                {firstShape.id === 'solar' && input && setInput && (
                    <select
                        value={input.tipoSolar}
                        onChange={(e) => setInput({ ...input, tipoSolar: e.target.value as any })}
                        className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white outline-none focus:border-primary-500"
                    >
                        <option value="prep">Preparação</option>
                        <option value="completo">Sistema Completo</option>
                    </select>
                )}
                {firstShape.id === 'landscaping' && input && setInput && (
                    <select
                        value={input.tipoPaisagismo}
                        onChange={(e) => setInput({ ...input, tipoPaisagismo: e.target.value as any })}
                        className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white outline-none focus:border-primary-500"
                    >
                        <option value="basico">Básico</option>
                        <option value="completo">Completo</option>
                    </select>
                )}
                {firstShape.id === 'furniture' && input && setInput && (
                    <select
                        value={input.padraoMarcenaria}
                        onChange={(e) => setInput({ ...input, padraoMarcenaria: e.target.value as any })}
                        className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white outline-none focus:border-primary-500"
                    >
                        <option value="medio">Médio</option>
                        <option value="alto">Alto</option>
                    </select>
                )}
                {firstShape.id === 'pool' && input && setInput && (
                    <div className="flex items-center gap-2 ml-2">
                        <label className="flex items-center gap-1 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={input.aquecimentoPiscina}
                                onChange={(e) => setInput({ ...input, aquecimentoPiscina: e.target.checked })}
                                className="rounded border-zinc-700 bg-zinc-900 text-primary-500 focus:ring-primary-500"
                            />
                            <span className="text-[10px] uppercase font-bold text-zinc-500">Aquec.</span>
                        </label>
                    </div>
                )}
            </div>

            {/* Col 4: Delete */}
            <div className="col-span-1 flex justify-end">
                <button
                    onClick={() => onDelete(shapes.map(s => s.id))}
                    className="p-1.5 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded transition-colors"
                >
                    <Trash2 size={14} />
                </button>
            </div>
        </div>
    );
};

const BottomDrawer: React.FC<BottomDrawerProps> = ({ input, shapes, updateShape, onDeleteShapes, selectedShapeId, scale, factors, activeTab, results, setInput }) => {
    const [isOpen, setIsOpen] = useState(false);

    // Group Shapes logic
    const groupedShapes: Record<string, Shape[]> = {};

    shapes.forEach(shape => {
        // Find parent category
        let groupCategory = 'Outros';
        for (const [name, types] of Object.entries(GROUP_MAP)) {
            if (types.includes(shape.type)) {
                groupCategory = name;
                break;
            }
        }

        // Determine Unique Key for Grouping within Category
        // For Facade Cladding, we want individual rows to allow specific height/material mixing per segment
        // Determine Unique Key for Grouping within Category
        // For Facade Cladding, we want individual rows to allow specific height/material mixing per segment
        // NEW: For Walls, Retaining Walls, Earthwork, we ALSO want individual rows.
        // REFACTOR: Roof Items (roof_base, eaves, marquise, pergola) must also be individual per user request for flexibility.
        const isIndividual = ['facade_cladding', 'wall', 'retaining_wall', 'earthwork', 'roof_base', 'pergola', 'eaves', 'marquise'].includes(shape.type);

        const specKey = isIndividual
            ? shape.id + "::" + (shape.type) // Unique per item using ID
            : shape.type + "-" + (shape.customSpec || "") + "-" + shape.hasSlab + "-" + (shape.structuralSystem || "concreto") + "-" + (shape.customHeight || "") + "-" + (shape.customCost || "");

        // Composite key for the map
        const fullKey = groupCategory + ":::" + specKey;

        if (!groupedShapes[fullKey]) groupedShapes[fullKey] = [];
        groupedShapes[fullKey].push(shape);
    });

    // 2. INJECT EXTRAS & VIRTUAL ITEMS AS VIRTUAL SHAPES
    const breakdown = results?.breakdown || [];
    // Filter items that are categorized as extras OR roof_excess
    const virtualItems = breakdown.filter((b: any) => b.category === 'extras' || b.category === 'roof_excess');

    virtualItems.forEach((item: any) => {
        // Create a "Virtual Shape"
        const virtualShape: any = {
            id: item.id,
            type: 'extra_item',
            customSpec: item.label,
            customCost: item.value,
            // Pass area to overrideValue so it shows in the Metric Box
            overrideValue: item.area,
            points: [], // Ensure drawMode logic doesn't crash, defaulted to icon or similar?
            // Actually ShapeGroupRow checks drawMode. If we set 'extra_item', calculateShapeMetric might return 0.
            // But overrideValue takes precedence!
            drawMode: 'virtual', // Custom mode to avoid calc issues
            x: 0, y: 0, rotation: 0,
            data: { isVirtual: true, label: item.label, value: item.value }
        };

        let groupCategory = 'Projetos & Extras';
        if (item.category === 'roof_excess') groupCategory = 'Coberturas';

        const specKey = item.id + "-" + item.label; // Simple key
        const fullKey = groupCategory + ":::" + specKey;

        if (!groupedShapes[fullKey]) groupedShapes[fullKey] = [];
        groupedShapes[fullKey].push(virtualShape);
    });

    // ...

    // Wrapper for Update to handle Virtual Item Overrides (like Beirais)
    const handleShapeUpdate = (id: string, updates: Partial<Shape>) => {
        if (id === 'excess_roof') {
            // If updating overrideValue, it means user typed in the box
            if (updates.overrideValue !== undefined) {
                setInput((prev: CalculationInput) => ({ ...prev, beiralArea: updates.overrideValue }));
            }
        } else {
            updateShape(id, updates);
        }
    };

    // Re-organize into Categories -> Groups
    const categoryMap: Record<string, { key: string, shapes: Shape[] }[]> = {};
    const orderedGroups = ['Construção & Estrutura', 'Cômodos', 'Fachada', 'Coberturas', 'Esquadrias', 'Exterior & Lazer', 'Projetos & Extras'];

    Object.entries(groupedShapes).forEach(([fullKey, shapeList]) => {
        const [category, specKey] = fullKey.split(':::');
        if (!categoryMap[category]) categoryMap[category] = [];
        categoryMap[category].push({ key: specKey, shapes: shapeList });
    });

    // Base CUB Calculation
    const VALOR_BASE_CUB_SP = 3085.00;
    const currentBaseCub = VALOR_BASE_CUB_SP * input.estadoFator;

    return (
        <div className={"fixed bottom-0 left-0 lg:left-64 right-80 bg-[#09090b] border-t border-zinc-800 transition-all duration-300 z-30 flex flex-col shadow-2xl " + (isOpen ? "h-[40vh]" : "h-10")}>

            {/* Header */}
            <div
                className="h-10 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between px-6 cursor-pointer hover:bg-zinc-800 shrink-0"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="flex items-center gap-3 text-zinc-400">
                    <ListChecks size={16} className="text-primary-500" />
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-300">Quantitativo Detalhado</span>
                    <span className="text-[10px] text-zinc-600 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
                        {shapes.length} itens
                    </span>
                </div>
                {isOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
            </div>

            <div className="flex-1 overflow-auto bg-zinc-950 custom-scrollbar pb-10">

                <div className="grid grid-cols-12 gap-4 px-6 py-2 bg-zinc-900/50 border-b border-zinc-800 text-[10px] font-bold text-zinc-500 uppercase tracking-wider sticky top-0 backdrop-blur z-20">
                    <div className="col-span-3">Item/Elemento</div>
                    <div className="col-span-2">Qtd/Área</div>
                    <div className="col-span-6">Custo & Configurações</div>
                    <div className="col-span-1 text-right">Ações</div>
                </div>

                {/* --- CONTEXT AWARE CONTENT --- */}
                {(() => {


                    // 2. EXTRAS TAB -> Show Breakdown Items
                    // We now inject these into 'groupedShapes' above, so they will be rendered by the standard loop below.
                    // This block is removed to force standard rendering.

                    // 3. CASA/EXTERIOR -> Show Shapes
                    // Filter groups based on tab
                    const relevantGroups = orderedGroups.filter(g => {
                        if (activeTab === 'exterior') return g === 'Exterior & Lazer';
                        if (activeTab === 'extras' || activeTab === 'projetos') return g === 'Projetos & Extras';
                        return g !== 'Exterior & Lazer' && g !== 'Projetos & Extras'; // Casa shows everything else
                    });

                    // Show "No Items" only if it's NOT extras (since extras are calculated)
                    if (shapes.length === 0 && relevantGroups.length === 0) {
                        return (
                            <div className="flex flex-col items-center justify-center h-40 text-zinc-600">
                                <p className="text-sm">Nenhum item desenhado.</p>
                                <p className="text-xs mt-1">Utilize as ferramentas de desenho.</p>
                            </div>
                        );
                    }

                    return relevantGroups.map(categoryName => {
                        const groups = categoryMap[categoryName];
                        if (!groups || groups.length === 0) return null;

                        return (
                            <div key={categoryName} className="mb-0">
                                <div className="px-6 py-1.5 bg-zinc-950/90 border-b border-zinc-800 border-t border-zinc-800/50 text-[10px] font-bold text-primary-500 uppercase tracking-widest sticky top-8 z-10 shadow-sm">
                                    {categoryName}
                                </div>
                                {groups.map((groupData) => (
                                    <ShapeGroupRow
                                        key={categoryName + "-" + groupData.key} // Use unique specKey for React Key
                                        shapes={groupData.shapes}
                                        scale={scale}
                                        factors={factors}
                                        baseCub={currentBaseCub}
                                        onUpdate={handleShapeUpdate}
                                        onDelete={onDeleteShapes}
                                        input={input}
                                        setInput={setInput}
                                        breakdown={breakdown}
                                    />
                                ))}
                            </div>
                        );
                    });
                })()}
            </div>
        </div>
    );
};

export default BottomDrawer;