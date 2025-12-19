import React, { useRef } from 'react';
import { X, Printer, Calendar, DollarSign, Download, FileText, CheckCircle2 } from 'lucide-react';
import { CalculationResult } from '../types';

interface PlanningModalProps {
    isOpen: boolean;
    onClose: () => void;
    results: CalculationResult;
    input: any;
    projectName?: string;
}

const PlanningModal: React.FC<PlanningModalProps> = ({ isOpen, onClose, results, input, projectName }) => {
    if (!isOpen) return null;

    const contentRef = useRef<HTMLDivElement>(null);

    const handlePrint = () => {
        window.print();
    };

    // --- DATA PROCESSING FOR EXECUTIVE BUDGET ---
    // We categorize breakdown items into stages
    const STAGES = [
        { id: 'preliminaries', label: 'Serviços Preliminares & Projetos', categories: ['projects', 'extras'] },
        { id: 'foundation', label: 'Fundação & Movimentação de Terra', categories: ['foundation', 'earthwork'] },
        { id: 'structure', label: 'Estrutura & Lajes', categories: ['structure'] },
        { id: 'walls', label: 'Alvenaria & Vedação', categories: ['facade'] }, // Simplified mapping
        { id: 'roof', label: 'Cobertura & Telhado', categories: ['roof'] },
        { id: 'installations', label: 'Instalações (Elétrica/Hidráulica)', categories: ['delta_room'] }, // Icons primarily drive this
        { id: 'finishes', label: 'Acabamentos & Revestimentos', categories: ['finishes', 'porcelain_floor', 'esquadrias'] },
        { id: 'exterior', label: 'Área Externa & Paisagismo', categories: ['exterior', 'pool', 'deck', 'garden', 'sidewalk'] }
    ];

    // Helper to sum value by categories
    const getStageValue = (categories: string[]) => {
        return results.breakdown?.filter(i => categories.includes(i.category))
            .reduce((acc, curr) => acc + curr.value, 0) || 0;
    };

    const budgetRows = STAGES.map(stage => {
        const total = getStageValue(stage.categories);
        // Heuristic Split: 45% Labor, 55% Materials (Standard Construction)
        // Exceptions could be made (e.g. Projects is 100% Labor/Service), but keeping simple for now.
        const isServices = stage.id === 'preliminaries';
        const materialRatio = isServices ? 0.05 : 0.55;
        const laborRatio = isServices ? 0.95 : 0.45;

        return {
            ...stage,
            total,
            material: total * materialRatio,
            labor: total * laborRatio,
            months: [1, 2, 3] // Placeholder for gantt logic
        };
    });

    // Add "Others" to Preliminaries or distribute if anything missed?
    // Current mapping covers most known categories.

    const totalBudget = budgetRows.reduce((acc, r) => acc + r.total, 0);

    // --- GANTT LOGIC (SIMULATED) ---
    // Total duration based on cost/size. e.g. 1 month per 30m2 + 2 months base?
    const totalArea = results.areaTotal || 100;
    const estimatedMonths = Math.max(4, Math.ceil(totalArea / 25)); // rough estimate

    const ganttData = budgetRows.map((row, index) => {
        // Staggered start
        const startMonth = Math.floor(index * (estimatedMonths / STAGES.length) * 0.7);
        const duration = Math.max(1, Math.ceil(estimatedMonths / STAGES.length));
        return { ...row, startMonth, duration };
    });

    const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });


    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto print:p-0 print:bg-white print:static">

            {/* SCREEN ONLY CONTROLS */}
            <div className="fixed top-6 right-6 flex items-center gap-2 print:hidden z-50">
                <button
                    onClick={handlePrint}
                    className="bg-white text-black px-4 py-2 rounded-full font-bold shadow-lg flex items-center gap-2 hover:bg-zinc-200"
                >
                    <Printer size={18} /> Imprimir / PDF
                </button>
                <button
                    onClick={onClose}
                    className="bg-zinc-800 text-white p-2 rounded-full shadow-lg hover:bg-zinc-700"
                >
                    <X size={20} />
                </button>
            </div>

            {/* DOCUMENT SHEET (A4 Aspect Ratio approx) */}
            <div
                ref={contentRef}
                className="bg-white w-full max-w-[210mm] min-h-[297mm] mx-auto p-[15mm] shadow-2xl animate-in zoom-in-95 duration-300 text-zinc-900 print:shadow-none print:w-full print:max-w-none print:m-0"
            >
                {/* --- HEADER --- */}
                <div className="border-b-2 border-zinc-900 pb-6 mb-8 flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 mb-1">Planejamento Físico-Financeiro</h1>
                        <p className="text-zinc-500 text-sm">Relatório Executivo Simplificado</p>
                    </div>
                    <div className="text-right">
                        <div className="text-xs text-zinc-400 uppercase tracking-widest mb-1">Projeto</div>
                        <div className="font-bold text-lg">{projectName || 'Minha Obra'}</div>
                        <div className="text-xs text-zinc-500 mt-1">{new Date().toLocaleDateString()}</div>
                    </div>
                </div>

                {/* --- SUMMARY METRICS --- */}
                <div className="grid grid-cols-4 gap-6 mb-10 bg-zinc-50 p-6 rounded-xl border border-zinc-100 print:border hover:border-zinc-300 transition-colors">
                    <div>
                        <div className="text-[10px] uppercase text-zinc-500 font-bold tracking-widest mb-1">Área Total</div>
                        <div className="text-2xl font-bold text-zinc-800">{results.areaTotal.toFixed(1)}m²</div>
                    </div>
                    <div>
                        <div className="text-[10px] uppercase text-zinc-500 font-bold tracking-widest mb-1">Custo Total</div>
                        <div className="text-2xl font-bold text-primary-600">{fmt(totalBudget)}</div>
                    </div>
                    <div>
                        <div className="text-[10px] uppercase text-zinc-500 font-bold tracking-widest mb-1">Custo/m² Estimado</div>
                        <div className="text-2xl font-bold text-zinc-800">{fmt(totalBudget / (results.areaTotal || 1))}</div>
                    </div>
                    <div>
                        <div className="text-[10px] uppercase text-zinc-500 font-bold tracking-widest mb-1">Prazo Estimado</div>
                        <div className="text-2xl font-bold text-zinc-800">{estimatedMonths} Meses</div>
                    </div>
                </div>

                {/* --- EXECUTIVE BUDGET TABLE --- */}
                <div className="mb-12">
                    <h2 className="text-lg font-bold flex items-center gap-2 mb-4 border-l-4 border-primary-500 pl-3">
                        <DollarSign size={20} className="text-primary-500" /> Orçamento por Etapa
                    </h2>

                    <div className="w-full border border-zinc-200 rounded-lg overflow-hidden text-sm">
                        <div className="grid grid-cols-12 bg-zinc-100 p-3 font-bold text-zinc-600 uppercase text-xs border-b border-zinc-200">
                            <div className="col-span-5">Etapa / Disciplina</div>
                            <div className="col-span-2 text-right">Materiais (Est.)</div>
                            <div className="col-span-2 text-right">Mão de Obra (Est.)</div>
                            <div className="col-span-3 text-right">Total</div>
                        </div>

                        {budgetRows.map((row, i) => (
                            <div key={i} className="grid grid-cols-12 p-3 border-b border-zinc-100 hover:bg-zinc-50">
                                <div className="col-span-5 font-medium text-zinc-800 flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-300"></div> {row.label}
                                </div>
                                <div className="col-span-2 text-right text-zinc-500">{fmt(row.material)}</div>
                                <div className="col-span-2 text-right text-zinc-500">{fmt(row.labor)}</div>
                                <div className="col-span-3 text-right font-bold text-zinc-800">{fmt(row.total)}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* --- MACRO GANTT CHART --- */}
                <div className="mb-12 page-break-inside-avoid">
                    <h2 className="text-lg font-bold flex items-center gap-2 mb-6 border-l-4 border-indigo-500 pl-3">
                        <Calendar size={20} className="text-indigo-500" /> Cronograma Físico (Macro)
                    </h2>

                    <div className="bg-white border border-zinc-200 rounded-xl p-6">
                        {/* Timeline Header */}
                        <div className="grid grid-cols-12 gap-1 mb-4 border-b border-zinc-100 pb-2">
                            <div className="col-span-3 text-xs font-bold text-zinc-400 uppercase tracking-wider">Etapa</div>
                            <div className="col-span-9 grid" style={{ gridTemplateColumns: `repeat(${estimatedMonths}, 1fr)` }}>
                                {Array.from({ length: estimatedMonths }).map((_, i) => (
                                    <div key={i} className="text-center text-[10px] text-zinc-400 font-bold">M{i + 1}</div>
                                ))}
                            </div>
                        </div>

                        {/* Bars */}
                        {ganttData.map((row, i) => (
                            <div key={i} className="grid grid-cols-12 gap-1 mb-3 items-center group">
                                <div className="col-span-3 text-xs font-medium text-zinc-700 truncate pr-2">{row.label}</div>
                                <div className="col-span-9 relative h-6 bg-zinc-50 rounded-full overflow-hidden">
                                    {/* Simple Grid Lines */}
                                    <div className="absolute inset-0 grid w-full h-full" style={{ gridTemplateColumns: `repeat(${estimatedMonths}, 1fr)` }}>
                                        {Array.from({ length: estimatedMonths }).map((_, idx) => (
                                            <div key={idx} className="border-r border-zinc-200/50 h-full"></div>
                                        ))}
                                    </div>

                                    {/* The Bar */}
                                    <div
                                        className="absolute top-1 bottom-1 rounded-full bg-indigo-500 opacity-80 group-hover:opacity-100 transition-all shadow-sm flex items-center px-2"
                                        style={{
                                            left: `${(row.startMonth / estimatedMonths) * 100}%`,
                                            width: `${(row.duration / estimatedMonths) * 100}%`
                                        }}
                                    >
                                        {/* Optional Value in bar if fits */}
                                        <span className="text-[8px] text-white font-bold opacity-0 group-hover:opacity-100 whitespace-nowrap">{Math.round((row.total / totalBudget) * 100)}%</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* --- DISCLAIMER FOOTER --- */}
                <div className="mt-auto pt-8 border-t border-zinc-200 text-center">
                    <p className="text-xs text-zinc-400 max-w-2xl mx-auto">
                        Este documento é uma estimativa inicial baseada nos parâmetros do CUB (Custo Unitário Básico) e índices de mercado.
                        Valores de mão de obra e materiais podem variar de acordo com região, fornecedores e complexidade executiva.
                        Recomendamos a contratação de um orçamentista para validação final.
                    </p>
                    <div className="flex items-center justify-center gap-2 mt-4 opacity-50">
                        <div className="font-bold text-zinc-800">SimulaObra</div>
                        <div className="text-[10px] bg-zinc-200 text-zinc-600 px-1 rounded">IA 2.0</div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default PlanningModal;
