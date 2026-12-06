import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { EstadoSimulacao } from '../engine/simulation';
import { PENAS, RigorPenal } from '../engine/crime';

interface Props {
  estado: EstadoSimulacao;
  onChange: (campos: { crimeSeguranca?: boolean; policiaPct?: number; rigorPenal?: RigorPenal }) => void;
}

const COR: Record<RigorPenal, string> = {
  branda: 'bg-emerald-400 text-slate-950',
  media: 'bg-amber-300 text-slate-950',
  dura: 'bg-rose-400 text-slate-950',
};
const TEXTO: Record<RigorPenal, string> = {
  branda: 'Poucos dias de cadeia: barato, mas dissuade pouco.',
  media: 'Cadeia de duas a três semanas.',
  dura: 'Cadeia longa: dissuade mais, mas o preso fica meses sem trabalhar e custa ao Tesouro.',
};

export const CrimePanel: React.FC<Props> = ({ estado, onChange }) => {
  const ligada = !!estado.crimeSeguranca;
  const pol = estado.policiaPct ?? 0;
  const rigor = estado.rigorPenal ?? 'media';
  const cs = estado.crimeStats;
  const vivosIds = new Set(estado.cidadaos.filter((c) => c.vivo && c.idadeDias >= 16 * 365).map((c) => c.id));
  const totalEmpElegiveis = estado.empresas.filter(
    (e) => e.ativa && !e.estatal && e.setor !== 'vigilancia' && e.setor !== 'banco' && e.setor !== 'seguradora'
  ).length;
  const totalCasasElegiveis = (estado.casas ?? []).filter(
    (h) => !h.publica && h.moradoresIds.some((id) => vivosIds.has(id))
  ).length;
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <ShieldAlert className="h-4 w-4 text-sky-300" />
          Crime e segurança
        </div>
        <button
          type="button"
          onClick={() => onChange({ crimeSeguranca: !ligada })}
          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
            ligada ? 'bg-sky-400 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          {ligada ? 'Ligado' : 'Desligado'}
        </button>
      </div>
      <div className="text-[11px] text-slate-500">
        {ligada
          ? 'Quem passa fome, está sem emprego ou muito insatisfeito pode roubar pessoas e empresas. Sem polícia estatal (0%), a Vigilância Privada distribui 150 pts por vigilante (4 pts/empresa e 1 pt/adulto em casa); imóveis sem pontos ficam vulneráveis.'
          : 'Desligado: ninguém rouba e não há polícia nem cadeia.'}
      </div>
      {ligada && (
        <>
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span title="100% equivale a 2% do PIB. Sem dinheiro no caixa, a polícia fica sem verba e deixa de funcionar.">Orçamento da polícia</span>
              <span className="font-mono-tabular text-slate-100">{pol}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={pol}
              onChange={(e) => onChange({ policiaPct: Number(e.target.value) })}
              className="w-full accent-sky-400"
            />
          </div>
          <div className="flex flex-col gap-1">
            <div className="text-xs text-slate-300">Rigor da pena</div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-lg">
              {(Object.keys(PENAS) as RigorPenal[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onChange({ rigorPenal: r })}
                  className={`py-1.5 rounded-md text-xs font-medium transition-colors ${
                    rigor === r ? `${COR[r]} font-semibold` : 'text-slate-300 hover:bg-slate-800/70'
                  }`}
                >
                  {PENAS[r].nome}
                </button>
              ))}
            </div>
            <div className="text-[11px] text-slate-500">{TEXTO[rigor]}</div>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-400 font-mono-tabular">
            <span>Crimes no mês: <b className="text-slate-100">{cs?.crimesMes ?? '—'}</b></span>
            <span>Por mil adultos: <b className="text-slate-100">{cs?.taxaPorMil ?? '—'}</b></span>
            <span>Presos agora: <b className="text-slate-100">{cs?.presos ?? '—'}</b></span>
            <span>Eficácia policial: <b className="text-slate-100">{cs ? Math.round(cs.eficacia * 100) : '—'}%</b></span>
            <span>Roubado (mês): <b className="text-slate-100">${Math.round(cs?.roubadoMes ?? 0)}</b></span>
            <span>Gasto polícia (mês): <b className="text-slate-100">${Math.round(cs?.custoMes ?? 0)}</b></span>
            <span>Contratos de ronda: <b className="text-amber-300">{pol === 0 ? `${cs?.empresasVigiadas ?? 0} / ${totalEmpElegiveis} emp.` : '0 emp.'}</b></span>
            <span>Vigilância de rua: <b className="text-sky-300">{pol === 0 ? `${cs?.casasVigiadas ?? 0} / ${totalCasasElegiveis} casas` : '0 casas'}</b></span>
            <span>Roubos evitados (mês): <b className="text-emerald-300">{cs?.roubosEvitadosMes ?? 0}</b></span>
            <span>Furtos a empresas (mês): <b className="text-slate-100">{cs?.roubosEmpresasMes ?? 0}</b></span>
            <span>Crimes no total: <b className="text-slate-100">{estado.totalCrimes ?? 0}</b></span>
            <span>Prisões no total: <b className="text-slate-100">{estado.totalPrisoes ?? 0}</b></span>
          </div>
        </>
      )}
    </section>
  );
};
