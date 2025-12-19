import React from 'react';
import { CalculationResult } from '../types';
import { TrendingUp, Clock, AlertCircle } from 'lucide-react';

interface HUDProps {
  results: CalculationResult;
}

const HUD: React.FC<HUDProps> = ({ results }) => {
  const fmt = (val: number) => val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

  return (
    <div className="absolute top-20 right-6 w-80 bg-zinc-900/60 backdrop-blur-xl border border-zinc-700/50 rounded-2xl shadow-2xl p-6 z-50 animate-in fade-in slide-in-from-right-8 duration-500">
       <div className="flex justify-between items-start mb-6">
           <div>
               <p className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Estimativa Total</p>
               <h2 className="text-3xl font-bold text-white mt-1 tracking-tight">{fmt(results.totalGeral)}</h2>
           </div>
           <div className="w-10 h-10 rounded-full bg-primary-500/10 flex items-center justify-center text-primary-500">
               <TrendingUp size={20} />
           </div>
       </div>

       <div className="flex items-center gap-2 mb-6 bg-zinc-800/50 px-3 py-2 rounded-lg border border-zinc-700/50">
           <Clock size={14} className="text-zinc-400" />
           <span className="text-sm text-zinc-300">Prazo estimado: <span className="font-semibold text-white">{results.prazoMeses} meses</span></span>
       </div>

       <div className="space-y-3">
           <BudgetItem label="Casa / Estrutura" value={results.custoCasa} color="bg-zinc-500" />
           <BudgetItem label="Área Externa" value={results.custoExterno} color="bg-cyan-500" />
           <BudgetItem label="Projetos & Taxas" value={results.custoProjetos} color="bg-indigo-500" />
           <BudgetItem label="Extras & Acab." value={results.custoExtras} color="bg-emerald-500" />
       </div>

       <div className="mt-6 pt-4 border-t border-zinc-800 flex items-start gap-3">
           <AlertCircle size={16} className="text-amber-500 mt-0.5 shrink-0" />
           <p className="text-[10px] text-zinc-500 leading-relaxed">
               Este valor é uma estimativa baseada no CUB/SP e índices de mercado. Não substitui um orçamento executivo detalhado.
           </p>
       </div>
    </div>
  );
};

const BudgetItem = ({ label, value, color }: { label: string, value: number, color: string }) => (
    <div className="flex items-center justify-between text-sm group">
        <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${color}`} />
            <span className="text-zinc-400 group-hover:text-zinc-300 transition-colors">{label}</span>
        </div>
        <span className="font-medium text-zinc-200">{value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}</span>
    </div>
);

export default HUD;
