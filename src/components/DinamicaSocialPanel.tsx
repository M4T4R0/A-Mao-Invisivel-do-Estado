import React from 'react';
import { Megaphone } from 'lucide-react';
import { EstadoSimulacao } from '../engine/simulation';
import { RespostaRevolta } from '../engine/dinamicaSocial';

interface Props {
  estado: EstadoSimulacao;
  onChange: (campos: { dinamicaSocial?: boolean; repressaoPct?: number; respostaRevolta?: RespostaRevolta }) => void;
}

const RESPOSTAS: { v: RespostaRevolta; l: string; c: string; t: string }[] = [
  { v: 'ceder', l: 'Ceder', c: 'bg-emerald-400 text-slate-950', t: 'Distribui até metade do caixa entre os adultos. O povo se acalma, mas o Tesouro paga.' },
  { v: 'reprimir', l: 'Reprimir', c: 'bg-rose-400 text-slate-950', t: 'Protestos proibidos por 40 dias. A raiva fica guardada: a satisfação cai um pouco mais.' },
  { v: 'deixar_cair', l: 'Cair', c: 'bg-slate-200 text-slate-950', t: 'O governo cai: políticos perdem o cargo e há nova eleição. O povo se renova.' },
];

export const DinamicaSocialPanel: React.FC<Props> = ({ estado, onChange }) => {
  const ligada = !!estado.dinamicaSocial;
  const rep = estado.repressaoPct ?? 0;
  const resp = estado.respostaRevolta ?? 'reprimir';
  const h = estado.humorPopular;
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <Megaphone className="h-4 w-4 text-orange-300" />
          Humor do povo
        </div>
        <button
          type="button"
          onClick={() => onChange({ dinamicaSocial: !ligada })}
          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
            ligada ? 'bg-orange-400 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          {ligada ? 'Ligado' : 'Desligado'}
        </button>
      </div>
      <div className="text-[11px] text-slate-500">
        {ligada
          ? 'Cada cidadão tem uma satisfação: fome, desemprego, impostos, desigualdade e repressão a movem. Quem está muito insatisfeito protesta (trabalha menos), fábricas entram em greve, gente desesperada emigra e a tensão alta por dias vira revolta.'
          : 'Desligado: o povo aceita tudo calado e a economia roda como antes.'}
      </div>
      {ligada && (
        <>
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span title="Reduz a chance de protesto, mas também a satisfação de todos.">Repressão policial</span>
              <span className="font-mono-tabular text-slate-100">{rep}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={rep}
              onChange={(e) => onChange({ repressaoPct: Number(e.target.value) })}
              className="w-full accent-orange-400"
            />
          </div>
          <div className="flex flex-col gap-1">
            <div className="text-xs text-slate-300">Quando houver revolta</div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-lg">
              {RESPOSTAS.map((o) => (
                <button
                  key={o.v}
                  type="button"
                  onClick={() => onChange({ respostaRevolta: o.v })}
                  className={`py-1.5 rounded-md text-xs font-medium transition-colors ${
                    resp === o.v ? `${o.c} font-semibold` : 'text-slate-300 hover:bg-slate-800/70'
                  }`}
                >
                  {o.l}
                </button>
              ))}
            </div>
            <div className="text-[11px] text-slate-500">{RESPOSTAS.find((o) => o.v === resp)?.t}</div>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-400 font-mono-tabular">
            <span>Satisfação média: <b className="text-slate-100">{h ? h.satisfacaoMedia.toFixed(0) : '—'}</b></span>
            <span>Insatisfeitos: <b className="text-slate-100">{h ? h.pctInsatisfeitos.toFixed(0) : '—'}%</b></span>
            <span>Protestando: <b className="text-slate-100">{h ? h.pctProtestando.toFixed(0) : '—'}%</b></span>
            <span>Empresas em greve: <b className="text-slate-100">{h ? h.emGreve : '—'}</b></span>
            <span>Tensão: <b className={h && h.tensao >= 0.5 ? 'text-rose-300' : 'text-slate-100'}>{h ? Math.round(h.tensao * 100) : '—'}%</b></span>
            <span>Revoltas: <b className="text-slate-100">{estado.totalRevoltas ?? 0}</b></span>
          </div>
        </>
      )}
    </section>
  );
};
