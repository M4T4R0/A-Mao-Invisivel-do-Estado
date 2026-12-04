import React, { useState } from 'react';
import { Scale } from 'lucide-react';
import {
  EstadoSimulacao,
  creditoPublicoBloqueado,
  dividaPctPib,
  jurosDividaAnualPct,
  premioRiscoAnualPct,
} from '../engine/simulation';

interface Props {
  estado: EstadoSimulacao;
  onCalote: (pct: number) => void;
}

const fmt = (n: number) => Math.round(n).toLocaleString('pt-BR');

export const DividaPanel: React.FC<Props> = ({ estado, onCalote }) => {
  const [confirma, setConfirma] = useState<number | null>(null);
  const pib = dividaPctPib(estado);
  const bloqueado = creditoPublicoBloqueado(estado);
  const premio = premioRiscoAnualPct(estado);
  const anosRestantes = estado.calote ? Math.max(0, (estado.calote.bloqueadoAteDia - estado.dia) / 365) : 0;
  const corPib = pib === null ? 'text-slate-300' : pib >= 90 ? 'text-rose-400' : pib >= 60 ? 'text-amber-300' : 'text-emerald-300';

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
        <Scale className="h-4 w-4 text-rose-300" />
        Dívida pública
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <div className="text-slate-400">Dívida</div>
          <div className="font-mono-tabular text-base font-semibold text-slate-100">${fmt(estado.dividaPublica)}</div>
        </div>
        <div>
          <div className="text-slate-400">% do PIB (anual)</div>
          <div className={`font-mono-tabular text-base font-semibold ${corPib}`}>
            {pib === null ? '—' : `${pib.toFixed(1).replace('.', ',')}%`}
          </div>
        </div>
        <div>
          <div className="text-slate-400">Juros da dívida</div>
          <div className="font-mono-tabular text-slate-200">
            {jurosDividaAnualPct(estado).toFixed(1).replace('.', ',')}% ao ano
            {premio > 0 && <span className="text-rose-300"> (+{premio.toFixed(1).replace('.', ',')} de risco)</span>}
          </div>
        </div>
        <div>
          <div className="text-slate-400">Juros pagos no ano</div>
          <div className="font-mono-tabular text-slate-200">
            ${fmt(estado.jurosDividaAno ?? 0)}
            {estado.jurosDividaAnoAnterior != null && (
              <span className="text-slate-500"> · ano passado ${fmt(estado.jurosDividaAnoAnterior)}</span>
            )}
          </div>
        </div>
      </div>
      <div className="text-[11px] text-slate-500">
        Os juros (Selic) são pagos todo mês pelo caixa; se o caixa não cobre, o déficit vira dívida nova até o teto (10x a arrecadação mensal). Acima do teto, o Banco Central imprime dinheiro.
      </div>
      {bloqueado ? (
        <div className="rounded-md border border-rose-500/30 bg-rose-950/20 p-2 text-[11px] text-rose-200">
          Sem acesso ao crédito por mais {anosRestantes.toFixed(1).replace('.', ',')} ano(s): nada de títulos novos, e o déficit é pago imprimindo dinheiro. Já cancelou ${fmt(estado.calote?.totalCancelado ?? 0)}.
        </div>
      ) : (
        estado.calote && (
          <div className="rounded-md border border-amber-500/30 bg-amber-950/10 p-2 text-[11px] text-amber-200">
            Crédito de volta, mas os credores ainda cobram {premio.toFixed(1).replace('.', ',')} p.p. de prêmio de risco (cai a zero aos poucos).
          </div>
        )
      )}
      <div className="flex flex-col gap-1.5 border-t border-slate-800 pt-3">
        <div className="text-[11px] uppercase tracking-wide text-slate-400">Dar o calote</div>
        <div className="grid grid-cols-3 gap-1.5">
          {[25, 50, 100].map((p) => (
            <button
              key={p}
              type="button"
              disabled={estado.dividaPublica <= 0}
              onClick={() => {
                if (confirma === p) {
                  onCalote(p);
                  setConfirma(null);
                } else setConfirma(p);
              }}
              className={`rounded-md px-2 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                confirma === p ? 'bg-rose-500 text-white' : 'bg-slate-700 text-slate-100 hover:bg-slate-600'
              }`}
            >
              {confirma === p ? 'Confirmar?' : `Calote de ${p}%`}
            </button>
          ))}
        </div>
        <div className="text-[11px] text-slate-500">
          Cancela essa parte da dívida. O banco perde capital, o governo fica 2 (25%), 4 (50%) ou 6 anos (100%) sem vender títulos e depois paga prêmio de risco nos juros por mais 5 anos.
        </div>
      </div>
    </section>
  );
};
