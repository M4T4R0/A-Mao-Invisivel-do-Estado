import React from 'react';
import { Heart } from 'lucide-react';
import { EstadoSimulacao } from '../engine/simulation';

interface Props {
  estado: EstadoSimulacao;
  onChange: (campos: { casamentos?: boolean }) => void;
}

export const CasaisPanel: React.FC<Props> = ({ estado, onChange }) => {
  const ligada = !!estado.casamentos;
  const s = estado.casaisStats;
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <Heart className="h-4 w-4 text-fuchsia-300" />
          Casais e casamento
        </div>
        <button
          type="button"
          onClick={() => onChange({ casamentos: !ligada })}
          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
            ligada ? 'bg-fuchsia-400 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          {ligada ? 'Ligado' : 'Desligado'}
        </button>
      </div>
      <div className="text-[11px] text-slate-500">
        {ligada
          ? 'Adultos solteiros se casam (idade e classe parecidas, sem parentesco). O casal passa a ter filhos juntos, o mais rico ajuda o cônjuge em dificuldade, o viúvo herda e há separações em tempos difíceis (o dinheiro é dividido ao meio). Quem é casado fica mais satisfeito; quem enviuvou sofre por alguns meses.'
          : 'Desligado: os filhos nascem de pai sorteado, sem casais.'}
      </div>
      {ligada && (
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-400 font-mono-tabular">
          <span>Casados: <b className="text-slate-100">{s ? `${s.casados} (${s.pctCasados}%)` : '—'}</b></span>
          <span>Solteiros: <b className="text-slate-100">{s?.solteiros ?? '—'}</b></span>
          <span>Viúvos (5 anos): <b className="text-slate-100">{s?.viuvos ?? '—'}</b></span>
          <span>Casamentos: <b className="text-slate-100">{estado.totalCasamentos ?? 0}</b></span>
          <span>Separações: <b className="text-slate-100">{estado.totalDivorcios ?? 0}</b></span>
        </div>
      )}
    </section>
  );
};
