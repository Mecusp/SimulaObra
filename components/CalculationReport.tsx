import React from 'react';
import { X, Printer, FileText, CheckCircle2, Bot, BarChart3, Loader2 } from 'lucide-react';
import { CalculationInput, CalculationResult, Shape, CUBFactors } from '../types';

interface CalculationReportProps {
    isOpen: boolean;
    onClose: () => void;
    input: CalculationInput;
    results: CalculationResult;
    shapes: Shape[];
    factors: CUBFactors;
    scale: number;
    snapshotImage?: string | null;
    aiReportContent?: string | null;
    isGeneratingAI?: boolean;
}

const CalculationReport: React.FC<CalculationReportProps> = ({ isOpen, onClose, input, results, shapes, factors, scale, snapshotImage, aiReportContent, isGeneratingAI }) => {
    if (!isOpen) return null;

    const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const num = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

    const VALOR_BASE_CUB_SP = 3085.00;
    const CUB_APLICADO = VALOR_BASE_CUB_SP * input.estadoFator;

    // --- Helpers for Summary ---
    const getArea = (type: string) => {
        let area = 0;
        shapes.filter(s => s.type === type).forEach(s => {
            if (s.drawMode === 'icon') return;
            if (s.overrideValue) area += s.overrideValue;
            else if (s.drawMode === 'polygon') {
                // Recalc logic duplicated for display
                let a = 0;
                for (let i = 0; i < s.points.length; i += 2) {
                    a += (s.points[i] * s.points[(i + 3) % s.points.length]) - (s.points[(i + 2) % s.points.length] * s.points[i + 1]);
                }
                area += Math.abs(a / 2) / (scale * scale);
            }
        });
        return area;
    };

    const count = (type: string) => shapes.filter(s => s.type === type).length;

    const areaTotal = getArea('garage') + getArea('standard') + getArea('high_ceiling') + getArea('superior');

    // Recalculate B91 logic for display
    let areaPonderada = 0;
    shapes.forEach(s => {
        if (['garage', 'standard', 'high_ceiling', 'superior'].includes(s.type)) {
            let m = 0;
            if (s.overrideValue) m = s.overrideValue;
            else if (s.drawMode === 'polygon') {
                let a = 0; for (let i = 0; i < s.points.length; i += 2) a += (s.points[i] * s.points[(i + 3) % s.points.length]) - (s.points[(i + 2) % s.points.length] * s.points[i + 1]);
                m = Math.abs(a / 2) / (scale * scale);
            }
            let f = 1.0;
            if (s.type === 'garage') f = factors.GAR;
            else if (s.type === 'standard') f = factors.PAD;
            else if (s.type === 'high_ceiling') f = factors.ALTO;
            else if (s.type === 'superior') f = factors.SUP;
            const hasSlab = s.hasSlab !== undefined ? s.hasSlab : (s.type !== 'garage');
            if (!hasSlab) f -= 0.10;
            areaPonderada += m * f;
        }
    });

    let vBPC = 0;
    if (areaPonderada <= 150) vBPC = 1870 + ((150 - 99) * 224) / 111;
    else if (areaPonderada <= 210) vBPC = 1870 + ((areaPonderada - 99) * 224) / 111;
    else if (areaPonderada <= 300) vBPC = 2094 + ((areaPonderada - 210) * 209.4) / 90;
    else if (areaPonderada <= 1000) vBPC = 2303.4 + ((areaPonderada - 300) * 230.34) / 350;
    else vBPC = 2303.4 + ((1000 - 300) * 230.34) / 350;

    // Structural Factor is now per item, so B91 base is just CUB + Finish
    // We can simulate an average B91 for display or just show base
    const B91_BASE_DISPLAY = ((1.0 * vBPC) + (CUB_APLICADO * input.padraoAcabamento)); // Raw B91 without structural factor
    const B91 = B91_BASE_DISPLAY; // For display compatibility in table columns, actual cost is in results
    const structFactor = 1.0; // Placeholder for column

    return (
        <div className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-white text-zinc-900 w-full max-w-4xl h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">

                {/* Header */}
                <div className="bg-zinc-950 text-white p-6 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-zinc-800 rounded-lg">
                            <FileText size={24} className="text-primary-500" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold">Memorial de Cálculo Detalhado</h2>
                            <p className="text-xs text-zinc-400 font-mono mt-1">REF: {new Date().toLocaleDateString()} • CUB BASE: {fmt(CUB_APLICADO)}</p>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm font-medium transition-colors print:hidden">
                            <Printer size={16} /> Imprimir
                        </button>
                        <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-lg transition-colors print:hidden">
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Content - Scrollable */}
                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar print:overflow-visible">

                    {/* 0. AI Generation Loader */}
                    {isGeneratingAI && (
                        <div className="flex flex-col items-center justify-center py-12 animate-in fade-in zoom-in duration-500">
                            <Loader2 size={48} className="text-primary-500 animate-spin mb-4" />
                            <h3 className="text-xl font-bold text-zinc-800">Gerando Relatório Executivo...</h3>
                            <p className="text-zinc-500">Nossa IA está analisando seus custos e cronograma.</p>
                        </div>
                    )}

                    {!isGeneratingAI && (
                        <>
                            {/* 1. Project View (Snapshot) */}
                            {snapshotImage && (
                                <div className="mb-8 rounded-xl overflow-hidden border border-zinc-200 shadow-sm">
                                    <div className="bg-zinc-100 px-4 py-2 border-b border-zinc-200 flex items-center gap-2">
                                        <FileText size={16} className="text-zinc-500" />
                                        <span className="text-xs font-bold text-zinc-600 uppercase">Vista do Projeto</span>
                                    </div>
                                    <img src={snapshotImage} alt="Projeto" className="w-full h-auto object-cover max-h-[400px]" />
                                </div>
                            )}

                            {/* 2. AI Executive Summary */}
                            {aiReportContent && (
                                <div className="mb-8 bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 rounded-xl p-6 shadow-sm">
                                    <div className="flex items-center gap-2 mb-4">
                                        <Bot size={24} className="text-indigo-600" />
                                        <h3 className="text-lg font-bold text-indigo-900">Análise Executiva (IA)</h3>
                                    </div>
                                    <div className="prose prose-sm prose-indigo max-w-none text-zinc-700 whitespace-pre-line">
                                        {aiReportContent.replace(/#/g, '')}
                                    </div>
                                </div>
                            )}

                            {/* 3. Cost Visualizations */}
                            <div className="mb-8">
                                <h3 className="text-lg font-bold text-zinc-900 mb-4 pb-2 border-b border-zinc-200 flex items-center gap-2">
                                    <BarChart3 size={18} className="text-zinc-400" /> Análise de Custos
                                </h3>
                                <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-6">
                                    {/* Charts Wrapper */}
                                    <div className="space-y-4">
                                        <ChartBar label="Casa (Estrutura + Acabamentos)" value={results.custoCasa} total={results.totalGeral} color="bg-indigo-500" />
                                        <ChartBar label="Área Externa (Lazer + Muros)" value={results.custoExterno} total={results.totalGeral} color="bg-emerald-500" />
                                        <ChartBar label="Extras & Projetos" value={results.custoExtras + results.custoProjetos} total={results.totalGeral} color="bg-amber-500" />
                                    </div>
                                    <div className="mt-4 flex gap-4 text-xs text-zinc-500 justify-end">
                                        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-indigo-500" /> Casa</div>
                                        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500" /> Externo</div>
                                        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-500" /> Extras</div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {/* 4. Original Summary Cards */}
                    <div className="grid grid-cols-3 gap-6 mb-8 mt-8">
                        <div className="bg-zinc-50 border border-zinc-200 p-4 rounded-xl">
                            <p className="text-xs font-bold text-zinc-500 uppercase">Custo Total Estimado</p>
                            <p className="text-3xl font-bold text-primary-700 mt-1">{fmt(results.totalGeral)}</p>
                        </div>
                        <div className="bg-zinc-50 border border-zinc-200 p-4 rounded-xl">
                            <p className="text-xs font-bold text-zinc-500 uppercase">Área Construída Total</p>
                            <p className="text-2xl font-bold text-zinc-800 mt-1">{num(areaTotal)} m²</p>
                        </div>
                        <div className="bg-zinc-50 border border-zinc-200 p-4 rounded-xl">
                            <p className="text-xs font-bold text-zinc-500 uppercase">Custo Médio / m²</p>
                            <p className="text-2xl font-bold text-zinc-800 mt-1">{fmt(results.totalGeral / (areaTotal || 1))}</p>
                        </div>
                    </div>

                    {/* 2. Parameters */}
                    <div className="mb-8">
                        <h3 className="text-lg font-bold text-zinc-900 mb-4 pb-2 border-b border-zinc-200 flex items-center gap-2">
                            <CheckCircle2 size={18} className="text-zinc-400" /> Parâmetros de Cálculo
                        </h3>
                        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                            <Row label="Estado Base (Fator)" value={input.estadoFator.toFixed(3)} />
                            <Row label="Valor CUB Aplicado" value={fmt(CUB_APLICADO)} />
                            <Row label="Padrão de Acabamento" value={`${(input.padraoAcabamento * 100).toFixed(1)}% do CUB`} />
                            <Row label="Área Ponderada (Equivalente)" value={`${num(areaPonderada)} m²`} />
                            <Row label="Valor B91 Calculado (Unitário)" value={fmt(B91)} bold />
                        </div>
                        <div className="mt-4 p-3 bg-blue-50 text-blue-800 text-xs rounded border border-blue-100">
                            <strong>Nota Técnica:</strong> O valor B91 é derivado de uma curva de custo baseada na área ponderada total, somada ao padrão de acabamento escolhido. Este valor é multiplicado pela área de cada setor.
                        </div>
                    </div>

                    {/* 3. Detailed Breakdown */}
                    <h3 className="text-lg font-bold text-zinc-900 mb-4 pb-2 border-b border-zinc-200 flex items-center gap-2">
                        <CheckCircle2 size={18} className="text-zinc-400" /> Discriminação de Custos
                    </h3>

                    {/* A. Estrutura */}
                    <SectionTitle title="A. Estrutura e Alvenaria" total={results.detalhes.estrutura} />
                    <Table>
                        <Tr>
                            <Th>Item</Th>
                            <Th>Área (m²)</Th>
                            <Th>Fator</Th>
                            <Th>Custo Base</Th>
                            <Th>Subtotal</Th>
                        </Tr>
                        <ItemRow label="Garagem/Varanda" area={getArea('garage')} factor={factors.GAR} unit={B91} />
                        <ItemRow label="Térreo Padrão" area={getArea('standard')} factor={factors.PAD} unit={B91} />
                        <ItemRow label="Térreo Alto" area={getArea('high_ceiling')} factor={factors.ALTO} unit={B91} />
                        <ItemRow label="Pav. Superior" area={getArea('superior')} factor={factors.SUP} unit={B91} />
                        {/* Foundation is now integrated into item costs (or can be listed if we sum foundation specific breakdown) */}
                        {/* We could sum up all 'foundation' components from breakdown if we wanted triggered row */}
                        <Tr>
                            <Td className="text-zinc-400 italic">Fundação</Td>
                            <Td>-</Td>
                            <Td>-</Td>
                            <Td>-</Td>
                            <Td className="text-zinc-400 italic">Incluso nos itens</Td>
                        </Tr>
                    </Table>

                    {/* B. Acabamentos */}
                    <SectionTitle title="B. Acabamentos & Instalações" total={results.detalhes.acabamento} />
                    <div className="mb-4 text-sm text-zinc-600 px-4">
                        <p>O custo de acabamento é calculado via <strong>Delta de Ambientes</strong> e upgrades globais.</p>
                        <ul className="list-disc ml-5 mt-2 space-y-1">
                            <li>Banheiros: {count('bathroom')} unid. (Custo Unit. Estimado: {fmt(1.75 * B91)})</li>
                            <li>Cozinhas: {count('kitchen')} unid. (Custo Unit. Estimado: {fmt(2.00 * B91)})</li>
                            <li>Lavabos: {count('lavabo')} unid. (Custo Unit. Estimado: {fmt(1.25 * B91)})</li>
                            {input.acabamentoPintura === 'alto' && <li>Upgrade Pintura Premium: +{fmt(areaTotal * factors.PINTURA_ALTO * CUB_APLICADO)}</li>}
                            {input.acabamentoEletrica === 'alto' && <li>Upgrade Elétrica/Automação: +{fmt(areaTotal * factors.ELETRICA_ALTO * CUB_APLICADO)}</li>}
                        </ul>
                    </div>

                    {/* C. Fachada e Esquadrias */}
                    <SectionTitle title="C. Fachada & Esquadrias" total={results.detalhes.fachada + results.detalhes.esquadrias} />
                    <Table>
                        <Tr><Th>Item</Th><Th>Qtd/Area</Th><Th>Custo Estimado</Th></Tr>
                        <SimpleRow label="Elementos de Fachada" value={results.detalhes.fachada} />
                        <SimpleRow label="Esquadrias (Portas/Janelas)" value={results.detalhes.esquadrias} />
                    </Table>

                    {/* D. Área Externa */}
                    <SectionTitle title="D. Área Externa e Lazer" total={results.detalhes.lazer} />
                    <Table>
                        <Tr><Th>Item</Th><Th>Detalhe</Th><Th>Custo</Th></Tr>
                        {getArea('pool') > 0 && <Tr><Td>Piscina</Td><Td>{num(getArea('pool'))} m² ({input.tipoPiscina})</Td><Td>Incluso no total</Td></Tr>}
                        {getArea('deck') > 0 && <Tr><Td>Deck/Piso</Td><Td>{num(getArea('deck'))} m²</Td><Td>Incluso no total</Td></Tr>}
                        <Tr><Td><strong>Total Lazer</strong></Td><Td>-</Td><Td><strong>{fmt(results.detalhes.lazer)}</strong></Td></Tr>
                    </Table>

                    <div className="grid grid-cols-2 gap-6 px-4 text-sm">
                        <div className="border border-zinc-200 p-4 rounded-xl">
                            <strong className="block mb-3 text-primary-700 uppercase text-xs">Projetos & Taxas</strong>
                            <div className="space-y-1">
                                <Row label="Topografia / Arq." value={shapes.some(s => s.type === 'proj_arch') ? 'Incluso' : '-'} />
                                <Row label="Engenharia / Sondagem" value={shapes.some(s => s.type === 'proj_eng') ? 'Incluso' : '-'} />
                                <Row label="Taxas Legais" value={shapes.some(s => s.type === 'proj_legal') ? fmt(results.detalhes.taxas) : '-'} />
                                {/* Interiors is assumed included if Arch is present distinct tool not yet created, reusing Arch logic or default */}
                                <Row label="Interiores" value={shapes.some(s => s.type === 'proj_arch') ? `Incluso (${input.interiorsCount} amb)` : '-'} />
                            </div>
                            <div className="mt-3 pt-3 border-t border-zinc-200 font-bold flex justify-between text-zinc-900">
                                <span>Total Projetos:</span> <span>{fmt(results.custoProjetos)}</span>
                            </div>
                        </div>
                        <div className="border border-zinc-200 p-4 rounded-xl">
                            <strong className="block mb-3 text-primary-700 uppercase text-xs">Opcionais & Extras</strong>
                            <div className="space-y-1">
                                {shapes.some(s => s.type === 'extra_solar') && <Row label="Aquecimento Solar" value={fmt((input.tipoSolar === 'completo' ? 4.5 : 0) * CUB_APLICADO)} />}
                                <Row label="Ar Condicionado" value={shapes.some(s => s.type === 'extra_ac') ? fmt((input.qtdPontosAr || 4) * 0.5 * CUB_APLICADO) : '-'} />
                                <Row label="Móveis Planejados" value={fmt(results.detalhes.moveis)} />
                                <Row label="Paisagismo" value={shapes.some(s => s.type === 'extra_landscaping') ? (input.tipoPaisagismo === 'completo' ? 'Completo' : 'Básico') : '-'} />
                                <Row label="Limpeza Final" value={shapes.some(s => s.type === 'extra_cleaning') ? 'Sim' : '-'} />
                                <Row label="Aquec. Piscina" value={shapes.some(s => s.type === 'extra_pool_heat') ? 'Sim' : '-'} />
                            </div>
                            <div className="mt-3 pt-3 border-t border-zinc-200 font-bold flex justify-between text-zinc-900">
                                <span>Total Extras:</span> <span>{fmt(results.custoExtras)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 p-4 bg-zinc-100 text-center text-xs text-zinc-500 rounded-lg">
                        Relatório gerado automaticamente pelo Odecam Visual Studio. Os valores são estimativos para fins de estudo de viabilidade.
                    </div>

                </div>
            </div>
        </div>
    );
};

// --- Report UI Components ---

const Row = ({ label, value, bold }: { label: string, value: string, bold?: boolean }) => (
    <div className={`flex justify-between border-b border-dashed border-zinc-200 py-1 ${bold ? 'font-bold text-zinc-900' : 'text-zinc-600'}`}>
        <span>{label}</span>
        <span>{value}</span>
    </div>
);

const SectionTitle = ({ title, total }: { title: string, total: number }) => (
    <div className="flex justify-between items-center bg-zinc-100 px-4 py-2 mt-6 mb-2 rounded font-bold text-zinc-800">
        <span>{title}</span>
        <span>{total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
    </div>
);

const Table = ({ children }: { children?: React.ReactNode }) => (
    <table className="w-full text-sm text-left mb-4">
        <tbody>{children}</tbody>
    </table>
);

const Tr = ({ children }: { children?: React.ReactNode }) => <tr className="border-b border-zinc-100">{children}</tr>;
const Th = ({ children, className }: { children?: React.ReactNode, className?: string }) => <th className={`py-2 px-4 font-semibold text-zinc-500 bg-zinc-50 ${className || ''}`}>{children}</th>;
const Td = ({ children, className }: { children?: React.ReactNode, className?: string }) => <td className={`py-2 px-4 text-zinc-700 ${className || ''}`}>{children}</td>;

const ItemRow = ({ label, area, factor, unit }: { label: string, area: number, factor: number, unit: number }) => {
    if (area <= 0) return null;
    return (
        <Tr>
            <Td>{label}</Td>
            <Td>{area.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</Td>
            <Td>{factor.toFixed(2)}</Td>
            <Td>{unit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</Td>
            <Td>{(area * factor * unit).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</Td>
        </Tr>
    );
};

const SimpleRow = ({ label, value }: { label: string, value: number }) => (
    <Tr>
        <Td>{label}</Td>
        <Td>-</Td>
        <Td>{value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</Td>
    </Tr>
);

const ChartBar = ({ label, value, total, color }: { label: string, value: number, total: number, color: string }) => {
    const pct = total > 0 ? (value / total) * 100 : 0;
    return (
        <div className="flex flex-col gap-1">
            <div className="flex justify-between text-xs font-medium text-zinc-700">
                <span>{label}</span>
                <span>{value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} ({pct.toFixed(1)}%)</span>
            </div>
            <div className="h-3 bg-zinc-200 rounded-full overflow-hidden">
                <div style={{ width: `${pct}%` }} className={`h-full ${color} transition-all duration-500`} />
            </div>
        </div>
    );
};

export default CalculationReport;