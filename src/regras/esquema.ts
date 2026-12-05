/**
 * Esquema das regras do jogo: o tipo de cada arquivo em src/regras/*.json, com a explicação e os limites
 * de cada número. Daqui saem a conferência dos arquivos (validarRegras) e, mais tarde, o editor no jogo.
 *
 * Para criar um número novo: ponha o valor no JSON do grupo, o tipo na interface abaixo e a descrição
 * com os limites no ESQUEMA. O teste `npm run regras:validar` acusa se faltar alguma das três partes.
 */
import type { BemComerciavel, NivelCasa, PoliticaFiscal, SetorEmpresa, TipoCapitalId, TipoLazer } from '../engine/simulation';

type Mapa<K extends string | number, V = number> = Record<K, V>;

export interface TipoCapitalRegra {
  nome: string;
  ordem: 3 | 4;
  setor: 'fazenda' | 'porto' | 'padaria' | 'fabrica';
  prazoDias: number;
  /** Custo da obra em meses de folha de pagamento da empresa (obras longas custam mais). */
  mesesDeFolha: number;
  minerio: number;
  ganho: number;
  vidaMeses: number;
}

export interface PapelSetor {
  servico: boolean;
  fabricaBens: boolean;
  varejoAlimento: boolean;
  fornecedorAlimento: boolean;
  agendaPorTempo: boolean;
}

export interface ParametrosRitmo {
  intervaloCopomDias: number;
  passoMaximo: number;
  pesoDesvioMeta: number;
  intervaloBancoDias: number;
  suavizacaoJuros: number;
  /** Em quantos dias o Tesouro gasta o dinheiro de uma impressão. */
  diasGastoImpressao: number;
}

export interface Regras {
  economia: {
    fatorProdutividadeComida: number;
    precoComidaOriginal: number;
    tetoEquipeEmpresa: number;
    bonusEquipePorMembro: number;
    bonusEquipeMax: number;
  };
  familias: {
    consumoRicos: {
      folgaMinima: number;
      folgaRefeicoes: number;
      multiploDaFolga: number;
      gastoSobreExcesso: number;
      gastoMinimo: number;
      parteServicos: number;
    };
    maxEstoqueComida: number;
    cestaCustoVida: { comida: number; moradia: number; bens: number; lazer: number; servicos: number };
    decaimentoBensDia: number;
    decaimentoMoradiaDia: number;
    ganhoBem: number;
    ganhoServicoCasa: number;
    tetoMoradiaRenda: number;
    tetoSecundarioRenda: number;
    tetoMoradiaPorNivel: Mapa<NivelCasa>;
    tetoMoradiaSemCasa: number;
    tetoMoradiaPredio: number;
    graosNoSiloParaEconomizar: number;
    gastoComidaComSilo: number;
    diasComidaReserva: number;
    usoDaFolgaMes: number;
    urgenciaBensPeso: number;
    urgenciaBensMinima: number;
    poupancaMin: number;
    poupancaPaciencia: number;
    produtividadeBensVazia: number;
    produtividadeBensGanho: number;
    lanceComida: { alimentado: number; umDiaSemComer: number; doisDiasSemComer: number };
    barraBensSemCompra: number;
    vontadeComprarBens: number;
    estouroOrcamentoBens: number;
  };
  autonomos: {
    artesao: {
      reservaDiasMaxAssalariado: number;
      reservaDiasClienteAutonomo: number;
      reservaDiasAutonomoAoContratar: number;
      folgaMoradia: number;
      orcamentoMinimo: number;
      fracaoClientesMaisRicos: number;
      tentativasPorDia: number;
      carteiraMaxima: number;
      precoBase: number;
      habilidadePorPonto: number;
      servicoMinimo: number;
      precoTetoMinimo: number;
      precoTetoSobreRef: number;
      altaAoVender: number;
      precoPiso: number;
      quedaSemCliente: number;
    };
    chanceJovemBuscaVaga: number;
    descontoCustoHabilidade: number;
    estoqueCheio: number;
    estoqueMedio: number;
    ritmoEstoqueCheio: number;
    ritmoEstoqueMedio: number;
    ritmoEstoqueBaixo: number;
    agricultor: { custoBase: number; colheitaMinima: number; colheitaBase: number; colheitaEsforco: number; siloMaximo: number };
    pescador: { custoBase: number; pescaMinima: number; pescaBase: number; pescaEsforco: number; estoqueMaximo: number };
    garimpeiro: {
      custoSobreTrabalho: number;
      chanceDobroBase: number;
      chanceDobroEsforco: number;
      estoqueMaximo: number;
      ouroBase: number;
      ouroEsforco: number;
    };
  };
  atacado: {
    varejo: {
      prateleiraMinima: number;
      prateleiraSobreDemanda: number;
      pesoEmTransito: number;
      manuseioLoja: number;
      manuseioBanca: number;
      margemMinimaPrateleira: number;
      caixaParaReporNoPrejuizo: number;
      bensMinimo: number;
      bensPorMembro: number;
      folgaCaixaBens: number;
      despensaMinima: number;
      despensaSobreAtendimentos: number;
      caixaRestauranteSobrePreco: number;
      bancaComidaMinima: number;
      bancaSobreDemanda: number;
      bancaBensMinimo: number;
      bancaReservaRefeicoes: number;
    };
    insumos: {
      ruidoOrdemOfertas: number;
      encalheMinimo: number;
      encalhePorMembro: number;
      usinaDiasEstoque: number;
      usinaFolga: number;
      padariaMinimo: number;
      padariaPorMembro: number;
      outrosMinimo: number;
      outrosPorMembro: number;
    };
    margemProdutor: {
      margemTeto: number;
      margemMaximaBase: number;
      margemMaximaInflacao: number;
      indiceInflacaoAlta: number;
      altaComInflacao: number;
      altaNormal: number;
      sobraParaCortar: number;
      taxaVendaRuim: number;
      corteBase: number;
      corteExtraMaximo: number;
      corteSobreEncalhe: number;
      margemMinima: number;
      custoMinimoFazenda: number;
      pesoCustoAntigo: number;
      pesoCustoTrabalho: number;
    };
    margemFornecedor: {
      margemTeto: number;
      margemMaximaBase: number;
      margemMaximaInflacao: number;
      indiceInflacaoAlta: number;
      altaComInflacao: number;
      altaNormal: number;
      taxaVendaBoa: number;
      sobraParaCortar: number;
      corteBase: number;
      corteExtraMaximo: number;
      corteSobreEncalhe: number;
      margemMinima: number;
      encalhePorMembro: number;
      encalheTaxaVenda: number;
      padariaReposicaoMinima: number;
      padariaInsumoPadrao: number;
      padariaMaoDeObra: number;
      padariaGatilhoReposicao: number;
      padariaPesoCustoAntigo: number;
      padariaPesoReposicao: number;
    };
  };
  varejo: {
    compra: {
      comeColheitaSeDinheiroAbaixo: number;
      estocarSobCongelamentoSeDinheiro: number;
      memoriaPrecoAntigo: number;
      memoriaPrecoNovo: number;
      tetoLanceMinimo: number;
      tetoLanceCarteira: number;
      altaLanceSemComida: number;
      lanceCarteiraSemComida: number;
    };
    margem: {
      margemTeto: number;
      margemMaximaBase: number;
      margemMaximaInflacao: number;
      lanceCarteiraMedio: number;
      reposicaoMinima: number;
      reposicaoPadrao: number;
      lanceAcimaDoPreco: number;
      altaComLanceAlto: number;
      altaNormal: number;
      indiceInflacaoAlta: number;
      altaComInflacao: number;
      taxaVendaBoa: number;
      lanceMuitoAcima: number;
      indiceAjusteMonetario: number;
      ajusteMonetario: number;
      sobraParaCortar: number;
      corteBase: number;
      corteExtraMaximo: number;
      corteSobreEncalhe: number;
      margemMinima: number;
      sobraParaBaixarCusto: number;
      gatilhoReposicao: number;
      pesoCustoAntigo: number;
      pesoReposicao: number;
      encalheSobra: number;
      encalheTaxaVenda: number;
    };
    bens: {
      reservaDiasMaxAssalariado: number;
      reservaDiasFolga: number;
      reservaDiasAutonomo: number;
      folgaSobrePreco: number;
    };
  };
  empresas: {
    abertura: {
      empresasMinimo: number;
      empresasPorHabitante: number;
      giganteFuncionarios: number;
      giganteMargem: number;
      juroCreditoDificil: number;
      juroFaixa: number;
      tentativasExtrasComCreditoFacil: number;
      diasSemAberturaSobrevivencia: number;
      habilidadeParaSairDeGigante: number;
      ambicaoMinima: number;
      dinheiroMinimo: number;
      pesoDinheiro: number;
      chanceComGigante: number;
      chanceNormal: number;
      mercadosMinimo: number;
      transportadoraCargaAPeMes: number;
      transportadoraOcupacao: number;
      transportadoraPassageirosDia: number;
      postoCarrosMinimo: number;
      postoCarrosPorPosto: number;
      encalheMaximoSetor: number;
      saquePoupancaMaximo: number;
      dinheiroParaEscolherSetor: number;
      sobraDonoAVista: number;
      entradaMinima: number;
      entradaSobreDinheiro: number;
      topaJuroBase: number;
      topaJuroMinimo: number;
      salarioPadraoSobrePiso: number;
      salarioSobreMedia: number;
      precoFatorComGigante: number;
      precoFatorNormal: number;
    };
    habitantesPorEmpresa: {
      padaria: number;
      mercado: number;
      fazenda_avancada: number;
      fabrica: number;
      luxo: number;
      construtora: number;
      servicos: number;
      restaurante: number;
      transportadora: number;
      porto: number;
    };
    custoAbertura: {
      fazenda_avancada: number;
      mercado: number;
      padaria: number;
      fabrica: number;
      construtora: number;
      servicos: number;
      restaurante: number;
      transportadora: number;
      posto: number;
      outros: number;
    };
    vale: {
      dinheiroCriticoRefeicoes: number;
      refeicoesFuncionario: number;
      maximoSobreSalario: number;
      maximoSobreCaixa: number;
      caixaMinimoDonoRefeicoes: number;
      caixaFolgadoRefeicoes: number;
      refeicoesDono: number;
      saqueCaixaFolgado: number;
      saqueCaixaApertado: number;
    };
    salario: {
      corteComExcessoDeGente: number;
      disputaTetoSobreReceitaPorPessoa: number;
      disputaTetoSobreCaixa: number;
      disputaDesempregoMaximoPct: number;
      disputaCaixaSalarios: number;
      disputaAumentoMinimo: number;
      disputaAumentoBase: number;
      disputaAumentoSorteio: number;
      referencia: number;
      pisoAbsoluto: number;
      tetoSobreReceitaPorPessoa: number;
      toleranciaAcimaDoTeto: number;
      diasEncalheParaCortar: number;
      caixaSozinhoSobreSalario: number;
      corte: number;
    };
    dividas: {
      caixaSobreJuroParaPagar: number;
      amortizacaoSobreCaixa: number;
      governoJuroSobreSelic: number;
      governoAmortizacaoMes: number;
      governoCaixaSobreParcela: number;
      governoSaldoDesprezivel: number;
    };
    impostos: {
      lucroMaximoSobreCaixa: number;
      cpmfMaximoSobreCaixa: number;
    };
    valorMercado: {
      minimo: number;
      mesesDeReceita: number;
      porFuncionario: number;
    };
    demissao: {
      diasEncalhe: number;
      receitaSobreFolha: number;
      estoquePorMembro: number;
      fracaoCortada: number;
    };
    emprestimoFolha: {
      mesesPrejuizoMaximo: number;
      capacidadeBancoSobreFalta: number;
      pedidoSobreFalta: number;
      prejuizoContado: number;
    };
    falencia: {
      caixaMinimo: number;
      mesesPrejuizo: number;
      estoqueMinimo: number;
      dinheiroDeixadoAoDono: number;
    };
    zumbi: {
      diasEncalhe: number;
      receitaSobreProLabore: number;
    };
    proLabore: {
      sobreMaiorSalario: number;
      sobreSalarioBase: number;
      reservaSozinhoSobreCaixa: number;
      reservaSozinhoSobreSalario: number;
      reservaEquipeSobreCaixa: number;
      reservaEquipeSobreFolha: number;
      caixaMinimoParaPagar: number;
      maximoSobreCaixaLivre: number;
    };
    reserva: {
      giroComercioMinimo: number;
      giroComercioRefeicoes: number;
      giroOutros: number;
      sobreFolha: number;
      extraMaximo: number;
      extraSobreSalario: number;
      folgaParaDistribuir: number;
      lucroDistribuido: number;
    };
    promocao: {
      tetoSobreReceitaPorPessoa: number;
      meritoMinimo: number;
      aumento: number;
      proLaboreSobrePromovido: number;
    };
    administracao: {
      funcionariosParaBurocracia: number;
      expoente: number;
      custoMinimoPorUnidade: number;
      custoSobrePrecoRef: number;
      precoFatorMaximo: number;
      precoFatorAlta: number;
      custoPequenaPorFuncionario: number;
      precoFatorMinimo: number;
      precoFatorQueda: number;
      caixaMinimoSobreSalario: number;
      maximoSobreCaixa: number;
      prestadoresPagos: number;
    };
    mercadoTrabalho: {
      desempregoExcessoPct: number;
      desempregadosSobreVagas: number;
      chanceEncontrarVagaBase: number;
      chanceEncontrarVagaSorte: number;
      autonomoQuerSobreRenda: number;
      autonomoMesmaProfissao: number;
      autonomoOutraProfissao: number;
      preferenciaDesempregado: number;
      pesoSorte: number;
      pesoHabilidade: number;
      pesoAcaso: number;
      habilidadeOperario: number;
      adiantamentoSeRefeicoesAbaixo: number;
      adiantamentoCaixaSalarios: number;
      adiantamentoSobreSalario: number;
      adiantamentoSobreCaixa: number;
      adiantamentoMinimo: number;
      trocaDeEmpregoSobreSalario: number;
      aposentaSePensaoRepoe: number;
      beneficioSobreSalarioParaSair: number;
      chanceSairPorBeneficio: number;
      artesaoBeneficioSobrePiso: number;
      artesaoRendaSobrePiso: number;
      artesaoChanceBuscarEmprego: number;
    };
    contratacao: {
      cargaLucroMaxima: number;
      diasEncalheMaximo: number;
      receitaMinimaSobreSalario: number;
      receitaPorFuncionarioSobreSalario: number;
      ocupacaoParaContratar: number;
      estoqueZeradoPorMembro: number;
      mesesPrejuizoMaximoCredito: number;
      dividaMaximaSalarios: number;
      dividaMaximaReceitas: number;
      vagasMaximasPorMes: number;
      folgaPorFuncionarioNovo: number;
      creditoDemandaBase: number;
      sensibilidadeJuro: number;
      creditoDemandaMinimo: number;
      creditoDemandaMaximo: number;
      custoPorPessoaSobreSalario: number;
      mesesExtrasPorVaga: number;
      pedidoMinimo: number;
      expansaoCaixaMaximoSalarios: number;
      expansaoDividaSobreValor: number;
      expansaoBase: number;
      expansaoMaximo: number;
      expansaoPedidoSalarios: number;
      caixaParaContratarSalarios: number;
      custoMinimoPorPessoa: number;
      equipeMinimaPelaReceita: number;
      receitaPorPessoaSobreSalario: number;
      dispensaReceitaSobreFolha: number;
    };
  };
  saude: {
    fatorTrabalho: {
      leve: number;
      moderada: number;
      grave: number;
    };
    alvo: {
      fomePorDia: number;
      fomeMaxima: number;
      semCasaBase: number;
      semCasaPorDia: number;
      semCasaMaxima: number;
      idadeInicioQueda: number;
      idadePorAno: number;
      idadeMaxima: number;
      minimo: number;
    };
    tratamento: {
      precoComidaPadrao: number;
      refeicoesPorDia: number;
      dias: number;
    };
    doenca: {
      saudeBaixa: number;
      graveSaudeBaixa: number;
      graveNormal: number;
      moderadaSaudeBaixa: number;
      moderadaNormal: number;
      quedaPorGravidade: number;
      chancePiorar: number;
    };
    duracao: {
      leveBase: number;
      leveSorteio: number;
      moderadaBase: number;
      moderadaSorteio: number;
      graveBase: number;
      graveSorteio: number;
    };
    geral: {
      investimentoParaCoberturaTotalPct: number;
      investimentoEducacaoCheioPct: number;
      velocidadeSaude: number;
      velocidadeSaudeComCobertura: number;
      imunidadeDias: number;
      penalidadePorGravidade: number;
      penalidadeTratado: number;
    };
    mortalidade: {
      idosoAcimaDeAnos: number;
      fatorIdoso: number;
      fragilidadeBase: number;
      fragilidadePorSaude: number;
      fatorTratado: number;
    };
    mortalidadePorDia: {
      leve: number;
      moderada: number;
      grave: number;
    };
    risco: {
      idadeInicio: number;
      idadeFaixa: number;
      porDia: number;
      fragilidadeBase: number;
      reducaoPorCobertura: number;
      reducaoPorEducacao: number;
    };
    surto: {
      contagio: number;
      reducaoPorCobertura: number;
      reducaoPorEducacao: number;
      fatorVariosDoentes: number;
      multiplicador: number;
      chanceMaxima: number;
      vulnerabilidadeBase: number;
      vulnerabilidadePorSaude: number;
      populacaoMinima: number;
      chanceNovoPorDia: number;
      reducaoNovoPorCobertura: number;
      sementesBase: number;
      sementesSorteio: number;
      avisoACadaDias: number;
      avisoMinimo: number;
      avisoFracao: number;
    };
  };
  crime: {
    penas: Record<'branda' | 'media' | 'dura', { dias: number; dissuasao: number }>;
    satisfacao: {
      diasVitima: number;
      penalidadeVitima: number;
      penalidadePorTaxa: number;
      penalidadeGeralMaxima: number;
    };
    propensao: {
      base: number;
      fomeBase: number;
      fomePorDia: number;
      fomeDiasMaximos: number;
      diasDesempregoParaPesar: number;
      desemprego: number;
      satisfacaoBaixa: number;
      insatisfacao: number;
      altruismoBase: number;
      altruismoPeso: number;
      reincidencia: number;
      reducaoPorEficacia: number;
    };
    custo: {
      fatiaPibPolicia: number;
      presoSobreRendaMedia: number;
    };
    eficacia: {
      curva: number;
      pesoRepressao: number;
      maxima: number;
      chancePegarBase: number;
      chancePegarComEficacia: number;
    };
    roubo: {
      vitimasObservadas: number;
      dinheiroMinimoDaVitima: number;
      fracaoMinima: number;
      fracaoSorteada: number;
    };
    onda: {
      minimo: number;
      fracaoAdultos: number;
      intervaloAvisoDias: number;
    };
  };
  casais: {
    geral: {
      percentualQuerCasar: number;
      diasLutoSemCasar: number;
      diasAposDivorcio: number;
      moradoresMaximoCasa: number;
      intervaloCasamentosDias: number;
      chanceCasarPorRodada: number;
      candidatosAvaliados: number;
      diferencaIdadeMaxima: number;
      diferencaClasseMaxima: number;
      pesoAltruismo: number;
      pesoClasse: number;
      intervaloMensalDias: number;
      anosViuvoContado: number;
    };
    satisfacao: {
      bonusCasado: number;
      diasLuto: number;
      lutoInicial: number;
    };
    cartorio: {
      fracaoDinheiro: number;
      maximo: number;
    };
    ajuda: {
      precoComidaPadrao: number;
      refeicoesDoPobre: number;
      fracaoDaDiferenca: number;
    };
    separacao: {
      chanceBase: number;
      estresseFome: number;
      satisfacaoBaixa: number;
      estresseInsatisfacao: number;
    };
    log: {
      casamentosSempre: number;
      casamentosACada: number;
      divorciosSempre: number;
    };
  };
  social: {
    geral: {
      satisfacaoBase: number;
      velocidadeSatisfacao: number;
    };
    itens: {
      fomePorDia: number;
      fomeMaxima: number;
      desempregoBase: number;
      desempregoPorDia: number;
      desempregoMaximo: number;
      desempregoComBeneficio: number;
      semCasaBase: number;
      semCasaPorDia: number;
      semCasaMaximo: number;
      cargaTolerada: number;
      cargaPeso: number;
      cargaMaximo: number;
      inflacaoTolerada: number;
      inflacaoPeso: number;
      inflacaoMaximo: number;
      lazerNeutro: number;
      lazerPeso: number;
      desigualdadePeso: number;
      desigualdadeAmbicaoBase: number;
      desigualdadeAmbicaoPorPonto: number;
      desigualdadeBonusRicos: number;
      saudeMaximo: number;
      saudePeso: number;
      educacaoMaximo: number;
      educacaoPeso: number;
      repressaoPeso: number;
      barraNeutra: number;
      casaPeso: number;
      bensPeso: number;
      altruismoNeutro: number;
      temperamentoPeso: number;
    };
    protesto: {
      fatorTrabalho: number;
      limite: number;
      expoente: number;
      chanceMaxima: number;
      reducaoPorRepressao: number;
      diasBase: number;
      diasSorteio: number;
    };
    greve: {
      intervaloDias: number;
      carenciaDias: number;
      equipeMinima: number;
      fracaoProtestando: number;
      satisfacaoMedia: number;
      chanceInsatisfacao: number;
      diasBase: number;
      diasSorteio: number;
    };
    emigracao: {
      satisfacaoMuitoBaixa: number;
      recuperacaoPorDia: number;
      diasParaEmigrar: number;
      chancePorDia: number;
    };
    tensao: {
      satisfacaoInsatisfeito: number;
      pesoInsatisfacao: number;
      insatisfacaoCheia: number;
      pesoProtesto: number;
      protestoCheio: number;
      velocidade: number;
    };
    revolta: {
      tensao: number;
      diasDeTensao: number;
      carenciaDias: number;
      adultosMinimos: number;
    };
    revoltaCeder: {
      fracaoCaixa: number;
      maximoPorAdulto: number;
      minimoPorAdulto: number;
      ganhoSatisfacao: number;
      tensaoDepois: number;
      ganhoSemCaixa: number;
    };
    revoltaReprimir: {
      diasSupressao: number;
      perdaSatisfacao: number;
    };
    revoltaDeixarCair: {
      ganhoSatisfacao: number;
    };
  };
  vida: {
    subsistencia: {
      recomposicaoNaturezaMes: number;
      feiraEstoqueParaVender: number;
      feiraEstoqueReservado: number;
      feiraComidaDoComprador: number;
      feiraDinheiroMinimo: number;
      coletaComidaMaxima: number;
      coletaEstoqueDispensa: number;
      coletaBase: number;
      coletaEsforcoPorPonto: number;
      coletaHabilidadePorPonto: number;
      coletaFator: number;
      coletaMataEsgotada: number;
    };
    capital: {
      descontoPiso: number;
      descontoCurva: number;
    };
    impaciencia: {
      base: number;
      faixa: number;
    };
    fecundidade: {
      escassezCrisePct: number;
      escassezCriseCongeladoPct: number;
      precoRealAlto: number;
      baseHabilidadeAlta: number;
      baseAltaMinimo: number;
      baseAltaVariacao: number;
      baseHabilidadeMedia: number;
      baseFaixaHabilidade: number;
      baseMediaInicio: number;
      baseMediaQueda: number;
      baseMediaVariacao: number;
      baseHabilidadeBaixa: number;
      baseCriseMinimo: number;
      baseCriseVariacao: number;
      basePadraoMinimo: number;
      basePadraoVariacao: number;
      dinastiaMinimo: number;
      dinastiaVariacao: number;
      focadoSemFilhosAte: number;
      classeMediaMinimo: number;
      classeMediaEsforco: number;
      classeMediaVariacao: number;
    };
    congelamento: {
      razaoInicio: number;
      razaoFaixa: number;
    };
    salarioReferencia: {
      pisoComDados: number;
      pisoSemDados: number;
      padrao: number;
      indiceMinimo: number;
    };
    casas: {
      folgaComidaRefeicoes: number;
    };
    casaNivel1: {
      dinheiroMinimo: number;
      classeMinima: number;
      custo: number;
      chancePorDia: number;
    };
    casaNivel2: {
      dinheiroMinimo: number;
      classeMinima: number;
      custo: number;
      chancePorDia: number;
    };
    casaNivel3: {
      dinheiroMinimo: number;
      classeMinima: number;
      custo: number;
      chancePorDia: number;
    };
    fome: {
      consumoCrianca: number;
      consumoAdulto: number;
      folgaPaoEmergencia: number;
      paiComidaMinima: number;
      vizinhoComidaMinima: number;
      paiGraosMinimos: number;
      vizinhoGraosMinimos: number;
      folgaPaiComprar: number;
      merendaInicioPct: number;
      merendaFaixaPct: number;
      autonomoSemRendaRefeicoes: number;
      doadorGraosMinimos: number;
      postoChance: number;
      postoInicioPct: number;
      postoFaixaPct: number;
      diaExtraInicioPct: number;
      diaExtraFaixaPct: number;
      diasMaximos: number;
      diasMaximosComSaude: number;
    };
    heranca: {
      aliquotaMaxima: number;
      fracaoDaAliquotaGeral: number;
      caixaMinimoEmpresa: number;
      caixaSobreSalario: number;
      mesesPrejuizoMaximo: number;
      arrematanteDinheiroMinimo: number;
      arrematanteRefeicoesReserva: number;
      lanceSobreDinheiro: number;
      lanceMaximoMinimo: number;
      lanceSobreValor: number;
      lanceMinimo: number;
    };
    populacao: {
      tetoAbsoluto: number;
      tetoPorEscala: number;
      ocupacaoLotada: number;
      fatorLotada: number;
      ocupacaoCheia: number;
      fatorCheia: number;
      ocupacaoMedia: number;
      fatorMedia: number;
      ocupacaoVazia: number;
      fatorVazia: number;
      fatorNormal: number;
    };
    nascimentos: {
      filhosMaximos: number;
      intervaloMinimoDias: number;
      taxaAnualMaxima: number;
      escassezExtremaPct: number;
      comidaExtrema: number;
      fatorFomeExtrema: number;
      fatorComConjuge: number;
      fatorSemConjuge: number;
      populacaoPequenaPorEscala: number;
      chanceMinimaPopulacaoPequena: number;
      doteFracao: number;
      doteMaximo: number;
      fracaoPescadores: number;
      fracaoFazendeiros: number;
      fracaoComerciantes: number;
      chanceFazendeiroDepois: number;
      variacaoPreferenciaTemporal: number;
    };
    imigracao: {
      limiarMinimo: number;
      limiarPorEscala: number;
      intervaloDias: number;
      chegadasPorEscala: number;
      folgaAcimaDoLimiar: number;
      dinheiroMinimo: number;
      dinheiroSobrePerCapita: number;
      esforcoBase: number;
      esforcoSorteio: number;
      habilidadeBase: number;
      habilidadeSorteio: number;
      ambicaoBase: number;
      ambicaoSorteio: number;
      altruismoBase: number;
      altruismoSorteio: number;
    };
  };
  mundo: {
    indice: {
      poupancaPeso: number;
      minimo: number;
      sinalAltaPrecoRazao: number;
    };
    eleicao: {
      chanceRenovar: number;
      pesoAmbicao: number;
      pesoSorte: number;
      pesoHabilidade: number;
    };
    concurso: {
      habilidadeMinima: number;
      ambicaoMinima: number;
      salarioSobreAtual: number;
      altruismoMinimo: number;
      rendaAutonomaSobreSalario: number;
      pesoHabilidade: number;
      pesoSorte: number;
      pesoExtra: number;
    };
    migracao: {
      escassezMinima: number;
      escassezFracao: number;
      produtoresMinimos: number;
      comerciantesMinimo: number;
      comerciantesFracao: number;
      diasDesempregoParaPlantar: number;
      dinheiroMinimoParaPlantar: number;
      refeicoesParaPlantar: number;
    };
    garimpo: {
      minimoDeGarimpeiros: number;
      fracaoMinima: number;
      maximoDeGarimpeiros: number;
      fracaoMaxima: number;
    };
    apoioInfantil: {
      provedorRefeicoes: number;
      comidaDaCrianca: number;
      paiComidaMinima: number;
      repasse: number;
      paiGraosMinimos: number;
      alvoMinimo: number;
      alvoRefeicoes: number;
      faltanteMinimo: number;
      folgaPaiRefeicoes: number;
      mesadaFracao: number;
      mesadaMinima: number;
    };
    ouro: {
      dinheiroEscasso: number;
      fatorEscasso: number;
      dinheiroFarto: number;
      dinheiroNormal: number;
      fatorFolgado: number;
      fatorNormal: number;
    };
    producao: {
      custoTrabalhoMaximo: number;
      custoTrabalhoMinimo: number;
      salarioReferenciaPadrao: number;
      custoTrabalhoSobreSalarioDia: number;
      urgenciaOferta: number;
      toleranciaMar: number;
    };
    orcamento: {
      retornoObrasBase: number;
      retornoObrasQuedaComImposto: number;
      impostoInicioPct: number;
      impostoFaixaPct: number;
      tetoDividaMinimo: number;
      tetoDividaMeses: number;
      tetoDividaSemArrecadacaoMinimo: number;
      tetoDividaSemArrecadacaoFracao: number;
      expoenteEscalaNominal: number;
      saudePorHabitante: number;
      educacaoPorHabitante: number;
      educacaoGanhoBase: number;
      educacaoGanhoOutros: number;
      habilidadeMaximaEducacao: number;
      amortizacaoDaSobra: number;
      caixaMinimoObras: number;
      obraMinima: number;
      contratadosPorEscala: number;
      caixaMinimoObrasDiarias: number;
      obrasDiariasImpostoMaximoPct: number;
      obrasDiariasImpostoFaixaPct: number;
      obrasDiariasFracao: number;
      contratadosDiariasPorEscala: number;
    };
  };
  iniciais: {
    cidadao: {
      precoFazendeiroBase: number;
      precoFazendeiroFaixa: number;
      precoOutrosBase: number;
      precoOutrosFaixa: number;
      dinheiroComercianteBase: number;
      dinheiroComercianteFaixa: number;
      dinheiroOutrosBase: number;
      dinheiroOutrosFaixa: number;
      comida: number;
      graosFazendeiro: number;
      peixePescador: number;
      minerioGarimpeiro: number;
      estoqueLojaComida: number;
      custoLojaComida: number;
      estoqueLojaBens: number;
      custoLojaBens: number;
      custoUnitarioFazendeiro: number;
      custoUnitarioPescador: number;
      custoUnitarioGarimpeiro: number;
      custoUnitarioOutros: number;
      margemLucro: number;
      precoServicoBase: number;
      precoServicoFaixa: number;
      esforcoBase: number;
      esforcoFaixa: number;
      habilidadeBase: number;
      habilidadeFaixa: number;
      preferenciaTemporalBase: number;
      preferenciaTemporalFaixa: number;
    };
    empresa: {
      proLaboreSobreSalario: number;
      valorMercadoMinimo: number;
      valorMercadoSobreCaixa: number;
      receitaInicialSobreSalario: number;
      custoInsumoPadaria: number;
      custoInsumoOutros: number;
      estoqueBensMercado: number;
      custoUnitarioBens: number;
      margemInicial: number;
    };
    empresaSalario: {
      fazenda_avancada: number;
      padaria: number;
      fabrica: number;
      luxo: number;
      mercado: number;
      construtora: number;
      servicos: number;
      restaurante: number;
      transportadora: number;
      usina: number;
      posto: number;
    };
    empresaEstoqueInsumo: {
      fazenda_avancada: number;
      padaria: number;
      fabrica: number;
      luxo: number;
      mercado: number;
      construtora: number;
      servicos: number;
      restaurante: number;
      transportadora: number;
      usina: number;
      posto: number;
    };
    empresaEstoqueProduto: {
      fazenda_avancada: number;
      padaria: number;
      fabrica: number;
      luxo: number;
      mercado: number;
      construtora: number;
      servicos: number;
      restaurante: number;
      transportadora: number;
      usina: number;
      posto: number;
    };
    empresaCustoUnitario: {
      fazenda_avancada: number;
      padaria: number;
      fabrica: number;
      luxo: number;
      mercado: number;
      construtora: number;
      servicos: number;
      restaurante: number;
      transportadora: number;
      usina: number;
      posto: number;
    };
  };
  setores: {
    papeis: Mapa<SetorEmpresa, PapelSetor>;
    servicoEmpresa: {
      produtividadeBase: number;
      esforcoPorPonto: number;
      habilidadePorPonto: number;
      capacidadeMinimaRateio: number;
      ocupacaoDeReferencia: number;
      materialServicoRef: number;
      estoqueMinimoFornecedor: number;
      filaMaximaContada: number;
      obraFolgaMoradia: number;
      obraOrcamentoMinimo: number;
      obraVantagemMinima: number;
      restaurantePaoSobreInsumo: number;
      restauranteLazerSatisfeito: number;
      restauranteComidaEmCasa: number;
      graosMinimoAgricultor: number;
      memoriaOcupacaoAntiga: number;
      memoriaOcupacaoNova: number;
      memoriaFilaAntiga: number;
      memoriaFilaNova: number;
      ocupacaoParaSubirMargem: number;
      ocupacaoParaBaixarMargem: number;
      margemMaxima: number;
      margemMinima: number;
      passoMargem: number;
      ocupacaoEncalhe: number;
    };
    transformacao: {
      produtividadeBase: number;
      esforcoPorPonto: number;
      habilidadePorPonto: number;
      portoEstoqueMinimo: number;
      portoEstoquePorMembro: number;
      portoPescaPorProdutividade: number;
      portoCustoPescaMinimo: number;
      portoCustoPescaSobreTrabalho: number;
      padariaCapacidadeMinima: number;
      padariaPorProdutividade: number;
      fabricaCapacidadeMinima: number;
      fabricaPorProdutividade: number;
      luxoCapacidadeMinima: number;
      luxoPorProdutividade: number;
      armazemMinimo: number;
      armazemPorMembro: number;
      maoDeObraMinima: number;
      maoDeObraMaxima: number;
      capacidadeMinimaRateio: number;
      portoDescontoMaoDeObra: number;
      fracaoEstoqueParaCarros: number;
    };
    fazenda: {
      produtividadeBase: number;
      esforcoPorPonto: number;
      habilidadePorPonto: number;
      capacidadeMinima: number;
      capacidadeSobreProducao: number;
      colheitaMinima: number;
    };
    rendimentoFazendaPorMembro: number;
    atendimentosPorMembro: { construtora: number; servicos: number; restaurante: number };
    ganhoLazerRefeicao: number;
    ganhoObraConstrutora: number;
    ganhoConsertoArtesao: number;
    materialObraRef: number;
    consumoEnergia: Partial<Mapa<SetorEmpresa>>;
    ganhoEnergia: Partial<Mapa<SetorEmpresa>>;
  };
  capital: Mapa<TipoCapitalId, TipoCapitalRegra>;
  investimento: {
    multiplicadorMaximo: number;
    premioRiscoMes: number;
    maoDeObraSobreCusto: number;
    folhaMinimaRef: number;
    vontadeBase: number;
    ambicaoPorPontoVontade: number;
    vontadeSemDono: number;
    financiamentoMinimo: number;
    creditoExtraEstouro: number;
    diasParadaAteAbandonar: number;
    ciclosPrejuizoAbandono: number;
    dividaMesesFolhaAbandono: number;
    valorDeMercadoSobreCusto: number;
  };
  moradia: {
    valorBaseCasa: Mapa<NivelCasa>;
    valorBasePredio: number;
    capacidadePredio: number;
    aluguelBasePredio: number;
    margemConstrutor: number;
    custoObraSobreValor: number;
    diasAteTenda: number;
    aluguelSobreValorMes: number;
    diasComidaDeFolga: number;
    chanceTrocarBarraco: number;
    esperaCasaLotadaDias: number;
    esperaFilhoAdultoDias: number;
    chanceAlugarAoSair: number;
    minBarracosParaAgrupar: number;
    chanceBarracoPerto: number;
    chanceAgirNoDia: number;
    precoCasaVelhaSobreValor: number;
    chancePredioQuandoAmbos: number;
    operariosPorObra: number;
    fracaoPatrimonioNaCompra: number;
    precoVendaSobreValor: number;
    precoHerancaVacanteSobreValor: number;
    pisoPrecoComDono: number;
    pisoPrecoSemDono: number;
    descontoMensalSemComprador: number;
    diasAVendaAteAlugar: number;
    diasAteBaixarAluguel: number;
    descontoMensalAluguelVago: number;
    pisoAluguelSobreNormal: number;
    compraSeSobramAlugueis: number;
    compraSeSobramCasas: number;
    filaMinimaParaPredio: number;
    chanceObraPorDia: number;
    maxCasasAVendaPorConstrutor: number;
  };
  lazer: {
    capacidade: Mapa<TipoLazer>;
    custoObra: Mapa<TipoLazer>;
    equipe: Mapa<TipoLazer>;
    precoRelativo: Mapa<TipoLazer>;
    manutencaoMes: Mapa<TipoLazer>;
    qualidadeTeatro: number;
    qualidadeTavernaMin: number;
    qualidadeTavernaVariacao: number;
    caixaInicialIngressos: number;
    salarioMinimoEmComida: number;
    salarioSobreMedioPrivado: number;
    decaimentoAnimoDia: number;
    vontadeSair: number;
    ganhoAnimoFixo: number;
    ganhoAnimoQualidade: number;
    subsidioIngresso: number;
    retiradaDoDono: number;
    lotacaoParaSubirPreco: number;
    lotacaoParaBaixarPreco: number;
    altaPrecoMes: number;
    baixaPrecoMes: number;
    precoMinSobreAlvo: number;
    precoMaxSobreAlvo: number;
    habitantesPorCasaDeLazer: number;
    populacaoMinimaTeatro: number;
    habitantesPorTeatro: number;
    folgaRefeicoes: number;
    animoMaximoParaSair: number;
    comidaMinimaParaSair: number;
    vontadeMinima: number;
    vontadeImpaciencia: number;
    pesoQualidade: number;
    pesoDistancia: number;
    ruidoEscolha: number;
    verbaMinimaSubsidio: number;
    lotacaoEquipeAlta: number;
    lotacaoEquipeMedia: number;
    multiplicadorEquipeAlta: number;
    multiplicadorEquipeMedia: number;
    ganhoMinimoAutonomo: number;
    reservaMesesCusto: number;
  };
  banco: {
    juroNatural: {
      capitalProprioMes: number;
      semPoupadoresMes: number;
      parteMaisPacientes: number;
      tetoMes: number;
      memoria: number;
      pesoNovo: number;
    };
    atratividadePoupanca: {
      suavizacao: number;
      min: number;
      max: number;
    };
    alavancagemPadrao: number;
    alavancagemMin: number;
    alavancagemMax: number;
    jurosEmprestimoInicialMes: number;
    selicInicialPct: number;
    selicMinPct: number;
    selicMaxPct: number;
    metaInflacaoPadraoPct: number;
    juroRealNeutroPct: number;
    mesesSemPagarJurosFalencia: number;
    selicPisoCopomPct: number;
    ritmo: { realista: ParametrosRitmo; jogo: ParametrosRitmo };
    spreadBaseMes: number;
    spreadUtilizacaoMes: number;
    tetoJuroMes: number;
    tetoJuroAcimaSelicMes: number;
    premioRiscoCalotePct: number;
    premioRiscoPorPctCalote: number;
    anosQuedaPremioRisco: number;
    capitalMinimoDepositos: number;
    diasAteLiquidacao: number;
    perdaMaximaLiquidacao: number;
    diasEntreResgates: number;
    capitalAposResgate: number;
    poupanca: {
      diasEmMaosMax: number;
      diasEmMaosMin: number;
      diasEmMaosPorPontoSelic: number;
      reservaMinimaEmMaos: number;
      fatorBase: number;
      fatorTrabalhadora: number;
      fatorDemais: number;
      propensaoBase: number;
      propensaoPaciencia: number;
      propensaoMin: number;
      propensaoMax: number;
      sacaSeJuroAbaixoDe: number;
      fracaoSaque: number;
      repasseMaximo: number;
      repasseNormal: number;
      pisoSobreSelic: number;
    };
  };
  governo: {
    pressaoFiscal: {
      aliquotaInicio: number;
      aliquotaFaixa: number;
      cargaLucroInicio: number;
      cargaLucroFaixa: number;
      encargoFolhaInicio: number;
      encargoFolhaFaixa: number;
    };
    precoTetoCongelamento: number;
    percentualImpressaoMoeda: number;
    valorProgramaSocial: number;
    pesosCanaisImpressao: { politica: number; social: number; contratos: number; credito: number };
    limitesFiscal: Record<Exclude<keyof PoliticaFiscal, 'avancado'>, [number, number]>;
    fiscalPadrao: { igfTetoAnos: number; herancaSobreIva: number; irIsencaoPct: number; indenizacaoPct: number };
    irFaixaAltaSobreMedia: number;
    irTetoSobreRendimento: number;
    margemEstatal: number;
    igfMaxCaixaEmpresa: number;
    fuga: {
      igfMinimoPct: number;
      igfParaChanceMaxima: number;
      chanceMaxima: number;
      maxFamiliasPorDia: number;
      cargaLucroFechamento: number;
      chanceFechamentoDia: number;
    };
    impressao: { valorMinimo: number; fracaoEmpresasAmigas: number; contratadosPorObra: number; pesoPoliticoSobreServidor: number };
    calote: {
      fracaoDividaNoBanco: number;
      perdaMaximaCofre: number;
      anosBloqueioTotal: number;
      anosBloqueioMetade: number;
      anosBloqueioParcial: number;
    };
    fracaoBeneficiadosProgramaSocial: number;
    mercadoNegro: {
      premioSobreCusto: number;
      minimoSobreTeto: number;
      aceitaSobrePrecoHabitual: number;
      lanceAlimentado: number;
      lanceUmDiaSemComer: number;
      lanceDoisDiasSemComer: number;
      chanceFiscalizacao: number;
      multaSobreVenda: number;
    };
  };
  populacao: {
    inicialPadrao: number;
    inicialMin: number;
    inicialMax: number;
    dinheiroInicialSobrevivencia: number;
    expectativaMediaVida: number;
  };
  comercioExterior: {
    freteExterior: number;
    precoMundialInicial: Mapa<BemComerciavel>;
    tarifaImportacaoPadrao: number;
    precoMundialCombustivel: number;
    impostoCombustivelPadrao: number;
    precoGraoIlhaRef: number;
    inflacaoMundialMes: number;
    variacaoPrecoMundialMes: number;
    precoMundialMinSobreRef: number;
    precoMundialMaxSobreRef: number;
    porto: { graosDia: number; outrosDia: number; ganhoPorPorto: number; importacaoSobreCapacidade: number };
    cambio: {
      giroMinimo: number;
      memoriaBalanca: number;
      pesoBalancaDoMes: number;
      pressaoMaxima: number;
      efeitoBalanca: number;
      velocidade: number;
      fatorMinimoMes: number;
      fatorMaximoMes: number;
      minimo: number;
    };
    reservaExportacao: { empresa: number; graosProdutor: number; outrosProdutor: number };
  };
  transporte: {
    precoPosto: {
      ocupacaoAlta: number;
      alta: number;
      ocupacaoBaixa: number;
      baixa: number;
      lucroMinimoParaBaixar: number;
      fatorMax: number;
      fatorMin: number;
    };
    precoFrete: {
      ocupacaoAlta: number;
      demandaReprimidaAlta: number;
      alta: number;
      ocupacaoBaixa: number;
      baixa: number;
      fatorMax: number;
      fatorMin: number;
    };
    caminhao: { capacidade: number; velTrilha: number; velAsfalto: number; custoRef: number; diasEspera: number };
    horasMotoristaDia: number;
    horasCargaDescarga: number;
    horasAPeDia: number;
    freteBaseUn: number;
    fretePorCelulaUn: number;
    onibus: {
      passageirosDia: number;
      velTrilha: number;
      velAsfalto: number;
      esperaHoras: number;
      tarifaRef: number;
      custoRef: number;
      horasAPeMinimas: number;
      semLugarDiaPublico: number;
      semLugarDiaPrivado: number;
      usoMinimo: number;
    };
    descontoValeTransporteSalario: number;
    carro: {
      custoRef: number;
      velTrilha: number;
      velAsfalto: number;
      bensPorCarro: number;
      celulasPorGalao: number;
      manutencaoMes: number;
      vidaAnos: number;
      mesesFinanciamento: number;
      horasAPeMinimas: number;
      mesesDepreciacao: number;
      compraSeGanhoCobre: number;
      luxoRiquezaSobrePreco: number;
      luxoRendaSobrePreco: number;
      chanceCompraMesCompensa: number;
      chanceCompraMesLuxo: number;
      aVistaSeRiquezaSobrePreco: number;
      entrada: number;
      parcelaMaximaRenda: number;
      parcelasAtrasoRetomada: number;
    };
    posto: { margem: number; agioSemPosto: number; atendimentosFrentistaDia: number };
    pisoIndicePrecos: number;
    valorMercadoSobreCusto: number;
    revendaSobreCusto: number;
    mesesOciosoAteVender: number;
    perdaMaximaExpediente: number;
    ganhoVelocidadeInfra: number;
    asfalto: { infraInicioPct: number; infraParaTudoPct: number };
    unidadesPorViagemAPe: number;
    frotaPropria: { mesesAmortizacao: number; usoMinimo: number };
  };
  energia: {
    agenda: {
      memoriaOcupacao: number;
      pesoOcupacaoHoje: number;
      ocupacaoComFaltaOperador: number;
      folgaSobrecarga: number;
      ocupacaoAlta: number;
      ocupacaoBaixa: number;
      lucroMinimoParaBaixar: number;
    };
    porGerador: number;
    porOperador: number;
    porMinerio: number;
    precoRef: number;
    custoGeradorRef: number;
    custoUsinaRef: number;
    consumoCasaDia: number;
    precoFatorEstatal: number;
    precoFatorMin: number;
    precoFatorMax: number;
    altaPrecoMes: number;
    baixaPrecoMes: number;
    diasSobrecargaNovoGerador: number;
    obraSobreCusto: number;
    minerioInicial: number;
    usinaPrivada: { riquezaMinimaSobreCusto: number; chanceMes: number; aporteMaximoRiqueza: number };
  };
}

/** Ajustes de um mundo: só os números que mudaram em relação ao padrão. */
export type AjustesRegras = { [G in keyof Regras]?: ParcialProfundo<Regras[G]> };
type ParcialProfundo<T> = T extends number | string ? T : T extends [number, number] ? T : { [K in keyof T]?: ParcialProfundo<T[K]> };

// ─── Descrições e limites ───

/** Um número ajustável: o que ele faz e entre que valores pode ficar. */
export interface Campo {
  tipo: 'numero';
  desc: string;
  min: number;
  max: number;
  /** Só aceita inteiros (pessoas, dias, vagas). */
  inteiro?: boolean;
  unidade?: string;
}
/** Um texto fixo (nome exibido), que o editor mostra mas não valida por faixa. */
export interface CampoTexto {
  tipo: 'texto';
  desc: string;
}
/** Uma faixa [mínimo, máximo] de um controle do jogador. */
export interface CampoFaixa {
  tipo: 'faixa';
  desc: string;
  min: number;
  max: number;
}
/** Um interruptor (sim ou não). */
export interface CampoBool {
  tipo: 'booleano';
  desc: string;
}
/** Um grupo de campos com nomes fixos. */
export interface Grupo {
  tipo: 'grupo';
  desc: string;
  campos: Record<string, No>;
}
/** Um mapa (por setor, por nível de casa...) em que cada item segue o mesmo modelo. */
export interface MapaEsquema {
  tipo: 'mapa';
  desc: string;
  item: No;
}
export type No = Campo | CampoBool | CampoTexto | CampoFaixa | Grupo | MapaEsquema;

const n = (desc: string, min: number, max: number, extra: Partial<Campo> = {}): Campo => ({ tipo: 'numero', desc, min, max, ...extra });
const int = (desc: string, min: number, max: number, extra: Partial<Campo> = {}): Campo => n(desc, min, max, { inteiro: true, ...extra });
const g = (desc: string, campos: Record<string, No>): Grupo => ({ tipo: 'grupo', desc, campos });
const mapa = (desc: string, item: No): MapaEsquema => ({ tipo: 'mapa', desc, item });
const b = (desc: string): CampoBool => ({ tipo: 'booleano', desc });
const fracao = (desc: string) => n(desc, 0, 1, { unidade: 'fração' });

export const ESQUEMA: Grupo = g('Regras do jogo', {
  economia: g('Produtividade e escala das empresas', {
    fatorProdutividadeComida: n('Quanto a produção de comida rende a mais que na calibração original (roça, pesca, fazenda, padaria). Também barateia a comida na mesma proporção.', 0.5, 10),
    precoComidaOriginal: n('Preço da comida na calibração original. O preço de referência de hoje é este valor dividido pelo fator de produtividade.', 0.1, 100),
    tetoEquipeEmpresa: int('Número máximo de pessoas numa empresa.', 1, 200),
    bonusEquipePorMembro: fracao('Ganho de produtividade por membro além do dono (0,06 = +6%).'),
    bonusEquipeMax: n('Ganho máximo de escala da equipe (0,6 = +60%).', 0, 5),
  }),
  familias: g('Orçamento e necessidades das famílias', {
    consumoRicos: g('Gasto de quem tem muito mais do que precisa', {
      folgaMinima: n('Folga mínima de dinheiro.', 0, 1000000),
      folgaRefeicoes: n('Folga em refeições.', 0, 100000),
      multiploDaFolga: n('Gasta quem tem riqueza acima da folga vezes isso.', 0, 100),
      gastoSobreExcesso: fracao('Parte do excesso gasta por mês.'),
      gastoMinimo: n('Gasto mínimo.', 0, 100000),
      parteServicos: fracao('Parte do gasto que vai para serviços (o resto para bens), se há os dois.'),
    }),
    maxEstoqueComida: int('Dias de comida que uma pessoa guarda em casa.', 1, 60, { unidade: 'dias' }),
    cestaCustoVida: mapa('Quantidades da cesta de custo de vida de um adulto por mês, como num IPCA.', n('Quantidade por mês', 0, 100)),
    decaimentoBensDia: n('Quanto a barra de bens (roupas, ferramentas) cai por dia.', 0, 20),
    decaimentoMoradiaDia: n('Quanto a barra de moradia cai por dia.', 0, 20),
    ganhoBem: n('Quanto uma compra de bem enche a barra.', 0, 100),
    ganhoServicoCasa: n('Quanto um conserto na casa enche a barra de moradia.', 0, 100),
    tetoMoradiaRenda: fracao('Fração máxima da renda do mês para moradia (aluguel e manutenção).'),
    tetoSecundarioRenda: fracao('Fração máxima da renda do mês para bens.'),
    tetoMoradiaPorNivel: mapa('Barra máxima de moradia por nível de casa (0 = barraco, 3 = mansão).', n('Barra máxima', 0, 100)),
    tetoMoradiaSemCasa: n('Barra máxima de moradia de quem não tem casa.', 0, 100),
    tetoMoradiaPredio: n('Barra máxima de moradia num apartamento.', 0, 100),
    graosNoSiloParaEconomizar: n('Grãos guardados a partir dos quais a família gasta menos com comida no mês.', 0, 10000),
    gastoComidaComSilo: fracao('Gasto com comida de quem tem grão no silo, como fração do normal.'),
    diasComidaReserva: n('Dias de comida que a família mantém guardados antes de usar o patrimônio no orçamento.', 0, 3650, { unidade: 'dias' }),
    usoDaFolgaMes: fracao('Fração do patrimônio acima da reserva que entra no orçamento do mês.'),
    urgenciaBensPeso: n('Quanto a barra de bens vazia aumenta o orçamento de bens.', 0, 10),
    urgenciaBensMinima: fracao('Orçamento de bens mesmo com a barra cheia, como fração do teto.'),
    poupancaMin: fracao('Fração do que sobra que o mais impaciente poupa.'),
    poupancaPaciencia: fracao('Fração extra que o mais paciente poupa.'),
    produtividadeBensVazia: n('Produtividade de quem está com a barra de bens vazia (0,9 = −10%).', 0, 5),
    produtividadeBensGanho: n('Produtividade extra de quem está com a barra de bens cheia.', 0, 5),
    lanceComida: g('Quanto do dinheiro na carteira a pessoa aceita dar por uma comida', {
      alimentado: fracao('Comeu ontem.'),
      umDiaSemComer: fracao('Um dia sem comer.'),
      doisDiasSemComer: fracao('Dois dias ou mais sem comer.'),
    }),
    barraBensSemCompra: n('Barra de bens a partir da qual a pessoa não compra.', 0, 100),
    vontadeComprarBens: fracao('Chance de compra com a barra de bens vazia (cai conforme ela enche).'),
    estouroOrcamentoBens: n('Quanto um bem pode passar do orçamento restante do mês (1,5 = 50% a mais).', 1, 10),
  }),
  autonomos: g('Produção por conta própria (agricultor, pescador, garimpeiro)', {
    artesao: g('Artesão autônomo vendendo serviço e conserto', {
      reservaDiasMaxAssalariado: n('Máximo de dias de comida que o cliente assalariado guarda antes de contratar.', 0, 365),
      reservaDiasClienteAutonomo: n('Dias de comida que o cliente autônomo precisa ter para entrar na lista.', 0, 365),
      reservaDiasAutonomoAoContratar: n('Dias de comida que o cliente autônomo guarda ao contratar.', 0, 365),
      folgaMoradia: n('Pontos abaixo do teto de moradia para querer conserto.', 0, 100),
      orcamentoMinimo: n('Orçamento restante mínimo para contratar.', 0, 10000),
      fracaoClientesMaisRicos: fracao('Parte dos clientes mais ricos onde o artesão procura.'),
      tentativasPorDia: n('Clientes que o artesão tenta por dia.', 0, 100),
      carteiraMaxima: fracao('Parte máxima do dinheiro do cliente num serviço.'),
      precoBase: n('Preço cobrado sobre o preço do artesão, sem habilidade.', 0, 10),
      habilidadePorPonto: n('Pontos de habilidade para +100% no preço.', 1, 10000),
      servicoMinimo: n('Valor mínimo de um serviço.', 0, 10000),
      precoTetoMinimo: n('Teto do preço do artesão (mínimo).', 0, 100000),
      precoTetoSobreRef: n('Teto do preço sobre o preço de referência.', 0, 1000),
      altaAoVender: n('Quanto o preço sobe a cada serviço vendido.', 1, 10),
      precoPiso: n('Preço mínimo do artesão.', 0, 10000),
      quedaSemCliente: fracao('Quanto o preço cai num dia sem cliente.'),
    }),
    chanceJovemBuscaVaga: fracao('Chance de quem faz 16 anos entrar na fila de empregos (o resto vira autônomo).'),
    descontoCustoHabilidade: fracao('Quanto o custo cai com habilidade máxima.'),
    estoqueCheio: n('Estoque (antes do fator de produtividade) a partir do qual o produtor reduz bastante o ritmo.', 0, 10000),
    estoqueMedio: n('Estoque a partir do qual o produtor reduz um pouco o ritmo.', 0, 10000),
    ritmoEstoqueCheio: n('Ritmo de produção com estoque cheio.', 0, 5),
    ritmoEstoqueMedio: n('Ritmo de produção com estoque médio.', 0, 5),
    ritmoEstoqueBaixo: n('Ritmo de produção com estoque baixo.', 0, 5),
    agricultor: g('Agricultor familiar', {
      custoBase: n('Custo por unidade sobre o custo do trabalho, sem habilidade.', 0, 10),
      colheitaMinima: n('Colheita mínima por dia (antes do fator de produtividade).', 0, 1000),
      colheitaBase: n('Colheita por dia sem esforço (antes do fator).', 0, 1000),
      colheitaEsforco: n('Colheita extra com esforço máximo.', 0, 1000),
      siloMaximo: n('Grãos que cabem no silo (antes do fator).', 0, 100000),
    }),
    pescador: g('Pescador', {
      custoBase: n('Custo por unidade sobre o custo do trabalho, sem habilidade.', 0, 10),
      pescaMinima: n('Pesca mínima por dia (antes do fator).', 0, 1000),
      pescaBase: n('Pesca por dia sem esforço (antes do fator).', 0, 1000),
      pescaEsforco: n('Pesca extra com esforço máximo.', 0, 1000),
      estoqueMaximo: n('Peixe que o pescador consegue guardar (antes do fator).', 0, 100000),
    }),
    garimpeiro: g('Garimpeiro', {
      custoSobreTrabalho: n('Custo por unidade sobre o custo do trabalho.', 0, 10),
      chanceDobroBase: fracao('Chance de tirar 2 de minério no dia, sem esforço.'),
      chanceDobroEsforco: fracao('Chance extra com esforço máximo.'),
      estoqueMaximo: n('Minério que o garimpeiro guarda.', 0, 100000),
      ouroBase: n('Ouro por dia sem esforço.', 0, 100),
      ouroEsforco: n('Ouro extra com esforço máximo.', 0, 100),
    }),
  }),
  atacado: g('Atacado: compras entre empresas e margens', {
    varejo: g('Lojas, bancas e restaurantes comprando no atacado', {
      prateleiraMinima: n('Comida mínima que a loja quer na prateleira.', 0, 10000),
      prateleiraSobreDemanda: n('Prateleira da loja sobre a demanda diária por loja.', 0, 20),
      pesoEmTransito: fracao('Quanto da mercadoria a caminho já conta como estoque ao fazer pedido.'),
      manuseioLoja: n('Custo de manuseio por unidade na loja (antes do índice de preços).', 0, 100),
      manuseioBanca: n('Custo de manuseio por unidade na banca do comerciante (antes do índice).', 0, 100),
      margemMinimaPrateleira: n('Margem mínima sobre o custo na prateleira, para checar o teto do congelamento.', 1, 5),
      caixaParaReporNoPrejuizo: n('Sob congelamento, só repõe no prejuízo quem tem caixa de tantas unidades.', 0, 1000),
      bensMinimo: n('Bens mínimos que a loja mantém.', 0, 10000),
      bensPorMembro: n('Bens que a loja mantém por membro.', 0, 10000),
      folgaCaixaBens: n('Caixa necessário sobre o preço para comprar bens.', 1, 10),
      despensaMinima: n('Despensa mínima do restaurante.', 0, 10000),
      despensaSobreAtendimentos: n('Despensa do restaurante sobre os atendimentos diários.', 0, 20),
      caixaRestauranteSobrePreco: n('Caixa do restaurante sobre o preço para comprar no atacado.', 0, 100),
      bancaComidaMinima: n('Comida mínima na banca do comerciante.', 0, 10000),
      bancaSobreDemanda: n('Comida da banca sobre a demanda diária por vendedor.', 0, 20),
      bancaBensMinimo: n('A banca compra bens quando tem menos que isso.', 0, 1000),
      bancaReservaRefeicoes: n('Refeições que o comerciante guarda antes de comprar bens.', 0, 100),
    }),
    insumos: g('Padarias, fábricas, ateliês e usinas comprando matéria-prima', {
      ruidoOrdemOfertas: n('Sorteio na ordem das ofertas de grão e peixe (para não comprar sempre do mesmo).', 0, 10),
      encalheMinimo: n('Estoque pronto a partir do qual a empresa para de comprar (mínimo).', 0, 100000),
      encalhePorMembro: n('Estoque pronto por membro a partir do qual para de comprar.', 0, 10000),
      usinaDiasEstoque: n('Dias de minério que a usina guarda.', 0, 365),
      usinaFolga: n('Minério extra que a usina guarda.', 0, 10000),
      padariaMinimo: n('Insumo mínimo da padaria (antes do fator da comida).', 0, 100000),
      padariaPorMembro: n('Insumo da padaria por membro (antes do fator).', 0, 10000),
      outrosMinimo: n('Insumo mínimo de fábrica e ateliê.', 0, 100000),
      outrosPorMembro: n('Insumo de fábrica e ateliê por membro.', 0, 10000),
    }),
    margemProdutor: g('Margem de quem vende matéria-prima (roça, pesca, garimpo, fazenda)', {
      margemTeto: n('Margem máxima absoluta.', 0, 20),
      margemMaximaBase: n('Margem máxima sem inflação.', 0, 20),
      margemMaximaInflacao: n('Margem máxima extra por ponto de índice de preços acima de 1.', 0, 20),
      indiceInflacaoAlta: n('Índice de preços a partir do qual a margem sobe mais rápido.', 0, 100),
      altaComInflacao: fracao('Alta da margem ao vender tudo, com inflação.'),
      altaNormal: fracao('Alta da margem ao vender tudo.'),
      sobraParaCortar: n('Sobra mínima para cortar a margem.', 0, 10000),
      taxaVendaRuim: fracao('Parte vendida abaixo da qual corta a margem.'),
      corteBase: fracao('Corte mínimo no preço quando sobra.'),
      corteExtraMaximo: fracao('Corte extra máximo quando sobra muito.'),
      corteSobreEncalhe: fracao('Corte extra por parte não vendida.'),
      margemMinima: n('Margem mínima.', -1, 10),
      custoMinimoFazenda: n('Custo mínimo da fazenda com equipe ao baixar o custo (antes do índice).', 0, 100),
      pesoCustoAntigo: fracao('Peso do custo antigo ao baixar o custo da fazenda.'),
      pesoCustoTrabalho: fracao('Peso do custo do trabalho ao baixar o custo da fazenda.'),
    }),
    margemFornecedor: g('Margem de padarias, fábricas e ateliês ao vender para lojas', {
      margemTeto: n('Margem máxima absoluta.', 0, 20),
      margemMaximaBase: n('Margem máxima sem inflação.', 0, 20),
      margemMaximaInflacao: n('Margem máxima extra por ponto de índice de preços acima de 1.', 0, 20),
      indiceInflacaoAlta: n('Índice de preços a partir do qual a margem sobe mais rápido.', 0, 100),
      altaComInflacao: fracao('Alta da margem ao vender tudo, com inflação.'),
      altaNormal: fracao('Alta da margem ao vender tudo.'),
      taxaVendaBoa: fracao('Parte vendida a partir da qual o encalhe diminui.'),
      sobraParaCortar: n('Sobra mínima para cortar a margem.', 0, 10000),
      corteBase: fracao('Corte mínimo no preço quando sobra.'),
      corteExtraMaximo: fracao('Corte extra máximo quando sobra muito.'),
      corteSobreEncalhe: fracao('Corte extra por parte não vendida.'),
      margemMinima: n('Margem mínima.', -1, 10),
      encalhePorMembro: n('Sobra por membro que conta como dia de encalhe.', 0, 1000),
      encalheTaxaVenda: fracao('Parte vendida abaixo da qual conta encalhe.'),
      padariaReposicaoMinima: n('Custo mínimo de reposição da padaria (antes do fator e do índice).', 0, 100),
      padariaInsumoPadrao: n('Custo de insumo assumido se a padaria não tem histórico (antes do fator e do índice).', 0, 100),
      padariaMaoDeObra: n('Mão de obra no custo de reposição da padaria (antes do fator e do índice).', 0, 100),
      padariaGatilhoReposicao: n('Custo acima da reposição a partir do qual a padaria baixa o custo.', 1, 10),
      padariaPesoCustoAntigo: fracao('Peso do custo antigo ao baixar.'),
      padariaPesoReposicao: fracao('Peso do custo de reposição ao baixar.'),
    }),
  }),
  varejo: g('Varejo: lojas e bancas vendendo para as famílias', {
    compra: g('Família comprando comida na loja', {
      comeColheitaSeDinheiroAbaixo: n('O agricultor come a própria colheita se tem menos dinheiro que tantas refeições.', 0, 100),
      estocarSobCongelamentoSeDinheiro: n('Sob congelamento, compra 2 refeições quem tem dinheiro para tantas pelo preço teto.', 0, 100),
      memoriaPrecoAntigo: fracao('Peso do preço que a pessoa aceitava ao lembrar o preço pago mais baixo.'),
      memoriaPrecoNovo: fracao('Peso do preço pago (mais baixo) na lembrança.'),
      tetoLanceMinimo: n('Teto mínimo do preço que aceita após ficar sem comida (antes do índice).', 0, 10000),
      tetoLanceCarteira: fracao('Teto do lance como parte do dinheiro, após ficar sem comida.'),
      altaLanceSemComida: n('Quanto o preço aceito sobe num dia sem conseguir comprar.', 1, 10),
      lanceCarteiraSemComida: fracao('Parte do dinheiro que passa a aceitar pagar após ficar sem comida.'),
    }),
    margem: g('Margem das lojas e bancas ao vender comida', {
      margemTeto: n('Margem máxima absoluta.', 0, 20),
      margemMaximaBase: n('Margem máxima sem inflação.', 0, 20),
      margemMaximaInflacao: n('Margem máxima extra por ponto de índice de preços acima de 1.', 0, 20),
      lanceCarteiraMedio: fracao('Parte do dinheiro usada para estimar o lance médio dos clientes.'),
      reposicaoMinima: n('Custo mínimo de reposição na loja (antes do índice).', 0, 100),
      reposicaoPadrao: n('Custo de reposição se não há preço de atacado (antes do índice).', 0, 100),
      lanceAcimaDoPreco: n('Lance médio sobre o preço a partir do qual a margem sobe mais.', 1, 10),
      altaComLanceAlto: fracao('Alta da margem ao esgotar com clientes dispostos a pagar mais.'),
      altaNormal: fracao('Alta da margem ao esgotar a prateleira.'),
      indiceInflacaoAlta: n('Índice de preços a partir do qual a margem sobe mais rápido.', 0, 100),
      altaComInflacao: fracao('Alta mínima da margem ao esgotar, com inflação.'),
      taxaVendaBoa: fracao('Parte vendida considerada boa.'),
      lanceMuitoAcima: n('Lance médio sobre o preço para ajustar a margem à inflação.', 1, 10),
      indiceAjusteMonetario: n('Índice de preços a partir do qual a margem acompanha a inflação.', 0, 100),
      ajusteMonetario: fracao('Alta da margem para acompanhar a inflação.'),
      sobraParaCortar: n('Sobra mínima na prateleira para cortar o preço.', 0, 10000),
      corteBase: fracao('Corte mínimo no preço quando sobra.'),
      corteExtraMaximo: fracao('Corte extra máximo quando sobra muito.'),
      corteSobreEncalhe: fracao('Corte extra por parte não vendida.'),
      margemMinima: n('Margem mínima.', -1, 10),
      sobraParaBaixarCusto: n('Sobra a partir da qual a loja baixa o custo contábil.', 0, 10000),
      gatilhoReposicao: n('Custo acima da reposição a partir do qual baixa o custo.', 1, 10),
      pesoCustoAntigo: fracao('Peso do custo antigo ao baixar.'),
      pesoReposicao: fracao('Peso do custo de reposição ao baixar.'),
      encalheSobra: n('Sobra que conta dia de encalhe da loja.', 0, 10000),
      encalheTaxaVenda: fracao('Parte vendida abaixo da qual conta encalhe.'),
    }),
    bens: g('Família comprando bens na loja', {
      reservaDiasMaxAssalariado: n('Máximo de dias de comida que o assalariado guarda antes de comprar bens.', 0, 365),
      reservaDiasFolga: n('Dias extras de comida além dos dias até o salário.', 0, 365),
      reservaDiasAutonomo: n('Dias de comida que o autônomo guarda antes de comprar bens.', 0, 365),
      folgaSobrePreco: n('Dinheiro sobre o preço do bem, além da reserva.', 1, 10),
    }),
  }),
  empresas: g('Empresas: ciclo do mês (salário, folha, dívidas, contratação)', {
    abertura: g('Abertura de empresas', {
      empresasMinimo: n('Número máximo de empresas, no mínimo.', 0, 10000),
      empresasPorHabitante: fracao('Número máximo de empresas por habitante.'),
      giganteFuncionarios: n('Funcionários para uma empresa contar como gigante (estimula concorrentes).', 0, 1000),
      giganteMargem: n('Margem para uma empresa contar como gigante.', 0, 10),
      juroCreditoDificil: fracao('Juro mensal a partir do qual o crédito não estimula abrir negócio.'),
      juroFaixa: n('Faixa de juro em que o crédito vai de fácil a difícil.', 0.001, 1),
      tentativasExtrasComCreditoFacil: n('Tentativas extras de abrir negócio por mês com crédito fácil.', 0, 100),
      diasSemAberturaSobrevivencia: n('No modo sobrevivência, dias sem abrir empresa no início.', 0, 3650),
      habilidadeParaSairDeGigante: n('Habilidade para deixar uma empresa gigante e abrir a própria.', 0, 100),
      ambicaoMinima: n('Ambição mínima para abrir negócio.', 0, 100),
      dinheiroMinimo: n('Dinheiro + poupança mínimos para abrir negócio.', 0, 100000),
      pesoDinheiro: n('Peso do dinheiro (junto da ambição) para escolher quem abre.', 0, 10),
      chanceComGigante: fracao('Chance mensal de abrir quando há gigante.'),
      chanceNormal: fracao('Chance mensal de abrir.'),
      mercadosMinimo: n('Número máximo de mercados, no mínimo.', 0, 100),
      transportadoraCargaAPeMes: n('Abre transportadora se tantas unidades foram a pé no mês.', 0, 100000),
      transportadoraOcupacao: fracao('Ou se as transportadoras estão mais ocupadas que isso.'),
      transportadoraPassageirosDia: n('Ou se há tantos passageiros por dia esperando ônibus.', 0, 10000),
      postoCarrosMinimo: n('Carros na ilha para abrir posto.', 0, 100000),
      postoCarrosPorPosto: n('Carros por posto.', 1, 100000),
      encalheMaximoSetor: n('Encalhe médio (dias) acima do qual ninguém abre no setor.', 0, 365),
      saquePoupancaMaximo: n('Saque máximo da poupança para abrir negócio.', 0, 1000000),
      dinheiroParaEscolherSetor: n('Dinheiro a partir do qual sorteia o setor entre os livres (senão o preferido).', 0, 1000000),
      sobraDonoAVista: n('Sobra que o dono quer depois de pagar à vista.', 0, 100000),
      entradaMinima: n('Entrada mínima do dono no negócio financiado.', 0, 100000),
      entradaSobreDinheiro: fracao('Entrada como parte do dinheiro do dono.'),
      topaJuroBase: n('Chance base de topar o financiamento (antes do juro).', 0, 10),
      topaJuroMinimo: fracao('Chance mínima de topar o financiamento.'),
      salarioPadraoSobrePiso: n('Salário médio assumido (sobre o piso) se ainda não há salário médio.', 0, 10),
      salarioSobreMedia: n('Salário inicial da empresa nova sobre a média.', 0, 10),
      precoFatorComGigante: n('Fator de preço da empresa nova quando há gigante (entra barata).', 0, 10),
      precoFatorNormal: n('Fator de preço da empresa nova.', 0, 10),
    }),
    habitantesPorEmpresa: g('Habitantes por empresa de cada setor (limite de empresas)', {
      padaria: n('Padaria.', 1, 100000),
      mercado: n('Mercado.', 1, 100000),
      fazenda_avancada: n('Fazenda.', 1, 100000),
      fabrica: n('Fábrica.', 1, 100000),
      luxo: n('Ateliê de luxo.', 1, 100000),
      construtora: n('Construtora.', 1, 100000),
      servicos: n('Prestadora de serviços.', 1, 100000),
      restaurante: n('Restaurante.', 1, 100000),
      transportadora: n('Transportadora (quando há carga ou passageiros).', 1, 100000),
      porto: n('Porto de pesca.', 1, 100000),
    }),
    custoAbertura: g('Custo para abrir empresa de cada setor', {
      fazenda_avancada: n('Fazenda.', 0, 1000000),
      mercado: n('Mercado.', 0, 1000000),
      padaria: n('Padaria.', 0, 1000000),
      fabrica: n('Fábrica.', 0, 1000000),
      construtora: n('Construtora.', 0, 1000000),
      servicos: n('Prestadora de serviços.', 0, 1000000),
      restaurante: n('Restaurante.', 0, 1000000),
      transportadora: n('Transportadora.', 0, 1000000),
      posto: n('Posto.', 0, 1000000),
      outros: n('Outros setores (ateliê de luxo).', 0, 1000000),
    }),
    vale: g('Vale de emergência quando falta comida (funcionário e dono)', {
      dinheiroCriticoRefeicoes: n('Recebe vale quem está sem comer e tem menos dinheiro que tantas refeições.', 0, 100),
      refeicoesFuncionario: n('Vale do funcionário, em refeições.', 0, 100),
      maximoSobreSalario: fracao('Vale máximo como parte do salário.'),
      maximoSobreCaixa: fracao('Vale máximo como parte do caixa da empresa.'),
      caixaMinimoDonoRefeicoes: n('Caixa mínimo (em refeições) para o dono sacar.', 0, 100),
      caixaFolgadoRefeicoes: n('Caixa (em refeições) a partir do qual o dono saca sem esperar o 2º dia de fome.', 0, 100),
      refeicoesDono: n('Saque do dono (ou aporte do Tesouro na estatal), em refeições.', 0, 100),
      saqueCaixaFolgado: fracao('Parte máxima do caixa que o dono saca com caixa folgado.'),
      saqueCaixaApertado: fracao('Parte máxima do caixa que o dono saca com caixa apertado.'),
    }),
    salario: g('Salários: piso e ajuste mensal', {
      corteComExcessoDeGente: fracao('Salário das vagas abertas quando sobra gente, sobre o anterior.'),
      disputaTetoSobreReceitaPorPessoa: n('Ao disputar gente: teto do salário como parte da receita por pessoa.', 0, 10),
      disputaTetoSobreCaixa: fracao('Ao disputar gente: teto do salário como parte do caixa.'),
      disputaDesempregoMaximoPct: n('Só disputa gente com salário maior se o desemprego (%) está abaixo disso.', 0, 100),
      disputaCaixaSalarios: n('Caixa mínimo (em salários) para disputar gente.', 0, 100),
      disputaAumentoMinimo: n('Aumento mínimo do salário ao disputar gente.', 0, 100000),
      disputaAumentoBase: n('Aumento ao disputar gente, sem sorteio.', 1, 10),
      disputaAumentoSorteio: fracao('Aumento extra sorteado.'),
      referencia: n('Salário de referência (antes da pressão monetária); o salário mínimo do modo fiscal é uma % dele.', 0, 100000),
      pisoAbsoluto: n('Salário mínimo de sobrevivência que nenhuma empresa paga abaixo.', 0, 100000),
      tetoSobreReceitaPorPessoa: n('Teto do salário-base como parte da receita por pessoa.', 0, 10),
      toleranciaAcimaDoTeto: n('Quanto o salário-base pode passar do teto antes de cortar.', 1, 10),
      diasEncalheParaCortar: n('Dias de encalhe que levam a cortar o salário-base.', 0, 365),
      caixaSozinhoSobreSalario: n('Empresa sem funcionários corta o salário-base se o caixa é menor que tantos salários.', 0, 100),
      corte: fracao('Salário-base depois do corte, sobre o anterior.'),
    }),
    dividas: g('Pagamento de dívidas da empresa', {
      caixaSobreJuroParaPagar: n('Caixa mínimo sobre o juro do mês para pagar o banco.', 0, 100),
      amortizacaoSobreCaixa: fracao('Parte do caixa usada para amortizar a dívida do banco.'),
      governoJuroSobreSelic: n('Juro do crédito do governo sobre a Selic.', 0, 10),
      governoAmortizacaoMes: fracao('Parte da dívida com o governo amortizada por mês.'),
      governoCaixaSobreParcela: n('Caixa mínimo sobre a parcela para pagar o governo.', 0, 100),
      governoSaldoDesprezivel: n('Dívida com o governo abaixo disso é perdoada.', 0, 1000),
    }),
    impostos: g('Limites dos impostos mensais da empresa', {
      lucroMaximoSobreCaixa: fracao('Imposto sobre o lucro, no máximo esta parte do caixa.'),
      cpmfMaximoSobreCaixa: fracao('CPMF, no máximo esta parte do caixa.'),
    }),
    valorMercado: g('Valor de mercado da empresa', {
      minimo: n('Valor mínimo.', 0, 1000000),
      mesesDeReceita: n('Meses de receita somados ao valor.', 0, 100),
      porFuncionario: n('Valor por funcionário.', 0, 100000),
    }),
    demissao: g('Demissão por encalhe ou carga de impostos', {
      diasEncalhe: n('Dias de encalhe a partir dos quais pode demitir.', 0, 365),
      receitaSobreFolha: n('Demite se a receita é menor que a folha vezes isso.', 0, 100),
      estoquePorMembro: n('Estoque por membro que, com imposto alto, leva a demitir.', 0, 1000),
      fracaoCortada: fracao('Parte da equipe demitida.'),
    }),
    emprestimoFolha: g('Empréstimo de emergência para pagar a folha', {
      mesesPrejuizoMaximo: n('Só pega quem teve menos meses de prejuízo que isso.', 0, 100),
      capacidadeBancoSobreFalta: n('O banco precisa poder emprestar esta parte do que falta.', 0, 10),
      pedidoSobreFalta: n('Pedido sobre o que falta para a folha.', 0, 10),
      prejuizoContado: n('Meses de prejuízo somados ao pegar o empréstimo.', 0, 10),
    }),
    falencia: g('Falência por dívida', {
      caixaMinimo: n('Caixa abaixo do qual a empresa endividada pode falir.', 0, 100000),
      mesesPrejuizo: n('Meses de prejuízo para falir.', 0, 100),
      estoqueMinimo: n('Estoque abaixo do qual pode falir.', 0, 100000),
      dinheiroDeixadoAoDono: n('Dinheiro que o banco deixa ao dono ao cobrar a dívida.', 0, 100000),
    }),
    zumbi: g('Fechamento da empresa zumbi (sem clientes)', {
      diasEncalhe: n('Dias de estoque parado para fechar.', 0, 3650),
      receitaSobreProLabore: n('Fecha se a receita é menor que o pró-labore vezes isso.', 0, 10),
    }),
    proLabore: g('Pró-labore do dono e reserva', {
      sobreMaiorSalario: n('Pró-labore sobre o maior salário da empresa.', 0, 10),
      sobreSalarioBase: n('Pró-labore mínimo sobre o salário-base.', 0, 10),
      reservaSozinhoSobreCaixa: fracao('Sem funcionários: reserva antes do pró-labore, parte do caixa.'),
      reservaSozinhoSobreSalario: n('Sem funcionários: reserva máxima em salários-base.', 0, 100),
      reservaEquipeSobreCaixa: fracao('Com equipe: reserva antes do pró-labore, parte do caixa.'),
      reservaEquipeSobreFolha: n('Com equipe: reserva máxima como parte da folha.', 0, 10),
      caixaMinimoParaPagar: n('Caixa livre mínimo para pagar o pró-labore.', 0, 100000),
      maximoSobreCaixaLivre: fracao('Pró-labore máximo como parte do caixa livre.'),
    }),
    reserva: g('Capital de giro e distribuição de lucro', {
      giroComercioMinimo: n('Capital de giro mínimo de mercado e padaria.', 0, 1000000),
      giroComercioRefeicoes: n('Capital de giro de mercado e padaria, em refeições.', 0, 10000),
      giroOutros: n('Capital de giro dos outros setores.', 0, 1000000),
      sobreFolha: n('Reserva operacional como parte da folha.', 0, 10),
      extraMaximo: n('Reserva extra máxima.', 0, 1000000),
      extraSobreSalario: n('Reserva extra como parte do salário-base.', 0, 10),
      folgaParaDistribuir: n('Caixa acima da reserva para distribuir lucro.', 0, 1000000),
      lucroDistribuido: fracao('Parte do excedente que vai para o dono (o resto é reinvestido).'),
    }),
    promocao: g('Promoção por mérito', {
      tetoSobreReceitaPorPessoa: n('Teto do salário do promovido como parte da receita por pessoa.', 0, 10),
      meritoMinimo: n('Esforço + habilidade mínimos para ser promovido.', 0, 200),
      aumento: n('Aumento do salário na promoção.', 1, 10),
      proLaboreSobrePromovido: n('Pró-labore mínimo sobre o salário do promovido.', 0, 10),
    }),
    administracao: g('Burocracia: custo administrativo e preço das empresas grandes', {
      funcionariosParaBurocracia: n('Funcionários a partir dos quais o custo administrativo cresce mais que proporcional.', 1, 1000),
      expoente: n('Expoente do custo administrativo.', 0, 10),
      custoMinimoPorUnidade: n('Custo administrativo mínimo por unidade.', 0, 10000),
      custoSobrePrecoRef: n('Custo administrativo por unidade sobre o preço de referência.', 0, 100),
      precoFatorMaximo: n('Fator de preço máximo das empresas grandes.', 0, 10),
      precoFatorAlta: fracao('Alta mensal do fator de preço das empresas grandes.'),
      custoPequenaPorFuncionario: n('Custo administrativo por funcionário nas empresas com 2 ou 3.', 0, 10000),
      precoFatorMinimo: n('Fator de preço mínimo das empresas pequenas.', 0, 10),
      precoFatorQueda: fracao('Queda mensal do fator de preço das empresas pequenas.'),
      caixaMinimoSobreSalario: n('Caixa mínimo (em salários-base) para pagar a administração.', 0, 100),
      maximoSobreCaixa: fracao('Custo administrativo pago, no máximo esta parte do caixa.'),
      prestadoresPagos: n('Pessoas que recebem o custo administrativo (prestadores de serviço).', 1, 100),
    }),
    mercadoTrabalho: g('Aposentadoria e saída do emprego', {
      desempregoExcessoPct: n('Desemprego (%) a partir do qual há gente sobrando e salários das vagas caem.', 0, 100),
      desempregadosSobreVagas: n('Também sobra gente se há mais desempregados que vagas vezes isso.', 0, 100),
      chanceEncontrarVagaBase: fracao('Chance mensal de um desempregado achar as vagas, sem sorte.'),
      chanceEncontrarVagaSorte: fracao('Chance extra com sorte máxima.'),
      autonomoQuerSobreRenda: n('O autônomo quer um salário acima da renda dele vezes isso.', 0, 10),
      autonomoMesmaProfissao: n('Aceita um pouco menos (sobre o que quer) em vaga da mesma profissão ou se ganha pouco.', 0, 10),
      autonomoOutraProfissao: n('Para mudar de profissão quer um pouco mais.', 0, 10),
      preferenciaDesempregado: n('Pontos de preferência de quem está desempregado na fila de contratação.', 0, 1000),
      pesoSorte: n('Peso da sorte na fila de contratação.', 0, 10),
      pesoHabilidade: n('Peso da habilidade na fila de contratação.', 0, 10),
      pesoAcaso: n('Pontos sorteados na fila de contratação.', 0, 1000),
      habilidadeOperario: n('Habilidade mínima para entrar como operário (senão aprendiz).', 0, 100),
      adiantamentoSeRefeicoesAbaixo: n('Contratado com menos dinheiro que tantas refeições recebe adiantamento.', 0, 1000),
      adiantamentoCaixaSalarios: n('Caixa mínimo (em salários) para dar adiantamento.', 0, 100),
      adiantamentoSobreSalario: fracao('Adiantamento máximo como parte do salário.'),
      adiantamentoSobreCaixa: fracao('Adiantamento máximo como parte do caixa.'),
      adiantamentoMinimo: n('Adiantamento mínimo.', 0, 100000),
      trocaDeEmpregoSobreSalario: n('Troca de emprego por salário acima do atual vezes isso.', 1, 10),
      aposentaSePensaoRepoe: n('Aposenta quando a pensão repõe esta parte da renda do trabalho.', 0, 10),
      beneficioSobreSalarioParaSair: n('Deixa o emprego se os benefícios passam do salário vezes isso.', 0, 10),
      chanceSairPorBeneficio: fracao('Chance de deixar o emprego nesse caso.'),
      artesaoBeneficioSobrePiso: n('Artesão com benefício abaixo desta parte do piso busca emprego.', 0, 10),
      artesaoRendaSobrePiso: n('Artesão com renda abaixo desta parte do piso busca emprego.', 0, 10),
      artesaoChanceBuscarEmprego: fracao('Chance mensal de o artesão pobre buscar emprego.'),
    }),
    contratacao: g('Crédito e contratação', {
      cargaLucroMaxima: fracao('Carga sobre o lucro acima da qual a empresa não cresce.'),
      diasEncalheMaximo: n('Dias de encalhe acima dos quais não cresce.', 0, 365),
      receitaMinimaSobreSalario: n('Receita mínima (em salários-base) para crescer.', 0, 100),
      receitaPorFuncionarioSobreSalario: n('Receita por funcionário (em salários-base) para crescer.', 0, 100),
      ocupacaoParaContratar: fracao('Ocupação da agenda (serviço) a partir da qual contrata.'),
      estoqueZeradoPorMembro: n('Estoque por membro considerado zerado (bens vendendo tudo).', 0, 1000),
      mesesPrejuizoMaximoCredito: n('Meses de prejuízo acima dos quais não pega crédito.', 0, 100),
      dividaMaximaSalarios: n('Dívida máxima em salários-base para pegar crédito.', 0, 1000),
      dividaMaximaReceitas: n('Dívida máxima em receitas mensais para pegar crédito.', 0, 1000),
      vagasMaximasPorMes: n('Vagas abertas por mês no máximo.', 0, 100),
      folgaPorFuncionarioNovo: n('Clientes por funcionário novo sobre os atendimentos diários.', 0, 10),
      creditoDemandaBase: n('Chance base de pegar crédito com fila de clientes (antes do juro).', 0, 10),
      sensibilidadeJuro: n('Quanto o juro mensal reduz a chance de pegar crédito.', 0, 1000),
      creditoDemandaMinimo: fracao('Chance mínima de pegar crédito com fila.'),
      creditoDemandaMaximo: fracao('Chance máxima de pegar crédito com fila.'),
      custoPorPessoaSobreSalario: n('Custo de cada pessoa sobre o salário-base (com encargos e folga).', 0, 10),
      mesesExtrasPorVaga: n('Salários extras por vaga nova no pedido de crédito.', 0, 100),
      pedidoMinimo: n('Pedido de crédito mínimo.', 0, 100000),
      expansaoCaixaMaximoSalarios: n('Pede crédito para crescer quem tem menos caixa que tantos salários.', 0, 100),
      expansaoDividaSobreValor: n('Dívida máxima sobre o valor de mercado para crescer.', 0, 10),
      expansaoBase: n('Chance base de crédito para crescer (antes do juro).', 0, 10),
      expansaoMaximo: fracao('Chance máxima de crédito para crescer.'),
      expansaoPedidoSalarios: n('Pedido de crédito para crescer, em salários-base.', 0, 100),
      caixaParaContratarSalarios: n('Caixa mínimo (em salários-base) para abrir vagas.', 0, 100),
      custoMinimoPorPessoa: n('Custo mínimo por pessoa ao calcular a equipe-alvo.', 0, 100000),
      equipeMinimaPelaReceita: n('Equipe mínima permitida pela receita.', 0, 1000),
      receitaPorPessoaSobreSalario: n('Receita por pessoa (em salários-base) ao calcular a equipe-alvo.', 0, 100),
      dispensaReceitaSobreFolha: n('Sem crescer, dispensa 1 se a receita é menor que a folha vezes isso.', 0, 10),
    }),
  }),
  saude: g('Saúde: doenças, surtos e tratamento', {
    fatorTrabalho: g('Quanto o doente trabalha, por gravidade (1 = normal)', {
      leve: fracao('Doença leve.'),
      moderada: fracao('Doença moderada.'),
      grave: fracao('Doença grave.'),
    }),
    alvo: g('Para onde a saúde de cada um caminha (0 a 100)', {
      fomePorDia: n('Queda por dia sem comer.', 0, 100),
      fomeMaxima: n('Queda máxima por fome.', 0, 100),
      semCasaBase: n('Queda inicial por estar sem casa.', 0, 100),
      semCasaPorDia: n('Queda extra por dia sem casa.', 0, 10),
      semCasaMaxima: n('Queda máxima por falta de casa.', 0, 100),
      idadeInicioQueda: n('Idade (anos) em que a velhice começa a pesar.', 0, 120),
      idadePorAno: n('Queda por ano acima disso.', 0, 10),
      idadeMaxima: n('Queda máxima por idade.', 0, 100),
      minimo: n('Saúde mínima.', 0, 100),
    }),
    tratamento: g('Tratamento pago do próprio bolso', {
      precoComidaPadrao: n('Preço da comida assumido se ainda não há preço médio.', 0, 1000),
      refeicoesPorDia: n('Refeições por dia no cálculo do preço.', 0, 100),
      dias: n('Dias de comida no cálculo do preço.', 0, 100),
    }),
    doenca: g('Como uma doença aparece', {
      saudeBaixa: n('Saúde abaixo da qual a doença costuma ser pior.', 0, 100),
      graveSaudeBaixa: fracao('Chance de ser grave com saúde baixa.'),
      graveNormal: fracao('Chance de ser grave com saúde normal.'),
      moderadaSaudeBaixa: fracao('Chance de ser moderada com saúde baixa.'),
      moderadaNormal: fracao('Chance de ser moderada com saúde normal.'),
      quedaPorGravidade: n('Queda do alvo de saúde por nível de gravidade.', 0, 100),
      chancePiorar: fracao('Chance diária de a doença moderada sem tratamento virar grave.'),
    }),
    duracao: g('Duração da doença em dias', {
      leveBase: n('Leve: mínimo.', 0, 365),
      leveSorteio: n('Leve: dias sorteados a mais.', 0, 365),
      moderadaBase: n('Moderada: mínimo.', 0, 365),
      moderadaSorteio: n('Moderada: dias sorteados a mais.', 0, 365),
      graveBase: n('Grave: mínimo.', 0, 365),
      graveSorteio: n('Grave: dias sorteados a mais.', 0, 365),
    }),
    geral: g('Geral', {
      investimentoParaCoberturaTotalPct: n('Investimento em saúde (% do orçamento) que dá cobertura total.', 1, 100),
      investimentoEducacaoCheioPct: n('Investimento em educação (%) que dá o efeito máximo na saúde.', 1, 100),
      velocidadeSaude: fracao('Velocidade com que a saúde caminha para o alvo.'),
      velocidadeSaudeComCobertura: fracao('Velocidade extra com cobertura total.'),
      imunidadeDias: n('Dias de imunidade depois de curado.', 0, 3650),
      penalidadePorGravidade: n('Perda de satisfação por nível de gravidade.', 0, 100),
      penalidadeTratado: fracao('Parte da perda de satisfação que resta com tratamento.'),
    }),
    mortalidade: g('Morte por doença', {
      idosoAcimaDeAnos: n('Idade (anos) acima da qual a doença é mais letal.', 0, 120),
      fatorIdoso: n('Quanto a letalidade sobe para idosos.', 1, 100),
      fragilidadeBase: n('Fragilidade com saúde cheia.', 0, 10),
      fragilidadePorSaude: n('Fragilidade extra com saúde zero.', 0, 10),
      fatorTratado: fracao('Quanto a letalidade cai com tratamento.'),
    }),
    mortalidadePorDia: g('Chance diária de morrer, por gravidade', {
      leve: fracao('Doença leve.'),
      moderada: fracao('Doença moderada.'),
      grave: fracao('Doença grave.'),
    }),
    risco: g('Chance de ter uma doença comum', {
      idadeInicio: n('Idade (anos) em que o risco começa a subir.', 0, 120),
      idadeFaixa: n('Anos para o risco dobrar depois disso.', 1, 200),
      porDia: fracao('Chance diária base.'),
      fragilidadeBase: n('Fator de saúde: sobe quando a saúde cai.', 0, 10),
      reducaoPorCobertura: fracao('Redução do risco com cobertura total de saúde.'),
      reducaoPorEducacao: fracao('Redução do risco com educação cheia.'),
    }),
    surto: g('Surtos contagiosos', {
      contagio: n('Contágio por fração de doentes.', 0, 10),
      reducaoPorCobertura: fracao('Redução do contágio com cobertura total.'),
      reducaoPorEducacao: fracao('Redução do contágio com educação cheia.'),
      fatorVariosDoentes: n('Aumento do contágio com mais de um doente.', 1, 100),
      multiplicador: n('Multiplicador final do contágio.', 0, 100),
      chanceMaxima: fracao('Chance máxima de contágio por dia.'),
      vulnerabilidadeBase: n('Vulnerabilidade com saúde cheia (soma 0,6 de folga).', 0, 10),
      vulnerabilidadePorSaude: n('Quanto a saúde reduz a vulnerabilidade.', 0, 10),
      populacaoMinima: n('População mínima para surgir surto.', 0, 100000),
      chanceNovoPorDia: fracao('Chance diária de novo surto.'),
      reducaoNovoPorCobertura: fracao('Redução da chance de novo surto com cobertura total.'),
      sementesBase: n('Primeiros doentes do surto (mínimo).', 0, 1000),
      sementesSorteio: n('Doentes sorteados a mais no início do surto.', 0, 1000),
      avisoACadaDias: n('Aviso do surto no registro a cada tantos dias.', 1, 365),
      avisoMinimo: n('Doentes mínimos para avisar.', 0, 100000),
      avisoFracao: fracao('Fração da população doente para avisar.'),
    }),
  }),
  crime: g('Crime e segurança', {
    penas: g('Penas por rigor', {
      branda: g('Pena branda', {
        dias: n('Dias de prisão.', 0, 3650),
        dissuasao: fracao('Fator da chance de roubar com esta pena (menor = mais dissuasão).'),
      }),
      media: g('Pena média', {
        dias: n('Dias de prisão.', 0, 3650),
        dissuasao: fracao('Fator da chance de roubar com esta pena (menor = mais dissuasão).'),
      }),
      dura: g('Pena dura', {
        dias: n('Dias de prisão.', 0, 3650),
        dissuasao: fracao('Fator da chance de roubar com esta pena (menor = mais dissuasão).'),
      }),
    }),
    satisfacao: g('Efeito do crime na satisfação', {
      diasVitima: n('Dias em que ser vítima pesa.', 0, 3650),
      penalidadeVitima: n('Perda de satisfação por ter sido vítima.', 0, 100),
      penalidadePorTaxa: n('Perda por crime por mil adultos.', 0, 10),
      penalidadeGeralMaxima: n('Perda máxima por insegurança geral.', 0, 100),
    }),
    propensao: g('Chance diária de alguém roubar', {
      base: fracao('Chance base.'),
      fomeBase: fracao('Acréscimo por passar fome.'),
      fomePorDia: fracao('Acréscimo por dia de fome.'),
      fomeDiasMaximos: n('Dias de fome que contam.', 0, 100),
      diasDesempregoParaPesar: n('Dias de desemprego a partir dos quais pesa.', 0, 3650),
      desemprego: fracao('Acréscimo por desemprego longo.'),
      satisfacaoBaixa: n('Satisfação abaixo da qual pesa.', 1, 100),
      insatisfacao: fracao('Acréscimo por insatisfação máxima.'),
      altruismoBase: n('Fator de altruísmo: sobe a chance de quem tem pouco.', 0, 10),
      altruismoPeso: n('Quanto o altruísmo reduz a chance.', 0, 10),
      reincidencia: n('Aumento da chance de quem já roubou.', 1, 100),
      reducaoPorEficacia: fracao('Redução da chance pela eficácia da polícia.'),
    }),
    custo: g('Custo da polícia e dos presos', {
      fatiaPibPolicia: fracao('Fatia do PIB que a polícia custa com 100% de investimento.'),
      presoSobreRendaMedia: n('Custo de um preso, como parte da renda média diária.', 0, 100),
    }),
    eficacia: g('Eficácia da polícia', {
      curva: n('Quanto rápido a eficácia sobe com a polícia.', 0, 100),
      pesoRepressao: n('Peso da repressão na eficácia.', 0, 10),
      maxima: fracao('Eficácia máxima.'),
      chancePegarBase: fracao('Chance de pegar o ladrão sem polícia.'),
      chancePegarComEficacia: fracao('Chance extra com eficácia máxima.'),
    }),
    roubo: g('Roubo', {
      vitimasObservadas: n('Pessoas que o ladrão observa antes de escolher a mais rica.', 1, 1000),
      dinheiroMinimoDaVitima: n('Dinheiro mínimo da vítima.', 0, 100000),
      fracaoMinima: fracao('Fração mínima do dinheiro da vítima roubada.'),
      fracaoSorteada: fracao('Fração sorteada a mais.'),
    }),
    onda: g('Aviso de onda de crimes', {
      minimo: n('Crimes mínimos num dia para avisar.', 0, 100000),
      fracaoAdultos: fracao('Fração dos adultos que vira onda.'),
      intervaloAvisoDias: n('Dias mínimos entre dois avisos.', 0, 3650),
    }),
  }),
  casais: g('Casais e casamento', {
    geral: g('Geral', {
      percentualQuerCasar: n('Percentual das pessoas que querem se casar (fixo por pessoa).', 0, 100),
      diasLutoSemCasar: n('Dias de viuvez antes de poder casar de novo.', 0, 3650),
      diasAposDivorcio: n('Dias depois do divórcio antes de casar de novo.', 0, 3650),
      moradoresMaximoCasa: n('Moradores máximos de uma casa para o cônjuge se mudar.', 1, 100),
      intervaloCasamentosDias: n('Os casamentos acontecem a cada tantos dias.', 1, 365),
      chanceCasarPorRodada: fracao('Chance de uma mulher disponível tentar casar a cada rodada.'),
      candidatosAvaliados: n('Pretendentes avaliados por tentativa.', 1, 1000),
      diferencaIdadeMaxima: n('Diferença máxima de idade (anos).', 0, 100),
      diferencaClasseMaxima: n('Diferença máxima de classe social.', 0, 10),
      pesoAltruismo: n('Peso da diferença de altruísmo na escolha.', 0, 10),
      pesoClasse: n('Peso da diferença de classe na escolha.', 0, 100),
      intervaloMensalDias: n('Ajuda e separações acontecem a cada tantos dias.', 1, 365),
      anosViuvoContado: n('Anos em que o viúvo conta nas estatísticas.', 0, 100),
    }),
    satisfacao: g('Efeito na satisfação', {
      bonusCasado: n('Bem-estar de ser casado.', 0, 100),
      diasLuto: n('Duração do luto em dias.', 1, 3650),
      lutoInicial: n('Perda de satisfação no início do luto.', 0, 100),
    }),
    cartorio: g('Cartório e festa', {
      fracaoDinheiro: fracao('Parte do dinheiro de cada um paga ao Estado.'),
      maximo: n('Valor máximo pago por pessoa.', 0, 100000),
    }),
    ajuda: g('Ajuda entre cônjuges (mensal)', {
      precoComidaPadrao: n('Preço da comida assumido se ainda não há preço médio.', 0, 1000),
      refeicoesDoPobre: n('O cônjuge ajuda se o outro tem menos dinheiro que tantas refeições.', 0, 1000),
      fracaoDaDiferenca: fracao('Parte da diferença de dinheiro que passa ao cônjuge pobre.'),
    }),
    separacao: g('Separação', {
      chanceBase: fracao('Chance mensal de separação.'),
      estresseFome: fracao('Acréscimo se alguém do casal passa fome.'),
      satisfacaoBaixa: n('Satisfação média abaixo da qual o casal sofre estresse.', 0, 100),
      estresseInsatisfacao: fracao('Acréscimo por insatisfação (com dinâmica social ligada).'),
    }),
    log: g('Avisos no registro', {
      casamentosSempre: n('Primeiros casamentos que viram aviso.', 0, 1000),
      casamentosACada: n('Depois, um aviso a cada tantos casamentos.', 1, 1000),
      divorciosSempre: n('Primeiros divórcios que viram aviso.', 0, 1000),
    }),
  }),
  social: g('Dinâmica social: satisfação, protestos, greves e revolta', {
    geral: g('Geral', {
      satisfacaoBase: n('Satisfação de quem não tem nada a favor nem contra.', 0, 100),
      velocidadeSatisfacao: fracao('Velocidade com que a satisfação caminha para o alvo.'),
    }),
    itens: g('De onde vem a satisfação', {
      fomePorDia: n('Perda por dia sem comer.', 0, 100),
      fomeMaxima: n('Perda máxima por fome.', 0, 100),
      desempregoBase: n('Perda inicial por desemprego.', 0, 100),
      desempregoPorDia: n('Perda extra por dia desempregado.', 0, 10),
      desempregoMaximo: n('Perda máxima por desemprego.', 0, 100),
      desempregoComBeneficio: fracao('Parte da perda que resta com benefício social.'),
      semCasaBase: n('Perda inicial por falta de moradia.', 0, 100),
      semCasaPorDia: n('Perda extra por dia sem casa.', 0, 10),
      semCasaMaximo: n('Perda máxima por falta de moradia.', 0, 100),
      cargaTolerada: fracao('Carga de impostos (parte do PIB) tolerada sem perda.'),
      cargaPeso: n('Perda por ponto de carga acima do tolerado.', 0, 1000),
      cargaMaximo: n('Perda máxima por impostos.', 0, 100),
      inflacaoTolerada: n('Inflação em 12 meses (%) tolerada.', 0, 1000),
      inflacaoPeso: n('Perda por ponto de inflação acima do tolerado.', 0, 100),
      inflacaoMaximo: n('Perda máxima por inflação.', 0, 100),
      lazerNeutro: n('Barra de lazer neutra.', 0, 100),
      lazerPeso: n('Efeito de cada ponto de lazer acima ou abaixo do neutro.', 0, 10),
      desigualdadePeso: n('Perda por desigualdade (Gini) dos mais pobres.', 0, 1000),
      desigualdadeAmbicaoBase: n('Sensibilidade à desigualdade sem ambição.', 0, 10),
      desigualdadeAmbicaoPorPonto: n('Pontos de ambição para dobrar a sensibilidade.', 1, 10000),
      desigualdadeBonusRicos: n('Bônus de satisfação dos mais ricos.', 0, 100),
      saudeMaximo: n('Ganho máximo por investimento em saúde.', 0, 100),
      saudePeso: n('Ganho por ponto de investimento em saúde.', 0, 10),
      educacaoMaximo: n('Ganho máximo por investimento em educação.', 0, 100),
      educacaoPeso: n('Ganho por ponto de investimento em educação.', 0, 10),
      repressaoPeso: n('Perda por ponto de repressão.', 0, 10),
      barraNeutra: n('Barra de conforto da casa e de bens considerada neutra.', 0, 100),
      casaPeso: n('Efeito de cada ponto de conforto da casa.', 0, 10),
      bensPeso: n('Efeito de cada ponto de roupas e bens.', 0, 10),
      altruismoNeutro: n('Altruísmo neutro.', 0, 100),
      temperamentoPeso: n('Efeito do temperamento (altruísmo).', 0, 10),
    }),
    protesto: g('Protestos', {
      fatorTrabalho: fracao('Quanto trabalha quem está protestando.'),
      limite: n('Satisfação abaixo da qual a pessoa pode protestar.', 1, 100),
      expoente: n('Expoente da chance de protestar.', 0, 10),
      chanceMaxima: fracao('Chance diária máxima de protestar.'),
      reducaoPorRepressao: fracao('Redução da chance com repressão total.'),
      diasBase: n('Dias de protesto (mínimo).', 0, 365),
      diasSorteio: n('Dias de protesto sorteados a mais.', 0, 365),
    }),
    greve: g('Greves', {
      intervaloDias: n('As greves são avaliadas a cada tantos dias.', 1, 365),
      carenciaDias: n('Dias mínimos entre duas greves na mesma empresa.', 0, 3650),
      equipeMinima: n('Funcionários mínimos para haver greve.', 1, 1000),
      fracaoProtestando: fracao('Parte da equipe protestando que leva à greve.'),
      satisfacaoMedia: n('Satisfação média abaixo da qual pode haver greve.', 0, 100),
      chanceInsatisfacao: fracao('Chance de greve por insatisfação média.'),
      diasBase: n('Dias de greve (mínimo).', 0, 365),
      diasSorteio: n('Dias de greve sorteados a mais.', 0, 365),
    }),
    emigracao: g('Emigração por desespero', {
      satisfacaoMuitoBaixa: n('Satisfação abaixo da qual conta dia de desespero.', 0, 100),
      recuperacaoPorDia: n('Dias de desespero perdidos por dia de alívio.', 0, 100),
      diasParaEmigrar: n('Dias de desespero para poder emigrar.', 0, 3650),
      chancePorDia: fracao('Chance diária de emigrar.'),
    }),
    tensao: g('Tensão do povo', {
      satisfacaoInsatisfeito: n('Satisfação abaixo da qual a pessoa conta como insatisfeita.', 0, 100),
      pesoInsatisfacao: fracao('Peso da insatisfação na tensão.'),
      insatisfacaoCheia: n('Fração de insatisfeitos que dá tensão cheia.', 0.01, 1),
      pesoProtesto: fracao('Peso dos protestos na tensão.'),
      protestoCheio: n('Fração protestando que dá tensão cheia.', 0.01, 1),
      velocidade: fracao('Velocidade com que a tensão caminha para o alvo.'),
    }),
    revolta: g('Revolta popular', {
      tensao: fracao('Tensão a partir da qual os dias contam para a revolta.'),
      diasDeTensao: n('Dias seguidos de tensão alta para haver revolta.', 1, 365),
      carenciaDias: n('Dias mínimos entre duas revoltas.', 0, 3650),
      adultosMinimos: n('Adultos mínimos para haver revolta.', 1, 100000),
    }),
    revoltaCeder: g('Revolta: o governo cede', {
      fracaoCaixa: fracao('Parte do caixa distribuída.'),
      maximoPorAdulto: n('Distribuição máxima por adulto.', 0, 100000),
      minimoPorAdulto: n('Distribuição mínima por adulto para valer a pena.', 0, 100000),
      ganhoSatisfacao: n('Ganho de satisfação.', 0, 100),
      tensaoDepois: fracao('Tensão depois de ceder.'),
      ganhoSemCaixa: n('Ganho de satisfação quando o caixa está vazio.', 0, 100),
    }),
    revoltaReprimir: g('Revolta: o governo reprime', {
      diasSupressao: n('Dias de protestos e greves proibidos.', 0, 3650),
      perdaSatisfacao: n('Perda de satisfação.', 0, 100),
    }),
    revoltaDeixarCair: g('Revolta: o governo cai', {
      ganhoSatisfacao: n('Ganho de satisfação com o novo governo.', 0, 100),
    }),
  }),
  vida: g('Vida: obra da casa, fome, herança, nascimentos e imigração', {
    subsistencia: g('Feira, caça e coleta', {
      recomposicaoNaturezaMes: fracao('Parte da natureza que se recompõe por dia.'),
      feiraEstoqueParaVender: n('Grãos ou peixe a partir dos quais o produtor vende na feira.', 0, 10000),
      feiraEstoqueReservado: n('Estoque que o produtor guarda sem vender.', 0, 10000),
      feiraComidaDoComprador: n('Quem tem menos comida que isso procura a feira.', 0, 100),
      feiraDinheiroMinimo: n('Dinheiro mínimo para comprar na feira.', 0, 1000),
      coletaComidaMaxima: n('Quem tem menos comida que isso sai para coletar.', 0, 100),
      coletaEstoqueDispensa: n('Agricultor ou pescador com este estoque não coleta.', 0, 10000),
      coletaBase: n('Comida coletada por dia, sem esforço nem habilidade.', 0, 100),
      coletaEsforcoPorPonto: n('Pontos de esforço para +1 de coleta.', 1, 100000),
      coletaHabilidadePorPonto: n('Pontos de habilidade para +1 de coleta.', 1, 100000),
      coletaFator: n('Fator da coleta.', 0, 100),
      coletaMataEsgotada: fracao('Fartura da natureza abaixo da qual a mata está esgotada.'),
    }),
    capital: g('Impaciência e desconto pessoal', {
      descontoPiso: fracao('Taxa de desconto mensal de quem é paciente.'),
      descontoCurva: fracao('Taxa de desconto extra de quem é impaciente.'),
    }),
    impaciencia: g('Impaciência assumida em saves antigos', {
      base: n('Impaciência mínima.', 0, 100),
      faixa: n('Faixa que o id acrescenta.', 1, 100),
    }),
    fecundidade: g('Quantos filhos cada mulher quer ter', {
      escassezCrisePct: n('Escassez de comida (%) a partir da qual há crise.', 0, 100),
      escassezCriseCongeladoPct: n('Escassez (%) que já é crise com preços congelados.', 0, 100),
      precoRealAlto: n('Preço real da comida a partir do qual há crise.', 0, 1000),
      baseHabilidadeAlta: n('Habilidade a partir da qual a mulher da base tem poucos filhos.', 0, 100),
      baseAltaMinimo: n('Filhos desejados: mínimo.', 0, 20),
      baseAltaVariacao: n('Filhos: variação individual.', 0, 20),
      baseHabilidadeMedia: n('Habilidade a partir da qual a fecundidade começa a cair.', 0, 100),
      baseFaixaHabilidade: n('Pontos de habilidade até a queda completa.', 1, 100),
      baseMediaInicio: n('Filhos desejados no início da faixa.', 0, 20),
      baseMediaQueda: n('Queda ao longo da faixa.', 0, 20),
      baseMediaVariacao: n('Variação individual.', 0, 20),
      baseHabilidadeBaixa: n('Habilidade abaixo da qual a base tem muitos filhos.', 0, 100),
      baseCriseMinimo: n('Filhos desejados na crise ou com pouca instrução: mínimo.', 0, 20),
      baseCriseVariacao: n('Variação individual.', 0, 20),
      basePadraoMinimo: n('Filhos desejados padrão da base: mínimo.', 0, 20),
      basePadraoVariacao: n('Variação individual.', 0, 20),
      dinastiaMinimo: n('Filhos desejados nas dinastias da elite: mínimo.', 0, 20),
      dinastiaVariacao: n('Variação individual.', 0, 20),
      focadoSemFilhosAte: fracao('Elite focada: abaixo desta variação individual não tem filhos.'),
      classeMediaMinimo: n('Filhos desejados da classe trabalhadora e média: mínimo.', 0, 20),
      classeMediaEsforco: n('Redução por esforço no trabalho.', 0, 20),
      classeMediaVariacao: n('Variação individual.', 0, 20),
    }),
    congelamento: g('Viabilidade do comércio sob congelamento', {
      razaoInicio: n('Razão teto/custo abaixo da qual o comércio para de repor.', 0, 10),
      razaoFaixa: n('Faixa da razão até a viabilidade total.', 0.01, 10),
    }),
    salarioReferencia: g('Salário de referência do setor privado', {
      pisoComDados: n('Piso do salário de referência quando há assalariados.', 0, 100000),
      pisoSemDados: n('Piso do salário de referência sem assalariados.', 0, 100000),
      padrao: n('Salário de referência sem assalariados (antes do índice).', 0, 100000),
      indiceMinimo: n('Índice monetário mínimo usado.', 0, 10),
    }),
    casas: g('Obra da casa própria', {
      folgaComidaRefeicoes: n('Dinheiro de reserva para comida (em refeições) depois da obra.', 0, 1000),
    }),
    casaNivel1: g('Obra da casa: de nível 0 para 1', {
      dinheiroMinimo: n('Dinheiro + poupança a partir do qual o dono faz a obra.', 0, 1000000),
      classeMinima: n('Ou classe social mínima (0 = base ... 4 = magnatas) que dispensa o dinheiro mínimo.', 0, 10),
      custo: n('Custo da obra.', 0, 1000000),
      chancePorDia: fracao('Chance diária de fazer a obra quando pode.'),
    }),
    casaNivel2: g('Obra da casa: de nível 1 para 2', {
      dinheiroMinimo: n('Dinheiro + poupança a partir do qual o dono faz a obra.', 0, 1000000),
      classeMinima: n('Ou classe social mínima (0 = base ... 4 = magnatas) que dispensa o dinheiro mínimo.', 0, 10),
      custo: n('Custo da obra.', 0, 1000000),
      chancePorDia: fracao('Chance diária de fazer a obra quando pode.'),
    }),
    casaNivel3: g('Obra da casa: de nível 2 para 3', {
      dinheiroMinimo: n('Dinheiro + poupança a partir do qual o dono faz a obra.', 0, 1000000),
      classeMinima: n('Ou classe social mínima (0 = base ... 4 = magnatas) que dispensa o dinheiro mínimo.', 0, 10),
      custo: n('Custo da obra.', 0, 1000000),
      chancePorDia: fracao('Chance diária de fazer a obra quando pode.'),
    }),
    fome: g('Fome, ajuda e morte por inanição', {
      consumoCrianca: n('Comida por dia de uma criança.', 0, 10),
      consumoAdulto: n('Comida por dia de um adulto.', 0, 10),
      folgaPaoEmergencia: n('Dinheiro sobre o preço do pão para a compra de emergência.', 1, 10),
      paiComidaMinima: n('Comida mínima de um dos pais para alimentar o filho.', 0, 100),
      vizinhoComidaMinima: n('Comida mínima de outra pessoa para alimentar a criança.', 0, 100),
      paiGraosMinimos: n('Grãos mínimos do pai agricultor para alimentar o filho.', 0, 1000),
      vizinhoGraosMinimos: n('Grãos mínimos de outro agricultor para alimentar a criança.', 0, 1000),
      folgaPaiComprar: n('Dinheiro do pai sobre o preço para comprar a comida do filho.', 1, 10),
      merendaInicioPct: n('Investimento em educação ou saúde (%) a partir do qual há merenda.', 0, 100),
      merendaFaixaPct: n('Pontos de investimento até merenda garantida.', 1, 100),
      autonomoSemRendaRefeicoes: n('Autônomo com menos dinheiro que tantas refeições recebe doação comunitária.', 0, 100),
      doadorGraosMinimos: n('Grãos mínimos de quem doa.', 0, 1000),
      postoChance: fracao('Chance máxima de o posto de saúde evitar a fome.'),
      postoInicioPct: n('Investimento em saúde (%) a partir do qual o posto ajuda.', 0, 100),
      postoFaixaPct: n('Pontos de investimento até o posto ajudar ao máximo.', 1, 100),
      diaExtraInicioPct: n('Investimento em saúde (%) a partir do qual se aguenta um dia a mais sem comer.', 0, 100),
      diaExtraFaixaPct: n('Pontos de investimento até a chance máxima do dia extra.', 1, 100),
      diasMaximos: n('Dias sem comer até morrer.', 1, 30),
      diasMaximosComSaude: n('Dias sem comer até morrer, com a sorte do dia extra.', 1, 30),
    }),
    heranca: g('Herança e leilão de empresas', {
      aliquotaMaxima: fracao('Alíquota máxima do imposto de herança no modo avançado.'),
      fracaoDaAliquotaGeral: fracao('Imposto de herança como parte da alíquota geral (modo simples).'),
      caixaMinimoEmpresa: n('Caixa mínimo para a empresa do falecido ir a leilão.', 0, 100000),
      caixaSobreSalario: n('Ou esta parte do salário-base.', 0, 100),
      mesesPrejuizoMaximo: n('Prejuízo máximo (em meses) para ir a leilão.', 0, 100),
      arrematanteDinheiroMinimo: n('Dinheiro mínimo do arrematante, além da reserva.', 0, 100000),
      arrematanteRefeicoesReserva: n('Reserva do arrematante, em refeições.', 0, 1000),
      lanceSobreDinheiro: fracao('Lance máximo como parte do dinheiro do arrematante.'),
      lanceMaximoMinimo: n('Lance máximo mínimo.', 0, 100000),
      lanceSobreValor: n('Lance máximo como parte do valor da empresa.', 0, 10),
      lanceMinimo: n('Lance mínimo para valer.', 0, 100000),
    }),
    populacao: g('Capacidade do território', {
      tetoAbsoluto: n('População máxima, por desempenho.', 1, 100000),
      tetoPorEscala: n('População máxima por escala do mundo.', 1, 100000),
      ocupacaoLotada: n('Ocupação a partir da qual está lotado.', 0, 2),
      fatorLotada: n('Fator de nascimentos quando lotado.', 0, 10),
      ocupacaoCheia: n('Ocupação a partir da qual está cheio.', 0, 2),
      fatorCheia: n('Fator de nascimentos quando cheio.', 0, 10),
      ocupacaoMedia: n('Ocupação a partir da qual está médio.', 0, 2),
      fatorMedia: n('Fator de nascimentos quando médio.', 0, 10),
      ocupacaoVazia: n('Ocupação abaixo da qual está vazio.', 0, 2),
      fatorVazia: n('Fator de nascimentos quando vazio.', 0, 10),
      fatorNormal: n('Fator de nascimentos nos outros casos.', 0, 10),
    }),
    nascimentos: g('Nascimentos', {
      filhosMaximos: n('Filhos máximos por mulher.', 0, 100),
      intervaloMinimoDias: n('Dias mínimos entre dois filhos.', 0, 3650),
      taxaAnualMaxima: fracao('Taxa anual máxima de filhos.'),
      escassezExtremaPct: n('Escassez (%) a partir da qual a fome extrema reduz nascimentos fora da base.', 0, 100),
      comidaExtrema: n('Comida da mãe abaixo da qual há fome extrema.', 0, 100),
      fatorFomeExtrema: fracao('Fator de nascimentos na fome extrema.'),
      fatorComConjuge: n('Fator de nascimentos para casal (casamentos ligados).', 0, 10),
      fatorSemConjuge: n('Fator de nascimentos sem cônjuge (casamentos ligados).', 0, 10),
      populacaoPequenaPorEscala: n('População (por escala) abaixo da qual a chance de nascimento tem piso.', 0, 100000),
      chanceMinimaPopulacaoPequena: fracao('Piso da chance mensal em população pequena.'),
      doteFracao: fracao('Parte do dinheiro de cada pai dada ao recém-nascido.'),
      doteMaximo: n('Dote máximo por pai.', 0, 100000),
      fracaoPescadores: fracao('Com porto, nasce pescador se a fração de pescadores está abaixo disto.'),
      fracaoFazendeiros: fracao('Nasce fazendeiro se a fração está abaixo disto.'),
      fracaoComerciantes: fracao('Nasce comerciante se a fração está abaixo disto.'),
      chanceFazendeiroDepois: fracao('Chance de nascer fazendeiro (senão artesão).'),
      variacaoPreferenciaTemporal: n('Variação sorteada da preferência temporal herdada dos pais.', 0, 100),
    }),
    imigracao: g('Imigração anti-extinção', {
      limiarMinimo: n('População mínima de segurança.', 0, 100000),
      limiarPorEscala: n('População de segurança por escala do mundo.', 0, 100000),
      intervaloDias: n('Dias mínimos entre duas levas.', 0, 3650),
      chegadasPorEscala: n('Imigrantes por escala do mundo.', 0, 10000),
      folgaAcimaDoLimiar: n('Imigrantes além do limiar.', 0, 1000),
      dinheiroMinimo: n('Dinheiro mínimo de cada imigrante.', 0, 100000),
      dinheiroSobrePerCapita: n('Dinheiro do imigrante sobre o per capita inicial.', 0, 100),
      esforcoBase: n('Esforço mínimo.', 0, 100),
      esforcoSorteio: n('Esforço sorteado a mais.', 0, 100),
      habilidadeBase: n('Habilidade mínima.', 0, 100),
      habilidadeSorteio: n('Habilidade sorteada a mais.', 0, 100),
      ambicaoBase: n('Ambição mínima.', 0, 100),
      ambicaoSorteio: n('Ambição sorteada a mais.', 0, 100),
      altruismoBase: n('Altruísmo mínimo.', 0, 100),
      altruismoSorteio: n('Altruísmo sorteado a mais.', 0, 100),
    }),
  }),
  mundo: g('Mundo: eleição, concurso, migração, orçamento público', {
    indice: g('Índice monetário e sinal de preço', {
      poupancaPeso: fracao('Quanto da poupança conta como dinheiro circulando.'),
      minimo: n('Índice monetário mínimo.', 0, 10),
      sinalAltaPrecoRazao: n('Preço da comida sobre o de equilíbrio a partir do qual o produtor sente a alta.', 1, 10),
    }),
    eleicao: g('Eleição de políticos', {
      chanceRenovar: fracao('Chance de um político sair numa eleição geral.'),
      pesoAmbicao: n('Peso da ambição na escolha de candidatos.', 0, 10),
      pesoSorte: n('Peso da sorte.', 0, 10),
      pesoHabilidade: n('Peso da habilidade.', 0, 10),
    }),
    concurso: g('Concurso público', {
      habilidadeMinima: n('Habilidade a partir da qual a pessoa se inscreve (salário público maior que o privado).', 0, 100),
      ambicaoMinima: n('Ambição a partir da qual se inscreve.', 0, 100),
      salarioSobreAtual: n('Se o salário público passa do atual vezes isso, se inscreve.', 0, 10),
      altruismoMinimo: n('Altruísmo a partir do qual se inscreve (salário público menor).', 0, 100),
      rendaAutonomaSobreSalario: n('Autônomo com renda abaixo desta parte do salário público se inscreve.', 0, 10),
      pesoHabilidade: n('Peso da habilidade na nota.', 0, 10),
      pesoSorte: n('Peso da sorte na nota.', 0, 10),
      pesoExtra: n('Peso da ambição (ou altruísmo) na nota.', 0, 10),
    }),
    migracao: g('Quem vai para a roça e o comércio', {
      escassezMinima: n('Pessoas sem comida na rodada que contam como escassez (mínimo).', 0, 1000),
      escassezFracao: fracao('Fração da população sem comida que conta como escassez.'),
      produtoresMinimos: fracao('Fração de produtores de comida abaixo da qual a comida é escassa (antes do fator).'),
      comerciantesMinimo: n('Comerciantes e mercados desejados, no mínimo.', 0, 1000),
      comerciantesFracao: fracao('Comerciantes e mercados desejados por habitante.'),
      diasDesempregoParaPlantar: n('Dias de desemprego para plantar por fome.', 0, 3650),
      dinheiroMinimoParaPlantar: n('Dinheiro abaixo do qual a fome leva a plantar (mínimo).', 0, 100000),
      refeicoesParaPlantar: n('Ou tantas refeições.', 0, 100),
    }),
    garimpo: g('Garimpeiros', {
      minimoDeGarimpeiros: n('Garimpeiros desejados, no mínimo.', 0, 1000),
      fracaoMinima: fracao('Fração mínima da população.'),
      maximoDeGarimpeiros: n('Garimpeiros desejados, no máximo (piso).', 0, 1000),
      fracaoMaxima: fracao('Fração máxima da população.'),
    }),
    apoioInfantil: g('Apoio às crianças sem comida', {
      provedorRefeicoes: n('Adulto com dinheiro acima de tantas refeições pode ajudar crianças.', 0, 100),
      comidaDaCrianca: n('Criança com menos comida que isso precisa de ajuda.', 0, 10),
      paiComidaMinima: n('Comida mínima do pai para repassar à criança.', 0, 100),
      repasse: n('Comida repassada pelo pai.', 0, 10),
      paiGraosMinimos: n('Grãos mínimos do pai agricultor.', 0, 1000),
      alvoMinimo: n('Dinheiro mínimo que a criança deve ter.', 0, 100000),
      alvoRefeicoes: n('Ou tantas refeições.', 0, 100),
      faltanteMinimo: n('Falta mínima para valer a ajuda.', 0, 100),
      folgaPaiRefeicoes: n('Folga do pai (em refeições) depois de ajudar.', 0, 100),
      mesadaFracao: fracao('Parte do dinheiro de um benfeitor dada à criança.'),
      mesadaMinima: n('Ajuda mínima.', 0, 100),
    }),
    ouro: g('Liquidez e procura por ouro', {
      dinheiroEscasso: n('Dinheiro por pessoa (sobre o inicial) abaixo do qual a liquidez é escassa.', 0, 10),
      fatorEscasso: n('Fator do ouro com dinheiro escasso.', 0, 10),
      dinheiroFarto: n('Dinheiro por pessoa acima do qual o ouro não tem procura.', 0, 10),
      dinheiroNormal: n('Dinheiro por pessoa acima do qual há folga.', 0, 10),
      fatorFolgado: n('Fator do ouro com folga.', 0, 10),
      fatorNormal: n('Fator do ouro normal.', 0, 10),
    }),
    producao: g('Custo do trabalho e urgência da produção', {
      custoTrabalhoMaximo: n('Custo do trabalho primário, máximo (antes do índice).', 0, 100),
      custoTrabalhoMinimo: n('Custo do trabalho primário, mínimo (antes do índice).', 0, 100),
      salarioReferenciaPadrao: n('Salário de referência assumido se ainda não há um.', 0, 100000),
      custoTrabalhoSobreSalarioDia: n('Custo do trabalho primário sobre o salário diário.', 0, 10),
      urgenciaOferta: n('Quanto as padarias aceleram quando há escassez ou preço alto.', 1, 10),
      toleranciaMar: n('Barcos por limite do mar até a pesca render menos.', 1, 10),
    }),
    orcamento: g('Orçamento público', {
      retornoObrasBase: fracao('Parte da sobra do caixa que vira obras automáticas, sem imposto.'),
      retornoObrasQuedaComImposto: fracao('Queda dessa parte com imposto alto.'),
      impostoInicioPct: n('Alíquota (%) a partir da qual as obras automáticas diminuem.', 0, 100),
      impostoFaixaPct: n('Pontos de alíquota até a queda máxima.', 1, 100),
      tetoDividaMinimo: n('Teto da dívida pública, no mínimo.', 0, 1000000000),
      tetoDividaMeses: n('Teto da dívida em meses de arrecadação.', 0, 1000),
      tetoDividaSemArrecadacaoMinimo: n('Teto da dívida sem arrecadação, no mínimo.', 0, 1000000000),
      tetoDividaSemArrecadacaoFracao: n('Teto da dívida sem arrecadação, como parte do dinheiro circulando.', 0, 100),
      expoenteEscalaNominal: n('Expoente com que o gasto público acompanha a inflação.', 0, 2),
      saudePorHabitante: n('Gasto em saúde por habitante com 100% de investimento.', 0, 100000),
      educacaoPorHabitante: n('Gasto em educação por habitante com 100% de investimento.', 0, 100000),
      educacaoGanhoBase: n('Ganho de habilidade dos jovens da base com 100% de educação.', 0, 100),
      educacaoGanhoOutros: n('Ganho de habilidade dos outros jovens com 100% de educação.', 0, 100),
      habilidadeMaximaEducacao: n('Habilidade máxima que a educação alcança.', 0, 100),
      amortizacaoDaSobra: fracao('Parte do caixa que amortiza a dívida pública.'),
      caixaMinimoObras: n('Caixa mínimo para obras automáticas do mês.', 0, 1000000),
      obraMinima: n('Obra automática mínima.', 0, 1000000),
      contratadosPorEscala: n('Pessoas contratadas pelas obras do mês, por escala do mundo.', 0, 100000),
      caixaMinimoObrasDiarias: n('Caixa mínimo para as obras diárias.', 0, 1000000),
      obrasDiariasImpostoMaximoPct: n('Alíquota (%) a partir da qual não há obras diárias.', 0, 100),
      obrasDiariasImpostoFaixaPct: n('Pontos de alíquota até as obras diárias cessarem.', 1, 100),
      obrasDiariasFracao: fracao('Parte do caixa gasta por dia em obras (sem imposto).'),
      contratadosDiariasPorEscala: n('Pessoas contratadas pelas obras diárias, por escala do mundo.', 0, 100000),
    }),
  }),
  iniciais: g('Valores iniciais: cidadãos e empresas novas', {
    cidadao: g('Cidadão novo', {
      precoFazendeiroBase: n('Preço aceitável inicial do fazendeiro (mínimo).', 0, 1000),
      precoFazendeiroFaixa: n('Preço aceitável do fazendeiro: faixa sorteada.', 0, 1000),
      precoOutrosBase: n('Preço aceitável inicial dos outros (mínimo).', 0, 1000),
      precoOutrosFaixa: n('Preço aceitável dos outros: faixa sorteada.', 0, 1000),
      dinheiroComercianteBase: n('Dinheiro inicial do comerciante (mínimo).', 0, 100000),
      dinheiroComercianteFaixa: n('Dinheiro do comerciante: faixa sorteada.', 0, 100000),
      dinheiroOutrosBase: n('Dinheiro inicial dos outros (mínimo).', 0, 100000),
      dinheiroOutrosFaixa: n('Dinheiro dos outros: faixa sorteada.', 0, 100000),
      comida: n('Comida inicial.', 0, 1000),
      graosFazendeiro: n('Grãos iniciais do fazendeiro.', 0, 10000),
      peixePescador: n('Peixe inicial do pescador.', 0, 10000),
      minerioGarimpeiro: n('Minério inicial do garimpeiro.', 0, 10000),
      estoqueLojaComida: n('Comida na banca do comerciante.', 0, 10000),
      custoLojaComida: n('Custo da comida na banca.', 0, 1000),
      estoqueLojaBens: n('Bens na banca do comerciante.', 0, 10000),
      custoLojaBens: n('Custo dos bens na banca.', 0, 1000),
      custoUnitarioFazendeiro: n('Custo de produção do fazendeiro.', 0, 1000),
      custoUnitarioPescador: n('Custo de produção do pescador.', 0, 1000),
      custoUnitarioGarimpeiro: n('Custo de produção do garimpeiro.', 0, 1000),
      custoUnitarioOutros: n('Custo de produção dos outros.', 0, 1000),
      margemLucro: n('Margem de lucro inicial.', 0, 10),
      precoServicoBase: n('Preço inicial do serviço do artesão (mínimo).', 0, 1000),
      precoServicoFaixa: n('Preço do serviço: faixa sorteada.', 0, 1000),
      esforcoBase: n('Esforço mínimo ao nascer ou chegar.', 0, 100),
      esforcoFaixa: n('Esforço: faixa sorteada.', 0, 100),
      habilidadeBase: n('Habilidade mínima.', 0, 100),
      habilidadeFaixa: n('Habilidade: faixa sorteada.', 0, 100),
      preferenciaTemporalBase: n('Preferência temporal mínima (impaciência).', 0, 100),
      preferenciaTemporalFaixa: n('Preferência temporal: faixa sorteada.', 0, 100),
    }),
    empresa: g('Empresa nova', {
      proLaboreSobreSalario: n('Pró-labore inicial sobre o salário-base.', 0, 100),
      valorMercadoMinimo: n('Valor de mercado inicial mínimo.', 0, 1000000),
      valorMercadoSobreCaixa: n('Valor de mercado sobre o caixa inicial.', 0, 100),
      receitaInicialSobreSalario: n('Receita do último mês assumida, em salários-base.', 0, 100),
      custoInsumoPadaria: n('Custo inicial do insumo da padaria.', 0, 1000),
      custoInsumoOutros: n('Custo inicial do insumo dos outros setores.', 0, 1000),
      estoqueBensMercado: n('Bens iniciais do mercado.', 0, 10000),
      custoUnitarioBens: n('Custo dos bens iniciais.', 0, 1000),
      margemInicial: n('Margem de lucro inicial.', 0, 10),
    }),
    empresaSalario: g('Salário-base inicial por setor', {
      fazenda_avancada: n('Fazenda.', 0, 100000),
      padaria: n('Padaria.', 0, 100000),
      fabrica: n('Fábrica.', 0, 100000),
      luxo: n('Ateliê de luxo.', 0, 100000),
      mercado: n('Mercado.', 0, 100000),
      construtora: n('Construtora.', 0, 100000),
      servicos: n('Prestadora de serviços.', 0, 100000),
      restaurante: n('Restaurante.', 0, 100000),
      transportadora: n('Transportadora.', 0, 100000),
      usina: n('Usina.', 0, 100000),
      posto: n('Posto.', 0, 100000),
    }),
    empresaEstoqueInsumo: g('Insumo inicial por setor', {
      fazenda_avancada: n('Fazenda.', 0, 100000),
      padaria: n('Padaria.', 0, 100000),
      fabrica: n('Fábrica.', 0, 100000),
      luxo: n('Ateliê de luxo.', 0, 100000),
      mercado: n('Mercado.', 0, 100000),
      construtora: n('Construtora.', 0, 100000),
      servicos: n('Prestadora de serviços.', 0, 100000),
      restaurante: n('Restaurante.', 0, 100000),
      transportadora: n('Transportadora.', 0, 100000),
      usina: n('Usina.', 0, 100000),
      posto: n('Posto.', 0, 100000),
    }),
    empresaEstoqueProduto: g('Produto pronto inicial por setor', {
      fazenda_avancada: n('Fazenda.', 0, 100000),
      padaria: n('Padaria.', 0, 100000),
      fabrica: n('Fábrica.', 0, 100000),
      luxo: n('Ateliê de luxo.', 0, 100000),
      mercado: n('Mercado.', 0, 100000),
      construtora: n('Construtora.', 0, 100000),
      servicos: n('Prestadora de serviços.', 0, 100000),
      restaurante: n('Restaurante.', 0, 100000),
      transportadora: n('Transportadora.', 0, 100000),
      usina: n('Usina.', 0, 100000),
      posto: n('Posto.', 0, 100000),
    }),
    empresaCustoUnitario: g('Custo unitário inicial por setor', {
      fazenda_avancada: n('Fazenda.', 0, 1000),
      padaria: n('Padaria.', 0, 1000),
      fabrica: n('Fábrica.', 0, 1000),
      luxo: n('Ateliê de luxo.', 0, 1000),
      mercado: n('Mercado.', 0, 1000),
      construtora: n('Construtora.', 0, 1000),
      servicos: n('Prestadora de serviços.', 0, 1000),
      restaurante: n('Restaurante.', 0, 1000),
      transportadora: n('Transportadora.', 0, 1000),
      usina: n('Usina.', 0, 1000),
      posto: n('Posto.', 0, 1000),
    }),
  }),
  setores: g('Setores de empresa', {
    papeis: mapa(
      'O que cada setor é: o motor trata os setores pelo papel que cumprem, não pelo nome.',
      g('Papéis de um setor', {
        servico: b('Vende serviço: sem estoque, atende por agenda e disputa clientes com o artesão.'),
        fabricaBens: b('Fabrica bens duráveis (roupas, ferramentas, luxo) a partir de minério.'),
        varejoAlimento: b('Vende comida ao consumidor (padaria, mercado): pode alimentar o dono do próprio estoque e abre o varejo.'),
        fornecedorAlimento: b('Fornece comida pronta a outras empresas (por exemplo, às despensas de restaurantes).'),
        agendaPorTempo: b('Trabalha com agenda de atendimentos por dia (serviços, frete, energia e posto), não por estoque.'),
      }),
    ),
    servicoEmpresa: g('Empresas de serviço: construtora, prestadora e restaurante', {
      produtividadeBase: n('Produtividade mínima de cada membro.', 0, 10),
      esforcoPorPonto: n('Pontos de esforço para +1 de produtividade.', 1, 10000),
      habilidadePorPonto: n('Pontos de habilidade para +1 de produtividade.', 1, 10000),
      capacidadeMinimaRateio: n('Atendimentos mínimos usados para dividir a folha.', 0.01, 10000),
      ocupacaoDeReferencia: n('Ocupação da agenda usada para calcular o custo de um atendimento.', 0.01, 1),
      materialServicoRef: n('Material de um serviço pessoal sobre o preço de referência.', 0, 100),
      estoqueMinimoFornecedor: n('Estoque mínimo da padaria para fornecer ao restaurante.', 0, 10000),
      filaMaximaContada: n('Clientes à espera contados por dia, no máximo.', 0, 10000),
      obraFolgaMoradia: n('Pontos abaixo do teto de moradia para querer obra.', 0, 100),
      obraOrcamentoMinimo: n('Orçamento do mês mínimo, como parte do preço da obra.', 0, 10),
      obraVantagemMinima: n('A obra precisa render, por dinheiro, pelo menos isso sobre o conserto do artesão.', 0, 10),
      restaurantePaoSobreInsumo: n('Parte da refeição paga com o dinheiro da comida, sobre o preço do insumo.', 0, 10),
      restauranteLazerSatisfeito: n('Lazer acima do qual quem tem comida em casa não come fora.', 0, 100),
      restauranteComidaEmCasa: n('Comida em casa que dispensa comer fora (com lazer alto).', 0, 100),
      graosMinimoAgricultor: n('Grãos mínimos do agricultor para vender ao restaurante.', 0, 1000),
      memoriaOcupacaoAntiga: fracao('Peso da ocupação antiga na média.'),
      memoriaOcupacaoNova: fracao('Peso da ocupação do dia na média.'),
      memoriaFilaAntiga: fracao('Peso da fila antiga na média.'),
      memoriaFilaNova: fracao('Peso da fila do dia na média.'),
      ocupacaoParaSubirMargem: fracao('Ocupação a partir da qual sobe a margem.'),
      ocupacaoParaBaixarMargem: fracao('Ocupação abaixo da qual baixa a margem.'),
      margemMaxima: n('Margem máxima.', 0, 10),
      margemMinima: n('Margem mínima.', -1, 10),
      passoMargem: fracao('Passo diário da margem.'),
      ocupacaoEncalhe: fracao('Ocupação média abaixo da qual conta dia de encalhe.'),
    }),
    transformacao: g('Transformação: padaria, fábrica, luxo e porto', {
      produtividadeBase: n('Produtividade mínima de cada membro (sem esforço nem habilidade).', 0, 10),
      esforcoPorPonto: n('Pontos de esforço para +1 de produtividade.', 1, 10000),
      habilidadePorPonto: n('Pontos de habilidade para +1 de produtividade.', 1, 10000),
      portoEstoqueMinimo: n('Peixe que o porto guarda no mínimo (antes do fator da comida).', 0, 100000),
      portoEstoquePorMembro: n('Peixe guardado por membro do porto (antes do fator).', 0, 10000),
      portoPescaPorProdutividade: n('Peixe por dia que a frota do porto traz por ponto de produtividade (antes do fator).', 0, 1000),
      portoCustoPescaMinimo: n('Custo mínimo do peixe da frota própria (antes do fator e do índice de preços).', 0, 100),
      portoCustoPescaSobreTrabalho: n('Custo do peixe da frota sobre o custo do trabalho da comida.', 0, 10),
      padariaCapacidadeMinima: n('Comida pronta mínima por dia de uma padaria (antes do fator).', 0, 10000),
      padariaPorProdutividade: n('Comida pronta por ponto de produtividade (antes do fator).', 0, 1000),
      fabricaCapacidadeMinima: n('Bens mínimos por dia de uma fábrica.', 0, 10000),
      fabricaPorProdutividade: n('Bens por dia por ponto de produtividade da fábrica.', 0, 1000),
      luxoCapacidadeMinima: n('Itens de luxo mínimos por dia.', 0, 10000),
      luxoPorProdutividade: n('Itens de luxo por ponto de produtividade.', 0, 1000),
      armazemMinimo: n('Produto pronto que o armazém guarda no mínimo.', 0, 100000),
      armazemPorMembro: n('Produto pronto guardado por membro.', 0, 10000),
      maoDeObraMinima: n('Custo mínimo de mão de obra por unidade (antes do fator e do índice).', 0, 100),
      maoDeObraMaxima: n('Custo máximo de mão de obra por unidade (antes do fator e do índice).', 0, 100),
      capacidadeMinimaRateio: n('Produção mínima usada para dividir a folha por unidade.', 1, 10000),
      portoDescontoMaoDeObra: n('Mão de obra do porto sobre a das outras padarias.', 0, 10),
      fracaoEstoqueParaCarros: fracao('Parte do estoque da fábrica que pode ir para montar carros encomendados.'),
    }),
    fazenda: g('Fazenda com equipe', {
      produtividadeBase: n('Produtividade de um membro sem esforço nem habilidade (multiplica as duas partes).', 0, 10),
      esforcoPorPonto: n('Pontos de esforço para +1 de produtividade.', 1, 10000),
      habilidadePorPonto: n('Pontos de habilidade para +1 de produtividade.', 1, 10000),
      capacidadeMinima: n('Capacidade mínima do silo da fazenda (antes do fator).', 0, 100000),
      capacidadeSobreProducao: n('Capacidade do silo em múltiplos da produção diária da equipe.', 0, 1000),
      colheitaMinima: n('Colheita mínima por dia (antes do fator).', 0, 1000),
    }),
    rendimentoFazendaPorMembro: n('Grãos por unidade de produtividade de cada membro da fazenda, antes do fator de produtividade da comida.', 0, 100),
    atendimentosPorMembro: mapa('Atendimentos por dia por membro nas empresas de serviço.', n('Atendimentos por dia', 0, 50)),
    ganhoLazerRefeicao: n('Quanto uma refeição no restaurante enche a barra de lazer.', 0, 100),
    ganhoObraConstrutora: n('Quanto uma obra da construtora melhora a casa.', 0, 100),
    ganhoConsertoArtesao: n('Quanto um conserto do artesão autônomo melhora a casa.', 0, 100),
    materialObraRef: n('Material de uma obra, em múltiplos do preço de referência não-comida.', 0, 20),
    consumoEnergia: mapa('Energia consumida por membro da empresa por dia, por setor.', n('Energia por membro por dia', 0, 20)),
    ganhoEnergia: mapa('Ganho de produtividade com energia plena, por setor (0,4 = +40%).', n('Ganho', 0, 5)),
  }),
  capital: mapa(
    'Máquinas e investimentos que as empresas constroem.',
    g('Tipo de capital', {
      nome: { tipo: 'texto', desc: 'Nome exibido no jogo.' },
      ordem: int('Ordem do capital (3 = primeiro investimento, 4 = segundo).', 3, 4),
      setor: { tipo: 'texto', desc: 'Setor que usa este capital (fazenda, porto, padaria ou fábrica).' },
      prazoDias: int('Dias de obra.', 1, 3650, { unidade: 'dias' }),
      mesesDeFolha: n('Custo da obra em meses de folha de pagamento da empresa.', 0, 100),
      minerio: n('Minério gasto na obra.', 0, 1000),
      ganho: n('Ganho de produtividade quando pronto (0,3 = +30%).', 0, 5),
      vidaMeses: int('Vida útil em meses.', 1, 1200, { unidade: 'meses' }),
    })
  ),
  investimento: g('Como as empresas decidem e tocam obras de capital', {
    multiplicadorMaximo: n('Maior multiplicador de produtividade somando todo o capital da empresa (1,9 = +90%).', 1, 10),
    premioRiscoMes: n('Prêmio de risco que o empresário soma ao juro ao calcular se a obra compensa.', 0, 0.2, { unidade: 'fração ao mês' }),
    maoDeObraSobreCusto: fracao('Parte do custo da obra que é mão de obra (o resto é material).'),
    folhaMinimaRef: n('Folha mínima usada para medir uma obra, em preços de referência.', 0, 100000),
    vontadeBase: fracao('Chance base, no mês, de o dono tirar do papel uma obra que compensa.'),
    ambicaoPorPontoVontade: n('Pontos de ambição do dono para cada +1 na chance (200 = ambição 100 soma +0,5).', 1, 10000),
    vontadeSemDono: fracao('Chance no mês quando a empresa não tem dono vivo.'),
    financiamentoMinimo: fracao('Fração mínima do financiamento que o banco precisa liberar para a obra começar.'),
    creditoExtraEstouro: n('Quando a obra estoura o orçamento, quantas vezes o que falta a empresa pede ao banco.', 1, 100),
    diasParadaAteAbandonar: int('Dias de obra parada até ser abandonada.', 1, 3650, { unidade: 'dias' }),
    ciclosPrejuizoAbandono: int('Meses seguidos de prejuízo que, com dívida alta, fazem a empresa abandonar a obra.', 1, 120),
    dividaMesesFolhaAbandono: n('Dívida, em meses de folha, a partir da qual a empresa no prejuízo abandona a obra.', 0, 1000),
    valorDeMercadoSobreCusto: n('Quanto do custo da obra pronta vira valor de mercado da empresa.', 0, 10),
  }),
  moradia: g('Casas, prédios e construção', {
    valorBaseCasa: mapa('Valor base de uma casa por nível.', n('Valor', 0, 100000)),
    valorBasePredio: n('Valor base de um prédio de apartamentos.', 0, 100000),
    capacidadePredio: int('Famílias por prédio.', 1, 100),
    aluguelBasePredio: n('Aluguel base de um apartamento por mês.', 0, 10000),
    margemConstrutor: n('Preço da casa nova sobre o custo da obra (1,3 = +30%).', 1, 5),
    custoObraSobreValor: n('Custo da obra como fração do valor da casa.', 0, 5),
    diasAteTenda: int('Dias sem casa até a pessoa montar uma tenda.', 0, 365, { unidade: 'dias' }),
    aluguelSobreValorMes: fracao('Aluguel mensal de uma casa avulsa como fração do valor dela (0,08 = 8% ao mês).'),
    diasComidaDeFolga: n('Dias de comida que a pessoa guarda além do preço do imóvel ao comprar ou construir.', 0, 365, { unidade: 'dias' }),
    chanceTrocarBarraco: fracao('Chance por dia de quem mora num barraco próprio e juntou dinheiro procurar uma casa melhor.'),
    esperaCasaLotadaDias: n('Dias que um adulto espera na casa dos pais lotada (4 ou mais moradores) antes de sair.', 0, 3650),
    esperaFilhoAdultoDias: n('Dias que um adulto de 24 anos ou mais espera na casa dos pais antes de sair.', 0, 3650),
    chanceAlugarAoSair: fracao('Chance de alugar (em vez de erguer um barraco) quando há aluguel que cabe no bolso.'),
    minBarracosParaAgrupar: n('Quantos barracos precisam existir para um novo ser erguido perto deles.', 0, 1000),
    chanceBarracoPerto: fracao('Chance de o novo barraco ser erguido junto de outros barracos.'),
    chanceAgirNoDia: fracao('Chance por dia de quem quer mudar de casa de fato procurar uma.'),
    precoCasaVelhaSobreValor: n('Preço de venda da casa antiga, em múltiplo do valor, quando o dono se muda para outra.', 0.1, 10),
    chancePredioQuandoAmbos: fracao('Chance de o construtor fazer um prédio quando há demanda por casa e por prédio.'),
    operariosPorObra: n('Quantos operários sorteados dividem o pagamento de uma obra (casa ou casa de lazer).', 1, 100),
    fracaoPatrimonioNaCompra: fracao('Fração do patrimônio que a pessoa aceita gastar numa casa.'),
    precoVendaSobreValor: n('Preço pedido por uma casa herdada ou deixada para trás, sobre o valor.', 0, 5),
    precoHerancaVacanteSobreValor: n('Preço de uma casa sem herdeiro (vai a leilão), sobre o valor.', 0, 5),
    pisoPrecoComDono: fracao('Menor preço que o dono aceita, como fração do valor.'),
    pisoPrecoSemDono: fracao('Menor preço de uma casa sem dono, como fração do valor.'),
    descontoMensalSemComprador: fracao('Fator aplicado ao preço a cada mês sem comprador (0,92 = cai 8%).'),
    diasAVendaAteAlugar: int('Dias sem comprador até o dono também oferecer a casa para alugar.', 0, 3650, { unidade: 'dias' }),
    diasAteBaixarAluguel: int('Dias sem inquilino até o aluguel começar a cair.', 0, 3650, { unidade: 'dias' }),
    descontoMensalAluguelVago: fracao('Fator aplicado ao aluguel a cada mês sem inquilino.'),
    pisoAluguelSobreNormal: fracao('Menor aluguel, como fração do aluguel normal da casa.'),
    compraSeSobramAlugueis: n('Quem aluga só pensa em comprar se tem este número de aluguéis guardados, mais o valor abaixo.', 0, 1000),
    compraSeSobramCasas: n('... e este número de casas simples (nível 1).', 0, 100),
    filaMinimaParaPredio: int('Famílias pobres sem vaga necessárias para um construtor fazer um prédio.', 1, 1000),
    chanceObraPorDia: fracao('Chance por dia de um construtor começar uma obra quando há procura.'),
    maxCasasAVendaPorConstrutor: int('Casas encalhadas que um construtor aceita ter antes de construir outra.', 1, 100),
  }),
  lazer: g('Tavernas e teatros', {
    capacidade: mapa('Pessoas atendidas por dia.', int('Pessoas', 1, 1000)),
    custoObra: mapa('Custo da obra, em preços de comida.', n('Custo', 0, 100000)),
    equipe: mapa('Funcionários.', int('Pessoas', 0, 100)),
    precoRelativo: mapa('Preço do ingresso em preços de comida.', n('Preço', 0, 1000)),
    manutencaoMes: mapa('Manutenção por mês em preços de comida.', n('Custo', 0, 100000)),
    qualidadeTeatro: fracao('Qualidade do teatro (quanto anima quem vai).'),
    qualidadeTavernaMin: fracao('Qualidade mínima de uma taverna nova.'),
    qualidadeTavernaVariacao: fracao('Variação sorteada da qualidade de uma taverna nova.'),
    caixaInicialIngressos: n('Caixa inicial de uma casa de lazer, em ingressos.', 0, 10000),
    salarioMinimoEmComida: n('Salário mínimo de quem trabalha no lazer, em preços de comida por mês.', 0, 10000),
    salarioSobreMedioPrivado: n('Salário no lazer como fração do salário médio privado.', 0, 10),
    decaimentoAnimoDia: n('Quanto o ânimo (barra de lazer) cai por dia.', 0, 100),
    vontadeSair: fracao('Chance base de um adulto desanimado sair para se divertir no dia.'),
    ganhoAnimoFixo: n('Ânimo ganho em qualquer saída.', 0, 100),
    ganhoAnimoQualidade: n('Ânimo extra ganho conforme a qualidade do lugar.', 0, 100),
    subsidioIngresso: fracao('Parte do ingresso paga pelo Estado na política de lazer subsidiado.'),
    retiradaDoDono: fracao('Parte do caixa acima de 2 meses de custo que o dono retira.'),
    lotacaoParaSubirPreco: fracao('Lotação acima da qual o preço sobe no mês.'),
    lotacaoParaBaixarPreco: fracao('Lotação abaixo da qual o preço cai no mês.'),
    altaPrecoMes: n('Fator de alta do preço no mês (1,06 = +6%).', 1, 5),
    baixaPrecoMes: n('Fator de baixa do preço no mês (0,94 = −6%).', 0, 1),
    precoMinSobreAlvo: n('Menor preço como fração do preço de referência.', 0, 10),
    precoMaxSobreAlvo: n('Maior preço como fração do preço de referência.', 0, 100),
    habitantesPorCasaDeLazer: n('Habitantes por casa de lazer antes de abrir outra.', 1, 10000),
    populacaoMinimaTeatro: int('População mínima para abrir um teatro.', 1, 100000),
    habitantesPorTeatro: n('Habitantes por teatro.', 1, 100000),
    folgaRefeicoes: n('Quantas refeições a pessoa mantém de folga ao gastar com lazer.', 0, 365),
    animoMaximoParaSair: n('Só sai para se divertir quem está com ânimo (barra de lazer) abaixo disto.', 0, 100),
    comidaMinimaParaSair: n('Comida mínima em casa para a pessoa sair.', 0, 100),
    vontadeMinima: n('Parte fixa da vontade de sair, antes de somar a impaciência.', 0, 5),
    vontadeImpaciencia: n('Quanto a impaciência (preferência pelo presente) soma à vontade de sair.', 0, 5),
    pesoQualidade: n('Peso da qualidade do local na escolha de aonde ir.', 0, 10000),
    pesoDistancia: n('Quanto a distância (em células) desconta na escolha do local.', 0, 10000),
    ruidoEscolha: n('Sorteio somado à nota de cada local na escolha.', 0, 10000),
    verbaMinimaSubsidio: n('O cofre precisa ter este múltiplo do subsídio do ingresso para subsidiar.', 0, 1000),
    lotacaoEquipeAlta: fracao('Lotação mensal acima da qual a casa de lazer contrata a equipe ampliada.'),
    lotacaoEquipeMedia: fracao('Lotação mensal acima da qual a casa de lazer contrata um pouco mais de gente.'),
    multiplicadorEquipeAlta: n('Equipe em múltiplo da básica quando a lotação é alta.', 1, 10),
    multiplicadorEquipeMedia: n('Equipe em múltiplo da básica quando a lotação é média.', 1, 10),
    ganhoMinimoAutonomo: n('Autônomo só vai trabalhar no lazer se o salário for este múltiplo da renda dele.', 0, 100),
    reservaMesesCusto: n('Meses de custo que o dono deixa no caixa antes de sacar o excedente.', 0, 120),
  }),
  banco: g('Banco Central e crédito', {
    juroNatural: g('Juro natural: o que os poupadores exigem para emprestar', {
      capitalProprioMes: fracao('Juro mensal que o capital próprio do banco exige ao ser emprestado.'),
      semPoupadoresMes: fracao('Juro natural mensal quando não há poupança a emprestar.'),
      parteMaisPacientes: fracao('Fatia dos poupadores mais pacientes que sempre segura o juro natural (mesmo sem procura).'),
      tetoMes: fracao('Teto do juro natural mensal quando a procura passa da poupança.'),
      memoria: fracao('Peso do juro natural do mês anterior na média (junto com o peso do novo, que soma 1).'),
      pesoNovo: fracao('Peso do juro natural recém-calculado na média.'),
    }),
    atratividadePoupanca: g('Atratividade da poupança frente ao desconto pessoal', {
      suavizacao: fracao('Valor somado aos dois juros na comparação, para não explodir perto de zero.'),
      min: n('Atratividade mínima.', 0, 100),
      max: n('Atratividade máxima.', 0, 100),
    }),
    alavancagemPadrao: n('Alavancagem inicial dos bancos (capital ou compulsório de ~10% dá ~10x).', 1, 100),
    alavancagemMin: n('Menor alavancagem que o jogador pode escolher.', 1, 100),
    alavancagemMax: n('Maior alavancagem que o jogador pode escolher.', 1, 1000),
    jurosEmprestimoInicialMes: fracao('Juro de empréstimo ao mês no começo do jogo.'),
    selicInicialPct: n('Selic no começo do jogo.', 0, 1000, { unidade: '% ao ano' }),
    selicMinPct: n('Menor Selic possível.', 0, 1000, { unidade: '% ao ano' }),
    selicMaxPct: n('Maior Selic possível (em hiperinflação o juro vai a centenas de %).', 0, 10000, { unidade: '% ao ano' }),
    metaInflacaoPadraoPct: n('Meta de inflação inicial do Banco Central.', 0, 100, { unidade: '% ao ano' }),
    juroRealNeutroPct: n('Juro real neutro: a Selic que nem acelera nem freia a economia, descontada a inflação.', -10, 50, { unidade: '% ao ano' }),
    mesesSemPagarJurosFalencia: int('Meses seguidos sem pagar o juro do banco até a empresa falir.', 1, 120, { unidade: 'meses' }),
    selicPisoCopomPct: n('Menor Selic que o Copom automático define pela regra de Taylor.', 0, 100, { unidade: '% ao ano' }),
    ritmo: mapa('Ritmo da política monetária: realista (como no Brasil) ou de jogo (reage mais rápido).', g('Ritmo', {
      intervaloCopomDias: int('Dias entre reuniões do Copom.', 1, 365, { unidade: 'dias' }),
      passoMaximo: n('Maior mudança da Selic numa reunião.', 0.25, 50, { unidade: 'p.p.' }),
      pesoDesvioMeta: n('Peso da distância entre inflação e meta na regra de Taylor.', 0, 10),
      intervaloBancoDias: int('Dias entre atualizações do mercado bancário.', 1, 365, { unidade: 'dias' }),
      suavizacaoJuros: fracao('Quanto o juro do banco anda em direção ao alvo a cada atualização.'),
      diasGastoImpressao: int('Dias que o Tesouro leva para gastar o dinheiro de uma impressão.', 1, 3650, { unidade: 'dias' }),
    })),
    spreadBaseMes: n('Spread normal do banco por cima da Selic (0,003 = 0,3% ao mês).', 0, 0.2, { unidade: 'fração ao mês' }),
    spreadUtilizacaoMes: n('Spread extra quando o banco já emprestou tudo o que pode (cresce com o quadrado do uso).', 0, 0.5, { unidade: 'fração ao mês' }),
    tetoJuroMes: fracao('Teto do juro do banco ao mês (vale o maior entre este e a Selic mais a folga abaixo).'),
    tetoJuroAcimaSelicMes: fracao('Folga do teto do juro acima da Selic mensal.'),
    premioRiscoCalotePct: n('Prêmio de risco cobrado do governo depois de um calote.', 0, 100, { unidade: 'p.p. ao ano' }),
    premioRiscoPorPctCalote: n('Prêmio extra por ponto percentual da dívida que levou calote.', 0, 10, { unidade: 'p.p. por %' }),
    anosQuedaPremioRisco: n('Anos até o prêmio de risco voltar a zero depois do bloqueio.', 0, 100, { unidade: 'anos' }),
    capitalMinimoDepositos: fracao('Capital mínimo do banco como fração dos depósitos (abaixo disso há resgate, se ligado).'),
    diasAteLiquidacao: int('Dias de banco quebrado sem resgate até a liquidação.', 1, 3650, { unidade: 'dias' }),
    perdaMaximaLiquidacao: fracao('Maior fração das poupanças que os depositantes podem perder numa liquidação.'),
    diasEntreResgates: int('Dias mínimos entre dois resgates do Banco Central.', 1, 3650, { unidade: 'dias' }),
    capitalAposResgate: fracao('Capital do banco depois do resgate, como fração dos depósitos.'),
    poupanca: g('Quanto as famílias guardam no banco', {
      diasEmMaosMax: n('Dias de comida que a pessoa deixa na carteira com Selic zero.', 0, 365, { unidade: 'dias' }),
      diasEmMaosMin: n('Menor número de dias de comida na carteira (Selic alta).', 0, 365, { unidade: 'dias' }),
      diasEmMaosPorPontoSelic: n('Dias a menos na carteira para cada ponto de Selic.', 0, 50),
      reservaMinimaEmMaos: n('Menor reserva em dinheiro que a pessoa mantém, em moeda.', 0, 100000),
      fatorBase: fracao('Quanto a base da pirâmide consegue poupar, comparada às classes altas.'),
      fatorTrabalhadora: fracao('Quanto a classe trabalhadora consegue poupar, comparada às classes altas.'),
      fatorDemais: fracao('Quanto as classes média, elite e magnatas poupam.'),
      propensaoBase: fracao('Parte do excesso que mesmo o mais impaciente guarda.'),
      propensaoPaciencia: n('Quanto a paciência e o juro aumentam o que a pessoa guarda.', 0, 5),
      propensaoMin: fracao('Menor fração do excesso que vai para o banco.'),
      propensaoMax: fracao('Maior fração do excesso que vai para o banco.'),
      sacaSeJuroAbaixoDe: n('A pessoa saca quando o juro da poupança é menor que esta fração da sua impaciência.', 0, 5),
      fracaoSaque: fracao('Fração da poupança sacada de cada vez.'),
      repasseMaximo: fracao('Maior fração do juro do empréstimo que o banco repassa à poupança.'),
      repasseNormal: fracao('Repasse normal do juro do empréstimo à poupança, proporcional ao que está emprestado.'),
      pisoSobreSelic: fracao('Piso do juro da poupança como fração da Selic (concorrência com o Tesouro).'),
    }),
  }),
  governo: g('Governo e controles do jogador', {
    pressaoFiscal: g('Peso dos impostos nas decisões das empresas', {
      aliquotaInicio: n('Alíquota de consumo (%) a partir da qual pesa.', 0, 100),
      aliquotaFaixa: n('Pontos de alíquota até o peso máximo.', 1, 100),
      cargaLucroInicio: fracao('Carga sobre o lucro a partir da qual pesa.'),
      cargaLucroFaixa: n('Faixa da carga sobre o lucro até o peso máximo.', 0.01, 1),
      encargoFolhaInicio: n('Encargo da folha (%) a partir do qual pesa.', 0, 100),
      encargoFolhaFaixa: n('Pontos de encargo até o peso máximo.', 1, 100),
    }),
    precoTetoCongelamento: n('Teto do preço da comida no congelamento de preços.', 0, 1000),
    percentualImpressaoMoeda: fracao('Quanto o botão de imprimir dinheiro injeta, como fração do dinheiro das pessoas.'),
    valorProgramaSocial: n('Valor do programa social.', 0, 1000000),
    pesosCanaisImpressao: mapa('Por onde entra o dinheiro impresso (pesos; são reajustados se algum canal não existir).', fracao('Peso')),
    limitesFiscal: mapa('Faixa permitida de cada controle da política fiscal.', { tipo: 'faixa', desc: 'Mínimo e máximo', min: -1000, max: 100000 }),
    fiscalPadrao: g('Valores iniciais do modo fiscal avançado', {
      igfTetoAnos: n('Isenção do imposto sobre grandes fortunas, em anos de salário médio.', 0, 1000, { unidade: 'anos' }),
      herancaSobreIva: n('Imposto sobre herança inicial como fração do IVA.', 0, 10),
      irIsencaoPct: n('Faixa isenta do IR, em % do salário médio.', 0, 1000, { unidade: '%' }),
      indenizacaoPct: n('Indenização inicial numa estatização, em % do valor de mercado.', 0, 1000, { unidade: '%' }),
    }),
    irFaixaAltaSobreMedia: n('Início da faixa alta do IR, em múltiplos do salário médio.', 0, 100),
    irTetoSobreRendimento: fracao('Maior fração de um rendimento que o IR pode levar.'),
    margemEstatal: fracao('Margem de lucro das empresas estatais.'),
    igfMaxCaixaEmpresa: fracao('Maior fração do caixa da empresa usada para pagar o imposto sobre fortunas do dono.'),
    fuga: g('Fuga de capitais e fechamento por carga de impostos', {
      igfMinimoPct: n('Imposto sobre fortunas a partir do qual os ricos pensam em ir embora.', 0, 100, { unidade: '%' }),
      igfParaChanceMaxima: n('Pontos de imposto acima do mínimo até a chance de fuga chegar ao máximo.', 0.1, 100),
      chanceMaxima: fracao('Maior chance de fuga.'),
      maxFamiliasPorDia: int('Maior número de famílias que deixam o país num dia.', 0, 1000),
      cargaLucroFechamento: fracao('Carga sobre o lucro (empresa + dividendos) a partir da qual empresas fecham.'),
      chanceFechamentoDia: fracao('Chance por dia de uma empresa fechar com carga acima disso.'),
    }),
    impressao: g('Por onde entra o dinheiro impresso', {
      valorMinimo: n('Menor valor de uma impressão de moeda.', 0, 1000000),
      fracaoEmpresasAmigas: fracao('Fração das maiores empresas que recebem contratos do governo.'),
      contratadosPorObra: n('Pessoas contratadas nas obras do governo, para a vila de 60 habitantes.', 0, 10000),
      pesoPoliticoSobreServidor: n('Quanto um político recebe a mais que um servidor no canal político.', 0, 100),
    }),
    calote: g('Calote da dívida pública', {
      fracaoDividaNoBanco: fracao('Fração dos títulos que está no banco (o resto é de investidores de fora).'),
      perdaMaximaCofre: fracao('Maior fração do cofre do banco que o calote pode levar.'),
      anosBloqueioTotal: n('Anos sem vender títulos depois de um calote de 100%.', 0, 100, { unidade: 'anos' }),
      anosBloqueioMetade: n('Anos sem vender títulos depois de um calote de 50% a 99%.', 0, 100, { unidade: 'anos' }),
      anosBloqueioParcial: n('Anos sem vender títulos depois de um calote menor que 50%.', 0, 100, { unidade: 'anos' }),
    }),
    fracaoBeneficiadosProgramaSocial: fracao('Fração mais pobre da população que recebe o programa social.'),
    mercadoNegro: g('Mercado negro sob congelamento de preços', {
      premioSobreCusto: n('Preço do mercado negro sobre o custo de reposição (1,4 = +40%).', 1, 100),
      minimoSobreTeto: n('Menor preço do mercado negro sobre o teto (1,25 = +25%).', 1, 100),
      aceitaSobrePrecoHabitual: n('Quanto acima do preço habitual a pessoa aceita pagar por fora.', 1, 100),
      lanceAlimentado: fracao('Fração da carteira que quem comeu ontem aceita pagar.'),
      lanceUmDiaSemComer: fracao('Fração da carteira com um dia sem comer.'),
      lanceDoisDiasSemComer: fracao('Fração da carteira com dois dias ou mais sem comer.'),
      chanceFiscalizacao: fracao('Chance por dia de a fiscalização pegar uma padaria que vendeu por fora.'),
      multaSobreVenda: n('Multa como múltiplo do que a padaria vendeu por fora.', 0, 100),
    }),
  }),
  populacao: g('Começo do mundo', {
    inicialPadrao: int('População inicial padrão.', 1, 10000, { unidade: 'pessoas' }),
    inicialMin: int('Menor população inicial que o jogador pode escolher.', 1, 10000, { unidade: 'pessoas' }),
    inicialMax: int('Maior população inicial que o jogador pode escolher.', 1, 10000, { unidade: 'pessoas' }),
    dinheiroInicialSobrevivencia: n('Dinheiro de cada pessoa no começo do modo sobrevivência.', 0, 100000),
    expectativaMediaVida: n('Expectativa média de vida.', 1, 150, { unidade: 'anos' }),
  }),
  comercioExterior: g('Comércio exterior e câmbio', {
    freteExterior: fracao('Frete do comércio com o exterior, como fração do preço.'),
    precoMundialInicial: mapa('Preço mundial inicial de cada bem (moeda de fora).', n('Preço', 0, 10000)),
    tarifaImportacaoPadrao: n('Tarifa de importação inicial.', 0, 1000, { unidade: '%' }),
    precoMundialCombustivel: n('Preço mundial do galão de combustível (moeda de fora).', 0, 1000),
    impostoCombustivelPadrao: n('Imposto inicial sobre o combustível.', 0, 1000, { unidade: '%' }),
    precoGraoIlhaRef: n('Preço do grão na ilha no começo do jogo: régua do câmbio inicial e do nível de preços.', 0.01, 100),
    inflacaoMundialMes: n('Inflação do resto do mundo por mês (0,0017 = ~2% ao ano).', 0, 0.5, { unidade: 'fração ao mês' }),
    variacaoPrecoMundialMes: fracao('Oscilação sorteada dos preços mundiais por mês.'),
    precoMundialMinSobreRef: n('Menor preço mundial como fração do de referência.', 0, 10),
    precoMundialMaxSobreRef: n('Maior preço mundial como fração do de referência.', 0, 100),
    porto: g('Capacidade do porto', {
      graosDia: n('Grãos exportados por dia, para a vila de 60 habitantes.', 0, 100000),
      outrosDia: n('Minério ou bens exportados por dia, para a vila de 60 habitantes.', 0, 100000),
      ganhoPorPorto: n('Capacidade extra por porto de pesca (0,5 = +50%).', 0, 100),
      importacaoSobreCapacidade: n('Importação máxima como múltiplo da capacidade de exportação.', 0, 100),
    }),
    cambio: g('Câmbio', {
      giroMinimo: n('Comércio mínimo usado para medir a balança, para a vila de 60 habitantes.', 0.01, 100000),
      memoriaBalanca: fracao('Peso dos meses anteriores na pressão da balança comercial.'),
      pesoBalancaDoMes: fracao('Peso do mês atual na pressão da balança comercial.'),
      pressaoMaxima: fracao('Maior pressão da balança, para cima ou para baixo.'),
      efeitoBalanca: n('Quanto a balança desloca o câmbio de equilíbrio.', 0, 10),
      velocidade: fracao('Fração do caminho até o câmbio de equilíbrio que ele anda por mês.'),
      fatorMinimoMes: n('Maior queda do câmbio num mês (0,92 = −8%).', 0, 1),
      fatorMaximoMes: n('Maior alta do câmbio num mês (1,08 = +8%).', 1, 10),
      minimo: n('Menor câmbio possível.', 0.0001, 100),
    }),
    reservaExportacao: g('O que fica na ilha antes de exportar', {
      empresa: fracao('Fração do estoque que a empresa guarda para o mercado local.'),
      graosProdutor: n('Grãos que o produtor guarda para comer.', 0, 1000),
      outrosProdutor: n('Unidades de minério ou peixe que o produtor guarda.', 0, 1000),
    }),
  }),
  transporte: g('Frete, ônibus e carros', {
    precoPosto: g('Preço do posto de combustível', {
      ocupacaoAlta: fracao('Ocupação acima da qual o posto sobe o preço.'),
      alta: n('Multiplicador do preço ao subir.', 1, 10),
      ocupacaoBaixa: fracao('Ocupação abaixo da qual o posto pode baixar o preço.'),
      baixa: n('Multiplicador do preço ao baixar.', 0.1, 1),
      lucroMinimoParaBaixar: n('Lucro mínimo, em salários, para baixar o preço.', 0, 100),
      fatorMax: n('Teto do fator de preço.', 1, 100),
      fatorMin: n('Piso do fator de preço.', 0.01, 1),
    }),
    precoFrete: g('Preço do frete das transportadoras', {
      ocupacaoAlta: fracao('Ocupação da agenda acima da qual o frete sobe.'),
      demandaReprimidaAlta: n('Demanda sem atendimento acima da qual o frete sobe.', 0, 100),
      alta: n('Multiplicador do preço ao subir.', 1, 10),
      ocupacaoBaixa: fracao('Ocupação abaixo da qual o frete cai.'),
      baixa: n('Multiplicador do preço ao baixar.', 0.1, 1),
      fatorMax: n('Teto do fator de preço.', 1, 100),
      fatorMin: n('Piso do fator de preço.', 0.01, 1),
    }),
    caminhao: g('Caminhão', {
      capacidade: n('Carga por viagem.', 1, 10000, { unidade: 'unidades' }),
      velTrilha: n('Velocidade em trilha.', 1, 10000, { unidade: 'células/hora' }),
      velAsfalto: n('Velocidade no asfalto.', 1, 10000, { unidade: 'células/hora' }),
      custoRef: n('Preço de referência do caminhão.', 0, 1000000),
      diasEspera: int('Dias que a carga espera um caminhão livre antes de ir a pé.', 0, 365, { unidade: 'dias' }),
    }),
    horasMotoristaDia: n('Horas de trabalho do motorista por dia.', 1, 24, { unidade: 'horas' }),
    horasCargaDescarga: n('Horas para carregar e descarregar.', 0, 24, { unidade: 'horas' }),
    horasAPeDia: n('Horas por dia que quem carrega a pé dedica ao transporte.', 0, 24, { unidade: 'horas' }),
    freteBaseUn: n('Frete fixo por unidade.', 0, 100),
    fretePorCelulaUn: n('Frete por unidade e por célula de distância.', 0, 10),
    onibus: g('Ônibus (lotação)', {
      passageirosDia: int('Passageiros por ônibus por dia.', 1, 10000),
      velTrilha: n('Velocidade em trilha.', 1, 10000, { unidade: 'células/hora' }),
      velAsfalto: n('Velocidade no asfalto.', 1, 10000, { unidade: 'células/hora' }),
      esperaHoras: n('Espera média no ponto.', 0, 24, { unidade: 'horas' }),
      tarifaRef: n('Passagem de referência, em preços de comida.', 0, 100),
      custoRef: n('Preço de referência do ônibus.', 0, 1000000),
      horasAPeMinimas: n('Só pega ônibus quem levaria mais que isto a pé até o trabalho.', 0, 24, { unidade: 'horas' }),
      semLugarDiaPublico: n('Passageiros sem lugar por dia para a linha pública comprar outro ônibus.', 0, 10000),
      semLugarDiaPrivado: n('Passageiros sem lugar por dia para uma transportadora comprar outro ônibus.', 0, 10000),
      usoMinimo: fracao('Ocupação abaixo da qual o ônibus conta como ocioso no mês.'),
    }),
    descontoValeTransporteSalario: fracao('Desconto máximo do vale-transporte no salário (0,06 = 6%, como no Brasil).'),
    carro: g('Carro próprio', {
      custoRef: n('Preço de referência do carro.', 0, 1000000),
      velTrilha: n('Velocidade em trilha.', 1, 10000, { unidade: 'células/hora' }),
      velAsfalto: n('Velocidade no asfalto.', 1, 10000, { unidade: 'células/hora' }),
      bensPorCarro: n('Unidades de bens da fábrica que viram um carro.', 1, 10000),
      celulasPorGalao: n('Células rodadas com um galão.', 1, 10000),
      manutencaoMes: fracao('Manutenção por mês, como fração do valor do carro.'),
      vidaAnos: n('Vida útil do carro.', 1, 100, { unidade: 'anos' }),
      mesesFinanciamento: int('Prazo do financiamento.', 1, 600, { unidade: 'meses' }),
      horasAPeMinimas: n('Quem mora a menos que isto a pé do trabalho não pensa em carro.', 0, 24, { unidade: 'horas' }),
      mesesDepreciacao: n('Meses em que o carro perde todo o valor, na conta de quem pensa em comprar.', 1, 1200, { unidade: 'meses' }),
      compraSeGanhoCobre: n('Compra se o tempo ganho vale ao menos esta fração do custo mensal.', 0, 10),
      luxoRiquezaSobrePreco: n('Compra por conforto quem tem patrimônio de pelo menos tantos carros...', 0, 1000),
      luxoRendaSobrePreco: n('... e renda mensal de pelo menos esta fração do preço.', 0, 100),
      chanceCompraMesCompensa: fracao('Chance no mês de comprar quando o carro compensa.'),
      chanceCompraMesLuxo: fracao('Chance no mês de comprar só por conforto.'),
      aVistaSeRiquezaSobrePreco: n('Paga à vista quem tem patrimônio de pelo menos tantos carros.', 0, 1000),
      entrada: fracao('Entrada do financiamento.'),
      parcelaMaximaRenda: fracao('Maior parcela como fração da renda.'),
      parcelasAtrasoRetomada: int('Parcelas atrasadas até o banco tomar o carro.', 1, 120),
    }),
    posto: g('Posto de combustível', {
      margem: n('Margem do posto sobre o custo do combustível.', 0, 10),
      agioSemPosto: n('Quanto o combustível sai mais caro sem posto (comprado no porto).', 1, 10),
      atendimentosFrentistaDia: n('Atendimentos por frentista por dia.', 1, 1000),
    }),
    pisoIndicePrecos: n('Menor índice de preços usado no preço de veículos, usinas, frete e energia (0,85 = não cai abaixo de 85% da referência).', 0, 10),
    valorMercadoSobreCusto: n('Quanto do preço de um caminhão, ônibus ou gerador vira valor de mercado da empresa.', 0, 10),
    revendaSobreCusto: fracao('Quanto a empresa recebe ao vender um veículo ocioso.'),
    mesesOciosoAteVender: int('Meses de veículo ocioso até a empresa vendê-lo.', 1, 120, { unidade: 'meses' }),
    perdaMaximaExpediente: fracao('Maior parte do expediente que o trajeto pode tomar.'),
    ganhoVelocidadeInfra: n('Ganho de velocidade a pé com 100% de investimento em infraestrutura.', 0, 10),
    asfalto: g('Asfalto', {
      infraInicioPct: n('Investimento em infraestrutura a partir do qual as trilhas começam a ser asfaltadas.', 0, 100, { unidade: '%' }),
      infraParaTudoPct: n('Pontos de investimento acima do início para asfaltar tudo.', 0.1, 100, { unidade: 'p.p.' }),
    }),
    unidadesPorViagemAPe: n('Unidades que uma pessoa carrega a pé por viagem.', 0.1, 1000),
    frotaPropria: g('Empresa com caminhão próprio', {
      mesesAmortizacao: n('Meses para pagar o caminhão, na conta de quem decide comprar.', 1, 1200, { unidade: 'meses' }),
      usoMinimo: fracao('Frete do mês, como fração do custo, abaixo do qual o caminhão conta como ocioso.'),
    }),
  }),
  energia: g('Energia elétrica', {
    agenda: g('Agenda e preço das usinas', {
      memoriaOcupacao: fracao('Peso da ocupação acumulada na média móvel da usina (junto com o peso de hoje).'),
      pesoOcupacaoHoje: fracao('Peso da ocupação de hoje na média móvel.'),
      ocupacaoComFaltaOperador: fracao('Ocupação mínima assumida quando falta operador, para puxar contratação.'),
      folgaSobrecarga: n('A demanda precisa passar a oferta por este múltiplo para contar como sobrecarga.', 1, 10),
      ocupacaoAlta: fracao('Ocupação acima da qual o preço da energia sobe.'),
      ocupacaoBaixa: fracao('Ocupação abaixo da qual o preço pode cair (se há lucro).'),
      lucroMinimoParaBaixar: n('Lucro mínimo, em salários, para a usina baixar o preço.', 0, 100),
    }),
    porGerador: n('Energia por gerador por dia.', 0, 10000),
    porOperador: n('Energia que cada operador da usina consegue tocar por dia.', 0, 10000),
    porMinerio: n('Energia gerada por unidade de minério queimada.', 0, 10000),
    precoRef: n('Preço de referência da energia, em preços de comida.', 0, 100),
    custoGeradorRef: n('Preço de referência de um gerador.', 0, 1000000),
    custoUsinaRef: n('Preço de referência da obra da usina.', 0, 1000000),
    consumoCasaDia: n('Energia consumida por casa ligada por dia.', 0, 100),
    precoFatorEstatal: n('Fator de preço da usina estatal (0,85 = 15% abaixo da referência).', 0, 10),
    precoFatorMin: n('Menor fator de preço de uma usina privada.', 0, 10),
    precoFatorMax: n('Maior fator de preço de uma usina privada.', 0, 100),
    altaPrecoMes: n('Alta do preço no mês quando a usina está cheia ou no prejuízo.', 1, 5),
    baixaPrecoMes: n('Baixa do preço no mês quando sobra energia e há lucro.', 0, 1),
    diasSobrecargaNovoGerador: int('Dias de sobrecarga até a usina comprar outro gerador.', 1, 3650, { unidade: 'dias' }),
    obraSobreCusto: fracao('Parte do custo da usina que vai para a obra (o resto fica de caixa).'),
    minerioInicial: n('Minério em estoque quando a usina abre.', 0, 100000),
    usinaPrivada: g('Quando alguém abre uma usina privada', {
      riquezaMinimaSobreCusto: fracao('Patrimônio mínimo do investidor, como fração do custo da usina.'),
      chanceMes: fracao('Chance no mês de o investidor abrir a usina.'),
      aporteMaximoRiqueza: fracao('Maior fração do patrimônio que o investidor põe na usina.'),
    }),
  }),
});
