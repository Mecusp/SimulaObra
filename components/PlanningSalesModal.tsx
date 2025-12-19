import React from 'react';
import { FileText, CheckCircle2, Lock, X, PieChart, CalendarDays, ScrollText } from 'lucide-react';

interface PlanningSalesModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    cost: number;
}

const PlanningSalesModal: React.FC<PlanningSalesModalProps> = ({ isOpen, onClose, onConfirm, cost }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-zinc-950/90 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="bg-zinc-900 border border-zinc-700 w-full max-w-lg rounded-2xl shadow-2xl relative flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">

                {/* Header */}
                <div className="p-6 border-b border-zinc-800 flex justify-between items-start">
                    <div>
                        <h2 className="text-xl font-bold text-white mb-1">Confirmar Relatório</h2>
                        <p className="text-sm text-zinc-400">Você está prestes a gerar o planejamento completo.</p>
                    </div>
                    <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">

                    {/* Feature Visualization */}
                    <div className="bg-zinc-950/50 rounded-xl p-4 border border-zinc-800/50">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-lg bg-primary-500/10 flex items-center justify-center text-primary-500">
                                <FileText size={20} />
                            </div>
                            <div>
                                <h3 className="font-medium text-white text-sm">Planejamento Físico-Financeiro</h3>
                                <p className="text-xs text-zinc-500">Documento PDF Profissional</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <FeatureRow icon={PieChart} label="Custos por Etapa (Materiais vs Mão de Obra)" />
                            <FeatureRow icon={CalendarDays} label="Cronograma de Obra (Gráfico de Gantt)" />
                            <FeatureRow icon={ScrollText} label="Resumo Executivo para Cotações" />
                        </div>
                    </div>

                    {/* Cost Info */}
                    <div className="flex items-center justify-between px-4 py-3 bg-zinc-800/30 rounded-lg border border-zinc-800">
                        <span className="text-sm text-zinc-400">Custo do Relatório</span>
                        <span className="text-white font-mono font-bold">{cost} Tokens</span>
                    </div>

                </div>

                {/* Footer */}
                <div className="p-6 border-t border-zinc-800 bg-zinc-900/50 flex flex-col gap-3">
                    <button
                        onClick={onConfirm}
                        className="w-full py-3 rounded-lg bg-primary-600 hover:bg-primary-500 text-white font-bold transition-all shadow-lg shadow-primary-500/10 flex items-center justify-center gap-2"
                    >
                        <span>Gerar Relatório Agora</span>
                    </button>

                    <button
                        onClick={onClose}
                        className="w-full py-2.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors text-sm"
                    >
                        Cancelar
                    </button>

                    <div className="flex justify-center items-center gap-1.5 text-[10px] text-zinc-600 mt-2">
                        <Lock size={10} />
                        <span>Transação segura e instantânea</span>
                    </div>
                </div>

            </div>
        </div>
    );
};

const FeatureRow = ({ icon: Icon, label }: { icon: any, label: string }) => (
    <div className="flex items-center gap-3 text-zinc-400 text-sm">
        <Icon size={14} className="text-zinc-600" />
        <span>{label}</span>
    </div>
);

export default PlanningSalesModal;
