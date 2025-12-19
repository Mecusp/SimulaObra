import React from 'react';
import { X, Calculator, CircleHelp, ChevronRight } from 'lucide-react';
import { CalculationResult } from '../types';

interface CalculationDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    category: 'structure' | 'exterior' | 'extras' | null;
    results: CalculationResult;
}

const CalculationDetailsModal: React.FC<CalculationDetailsModalProps> = ({ isOpen, onClose, category, results }) => {
    if (!isOpen || !category) return null;

    const fmt = (val: number) => val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    // Safety check for debug data
    const debug = results.calculationDebug;

    const renderStructureDetail = () => {
        if (!debug) return <div className="text-red-500">Dados de depuração não disponíveis. Atualize a página.</div>;

        const { b91, weightedArea, roof, foundation } = debug;
        const finishes = results.breakdown?.filter(i => i.category === 'finishes') || [];
        const structureItems = results.breakdown?.filter(i => i.category === 'structure') || [];
        const baseTotal = structureItems.reduce((acc, curr) => acc + curr.value, 0);

        return (
            <div className="space-y-6">
                {/* 1. VARIÁVEIS BASE (B91) */}
                <div className="bg-zinc-950/50 p-4 rounded-lg border border-zinc-800">
                    <h3 className="text-zinc-300 font-semibold mb-3 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center text-xs font-bold">1</span>
                        Cálculo do B91 (Valor Unitário Base)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-2">
                        <div className="bg-zinc-900 p-3 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 block text-xs uppercase">Curva (Baseada em Área)</span>
                            <span className="font-mono text-zinc-300 font-bold">{fmt(b91.curveValue)}</span>
                        </div>
                        <div className="bg-zinc-900 p-3 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 block text-xs uppercase">Fator de Acabamento</span>
                            <span className="font-mono text-zinc-300">CUB * {b91.finishFactor.toFixed(3)}</span>
                        </div>
                        <div className="bg-zinc-900 p-3 rounded border border-primary-500/30 bg-primary-500/5">
                            <span className="text-primary-400 block text-xs uppercase font-bold">Valor B91 Final</span>
                            <span className="font-mono text-white font-bold">{fmt(b91.finalValue)}/m²</span>
                        </div>
                    </div>
                    <p className="text-[10px] text-zinc-600 italic">
                        * O B91 é a base para todos os custos estruturais. Calculado pela curva legada + padrão de acabamento.
                    </p>
                </div>

                {/* 2. ESTRUTURA (Área Ponderada) */}
                <div className="bg-zinc-950/50 p-4 rounded-lg border border-zinc-800">
                    <h3 className="text-zinc-300 font-semibold mb-3 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center text-xs font-bold">2</span>
                        Custo da Estrutura (Área Ponderada)
                    </h3>
                    <div className="space-y-2">
                        {weightedArea.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center text-xs bg-zinc-900/30 p-2 rounded">
                                <div>
                                    <span className="text-zinc-300 font-medium">{item.type}</span>
                                    <span className="text-zinc-500 ml-2">
                                        ({item.area.toFixed(1)}m² x Fator {item.factor.toFixed(2)})
                                    </span>
                                </div>
                                <div className="text-zinc-400 font-mono">
                                    = {(item.area * item.factor).toFixed(1)}m² (Pond.)
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-3 flex justify-between items-center border-t border-zinc-800 pt-2">
                        <span className="text-xs text-zinc-500">Custo Base ({weightedArea.total.toFixed(1)}m² Pond. * B91)</span>
                        <span className="text-sm font-bold text-white font-mono">{fmt(baseTotal)}</span>
                    </div>
                </div>

                {/* 3. COMPLEMENTOS (Fundação, Cobertura, Ambientes) */}
                <div className="bg-zinc-950/50 p-4 rounded-lg border border-zinc-800">
                    <h3 className="text-zinc-300 font-semibold mb-3 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center text-xs font-bold">3</span>
                        Complementos (Estruturais e Ambientes)
                    </h3>

                    <div className="space-y-3 text-sm">
                        {/* Fundação */}
                        <div className="flex justify-between items-center">
                            <div className="flex flex-col">
                                <span className="text-zinc-300 font-medium">Fundação & Lajes</span>
                                <span className="text-[10px] text-zinc-500">{foundation.formula}</span>
                            </div>
                            <span className="font-mono text-zinc-300">{fmt(foundation.value)}</span>
                        </div>

                        {/* Cobertura */}
                        <div className="flex justify-between items-center border-t border-zinc-800/50 pt-2">
                            <div className="flex flex-col">
                                <span className="text-zinc-300 font-medium">Cobertura (Telhado)</span>
                                <span className="text-[10px] text-zinc-500">Soma de áreas de telhado x Fatores</span>
                            </div>
                            <span className="font-mono text-zinc-300">{fmt(roof.total)}</span>
                        </div>

                        {/* Room Deltas */}
                        {results.breakdown?.filter(i => i.category === 'delta_room').map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center border-t border-zinc-800/50 pt-2">
                                <span className="text-zinc-300 font-medium">{item.label}</span>
                                <span className="font-mono text-zinc-300">{fmt(item.value)}</span>
                            </div>
                        ))}
                    </div>
                    <div className="mt-3 flex justify-between items-center border-t border-zinc-800 pt-2">
                        <span className="text-xs text-zinc-500">Total Complementos</span>
                        <span className="text-sm font-bold text-white font-mono">{fmt(results.detalhes.complementos)}</span>
                    </div>
                </div>

                {/* 4. ACABAMENTOS (Somente Upgrades) */}
                <div className="bg-zinc-950/50 p-4 rounded-lg border border-zinc-800">
                    <h3 className="text-zinc-300 font-semibold mb-3 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center text-xs font-bold">4</span>
                        Acabamentos (Upgrades de Material)
                    </h3>
                    <div className="space-y-1">
                        {finishes.length > 0 ? finishes.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center text-xs p-1 hover:bg-zinc-900 rounded">
                                <span className="text-zinc-400">{item.label}</span>
                                <span className="font-mono text-zinc-300">{fmt(item.value)}</span>
                            </div>
                        )) : <span className="text-xs text-zinc-600 italic">Nenhum acabamento extra selecionado.</span>}
                    </div>
                    <div className="mt-3 flex justify-between items-center border-t border-zinc-800 pt-2">
                        <span className="text-xs text-zinc-500">Total Acabamentos</span>
                        <span className="text-sm font-bold text-white font-mono">{fmt(results.detalhes.acabamento)}</span>
                    </div>
                </div>

                {/* TOTAL FINAL */}
                <div className="bg-primary-950/20 p-4 rounded-lg border border-primary-500/30 flex justify-between items-center">
                    <span className="text-primary-400 font-bold uppercase tracking-wider text-xs">Custo Total Casa</span>
                    <span className="text-xl font-bold text-white font-mono">{fmt(results.custoCasa)}</span>
                </div>
            </div>
        );
    };

    const renderExteriorDetail = () => {
        const items = results.breakdown?.filter(i => ['exterior', 'pool'].includes(i.category)) || [];

        return (
            <div className="space-y-4">
                <div className="p-4 bg-zinc-950/50 rounded-lg border border-zinc-800">
                    <p className="text-xs text-zinc-400 mb-4">
                        O custo externo é calculado item a item. A fórmula geral é: <br />
                        <code className="text-primary-400">Área * Fator Específico * CUB (ou B91)</code>
                    </p>
                    <table className="w-full text-sm text-left">
                        <thead className="text-zinc-500 font-medium text-[10px] uppercase tracking-wider bg-zinc-900">
                            <tr>
                                <th className="px-3 py-2 rounded-l">Item</th>
                                <th className="px-3 py-2 text-right rounded-r">Valor Calculado</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/50">
                            {items.map((item, idx) => (
                                <tr key={idx} className="hover:bg-zinc-900/30">
                                    <td className="px-3 py-2 text-zinc-300 text-xs">{item.label}</td>
                                    <td className="px-3 py-2 text-right font-mono text-zinc-300 text-xs">{fmt(item.value)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="flex justify-end pt-2">
                    <div className="text-right">
                        <span className="text-xs text-zinc-500 block uppercase">Total Exterior</span>
                        <span className="text-xl font-bold text-white font-mono">{fmt(results.custoExterno)}</span>
                    </div>
                </div>
            </div>
        );
    };

    const renderExtrasDetail = () => {
        const items = results.breakdown?.filter(i => i.category === 'extras') || [];

        return (
            <div className="space-y-4">
                <div className="p-4 bg-zinc-950/50 rounded-lg border border-zinc-800">
                    <p className="text-xs text-zinc-400 mb-4">
                        Inclui projetos técnicos, taxas legais e itens complementares (Energia, Ar-Condicionado, etc).
                    </p>
                    <div className="space-y-2">
                        {items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center text-sm p-2 bg-zinc-900/30 rounded border border-transparent hover:border-zinc-700 transition-colors">
                                <span className="text-zinc-300">{item.label}</span>
                                <span className="font-mono text-zinc-200 font-bold">{fmt(item.value)}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="flex justify-end pt-2">
                    <div className="text-right">
                        <span className="text-xs text-zinc-500 block uppercase">Total Extras & Projetos</span>
                        <span className="text-xl font-bold text-white font-mono">{fmt(results.custoExtras + results.custoProjetos)}</span>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-zinc-900 border border-zinc-700 w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl shadow-2xl relative">
                {/* Header */}
                <div className="p-5 border-b border-zinc-800 flex items-center justify-between shrink-0 bg-zinc-900 z-10 rounded-t-xl">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary-500/10 rounded-lg text-primary-400">
                            <Calculator size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white tracking-tight">Memorial de Cálculo</h2>
                            <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold">
                                {category === 'structure' ? 'Casa & Estrutura' : category === 'exterior' ? 'Área Externa' : 'Extras & Projetos'}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                    {category === 'structure' && renderStructureDetail()}
                    {category === 'exterior' && renderExteriorDetail()}
                    {category === 'extras' && renderExtrasDetail()}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-zinc-800 bg-zinc-900/50 text-center shrink-0 rounded-b-xl">
                    <div className="flex items-center justify-center gap-2 text-[10px] text-zinc-500">
                        <CircleHelp size={12} />
                        <p>Valores baseados no CUB/SP e índices de mercado. Margem de erro estimados em ±15%.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CalculationDetailsModal;
