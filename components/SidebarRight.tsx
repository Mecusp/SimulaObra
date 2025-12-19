import React, { useState } from 'react';
import { CalculationResult } from '../types';
import { ChevronRight, ChevronDown, ChevronUp, Ruler, Sparkles, FileText, ArrowRight, ShieldCheck } from 'lucide-react';
import CalculationDetailsModal from './CalculationDetailsModal';

interface SidebarRightProps {
    results: CalculationResult;
    collapsed: boolean;
    setCollapsed: (c: boolean) => void;
    onGenerateAI: () => void;
}

const SidebarRight: React.FC<SidebarRightProps> = ({ results, collapsed, setCollapsed, onGenerateAI }) => {
    const fmt = (val: number) => val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

    const [expandedSection, setExpandedSection] = useState<string | null>('casa');
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [activeCategory, setActiveCategory] = useState<'structure' | 'exterior' | 'extras' | null>(null);

    const openDetails = (cat: 'structure' | 'exterior' | 'extras', e: React.MouseEvent) => {
        e.stopPropagation();
        setActiveCategory(cat);
        setIsDetailsOpen(true);
    };

    const toggleSection = (sec: string) => {
        setExpandedSection(expandedSection === sec ? null : sec);
    };

    if (collapsed) {
        return (
            <aside className="w-12 bg-zinc-950 border-l border-zinc-800 flex flex-col items-center py-6 gap-6 relative shadow-xl shrink-0">
                <button onClick={() => setCollapsed(false)} className="p-2 bg-zinc-900 border border-zinc-700 rounded-lg text-zinc-400 hover:text-white transition-all">
                    <ChevronRight size={18} className="rotate-180" />
                </button>
                <div className="flex flex-col gap-6 mt-4">
                    <Ruler size={18} className="text-zinc-600" />
                    <Sparkles size={18} className="text-primary-500" />
                </div>
            </aside>
        );
    }

    return (
        <aside className="w-80 bg-zinc-950 border-l border-zinc-800 flex flex-col h-full z-40 relative shadow-2xl shrink-0 transition-all duration-300 overflow-hidden">

            <CalculationDetailsModal
                isOpen={isDetailsOpen}
                onClose={() => setIsDetailsOpen(false)}
                category={activeCategory}
                results={results}
            />

            {/* HEADER */}
            <div className="p-6 border-b border-zinc-900 flex items-center justify-between shrink-0 bg-zinc-950/50 backdrop-blur-sm">
                <div className="flex flex-col">
                    <h2 className="text-xs font-black text-zinc-500 uppercase tracking-[0.2em]">Resumo Financeiro</h2>
                </div>
                <button onClick={() => setCollapsed(true)} className="p-1.5 hover:bg-zinc-900 rounded-lg text-zinc-600 hover:text-white transition-colors">
                    <ChevronRight size={18} />
                </button>
            </div>

            {/* TOTAL HERO - CLEAN & PROFESSIONAL */}
            <div className="p-6 shrink-0">
                <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-600/10 to-indigo-600/10 rounded-2xl blur-xl group-hover:opacity-100 opacity-50 transition-opacity" />
                    <div className="relative bg-zinc-900/40 border border-white/[0.05] p-6 rounded-2xl shadow-inner backdrop-blur-md">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Total Estimado Obra</span>
                        </div>
                        <div className="text-3xl font-bold text-white tracking-tight flex items-baseline gap-1">
                            <span className="text-sm font-medium text-zinc-500 mr-1">R$</span>
                            <span className="font-mono text-primary-400">{results.totalGeral.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</span>
                        </div>
                        <div className="mt-4 flex items-center justify-between text-[11px] text-zinc-500 border-t border-zinc-800/50 pt-3 italic">
                            <span>Base: {(results.areaTotal || 0).toFixed(0)}m² projetado</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* CONTENT LIST - NO SCROLLBARS FOR MAIN CATEGORIES */}
            <div className="flex-1 overflow-y-auto px-6 space-y-2 custom-scrollbar pb-6">

                <AccordionItem
                    title="Construção da Casa"
                    total={results.custoCasa}
                    isOpen={expandedSection === 'casa'}
                    onToggle={() => toggleSection('casa')}
                    onHelp={(e: any) => openDetails('structure', e)}
                >
                    {['structure', 'foundation', 'roof', 'delta_room', 'finishes', 'facade', 'esquadrias']
                        .flatMap(cat => results.breakdown?.filter(i => i.category === cat) || [])
                        .map(i => (
                            <DetailRow key={i.id} label={i.label} value={i.value} />
                        ))
                    }
                </AccordionItem>

                <AccordionItem
                    title="Área Externa & Lazer"
                    total={results.custoExterno}
                    isOpen={expandedSection === 'externo'}
                    onToggle={() => toggleSection('externo')}
                    onHelp={(e: any) => openDetails('exterior', e)}
                >
                    <DetailRow label="Muros/Fechamentos" value={results.detalhes.muros} />
                    <DetailRow label="Lazer (Piscina/Deck)" value={results.detalhes.lazer} />
                </AccordionItem>

                <AccordionItem
                    title="Projetos & Serviços"
                    total={results.custoExtras + results.custoProjetos}
                    isOpen={expandedSection === 'extras'}
                    onToggle={() => toggleSection('extras')}
                    onHelp={(e: any) => openDetails('extras', e)}
                >
                    {results.breakdown?.filter(i => i.category === 'extras').map(i => (
                        <DetailRow key={i.id} label={i.label} value={i.value} />
                    ))}
                    {(!results.breakdown || results.breakdown.filter(i => i.category === 'extras').length === 0) && (
                        <span className="text-[10px] text-zinc-600 italic pl-1">Seleção vazia.</span>
                    )}
                </AccordionItem>

            </div>

            {/* PREMIUM BUTTON - ELEGANT & PROFESSIONAL */}
            <div className="p-6 border-t border-zinc-900 bg-zinc-950/80 backdrop-blur-sm shrink-0">
                <button
                    onClick={onGenerateAI}
                    className="w-full relative group p-1 transition-all active:scale-[0.98]"
                >
                    {/* Professional Gradient Border */}
                    <div className="absolute inset-0 bg-gradient-to-r from-primary-500/50 via-indigo-500/50 to-primary-500/50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-[2px]" />

                    <div className="relative bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 group-hover:border-zinc-700 transition-all rounded-xl p-4 flex flex-col items-center gap-3">
                        <div className="flex items-center gap-2 mb-1">
                            <Sparkles size={14} className="text-primary-400" />
                            <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Premium</span>
                            <Sparkles size={14} className="text-primary-400" />
                        </div>

                        <div className="flex flex-col items-center">
                            <span className="text-sm font-bold text-white tracking-wide">Plano Físico-Financeiro</span>
                            <div className="h-0.5 w-8 bg-primary-500 mt-1 group-hover:w-16 transition-all duration-500" />
                        </div>

                        <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 font-medium">
                            <FileText size={12} />
                            Relatório Cronológico Completo
                        </div>
                    </div>
                </button>
            </div>
        </aside>
    );
};

const AccordionItem = ({ title, total, isOpen, onToggle, children, onHelp }: any) => {
    const fmt = (val: number) => val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
    return (
        <div className="bg-transparent border-b border-zinc-900/50 last:border-0 pb-1">
            <div
                className="flex items-center justify-between cursor-pointer py-3 hover:bg-zinc-900/30 px-2 rounded-lg transition-colors"
                onClick={onToggle}
            >
                <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{title}</span>
                    <span className="text-sm font-bold text-zinc-200">{fmt(total)}</span>
                </div>
                <div className="flex items-center gap-3">
                    {onHelp && (
                        <button onClick={onHelp} className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-600 hover:text-primary-400 transition-colors">
                            <ShieldCheck size={14} />
                        </button>
                    )}
                    <div className={`p-1 rounded-md bg-zinc-900 border border-zinc-800 transition-transform ${isOpen ? 'rotate-180' : ''}`}>
                        <ChevronDown size={12} className="text-zinc-500" />
                    </div>
                </div>
            </div>
            {isOpen && (
                <div className="mt-2 space-y-1.5 pb-4 px-2 animate-in fade-in slide-in-from-top-1 duration-200">
                    {children}
                </div>
            )}
        </div>
    );
};

const DetailRow = ({ label, value }: { label: string, value: number }) => (
    <div className="flex justify-between items-center text-[11px] group">
        <span className="text-zinc-600 group-hover:text-zinc-400 transition-colors">{label}</span>
        <span className="text-zinc-400 font-mono text-[10px]">{value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}</span>
    </div>
);

export default SidebarRight;