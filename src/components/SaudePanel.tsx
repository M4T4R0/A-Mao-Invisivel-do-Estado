import React from 'react';
import { HeartPulse } from 'lucide-react';
import { EstadoSimulacao } from '../engine/simulation';

interface Props {
  estado: EstadoSimulacao;
  onChange: (campos: { saudeIndividual?: boolean }) => void;
}

export const SaudePanel: React.FC<Props> = ({ estado, onChange }) => {
  const ligada = !!estado.saudeIndividual;
  const s = estado.saudeStats;
  const cobertura = Math.round(Math.min(1, estado.investimentoSaudePct / 40) * 100);
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <HeartPulse className="h-4 w-4 text-lime-300" />
          Doenças e saúde
        </div>
        <button
          type="button"
          onClick={() => onChange({ saudeIndividual: !ligada })}
          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
            ligada ? 'bg-lime-400 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          {ligada ? 'Ligado' : 'Desligado'}
        </button>
      </div>
      <div className="text-[11px] text-slate-500">
        {ligada
          ? 'Cada pessoa tem uma saúde que cai com fome, falta de moradia e velhice. O investimento em saúde (acima) abre vagas gratuitas no Hospital Público; sem vaga, os doentes recorrem à Clínica Médica privada (paga pela Seguradora para segurados, ou do próprio bolso acima do valor do seguro).'
          : 'Desligado: ninguém adoece e o investimento em saúde só estica a expectativa de vida, como antes.'}
      </div>
      {ligada && (
        <>
          <div className="text-[11px] text-slate-400">
            Investimento atual em saúde: <b className="text-slate-100">{estado.investimentoSaudePct}%</b> · vagas públicas cobrem cerca de <b className="text-slate-100">{cobertura}%</b> dos doentes (100% a partir de 40%).
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-400 font-mono-tabular">
            <span>Saúde média: <b className="text-slate-100">{s ? s.saudeMedia.toFixed(0) : '—'}</b></span>
            <span>Doentes agora: <b className="text-slate-100">{s ? `${s.doentes} (${s.pctDoentes}%)` : '—'}</b></span>
            <span>Casos graves: <b className={s && s.graves > 0 ? 'text-rose-300' : 'text-slate-100'}>{s?.graves ?? '—'}</b></span>
            <span>Surto ativo: <b className={s?.surto ? 'text-rose-300' : 'text-slate-100'}>{s?.surto ?? 'nenhum'}</b></span>
            <span>Casos no total: <b className="text-slate-100">{estado.totalCasosDoenca ?? 0}</b></span>
            <span>Mortes por doença: <b className="text-slate-100">{estado.mortesPorDoenca ?? 0}</b></span>
            <span>Hospital Público: <b className="text-slate-100">{s?.tratadosPublico ?? 0}</b></span>
            <span>Clínica (seguro): <b className="text-teal-300">{s?.tratadosClinicaSegurado ?? 0}</b></span>
            <span>Clínica (particular): <b className="text-amber-300">{s?.tratadosClinicaParticular ?? 0}</b></span>
            <span>Pago seguradora (mês): <b className="text-teal-300">${Math.round(s?.pagoSeguradoraSaudeMes ?? 0)}</b></span>
            <span>Pago do bolso (mês): <b className="text-slate-100">${Math.round(s?.gastoPrivadoMes ?? 0)}</b></span>
          </div>
        </>
      )}
    </section>
  );
};
