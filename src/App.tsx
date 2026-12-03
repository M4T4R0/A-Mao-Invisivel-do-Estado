import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  alternarCongelamento,
  alterarClassePolitica,
  alterarFuncionalismoPublico,
  alterarImposto,
  alterarProgramaSocialConfig,
  alterarServicosPublicos,
  aplicarProgramaSocial,
  avancarDias,
  criarEstadoInicial,
  EstadoSimulacao,
  imprimirDinheiro,
  ModoProgramaSocial,
} from './engine/simulation';
import { SocietyCanvas } from './components/SocietyCanvas';
import { GovernmentPanel, PeriodoVelocidade } from './components/GovernmentPanel';
import { PublicFinancePanel } from './components/PublicFinancePanel';
import { EconomicCharts } from './components/EconomicCharts';
import { EventLog } from './components/EventLog';
import { baixarSimuladorHtml } from './utils/exportStandaloneHtml';

export default function App() {
  const [estado, setEstado] = useState<EstadoSimulacao>(() => criarEstadoInicial());
  const [periodo, setPeriodo] = useState<PeriodoVelocidade>(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    if (periodo === 0) return;

    const intervalMs =
      periodo === 1 ? 750 : periodo === 7 ? 780 : periodo === 30 ? 820 : 920;

    const timer = window.setInterval(() => {
      setEstado((prev) => avancarDias(prev, periodo));
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [periodo]);

  const handleStepDay = useCallback(() => {
    setEstado((prev) => avancarDias(prev, 1));
  }, []);

  const handleReset = useCallback(() => {
    setEstado(criarEstadoInicial());
    setSelectedId(null);
    setPeriodo(1);
  }, []);

  const handleChangeImposto = useCallback((val: number) => {
    setEstado((prev) => alterarImposto(prev, val));
  }, []);

  const handleImprimirDinheiro = useCallback(() => {
    setEstado((prev) => imprimirDinheiro(prev));
  }, []);

  const handleProgramaSocial = useCallback(() => {
    setEstado((prev) => aplicarProgramaSocial(prev));
  }, []);

  const handleToggleCongelamento = useCallback(() => {
    setEstado((prev) => alternarCongelamento(prev));
  }, []);

  const handleChangeClassePolitica = useCallback(
    (tamanhoPct: number, salarioRelativoPct: number) => {
      setEstado((prev) => alterarClassePolitica(prev, tamanhoPct, salarioRelativoPct));
    },
    []
  );

  const handleChangeFuncionalismo = useCallback((metaPct: number, premioPct: number) => {
    setEstado((prev) => alterarFuncionalismoPublico(prev, metaPct, premioPct));
  }, []);

  const handleChangeProgramaSocialConfig = useCallback(
    (modo: ModoProgramaSocial, valorBeneficioPct: number) => {
      setEstado((prev) => alterarProgramaSocialConfig(prev, modo, valorBeneficioPct));
    },
    []
  );

  const handleChangeServicosPublicos = useCallback(
    (campos: {
      previdenciaPct?: number;
      investimentoSaudePct?: number;
      investimentoEducacaoPct?: number;
      investimentoInfraPct?: number;
    }) => {
      setEstado((prev) => alterarServicosPublicos(prev, campos));
    },
    []
  );

  const resumo = useMemo(() => {
    const vivos = estado.cidadaos.filter((c) => c.vivo);
    const fazendeiros = vivos.filter((c) => c.profissao === 'fazendeiro').length;
    const garimpeiros = vivos.filter((c) => c.profissao === 'garimpeiro').length;
    const comerciantes = vivos.filter((c) => c.profissao === 'comerciante').length;
    const artesaos = vivos.length - fazendeiros - garimpeiros - comerciantes;
    const assalariados = vivos.filter(
      (c) =>
        c.empresaId !== null &&
        c.cargo !== 'Dono / CEO' &&
        c.cargo !== 'Autônomo' &&
        c.cargo !== 'Desempregado'
    ).length;
    const politicosVivos = vivos.filter((c) => c.cargo === 'Político').length;
    const servidoresVivos = vivos.filter((c) => c.cargo === 'Servidor Público').length;
    const aposentadosVivos = vivos.filter((c) => c.idadeDias >= 65 * 365).length;
    const beneficiariosAtivos =
      estado.modoProgramaSocial === 'desligado' || estado.valorBeneficioSocialPct <= 0
        ? 0
        : estado.modoProgramaSocial === 'rbu'
          ? vivos.length
          : vivos.filter((c) => c.tier === 'Base da Pirâmide').length;
    const dinheiroCirculacao = vivos.reduce((acc, c) => acc + c.dinheiro, 0);
    const ultimoPonto = estado.historico[estado.historico.length - 1];
    return {
      populacaoViva: vivos.length,
      fazendeiros,
      artesaos,
      comerciantes,
      garimpeiros,
      assalariados,
      politicosVivos,
      servidoresVivos,
      aposentadosVivos,
      beneficiariosAtivos,
      dinheiroCirculacao,
      escassezPct: ultimoPonto?.escassezPct ?? 0,
    };
  }, [estado]);

  const anoAtual = Math.floor(estado.dia / 365) + 1;

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0B0F17]/92 backdrop-blur-md">
        <div className="max-w-[1400px] mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#mapa-praca"
            className="text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
          >
            Economia ACE
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
            <a
              href="#mapa-praca"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Mapa da Praça
            </a>
            <a
              href="#politica-fiscal"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Estado & Políticas
            </a>
            <a
              href="#financas-publicas"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Finanças Públicas
            </a>
            <a
              href="#graficos"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Gráficos
            </a>
            <a
              href="#noticias"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Notícias
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={baixarSimuladorHtml}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar simulador.html</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-6 py-6 flex flex-col gap-6">
        {/* Macro KPI Strip */}
        <section
          aria-label="Indicadores econômicos em tempo real"
          className="grid grid-cols-2 lg:grid-cols-6 bg-[#121824] border border-slate-800/80 rounded-xl overflow-hidden divide-y lg:divide-y-0 lg:divide-x divide-slate-800/80"
        >
          <div className="px-5 py-4">
            <div className="text-xs text-slate-400">Tempo da Simulação</div>
            <div className="mt-1 text-2xl font-semibold font-mono-tabular text-slate-100">
              Dia {estado.dia}
            </div>
            <div className="mt-0.5 text-xs text-slate-400 font-mono-tabular">
              Ano {anoAtual} · Escassez: {resumo.escassezPct}%
            </div>
          </div>

          <div className="px-5 py-4">
            <div className="text-xs text-slate-400">População &amp; Fecundidade</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-semibold font-mono-tabular text-emerald-400">
                {resumo.populacaoViva}
              </span>
              <span
                className={`text-xs font-mono-tabular ${
                  estado.taxaFecundidadeTotal >= 2.1 ? 'text-emerald-400' : 'text-amber-300'
                }`}
                title="Taxa de Fecundidade Total (Filhos por Mulher) vs. reposição de 2.1"
              >
                {estado.taxaFecundidadeTotal.toFixed(2)} f/m · Rep. 2.1
              </span>
            </div>
            <div className="mt-0.5 text-xs text-slate-400 font-mono-tabular">
              {resumo.fazendeiros} Faz · {resumo.artesaos} Art · {resumo.comerciantes} Com ·{' '}
              {resumo.garimpeiros} Gar
            </div>
          </div>

          <div className="px-5 py-4">
            <div className="text-xs text-slate-400">Mercado de Trabalho</div>
            <div className="mt-1 text-2xl font-semibold font-mono-tabular text-violet-300">
              {estado.salarioMedioMensal > 0 ? `$${estado.salarioMedioMensal}/mês` : '—'}
            </div>
            <div className="mt-0.5 text-xs text-slate-400 font-mono-tabular">
              Desemp.: {estado.taxaDesempregoPct.toFixed(1)}% · {resumo.assalariados} priv ·{' '}
              {resumo.politicosVivos + resumo.servidoresVivos} públ
            </div>
          </div>

          <div className="px-5 py-4">
            <div className="text-xs text-slate-400">Comida na Prateleira (Elo 3)</div>
            <div className="mt-1 text-2xl font-semibold font-mono-tabular text-sky-400">
              ${estado.precoMedioComida.toFixed(2)}
            </div>
            <div className="mt-0.5 text-xs text-slate-400 font-mono-tabular">
              {estado.volumeComidaNegociada} vend./dia · {estado.estoqueTotalLojas} em estoque
            </div>
          </div>

          <div className="px-5 py-4">
            <div className="text-xs text-slate-400">Mobilidade & Empresas</div>
            <div className="mt-1 text-2xl font-semibold font-mono-tabular text-sky-400">
              {estado.empresas.filter((e) => e.ativa).length}{' '}
              <span className="text-sm text-slate-400">ativas</span>
            </div>
            <div className="mt-0.5 text-xs text-slate-400 font-mono-tabular">
              ↑{estado.totalSubiramTier} · ↓{estado.totalCairamTier} · {estado.falencias} falências
            </div>
          </div>

          <div className="px-5 py-4">
            <div className="text-xs text-slate-400">Dinheiro em Circulação</div>
            <div className="mt-1 text-2xl font-semibold font-mono-tabular text-amber-400">
              ${resumo.dinheiroCirculacao.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
            </div>
            <div className="mt-0.5 text-xs text-slate-400 font-mono-tabular">
              Dívida: ${estado.dividaPublica.toFixed(0)} · Crédito: $
              {estado.creditoBancarioTotal.toFixed(0)}
            </div>
          </div>
        </section>

        {/* Two-Zone Interactive Sandbox: 2D Canvas Stage + State/Government Controls */}
        <section id="mapa-praca" className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8">
            <SocietyCanvas
              mapaSeed={estado.mapaSeed}
              cidadaos={estado.cidadaos}
              empresas={estado.empresas}
              rotasComerciais={estado.rotasComerciais}
              aliquotaImposto={estado.aliquotaImposto}
              dia={estado.dia}
              congelamentoAtivo={estado.congelamentoAtivo}
              precoTeto={estado.precoTeto}
              investimentoInfraPct={estado.investimentoInfraPct}
              investimentoSaudePct={estado.investimentoSaudePct}
              investimentoEducacaoPct={estado.investimentoEducacaoPct}
              tamanhoClassePoliticaPct={estado.tamanhoClassePoliticaPct}
              metaFuncionalismoPct={estado.metaFuncionalismoPct}
              selectedId={selectedId}
              onSelectCidadao={setSelectedId}
            />
          </div>

          <div className="xl:col-span-4">
            <GovernmentPanel
              periodo={periodo}
              onChangePeriodo={setPeriodo}
              onStepPeriod={handleStepDay}
              onReset={handleReset}
              aliquotaImposto={estado.aliquotaImposto}
              onChangeImposto={handleChangeImposto}
              caixaGoverno={estado.caixaGoverno}
              arrecadacaoUltimoMes={estado.arrecadacaoUltimoMes}
              totalGastoObrasPublicas={estado.totalGastoObrasPublicas}
              dividaPublica={estado.dividaPublica}
              dinheiroCirculacao={resumo.dinheiroCirculacao}
              congelamentoAtivo={estado.congelamentoAtivo}
              precoTeto={estado.precoTeto}
              onToggleCongelamento={handleToggleCongelamento}
              onImprimirDinheiro={handleImprimirDinheiro}
              onProgramaSocial={handleProgramaSocial}
              populacaoViva={resumo.populacaoViva}
              escassezPct={resumo.escassezPct}
              salarioMedioPrivado={estado.salarioMedioPrivado}
              tamanhoClassePoliticaPct={estado.tamanhoClassePoliticaPct}
              salarioPoliticoRelativoPct={estado.salarioPoliticoRelativoPct}
              onChangeClassePolitica={handleChangeClassePolitica}
              metaFuncionalismoPct={estado.metaFuncionalismoPct}
              premioSalarialPublicoPct={estado.premioSalarialPublicoPct}
              onChangeFuncionalismo={handleChangeFuncionalismo}
              modoProgramaSocial={estado.modoProgramaSocial}
              valorBeneficioSocialPct={estado.valorBeneficioSocialPct}
              onChangeProgramaSocialConfig={handleChangeProgramaSocialConfig}
              previdenciaPct={estado.previdenciaPct}
              investimentoSaudePct={estado.investimentoSaudePct}
              investimentoEducacaoPct={estado.investimentoEducacaoPct}
              investimentoInfraPct={estado.investimentoInfraPct}
              onChangeServicosPublicos={handleChangeServicosPublicos}
              politicosVivos={resumo.politicosVivos}
              servidoresVivos={resumo.servidoresVivos}
            />
          </div>
        </section>

        {/* Phase 2: Painel de Finanças Públicas */}
        <PublicFinancePanel
          orcamento={estado.ultimoOrcamento}
          dividaPublica={estado.dividaPublica}
          caixaGoverno={estado.caixaGoverno}
          arrecadacaoUltimoMes={estado.arrecadacaoUltimoMes}
          dinheiroCirculacao={resumo.dinheiroCirculacao}
          aliquotaImposto={estado.aliquotaImposto}
          politicosVivos={resumo.politicosVivos}
          servidoresVivos={resumo.servidoresVivos}
          beneficiariosAtivos={resumo.beneficiariosAtivos}
          aposentadosVivos={resumo.aposentadosVivos}
          modoProgramaSocial={estado.modoProgramaSocial}
        />

        {/* Real-time Chart.js Visualizations */}
        <EconomicCharts
          historico={estado.historico}
          congelamentoAtivo={estado.congelamentoAtivo}
          precoTeto={estado.precoTeto}
        />

        {/* Emergent Economic Events Log */}
        <EventLog logs={estado.logs} />
      </main>
    </div>
  );
}
