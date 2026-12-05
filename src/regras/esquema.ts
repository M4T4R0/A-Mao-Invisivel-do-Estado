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

export interface Regras {
  economia: {
    fatorProdutividadeComida: number;
    precoComidaOriginal: number;
    tetoEquipeEmpresa: number;
    bonusEquipePorMembro: number;
    bonusEquipeMax: number;
  };
  familias: {
    maxEstoqueComida: number;
    cestaCustoVida: { comida: number; moradia: number; bens: number; lazer: number; servicos: number };
    decaimentoBensDia: number;
    decaimentoMoradiaDia: number;
    ganhoBem: number;
    ganhoServicoCasa: number;
    tetoMoradiaRenda: number;
    tetoSecundarioRenda: number;
    tetoMoradiaPorNivel: Mapa<NivelCasa>;
  };
  setores: {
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
  moradia: {
    valorBaseCasa: Mapa<NivelCasa>;
    valorBasePredio: number;
    capacidadePredio: number;
    aluguelBasePredio: number;
    margemConstrutor: number;
    custoObraSobreValor: number;
    diasAteTenda: number;
  };
  lazer: {
    capacidade: Mapa<TipoLazer>;
    custoObra: Mapa<TipoLazer>;
    equipe: Mapa<TipoLazer>;
  };
  banco: {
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
  };
  governo: {
    precoTetoCongelamento: number;
    percentualImpressaoMoeda: number;
    valorProgramaSocial: number;
    pesosCanaisImpressao: { politica: number; social: number; contratos: number; credito: number };
    limitesFiscal: Record<Exclude<keyof PoliticaFiscal, 'avancado'>, [number, number]>;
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
  };
  transporte: {
    caminhao: { capacidade: number; velTrilha: number; velAsfalto: number; custoRef: number; diasEspera: number };
    horasMotoristaDia: number;
    horasCargaDescarga: number;
    horasAPeDia: number;
    freteBaseUn: number;
    fretePorCelulaUn: number;
    onibus: { passageirosDia: number; velTrilha: number; velAsfalto: number; esperaHoras: number; tarifaRef: number; custoRef: number };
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
    };
    posto: { margem: number; agioSemPosto: number; atendimentosFrentistaDia: number };
  };
  energia: {
    porGerador: number;
    porOperador: number;
    porMinerio: number;
    precoRef: number;
    custoGeradorRef: number;
    custoUsinaRef: number;
    consumoCasaDia: number;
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
export type No = Campo | CampoTexto | CampoFaixa | Grupo | MapaEsquema;

const n = (desc: string, min: number, max: number, extra: Partial<Campo> = {}): Campo => ({ tipo: 'numero', desc, min, max, ...extra });
const int = (desc: string, min: number, max: number, extra: Partial<Campo> = {}): Campo => n(desc, min, max, { inteiro: true, ...extra });
const g = (desc: string, campos: Record<string, No>): Grupo => ({ tipo: 'grupo', desc, campos });
const mapa = (desc: string, item: No): MapaEsquema => ({ tipo: 'mapa', desc, item });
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
    maxEstoqueComida: int('Dias de comida que uma pessoa guarda em casa.', 1, 60, { unidade: 'dias' }),
    cestaCustoVida: mapa('Quantidades da cesta de custo de vida de um adulto por mês, como num IPCA.', n('Quantidade por mês', 0, 100)),
    decaimentoBensDia: n('Quanto a barra de bens (roupas, ferramentas) cai por dia.', 0, 20),
    decaimentoMoradiaDia: n('Quanto a barra de moradia cai por dia.', 0, 20),
    ganhoBem: n('Quanto uma compra de bem enche a barra.', 0, 100),
    ganhoServicoCasa: n('Quanto um conserto na casa enche a barra de moradia.', 0, 100),
    tetoMoradiaRenda: fracao('Fração máxima da renda do mês para moradia (aluguel e manutenção).'),
    tetoSecundarioRenda: fracao('Fração máxima da renda do mês para bens.'),
    tetoMoradiaPorNivel: mapa('Barra máxima de moradia por nível de casa (0 = barraco, 3 = mansão).', n('Barra máxima', 0, 100)),
  }),
  setores: g('Setores de empresa', {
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
  moradia: g('Casas, prédios e construção', {
    valorBaseCasa: mapa('Valor base de uma casa por nível.', n('Valor', 0, 100000)),
    valorBasePredio: n('Valor base de um prédio de apartamentos.', 0, 100000),
    capacidadePredio: int('Famílias por prédio.', 1, 100),
    aluguelBasePredio: n('Aluguel base de um apartamento por mês.', 0, 10000),
    margemConstrutor: n('Preço da casa nova sobre o custo da obra (1,3 = +30%).', 1, 5),
    custoObraSobreValor: n('Custo da obra como fração do valor da casa.', 0, 5),
    diasAteTenda: int('Dias sem casa até a pessoa montar uma tenda.', 0, 365, { unidade: 'dias' }),
  }),
  lazer: g('Tavernas e teatros', {
    capacidade: mapa('Pessoas atendidas por dia.', int('Pessoas', 1, 1000)),
    custoObra: mapa('Custo da obra, em preços de comida.', n('Custo', 0, 100000)),
    equipe: mapa('Funcionários.', int('Pessoas', 0, 100)),
  }),
  banco: g('Banco Central e crédito', {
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
  }),
  governo: g('Governo e controles do jogador', {
    precoTetoCongelamento: n('Teto do preço da comida no congelamento de preços.', 0, 1000),
    percentualImpressaoMoeda: fracao('Quanto o botão de imprimir dinheiro injeta, como fração do dinheiro das pessoas.'),
    valorProgramaSocial: n('Valor do programa social.', 0, 1000000),
    pesosCanaisImpressao: mapa('Por onde entra o dinheiro impresso (pesos; são reajustados se algum canal não existir).', fracao('Peso')),
    limitesFiscal: mapa('Faixa permitida de cada controle da política fiscal.', { tipo: 'faixa', desc: 'Mínimo e máximo', min: -1000, max: 100000 }),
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
  }),
  transporte: g('Frete, ônibus e carros', {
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
    }),
    posto: g('Posto de combustível', {
      margem: n('Margem do posto sobre o custo do combustível.', 0, 10),
      agioSemPosto: n('Quanto o combustível sai mais caro sem posto (comprado no porto).', 1, 10),
      atendimentosFrentistaDia: n('Atendimentos por frentista por dia.', 1, 1000),
    }),
  }),
  energia: g('Energia elétrica', {
    porGerador: n('Energia por gerador por dia.', 0, 10000),
    porOperador: n('Energia que cada operador da usina consegue tocar por dia.', 0, 10000),
    porMinerio: n('Energia gerada por unidade de minério queimada.', 0, 10000),
    precoRef: n('Preço de referência da energia, em preços de comida.', 0, 100),
    custoGeradorRef: n('Preço de referência de um gerador.', 0, 1000000),
    custoUsinaRef: n('Preço de referência da obra da usina.', 0, 1000000),
    consumoCasaDia: n('Energia consumida por casa ligada por dia.', 0, 100),
  }),
});
