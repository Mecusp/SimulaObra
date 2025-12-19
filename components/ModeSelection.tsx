import React from 'react';
import { MousePointer2, Settings2, Monitor, Smartphone, CheckCircle2 } from 'lucide-react';
import { AppMode } from '../types';

interface ModeSelectionProps {
    onSelectMode: (mode: AppMode) => void;
}

export const ModeSelection: React.FC<ModeSelectionProps> = ({ onSelectMode }) => {
    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-6 bg-zinc-950">
            <div className="max-w-4xl w-full">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-white mb-4">Escolha seu Modo de Trabalho</h2>
                    <p className="text-zinc-400">Selecione a ferramenta ideal para o seu momento atual.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* SIMPLIFIED MODE */}
                    <button
                        onClick={() => onSelectMode('simplified')}
                        className="group relative flex flex-col p-8 bg-zinc-900/50 border border-zinc-800 rounded-3xl hover:border-primary-500/50 hover:bg-zinc-900 transition-all duration-300 text-left outline-none focus:ring-2 focus:ring-primary-500"
                    >
                        <div className="mb-6 inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-zinc-800 text-primary-400 group-hover:bg-primary-500 group-hover:text-white transition-colors duration-300">
                            <Settings2 size={28} />
                        </div>

                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-bold tracking-widest text-primary-500 uppercase">Rápido & Prático</span>
                            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-800 text-[10px] text-zinc-400">
                                <Smartphone size={10} />
                                Mobile OK
                            </div>
                        </div>

                        <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-primary-400 transition-colors">Modo Simplificado</h3>

                        <p className="text-zinc-400 mb-8 leading-relaxed">
                            Ideal para orçamentos rápidos. Responda perguntas sobre a sua casa e obtenha o custo estimado em segundos. Sem necessidade de desenho.
                        </p>

                        <ul className="space-y-3 mt-auto">
                            {[
                                "Focado em Configuração",
                                "Ideal para Celular e Tablet",
                                "Simulação Ágil",
                                "Baseado na Metodologia Odecam"
                            ].map((item, i) => (
                                <li key={i} className="flex items-center gap-3 text-sm text-zinc-300">
                                    <CheckCircle2 size={16} className="text-primary-500/50" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </button>

                    {/* ADVANCED MODE */}
                    <button
                        onClick={() => onSelectMode('advanced')}
                        className="group relative flex flex-col p-8 bg-zinc-900/50 border border-zinc-800 rounded-3xl hover:border-primary-500/50 hover:bg-zinc-900 transition-all duration-300 text-left outline-none focus:ring-2 focus:ring-primary-500"
                    >
                        <div className="mb-6 inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-zinc-800 text-primary-400 group-hover:bg-primary-500 group-hover:text-white transition-colors duration-300">
                            <MousePointer2 size={28} />
                        </div>

                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-bold tracking-widest text-primary-500 uppercase">Detalhamento Máximo</span>
                            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-800 text-[10px] text-zinc-400">
                                <Monitor size={10} />
                                Desktop Only
                            </div>
                        </div>

                        <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-primary-400 transition-colors">Modo Avançado</h3>

                        <p className="text-zinc-400 mb-8 leading-relaxed">
                            Desenhe sobre a sua planta baixa e obtenha quantitativos e custos precisos de cada ambiente, fachada e área externa.
                        </p>

                        <ul className="space-y-3 mt-auto">
                            {[
                                "Ferramenta de Desenho Profissional",
                                "Upload de Planta Baixa (PDF/JPG)",
                                "Quantitativos Detalhados",
                                "Configuração Granular"
                            ].map((item, i) => (
                                <li key={i} className="flex items-center gap-3 text-sm text-zinc-300">
                                    <CheckCircle2 size={16} className="text-primary-500/50" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </button>
                </div>

                <p className="mt-12 text-center text-zinc-600 text-sm">
                    Você poderá trocar de modo a qualquer momento nas configurações do projeto.
                </p>
            </div>
        </div>
    );
};
