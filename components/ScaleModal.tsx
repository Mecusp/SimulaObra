import React, { useState, useEffect } from 'react';
import { Ruler, X, Check, Calculator } from 'lucide-react';

interface ScaleModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (meters: number) => void;
    pixelDistance: number;
}

const ScaleModal: React.FC<ScaleModalProps> = ({ isOpen, onClose, onConfirm, pixelDistance }) => {
    const [meters, setMeters] = useState('');
    const [calculatedScale, setCalculatedScale] = useState<number | null>(null);

    useEffect(() => {
        if (isOpen) {
            setMeters('');
            setCalculatedScale(null);
        }
    }, [isOpen]);

    const handleCalculate = (value: string) => {
        setMeters(value);
        const m = parseFloat(value.replace(',', '.'));
        if (m > 0) {
            setCalculatedScale(pixelDistance / m);
        } else {
            setCalculatedScale(null);
        }
    };

    const handleConfirm = () => {
        const m = parseFloat(meters.replace(',', '.'));
        if (m > 0) {
            onConfirm(m);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">

                {/* Visual Header */}
                <div className="bg-zinc-50 dark:bg-zinc-900/50 p-6 flex flex-col items-center justify-center border-b border-zinc-100 dark:border-zinc-800/50">
                    <div className="w-12 h-12 bg-orange-100 dark:bg-orange-500/10 text-orange-600 dark:text-orange-500 rounded-full flex items-center justify-center mb-3">
                        <Ruler size={24} strokeWidth={2.5} />
                    </div>
                    <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 text-center">
                        Qual o tamanho desta linha?
                    </h2>
                    <p className="text-zinc-500 dark:text-zinc-400 text-sm text-center mt-1">
                        Digite a medida real em metros do trecho que você desenhou.
                    </p>
                </div>

                {/* Body */}
                <div className="p-6">
                    <div className="relative mb-6">
                        <input
                            type="number"
                            value={meters}
                            onChange={(e) => handleCalculate(e.target.value)}
                            placeholder="0.00"
                            className="w-full bg-zinc-50 dark:bg-zinc-900 border-2 border-zinc-100 dark:border-zinc-800 focus:border-orange-500 dark:focus:border-orange-500 rounded-xl py-4 pl-4 pr-16 text-3xl font-bold text-zinc-900 dark:text-white text-center focus:outline-none transition-all placeholder:text-zinc-300 dark:placeholder:text-zinc-700 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            autoFocus
                            onKeyDown={(e) => e.key === 'Enter' && handleConfirm()}
                        />
                        <span className="absolute right-6 top-1/2 -translate-y-1/2 text-sm font-bold text-zinc-400 dark:text-zinc-500 pointer-events-none">
                            METROS
                        </span>
                    </div>

                    <p className="text-xs text-center text-zinc-400 dark:text-zinc-500 mb-6 px-4">
                        💡 Exemplo: Se você marcou uma parede de <strong>3 metros</strong>, digite apenas <strong>3</strong>.
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-3 rounded-xl text-sm font-medium text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={handleConfirm}
                            disabled={!meters || parseFloat(meters) <= 0}
                            className="px-4 py-3 rounded-xl text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 active:scale-95 transition-all shadow-lg shadow-orange-500/20 disabled:opacity-50 disabled:shadow-none disabled:pointer-events-none"
                        >
                            Confirmar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ScaleModal;
