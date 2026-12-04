import React from 'react';
import { Pause, Play, StepForward } from 'lucide-react';
import { InfoTip } from './InfoTip';

export type PeriodoVelocidade = 0 | 1 | 7 | 30 | 365;

/**
 * Tempo real entre pulsos (ms). Em Dia/Semana o pulso é longo para dar tempo de ver
 * os cidadãos caminhando; em Mês/Ano é curto e eles "pulam" de um ponto a outro.
 */
export const INTERVALO_PULSO_MS: Record<Exclude<PeriodoVelocidade, 0>, number> = {
  1: 7000,
  7: 5000,
  30: 2000,
  365: 1600,
};

export type ModoTempo = 'economico' | 'real';

/** Duração real de um dia de jogo no modo tempo real, na velocidade 1x. */
export const DIA_TEMPO_REAL_MS = 120000;

export const MULTIPLICADORES_VELOCIDADE = [0.5, 1, 2, 3, 5] as const;

const PERIODOS: { valor: Exclude<PeriodoVelocidade, 0>; label: string; dica: string }[] = [
  { valor: 1, label: 'Dia', dica: '1 dia por pulso' },
  { valor: 7, label: 'Semana', dica: '7 dias por pulso' },
  { valor: 30, label: 'Mês', dica: '30 dias por pulso' },
  { valor: 365, label: 'Ano', dica: '365 dias por pulso' },
];

interface TimeControlsProps {
  periodo: PeriodoVelocidade;
  onChangePeriodo: (p: PeriodoVelocidade) => void;
  onStep: () => void;
  velocidade: number;
  onChangeVelocidade: (v: number) => void;
  modoTempo: ModoTempo;
  onChangeModoTempo: (m: ModoTempo) => void;
  horaTxt: string;
}

export const TimeControls: React.FC<TimeControlsProps> = ({
  periodo,
  onChangePeriodo,
  onStep,
  velocidade,
  onChangeVelocidade,
  modoTempo,
  onChangeModoTempo,
  horaTxt,
}) => {
  const real = modoTempo === 'real';
  return (
    <div className="flex flex-nowrap items-center justify-center gap-1 sm:gap-1.5 rounded-xl border border-slate-700/80 bg-[#0B0F17]/90 p-1.5 shadow-lg backdrop-blur">
      <button
        type="button"
        onClick={() => onChangePeriodo(periodo === 0 ? 1 : 0)}
        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
          periodo === 0
            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
            : 'text-slate-200 hover:bg-slate-800/80'
        }`}
        title={periodo === 0 ? 'Retomar simulação' : 'Pausar simulação'}
      >
        {periodo === 0 ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        <span>{periodo === 0 ? 'Play' : 'Pausa'}</span>
      </button>

      {!real && PERIODOS.map((p) => (
        <button
          key={p.valor}
          type="button"
          onClick={() => onChangePeriodo(p.valor)}
          title={p.dica}
          className={`rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-colors ${
            periodo === p.valor
              ? 'bg-sky-500 text-slate-950 font-semibold'
              : 'text-slate-200 hover:bg-slate-800/80'
          }`}
        >
          {p.label}
        </button>
      ))}

      {real && (
        <span className="px-2 font-mono-tabular text-xs text-sky-300" title="Hora do dia de jogo">
          {horaTxt}
        </span>
      )}

      <button
        type="button"
        onClick={() => onChangeModoTempo(real ? 'economico' : 'real')}
        title={real ? 'Tempo real: os mobs andam e cumprem a rotina hora a hora. Clique para voltar ao modo econômico.' : 'Modo econômico: avança por pulsos (dia, semana, mês, ano). Clique para o tempo real.'}
        className="rounded-lg border border-slate-700 px-2 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-slate-800/80"
      >
        {real ? 'Tempo real' : 'Econômico'}
      </button>

      <span className="mx-0.5 hidden h-5 w-px bg-slate-700 sm:block" />

      <button
        type="button"
        onClick={onStep}
        disabled={periodo !== 0 || real}
        title="Avançar 1 dia (só com a simulação pausada)"
        className="hidden sm:inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800/80 disabled:opacity-35 disabled:cursor-not-allowed"
      >
        <StepForward className="w-3.5 h-3.5" />
        <span>+1d</span>
      </button>

      <div className="hidden sm:flex items-center gap-0.5">
        {MULTIPLICADORES_VELOCIDADE.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => onChangeVelocidade(v)}
            title={v === 1 ? 'Velocidade normal' : `Pulsos ${v}x mais ${v > 1 ? 'rápidos' : 'lentos'} e mobs ${v}x mais ${v > 1 ? 'velozes' : 'lentos'}`}
            className={`rounded-md px-1.5 py-1 text-[11px] font-mono-tabular transition-colors ${
              velocidade === v ? 'bg-slate-700 text-slate-50' : 'text-slate-400 hover:bg-slate-800/80'
            }`}
          >
            {v}x
          </button>
        ))}
      </div>

      <InfoTip ajuda="tempo" soIcone alinhar="direita" paraCima className="hidden sm:inline-flex" />
    </div>
  );
};
