import React from 'react';
import { Banknote, HandCoins, Lock, Pause, Play, RotateCcw, StepForward, Unlock } from 'lucide-react';
import {
  VALOR_IMPRESSAO_MOEDA,
  VALOR_PROGRAMA_SOCIAL,
} from '../engine/simulation';

export type PeriodoVelocidade = 0 | 1 | 7 | 30 | 365;

interface GovernmentPanelProps {
  periodo: PeriodoVelocidade;
  onChangePeriodo: (p: PeriodoVelocidade) => void;
  onStepPeriod: () => void;
  onReset: () => void;
  aliquotaImposto: number;
  onChangeImposto: (val: number) => void;
  caixaGoverno: number;
  totalGastoObrasPublicas: number;
  dividaPublica: number;
  congelamentoAtivo: boolean;
  precoTeto: number;
  onToggleCongelamento: () => void;
  onImprimirDinheiro: () => void;
  onProgramaSocial: () => void;
  populacaoViva: number;
  escassezPct: number;
}

const PERIODOS: { valor: Exclude<PeriodoVelocidade, 0>; label: string }[] = [
  { valor: 1, label: 'Dia' },
  { valor: 7, label: 'Semana' },
  { valor: 30, label: 'Mês' },
  { valor: 365, label: 'Ano' },
];

export const GovernmentPanel: React.FC<GovernmentPanelProps> = ({
  periodo,
  onChangePeriodo,
  onStepPeriod,
  onReset,
  aliquotaImposto,
  onChangeImposto,
  caixaGoverno,
  totalGastoObrasPublicas,
  dividaPublica,
  congelamentoAtivo,
  precoTeto,
  onToggleCongelamento,
  onImprimirDinheiro,
  onProgramaSocial,
  populacaoViva,
  escassezPct,
}) => {
  const porCidadaoImpressao =
    populacaoViva > 0 ? VALOR_IMPRESSAO_MOEDA / populacaoViva : 0;

  const labelPeriodo =
    periodo === 0
      ? 'Pausado'
      : periodo === 1
        ? '1 dia / pulso'
        : periodo === 7
          ? '7 dias (1 semana) / pulso'
          : periodo === 30
            ? '30 dias (1 mês) / pulso'
            : '365 dias (1 ano) / pulso';

  return (
    <aside
      id="politica-fiscal"
      className="flex flex-col bg-[#121824] border border-slate-800/80 rounded-xl overflow-hidden"
    >
      <div className="px-5 py-3.5 border-b border-slate-800/80">
        <h2 className="text-base font-semibold text-slate-100">
          Painel de Controle do Governo
        </h2>
        <p className="text-xs text-slate-400">
          Intervenha na economia em tempo real e observe os efeitos emergentes
        </p>
      </div>

      <div className="p-5 flex flex-col gap-5">
        {/* Período de Tempo e Execução */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300">Período da Simulação</span>
            <span className="font-mono-tabular text-sky-400">{labelPeriodo}</span>
          </div>

          <div className="grid grid-cols-5 gap-1.5 p-1 bg-[#0B0F17] border border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => onChangePeriodo(periodo === 0 ? 1 : 0)}
              className={`flex items-center justify-center gap-1 py-2 px-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                periodo === 0
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  : 'text-slate-300 hover:bg-slate-800/70'
              }`}
              title={periodo === 0 ? 'Retomar simulação' : 'Pausar simulação'}
            >
              {periodo === 0 ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{periodo === 0 ? 'Play' : 'Pausa'}</span>
            </button>

            {PERIODOS.map((item) => (
              <button
                key={item.valor}
                type="button"
                onClick={() => onChangePeriodo(item.valor)}
                className={`py-2 px-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  periodo === item.valor
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/70'
                }`}
                title={`Avançar ${item.valor} ${item.valor === 1 ? 'dia' : 'dias'} por pulso`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onStepPeriod}
            disabled={periodo !== 0}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#0B0F17] border border-slate-800 text-xs font-medium text-slate-300 hover:bg-slate-800/70 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            title="Avançar manualmente 1 dia (disponível quando pausado)"
          >
            <StepForward className="w-3.5 h-3.5" />
            <span>Avançar +1 Dia Manualmente</span>
          </button>
        </section>

        <div className="h-px bg-slate-800/80" />

        {/* Alíquota de Imposto */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <label htmlFor="tax-slider" className="text-sm font-medium text-slate-200">
              Alíquota de Imposto sobre Vendas
            </label>
            <span className="font-mono-tabular text-sm font-semibold text-sky-400">
              {aliquotaImposto}%
            </span>
          </div>

          <input
            id="tax-slider"
            type="range"
            min={0}
            max={50}
            step={1}
            value={aliquotaImposto}
            onChange={(e) => onChangeImposto(Number(e.target.value))}
            className="econ-slider"
          />

          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>0% (Livre)</span>
            <span className="font-mono-tabular text-slate-300">
              Caixa: ${caixaGoverno.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} · Obras: ${totalGastoObrasPublicas.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
            </span>
            <span>50%</span>
          </div>
        </section>

        <div className="h-px bg-slate-800/80" />

        {/* Políticas Monetárias e Fiscais */}
        <section className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onImprimirDinheiro}
            disabled={populacaoViva === 0}
            className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#0B0F17] hover:bg-slate-800/70 border border-slate-700/80 hover:border-sky-500/50 text-left transition-colors disabled:opacity-40"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Banknote className="w-4 h-4 text-sky-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-100">Imprimir Dinheiro</div>
                <div className="text-xs text-slate-400 truncate">
                  Injeta +${VALOR_IMPRESSAO_MOEDA.toLocaleString('pt-BR')} (+${porCidadaoImpressao.toFixed(2)}/cidadão) sem gerar comida
                </div>
              </div>
            </div>
            <span className="font-mono-tabular text-xs text-sky-400 shrink-0">+$3.000</span>
          </button>

          <button
            type="button"
            onClick={onProgramaSocial}
            disabled={populacaoViva === 0}
            className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#0B0F17] hover:bg-slate-800/70 border border-slate-700/80 hover:border-amber-500/50 text-left transition-colors disabled:opacity-40"
          >
            <div className="flex items-center gap-3 min-w-0">
              <HandCoins className="w-4 h-4 text-amber-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-100">
                  Programa Social com Dívida Pública
                </div>
                <div className="text-xs text-slate-400 truncate">
                  Auxílio de ${VALOR_PROGRAMA_SOCIAL.toLocaleString('pt-BR')} aos 35% mais pobres (juros 6% / 30 dias)
                </div>
              </div>
            </div>
            <span className="font-mono-tabular text-xs text-rose-400 shrink-0">
              Dívida ${dividaPublica.toFixed(0)}
            </span>
          </button>

          {/* Congelamento de Preços Toggle */}
          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#0B0F17] border border-slate-700/80">
            <div className="flex items-center gap-3 min-w-0">
              {congelamentoAtivo ? (
                <Lock className="w-4 h-4 text-sky-400 shrink-0" />
              ) : (
                <Unlock className="w-4 h-4 text-slate-400 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-100">
                  Lei de Congelamento de Preços
                </div>
                <div className="text-xs text-slate-400">
                  {congelamentoAtivo
                    ? `Teto ativo em $${precoTeto.toFixed(2)} · Escassez atual: ${escassezPct}%`
                    : `Trava preço máximo da comida em $${precoTeto.toFixed(2)}`}
                </div>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={congelamentoAtivo}
              onClick={onToggleCongelamento}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                congelamentoAtivo
                  ? 'bg-sky-500 border-sky-400'
                  : 'bg-slate-800 border-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  congelamentoAtivo ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>

        <div className="h-px bg-slate-800/80" />

        <button
          type="button"
          onClick={onReset}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-slate-700/80 text-xs font-medium text-slate-300 hover:text-slate-100 hover:bg-slate-800/70 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Resetar Simulação (Novo Mapa Aleatório)</span>
        </button>
      </div>
    </aside>
  );
};
