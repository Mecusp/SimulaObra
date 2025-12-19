import React, { useState } from 'react';
import { Sparkles, ArrowRight, ShieldCheck, Heart, CheckCircle2, Home, Lock } from 'lucide-react';

interface CreditsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const CreditsModal: React.FC<CreditsModalProps> = ({ isOpen, onClose }) => {
    const [view, setView] = useState<'intro' | 'packages'>('intro');

    if (!isOpen) return null;

    const handleBuyClick = (pkg: string) => {
        // Mock integration
        alert(`Redirecionando para pagamento do pacote: ${pkg}`);
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-zinc-950/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-8 duration-500 relative flex flex-col min-h-[550px]">

                {/* --- INTRO VIEW --- */}
                {view === 'intro' && (
                    <div className="relative w-full flex-1 flex flex-col items-center justify-center p-8 text-center bg-zinc-900">
                        {/* Background Decor */}
                        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-primary-900/20 to-transparent pointer-events-none" />

                        <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-full flex items-center justify-center shadow-2xl shadow-primary-500/30 mb-8 transform hover:scale-105 transition-transform duration-500 border-4 border-zinc-800">
                            <Home className="text-white" size={48} />
                        </div>

                        <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
                            Sua Casa, Sem Segredos. 🏡
                        </h2>

                        <p className="text-lg md:text-xl text-zinc-300 max-w-2xl mb-10 leading-relaxed font-light">
                            Você já usou seus créditos gratuitos. <br />
                            <strong className="text-white font-medium">Não comece sua obra no escuro.</strong> Garanta acesso total para saber exatamente quanto vai gastar em cada etapa e <span className="text-primary-400 font-bold underline decoration-primary-400/30 underline-offset-4">evite ser enganado</span> por orçamentos vagos.
                        </p>

                        <div className="bg-zinc-800/50 p-6 rounded-2xl border border-zinc-700 mb-8 w-full max-w-xl">
                            <div className="flex items-start gap-4 text-left">
                                <ShieldCheck className="text-green-400 shrink-0 mt-1" size={24} />
                                <div>
                                    <h4 className="text-white font-bold text-lg mb-1">Segurança para sua Família</h4>
                                    <p className="text-zinc-400 text-sm">Saiba o custo real de materiais e mão de obra antes de gastar 1 centavo. Proteja seu patrimônio.</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
                            <button
                                onClick={() => setView('packages')}
                                className="flex-1 py-4 rounded-full bg-primary-600 hover:bg-primary-500 text-white font-bold text-lg shadow-xl shadow-primary-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-3 group"
                            >
                                Proteger Minha Obra
                                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                            <button
                                onClick={onClose}
                                className="px-6 py-4 rounded-full text-zinc-500 hover:text-white font-medium text-sm transition-colors hover:bg-zinc-800"
                            >
                                Apenas olhar
                            </button>
                        </div>
                    </div>
                )}

                {/* --- PACKAGES VIEW --- */}
                {view === 'packages' && (
                    <div className="w-full flex-1 p-6 md:p-10 bg-zinc-950 flex flex-col justify-center">
                        <div className="flex items-center justify-between mb-10 max-w-4xl mx-auto w-full">
                            <div>
                                <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">Escolha a Melhor Opção para Você ❤️</h3>
                                <p className="text-zinc-400">Investimento único para ter paz de espírito na sua construção.</p>
                            </div>
                            <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">Fechar</button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto w-full items-center">

                            {/* PACOTE 1: CASA SEGURA (BASIC) */}
                            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 flex flex-col hover:border-zinc-700 transition-colors relative group">
                                <div className="mb-6">
                                    <h4 className="font-bold text-xl text-zinc-200 flex items-center gap-2 mb-2">
                                        <Home size={22} className="text-zinc-500" /> Casa Segura
                                    </h4>
                                    <p className="text-sm text-zinc-500 h-10">Ideal para quem vai construir ou reformar a própria casa.</p>
                                </div>

                                <div className="mb-8 p-4 bg-zinc-950 rounded-2xl border border-zinc-800">
                                    <div className="flex items-end gap-1 mb-1">
                                        <span className="text-3xl font-bold text-white">R$ 19,90</span>
                                        <span className="text-xs text-zinc-500 mb-1.5">/ 30 dias</span>
                                    </div>
                                    <div className="text-xs text-green-400 font-medium flex items-center gap-1">
                                        <Lock size={10} /> Compra Segura
                                    </div>
                                </div>

                                <ul className="space-y-4 mb-8 flex-1">
                                    <li className="flex items-start gap-3 text-sm text-zinc-300">
                                        <CheckCircle2 size={18} className="text-zinc-600 shrink-0 mt-0.5" />
                                        <span>Simule até <strong>R$ 1 Milhão</strong> em obras</span>
                                    </li>
                                    <li className="flex items-start gap-3 text-sm text-zinc-300">
                                        <CheckCircle2 size={18} className="text-zinc-600 shrink-0 mt-0.5" />
                                        <span>Acesso a todos os Acabamentos</span>
                                    </li>
                                    <li className="flex items-start gap-3 text-sm text-zinc-300">
                                        <CheckCircle2 size={18} className="text-zinc-600 shrink-0 mt-0.5" />
                                        <span>Relatório de Materiais</span>
                                    </li>
                                </ul>

                                <button onClick={() => handleBuyClick('casa_segura')} className="w-full py-4 rounded-xl border border-zinc-700 text-white font-bold hover:bg-zinc-800 transition-colors">
                                    Escolher Básico
                                </button>
                            </div>

                            {/* PACOTE 2: LIBERDADE (BEST VALUE) */}
                            <div className="bg-gradient-to-b from-zinc-800 to-zinc-900 border-2 border-primary-600 rounded-3xl p-8 flex flex-col shadow-2xl shadow-primary-900/20 transform md:scale-105 z-10 relative">
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary-600 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg uppercase tracking-wide">
                                    Recomendado para Famílias
                                </div>

                                <div className="mb-6 mt-2">
                                    <h4 className="font-bold text-2xl text-white flex items-center gap-2 mb-2">
                                        <Heart size={24} className="text-primary-500 fill-primary-500" /> Liberdade Total
                                    </h4>
                                    <p className="text-sm text-zinc-400 h-10">Teste decorações e terrenos diferentes sem medo de errar.</p>
                                </div>

                                <div className="mb-8 p-4 bg-zinc-950/50 rounded-2xl border border-primary-500/30">
                                    <div className="flex items-end gap-1 mb-1">
                                        <span className="text-4xl font-bold text-white">R$ 49,90</span>
                                        <span className="text-xs text-zinc-400 mb-1.5">/ 30 dias</span>
                                    </div>
                                    <div className="text-xs text-primary-300 font-medium">
                                        O valor de um jantar para salvar sua obra.
                                    </div>
                                </div>

                                <ul className="space-y-4 mb-8 flex-1">
                                    <li className="flex items-start gap-3 text-sm text-white font-medium">
                                        <CheckCircle2 size={18} className="text-primary-500 shrink-0 mt-0.5" />
                                        <span>Simule até <strong className="text-primary-400">R$ 10 Milhões</strong></span>
                                    </li>
                                    <li className="flex items-start gap-3 text-sm text-white">
                                        <CheckCircle2 size={18} className="text-primary-500 shrink-0 mt-0.5" />
                                        <span>Teste ilimitadas opções de design</span>
                                    </li>
                                    <li className="flex items-start gap-3 text-sm text-white">
                                        <CheckCircle2 size={18} className="text-primary-500 shrink-0 mt-0.5" />
                                        <span>Segurança máxima no orçamento</span>
                                    </li>
                                </ul>

                                <button onClick={() => handleBuyClick('liberdade')} className="w-full py-4 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold transition-all shadow-lg shadow-primary-600/25 active:scale-[0.98] ring-offset-2 focus:ring-2 ring-primary-500 ring-offset-zinc-900">
                                    Quero Segurança Total
                                </button>
                            </div>

                        </div>

                        <div className="text-center mt-8 text-zinc-500 text-xs">
                            Pagamento seguro via PIX ou Cartão. Satisfação garantida.
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default CreditsModal;
