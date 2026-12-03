import React from 'react';
import {
  Banknote,
  Building2,
  GraduationCap,
  HandCoins,
  HeartPulse,
  Landmark,
  Lock,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  Unlock,
  Users,
} from 'lucide-react';
import {
  ModoProgramaSocial,
  PERCENTUAL_IMPRESSAO_MOEDA,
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
  arrecadacaoUltimoMes: number;
  totalGastoObrasPublicas: number;
  dividaPublica: number;
  dinheiroCirculacao: number;
  congelamentoAtivo: boolean;
  precoTeto: number;
  onToggleCongelamento: () => void;
  onImprimirDinheiro: () => void;
  onProgramaSocial: () => void;
  populacaoViva: number;
  escassezPct: number;
  // Phase 2 state policy props
  salarioMedioPrivado: number;
  tamanhoClassePoliticaPct: number;
  salarioPoliticoRelativoPct: number;
  onChangeClassePolitica: (tamanhoPct: number, salarioRelativoPct: number) => void;
  metaFuncionalismoPct: number;
  premioSalarialPublicoPct: number;
  onChangeFuncionalismo: (metaPct: number, premioPct: number) => void;
  modoProgramaSocial: ModoProgramaSocial;
  valorBeneficioSocialPct: number;
  onChangeProgramaSocialConfig: (modo: ModoProgramaSocial, valorBeneficioPct: number) => void;
  previdenciaPct: number;
  investimentoSaudePct: number;
  investimentoEducacaoPct: number;
  investimentoInfraPct: number;
  onChangeServicosPublicos: (campos: {
    previdenciaPct?: number;
    investimentoSaudePct?: number;
    investimentoEducacaoPct?: number;
    investimentoInfraPct?: number;
  }) => void;
  politicosVivos: number;
  servidoresVivos: number;
}

const PERIODOS: { valor: Exclude<PeriodoVelocidade, 0>; label: string }[] = [
  { valor: 1, label: 'Dia' },
  { valor: 7, label: 'Semana' },
  { valor: 30, label: 'Mês' },
  { valor: 365, label: 'Ano' },
];

const MODOS_PROGRAMA_SOCIAL: { valor: ModoProgramaSocial; label: string }[] = [
  { valor: 'desligado', label: 'Desligado' },
  { valor: 'focalizado', label: 'Focalizado' },
  { valor: 'rbu', label: 'RBU (Todos)' },
];

export const GovernmentPanel: React.FC<GovernmentPanelProps> = ({
  periodo,
  onChangePeriodo,
  onStepPeriod,
  onReset,
  aliquotaImposto,
  onChangeImposto,
  caixaGoverno,
  arrecadacaoUltimoMes,
  dividaPublica,
  dinheiroCirculacao,
  congelamentoAtivo,
  precoTeto,
  onToggleCongelamento,
  onImprimirDinheiro,
  onProgramaSocial,
  populacaoViva,
  escassezPct,
  salarioMedioPrivado,
  tamanhoClassePoliticaPct,
  salarioPoliticoRelativoPct,
  onChangeClassePolitica,
  metaFuncionalismoPct,
  premioSalarialPublicoPct,
  onChangeFuncionalismo,
  modoProgramaSocial,
  valorBeneficioSocialPct,
  onChangeProgramaSocialConfig,
  previdenciaPct,
  investimentoSaudePct,
  investimentoEducacaoPct,
  investimentoInfraPct,
  onChangeServicosPublicos,
  politicosVivos,
  servidoresVivos,
}) => {
  const valorImpressaoAtual = Math.max(300, dinheiroCirculacao * PERCENTUAL_IMPRESSAO_MOEDA);
  const porCidadaoImpressao =
    populacaoViva > 0 ? valorImpressaoAtual / populacaoViva : 0;
  const fatorCascata = Math.pow(1 + aliquotaImposto / 100, 3);
  const tetoDividaAtual =
    arrecadacaoUltimoMes > 0
      ? Math.max(1500, arrecadacaoUltimoMes * 10)
      : Math.max(3000, dinheiroCirculacao * 0.5);

  const salRefPrivado = Math.max(80, salarioMedioPrivado || 185);
  const salPoliticoEst = Math.round(salRefPrivado * (1 + salarioPoliticoRelativoPct / 100));
  const salServidorEst = Math.round(salRefPrivado * (1 + premioSalarialPublicoPct / 100));
  const valorBeneficioEst = Math.round(salRefPrivado * (valorBeneficioSocialPct / 100));
  const valorPrevidenciaEst = Math.round(salRefPrivado * (previdenciaPct / 100));

  const labelPeriodo =
    periodo === 0
      ? 'Pausado'
      : periodo === 1
        ? '1 dia / pulso'
        : periodo === 7
          ? '7 dias / pulso'
          : periodo === 30
            ? '30 dias / pulso'
            : '365 dias / pulso';

  return (
    <aside
      id="politica-fiscal"
      className="flex flex-col bg-[#121824] border border-slate-800/80 rounded-xl overflow-hidden"
    >
      <div className="px-5 py-3.5 border-b border-slate-800/80">
        <h2 className="text-base font-semibold text-slate-100">
          Estado & Políticas Públicas
        </h2>
        <p className="text-xs text-slate-400">
          Base em Estado de Natureza quando os controles estão zerados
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
          >
            <StepForward className="w-3.5 h-3.5" />
            <span>Avançar +1 Dia Manualmente</span>
          </button>
        </section>

        <div className="h-px bg-slate-800/80" />

        {/* 1. Classe Política (Custo de Representação) */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Landmark className="w-4 h-4 text-rose-400 shrink-0" />
              <h3 className="text-sm font-medium text-slate-100">Classe Política</h3>
            </div>
            <span className="font-mono-tabular text-xs text-slate-300">
              {politicosVivos} eleito(s)
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="pol-size-slider" className="text-slate-300">
                Tamanho (% da população)
              </label>
              <span className="font-mono-tabular text-rose-300 font-semibold">
                {tamanhoClassePoliticaPct.toFixed(1)}%
              </span>
            </div>
            <input
              id="pol-size-slider"
              type="range"
              min={0}
              max={5}
              step={0.5}
              value={tamanhoClassePoliticaPct}
              onChange={(e) =>
                onChangeClassePolitica(Number(e.target.value), salarioPoliticoRelativoPct)
              }
              className="econ-slider"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="pol-wage-slider" className="text-slate-300">
                Salário Político vs. Privado
              </label>
              <span className="font-mono-tabular text-amber-300 font-semibold">
                {salarioPoliticoRelativoPct >= 0
                  ? `+${salarioPoliticoRelativoPct}%`
                  : `${salarioPoliticoRelativoPct}%`}{' '}
                <span className="text-slate-400 font-normal">(${salPoliticoEst}/mês)</span>
              </span>
            </div>
            <input
              id="pol-wage-slider"
              type="range"
              min={-50}
              max={1000}
              step={10}
              value={salarioPoliticoRelativoPct}
              onChange={(e) =>
                onChangeClassePolitica(tamanhoClassePoliticaPct, Number(e.target.value))
              }
              className="econ-slider"
            />
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono-tabular">
              <span>-50%</span>
              <span>Base privada: ${salRefPrivado}/mês</span>
              <span>+1000%</span>
            </div>
          </div>
        </section>

        <div className="h-px bg-slate-800/80" />

        {/* 2. Concurso Público Orgânico e Funcionalismo */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-400 shrink-0" />
              <h3 className="text-sm font-medium text-slate-100">Concurso & Funcionalismo</h3>
            </div>
            <span className="font-mono-tabular text-xs text-slate-300">
              {servidoresVivos} servidor(es)
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="serv-meta-slider" className="text-slate-300">
                Meta de Servidores (% ativos)
              </label>
              <span className="font-mono-tabular text-sky-300 font-semibold">
                {metaFuncionalismoPct}%
              </span>
            </div>
            <input
              id="serv-meta-slider"
              type="range"
              min={0}
              max={40}
              step={1}
              value={metaFuncionalismoPct}
              onChange={(e) =>
                onChangeFuncionalismo(Number(e.target.value), premioSalarialPublicoPct)
              }
              className="econ-slider"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="serv-premio-slider" className="text-slate-300">
                Prêmio Salarial Público
              </label>
              <span
                className={`font-mono-tabular font-semibold ${
                  premioSalarialPublicoPct > 0 ? 'text-emerald-300' : 'text-slate-300'
                }`}
              >
                {premioSalarialPublicoPct >= 0
                  ? `+${premioSalarialPublicoPct}%`
                  : `${premioSalarialPublicoPct}%`}{' '}
                <span className="text-slate-400 font-normal">(${salServidorEst}/mês)</span>
              </span>
            </div>
            <input
              id="serv-premio-slider"
              type="range"
              min={-30}
              max={100}
              step={5}
              value={premioSalarialPublicoPct}
              onChange={(e) =>
                onChangeFuncionalismo(metaFuncionalismoPct, Number(e.target.value))
              }
              className="econ-slider"
            />
            <div className="text-[11px] text-slate-400">
              {premioSalarialPublicoPct > 0
                ? 'Prêmio positivo atrai talentos e ambiciosos do setor privado para a prova.'
                : 'Sem prêmio positivo, apenas alto altruísmo ou desempregados prestam concurso.'}
            </div>
          </div>
        </section>

        <div className="h-px bg-slate-800/80" />

        {/* 3. Programas Sociais & Previdência */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HandCoins className="w-4 h-4 text-amber-400 shrink-0" />
              <h3 className="text-sm font-medium text-slate-100">
                Programas Sociais & Previdência
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#0B0F17] border border-slate-800 rounded-lg">
            {MODOS_PROGRAMA_SOCIAL.map((m) => (
              <button
                key={m.valor}
                type="button"
                onClick={() => onChangeProgramaSocialConfig(m.valor, valorBeneficioSocialPct)}
                className={`py-1.5 px-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  modoProgramaSocial === m.valor
                    ? 'bg-amber-400 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="social-benefit-slider" className="text-slate-300">
                Valor do Benefício (% Sal. Privado)
              </label>
              <span className="font-mono-tabular text-amber-300 font-semibold">
                {valorBeneficioSocialPct}%{' '}
                <span className="text-slate-400 font-normal">(${valorBeneficioEst}/mês)</span>
              </span>
            </div>
            <input
              id="social-benefit-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={valorBeneficioSocialPct}
              onChange={(e) =>
                onChangeProgramaSocialConfig(modoProgramaSocial, Number(e.target.value))
              }
              className="econ-slider"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="pension-slider" className="text-slate-300">
                Previdência (+65 anos)
              </label>
              <span className="font-mono-tabular text-violet-300 font-semibold">
                {previdenciaPct}%{' '}
                <span className="text-slate-400 font-normal">(${valorPrevidenciaEst}/mês)</span>
              </span>
            </div>
            <input
              id="pension-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={previdenciaPct}
              onChange={(e) =>
                onChangeServicosPublicos({ previdenciaPct: Number(e.target.value) })
              }
              className="econ-slider"
            />
          </div>
        </section>

        <div className="h-px bg-slate-800/80" />

        {/* 4. Serviços Públicos (Saúde, Educação, Infraestrutura) */}
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium text-slate-100">
            Investimento em Serviços Públicos
          </h3>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="health-slider" className="flex items-center gap-1.5 text-slate-300">
                <HeartPulse className="w-3.5 h-3.5 text-emerald-400" />
                <span>Saúde Pública (longevidade)</span>
              </label>
              <span className="font-mono-tabular text-emerald-300 font-semibold">
                {investimentoSaudePct}%
              </span>
            </div>
            <input
              id="health-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={investimentoSaudePct}
              onChange={(e) =>
                onChangeServicosPublicos({ investimentoSaudePct: Number(e.target.value) })
              }
              className="econ-slider"
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="edu-slider" className="flex items-center gap-1.5 text-slate-300">
                <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
                <span>Educação (habilidade &lt;16a)</span>
              </label>
              <span className="font-mono-tabular text-cyan-300 font-semibold">
                {investimentoEducacaoPct}%
              </span>
            </div>
            <input
              id="edu-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={investimentoEducacaoPct}
              onChange={(e) =>
                onChangeServicosPublicos({ investimentoEducacaoPct: Number(e.target.value) })
              }
              className="econ-slider"
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="infra-slider" className="flex items-center gap-1.5 text-slate-300">
                <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>Infraestrutura (produtividade)</span>
              </label>
              <span className="font-mono-tabular text-indigo-300 font-semibold">
                {investimentoInfraPct}%{' '}
                <span className="text-slate-400 font-normal">
                  ({(1 + 0.45 * (investimentoInfraPct / 100)).toFixed(2)}x)
                </span>
              </span>
            </div>
            <input
              id="infra-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={investimentoInfraPct}
              onChange={(e) =>
                onChangeServicosPublicos({ investimentoInfraPct: Number(e.target.value) })
              }
              className="econ-slider"
            />
          </div>
        </section>

        <div className="h-px bg-slate-800/80" />

        {/* 5. Tributação & Intervenção Monetária */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <label htmlFor="tax-slider" className="text-sm font-medium text-slate-200">
              Imposto em Cascata (por Elo)
            </label>
            <span
              className={`font-mono-tabular text-sm font-semibold ${
                aliquotaImposto >= 80
                  ? 'text-rose-400'
                  : aliquotaImposto >= 35
                    ? 'text-amber-400'
                    : 'text-sky-400'
              }`}
            >
              {aliquotaImposto}%
            </span>
          </div>

          <input
            id="tax-slider"
            type="range"
            min={0}
            max={150}
            step={1}
            value={aliquotaImposto}
            onChange={(e) => onChangeImposto(Number(e.target.value))}
            className="econ-slider"
          />

          <div className="flex items-center justify-between text-xs text-slate-400 font-mono-tabular">
            <span>0%</span>
            <span className="text-slate-300">
              Cascata: <span className="text-amber-300">{fatorCascata.toFixed(1)}x</span> · Caixa: $
              {caixaGoverno.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
            </span>
            <span>150%</span>
          </div>

          <button
            type="button"
            onClick={onImprimirDinheiro}
            disabled={populacaoViva === 0}
            className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#0B0F17] hover:bg-slate-800/70 border border-slate-700/80 hover:border-sky-500/50 text-left transition-colors disabled:opacity-40"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Banknote className="w-4 h-4 text-sky-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-100">Imprimir Dinheiro (+30%)</div>
                <div className="text-[11px] text-slate-400 truncate">
                  +${valorImpressaoAtual.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} (+$
                  {porCidadaoImpressao.toFixed(2)}/cidadão)
                </div>
              </div>
            </div>
            <span className="font-mono-tabular text-xs text-sky-400 shrink-0">+30%</span>
          </button>

          <button
            type="button"
            onClick={onProgramaSocial}
            disabled={populacaoViva === 0}
            className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#0B0F17] hover:bg-slate-800/70 border border-slate-700/80 hover:border-amber-500/50 text-left transition-colors disabled:opacity-40"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <HandCoins className="w-4 h-4 text-amber-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-100">
                  Auxílio Emergencial c/ Títulos
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  Emite ${VALOR_PROGRAMA_SOCIAL.toLocaleString('pt-BR')} · Teto 10x: $
                  {tetoDividaAtual.toFixed(0)}
                </div>
              </div>
            </div>
            <span className="font-mono-tabular text-xs text-rose-400 shrink-0">
              ${dividaPublica.toFixed(0)}
            </span>
          </button>

          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#0B0F17] border border-slate-700/80">
            <div className="flex items-center gap-2.5 min-w-0">
              {congelamentoAtivo ? (
                <Lock className="w-4 h-4 text-sky-400 shrink-0" />
              ) : (
                <Unlock className="w-4 h-4 text-slate-400 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-100">Congelamento de Preços</div>
                <div className="text-[11px] text-slate-400">
                  {congelamentoAtivo
                    ? `Teto $${precoTeto.toFixed(2)} · Escassez ${escassezPct}%`
                    : `Trava varejo em $${precoTeto.toFixed(2)}`}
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
          <span>Resetar (Estado de Natureza)</span>
        </button>
      </div>
    </aside>
  );
};
