import React from 'react';
import { User, X } from 'lucide-react';
import { Casa, Cidadao, Empresa, nomeDaCasa, NOMES_PROFISSAO, PeriodoDia } from '../engine/simulation';

interface FichaMiniProps {
  cidadao: Cidadao | null;
  casas: Casa[];
  empresas: Empresa[];
  faseDia: PeriodoDia;
  onFechar: () => void;
  onAbrirCasa: (id: number) => void;
  onAbrirEmpresa: (id: number) => void;
  onFichaCompleta: () => void;
}

const dinheiro = (v: number) => `$${Math.round(v).toLocaleString('pt-BR')}`;
const ORDEM: PeriodoDia[] = ['manha', 'tarde', 'noite'];
const ROTULO: Record<PeriodoDia, string> = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite' };

/** Ficha resumida do cidadão sobre o mapa: não fecha as fichas de casa e empresa abertas. */
export const FichaMini: React.FC<FichaMiniProps> = ({ cidadao, casas, empresas, faseDia, onFechar, onAbrirCasa, onAbrirEmpresa, onFichaCompleta }) => {
  if (!cidadao) return null;
  const c = cidadao;
  const casa = c.casaId != null ? casas.find((h) => h.id === c.casaId) : undefined;
  const emp = c.empresaId !== null ? empresas.find((e) => e.id === c.empresaId && e.ativa) : undefined;
  const idxAtual = ORDEM.indexOf(faseDia);
  return (
    <aside className="pointer-events-auto flex max-h-[34vh] w-72 flex-col gap-2 overflow-y-auto rounded-xl border border-slate-800/80 bg-[#0B0F17]/92 p-3 shadow-xl backdrop-blur sm:w-80">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2">
          <User className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-slate-100">{c.nome}</div>
            <div className="text-[11px] text-slate-400">
              {c.cargo} · {NOMES_PROFISSAO[c.profissao] ?? c.profissao} · {Math.floor(c.idadeDias / 365)} anos
            </div>
          </div>
        </div>
        <button type="button" onClick={onFechar} className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100" title="Fechar">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-slate-400">Dinheiro · poupança</span>
        <span className="font-mono-tabular text-slate-100">{dinheiro(c.dinheiro)} · {dinheiro(c.poupanca || 0)}</span>
      </div>
      <div className="flex flex-wrap gap-1.5 text-[11px]">
        {casa && (
          <button type="button" onClick={() => onAbrirCasa(casa.id)} className="rounded-md border border-slate-700 px-2 py-0.5 text-sky-300 hover:bg-slate-800">
            {nomeDaCasa(casa)}
          </button>
        )}
        {emp && (
          <button type="button" onClick={() => onAbrirEmpresa(emp.id)} className="rounded-md border border-slate-700 px-2 py-0.5 text-amber-300 hover:bg-slate-800">
            {emp.nome}
          </button>
        )}
      </div>
      {c.rota && (
        <div className="flex flex-col gap-1 border-t border-slate-800/80 pt-2 text-[11px] leading-snug">
          {c.rotinaOntem && (
            <div className="text-slate-500">
              <div><span className="text-slate-400">Ontem à tarde:</span> {c.rotinaOntem.tarde}</div>
              <div><span className="text-slate-400">Ontem à noite:</span> {c.rotinaOntem.noite}</div>
            </div>
          )}
          {ORDEM.map((per, i) =>
            i > idxAtual ? null : (
              <div key={per} className={i === idxAtual ? 'text-sky-200' : 'text-slate-300'}>
                <span className="font-medium">Hoje · {ROTULO[per]}{i === idxAtual ? ' (agora)' : ''}:</span> {c.rota![per].txt}
              </div>
            )
          )}
        </div>
      )}
      <button type="button" onClick={onFichaCompleta} className="self-start text-[11px] text-slate-400 underline hover:text-slate-200">
        Ver ficha completa abaixo do mapa
      </button>
    </aside>
  );
};
