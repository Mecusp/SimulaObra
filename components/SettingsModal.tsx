
import React from 'react';
import { X, Moon, Sun, MapPin, Hammer } from 'lucide-react';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    theme: 'light' | 'dark';
    toggleTheme: () => void;
    selectedState: number;
    onUpdateState: (val: number) => void;
    finishingStandard: number;
    onUpdateFinishing: (val: number) => void;
    projectName: string;
    onUpdateProjectName: (val: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
    isOpen, onClose, theme, toggleTheme, selectedState, onUpdateState, finishingStandard, onUpdateFinishing, projectName, onUpdateProjectName
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-zinc-900 border border-zinc-700 w-full max-w-md rounded-2xl shadow-2xl p-6 relative">

                <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors">
                    <X size={20} />
                </button>

                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    Configurações
                </h2>

                <div className="space-y-6">

                    {/* PROJECT NAME */}
                    <div className="space-y-2">
                        <label className="text-sm text-zinc-400 font-medium">Nome do Projeto</label>
                        <input
                            type="text"
                            value={projectName}
                            onChange={(e) => onUpdateProjectName(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none focus:border-primary-500 transition-all font-medium"
                            placeholder="Ex: Minha Casa"
                        />
                    </div>

                    {/* THEME */}
                    <div className="flex items-center justify-between p-3 bg-zinc-950/50 rounded-xl border border-zinc-800">
                        <span className="text-sm text-zinc-300 font-medium">Tema da Interface</span>
                        <button
                            onClick={toggleTheme}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors text-xs"
                        >
                            {theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
                            <span>{theme === 'dark' ? 'Modo Escuro' : 'Modo Claro'}</span>
                        </button>
                    </div>

                    {/* STATE / CUB */}
                    <div className="space-y-2">
                        <label className="text-sm text-zinc-400 flex items-center gap-2">
                            <MapPin size={14} />
                            Estado (Base CUB)
                        </label>
                        <select
                            value={(selectedState || 1.000).toFixed(3)}
                            onChange={(e) => onUpdateState(parseFloat(e.target.value))}
                            className="w-full bg-zinc-950 border border-zinc-700 text-white text-sm rounded-lg px-3 py-2.5 outline-none focus:border-primary-500 transition-colors"
                        >
                            <option value="1.077">Acre</option>
                            <option value="0.870">Alagoas</option>
                            <option value="0.967">Amapá</option>
                            <option value="0.957">Amazonas</option>
                            <option value="0.877">Bahia</option>
                            <option value="0.901">Ceará</option>
                            <option value="0.974">Distrito Federal</option>
                            <option value="0.884">Espírito Santo</option>
                            <option value="0.934">Goiás</option>
                            <option value="0.922">Maranhão</option>
                            <option value="1.006">Mato Grosso</option>
                            <option value="0.921">Mato Grosso do Sul</option>
                            <option value="0.887">Minas Gerais</option>
                            <option value="0.967">Pará</option>
                            <option value="0.929">Paraíba</option>
                            <option value="1.029">Paraná</option>
                            <option value="0.847">Pernambuco</option>
                            <option value="0.893">Piauí</option>
                            <option value="1.045">Rio de Janeiro</option>
                            <option value="0.884">Rio Grande do Norte</option>
                            <option value="0.949">Rio Grande do Sul</option>
                            <option value="1.054">Rondônia</option>
                            <option value="1.032">Roraima</option>
                            <option value="1.073">Santa Catarina</option>
                            <option value="1.000">São Paulo</option>
                            <option value="0.845">Sergipe</option>
                            <option value="0.978">Tocantins</option>
                        </select>
                    </div>

                    {/* FINISHING */}
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <label className="text-sm text-zinc-400 flex items-center gap-2">
                                <Hammer size={14} />
                                Padrão de Acabamento
                            </label>
                            <span className="text-xs font-mono text-primary-400 bg-primary-500/10 px-2 py-0.5 rounded">
                                {(finishingStandard || 0.318).toFixed(3)}
                            </span>
                        </div>

                        <div className="relative pt-1">
                            <input
                                type="range"
                                min="0.318"
                                max="0.380"
                                step="0.001"
                                value={finishingStandard || 0.318}
                                onChange={(e) => onUpdateFinishing(parseFloat(e.target.value))}
                                className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-primary-500 hover:accent-primary-400"
                            />
                            <div className="flex justify-between text-[10px] text-zinc-600 mt-1 font-medium uppercase">
                                <span>Simples</span>
                                <span>Médio</span>
                                <span>Luxo</span>
                            </div>
                        </div>
                    </div>

                </div>

                <div className="mt-8 pt-6 border-t border-zinc-800">
                    <button onClick={onClose} className="w-full bg-primary-600 hover:bg-primary-500 text-white font-medium py-2.5 rounded-xl transition-colors">
                        Confirmar
                    </button>
                </div>

            </div>
        </div>
    );
};