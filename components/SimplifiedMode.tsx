import React, { useState, useEffect } from 'react';
import {
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Home,
    Trees,
    FileText,
    PlusCircle,
    HelpCircle,
    Clock,
    ExternalLink,
    Zap,
    Save,
    FileUp,
    Monitor
} from 'lucide-react';
import { CalculationInput, CalculationResult, AppMode } from '../types';

interface SimplifiedModeProps {
    input: CalculationInput;
    setInput: React.Dispatch<React.SetStateAction<CalculationInput>>;
    results: CalculationResult;
    onBackToModeSelection: () => void;
}

const formatCurrency = (val: number) => {
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
};

export const SimplifiedMode: React.FC<SimplifiedModeProps> = ({
    input,
    setInput,
    results,
    onBackToModeSelection
}) => {
    const [currentStep, setCurrentStep] = useState(0); // 0 = Casa (Step 1 in legacy)
    const [showTooltip, setShowTooltip] = useState<string | null>(null);
    const [facadeStyle, setFacadeStyle] = useState('normal');

    // Initialize manual areas if not present
    useEffect(() => {
        if (!input.manualAreas) {
            setInput(prev => ({
                ...prev,
                manualAreas: {
                    garagem: 30,
                    padrao: 0,
                    alto: 30,
                    superior: 0,
                    terreno: 300,
                    beiral: 0,
                    lajeGaragem: true,
                    lajePadrao: true,
                    lajeAlto: true,
                    lajeSuperior: true,
                    lajeBeiral: false,
                    telhadoGaragem: 'fibrocimento',
                    telhadoPadrao: 'fibrocimento',
                    telhadoAlto: 'fibrocimento',
                    telhadoSuperior: 'fibrocimento',
                    facadeMarquise: 0,
                    facade3D: 0,
                    facadePorcelain: 0,
                    facadeStone: 0,
                    facadeSlats: 0,
                    limpezaTerreno: true,
                    volumeTerra: 0,
                    arrimoArea: 0,
                    arrimoAltura: 1.0,
                    muroPerimetro: 0,
                    muroAreaFace: 0,
                    tipoCalcada: 'concreto',
                    areaCalcada: 0,
                    tipoEscada: 'simples',
                    incluirFundacao: true,
                    sistemaEstrutural: 'concreto',
                    tipoCasa: '1.0'
                }
            }));
        }
    }, [input.manualAreas, setInput]);

    const steps = [
        { label: 'Casa', icon: Home },
        { label: 'Exterior', icon: Trees },
        { label: 'Projetos', icon: FileText },
        { label: 'Extras', icon: PlusCircle },
        { label: 'Resultado', icon: CheckCircle2 }
    ];

    const handleManualAreaChange = (key: keyof NonNullable<CalculationInput['manualAreas']>, val: any) => {
        setInput(prev => ({
            ...prev,
            manualAreas: {
                ...prev.manualAreas!,
                [key]: val
            }
        }));
    };

    // SYNC: Finishing Defaults
    const syncFinishingDefaults = (standard: number) => {
        if (standard === 0) return; // Custom
        const isAlto = standard === 0.380;
        setInput(prev => ({
            ...prev,
            padraoAcabamento: standard,
            valorPiso: isAlto ? 180 : 70,
            acabamentoPintura: isAlto ? 'alto' : 'normal',
            acabamentoEletrica: isAlto ? 'premium' : 'medio',
            acabamentoGesso: isAlto ? 'sim' : 'nao',
            acabamentoMetais: isAlto ? 'premium' : 'medio',
            acabamentoBancada: isAlto ? 'quartzo' : 'granito',
            acabamentoEsquadria: isAlto ? 'alto' : 'normal'
        }));
    };

    // SYNC: Fachada Defaults
    const syncFachadaDefaults = (style: string) => {
        setFacadeStyle(style);
        if (style === 'custom') return;

        let marquise = 0, d3d = 0, porcelain = 0, stone = 0, slats = 0;
        if (style === 'normal') {
            marquise = 0; d3d = 5; porcelain = 5;
        } else if (style === 'moderna') {
            marquise = 10; d3d = 15; porcelain = 10;
        } else if (style === 'sofisticada') {
            marquise = 20; d3d = 25; porcelain = 15; stone = 15; slats = 12;
        }
        setInput(prev => ({
            ...prev,
            manualAreas: {
                ...prev.manualAreas!,
                facadeMarquise: marquise,
                facade3D: d3d,
                facadePorcelain: porcelain,
                facadeStone: stone,
                facadeSlats: slats
            }
        }));
    };

    // Detect detailed finishing changes to set Padrão to "Custom"
    useEffect(() => {
        const isAlto = input.padraoAcabamento === 0.380;
        const isMedio = input.padraoAcabamento === 0.318;

        const checkFinishes = () => {
            if (isMedio) {
                if (input.valorPiso !== 70 || input.acabamentoPintura !== 'normal' || input.acabamentoEletrica !== 'medio' || input.acabamentoGesso !== 'nao' || input.acabamentoMetais !== 'medio' || input.acabamentoBancada !== 'granito' || input.acabamentoEsquadria !== 'normal') {
                    setInput(prev => ({ ...prev, padraoAcabamento: 0 }));
                }
            } else if (isAlto) {
                if (input.valorPiso !== 180 || input.acabamentoPintura !== 'alto' || input.acabamentoEletrica !== 'premium' || input.acabamentoGesso !== 'sim' || input.acabamentoMetais !== 'premium' || input.acabamentoBancada !== 'quartzo' || input.acabamentoEsquadria !== 'alto') {
                    setInput(prev => ({ ...prev, padraoAcabamento: 0 }));
                }
            }
        };

        checkFinishes();
    }, [input.valorPiso, input.acabamentoPintura, input.acabamentoEletrica, input.acabamentoGesso, input.acabamentoMetais, input.acabamentoBancada, input.acabamentoEsquadria, input.padraoAcabamento, setInput]);

    // Detect detailed facade changes to set Style to "Custom"
    useEffect(() => {
        if (facadeStyle === 'custom' || !input.manualAreas) return;
        const ext = input.manualAreas;
        let match = false;
        if (facadeStyle === 'normal' && ext.facadeMarquise === 0 && ext.facade3D === 5 && ext.facadePorcelain === 5 && ext.facadeStone === 0 && ext.facadeSlats === 0) match = true;
        if (facadeStyle === 'moderna' && ext.facadeMarquise === 10 && ext.facade3D === 15 && ext.facadePorcelain === 10 && ext.facadeStone === 0 && ext.facadeSlats === 0) match = true;
        if (facadeStyle === 'sofisticada' && ext.facadeMarquise === 20 && ext.facade3D === 25 && ext.facadePorcelain === 15 && ext.facadeStone === 15 && ext.facadeSlats === 12) match = true;

        if (!match && facadeStyle !== 'custom') {
            setFacadeStyle('custom');
        }
    }, [input.manualAreas?.facadeMarquise, input.manualAreas?.facade3D, input.manualAreas?.facadePorcelain, input.manualAreas?.facadeStone, input.manualAreas?.facadeSlats, facadeStyle]);

    const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

    const renderTooltip = (id: string, text: string) => (
        <div className="relative inline-block ml-1">
            <button
                onMouseEnter={() => setShowTooltip(id)}
                onMouseLeave={() => setShowTooltip(null)}
                onClick={() => setShowTooltip(showTooltip === id ? null : id)}
                className="text-zinc-500 hover:text-primary-400 transition-colors"
            >
                <HelpCircle size={14} />
            </button>
            {showTooltip === id && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-zinc-800 text-white text-[10px] rounded shadow-xl z-50 border border-zinc-700 animate-in fade-in zoom-in-95 duration-200">
                    {text}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-zinc-800"></div>
                </div>
            )}
        </div>
    );

    return (
        <div className="flex-1 flex flex-col bg-zinc-950 overflow-y-auto custom-scrollbar">

            {/* HEADER / PROGRESS */}
            <div className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800 p-4">
                <div className="max-w-2xl mx-auto flex items-center justify-between">
                    {steps.map((step, i) => {
                        const Icon = step.icon;
                        const isActive = currentStep === i;
                        const isCompleted = currentStep > i;

                        return (
                            <React.Fragment key={i}>
                                <div className="flex flex-col items-center gap-1 group">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${isActive ? 'bg-primary-600 ring-4 ring-primary-500/20 text-white' :
                                        isCompleted ? 'bg-zinc-800 text-primary-400' : 'bg-zinc-900 text-zinc-600 border border-zinc-800'
                                        }`}>
                                        {isCompleted ? <CheckCircle2 size={16} /> : <span className="text-xs font-bold">{i + 1}</span>}
                                    </div>
                                    <span className={`text-[10px] hidden sm:block font-bold uppercase tracking-widest ${isActive ? 'text-white' : 'text-zinc-500 group-hover:text-zinc-400'}`}>
                                        {step.label}
                                    </span>
                                </div>
                                {i < steps.length - 1 && (
                                    <div className="flex-1 px-2">
                                        <div className={`h-[2px] rounded-full transition-all duration-500 ${isCompleted ? 'bg-primary-600' : 'bg-zinc-900'}`}></div>
                                    </div>
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>

            {/* CONTENT AREA */}
            <div className="flex-1 max-w-2xl w-full mx-auto p-4 sm:p-8 pb-32">

                {/* STEP 0: CASA (Antigo Step 1) */}
                {currentStep === 0 && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-white">Dados da Residência</h2>
                            <div className="text-xs font-bold text-primary-400 bg-primary-500/10 px-3 py-1 rounded-full border border-primary-500/20">
                                Subtotal: {formatCurrency(results.custoCasa)}
                            </div>
                        </div>

                        <div className="space-y-6">
                            {/* TIPO E ESTRUTURA */}
                            <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <SelectField
                                    label="Pavimentos"
                                    value={input.manualAreas?.tipoCasa || '1.0'}
                                    onChange={(v) => handleManualAreaChange('tipoCasa', v)}
                                    options={[
                                        { val: '1.0', label: 'Térrea' },
                                        { val: '1.1', label: 'Sobrado' }
                                    ]}
                                />
                                <SelectField
                                    label="Estrutura"
                                    value={input.manualAreas?.sistemaEstrutural || 'concreto'}
                                    onChange={(v) => handleManualAreaChange('sistemaEstrutural', v)}
                                    options={[
                                        { val: 'concreto', label: 'Concreto' },
                                        { val: 'alvenaria_estrutural', label: 'Alvenaria' }
                                    ]}
                                />
                                <div className="flex flex-col justify-end pb-1 px-4">
                                    <label className="flex items-center gap-2 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            checked={input.manualAreas?.incluirFundacao ?? true}
                                            onChange={(e) => handleManualAreaChange('incluirFundacao', e.target.checked)}
                                            className="w-4 h-4 accent-primary-600"
                                        />
                                        <span className="text-xs font-bold text-zinc-300">Incluir Fundação</span>
                                    </label>
                                </div>
                            </div>

                            {/* AREAS DETALHADAS */}
                            <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl space-y-6">
                                <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                                    <Home size={16} /> Áreas e Cobertura
                                </h3>

                                <div className="space-y-4">
                                    <AreaDetailRow
                                        label="Térreo Padrão"
                                        area={input.manualAreas?.padrao || 0}
                                        onAreaChange={(v) => handleManualAreaChange('padrao', v)}
                                        laje={input.manualAreas?.lajePadrao ?? true}
                                        onLajeChange={(v) => handleManualAreaChange('lajePadrao', v)}
                                        telhado={input.manualAreas?.telhadoPadrao || 'fibrocimento'}
                                        onTelhadoChange={(v) => handleManualAreaChange('telhadoPadrao', v)}
                                    />
                                    <AreaDetailRow
                                        label="Térreo Alto"
                                        area={input.manualAreas?.alto || 0}
                                        onAreaChange={(v) => handleManualAreaChange('alto', v)}
                                        laje={input.manualAreas?.lajeAlto ?? true}
                                        onLajeChange={(v) => handleManualAreaChange('lajeAlto', v)}
                                        telhado={input.manualAreas?.telhadoAlto || 'fibrocimento'}
                                        onTelhadoChange={(v) => handleManualAreaChange('telhadoAlto', v)}
                                    />
                                    {input.manualAreas?.tipoCasa === '1.1' && (
                                        <AreaDetailRow
                                            label="Pav. Superior"
                                            area={input.manualAreas?.superior || 0}
                                            onAreaChange={(v) => handleManualAreaChange('superior', v)}
                                            laje={input.manualAreas?.lajeSuperior ?? true}
                                            onLajeChange={(v) => handleManualAreaChange('lajeSuperior', v)}
                                            telhado={input.manualAreas?.telhadoSuperior || 'fibrocimento'}
                                            onTelhadoChange={(v) => handleManualAreaChange('telhadoSuperior', v)}
                                        />
                                    )}
                                    <AreaDetailRow
                                        label="Garagem/Varanda"
                                        area={input.manualAreas?.garagem || 0}
                                        onAreaChange={(v) => handleManualAreaChange('garagem', v)}
                                        laje={input.manualAreas?.lajeGaragem ?? true}
                                        onLajeChange={(v) => handleManualAreaChange('lajeGaragem', v)}
                                        telhado={input.manualAreas?.telhadoGaragem || 'fibrocimento'}
                                        onTelhadoChange={(v) => handleManualAreaChange('telhadoGaragem', v)}
                                    />
                                </div>
                            </div>

                            {/* ACABAMENTO E FACHADA */}
                            <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl space-y-6">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-zinc-500 uppercase">Padrão Geral</label>
                                        <select
                                            value={input.padraoAcabamento}
                                            onChange={(e) => syncFinishingDefaults(parseFloat(e.target.value))}
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white outline-none focus:border-primary-500 font-bold"
                                        >
                                            <option value="0.318">Médio (Padrão)</option>
                                            <option value="0.380">Alto / Luxo</option>
                                            <option value="0">Personalizado</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-zinc-500 uppercase">Estilo da Fachada</label>
                                        <select
                                            value={facadeStyle}
                                            onChange={(e) => syncFachadaDefaults(e.target.value)}
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white outline-none focus:border-primary-500 font-bold"
                                        >
                                            <option value="normal">Fachada Simples</option>
                                            <option value="moderna">Fachada Moderna</option>
                                            <option value="sofisticada">Fachada Sofisticada</option>
                                            <option value="custom">Personalizada</option>
                                        </select>
                                    </div>
                                </div>

                                {/* OPÇÕES DETALHADAS DE ACABAMENTO (Expansível) */}
                                <div className="pt-4 border-t border-zinc-800/50 space-y-4">
                                    <h4 className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Detalhes de Acabamento</h4>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-bold text-zinc-500 uppercase">Valor Piso (R$)</label>
                                            <input
                                                type="number"
                                                value={input.valorPiso}
                                                onChange={(e) => setInput(prev => ({ ...prev, valorPiso: parseFloat(e.target.value) || 0 }))}
                                                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-1.5 text-xs text-white font-bold outline-none focus:border-primary-500"
                                            />
                                        </div>
                                        <SelectField
                                            label="Pintura"
                                            value={input.acabamentoPintura}
                                            onChange={(v: any) => setInput(prev => ({ ...prev, acabamentoPintura: v }))}
                                            options={[{ val: 'normal', label: 'Normal' }, { val: 'alto', label: 'Alto' }]}
                                        />
                                        <SelectField
                                            label="Elétrica"
                                            value={input.acabamentoEletrica}
                                            onChange={(v: any) => setInput(prev => ({ ...prev, acabamentoEletrica: v }))}
                                            options={[{ val: 'medio', label: 'Médio' }, { val: 'alto', label: 'Alto' }, { val: 'premium', label: 'Premium' }]}
                                        />
                                        <SelectField
                                            label="Metais"
                                            value={input.acabamentoMetais}
                                            onChange={(v: any) => setInput(prev => ({ ...prev, acabamentoMetais: v }))}
                                            options={[{ val: 'medio', label: 'Médio' }, { val: 'alto', label: 'Alto' }, { val: 'premium', label: 'Premium' }]}
                                        />
                                    </div>
                                </div>

                                {/* OPÇÕES DETALHADAS DE FACHADA (Expansível) */}
                                <div className="pt-4 border-t border-zinc-800/50 space-y-4">
                                    <h4 className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Detalhes da Fachada (% da Área Total)</h4>
                                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                                        {[
                                            { id: 'facadeMarquise', label: 'Marquise' },
                                            { id: 'facade3D', label: 'Detalhes 3D' },
                                            { id: 'facadePorcelain', label: 'Porcelanato' },
                                            { id: 'facadeStone', label: 'Pedra Natural' },
                                            { id: 'facadeSlats', label: 'Ripado Alum.' }
                                        ].map(f => (
                                            <div key={f.id} className="space-y-1">
                                                <label className="text-[9px] font-bold text-zinc-500 uppercase">{f.label}</label>
                                                <div className="relative">
                                                    <input
                                                        type="number"
                                                        value={(input.manualAreas as any)?.[f.id] || 0}
                                                        onChange={(e) => handleManualAreaChange(f.id as any, parseFloat(e.target.value) || 0)}
                                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-1.5 pr-6 text-xs text-white font-bold outline-none focus:border-primary-500"
                                                    />
                                                    <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[9px] font-bold text-zinc-600">%</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button onClick={onBackToModeSelection} className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-3 rounded-2xl transition-all flex items-center justify-center gap-2 border border-zinc-800">
                                <ChevronLeft size={20} /> Início
                            </button>
                            <button onClick={nextStep} className="flex-[2] bg-primary-600 hover:bg-primary-500 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-primary-500/20 active:scale-[0.98] flex items-center justify-center gap-2">
                                Avançar <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 1: EXTERIOR */}
                {currentStep === 1 && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-white">Área Externa</h2>
                            <div className="text-xs font-bold text-primary-400 bg-primary-500/10 px-3 py-1 rounded-full border border-primary-500/20">
                                Subtotal: {formatCurrency(results.custoExterno)}
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl space-y-6">
                                <AreaField
                                    label="Área do Terreno (m²)"
                                    value={input.manualAreas?.terreno || 0}
                                    onChange={(v) => handleManualAreaChange('terreno', v)}
                                    tooltip="Área total do lote."
                                    fullWidth
                                />

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-zinc-800">
                                    <div className="flex flex-col justify-center">
                                        <label className="flex items-center gap-2 cursor-pointer select-none">
                                            <input
                                                type="checkbox"
                                                checked={input.manualAreas?.limpezaTerreno ?? true}
                                                onChange={(e) => handleManualAreaChange('limpezaTerreno', e.target.checked)}
                                                className="w-4 h-4 accent-primary-600"
                                            />
                                            <span className="text-xs font-bold text-zinc-300">Limpeza do Terreno (Vegetal)</span>
                                        </label>
                                    </div>
                                    <SelectField
                                        label="Topografia"
                                        value={input.topografia}
                                        onChange={(v: any) => setInput(prev => ({ ...prev, topografia: v }))}
                                        options={[
                                            { val: 'plano', label: 'Plano' },
                                            { val: 'leve', label: 'Leve Desnível' },
                                            { val: 'medio', label: 'Médio Desnível' },
                                            { val: 'forte', label: 'Forte Desnível' }
                                        ]}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-zinc-600 uppercase">Volume Terra (m³)</label>
                                        <input
                                            type="number"
                                            value={input.manualAreas?.volumeTerra || 0}
                                            onChange={(e) => handleManualAreaChange('volumeTerra', parseFloat(e.target.value) || 0)}
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white font-bold outline-none focus:border-primary-500"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-zinc-600 uppercase">Muro Arrimo (m²)</label>
                                        <input
                                            type="number"
                                            value={input.manualAreas?.arrimoArea || 0}
                                            onChange={(e) => handleManualAreaChange('arrimoArea', parseFloat(e.target.value) || 0)}
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white font-bold outline-none focus:border-primary-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl space-y-6">
                                <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Muros e Portões</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-zinc-600 uppercase">Perímetro Muro (m)</label>
                                        <input
                                            type="number"
                                            value={input.manualAreas?.muroPerimetro || 0}
                                            onChange={(e) => handleManualAreaChange('muroPerimetro', parseFloat(e.target.value) || 0)}
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white font-bold outline-none focus:border-primary-500"
                                        />
                                    </div>
                                    <SelectField
                                        label="Tipo de Muro"
                                        value={input.tipoMuro}
                                        onChange={(v: any) => setInput(prev => ({ ...prev, tipoMuro: v }))}
                                        options={[
                                            { val: 'alvenaria', label: 'Alvenaria' },
                                            { val: 'alambrado', label: 'Alambrado / Cerca' }
                                        ]}
                                    />
                                </div>
                            </div>

                            <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl space-y-6">
                                <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Calçada e Piscina</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <AreaField
                                        label="Calçada (m²)"
                                        value={input.manualAreas?.areaCalcada || 0}
                                        onChange={(v) => handleManualAreaChange('areaCalcada', v)}
                                    />
                                    <SelectField
                                        label="Tipo Calçada"
                                        value={input.manualAreas?.tipoCalcada || 'concreto'}
                                        onChange={(v: any) => handleManualAreaChange('tipoCalcada', v)}
                                        options={[
                                            { val: 'concreto', label: 'Concreto' },
                                            { val: 'pedra_portuguesa', label: 'Pedra Portuguesa' }
                                        ]}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button onClick={prevStep} className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-3 rounded-2xl transition-all flex items-center justify-center gap-2 border border-zinc-800">
                                <ChevronLeft size={20} /> Voltar
                            </button>
                            <button onClick={nextStep} className="flex-[2] bg-primary-600 hover:bg-primary-500 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-primary-500/20 active:scale-[0.98] flex items-center justify-center gap-2">
                                Avançar <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 2: PROJETOS */}
                {currentStep === 2 && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-white">Projetos Necessários</h2>
                            <div className="text-xs font-bold text-primary-400 bg-primary-500/10 px-3 py-1 rounded-full border border-primary-500/20">
                                Subtotal: {formatCurrency(results.custoProjetos)}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <ToggleButton
                                label="Projeto Arquitetônico"
                                active={input.hasArchitectural}
                                onClick={() => setInput(prev => ({ ...prev, hasArchitectural: !prev.hasArchitectural }))}
                            />
                            <ToggleButton
                                label="Projeto Estrutural"
                                active={input.hasStructural}
                                onClick={() => setInput(prev => ({ ...prev, hasStructural: !prev.hasStructural }))}
                            />
                            <ToggleButton
                                label="Projeto Elétrico"
                                active={input.hasElectrical}
                                onClick={() => setInput(prev => ({ ...prev, hasElectrical: !prev.hasElectrical }))}
                            />
                            <ToggleButton
                                label="Projeto Hidráulico"
                                active={input.hasHydraulic}
                                onClick={() => setInput(prev => ({ ...prev, hasHydraulic: !prev.hasHydraulic }))}
                            />
                            <ToggleButton
                                label="Sondagem do Solo"
                                active={input.hasSondagem}
                                onClick={() => setInput(prev => ({ ...prev, hasSondagem: !prev.hasSondagem }))}
                            />
                            <ToggleButton
                                label="Taxas e Alvarás"
                                active={input.hasLegalFees}
                                onClick={() => setInput(prev => ({ ...prev, hasLegalFees: !prev.hasLegalFees }))}
                            />
                        </div>

                        {input.hasArchitectural && (
                            <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl space-y-4">
                                <label className="text-sm font-medium text-zinc-300">Ambientes de Interiores (3D)</label>
                                <div className="flex items-center gap-4">
                                    <input
                                        type="range"
                                        min="0"
                                        max="20"
                                        value={input.interiorsCount}
                                        onChange={(e) => setInput(prev => ({ ...prev, interiorsCount: parseInt(e.target.value) }))}
                                        className="flex-1 h-1.5 bg-zinc-800 rounded-full appearance-none accent-primary-500"
                                    />
                                    <span className="text-lg font-bold text-white w-12 text-right">{input.interiorsCount}</span>
                                </div>
                            </div>
                        )}

                        <div className="flex gap-4">
                            <button onClick={prevStep} className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-3 rounded-2xl transition-all flex items-center justify-center gap-2 border border-zinc-800">
                                <ChevronLeft size={20} /> Voltar
                            </button>
                            <button onClick={nextStep} className="flex-[2] bg-primary-600 hover:bg-primary-500 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-primary-500/20 active:scale-[0.98] flex items-center justify-center gap-2">
                                Avançar <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 3: EXTRAS */}
                {currentStep === 3 && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-white">Extras e Instalações</h2>
                            <div className="text-xs font-bold text-primary-400 bg-primary-500/10 px-3 py-1 rounded-full border border-primary-500/20">
                                Subtotal: {formatCurrency(results.custoExtras)}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <ToggleButton
                                label="Infra Ar-Condicionado"
                                active={input.infraArCondicionado}
                                onClick={() => setInput(prev => ({ ...prev, infraArCondicionado: !prev.infraArCondicionado }))}
                            />
                            <ToggleButton
                                label="Energia Fotovoltaica"
                                active={input.fotovoltaica}
                                onClick={() => setInput(prev => ({ ...prev, fotovoltaica: !prev.fotovoltaica }))}
                            />
                            <ToggleButton
                                label="Marcenaria (Sob Medida)"
                                active={input.marcenaria}
                                onClick={() => setInput(prev => ({ ...prev, marcenaria: !prev.marcenaria }))}
                            />
                            <ToggleButton
                                label="Paisagismo"
                                active={input.paisagismo}
                                onClick={() => setInput(prev => ({ ...prev, paisagismo: !prev.paisagismo }))}
                            />
                            <ToggleButton
                                label="Limpeza Final"
                                active={input.limpezaFinal}
                                onClick={() => setInput(prev => ({ ...prev, limpezaFinal: !prev.limpezaFinal }))}
                            />
                            <ToggleButton
                                label="Engenheiro de Obra"
                                active={input.engenheiroObra}
                                onClick={() => setInput(prev => ({ ...prev, engenheiroObra: !prev.engenheiroObra }))}
                            />
                        </div>

                        <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl space-y-4">
                            <div className="flex items-center justify-between">
                                <label className="text-sm font-medium text-zinc-300">Aquecimento Solar</label>
                                <select
                                    value={input.aquecimentoSolar ? input.tipoSolar : 'none'}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val === 'none') {
                                            setInput(prev => ({ ...prev, aquecimentoSolar: false }));
                                        } else {
                                            setInput(prev => ({ ...prev, aquecimentoSolar: true, tipoSolar: val as any }));
                                        }
                                    }}
                                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-primary-500 font-bold"
                                >
                                    <option value="none">Não Incluir</option>
                                    <option value="prep">Apenas Infraestrutura</option>
                                    <option value="completo">Sistema Completo</option>
                                    <option value="both">Infra + Sistema</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button onClick={prevStep} className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-3 rounded-2xl transition-all flex items-center justify-center gap-2 border border-zinc-800">
                                <ChevronLeft size={20} /> Voltar
                            </button>
                            <button onClick={nextStep} className="flex-[2] bg-primary-600 hover:bg-primary-500 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-primary-500/20 active:scale-[0.98] flex items-center justify-center gap-2">
                                Avançar <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 4: RESULTADO */}
                {currentStep === 4 && (
                    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                        <div className="text-center space-y-4 pt-4">
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-500/10 border border-primary-500/20 rounded-full mb-2">
                                <Sparkles size={14} className="text-primary-400" />
                                <span className="text-[10px] font-bold text-primary-400 uppercase tracking-widest">Estimativa Finalizada</span>
                            </div>
                            <h2 className="text-xl font-bold text-zinc-400 uppercase tracking-widest">Investimento Estimado</h2>
                            <div className="text-5xl sm:text-7xl font-black text-white tracking-tighter shadow-primary-500/10 drop-shadow-xl">
                                {formatCurrency(results.totalGeral)}
                            </div>
                            <div className="flex items-center justify-center gap-2 text-zinc-400 font-bold">
                                <Clock size={16} /> {results.prazoMeses} meses de obra
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <ResultCard label="Casa" val={results.custoCasa} />
                            <ResultCard label="Exterior" val={results.custoExterno} />
                            <ResultCard label="Projetos" val={results.custoProjetos} />
                            <ResultCard label="Extras" val={results.custoExtras} />
                        </div>

                        <div className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-3xl flex flex-col items-center gap-6">
                            <div className="text-center space-y-2">
                                <h3 className="text-xl font-bold text-white">Salvar ou Carregar Simulação</h3>
                                <p className="text-zinc-500 text-sm">Baixe um arquivo de backup para abrir esta simulação mais tarde ou carregue um arquivo existente.</p>
                            </div>
                            <div className="flex flex-wrap justify-center gap-4">
                                <button
                                    onClick={() => {
                                        const data = JSON.stringify({ input, date: new Date().toISOString() });
                                        const blob = new Blob([data], { type: 'application/json' });
                                        const url = URL.createObjectURL(blob);
                                        const a = document.createElement('a');
                                        a.href = url;
                                        a.download = `odecam - simulacao - ${new Date().getTime()}.json`;
                                        a.click();
                                    }}
                                    className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition-all border border-zinc-700 flex items-center gap-2"
                                >
                                    <Save size={18} /> Salvar Backup
                                </button>
                                <label className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition-all border border-zinc-700 flex items-center gap-2 cursor-pointer">
                                    <FileUp size={18} /> Carregar Simulação
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept=".json"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                const reader = new FileReader();
                                                reader.onload = (re) => {
                                                    try {
                                                        const data = JSON.parse(re.target?.result as string);
                                                        if (data.input) setInput(data.input);
                                                    } catch (err) {
                                                        alert("Erro ao carregar arquivo de simulação.");
                                                    }
                                                };
                                                reader.readAsText(file);
                                            }
                                        }}
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="bg-primary-600/10 border border-primary-500/20 p-6 rounded-3xl space-y-4">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <Sparkles size={20} className="text-primary-400" /> Quer mais precisão?
                            </h3>
                            <p className="text-sm text-zinc-300 leading-relaxed">
                                No modo simplificado estimamos áreas globais. No <b className="text-primary-400">Modo Avançado</b> você pode desenhar cada cômodo e ter um memorial descritivo completo da sua obra.
                            </p>
                            <button
                                onClick={onBackToModeSelection}
                                className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-3 rounded-xl transition-all"
                            >
                                Abrir Ferramenta de Desenho
                            </button>
                        </div>

                        <button onClick={() => setCurrentStep(0)} className="w-full bg-transparent border-none text-zinc-600 font-bold py-3 rounded-xl hover:text-zinc-400 transition-colors text-xs uppercase tracking-widest">
                            Reiniciar Simulação
                        </button>
                    </div>
                )}

            </div>
            {/* FOOTER NAV (MOBILE ONLY) */}
            {currentStep > 0 && currentStep < 5 && (
                <div className="fixed bottom-0 inset-x-0 p-4 bg-zinc-950/80 backdrop-blur-lg border-t border-zinc-800 sm:hidden">
                    <div className="flex items-center justify-between gap-4">
                        <button onClick={prevStep} className="p-3 bg-zinc-900 text-white rounded-xl">
                            <ChevronLeft />
                        </button>
                        <div className="flex-1 text-center">
                            <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Total Geral</div>
                            <div className="text-lg font-bold text-white">{formatCurrency(results.totalGeral)}</div>
                        </div>
                        <button onClick={nextStep} className="p-3 bg-primary-600 text-white rounded-xl">
                            <ChevronRight />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- HELPER COMPONENTS ---

const AreaDetailRow = ({ label, area, onAreaChange, laje, onLajeChange, telhado, onTelhadoChange }: any) => (
    <div className="bg-zinc-950/40 border border-zinc-800/50 p-4 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2 block">{label}</label>
                <div className="relative group">
                    <input
                        type="number"
                        value={area}
                        onChange={(e) => onAreaChange(parseFloat(e.target.value) || 0)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-white font-bold outline-none focus:border-primary-500 transition-all"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600 font-bold text-xs pointer-events-none group-focus-within:text-primary-500">
                        m²
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-6 px-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                        type="checkbox"
                        checked={laje}
                        onChange={(e) => onLajeChange(e.target.checked)}
                        className="w-4 h-4 accent-primary-600"
                    />
                    <span className="text-xs font-bold text-zinc-300">Com Laje</span>
                </label>

                <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-600 uppercase">Cobertura</label>
                    <select
                        value={telhado}
                        onChange={(e) => onTelhadoChange(e.target.value)}
                        className="bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1 text-[10px] text-white outline-none focus:border-primary-500 font-bold"
                    >
                        <option value="fibrocimento">Fibrocimento</option>
                        <option value="ceramica">Cerâmica</option>
                        <option value="concreta">Concreta</option>
                        <option value="shingle">Shingle</option>
                        <option value="metálica">Metálica</option>
                        <option value="sem">Sem Telhado</option>
                    </select>
                </div>
            </div>
        </div>
    </div>
);

const SelectField = ({ label, value, options, onChange }: any) => (
    <div className="space-y-2">
        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">{label}</label>
        <div className="relative group">
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white font-bold outline-none focus:border-primary-500 appearance-none hover:bg-zinc-900 transition-colors"
            >
                {options.map((opt: any) => (
                    <option key={opt.val} value={opt.val}>{opt.label}</option>
                ))}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-600 group-focus-within:text-primary-500">
                <ChevronDown size={14} />
            </div>
        </div>
    </div>
);

const AreaField = ({ label, value, onChange, tooltip, fullWidth = false }: any) => (
    <div className={`space-y-2 ${fullWidth ? 'col-span-2' : ''}`}>
        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
            {label} {tooltip && <HelpCircle size={10} />}
        </label>
        <div className="relative group">
            <input
                type="number"
                value={value}
                onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white text-lg font-bold outline-none focus:border-primary-500 transition-all hover:bg-zinc-900"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600 font-bold text-sm pointer-events-none group-focus-within:text-primary-500">
                m²
            </div>
        </div>
    </div>
);

const ToggleButton = ({ label, active, onClick }: any) => (
    <button
        onClick={onClick}
        className={`p-4 rounded-2xl border transition-all flex flex-col items-start gap-1 text-left ${active
            ? 'bg-primary-600 border-primary-500 text-white ring-4 ring-primary-500/10'
            : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:border-zinc-700'
            }`}
    >
        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${active ? 'bg-white border-white' : 'border-zinc-700'}`}>
            {active && <div className="w-1.5 h-1.5 bg-primary-600 rounded-full" />}
        </div>
        <span className="text-sm font-bold mt-2">{label}</span>
    </button>
);

const ResultCard = ({ label, val }: any) => (
    <div className="bg-zinc-950/40 border border-zinc-800/50 p-4 rounded-2xl">
        <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">{label}</div>
        <div className="text-xl font-bold text-white">{formatCurrency(val)}</div>
    </div>
);

const ChevronDown = ({ size, className }: any) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="m6 9 6 6 6-6" />
    </svg>
);

const Sparkles = ({ size, className }: any) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="m12 3 1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3Z" />
        <path d="M5 3v4" />
        <path d="M19 17v4" />
        <path d="M3 5h4" />
        <path d="M17 19h4" />
    </svg>
);
