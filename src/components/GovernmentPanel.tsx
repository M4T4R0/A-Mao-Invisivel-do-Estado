import React, { useState } from 'react';
import {
  Banknote,
  BookOpen,
  Building2,
  GraduationCap,
  HandCoins,
  HeartPulse,
  Landmark,
  LayoutGrid,
  Lock,
  Unlock,
  Users,
} from 'lucide-react';
import {
  CanaisImpressao,
  ModoProgramaSocial,
} from '../engine/simulation';

import { InfoTip } from './InfoTip';
import { Secao, type IdSecao } from './Secoes';
import { R } from '../regras';

interface GovernmentPanelProps {
  precoMedioComida: number;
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
  /** Preço da comida no mercado negro (0 = não existe) */
  precoMercadoNegro?: number;
  /** Conteúdo extra no fim do painel */
  children?: React.ReactNode;
  /** Painéis extras de cada seção (Banco Central, bancos, comércio exterior...) */
  extras?: Partial<Record<IdSecao, React.ReactNode>>;
  /** Tabela do livro caixa monetário exibida como aba dentro de "Mercado e comércio exterior". */
  livroCaixa?: React.ReactNode;
  /** Quantidade de registros no livro caixa (mostrada de forma discreta na aba). */
  livroCaixaQtd?: number;
  /** Modo fiscal avançado ligado: a cascata é substituída pelo IVA. */
  modoFiscalAvancado?: boolean;
  /** Painel dos impostos avançados (fica ao lado do imposto em cascata). */
  painelImpostos?: React.ReactNode;
  onChangeServicosPublicos: (campos: {
    previdenciaPct?: number;
    investimentoSaudePct?: number;
    investimentoEducacaoPct?: number;
    investimentoInfraPct?: number;
  }) => void;
  politicosVivos: number;
  servidoresVivos: number;
  /** Dinheiro impresso que o governo ainda vai gastar e em quantos dias. */
  impressaoPendente?: number;
  diasImpressaoRestantes?: number;
  /** Para onde já foi o dinheiro impresso. */
  impressaoPorCanal?: CanaisImpressao;
}

const NOMES_CANAIS: { chave: keyof CanaisImpressao; nome: string; cor: string }[] = [
  { chave: 'politica', nome: 'Políticos e servidores', cor: 'bg-violet-400' },
  { chave: 'social', nome: 'Benefícios', cor: 'bg-amber-400' },
  { chave: 'contratos', nome: 'Contratos públicos', cor: 'bg-sky-400' },
  { chave: 'credito', nome: 'Crédito do governo', cor: 'bg-emerald-400' },
  { chave: 'obras', nome: 'Obras', cor: 'bg-slate-400' },
];

const MODOS_PROGRAMA_SOCIAL: { valor: ModoProgramaSocial; label: string }[] = [
  { valor: 'desligado', label: 'Desligado' },
  { valor: 'focalizado', label: 'Focalizado' },
  { valor: 'rbu', label: 'RBU (Todos)' },
];

export const GovernmentPanel: React.FC<GovernmentPanelProps> = ({
  precoMedioComida,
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
  investimentoSaudePct,
  investimentoEducacaoPct,
  investimentoInfraPct,
  onChangeServicosPublicos,
  politicosVivos,
  servidoresVivos,
  precoMercadoNegro = 0,
  children,
  extras = {},
  livroCaixa,
  livroCaixaQtd = 0,
  modoFiscalAvancado = false,
  painelImpostos,
  impressaoPendente = 0,
  diasImpressaoRestantes = 0,
  impressaoPorCanal,
}) => {
  const [abaMercado, setAbaMercado] = useState<'paineis' | 'livroCaixa'>('paineis');
  const valorImpressaoAtual = Math.max(300, dinheiroCirculacao * R.governo.percentualImpressaoMoeda);
  const totalImpressoGasto = impressaoPorCanal
    ? Object.values(impressaoPorCanal).reduce((s, v) => s + v, 0)
    : 0;
  const fatorCascata = Math.pow(1 + aliquotaImposto / 100, 3);
  const tetoDividaAtual =
    arrecadacaoUltimoMes > 0
      ? Math.max(1500, arrecadacaoUltimoMes * 10)
      : Math.max(3000, dinheiroCirculacao * 0.5);

  const salRefPrivado = Math.max(80, salarioMedioPrivado || 185);
  const salPoliticoEst = Math.round(salRefPrivado * (1 + salarioPoliticoRelativoPct / 100));
  const salServidorEst = Math.round(salRefPrivado * (1 + premioSalarialPublicoPct / 100));
  const valorBeneficioEst = Math.round(salRefPrivado * (valorBeneficioSocialPct / 100));

  return (
    <aside
      id="politica-fiscal"
      className="flex flex-col bg-[#121824] border border-slate-800/80 rounded-xl"
    >
      <div className="px-5 py-3.5 border-b border-slate-800/80">
        <h2 className="text-base font-semibold text-slate-100">
          Estado & Políticas Públicas
        </h2>
        <p className="text-xs text-slate-400">
          Você é o Estado. Clique no nome de um controle para ver o que ele faz · tudo zerado = Estado de Natureza
        </p>
      </div>

      <div className="flex flex-col gap-6 p-5">
        <Secao id="fiscal" grade>
        {/* 5. Tributação & Intervenção Monetária */}
        <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
          <div className="flex items-center justify-between">
            <InfoTip ajuda="imposto" className="text-sm font-medium text-slate-200">
              Imposto em Cascata (por Elo){modoFiscalAvancado ? ' · desligado' : ''}
            </InfoTip>
            <span
              className={`font-mono-tabular text-sm font-semibold ${
                aliquotaImposto >= 80
                  ? 'text-rose-400'
                  : aliquotaImposto >= 35
                    ? 'text-amber-400'
                    : 'text-sky-400'
              }`}
            >
              {modoFiscalAvancado ? `IVA ${aliquotaImposto}%` : `${aliquotaImposto}%`}
            </span>
          </div>

          <input
            id="tax-slider"
            type="range"
            min={0}
            max={150}
            step={1}
            value={modoFiscalAvancado ? 0 : aliquotaImposto}
            disabled={modoFiscalAvancado}
            onChange={(e) => onChangeImposto(Number(e.target.value))}
            className={`econ-slider ${modoFiscalAvancado ? 'opacity-30 cursor-not-allowed' : ''}`}
          />
          {modoFiscalAvancado && (
            <div className="text-[11px] text-amber-300/90">
              Substituído pelo IVA do modo avançado (ao lado): cobrado uma vez só, no preço final ao consumidor.
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-slate-400 font-mono-tabular">
            <span>0%</span>
            <span className="text-slate-300">
              Cascata: <span className="text-amber-300">{modoFiscalAvancado ? '1,0' : fatorCascata.toFixed(1)}x</span> · Caixa: $
              {caixaGoverno.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
            </span>
            <span>150%</span>
          </div>

          <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onImprimirDinheiro}
            disabled={populacaoViva === 0}
            className="min-w-0 flex-1 flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#0B0F17] hover:bg-slate-800/70 border border-slate-700/80 hover:border-sky-500/50 text-left transition-colors disabled:opacity-40"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Banknote className="w-4 h-4 text-sky-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-100">Imprimir Dinheiro (+30%)</div>
                <div className="text-[11px] text-slate-400 truncate">
                  {impressaoPendente >= 1
                    ? `$${impressaoPendente.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} ainda a gastar · ${diasImpressaoRestantes}d`
                    : `+$${valorImpressaoAtual.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} via gasto do governo`}
                </div>
              </div>
            </div>
            <span className="font-mono-tabular text-xs text-sky-400 shrink-0">+30%</span>
          </button>
          <InfoTip ajuda="imprimir" soIcone alinhar="direita" />
          </div>

          {totalImpressoGasto >= 1 && impressaoPorCanal && (
            <div className="flex flex-col gap-1.5 rounded-lg border border-slate-800/80 bg-[#0B0F17] px-3.5 py-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <InfoTip ajuda="cantillon" className="text-slate-300">
                  Quem recebeu o dinheiro novo primeiro
                </InfoTip>
                <span className="font-mono-tabular text-slate-400">
                  ${totalImpressoGasto.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
                </span>
              </div>
              <div className="flex h-1.5 overflow-hidden rounded-full bg-slate-800">
                {NOMES_CANAIS.map((k) =>
                  impressaoPorCanal[k.chave] > 0 ? (
                    <div
                      key={k.chave}
                      className={k.cor}
                      style={{ width: `${(impressaoPorCanal[k.chave] / totalImpressoGasto) * 100}%` }}
                    />
                  ) : null
                )}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-400">
                {NOMES_CANAIS.filter((k) => impressaoPorCanal[k.chave] > 0).map((k) => (
                  <span key={k.chave} className="inline-flex items-center gap-1">
                    <span className={`h-1.5 w-1.5 rounded-full ${k.cor}`} />
                    {k.nome} {Math.round((impressaoPorCanal[k.chave] / totalImpressoGasto) * 100)}%
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onProgramaSocial}
            disabled={populacaoViva === 0}
            className="min-w-0 flex-1 flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#0B0F17] hover:bg-slate-800/70 border border-slate-700/80 hover:border-amber-500/50 text-left transition-colors disabled:opacity-40"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <HandCoins className="w-4 h-4 text-amber-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-100">
                  Auxílio Emergencial c/ Títulos
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  Emite ${R.governo.valorProgramaSocial.toLocaleString('pt-BR')} · Teto 10x: $
                  {tetoDividaAtual.toFixed(0)}
                </div>
              </div>
            </div>
            <span className="font-mono-tabular text-xs text-rose-400 shrink-0">
              ${dividaPublica.toFixed(0)}
            </span>
          </button>
          <InfoTip ajuda="auxilio" soIcone alinhar="direita" />
          </div>

          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#0B0F17] border border-slate-700/80">
            <div className="flex items-center gap-2.5 min-w-0">
              {congelamentoAtivo ? (
                <Lock className="w-4 h-4 text-sky-400 shrink-0" />
              ) : (
                <Unlock className="w-4 h-4 text-slate-400 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-100">
                  <InfoTip ajuda="congelamento">Congelamento de Preços</InfoTip>
                </div>
                <div className="text-[11px] text-slate-400">
                  {congelamentoAtivo
                    ? `Teto $${precoTeto.toFixed(2)} · Escassez ${escassezPct}%${
                        precoMercadoNegro > 0 ? ` · Mercado negro $${precoMercadoNegro.toFixed(2)}` : ''
                      }`
                    : `Trava a comida no preço de agora: $${precoMedioComida.toFixed(2)}`}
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

        {painelImpostos}

        {extras.fiscal}
        </Secao>

        <Secao id="estado" grade>
        {/* 1. Classe Política (Custo de Representação) */}
        <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Landmark className="w-4 h-4 text-rose-400 shrink-0" />
              <h3 className="text-sm font-medium text-slate-100">
                <InfoTip ajuda="classePolitica">Classe Política</InfoTip>
              </h3>
            </div>
            <span className="font-mono-tabular text-xs text-slate-300">
              {politicosVivos} eleito(s)
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <InfoTip ajuda="polTamanho" className="text-slate-300">
                Tamanho (% da população)
              </InfoTip>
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
              <InfoTip ajuda="polSalario" className="text-slate-300">
                Salário Político vs. Privado
              </InfoTip>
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

        {/* 2. Concurso Público Orgânico e Funcionalismo */}
        <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-400 shrink-0" />
              <h3 className="text-sm font-medium text-slate-100">
                <InfoTip ajuda="funcionalismo">Concurso & Funcionalismo</InfoTip>
              </h3>
            </div>
            <span className="font-mono-tabular text-xs text-slate-300">
              {servidoresVivos} servidor(es)
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <InfoTip ajuda="servMeta" className="text-slate-300">
                Meta de Servidores (% ativos)
              </InfoTip>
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
              <InfoTip ajuda="servPremio" className="text-slate-300">
                Prêmio Salarial Público
              </InfoTip>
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

        {/* 4. Serviços Públicos (Saúde, Educação, Infraestrutura) */}
        <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
          <h3 className="text-sm font-medium text-slate-100">
                <InfoTip ajuda="servicosPublicos">Investimento em Serviços Públicos</InfoTip>
              </h3>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <InfoTip ajuda="saude" className="flex items-center gap-1.5 text-slate-300">
                <HeartPulse className="w-3.5 h-3.5 text-emerald-400" />
                <span>Saúde Pública (longevidade)</span>
              </InfoTip>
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
              <InfoTip ajuda="educacao" className="flex items-center gap-1.5 text-slate-300">
                <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
                <span>Educação (habilidade &lt;16a)</span>
              </InfoTip>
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
              <InfoTip ajuda="infra" className="flex items-center gap-1.5 text-slate-300">
                <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>Infraestrutura (produtividade)</span>
              </InfoTip>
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

        {extras.estado}
        </Secao>

        <Secao id="social" grade>
        {/* 3. Programas Sociais & Previdência */}
        <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HandCoins className="w-4 h-4 text-amber-400 shrink-0" />
              <h3 className="text-sm font-medium text-slate-100">
                <InfoTip ajuda="programasSociais">Programas Sociais</InfoTip>
              </h3>
            </div>
          </div>

          <div className="text-xs text-slate-300">
            <InfoTip ajuda="modoSocial">Modo do programa</InfoTip>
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
              <InfoTip ajuda="beneficio" className="text-slate-300">
                Valor do Benefício (% Sal. Privado)
              </InfoTip>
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
        </section>

        {extras.social}
        </Secao>

        <Secao id="mercado" grade={!livroCaixa}>
          {livroCaixa ? (
            <>
              <div
                className="flex items-center gap-1 border-b border-slate-800"
                role="tablist"
                aria-label="Abas de Mercado e comércio exterior"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={abaMercado === 'paineis'}
                  onClick={() => setAbaMercado('paineis')}
                  className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
                    abaMercado === 'paineis'
                      ? 'border-cyan-400 text-cyan-300'
                      : 'border-transparent text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Painéis
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={abaMercado === 'livroCaixa'}
                  onClick={() => setAbaMercado('livroCaixa')}
                  className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
                    abaMercado === 'livroCaixa'
                      ? 'border-cyan-400 text-cyan-300'
                      : 'border-transparent text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Livro Caixa
                  {livroCaixaQtd > 0 && (
                    <span className="text-[11px] font-normal text-slate-500 tabular-nums">({livroCaixaQtd})</span>
                  )}
                </button>
              </div>
              {abaMercado === 'paineis' ? (
                <div className="columns-1 gap-4 lg:columns-2 xl:columns-3 [&>*]:mb-4 [&>*]:break-inside-avoid">
                  {extras.mercado}
                </div>
              ) : (
                livroCaixa
              )}
            </>
          ) : (
            extras.mercado
          )}
        </Secao>

        <Secao id="infra" grade>
        {extras.infra}
        </Secao>

        <Secao id="sociedade" grade>
        {extras.sociedade}
        </Secao>

        {children}
      </div>
    </aside>
  );
};
