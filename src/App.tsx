import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, ChevronDown, Eye, EyeOff, FolderOpen, Globe2, Maximize, Minimize, Mountain, UserPlus, X } from 'lucide-react';
import {
  adicionarCidadao,
  alternarCongelamento,
  alterarClassePolitica,
  alterarFuncionalismoPublico,
  alterarImposto,
  alterarProgramaSocialConfig,
  alterarServicosPublicos,
  alterarAlavancagem,
  alterarPrevidencia,
  alterarPoliticaMonetaria,
  alterarPoliticaLazer,
  alterarTarifaImportacao,
  alterarFreteFisico,
  alterarTetoEnergia,
  alterarImpostoCombustivel,
  criarLinhaOnibusPublica,
  alterarTarifaOnibusPublico,
  construirUsinaPublica,
  alterarPoliticaFiscal,
  darCalote,
  dividaPctPib,
  estatizarEmpresas,
  PoliticaFiscal,
  PoliticaLazer,
  PeriodoDia,
  inflacaoDoCopom,
  ModoCopom,
  RitmoMonetario,
  ModoPrevidencia,
  aplicarProgramaSocial,
  avancarDias,
  criarEstadoInicial,
  realocarSobreTerreno,
  ModoJogo,
  EstadoSimulacao,
  imprimirDinheiro,
  ModoProgramaSocial,
  NOMES_PROFISSAO,
  NOMES_TRIBUTO,
  TipoTributo,
  totalImpostometro,
  Profissao,
  sortearMapaSeed,
  calcularPibMes,
  seguradoraAtivaDe,
  alterarCrimeSeguranca,
  estadoTemPrefeitura,
} from './engine/simulation';
import { CitizenPanel, SocietyCanvas } from './components/SocietyCanvas';
import { EmpresaPanel } from './components/EmpresaPanel';
import { CasaPanel } from './components/CasaPanel';
import { IndicadoresAvancados } from './components/IndicadoresAvancados';
import { GovernmentPanel } from './components/GovernmentPanel';
import { BankPanel } from './components/BankPanel';
import { SeguradoraPanel } from './components/SeguradoraPanel';
import { PrevidenciaPanel } from './components/PrevidenciaPanel';
import { LazerPanel } from './components/LazerPanel';
import { ComercioExteriorPanel } from './components/ComercioExteriorPanel';
import { LivroCaixaTabela } from './components/LivroCaixaTabela';
import { FretePanel } from './components/FretePanel';
import { EnergiaPanel } from './components/EnergiaPanel';
import { CarrosPanel } from './components/CarrosPanel';
import { CasaisPanel } from './components/CasaisPanel';
import { SaudePanel } from './components/SaudePanel';
import { CrimePanel } from './components/CrimePanel';
import type { RigorPenal } from './engine/crime';
import { DinamicaSocialPanel } from './components/DinamicaSocialPanel';
import { detalharSatisfacao, montarContexto, RespostaRevolta } from './engine/dinamicaSocial';
import { ImpostosAvancadosPanel } from './components/ImpostosAvancadosPanel';
import { DividaPanel } from './components/DividaPanel';
import { FichaMini } from './components/FichaMini';
import { BancoCentralPanel } from './components/BancoCentralPanel';
import { PublicFinancePanel } from './components/PublicFinancePanel';
import { Secao, SecoesProvider, TrilhoSecoes } from './components/Secoes';
import { EconomicCharts } from './components/EconomicCharts';
import { EventLog } from './components/EventLog';
import { DIA_TEMPO_REAL_MS, INTERVALO_PULSO_MS, ModoTempo, PeriodoVelocidade, TimeControls } from './components/TimeControls';
import { NovoMundoDialog } from './components/NovoMundoDialog';
import { EditorMapa } from './components/EditorMapa';
import { BibliotecaMapas } from './components/BibliotecaMapas';
import type { MapaSerial } from './engine/terreno';
import { PARAMS_PADRAO, ParamsMapa, RelatorioMapa, gerarMapaParametrico } from './engine/geradorMapa';
import { MundosDialog } from './components/MundosDialog';
import { InfoTip } from './components/InfoTip';
import { EmpresasTabela } from './components/EmpresasTabela';
import { ConstrucoesTabela } from './components/ConstrucoesTabela';
import { MobsTabela } from './components/MobsTabela';
import { moedaCurta, pctCurto } from './utils/formato';
import { R } from './regras';

type Fase = 'preparando' | 'rodando';

const PROFISSOES_PALETA: { valor: Profissao; cor: string }[] = [
  { valor: 'fazendeiro', cor: 'bg-yellow-400' },
  { valor: 'artesao', cor: 'bg-orange-500' },
  { valor: 'comerciante', cor: 'bg-sky-400' },
  { valor: 'garimpeiro', cor: 'bg-slate-300' },
  { valor: 'pescador', cor: 'bg-cyan-400' },
];

export default function App() {
  const [fase, setFase] = useState<Fase>('preparando');
  const [popInicial, setPopInicial] = useState(R.populacao.inicialPadrao);
  const [modoJogo, setModoJogo] = useState<ModoJogo>('estabelecido');
  const [paramsMapa, setParamsMapa] = useState<Omit<ParamsMapa, 'seed'>>(PARAMS_PADRAO);
  const [relatorioMapa, setRelatorioMapa] = useState<RelatorioMapa | null>(null);
  const [estado, setEstado] = useState<EstadoSimulacao>(() => {
    const seed = sortearMapaSeed();
    return criarEstadoInicial({
      populacao: R.populacao.inicialPadrao,
      mapaSeed: seed,
      mapa: gerarMapaParametrico({ ...PARAMS_PADRAO, seed }).mapa,
    });
  });
  const [periodo, setPeriodo] = useState<PeriodoVelocidade>(0);
  const [velocidade, setVelocidade] = useState(1);
  const [modoTempo, setModoTempo] = useState<ModoTempo>('economico');
  const [horaTxt, setHoraTxt] = useState('06:00');
  const fracDiaRef = useRef(0.25);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [empresaSelId, setEmpresaSelId] = useState<number | null>(null);
  const [focoMapa, setFocoMapa] = useState<{ x: number; y: number; n: number } | null>(null);
  const [casaSelId, setCasaSelId] = useState<number | null>(null);
  const [faseDia, setFaseDia] = useState<PeriodoDia>('tarde');
  const [modoAdicionar, setModoAdicionar] = useState<Profissao | null>(null);
  const [mundosAberto, setMundosAberto] = useState(false);
  const [editandoMapa, setEditandoMapa] = useState(false);
  const [bibliotecaAberta, setBibliotecaAberta] = useState(false);
  // O deslocamento sempre conta (não há mais botão para desligar): todo dia avança com ele ligado
  const comFlag = (e: EstadoSimulacao): EstadoSimulacao =>
    e.custoDeslocamento === true ? e : { ...e, custoDeslocamento: true };

  const pulsoMs = periodo === 0 ? 1000 : Math.round(INTERVALO_PULSO_MS[periodo] / velocidade);

  // Relógio da simulação: um pulso a cada `pulsoMs`, avançando `periodo` dias
  useEffect(() => {
    if (fase !== 'rodando' || periodo === 0 || modoTempo === 'real') return;
    const timer = window.setInterval(() => {
      setEstado((prev) => avancarDias(comFlag(prev), periodo));
    }, pulsoMs);
    return () => window.clearInterval(timer);
  }, [fase, periodo, pulsoMs, modoTempo]);

  // Modo tempo real: um dia de jogo dura DIA_TEMPO_REAL_MS no 1x. A economia roda uma vez por dia, na meia-noite.
  useEffect(() => {
    if (fase !== 'rodando' || periodo === 0 || modoTempo !== 'real') return;
    const passoMs = 100;
    const timer = window.setInterval(() => {
      let f = fracDiaRef.current + passoMs / (DIA_TEMPO_REAL_MS / velocidade);
      if (f >= 1) {
        f -= 1;
        setEstado((prev) => avancarDias(comFlag(prev), 1));
      }
      fracDiaRef.current = f;
      const meiaHora = Math.floor(f * 48);
      const txt = `${String(Math.floor(meiaHora / 2)).padStart(2, '0')}:${meiaHora % 2 ? '30' : '00'}`;
      setHoraTxt((antes) => (antes === txt ? antes : txt));
    }, passoMs);
    return () => window.clearInterval(timer);
  }, [fase, periodo, modoTempo, velocidade]);

  // Esc sai do modo "adicionar mob"
  useEffect(() => {
    if (!modoAdicionar) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModoAdicionar(null);
    };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [modoAdicionar]);

  // ---------- Novo mundo / preparação ----------
  const handleChangePopInicial = useCallback(
    (n: number) => {
      setPopInicial(n);
      setEstado((prev) => criarEstadoInicial({ populacao: n, mapaSeed: prev.mapaSeed, mapa: prev.mapa, modo: modoJogo }));
    },
    [modoJogo]
  );

  const handleMudarModo = useCallback(
    (m: ModoJogo) => {
      setModoJogo(m);
      setSelectedId(null);
      setEmpresaSelId(null);
      setCasaSelId(null);
      setEstado((prev) => criarEstadoInicial({ populacao: popInicial, mapaSeed: prev.mapaSeed, mapa: prev.mapa, modo: m }));
    },
    [popInicial]
  );

  const handleSortearMapa = useCallback(() => {
    const seed = sortearMapaSeed();
    const { mapa, relatorio } = gerarMapaParametrico({ ...paramsMapa, seed });
    setRelatorioMapa(relatorio);
    setEstado(criarEstadoInicial({ populacao: popInicial, mapaSeed: seed, mapa, modo: modoJogo }));
    setSelectedId(null);
    setEmpresaSelId(null);
  }, [popInicial, modoJogo, paramsMapa]);

  // Mudou preset, tamanho ou algum controle do mapa: gera de novo com a mesma semente (espera o usuário parar de mexer)
  const geradorRef = useRef({ seed: 0, pop: 0, modo: 'estabelecido' as ModoJogo });
  geradorRef.current = { seed: estado.mapaSeed, pop: popInicial, modo: modoJogo };
  const primeiraGeracaoRef = useRef(true);
  useEffect(() => {
    if (primeiraGeracaoRef.current) {
      primeiraGeracaoRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      const { seed, pop, modo } = geradorRef.current;
      const { mapa, relatorio } = gerarMapaParametrico({ ...paramsMapa, seed });
      setRelatorioMapa(relatorio);
      setSelectedId(null);
      setEmpresaSelId(null);
      setEstado(criarEstadoInicial({ populacao: pop, mapaSeed: seed, mapa, modo }));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [paramsMapa]);

  // Editar o mapa: tudo pausado; ao confirmar, o que ficou em lugar inválido vai para a terra firme mais próxima
  const handleEditarMapa = useCallback(() => {
    setPeriodo(0);
    setModoAdicionar(null);
    setSelectedId(null);
    setEmpresaSelId(null);
    setCasaSelId(null);
    setEditandoMapa(true);
  }, []);

  const handleConfirmarMapa = useCallback((mapa: MapaSerial) => {
    setEstado((prev) => {
      const novo = structuredClone(prev);
      novo.mapa = mapa;
      realocarSobreTerreno(novo);
      return novo;
    });
    setRelatorioMapa(null);
    setEditandoMapa(false);
  }, []);

  const handleComecar = useCallback(() => {
    setFase('rodando');
    setPeriodo(1);
  }, []);

  const handleNovoMundo = useCallback(() => {
    if (
      fase === 'rodando' &&
      !window.confirm('Começar um mundo novo? O mundo atual será descartado se você não tiver salvado.')
    ) {
      return;
    }
    setPeriodo(0);
    setFase('preparando');
    setSelectedId(null);
    setEmpresaSelId(null);
    setModoAdicionar(null);
    const seed = sortearMapaSeed();
    const { mapa, relatorio } = gerarMapaParametrico({ ...paramsMapa, seed });
    setRelatorioMapa(relatorio);
    setEstado(criarEstadoInicial({ populacao: popInicial, mapaSeed: seed, mapa, modo: modoJogo }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [fase, popInicial, modoJogo, paramsMapa]);

  const handleCarregarMundo = useCallback((carregado: EstadoSimulacao) => {
    setEstado(carregado);
    setModoJogo(carregado.modoJogo ?? 'estabelecido');
    setFase('rodando');
    setPeriodo(0);
    setSelectedId(null);
    setEmpresaSelId(null);
    setModoAdicionar(null);
    setMundosAberto(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // ---------- Ações sobre o mundo ----------
  const handleStepDay = useCallback(() => {
    setEstado((prev) => avancarDias(comFlag(prev), 1));
  }, []);

  const handleAdicionarMob = useCallback(
    (x: number, y: number) => {
      if (!modoAdicionar) return;
      const prof = modoAdicionar;
      setEstado((prev) => adicionarCidadao(prev, prof, x, y));
    },
    [modoAdicionar]
  );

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

  const handleChangeAlavancagem = useCallback((alav: number) => {
    setEstado((prev) => alterarAlavancagem(prev, alav));
  }, []);

  const handleChangePrevidencia = useCallback(
    (campos: {
      modoPrevidencia?: ModoPrevidencia;
      contribuicaoEstatalPct?: number;
      contribuicaoPrivadaPct?: number;
      previdenciaPct?: number;
    }) => {
      setEstado((prev) => alterarPrevidencia(prev, campos));
    },
    []
  );

  const handleChangePoliticaMonetaria = useCallback(
    (campos: {
      modoCopom?: ModoCopom;
      selicAnualPct?: number;
      metaInflacaoPct?: number;
      ritmoMonetario?: RitmoMonetario;
      resgateBancario?: boolean;
    }) => {
      setEstado((prev) => alterarPoliticaMonetaria(prev, campos));
    },
    []
  );

  const handleChangeFiscal = useCallback((campos: Partial<PoliticaFiscal>) => {
    setEstado((prev) => alterarPoliticaFiscal(prev, campos));
  }, []);

  const handleCalote = useCallback((pct: number) => {
    setEstado((prev) => darCalote(prev, pct));
  }, []);

  const handleEstatizar = useCallback((ids: number[], indenizacaoPct: number) => {
    setEstado((prev) => estatizarEmpresas(prev, ids, indenizacaoPct));
  }, []);

  const handleChangeTarifa = useCallback((pct: number) => {
    setEstado((prev) => alterarTarifaImportacao(prev, pct));
  }, []);

  const handleConstruirUsina = useCallback(() => {
    setEstado((prev) => construirUsinaPublica(prev));
  }, []);

  const handleTetoEnergia = useCallback((teto: number) => {
    setEstado((prev) => alterarTetoEnergia(prev, teto));
  }, []);

  const handleCriarLinhaPublica = useCallback(() => {
    setEstado((prev) => criarLinhaOnibusPublica(prev));
  }, []);

  const handleTarifaPublica = useCallback((pct: number) => {
    setEstado((prev) => alterarTarifaOnibusPublico(prev, pct));
  }, []);

  const handleImpostoCombustivel = useCallback((pct: number) => {
    setEstado((prev) => alterarImpostoCombustivel(prev, pct));
  }, []);

  const handleToggleFrete = useCallback((ligado: boolean) => {
    setEstado((prev) => alterarFreteFisico(prev, ligado));
  }, []);

  const handleChangePoliticaLazer = useCallback(
    (campos: { politicaLazer?: PoliticaLazer; impostoLazerPct?: number }) => {
      setEstado((prev) => alterarPoliticaLazer(prev, campos));
    },
    []
  );

  const handleChangeDinamicaSocial = useCallback(
    (campos: { dinamicaSocial?: boolean; repressaoPct?: number; respostaRevolta?: RespostaRevolta }) => {
      setEstado((prev) => ({ ...prev, ...campos }));
    },
    []
  );

  const handleChangeCrime = useCallback(
    (campos: { crimeSeguranca?: boolean; policiaPct?: number; rigorPenal?: RigorPenal }) => {
      setEstado((prev) => alterarCrimeSeguranca(prev, campos));
    },
    []
  );

  const handleChangeSaude = useCallback((campos: { saudeIndividual?: boolean }) => {
    setEstado((prev) => ({ ...prev, ...campos }));
  }, []);

  const handleChangeCasais = useCallback((campos: { casamentos?: boolean }) => {
    setEstado((prev) => ({ ...prev, ...campos }));
  }, []);

  const detalheSatisfacao = useCallback(
    (c: import('./engine/simulation').Cidadao) => {
      if (!estado.dinamicaSocial) return null;
      const adultos = estado.cidadaos.filter((x) => x.vivo && x.idadeDias >= 16 * 365);
      return detalharSatisfacao(estado, c, montarContexto(estado, adultos, calcularPibMes(estado)));
    },
    [estado]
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
    // Dinheiro total das pessoas: em mãos + guardado no banco
    const dinheiroCirculacao = vivos.reduce((acc, c) => acc + c.dinheiro + (c.poupanca || 0), 0);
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
  const preparando = fase === 'preparando';

  // Só o mapa: esconde toda a interface sobre ele. Tela cheia do navegador liga esse modo sozinha.
  const secaoMapaRef = useRef<HTMLElement | null>(null);
  const [soMapa, setSoMapa] = useState(false);
  const [mostrarIndicadores, setMostrarIndicadores] = useState(false);
  const [telaCheia, setTelaCheia] = useState(false);
  useEffect(() => {
    const aoMudar = () => {
      const cheia = !!document.fullscreenElement;
      setTelaCheia(cheia);
      setSoMapa(cheia);
    };
    document.addEventListener('fullscreenchange', aoMudar);
    return () => document.removeEventListener('fullscreenchange', aoMudar);
  }, []);
  useEffect(() => {
    if (!soMapa) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSoMapa(false);
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [soMapa]);
  const alternarTelaCheia = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void secaoMapaRef.current?.requestFullscreen?.().catch(() => setSoMapa((v) => !v));
    }
  };

  const painelIndicadores = (classe: string) => (
            <section
              aria-label="Indicadores econômicos em tempo real"
              className={`${classe} grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-8 overflow-hidden rounded-xl border border-slate-800/80 bg-[#0B0F17]/90 backdrop-blur divide-x divide-slate-800/80`}
            >
              <div className="px-3 py-2">
                <div className="text-[11px] text-slate-400">Tempo</div>
                <div className="text-base font-semibold font-mono-tabular">Dia {estado.dia}</div>
                <div className="text-[11px] text-slate-400 font-mono-tabular">
                  Ano {anoAtual} · Escassez {resumo.escassezPct}%
                </div>
              </div>
              <div className="px-3 py-2">
                <div className="text-[11px] text-slate-400">População</div>
                <div className="text-base font-semibold font-mono-tabular text-emerald-400">
                  {resumo.populacaoViva}{' '}
                  <span
                    className={`text-[11px] ${
                      estado.taxaFecundidadeTotal >= 2.1 ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                    title="Taxa de Fecundidade Total (filhos por mulher) vs. reposição de 2.1"
                  >
                    {estado.taxaFecundidadeTotal.toFixed(2)} f/m
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 font-mono-tabular truncate">
                  {resumo.fazendeiros} Faz · {resumo.artesaos} Art · {resumo.comerciantes} Com · {resumo.garimpeiros} Gar
                </div>
              </div>
              <div className="px-3 py-2">
                <div className="text-[11px] text-slate-400">Comida na prateleira</div>
                <div className="text-base font-semibold font-mono-tabular text-sky-400">
                  {moedaCurta(estado.precoMedioComida, 2)}
                </div>
                <div className="text-[11px] text-slate-400 font-mono-tabular truncate">
                  {inflacaoDoCopom(estado).medida
                    ? `Infl. ${pctCurto(inflacaoDoCopom(estado).valor)}`
                    : `${estado.estoqueTotalLojas} em estoque`}{' '}
                  · Selic {(estado.selicAnualPct ?? 0).toFixed(2).replace('.', ',')}%
                </div>
              </div>
              <div className="hidden lg:block px-3 py-2">
                <div className="text-[11px] text-slate-400">Trabalho</div>
                <div className="text-base font-semibold font-mono-tabular text-violet-300">
                  {estado.salarioMedioMensal > 0 ? `${moedaCurta(estado.salarioMedioMensal)}/mês` : '—'}
                </div>
                <div className="text-[11px] text-slate-400 font-mono-tabular">
                  Desemp. {estado.taxaDesempregoPct.toFixed(1)}%
                </div>
              </div>
              <div className="hidden lg:block px-3 py-2">
                <div className="text-[11px] text-slate-400">Empresas</div>
                <div className="text-base font-semibold font-mono-tabular text-sky-400">
                  {estado.empresas.filter((e) => e.ativa).length} ativas
                </div>
                <div className="text-[11px] text-slate-400 font-mono-tabular">
                  ↑{estado.totalSubiramTier} · ↓{estado.totalCairamTier} · {estado.falencias} falências
                </div>
              </div>
              <div className="hidden lg:block px-3 py-2">
                <div className="text-[11px] text-slate-400">Dinheiro total</div>
                <div className="text-base font-semibold font-mono-tabular text-amber-400">
                  {moedaCurta(resumo.dinheiroCirculacao)}
                </div>
                <div className="text-[11px] text-slate-400 font-mono-tabular">
                  No banco {moedaCurta(estado.depositosBanco || 0)} · Dívida {moedaCurta(estado.dividaPublica)}
                </div>
              </div>
              <div className="px-3 py-2" title="Dinheiro disponível no cofre do governo agora (fora a conta da previdência no banco). Embaixo: dívida pública em % do PIB anual.">
                <div className="text-[11px] text-slate-400">Caixa do governo</div>
                <div
                  className={`text-base font-semibold font-mono-tabular ${estado.caixaGoverno < 0 ? 'text-rose-400' : 'text-emerald-300'}`}
                >
                  {moedaCurta(estado.caixaGoverno)}
                </div>
                <div className="text-[11px] text-slate-400 font-mono-tabular truncate">
                  Dívida ${dividaPctPib(estado) === null ? '—' : `${dividaPctPib(estado)!.toFixed(0)}% do PIB`}
                </div>
              </div>
              <div
                className="px-3 py-2"
                title={
                  estado.impostometro
                    ? (Object.keys(NOMES_TRIBUTO) as TipoTributo[])
                        .filter((k) => estado.impostometro!.porTipo[k] > 0)
                        .sort((a, b) => estado.impostometro!.porTipo[b] - estado.impostometro!.porTipo[a])
                        .map((k) => `${NOMES_TRIBUTO[k]}: $${Math.round(estado.impostometro!.porTipo[k]).toLocaleString('pt-BR')}`)
                        .join('\n')
                    : 'Nenhum imposto arrecadado ainda'
                }
              >
                <div className="text-[11px] text-slate-400">Impostômetro · ano {anoAtual}</div>
                <div className="text-base font-semibold font-mono-tabular text-rose-300">
                  {moedaCurta(totalImpostometro(estado.impostometro))}
                </div>
                <div className="text-[11px] text-slate-400 font-mono-tabular truncate">
                  {estado.impostometro?.anoAnterior != null
                    ? `Ano passado ${moedaCurta(estado.impostometro.anoAnterior)}`
                    : `Total ${moedaCurta(estado.impostometro?.totalGeral ?? 0)}`}
                </div>
              </div>
            </section>
  );

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100">
      {/* ================= Tela 1: só o mapa ================= */}
      <section ref={secaoMapaRef} id="mapa-praca" className="relative h-[100svh] w-full overflow-hidden bg-[#163D5C]">
        <SocietyCanvas
          mapaSeed={estado.mapaSeed}
          mapa={estado.mapa}
          cidadaos={estado.cidadaos}
          empresas={estado.empresas}
          rotasComerciais={estado.rotasComerciais}
          aliquotaImposto={estado.aliquotaImposto}
          dia={estado.dia}
          congelamentoAtivo={estado.congelamentoAtivo}
          precoTeto={estado.precoTeto}
          investimentoInfraPct={estado.investimentoInfraPct}
          viagensCaminhao={estado.frete?.viagensHoje}
          linhasOnibus={estado.frete?.linhasHoje}
          investimentoSaudePct={estado.investimentoSaudePct}
          investimentoEducacaoPct={estado.investimentoEducacaoPct}
          tamanhoClassePoliticaPct={estado.tamanhoClassePoliticaPct}
          metaFuncionalismoPct={estado.metaFuncionalismoPct}
          policiaPct={estado.policiaPct ?? 0}
          temPrefeitura={estadoTemPrefeitura(estado)}
          selectedId={selectedId}
          onSelectCidadao={setSelectedId}
          modoAdicionar={preparando ? null : modoAdicionar}
          onAdicionarMob={handleAdicionarMob}
          pulsoMs={pulsoMs}
          velocidade={velocidade}
          ocultarControles={soMapa}
          selectedEmpresaId={empresaSelId}
          focoPedido={focoMapa}
          banco={{ cofre: estado.reservaBanco, insolvente: !!estado.bancoInsolvente }}
          seguradora={{
            caixa: seguradoraAtivaDe(estado)?.caixa ?? 0,
            falida: !seguradoraAtivaDe(estado) && !!estado.seguradora?.falida,
            fatorRisco: estado.seguradora?.fatorRisco ?? 1,
          }}
          onSelectEmpresa={(id) => {
            setEmpresaSelId(id);
            if (id !== null) setCasaSelId(null);
          }}
          casas={estado.casas}
          ruinas={estado.ruinas}
          onFaseDia={setFaseDia}
          tempoReal={{ ativo: modoTempo === 'real', fracRef: fracDiaRef }}
          estradas={estado.estradas}
          selectedCasaId={casaSelId}
          onSelectCasa={(id) => {
            setCasaSelId(id);
            if (id !== null) setEmpresaSelId(null);
          }}
        />

        {/* Ficha resumida do cidadão selecionado (à esquerda, para não cobrir as fichas de casa/empresa à direita) */}
        {!preparando && !soMapa && selectedId !== null && (
          <div className="pointer-events-none absolute bottom-16 left-3 z-10 flex items-end">
            <FichaMini
              cidadao={estado.cidadaos.find((c) => c.id === selectedId && c.vivo) ?? null}
              casas={estado.casas ?? []}
              empresas={estado.empresas}
              faseDia={faseDia}
              onFechar={() => setSelectedId(null)}
              onAbrirCasa={(id) => {
                setCasaSelId(id);
                setEmpresaSelId(null);
              }}
              onAbrirEmpresa={(id) => {
                setEmpresaSelId(id);
                setCasaSelId(null);
              }}
              onFichaCompleta={() => document.getElementById('ficha-cidadao')?.scrollIntoView({ behavior: 'smooth' })}
            />
          </div>
        )}

        {/* Ficha da casa clicada no mapa */}
        {!preparando && !soMapa && casaSelId !== null && (
          <div className="pointer-events-none absolute bottom-16 right-16 top-24 z-10 flex items-start justify-end">
            <CasaPanel
              casa={(estado.casas ?? []).find((h) => h.id === casaSelId) ?? null}
              cidadaos={estado.cidadaos}
              empresas={estado.empresas}
              onFechar={() => setCasaSelId(null)}
              onSelectCidadao={setSelectedId}
            />
          </div>
        )}

        {/* Ficha da empresa clicada no mapa */}
        {!preparando && !soMapa && empresaSelId !== null && (
          <div className="pointer-events-none absolute bottom-16 right-16 top-24 z-10 flex items-start justify-end">
            <EmpresaPanel
              empresa={estado.empresas.find((e) => e.id === empresaSelId) ?? null}
              cidadaos={estado.cidadaos}
              estado={estado}
              onFechar={() => setEmpresaSelId(null)}
              onSelectCidadao={setSelectedId}
            />
          </div>
        )}

        {soMapa && !preparando && (
          <button
            type="button"
            onClick={() => setSoMapa(false)}
            title="Mostrar a interface (Esc)"
            className="absolute right-3 top-3 z-10 rounded-lg border border-slate-800/60 bg-[#0B0F17]/50 p-2 text-slate-300 opacity-40 backdrop-blur transition-opacity hover:opacity-100"
          >
            <Eye className="h-4 w-4" />
          </button>
        )}

        {/* Barra superior translúcida: marca, mundos e indicadores */}
        <div className={`pointer-events-none absolute inset-x-0 top-0 z-10 flex-col gap-2 p-3 ${soMapa ? 'hidden' : 'flex'}`}>
          <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#0B0F17]/85 px-4 py-2 backdrop-blur">
            <span className="min-w-0 truncate text-[13px] sm:text-base font-bold tracking-tight">A Mão Invisível do Estado Simulator</span>
            <div className="flex items-center gap-1.5">
              {!preparando && (
                <>
                  <button
                    type="button"
                    onClick={() => setMostrarIndicadores((v) => !v)}
                    title="Mostrar ou esconder os indicadores sobre o mapa"
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-slate-800/80 ${
                      mostrarIndicadores ? 'bg-slate-800/80 text-sky-300' : 'text-slate-200'
                    }`}
                  >
                    <BarChart3 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Indicadores</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSoMapa(true)}
                    title="Esconder a interface e ver só o mapa (Esc volta)"
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800/80"
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Só o mapa</span>
                  </button>
                  <button
                    type="button"
                    onClick={alternarTelaCheia}
                    title={telaCheia ? 'Sair da tela cheia' : 'Tela cheia (só o mapa)'}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800/80"
                  >
                    {telaCheia ? <Minimize className="h-3.5 w-3.5" /> : <Maximize className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">Tela cheia</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setMundosAberto(true)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800/80"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Salvar / Abrir</span>
              </button>
              <button
                type="button"
                onClick={handleEditarMapa}
                title="Editar o mapa: pausa tudo e abre o editor de terreno"
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800/80"
              >
                <Mountain className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Editar mapa</span>
              </button>
              <button
                type="button"
                onClick={handleNovoMundo}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800/80"
              >
                <Globe2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Novo mundo</span>
              </button>
            </div>
          </div>

          {!preparando && mostrarIndicadores && (
            <div className="pointer-events-auto flex flex-col gap-2">
              {painelIndicadores('')}
              <IndicadoresAvancados estado={estado} />
            </div>
          )}
        </div>

        {/* Paleta estilo WorldBox: escolher profissão e clicar no mapa */}
        {!preparando && !soMapa && (
          <div className="absolute left-3 top-1/2 z-10 -translate-y-1/2 flex flex-col gap-1 rounded-xl border border-slate-800/80 bg-[#0B0F17]/85 p-1.5 backdrop-blur">
            <div className="flex items-center justify-center gap-0.5 px-1 pb-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">
              <UserPlus className="h-3 w-3" />
              <InfoTip ajuda="adicionarMob" soIcone />
            </div>
            {PROFISSOES_PALETA.map((p) => {
              const ativo = modoAdicionar === p.valor;
              return (
                <button
                  key={p.valor}
                  type="button"
                  onClick={() => setModoAdicionar(ativo ? null : p.valor)}
                  title={`Adicionar ${NOMES_PROFISSAO[p.valor]}`}
                  className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
                    ativo
                      ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/60'
                      : 'text-slate-300 hover:bg-slate-800/80'
                  }`}
                >
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-sm ${p.cor}`} />
                  <span className="hidden sm:inline">{NOMES_PROFISSAO[p.valor]}</span>
                </button>
              );
            })}
            {modoAdicionar && (
              <button
                type="button"
                onClick={() => setModoAdicionar(null)}
                className="mt-0.5 flex items-center justify-center gap-1 rounded-lg px-2 py-1 text-[11px] text-slate-400 hover:bg-slate-800/80 hover:text-slate-100"
              >
                <X className="h-3 w-3" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            )}
          </div>
        )}

        {/* Controle do tempo, flutuando sobre o mapa */}
        {!preparando && !soMapa && (
          <div className="absolute bottom-14 left-1/2 z-10 -translate-x-1/2 sm:bottom-3">
            <TimeControls
              periodo={periodo}
              onChangePeriodo={setPeriodo}
              onStep={handleStepDay}
              velocidade={velocidade}
              onChangeVelocidade={setVelocidade}
              modoTempo={modoTempo}
              onChangeModoTempo={(m) => {
                if (m === 'real') fracDiaRef.current = 0.25;
                setModoTempo(m);
              }}
              horaTxt={horaTxt}
            />
          </div>
        )}

        {!preparando && !soMapa && (
          <a
            href="#politica-fiscal"
            className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-xl border border-slate-800/80 bg-[#0B0F17]/85 px-3 py-2 text-xs font-medium text-slate-200 backdrop-blur hover:text-sky-300"
          >
            <span className="hidden sm:inline">Controles do Estado</span>
            <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
          </a>
        )}

        {bibliotecaAberta && !editandoMapa && (
          <BibliotecaMapas
            mapaAtual={estado.mapa}
            onFechar={() => setBibliotecaAberta(false)}
            onUsar={(mapa) => {
              setEstado((prev) => criarEstadoInicial({ populacao: popInicial, mapaSeed: prev.mapaSeed, mapa, modo: modoJogo }));
              setRelatorioMapa(null);
              setSelectedId(null);
              setEmpresaSelId(null);
              setBibliotecaAberta(false);
            }}
          />
        )}

        {editandoMapa && (
          <EditorMapa estado={estado} onCancelar={() => setEditandoMapa(false)} onConfirmar={handleConfirmarMapa} />
        )}

        {preparando && !editandoMapa && (
          <NovoMundoDialog
            modo={modoJogo}
            onChangeModo={handleMudarModo}
            populacao={popInicial}
            mapaSeed={estado.mapaSeed}
            onChangePopulacao={handleChangePopInicial}
            onSortearMapa={handleSortearMapa}
            params={paramsMapa}
            onChangeParams={(parcial) => setParamsMapa((a) => ({ ...a, ...parcial }))}
            relatorio={relatorioMapa}
            onComecar={handleComecar}
            onAbrirMundos={() => setMundosAberto(true)}
            onAbrirBiblioteca={() => setBibliotecaAberta(true)}
          />
        )}
      </section>

      {/* ================= Abaixo da dobra: controles ================= */}
      {!preparando && (
        <SecoesProvider>
        <div className="mx-auto flex w-full max-w-[1640px] items-start gap-4 px-4 py-6 sm:px-6">
        <main className="flex min-w-0 flex-1 flex-col gap-6">
          <Secao id="indicadores">
          {painelIndicadores('')}
          <IndicadoresAvancados estado={estado} />
          </Secao>
          <div id="ficha-cidadao" />
          <Secao id="cidadao">
          <CitizenPanel
            cidadaos={estado.cidadaos}
            empresas={estado.empresas}
            aliquotaImposto={estado.aliquotaImposto}
            selectedId={selectedId}
            onSelectCidadao={setSelectedId}
            casas={estado.casas ?? []}
            onSelectCasa={setCasaSelId}
            faseDia={faseDia}
            detalheSatisfacao={detalheSatisfacao}
            diaHoje={estado.dia}
          />
            </Secao>
            <Secao id="mobs">
            <MobsTabela
              cidadaos={estado.cidadaos}
              empresas={estado.empresas}
              dia={estado.dia}
              onAbrirCidadao={(id) => {
                const c = estado.cidadaos.find((x) => x.id === id);
                setSelectedId(id);
                if (c) setFocoMapa((f) => ({ x: c.x, y: c.y, n: (f?.n ?? 0) + 1 }));
                document.getElementById('mapa-praca')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />
          </Secao>
      
          <Secao id="empresas">
            <EmpresasTabela
              empresas={estado.empresas}
              cidadaos={estado.cidadaos}
              onAbrirEmpresa={(id) => {
                // leva ao mapa e abre a ficha da empresa
                setCasaSelId(null);
                setEmpresaSelId(id);
                const emp = estado.empresas.find((e) => e.id === id);
                if (emp) setFocoMapa((f) => ({ x: emp.x, y: emp.y, n: (f?.n ?? 0) + 1 }));
                document.getElementById('mapa-praca')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />
          </Secao>

          <Secao id="construcoes">
            <ConstrucoesTabela
              casas={estado.casas ?? []}
              cidadaos={estado.cidadaos}
              empresas={estado.empresas}
              onAbrirCasa={(id) => {
                setEmpresaSelId(null);
                setCasaSelId(id);
                const casa = (estado.casas ?? []).find((h) => h.id === id);
                if (casa) setFocoMapa((f) => ({ x: casa.x, y: casa.y, n: (f?.n ?? 0) + 1 }));
                document.getElementById('mapa-praca')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              onAbrirCidadao={(id) => {
                const c = estado.cidadaos.find((x) => x.id === id);
                setSelectedId(id);
                if (c) setFocoMapa((f) => ({ x: c.x, y: c.y, n: (f?.n ?? 0) + 1 }));
                document.getElementById('mapa-praca')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />
          </Secao>

          <GovernmentPanel
            precoMedioComida={estado.precoMedioComida}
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
            precoMercadoNegro={estado.congelamentoAtivo ? estado.precoMercadoNegro : 0}
            impressaoPendente={estado.impressaoPendente ?? 0}
            diasImpressaoRestantes={estado.diasImpressaoRestantes ?? 0}
            impressaoPorCanal={estado.impressaoPorCanal}
            modoFiscalAvancado={!!estado.fiscal?.avancado}
            painelImpostos={
              <ImpostosAvancadosPanel estado={estado} onChange={handleChangeFiscal} onEstatizar={handleEstatizar} />
            }
            livroCaixaQtd={estado.livroCaixa?.length ?? 0}
            livroCaixa={
              <LivroCaixaTabela
                registros={estado.livroCaixa ?? []}
                periodo={periodo}
                modoTempo={modoTempo}
                diaAtual={estado.dia}
              />
            }
            extras={{
              fiscal: (
                <>
                  <BancoCentralPanel estado={estado} onChange={handleChangePoliticaMonetaria} />
                  <DividaPanel estado={estado} onCalote={handleCalote} />
                </>
              ),
              social: (
                <>
                  <PrevidenciaPanel estado={estado} onChange={handleChangePrevidencia} />
                  <SaudePanel estado={estado} onChange={handleChangeSaude} />
                </>
              ),
              mercado: (
                <>
                  <BankPanel estado={estado} onChangeAlavancagem={handleChangeAlavancagem} />
                  <SeguradoraPanel estado={estado} />
                  <ComercioExteriorPanel estado={estado} onChangeTarifa={handleChangeTarifa} />
                  <LazerPanel estado={estado} onChange={handleChangePoliticaLazer} />
                </>
              ),
              infra: (
                <>
                  <FretePanel estado={estado} onToggle={handleToggleFrete} onCriarLinhaPublica={handleCriarLinhaPublica} onTarifaPublica={handleTarifaPublica} deslocLigado />
                  <EnergiaPanel estado={estado} onConstruirUsina={handleConstruirUsina} onChangeTeto={handleTetoEnergia} />
                  <CarrosPanel estado={estado} onChangeImposto={handleImpostoCombustivel} />
                </>
              ),
              sociedade: (
                <>
                  <DinamicaSocialPanel estado={estado} onChange={handleChangeDinamicaSocial} />
                  <CrimePanel estado={estado} onChange={handleChangeCrime} />
                  <CasaisPanel estado={estado} onChange={handleChangeCasais} />
                </>
              ),
            }}
          />

          <Secao id="financas">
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
          </Secao>

          <Secao id="graficos">
          <EconomicCharts
            historico={estado.historico}
            congelamentoAtivo={estado.congelamentoAtivo}
            precoTeto={estado.precoTeto}
          />
          </Secao>

          <Secao id="eventos">
          <EventLog logs={estado.logs} />
          </Secao>
        </main>
        <TrilhoSecoes />
        </div>
        </SecoesProvider>
      )}

      {mundosAberto && (
        <MundosDialog
          estado={estado}
          podeSalvar={!preparando}
          onCarregar={handleCarregarMundo}
          onFechar={() => setMundosAberto(false)}
        />
      )}
    </div>
  );
}
