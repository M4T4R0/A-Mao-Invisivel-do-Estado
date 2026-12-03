import React from 'react';
import { PiggyBank, Landmark } from 'lucide-react';
import { EstadoSimulacao, ModoPrevidencia } from '../engine/simulation';
import { InfoTip } from './InfoTip';

interface PrevidenciaPanelProps {
  estado: EstadoSimulacao;
  onChange: (campos: {
    modoPrevidencia?: ModoPrevidencia;
    contribuicaoEstatalPct?: number;
    contribuicaoPrivadaPct?: number;
    previdenciaPct?: number;
  }) => void;
}

const MODOS: { valor: ModoPrevidencia; label: string }[] = [
  { valor: 'nenhuma', label: 'Nenhuma' },
  { valor: 'estatal', label: 'Estatal' },
  { valor: 'privada', label: 'Privada' },
  { valor: 'ambas', label: 'Ambas' },
];

const moeda = (v: number) => `$${v.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;

/** Reforma da Previdência: estatal (repartição), privada (capitalização) ou as duas. */
export const PrevidenciaPanel: React.FC<PrevidenciaPanelProps> = ({ estado, onChange }) => {
  const modo = estado.modoPrevidencia ?? 'estatal';
  const estatal = modo === 'estatal' || modo === 'ambas';
  const privada = modo === 'privada' || modo === 'ambas';
  const vivos = estado.cidadaos.filter((c) => c.vivo);
  const idosos = vivos.filter((c) => c.idadeDias >= 65 * 365).length;
  const fundosPrivados = vivos.reduce((s, c) => s + (c.fundoPrevidencia || 0), 0);
  const pagoPrivadoMes = vivos.reduce((s, c) => s + (c.aposentadoriaPrivadaMes || 0), 0);
  const salRef = Math.max(80, estado.salarioMedioPrivado || 185);
  const beneficioEst = Math.round(salRef * (estado.previdenciaPct / 100));
  const gastoEstatal = estado.ultimoOrcamento?.gastoPrevidencia ?? 0;
  const arrecadado = estado.arrecadacaoPrevidenciaMes ?? 0;
  const saldoEstatal = arrecadado - gastoEstatal;

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Landmark className="w-4 h-4 text-violet-400 shrink-0" />
          <h3 className="text-sm font-medium text-slate-100">
            <InfoTip ajuda="previdenciaModo">Previdência</InfoTip>
          </h3>
        </div>
        <span className="font-mono-tabular text-xs text-slate-300">{idosos} com 65+</span>
      </div>

      <div className="grid grid-cols-4 gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-lg">
        {MODOS.map((m) => (
          <button
            key={m.valor}
            type="button"
            onClick={() => onChange({ modoPrevidencia: m.valor })}
            className={`py-1.5 px-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              modo === m.valor ? 'bg-violet-400 text-slate-950 font-semibold' : 'text-slate-300 hover:bg-slate-800/70'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {estatal && (
        <div className="flex flex-col gap-2 rounded-lg border border-slate-800/80 p-2.5">
          <div className="text-[11px] font-medium uppercase tracking-wide text-violet-300">Estatal (repartição)</div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <InfoTip ajuda="contribEstatal" className="text-slate-300">
                Contribuição (% do salário)
              </InfoTip>
              <span className="font-mono-tabular text-violet-300 font-semibold">{estado.contribuicaoEstatalPct}%</span>
            </div>
            <input
              id="contrib-estatal-slider"
              type="range"
              min={0}
              max={40}
              step={1}
              value={estado.contribuicaoEstatalPct}
              onChange={(e) => onChange({ contribuicaoEstatalPct: Number(e.target.value) })}
              className="econ-slider"
            />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <InfoTip ajuda="previdencia" className="text-slate-300">
                Aposentadoria (% sal. privado)
              </InfoTip>
              <span className="font-mono-tabular text-violet-300 font-semibold">
                {estado.previdenciaPct}% <span className="text-slate-400 font-normal">({moeda(beneficioEst)}/mês)</span>
              </span>
            </div>
            <input
              id="pension-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={estado.previdenciaPct}
              onChange={(e) => onChange({ previdenciaPct: Number(e.target.value) })}
              className="econ-slider"
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono-tabular">
            <span className="text-slate-400">
              Entrou {moeda(arrecadado)} · Saiu {moeda(gastoEstatal)}
            </span>
            <span className={saldoEstatal >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
              {saldoEstatal >= 0 ? '+' : ''}
              {moeda(saldoEstatal)}/mês
            </span>
          </div>
        </div>
      )}

      {privada && (
        <div className="flex flex-col gap-2 rounded-lg border border-slate-800/80 p-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-emerald-300">
            <PiggyBank className="h-3 w-3" /> Privada (capitalização)
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <InfoTip ajuda="contribPrivada" className="text-slate-300">
                Contribuição (% do salário)
              </InfoTip>
              <span className="font-mono-tabular text-emerald-300 font-semibold">{estado.contribuicaoPrivadaPct}%</span>
            </div>
            <input
              id="contrib-privada-slider"
              type="range"
              min={0}
              max={40}
              step={1}
              value={estado.contribuicaoPrivadaPct}
              onChange={(e) => onChange({ contribuicaoPrivadaPct: Number(e.target.value) })}
              className="econ-slider"
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono-tabular text-slate-400">
            <span>Fundos guardados: {moeda(fundosPrivados)}</span>
            <span>Pagando {moeda(pagoPrivadoMes)}/mês</span>
          </div>
        </div>
      )}

      {modo === 'nenhuma' && (
        <p className="text-[11px] text-slate-400">
          Sem previdência: ninguém contribui e ninguém recebe aposentadoria. Idosos vivem do que guardaram ou dos filhos.
        </p>
      )}
    </section>
  );
};
