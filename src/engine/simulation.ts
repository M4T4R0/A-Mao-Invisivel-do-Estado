export type Profissao = 'fazendeiro' | 'artesao' | 'garimpeiro';

export type SetorEmpresa = 'fazenda_avancada' | 'fabrica' | 'luxo';

export type PerfilFamiliar = 'Dinastia' | 'Focado';

export type TierSocial =
  | 'Base da Pirâmide'
  | 'Classe Trabalhadora'
  | 'Classe Média Alta'
  | 'Elite'
  | 'Magnatas';

export type CargoCidadao =
  | 'Autônomo'
  | 'Desempregado'
  | 'Aprendiz'
  | 'Operário'
  | 'Especialista'
  | 'Gerente'
  | 'Dono / CEO';

export type LogTipo =
  | 'politica'
  | 'inflacao'
  | 'crise'
  | 'mercado'
  | 'demografia'
  | 'construcao'
  | 'empresa'
  | 'mobilidade';

export type NivelCasa = 0 | 1 | 2 | 3;

export type EstiloCabelo = 'curto' | 'longo' | 'careca' | 'topete';
export type Acessorio = 'chapeu_palha' | 'boina' | 'avental' | 'bandana' | 'mochila' | 'capacete' | 'nenhum';

export interface AparenciaCidadao {
  pele: string;
  cabeloCor: string;
  cabeloEstilo: EstiloCabelo;
  roupaCor: string;
  roupaSecundaria: string;
  acessorio: Acessorio;
  alturaOffset: number;
}

export interface Empresa {
  id: number;
  nome: string;
  setor: SetorEmpresa;
  donoId: number;
  caixa: number;
  dividaBanco: number;
  salarioBase: number;
  proLabore: number;
  precoFator: number;
  custoAdminMensal: number;
  valorMercado: number;
  receitaCiclo: number;
  receitaUltimoCiclo: number;
  lucroUltimoCiclo: number;
  ciclosPrejuizo: number;
  vagasAbertas: number;
  funcionariosIds: number[];
  x: number;
  y: number;
  ativa: boolean;
}

export interface Cidadao {
  id: number;
  nome: string;
  profissao: Profissao;
  aparencia: AparenciaCidadao;
  nivelCasa: NivelCasa;
  // Carteira / Conta Bancária (riqueza financeira líquida)
  dinheiro: number;
  // Estoque físico apenas para consumo diário (com teto realista)
  comida: number;
  preco_aceitavel: number;
  preco_servico: number;
  diasSemComer: number;
  idadeDias: number;
  expectativaVidaAnos: number;
  desvioExpectativaPct: number;
  // Atributos individuais (0 a 100)
  esforco: number;
  habilidade: number;
  sorte: number;
  ambicao: number;
  // Demografia, Família & Genética
  perfilFamiliar: PerfilFamiliar;
  paiId: number | null;
  maeId: number | null;
  filhosIds: number[];
  // Carreira & Mobilidade Social
  tier: TierSocial;
  tierAnterior: TierSocial;
  empresaId: number | null;
  cargo: CargoCidadao;
  salarioMensal: number;
  adiantamentoCiclo: number;
  rendaAutonomaCiclo: number;
  rendaAutonomaUltimoMes: number;
  diasDesempregado: number;
  patrimonioTotal: number;
  // Histórico pessoal
  totalGanho: number;
  totalGasto: number;
  comprasRealizadas: number;
  vendasRealizadas: number;
  ultimoDiaFilho: number;
  filhosGerados: number;
  causaMorte?: 'fome' | 'velhice';
  vivo: boolean;
  // Posição no mapa
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  targetX: number;
  targetY: number;
  ultimaAcao: string;
  comprouHoje: boolean;
  vendeuHoje: number;
  foiAoMercadoHoje: boolean;
}

export interface EventoLog {
  id: number;
  dia: number;
  tipo: LogTipo;
  mensagem: string;
}

export interface PontoHistorico {
  dia: number;
  precoMedio: number;
  populacao: number;
  mortesAcumuladas: number;
  dinheiroCirculacao: number;
  dividaPublica: number;
  caixaGoverno: number;
  escassezPct: number;
  pctRiquezaTop1: number;
  pctRiquezaTop10: number;
  pctRiquezaMediaAlta: number;
  pctRiquezaTrabalhadora: number;
  pctRiquezaBase: number;
  subiramTier: number;
  cairamTier: number;
  empresasAtivas: number;
  falenciasAcumuladas: number;
  salarioMedioMensal: number;
  taxaDesempregoPct: number;
}

export interface EstadoSimulacao {
  mapaSeed: number;
  dia: number;
  cidadaos: Cidadao[];
  empresas: Empresa[];
  nextId: number;
  nextEmpresaId: number;
  mortesPorFome: number;
  mortesPorVelhice: number;
  nascimentos: number;
  diasNascimentos: number[];
  taxaNatalidadeAnualPct: number;
  salarioMedioMensal: number;
  taxaDesempregoPct: number;
  totalOuroGarimpado: number;
  casasConstruidas: number;
  falencias: number;
  totalSubiramTier: number;
  totalCairamTier: number;
  ultimoCicloSubiram: number;
  ultimoCicloCairam: number;
  aliquotaImposto: number;
  caixaGoverno: number;
  totalGastoObrasPublicas: number;
  reservaBanco: number;
  dividaPublica: number;
  creditoBancarioTotal: number;
  congelamentoAtivo: boolean;
  precoTeto: number;
  precoMedioComida: number;
  volumeComidaNegociada: number;
  escassezUltimaRodada: number;
  compradoresUltimaRodada: number;
  historico: PontoHistorico[];
  logs: EventoLog[];
  nextLogId: number;
  ultimoDiaImpressao: number;
}

const PRIMEIROS_NOMES = [
  'Ana', 'Arthur', 'Aurora', 'Beatriz', 'Bento', 'Bernardo', 'Bruno', 'Caio',
  'Camila', 'Catarina', 'Cauã', 'Cecília', 'Clara', 'Clarice', 'Daniel', 'Davi',
  'Eduardo', 'Elena', 'Eloá', 'Enzo', 'Esther', 'Felipe', 'Fernanda', 'Francisco',
  'Gabriel', 'Gabriela', 'Gael', 'Giovanna', 'Gustavo', 'Heitor', 'Helena', 'Henrique',
  'Inácio', 'Isabel', 'Isabela', 'João', 'Joãozinho', 'Joaquim', 'Julia', 'Juliana',
  'Lara', 'Larissa', 'Laura', 'Leonardo', 'Letícia', 'Lívia', 'Lorenzo', 'Lucas',
  'Lúcia', 'Luiz', 'Manuela', 'Marcelo', 'Mariana', 'Mateus', 'Miguel', 'Murilo',
  'Natália', 'Nicolas', 'Olívia', 'Otávio', 'Paula', 'Pedro', 'Rafael', 'Raquel',
  'Raul', 'Renata', 'Rodrigo', 'Samuel', 'Sofia', 'Stella', 'Theo', 'Thiago',
  'Tomás', 'Valentina', 'Valéria', 'Vicente', 'Vítor', 'Yasmin'
];

const SOBRENOMES = [
  'Albuquerque', 'Almeida', 'Alves', 'Andrade', 'Araújo', 'Azevedo', 'Barbosa', 'Barros',
  'Bastos', 'Batista', 'Bezerra', 'Borges', 'Braga', 'Campos', 'Cardoso', 'Carvalho',
  'Castro', 'Cavalcante', 'Coelho', 'Correia', 'Costa', 'Cruz', 'Cunha', 'Dias',
  'Duarte', 'Farias', 'Fernandes', 'Ferreira', 'Fonseca', 'Freitas', 'Garcia', 'Gomes',
  'Gonçalves', 'Guimarães', 'Lima', 'Lopes', 'Machado', 'Marques', 'Martins', 'Medeiros',
  'Melo', 'Mendes', 'Miranda', 'Monteiro', 'Moraes', 'Moreira', 'Moura', 'Nascimento',
  'Nogueira', 'Nunes', 'Oliveira', 'Pacheco', 'Peixoto', 'Pereira', 'Pinto', 'Pires',
  'Queiroz', 'Ramos', 'Reis', 'Ribeiro', 'Rocha', 'Rodrigues', 'Salles', 'Santana',
  'Santos', 'Silva', 'Silveira', 'Soares', 'Souza', 'Tavares', 'Teixeira', 'Vieira'
];

const APELIDOS_OPCIONAIS = ['da Serra', 'do Vale', 'do Campo', 'da Praça', 'da Ponte', 'do Moinho'];
const PREFIXOS_EMPRESA: Record<SetorEmpresa, string[]> = {
  fazenda_avancada: ['AgroVale', 'Colheita Real', 'Granja Dourada', 'Terras do Sul', 'Semente Forte'],
  fabrica: ['Manufatura', 'Indústria', 'Oficina Central', 'Metalúrgica', 'Fiação'],
  luxo: ['Casa Nobre', 'Atelier Imperial', 'Galeria', 'Joalheria', 'Estúdio'],
};

const PELES = ['#FAD7B8', '#F5CBA7', '#E0AC69', '#C68642', '#8D5524'];
const CABELOS_COR = ['#1C1917', '#451A03', '#78350F', '#D97706', '#991B1B', '#94A3B8', '#3F2E21'];
const CABELOS_ESTILO: EstiloCabelo[] = ['curto', 'longo', 'careca', 'topete'];

const ROUPAS_FAZENDEIRO = [
  ['#15803D', '#3F6212'],
  ['#166534', '#713F12'],
  ['#047857', '#78350F'],
  ['#4D7C0F', '#854D0E'],
  ['#0F766E', '#92400E'],
];

const ROUPAS_ARTESAO = [
  ['#D97706', '#78350F'],
  ['#B45309', '#1E3A8A'],
  ['#C2410C', '#334155'],
  ['#0369A1', '#475569'],
  ['#9333EA', '#1E293B'],
  ['#BE123C', '#3F3F46'],
];

const ROUPAS_GARIMPEIRO = [
  ['#475569', '#1E293B'],
  ['#78716C', '#44403C'],
  ['#854D0E', '#334155'],
];

export const NOMES_NIVEL_CASA: Record<NivelCasa, string> = {
  0: 'Tenda de Lona',
  1: 'Cabana de Madeira',
  2: 'Casa de Alvenaria',
  3: 'Mansão Nobre',
};

export const NOMES_SETOR_EMPRESA: Record<SetorEmpresa, string> = {
  fazenda_avancada: 'Fazenda Avançada',
  fabrica: 'Fábrica de Bens',
  luxo: 'Serviços de Luxo',
};

export const ORDEM_TIERS: Record<TierSocial, number> = {
  'Base da Pirâmide': 0,
  'Classe Trabalhadora': 1,
  'Classe Média Alta': 2,
  'Elite': 3,
  'Magnatas': 4,
};

export const EXPECTATIVA_MEDIA_VIDA = 78;
export const PRECO_TETO_CONGELAMENTO = 6.0;
export const VALOR_IMPRESSAO_MOEDA = 3000;
export const VALOR_PROGRAMA_SOCIAL = 1500;
export const TAXA_JUROS_DIVIDA_30D = 0.06;
export const TAXA_JUROS_BANCO_MENSAL = 0.08;
const MAX_ESTOQUE_COMIDA_CONSUMIDOR = 4;
const MAX_ESTOQUE_COMIDA_PRODUTOR = 10;

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function gerarNomeAleatorio(nomesUsados?: Set<string>): string {
  for (let tentativa = 0; tentativa < 16; tentativa++) {
    const p1 = pick(PRIMEIROS_NOMES);
    const s1 = pick(SOBRENOMES);
    const nome =
      Math.random() < 0.16 ? `${p1} ${s1} ${pick(APELIDOS_OPCIONAIS)}` : `${p1} ${s1}`;
    if (!nomesUsados || !nomesUsados.has(nome)) {
      nomesUsados?.add(nome);
      return nome;
    }
  }
  const fallback = `${pick(PRIMEIROS_NOMES)} ${pick(SOBRENOMES)} ${pick(SOBRENOMES)}`;
  nomesUsados?.add(fallback);
  return fallback;
}

function gerarAparenciaUnica(profissao: Profissao): AparenciaCidadao {
  const paleta =
    profissao === 'fazendeiro'
      ? pick(ROUPAS_FAZENDEIRO)
      : profissao === 'garimpeiro'
        ? pick(ROUPAS_GARIMPEIRO)
        : pick(ROUPAS_ARTESAO);

  let acessorio: Acessorio = 'nenhum';
  const r = Math.random();
  if (profissao === 'fazendeiro') {
    if (r < 0.60) acessorio = 'chapeu_palha';
    else if (r < 0.80) acessorio = 'bandana';
    else if (r < 0.92) acessorio = 'mochila';
  } else if (profissao === 'garimpeiro') {
    if (r < 0.72) acessorio = 'capacete';
    else acessorio = 'mochila';
  } else {
    if (r < 0.42) acessorio = 'avental';
    else if (r < 0.68) acessorio = 'boina';
    else if (r < 0.84) acessorio = 'bandana';
    else if (r < 0.93) acessorio = 'mochila';
  }

  return {
    pele: pick(PELES),
    cabeloCor: pick(CABELOS_COR),
    cabeloEstilo: pick(CABELOS_ESTILO),
    roupaCor: paleta[0],
    roupaSecundaria: paleta[1],
    acessorio,
    alturaOffset: Math.random() < 0.45 ? 1 : 0,
  };
}

function posFazenda(idx: number, total: number, mapaSeed: number): { x: number; y: number } {
  const offset = (mapaSeed % 100) * 0.0628;
  const angle = offset + (idx / Math.max(1, total)) * Math.PI * 2 + (Math.random() - 0.5) * 0.24;
  const radius = 0.34 + Math.random() * 0.10;
  return {
    x: Math.max(0.08, Math.min(0.92, 0.5 + Math.cos(angle) * radius * 1.12)),
    y: Math.max(0.10, Math.min(0.90, 0.5 + Math.sin(angle) * radius * 0.90)),
  };
}

function posOficina(idx: number, total: number, mapaSeed: number): { x: number; y: number } {
  const offset = (mapaSeed % 77) * 0.081;
  const angle = offset + (idx / Math.max(1, total)) * Math.PI * 2 + (Math.random() - 0.5) * 0.26;
  const radius = 0.20 + Math.random() * 0.08;
  return {
    x: Math.max(0.13, Math.min(0.87, 0.5 + Math.cos(angle) * radius * 1.08)),
    y: Math.max(0.13, Math.min(0.87, 0.5 + Math.sin(angle) * radius * 0.90)),
  };
}

function posGarimpo(idx: number, total: number, mapaSeed: number): { x: number; y: number } {
  const offset = (mapaSeed % 53) * 0.11;
  const angle = offset + (idx / Math.max(1, total)) * 1.6 - 0.8;
  const radius = 0.37 + Math.random() * 0.07;
  return {
    x: Math.max(0.10, Math.min(0.90, 0.5 + Math.cos(angle) * radius * 1.10)),
    y: Math.max(0.11, Math.min(0.89, 0.5 + Math.sin(angle) * radius * 0.88)),
  };
}

function gerarExpectativaIndividual(): { anos: number; desvioPct: number } {
  const u = (Math.random() + Math.random()) / 2;
  const desvioPct = Math.round(-18 + u * 40);
  const anos = Number((EXPECTATIVA_MEDIA_VIDA * (1 + desvioPct / 100)).toFixed(1));
  return { anos, desvioPct };
}

function herdarAtributo(a: number, b: number): number {
  const media = (a + b) / 2;
  const variacao = (Math.random() - 0.5) * 34;
  return Math.max(5, Math.min(100, Math.round(media + variacao)));
}

interface GeneticaOpcional {
  esforco: number;
  habilidade: number;
  ambicao: number;
  paiId: number | null;
  maeId: number | null;
}

function criarCidadao(
  id: number,
  profissao: Profissao,
  idxInGroup: number,
  totalInGroup: number,
  mapaSeed: number,
  nomesUsados: Set<string>,
  idadeInicialAnos?: number,
  dinheiroInicial?: number,
  comidaInicial?: number,
  precoBase?: number,
  genetica?: GeneticaOpcional
): Cidadao {
  const home =
    profissao === 'fazendeiro'
      ? posFazenda(idxInGroup, totalInGroup, mapaSeed)
      : profissao === 'garimpeiro'
        ? posGarimpo(idxInGroup, totalInGroup, mapaSeed)
        : posOficina(idxInGroup, totalInGroup, mapaSeed);

  const precoInicial =
    precoBase ?? (profissao === 'fazendeiro' ? 9.5 + Math.random() * 3.5 : 10.5 + Math.random() * 4.5);

  const exp = gerarExpectativaIndividual();
  const anos = idadeInicialAnos ?? 18 + Math.floor(Math.random() * 19);
  const dinheiro = dinheiroInicial ?? 80 + Math.random() * 50;

  return {
    id,
    nome: gerarNomeAleatorio(nomesUsados),
    profissao,
    aparencia: gerarAparenciaUnica(profissao),
    nivelCasa: 0,
    dinheiro,
    comida: comidaInicial ?? 2,
    preco_aceitavel: Number(precoInicial.toFixed(2)),
    preco_servico: Number((8.0 + Math.random() * 4.0).toFixed(2)),
    diasSemComer: 0,
    idadeDias: anos * 365 + (idadeInicialAnos === 0 ? 0 : Math.floor(Math.random() * 365)),
    expectativaVidaAnos: exp.anos,
    desvioExpectativaPct: exp.desvioPct,
    esforco: genetica ? genetica.esforco : 15 + Math.floor(Math.random() * 85),
    habilidade: genetica ? genetica.habilidade : 15 + Math.floor(Math.random() * 85),
    sorte: Math.floor(Math.random() * 101),
    ambicao: genetica ? genetica.ambicao : Math.floor(Math.random() * 101),
    perfilFamiliar: Math.random() < 0.5 ? 'Dinastia' : 'Focado',
    paiId: genetica ? genetica.paiId : null,
    maeId: genetica ? genetica.maeId : null,
    filhosIds: [],
    tier: 'Classe Trabalhadora',
    tierAnterior: 'Classe Trabalhadora',
    empresaId: null,
    cargo: 'Autônomo',
    salarioMensal: 0,
    adiantamentoCiclo: 0,
    rendaAutonomaCiclo: 0,
    rendaAutonomaUltimoMes: 180,
    diasDesempregado: 0,
    patrimonioTotal: dinheiro,
    totalGanho: 0,
    totalGasto: 0,
    comprasRealizadas: 0,
    vendasRealizadas: 0,
    ultimoDiaFilho: -400,
    filhosGerados: 0,
    vivo: true,
    x: home.x,
    y: home.y,
    homeX: home.x,
    homeY: home.y,
    targetX: home.x,
    targetY: home.y,
    ultimaAcao: 'Montou acampamento inicial',
    comprouHoje: false,
    vendeuHoje: 0,
    foiAoMercadoHoje: false,
  };
}

function criarEmpresaInicial(
  empresaId: number,
  dono: Cidadao,
  setor: SetorEmpresa,
  capitalProprio: number,
  emprestimo: number,
  precoFatorInicial = 1.0,
  salarioBaseOverride?: number
): Empresa {
  const salarioBase =
    salarioBaseOverride ??
    (setor === 'fazenda_avancada' ? 185 : setor === 'fabrica' ? 215 : 255);
  const proLabore = Math.round(salarioBase * 1.55);
  const caixaInicial = capitalProprio + emprestimo;

  const emp: Empresa = {
    id: empresaId,
    nome: `${pick(PREFIXOS_EMPRESA[setor])} ${dono.nome.split(' ')[0]}`,
    setor,
    donoId: dono.id,
    caixa: caixaInicial,
    dividaBanco: emprestimo,
    salarioBase,
    proLabore,
    precoFator: precoFatorInicial,
    custoAdminMensal: 0,
    valorMercado: Math.max(120, caixaInicial * 1.35),
    receitaCiclo: 0,
    receitaUltimoCiclo: salarioBase * 2.5,
    lucroUltimoCiclo: 0,
    ciclosPrejuizo: 0,
    vagasAbertas: 0,
    funcionariosIds: [],
    x: Math.max(0.14, Math.min(0.86, dono.homeX + (Math.random() - 0.5) * 0.05)),
    y: Math.max(0.14, Math.min(0.86, dono.homeY + (Math.random() - 0.5) * 0.05)),
    ativa: true,
  };

  dono.empresaId = emp.id;
  dono.cargo = 'Dono / CEO';
  dono.salarioMensal = proLabore;
  return emp;
}

function recalcularTiersEDistribuicao(
  estado: EstadoSimulacao,
  atualizarAnterior: boolean
): {
  pctTop1: number;
  pctTop10: number;
  pctMediaAlta: number;
  pctTrabalhadora: number;
  pctBase: number;
  subiram: number;
  cairam: number;
} {
  const vivos = estado.cidadaos.filter((c) => c.vivo);
  if (vivos.length === 0) {
    return {
      pctTop1: 0,
      pctTop10: 0,
      pctMediaAlta: 0,
      pctTrabalhadora: 0,
      pctBase: 0,
      subiram: 0,
      cairam: 0,
    };
  }

  const empresasById = new Map<number, Empresa>();
  for (const e of estado.empresas) {
    if (e.ativa) empresasById.set(e.id, e);
  }

  // Real financial net worth: liquid bank account money + equity value of owned company
  for (const c of vivos) {
    let valEmp = 0;
    if (c.empresaId !== null && c.cargo === 'Dono / CEO') {
      const emp = empresasById.get(c.empresaId);
      if (emp) valEmp = Math.max(0, emp.valorMercado - emp.dividaBanco);
    }
    c.patrimonioTotal = Math.max(0, c.dinheiro + valEmp);
  }

  const ordenados = [...vivos].sort((a, b) => a.patrimonioTotal - b.patrimonioTotal);
  const n = ordenados.length;
  const top1Count = Math.max(1, Math.round(n * 0.01));
  const top10Total = Math.max(top1Count + 1, Math.round(n * 0.10));
  const mediaAltaCount = Math.max(1, Math.round(n * 0.10));
  const baseCount = Math.floor(n * 0.40);

  let sumTop1 = 0;
  let sumTop10 = 0;
  let sumMediaAlta = 0;
  let sumTrabalhadora = 0;
  let sumBase = 0;
  let totalRiqueza = 0;

  let subiram = 0;
  let cairam = 0;

  for (let i = 0; i < n; i++) {
    const c = ordenados[i];
    if (atualizarAnterior) {
      c.tierAnterior = c.tier;
    }

    let novoTier: TierSocial;
    if (i >= n - top1Count) {
      novoTier = 'Magnatas';
      sumTop1 += c.patrimonioTotal;
    } else if (i >= n - top10Total) {
      novoTier = 'Elite';
      sumTop10 += c.patrimonioTotal;
    } else if (i >= n - top10Total - mediaAltaCount) {
      novoTier = 'Classe Média Alta';
      sumMediaAlta += c.patrimonioTotal;
    } else if (i < baseCount) {
      novoTier = 'Base da Pirâmide';
      sumBase += c.patrimonioTotal;
    } else {
      novoTier = 'Classe Trabalhadora';
      sumTrabalhadora += c.patrimonioTotal;
    }

    totalRiqueza += c.patrimonioTotal;

    if (atualizarAnterior) {
      const diff = ORDEM_TIERS[novoTier] - ORDEM_TIERS[c.tierAnterior];
      if (diff > 0) subiram += 1;
      else if (diff < 0) cairam += 1;
    }

    c.tier = novoTier;
  }

  const denom = Math.max(1, totalRiqueza);
  return {
    pctTop1: Number(((sumTop1 / denom) * 100).toFixed(1)),
    pctTop10: Number(((sumTop10 / denom) * 100).toFixed(1)),
    pctMediaAlta: Number(((sumMediaAlta / denom) * 100).toFixed(1)),
    pctTrabalhadora: Number(((sumTrabalhadora / denom) * 100).toFixed(1)),
    pctBase: Number(((sumBase / denom) * 100).toFixed(1)),
    subiram,
    cairam,
  };
}

export function criarEstadoInicial(): EstadoSimulacao {
  const mapaSeed = Math.floor(Math.random() * 900000) + 100000;
  const totalFazendeiros = 23;
  const totalArtesaos = 34;
  const totalGarimpeiros = 3;
  const cidadaos: Cidadao[] = [];
  const nomesUsados = new Set<string>();
  let nextId = 1;

  for (let i = 0; i < totalFazendeiros; i++) {
    cidadaos.push(
      criarCidadao(nextId++, 'fazendeiro', i, totalFazendeiros, mapaSeed, nomesUsados)
    );
  }
  for (let i = 0; i < totalArtesaos; i++) {
    cidadaos.push(
      criarCidadao(nextId++, 'artesao', i, totalArtesaos, mapaSeed, nomesUsados)
    );
  }
  for (let i = 0; i < totalGarimpeiros; i++) {
    cidadaos.push(
      criarCidadao(nextId++, 'garimpeiro', i, totalGarimpeiros, mapaSeed, nomesUsados)
    );
  }

  const empresas: Empresa[] = [];
  let nextEmpresaId = 1;
  const candidatos = [...cidadaos]
    .filter((c) => c.profissao !== 'garimpeiro')
    .sort((a, b) => b.ambicao + b.sorte - (a.ambicao + a.sorte));
  const setoresIniciais: SetorEmpresa[] = ['fazenda_avancada', 'fabrica', 'luxo'];

  for (let i = 0; i < setoresIniciais.length && i < candidatos.length; i++) {
    const dono = candidatos[i];
    dono.dinheiro += 240;
    const capProprio = Math.min(dono.dinheiro * 0.55, 160);
    dono.dinheiro -= capProprio;
    const emp = criarEmpresaInicial(nextEmpresaId++, dono, setoresIniciais[i], capProprio, 220);
    empresas.push(emp);
  }

  for (const emp of empresas) {
    const vagas = 4;
    const setorProf: Profissao = emp.setor === 'fazenda_avancada' ? 'fazendeiro' : 'artesao';
    const candidatosSetor = cidadaos
      .filter((c) => c.empresaId === null && c.profissao === setorProf)
      .sort((a, b) => b.sorte + Math.random() * 35 - (a.sorte + Math.random() * 35));
    for (let v = 0; v < vagas && candidatosSetor.length > 0; v++) {
      const worker = candidatosSetor.shift()!;
      worker.empresaId = emp.id;
      worker.cargo = 'Operário';
      worker.salarioMensal = emp.salarioBase;
      // Initial signing liquidity so monthly Day-30 payroll works smoothly from Month 1
      worker.dinheiro += Math.round(emp.salarioBase * 0.35);
      emp.funcionariosIds.push(worker.id);
      worker.ultimaAcao = `Contratado por ${emp.nome} ($${emp.salarioBase}/mês)`;
    }
  }

  // Initial unemployed job-seekers (~6.7% starting unemployment)
  const livresIniciais = cidadaos.filter((c) => c.empresaId === null && c.profissao === 'artesao');
  for (let i = 0; i < Math.min(4, livresIniciais.length); i++) {
    livresIniciais[i].cargo = 'Desempregado';
    livresIniciais[i].dinheiro += 60;
    livresIniciais[i].ultimaAcao = 'Procurando vaga assalariada';
  }

  const assalariadosInit = cidadaos.filter(
    (c) => c.empresaId !== null && c.cargo !== 'Dono / CEO' && c.cargo !== 'Autônomo' && c.cargo !== 'Desempregado'
  );
  const salMedioInit =
    assalariadosInit.length > 0
      ? Number(
          (
            assalariadosInit.reduce((s, c) => s + c.salarioMensal, 0) / assalariadosInit.length
          ).toFixed(0)
        )
      : 0;
  const desempInit = cidadaos.filter((c) => c.cargo === 'Desempregado').length;
  const taxaDesempInit = Number(((desempInit / Math.max(1, cidadaos.length)) * 100).toFixed(1));

  const estado: EstadoSimulacao = {
    mapaSeed,
    dia: 0,
    cidadaos,
    empresas,
    nextId,
    nextEmpresaId,
    mortesPorFome: 0,
    mortesPorVelhice: 0,
    nascimentos: 0,
    diasNascimentos: [],
    taxaNatalidadeAnualPct: 0,
    salarioMedioMensal: salMedioInit,
    taxaDesempregoPct: taxaDesempInit,
    totalOuroGarimpado: 0,
    casasConstruidas: 0,
    falencias: 0,
    totalSubiramTier: 0,
    totalCairamTier: 0,
    ultimoCicloSubiram: 0,
    ultimoCicloCairam: 0,
    aliquotaImposto: 0,
    caixaGoverno: 0,
    totalGastoObrasPublicas: 0,
    reservaBanco: 600,
    dividaPublica: 0,
    creditoBancarioTotal: empresas.reduce((s, e) => s + e.dividaBanco, 0),
    congelamentoAtivo: false,
    precoTeto: PRECO_TETO_CONGELAMENTO,
    precoMedioComida: 11.5,
    volumeComidaNegociada: 0,
    escassezUltimaRodada: 0,
    compradoresUltimaRodada: 0,
    historico: [],
    logs: [
      {
        id: 1,
        dia: 0,
        tipo: 'demografia',
        mensagem:
          'Sociedade fundada com 60 cidadãos, mercado de trabalho dinâmico (salários mensais por oferta/procura), genética e herança.',
      },
    ],
    nextLogId: 2,
    ultimoDiaImpressao: -999,
  };

  const dist = recalcularTiersEDistribuicao(estado, false);
  const dinheiroTotal = cidadaos.reduce((acc, c) => acc + c.dinheiro, 0);
  const precoMedio =
    cidadaos.reduce((acc, c) => acc + c.preco_aceitavel, 0) / cidadaos.length;
  estado.precoMedioComida = Number(precoMedio.toFixed(2));

  estado.historico.push({
    dia: 0,
    precoMedio: estado.precoMedioComida,
    populacao: cidadaos.length,
    mortesAcumuladas: 0,
    dinheiroCirculacao: Number(dinheiroTotal.toFixed(2)),
    dividaPublica: 0,
    caixaGoverno: 0,
    escassezPct: 0,
    pctRiquezaTop1: dist.pctTop1,
    pctRiquezaTop10: dist.pctTop10,
    pctRiquezaMediaAlta: dist.pctMediaAlta,
    pctRiquezaTrabalhadora: dist.pctTrabalhadora,
    pctRiquezaBase: dist.pctBase,
    subiramTier: 0,
    cairamTier: 0,
    empresasAtivas: empresas.length,
    falenciasAcumuladas: 0,
    salarioMedioMensal: salMedioInit,
    taxaDesempregoPct: taxaDesempInit,
  });

  return estado;
}

function adicionarLog(
  estado: EstadoSimulacao,
  tipo: LogTipo,
  mensagem: string
): void {
  estado.logs.unshift({
    id: estado.nextLogId++,
    dia: estado.dia,
    tipo,
    mensagem,
  });
  if (estado.logs.length > 90) {
    estado.logs.length = 90;
  }
}

function executarUmDiaMutavel(
  estado: EstadoSimulacao,
  registrarPontoHistorico: boolean,
  nomesUsados: Set<string>
): void {
  estado.dia += 1;
  const vivos = estado.cidadaos.filter((c) => c.vivo);
  if (vivos.length === 0) return;

  const vivosById = new Map<number, Cidadao>();
  for (const c of vivos) vivosById.set(c.id, c);

  const empresasAtivas = estado.empresas.filter((e) => e.ativa);
  const empresasById = new Map<number, Empresa>();
  for (const e of empresasAtivas) empresasById.set(e.id, e);

  // 1. Price-Reactive Supply, Unemployed Transition & Dynamic Profession Migration
  const fazendeirosAutonomos = vivos.filter(
    (c) =>
      c.profissao === 'fazendeiro' &&
      c.empresaId === null &&
      c.cargo === 'Autônomo' &&
      c.idadeDias >= 16 * 365
  );
  const artesaosAutonomosElegiveis = vivos.filter(
    (c) =>
      c.profissao === 'artesao' &&
      c.empresaId === null &&
      c.cargo === 'Autônomo' &&
      c.idadeDias >= 16 * 365
  );
  const garimpeirosAtivos = vivos.filter(
    (c) =>
      c.profissao === 'garimpeiro' &&
      c.empresaId === null &&
      c.cargo === 'Autônomo' &&
      c.idadeDias >= 16 * 365
  );
  const fazendasAvancadas = empresasAtivas.filter((e) => e.setor === 'fazenda_avancada');
  const trabalhadoresComida =
    vivos.filter((c) => c.profissao === 'fazendeiro' && c.cargo === 'Autônomo' && c.idadeDias >= 16 * 365).length +
    fazendasAvancadas.reduce((acc, e) => acc + e.funcionariosIds.length, 0);

  const razaoProdutores = trabalhadoresComida / Math.max(1, vivos.length);
  const escassezReal = estado.escassezUltimaRodada >= Math.max(2, Math.round(vivos.length * 0.06));
  const comidaAltaDemanda =
    !estado.congelamentoAtivo &&
    (estado.precoMedioComida >= 12.5 || escassezReal || razaoProdutores < 0.32);
  const comidaExcesso =
    estado.precoMedioComida <= 6.2 && estado.escassezUltimaRodada === 0 && razaoProdutores > 0.36;

  if (comidaAltaDemanda && artesaosAutonomosElegiveis.length > 0 && (escassezReal || estado.dia % 2 === 0)) {
    artesaosAutonomosElegiveis.sort((a, b) => a.dinheiro - b.dinheiro);
    const qtdMigrar = Math.min(2, artesaosAutonomosElegiveis.length);
    for (let m = 0; m < qtdMigrar; m++) {
      const migrante = artesaosAutonomosElegiveis[m];
      migrante.profissao = 'fazendeiro';
      migrante.preco_aceitavel = Number(Math.max(6, estado.precoMedioComida * 1.02).toFixed(2));
      const novaCasa = posFazenda(migrante.id, vivos.length, estado.mapaSeed);
      migrante.homeX = novaCasa.x;
      migrante.homeY = novaCasa.y;
      migrante.ultimaAcao = `Migrou para Fazenda atraído por comida a $${estado.precoMedioComida.toFixed(2)}`;
    }
  } else if (comidaExcesso && fazendeirosAutonomos.length > 8 && estado.dia % 2 === 0) {
    fazendeirosAutonomos.sort((a, b) => b.habilidade - a.habilidade);
    const migrante = fazendeirosAutonomos[0];
    migrante.profissao = 'artesao';
    migrante.preco_aceitavel = Number(Math.max(6, estado.precoMedioComida * 1.1).toFixed(2));
    const novaOficina = posOficina(migrante.id, vivos.length, estado.mapaSeed);
    migrante.homeX = novaOficina.x;
    migrante.homeY = novaOficina.y;
    migrante.ultimaAcao = `Migrou para Artesanato após queda no preço da comida`;
  }

  // Subsistence safeguard: hungry autonomous or unemployed citizens with low cash turn to farming instead of starving
  for (const c of vivos) {
    if (
      c.empresaId === null &&
      c.idadeDias >= 16 * 365 &&
      c.diasSemComer >= 1 &&
      c.dinheiro < Math.max(4, estado.precoMedioComida * 1.8) &&
      (c.profissao === 'artesao' || c.profissao === 'garimpeiro' || c.cargo === 'Desempregado')
    ) {
      c.cargo = 'Autônomo';
      c.diasDesempregado = 0;
      c.profissao = 'fazendeiro';
      c.aparencia = gerarAparenciaUnica('fazendeiro');
      const novaCasa = posFazenda(c.id, vivos.length, estado.mapaSeed);
      c.homeX = novaCasa.x;
      c.homeY = novaCasa.y;
      c.ultimaAcao = 'Passou a cultivar alimentos para subsistência';
    }
  }

  // Organic Money Supply Backing: balance Garimpeiros (~4%–6% of population)
  const dinheiroTotalInicio = vivos.reduce((acc, x) => acc + x.dinheiro, 0);
  const dinheiroPerCapita = dinheiroTotalInicio / Math.max(1, vivos.length);
  const alvoMinGarimpeiros = Math.max(2, Math.round(vivos.length * 0.04));
  const alvoMaxGarimpeiros = Math.max(3, Math.round(vivos.length * 0.06));
  if (
    estado.dia % 5 === 0 &&
    !comidaAltaDemanda &&
    garimpeirosAtivos.length < alvoMinGarimpeiros &&
    artesaosAutonomosElegiveis.length > 2
  ) {
    const cand = artesaosAutonomosElegiveis.sort((a, b) => a.dinheiro - b.dinheiro)[0];
    if (cand) {
      cand.profissao = 'garimpeiro';
      cand.aparencia = gerarAparenciaUnica('garimpeiro');
      const posG = posGarimpo(cand.id, Math.max(3, alvoMinGarimpeiros), estado.mapaSeed);
      cand.homeX = posG.x;
      cand.homeY = posG.y;
      cand.ultimaAcao = 'Começou a garimpar moedas de ouro na serra';
    }
  } else if (
    estado.dia % 5 === 0 &&
    (garimpeirosAtivos.length > alvoMaxGarimpeiros || (comidaAltaDemanda && garimpeirosAtivos.length > 2))
  ) {
    const mig = garimpeirosAtivos[0];
    if (mig) {
      mig.profissao = comidaAltaDemanda ? 'fazendeiro' : 'artesao';
      mig.aparencia = gerarAparenciaUnica(mig.profissao);
      const novaCasa =
        mig.profissao === 'fazendeiro'
          ? posFazenda(mig.id, vivos.length, estado.mapaSeed)
          : posOficina(mig.id, vivos.length, estado.mapaSeed);
      mig.homeX = novaCasa.x;
      mig.homeY = novaCasa.y;
      mig.ultimaAcao = `Deixou o garimpo e virou ${mig.profissao}`;
    }
  }

  // 1.5 Parental & Community Child Support (<16 years consume 0.5 food/day paid by parents)
  const adultosProvedores = vivos
    .filter((a) => a.idadeDias >= 16 * 365 && a.dinheiro > estado.precoMedioComida * 2.0)
    .sort((a, b) => b.dinheiro - a.dinheiro);
  let provIdx = 0;
  for (const c of vivos) {
    if (c.idadeDias < 16 * 365 && c.comida < 0.8) {
      c.preco_aceitavel = Number(Math.max(c.preco_aceitavel, estado.precoMedioComida * 1.35).toFixed(2));
      const pai = c.paiId ? vivosById.get(c.paiId) : undefined;
      const mae = c.maeId ? vivosById.get(c.maeId) : undefined;
      const paisVivos = [pai, mae]
        .filter((p): p is Cidadao => Boolean(p && p.vivo))
        .sort((a, b) => b.comida + b.dinheiro - (a.comida + a.dinheiro));

      const provedorDireto = paisVivos[0];
      if (provedorDireto && provedorDireto.comida >= 1.5) {
        provedorDireto.comida -= 0.5;
        c.comida += 0.5;
      } else if (
        c.dinheiro < estado.precoMedioComida * 1.4 &&
        provedorDireto &&
        provedorDireto.dinheiro > estado.precoMedioComida * 1.3
      ) {
        const mesada = Math.min(provedorDireto.dinheiro * 0.25, estado.precoMedioComida * 1.45);
        provedorDireto.dinheiro -= mesada;
        provedorDireto.totalGasto += mesada;
        c.dinheiro += mesada;
        c.totalGanho += mesada;
      } else if (
        c.dinheiro < estado.precoMedioComida * 1.4 &&
        adultosProvedores.length > 0
      ) {
        const benfeitor = adultosProvedores[provIdx % adultosProvedores.length];
        provIdx += 1;
        const mesada = Math.min(benfeitor.dinheiro * 0.2, estado.precoMedioComida * 1.45);
        if (mesada >= 1) {
          benfeitor.dinheiro -= mesada;
          benfeitor.totalGasto += mesada;
          c.dinheiro += mesada;
          c.totalGanho += mesada;
        }
      }
    }
  }

  // 2. Price-Reactive Production, Garimpo Extraction & Diminishing Scale Returns
  let estoqueBensSimplesMercado = 0;
  let estoqueBensLuxoMercado = 0;
  const fabricantesSimples: Empresa[] = [];
  const fabricantesLuxo: Empresa[] = [];

  const incentivoPreco = estado.congelamentoAtivo
    ? 0.48
    : estado.escassezUltimaRodada > 0 || estado.precoMedioComida >= 12.5
      ? 1.28
      : estado.precoMedioComida <= 6.5
        ? 0.78
        : 1.0;

  // Calibrate organic gold mining pace slowly & inversely to per-capita liquidity (~2–4%/yr max, pauses >$150/cap)
  const fatorLiquidezOuro =
    dinheiroPerCapita < 95 ? 1.25 : dinheiroPerCapita > 155 ? 0.0 : dinheiroPerCapita > 125 ? 0.4 : 0.85;

  for (const c of vivos) {
    c.comprouHoje = false;
    c.vendeuHoje = 0;
    c.foiAoMercadoHoje = false;
    c.idadeDias += 1;

    if (c.idadeDias === 16 * 365) {
      const buscaVaga = Math.random() < 0.70;
      c.cargo = buscaVaga ? 'Desempregado' : 'Autônomo';
      c.diasDesempregado = 0;
      c.ultimaAcao = buscaVaga
        ? 'Completou 16 anos e entrou na fila de empregos'
        : 'Completou 16 anos como produtor autônomo';
    }

    if (c.cargo === 'Desempregado') {
      c.diasDesempregado += 1;
      if (c.diasDesempregado >= 90) {
        c.cargo = 'Autônomo';
        c.diasDesempregado = 0;
        c.ultimaAcao = 'Passou a atuar como autônomo após espera por vaga';
      }
    }

    if (c.empresaId === null && c.cargo === 'Autônomo' && c.profissao === 'fazendeiro' && c.idadeDias >= 16 * 365) {
      const fatorEstoque = c.comida >= 2.5 ? 0.25 : c.comida >= 1.5 ? 0.65 : 1.02;
      const extraProb = (0.85 + (c.esforco / 100) * 0.90) * incentivoPreco * fatorEstoque;
      const extraInt = Math.floor(extraProb);
      const extraFrac = Math.random() < extraProb - extraInt ? 1 : 0;
      const rendimento = 1 + extraInt + extraFrac;
      c.comida = Math.min(MAX_ESTOQUE_COMIDA_PRODUTOR, c.comida + rendimento);
    } else if (c.empresaId === null && c.cargo === 'Autônomo' && c.profissao === 'garimpeiro' && c.idadeDias >= 16 * 365) {
      const ouro = Number(((0.14 + (c.esforco / 100) * 0.18) * fatorLiquidezOuro).toFixed(2));
      if (ouro > 0) {
        c.dinheiro += ouro;
        c.totalGanho += ouro;
        c.rendaAutonomaCiclo += ouro;
        estado.totalOuroGarimpado += ouro;
        c.ultimaAcao = `Garimpou +$${ouro.toFixed(2)} em ouro`;
      }
    }
  }

  for (const emp of empresasAtivas) {
    emp.funcionariosIds = emp.funcionariosIds.filter((fid) => vivosById.has(fid));
    const dono = vivosById.get(emp.donoId);
    if (!dono) {
      if (emp.funcionariosIds.length > 0) {
        const novoDonoId = emp.funcionariosIds.shift()!;
        const novoDono = vivosById.get(novoDonoId)!;
        emp.donoId = novoDonoId;
        novoDono.cargo = 'Dono / CEO';
        novoDono.salarioMensal = emp.proLabore;
      } else {
        emp.ativa = false;
        continue;
      }
    }

    const membros = [vivosById.get(emp.donoId)!, ...emp.funcionariosIds.map((id) => vivosById.get(id)!)];
    // Diminishing marginal productivity above 5 workers breaks giant monopolies organically
    const escalaPenalty =
      membros.length > 5 ? Math.max(0.62, 1 - (membros.length - 5) * 0.06) : 1.0;
    let prodTotal = 0;
    for (const m of membros) {
      const fator = (0.65 + m.esforco / 130) * (0.7 + m.habilidade / 150);
      prodTotal += fator;
    }
    prodTotal *= escalaPenalty;

    if (emp.setor === 'fazenda_avancada') {
      const donoAg = vivosById.get(emp.donoId)!;
      let comidaGerada = Math.max(2, Math.round(prodTotal * 2.5 * incentivoPreco));
      for (const m of membros) {
        if (m.comida < 1 && comidaGerada > 0) {
          m.comida += 1;
          comidaGerada -= 1;
        }
      }
      const capFazenda = Math.max(24, membros.length * 4);
      donoAg.comida = Math.min(capFazenda, donoAg.comida + comidaGerada);
    } else if (emp.setor === 'fabrica') {
      const unidades = Math.max(3, Math.round(prodTotal * 2.8));
      estoqueBensSimplesMercado += unidades;
      fabricantesSimples.push(emp);
    } else {
      const unidades = Math.max(2, Math.round(prodTotal * 1.9));
      estoqueBensLuxoMercado += unidades;
      fabricantesLuxo.push(emp);
    }
  }

  // 3. Food Market Roles (Food is strictly for daily consumption, capped storage)
  interface VendedorEntry {
    agente: Cidadao;
    empresa: Empresa | null;
    estoqueInicial: number;
    estoqueRestante: number;
    precoPedido: number;
  }

  const vendedores: VendedorEntry[] = [];
  const compradores: { agente: Cidadao; desejado: number; comprou: number }[] = [];

  for (const c of vivos) {
    const excesso = Math.floor(c.comida - 1);
    if (excesso >= 1 && (c.profissao === 'fazendeiro' || c.comida > MAX_ESTOQUE_COMIDA_CONSUMIDOR)) {
      const emp =
        c.empresaId !== null && c.cargo === 'Dono / CEO'
          ? empresasById.get(c.empresaId) ?? null
          : null;
      const precoPedido = estado.congelamentoAtivo
        ? Math.min(c.preco_aceitavel, estado.precoTeto)
        : c.preco_aceitavel;
      vendedores.push({
        agente: c,
        empresa: emp?.setor === 'fazenda_avancada' ? emp : null,
        estoqueInicial: excesso,
        estoqueRestante: excesso,
        precoPedido,
      });
      c.foiAoMercadoHoje = true;
    } else if (c.comida < 1) {
      // Only buy 1 unit/day normally so market demand stays steady; hoard 2 only during Price Freeze!
      const querBuffer =
        estado.congelamentoAtivo && c.dinheiro > estado.precoTeto * 2.5 ? 2 : 1;
      compradores.push({ agente: c, desejado: querBuffer, comprou: 0 });
      c.foiAoMercadoHoje = true;
    }
  }

  vendedores.sort((a, b) => a.precoPedido - b.precoPedido);
  for (let i = compradores.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [compradores[i], compradores[j]] = [compradores[j], compradores[i]];
  }

  let totalValorNegociado = 0;
  let totalUnidadesNegociadas = 0;
  const taxaImposto = estado.aliquotaImposto / 100;

  // 4. Food Market Clearing
  for (let pass = 0; pass < 2; pass++) {
    for (const comp of compradores) {
      if (pass === 0 && comp.comprou >= 1) continue;
      if (pass === 1 && comp.comprou >= comp.desejado) continue;

      const c = comp.agente;
      if (c.comida >= MAX_ESTOQUE_COMIDA_CONSUMIDOR) continue;

      // Hungry buyers on day 2+ with sufficient cash pay up to cheapest available seller (free market)
      const limiteLance =
        !estado.congelamentoAtivo && c.diasSemComer >= 2
          ? Math.max(c.preco_aceitavel, c.dinheiro * 0.65)
          : c.preco_aceitavel;

      const vendedor = vendedores.find(
        (v) =>
          v.estoqueRestante > 0 &&
          v.precoPedido <= limiteLance &&
          c.dinheiro >= v.precoPedido
      );

      if (vendedor) {
        const preco = vendedor.precoPedido;
        const imposto = preco * taxaImposto;
        const liquido = preco - imposto;

        c.dinheiro -= preco;
        c.totalGasto += preco;
        c.comprasRealizadas += 1;

        if (vendedor.empresa) {
          vendedor.empresa.caixa += liquido;
          vendedor.empresa.receitaCiclo += liquido;
        } else {
          vendedor.agente.dinheiro += liquido;
          vendedor.agente.totalGanho += liquido;
          vendedor.agente.rendaAutonomaCiclo += liquido;
        }
        vendedor.agente.vendasRealizadas += 1;
        estado.caixaGoverno += imposto;

        c.comida += 1;
        vendedor.agente.comida -= 1;
        vendedor.estoqueRestante -= 1;

        comp.comprou += 1;
        c.comprouHoje = true;
        if (preco > c.preco_aceitavel) {
          c.preco_aceitavel = Number(preco.toFixed(2));
        } else {
          // Gently relax reservation price back toward actual clearing price when supply is plentiful
          c.preco_aceitavel = Number((c.preco_aceitavel * 0.94 + preco * 0.06).toFixed(2));
        }
        vendedor.agente.vendeuHoje += 1;

        totalValorNegociado += preco;
        totalUnidadesNegociadas += 1;
      }
    }
  }

  // 5. Organic Food Price Adaptation
  let compradoresSemComida = 0;
  for (const comp of compradores) {
    const c = comp.agente;
    if (comp.comprou === 0) {
      compradoresSemComida += 1;
      c.preco_aceitavel = Number(Math.min(600, c.preco_aceitavel * 1.1).toFixed(2));
      c.ultimaAcao = `Sem compra · elevou oferta para $${c.preco_aceitavel.toFixed(2)}`;
    } else {
      c.ultimaAcao = `Comprou ${comp.comprou} comida(s) no mercado`;
    }
  }

  for (const v of vendedores) {
    const s = v.agente;
    if (v.estoqueRestante === 0) {
      s.preco_aceitavel = Number(Math.min(600, s.preco_aceitavel * 1.05).toFixed(2));
      if (s.cargo === 'Autônomo') {
        s.ultimaAcao = `Esgotou ${v.estoqueInicial} un. · pediu $${s.preco_aceitavel.toFixed(2)}`;
      }
    } else {
      s.preco_aceitavel = Number(Math.max(3.5, s.preco_aceitavel * 0.9).toFixed(2));
      if (s.cargo === 'Autônomo') {
        s.ultimaAcao = `Sobrou estoque (${v.estoqueRestante}) · baixou para $${s.preco_aceitavel.toFixed(2)}`;
      }
    }
  }

  // 6. Tier-Driven Price-Competitive Consumption of Goods + Independent Artisan Services
  const avgPriceTemp =
    totalUnidadesNegociadas > 0
      ? totalValorNegociado / totalUnidadesNegociadas
      : estado.precoMedioComida;
  const precoSimplesBase = Math.max(7.0, avgPriceTemp * 1.32);
  const precoLuxoBase = Math.max(16, avgPriceTemp * 2.65);

  // Buyers compare competing firms and strongly prefer lower markup (precoFator)
  const escolherMaisBarata = (lista: Empresa[]): Empresa => {
    if (lista.length === 1) return lista[0];
    const c1 = lista[Math.floor(Math.random() * lista.length)];
    const c2 = lista[Math.floor(Math.random() * lista.length)];
    return c1.precoFator <= c2.precoFator ? c1 : c2;
  };

  for (const c of vivos) {
    // Salaried employees & CEOs budget food reserve across the remaining days until the next Day-30 payday
    const diasAtePagamento = estado.dia % 30 === 0 ? 1 : 30 - (estado.dia % 30);
    const diasReserva =
      c.empresaId !== null ? Math.min(20, diasAtePagamento + 2) : 3.2;
    const reservaComida = avgPriceTemp * diasReserva;

    if (estoqueBensSimplesMercado > 0 && fabricantesSimples.length > 0) {
      const qtdSimples = c.tier === 'Base da Pirâmide' ? 1 : 2;
      for (let qs = 0; qs < qtdSimples && estoqueBensSimplesMercado > 0; qs++) {
        const fab = escolherMaisBarata(fabricantesSimples);
        const precoSimples = Number((precoSimplesBase * fab.precoFator).toFixed(2));
        const chanceCompraSimples = c.tier === 'Base da Pirâmide' ? 0.38 : qs === 0 ? 0.90 : 0.45;
        if (c.dinheiro > reservaComida + precoSimples && Math.random() < chanceCompraSimples) {
          const imp = precoSimples * taxaImposto;
          const liq = precoSimples - imp;
          c.dinheiro -= precoSimples;
          c.totalGasto += precoSimples;
          fab.caixa += liq;
          fab.receitaCiclo += liq;
          estado.caixaGoverno += imp;
          estoqueBensSimplesMercado -= 1;
        }
      }
    }

    if (
      (c.tier === 'Classe Média Alta' || c.tier === 'Elite' || c.tier === 'Magnatas') &&
      estoqueBensLuxoMercado > 0 &&
      fabricantesLuxo.length > 0
    ) {
      const qtd = c.tier === 'Magnatas' ? 3 : c.tier === 'Elite' ? 2 : 1;
      for (let q = 0; q < qtd && estoqueBensLuxoMercado > 0; q++) {
        const lux = escolherMaisBarata(fabricantesLuxo);
        const precoLuxo = Number((precoLuxoBase * lux.precoFator).toFixed(2));
        if (c.dinheiro > reservaComida + precoLuxo * 1.2) {
          const imp = precoLuxo * taxaImposto;
          const liq = precoLuxo - imp;
          c.dinheiro -= precoLuxo;
          c.totalGasto += precoLuxo;
          lux.caixa += liq;
          lux.receitaCiclo += liq;
          estado.caixaGoverno += imp;
          estoqueBensLuxoMercado -= 1;
        }
      }
    }
  }

  // Independent artisans & garimpeiros sell crafts/gems directly in the market
  const artesaosAutonomos = vivos.filter(
    (c) =>
      (c.profissao === 'artesao' || c.profissao === 'garimpeiro') &&
      c.empresaId === null &&
      c.cargo === 'Autônomo' &&
      c.idadeDias >= 16 * 365
  );
  const potenciaisClientes = vivos
    .filter((c) => {
      const dRes = c.empresaId !== null ? Math.min(24, (estado.dia % 30 === 0 ? 1 : 30 - (estado.dia % 30)) + 2) : 3.0;
      return c.dinheiro > avgPriceTemp * dRes;
    })
    .sort((a, b) => b.dinheiro - a.dinheiro);

  for (const art of artesaosAutonomos) {
    if (potenciaisClientes.length === 0) break;
    const topSlice = Math.max(1, Math.ceil(potenciaisClientes.length * 0.8));
    let contratadoHoje = false;

    for (let tent = 0; tent < 5; tent++) {
      const cli = potenciaisClientes[Math.floor(Math.random() * topSlice)];
      if (!cli || cli.id === art.id) continue;
      const dResCli = cli.empresaId !== null ? Math.min(24, (estado.dia % 30 === 0 ? 1 : 30 - (estado.dia % 30)) + 2) : 2.8;
      const reservaCli = avgPriceTemp * dResCli;
      const precoSrv = Math.min(
        cli.dinheiro * 0.14,
        art.preco_servico * (0.75 + art.habilidade / 170)
      );
      if (cli.dinheiro - precoSrv >= reservaCli && precoSrv >= 2.0) {
        const imp = precoSrv * taxaImposto;
        const liq = precoSrv - imp;
        cli.dinheiro -= precoSrv;
        cli.totalGasto += precoSrv;
        art.dinheiro += liq;
        art.totalGanho += liq;
        art.rendaAutonomaCiclo += liq;
        art.vendasRealizadas += 1;
        estado.caixaGoverno += imp;
        art.preco_servico = Number(
          Math.min(Math.max(40, avgPriceTemp * 4), art.preco_servico * 1.03).toFixed(2)
        );
        if (!art.foiAoMercadoHoje) {
          art.foiAoMercadoHoje = true;
          art.ultimaAcao =
            art.profissao === 'garimpeiro'
              ? `Vendeu minério/gemas (+$${liq.toFixed(2)})`
              : `Serviço autônomo (+$${liq.toFixed(2)})`;
        }
        contratadoHoje = true;
        break;
      }
    }

    if (!contratadoHoje) {
      art.preco_servico = Number(Math.max(2.5, art.preco_servico * 0.90).toFixed(2));
    }
  }

  // 7. Mid-Month Emergency Wage Advance (Vale) & Dead-Firm CEO Exit
  // Regular salaries are paid monthly on Day 30; if an employee runs short during a sudden food-price spike,
  // they request a small advance deducted at Day-30 settlement (or exit if the firm is broke).
  for (const emp of empresasAtivas) {
    const dono = vivosById.get(emp.donoId);
    if (!dono) continue;

    const saidas: number[] = [];
    for (const fid of emp.funcionariosIds) {
      const func = vivosById.get(fid);
      if (!func) continue;
      if (func.diasSemComer >= 1 && func.dinheiro < avgPriceTemp * 1.6) {
        const vale = Math.min(avgPriceTemp * 3.0, func.salarioMensal * 0.25, emp.caixa * 0.45);
        if (vale >= avgPriceTemp && emp.caixa >= vale) {
          emp.caixa -= vale;
          func.dinheiro += vale;
          func.totalGanho += vale;
          func.adiantamentoCiclo += vale;
          func.ultimaAcao = `Recebeu vale emergencial de $${vale.toFixed(0)} de ${emp.nome}`;
        } else if (func.diasSemComer >= 2) {
          saidas.push(fid);
          func.empresaId = null;
          func.cargo = 'Autônomo';
          func.profissao = 'fazendeiro';
          func.adiantamentoCiclo = 0;
          func.salarioMensal = 0;
          const nc = posFazenda(func.id, vivos.length, estado.mapaSeed);
          func.homeX = nc.x;
          func.homeY = nc.y;
          func.ultimaAcao = `Deixou ${emp.nome} sem caixa para subsistência`;
        }
      }
    }
    if (saidas.length > 0) {
      const setS = new Set(saidas);
      emp.funcionariosIds = emp.funcionariosIds.filter((id) => !setS.has(id));
    }

    if (dono.diasSemComer >= 1 && dono.dinheiro < avgPriceTemp * 1.6) {
      if (emp.caixa >= avgPriceTemp * 2.0) {
        const proVale = Math.min(avgPriceTemp * 3.0, emp.caixa * 0.5);
        emp.caixa -= proVale;
        dono.dinheiro += proVale;
        dono.totalGanho += proVale;
        dono.adiantamentoCiclo += proVale;
      } else {
        emp.ativa = false;
        estado.falencias += 1;
        if (emp.caixa > 0) {
          if (emp.dividaBanco > 0) estado.reservaBanco += emp.caixa;
          else {
            dono.dinheiro += emp.caixa;
            dono.totalGanho += emp.caixa;
          }
          emp.caixa = 0;
        }
        dono.empresaId = null;
        dono.cargo = 'Autônomo';
        dono.profissao = 'fazendeiro';
        dono.adiantamentoCiclo = 0;
        dono.salarioMensal = 0;
        const ncd = posFazenda(dono.id, vivos.length, estado.mapaSeed);
        dono.homeX = ncd.x;
        dono.homeY = ncd.y;
        dono.ultimaAcao = `Encerrou ${emp.nome} sem caixa e foi para subsistência`;
        for (const fid of emp.funcionariosIds) {
          const f = vivosById.get(fid);
          if (f) {
            f.empresaId = null;
            f.cargo = 'Desempregado';
            f.diasDesempregado = 0;
            f.adiantamentoCiclo = 0;
            f.salarioMensal = 0;
            f.ultimaAcao = `Desempregado após fechamento de ${emp.nome}`;
          }
        }
        emp.funcionariosIds = [];
      }
    }
  }

  // 8. Government Treasury Recycling (Obras Públicas & Salários Públicos!)
  // Recycles collected tax revenue regularly into public works & citizen wages so money never hits $0!
  if (estado.caixaGoverno >= 5) {
    const taxaGasto = estado.dia % 30 === 0 ? 0.90 : 0.20;
    const gastoObras = estado.caixaGoverno * taxaGasto;
    if (gastoObras >= 2 && vivos.length > 0) {
      estado.caixaGoverno -= gastoObras;
      estado.totalGastoObrasPublicas += gastoObras;
      const contratados = [...vivos]
        .sort((a, b) => (a.empresaId === null ? -1 : 1) || a.dinheiro - b.dinheiro)
        .slice(0, Math.min(vivos.length, 20));
      const pagUnitario = gastoObras / contratados.length;
      for (const trab of contratados) {
        trab.dinheiro += pagUnitario;
        trab.totalGanho += pagUnitario;
      }
      if (estado.dia % 30 === 0 && gastoObras >= 40) {
        adicionarLog(
          estado,
          'politica',
          `Dia ${estado.dia}: Governo investiu $${gastoObras.toFixed(0)} do Caixa em obras públicas e salários, devolvendo moeda à economia.`
        );
      }
    }
  }

  // 9. Monthly Cycle (Every 30 Days): Monthly Payroll, Cash Crisis, Dynamic Labor Market & Job Switching
  if (estado.dia % 30 === 0) {
    const pisoSobrevivencia = Math.max(55, Math.round(avgPriceTemp * 36));

    // Snapshot autonomous monthly earnings before evaluating job offers
    for (const c of vivos) {
      c.rendaAutonomaUltimoMes = Number(c.rendaAutonomaCiclo.toFixed(2));
      c.rendaAutonomaCiclo = 0;
    }

    // 9a. Debt Service, Monthly Payroll (1st Employees -> 2nd Pró-labore -> 3rd Net Profit), Crisis Layoffs/Loans
    for (const emp of empresasAtivas) {
      if (!emp.ativa) continue;
      const dono = vivosById.get(emp.donoId);
      if (!dono) continue;

      if (emp.dividaBanco > 0) {
        const juros = emp.dividaBanco * TAXA_JUROS_BANCO_MENSAL;
        emp.dividaBanco += juros;
        if (emp.caixa >= juros * 1.2) {
          const amort = Math.min(emp.dividaBanco, Math.max(juros, emp.caixa * 0.22));
          emp.caixa -= amort;
          emp.dividaBanco = Math.max(0, emp.dividaBanco - amort);
          estado.reservaBanco += amort;
        } else {
          emp.ciclosPrejuizo += 1;
        }
      }

      const folhaPre = emp.funcionariosIds.reduce((acc, fid) => {
        const f = vivosById.get(fid);
        return acc + (f ? Math.max(0, f.salarioMensal - f.adiantamentoCiclo) : 0);
      }, 0);
      emp.receitaUltimoCiclo = emp.receitaCiclo;
      emp.lucroUltimoCiclo = emp.receitaCiclo - (emp.proLabore + folhaPre);
      emp.valorMercado = Math.max(
        60,
        emp.caixa + Math.max(0, emp.receitaCiclo * 2.0) + emp.funcionariosIds.length * 40
      );
      emp.receitaCiclo = 0;

      // Crisis handling if company cash < monthly employee payroll
      let funcsAtivos = emp.funcionariosIds
        .map((fid) => vivosById.get(fid))
        .filter((f): f is Cidadao => Boolean(f));
      let somaSalarios = funcsAtivos.reduce(
        (s, f) => s + Math.max(0, f.salarioMensal - f.adiantamentoCiclo),
        0
      );

      if (emp.caixa < somaSalarios) {
        const falta = somaSalarios - emp.caixa;
        if (
          emp.ciclosPrejuizo < 2 &&
          emp.valorMercado > emp.dividaBanco &&
          estado.reservaBanco >= falta * 0.6
        ) {
          const emprestimoEmergencial = Math.min(estado.reservaBanco, Math.round(falta * 1.15));
          if (emprestimoEmergencial > 0) {
            emp.caixa += emprestimoEmergencial;
            emp.dividaBanco += emprestimoEmergencial;
            estado.reservaBanco -= emprestimoEmergencial;
            emp.ciclosPrejuizo += 0.5;
            adicionarLog(
              estado,
              'empresa',
              `Dia ${estado.dia}: ${emp.nome} contraiu empréstimo de $${emprestimoEmergencial.toFixed(0)} para pagar salários.`
            );
          }
        }

        // Lay off lowest-performing employees if cash still cannot cover payroll
        if (emp.caixa < somaSalarios && funcsAtivos.length > 0) {
          funcsAtivos.sort((a, b) => a.esforco + a.habilidade - (b.esforco + b.habilidade));
          let demitidos = 0;
          while (emp.caixa < somaSalarios && funcsAtivos.length > 0) {
            const dem = funcsAtivos.shift()!;
            somaSalarios -= Math.max(0, dem.salarioMensal - dem.adiantamentoCiclo);
            dem.empresaId = null;
            dem.cargo = 'Desempregado';
            dem.diasDesempregado = 0;
            dem.adiantamentoCiclo = 0;
            dem.salarioMensal = 0;
            dem.ultimaAcao = `Demitido por falta de caixa em ${emp.nome}`;
            demitidos += 1;
          }
          emp.funcionariosIds = funcsAtivos.map((f) => f.id);
          if (demitidos > 0) {
            emp.ciclosPrejuizo += 1;
            adicionarLog(
              estado,
              'empresa',
              `Dia ${estado.dia}: Crise em ${emp.nome} — ${demitidos} funcionário(s) demitido(s) por falta de caixa.`
            );
          }
        }
      }

      // Bankruptcy check if chronically insolvent
      if (emp.caixa < 12 && emp.dividaBanco > 0 && emp.ciclosPrejuizo >= 2) {
        emp.ativa = false;
        estado.falencias += 1;
        estado.reservaBanco += Math.max(0, emp.caixa);
        emp.caixa = 0;
        if (dono.dinheiro > 20) {
          estado.reservaBanco += dono.dinheiro - 20;
          dono.dinheiro = 20;
        }
        dono.nivelCasa = 0;
        dono.empresaId = null;
        dono.cargo = 'Desempregado';
        dono.diasDesempregado = 0;
        dono.adiantamentoCiclo = 0;
        dono.salarioMensal = 0;
        dono.ultimaAcao = `Faliu com ${emp.nome} e voltou à base`;

        for (const f of funcsAtivos) {
          f.empresaId = null;
          f.cargo = 'Desempregado';
          f.diasDesempregado = 0;
          f.adiantamentoCiclo = 0;
          f.salarioMensal = 0;
          f.ultimaAcao = `Desempregado após falência de ${emp.nome}`;
        }
        emp.funcionariosIds = [];
        adicionarLog(
          estado,
          'empresa',
          `Dia ${estado.dia}: FALÊNCIA — ${emp.nome} não pagou o banco; funcionários voltaram a ficar desempregados.`
        );
        continue;
      }

      // 1st Priority: Pay Employee Monthly Salaries straight from company cash (minus any emergency vale)
      for (const f of funcsAtivos) {
        const liquidoFolha = Math.max(0, f.salarioMensal - f.adiantamentoCiclo);
        f.adiantamentoCiclo = 0;
        const pago = Math.min(liquidoFolha, emp.caixa);
        if (pago > 0) {
          emp.caixa -= pago;
          f.dinheiro += pago;
          f.totalGanho += pago;
          f.foiAoMercadoHoje = true;
          f.ultimaAcao = `Recebeu salário mensal de $${pago.toFixed(0)} (${emp.nome})`;
        }
      }

      // 2nd Priority: Pay Owner's Pró-Labore (always the highest salary in the company)
      const maxFuncSal = funcsAtivos.reduce((mx, f) => Math.max(mx, f.salarioMensal), emp.salarioBase);
      emp.proLabore = Math.max(
        Math.round(maxFuncSal * 1.40),
        Math.round(emp.salarioBase * 1.50)
      );
      dono.salarioMensal = emp.proLabore;
      const proLiquido = Math.max(0, emp.proLabore - dono.adiantamentoCiclo);
      dono.adiantamentoCiclo = 0;
      // Retain minimum hiring/working capital before CEO pró-labore so small firms don't starve their own expansion
      const reservaMinimaCrescimento =
        funcsAtivos.length === 0
          ? Math.min(emp.caixa * 0.48, emp.salarioBase * 1.15)
          : Math.min(emp.caixa * 0.30, somaSalarios * 0.35);
      const caixaDisponivelPro = Math.max(0, emp.caixa - reservaMinimaCrescimento);
      if (caixaDisponivelPro >= 4 && proLiquido > 0) {
        const proPago = Math.min(proLiquido, caixaDisponivelPro * 0.78);
        emp.caixa -= proPago;
        dono.dinheiro += proPago;
        dono.totalGanho += proPago;
      }

      // 3rd Priority: Remaining Net Profit goes to Owner (keep only actual payroll working buffer so vaults never hoard money)
      const reservaOperacional = Math.max(60, somaSalarios * 0.85 + Math.min(90, emp.salarioBase * 0.25));
      if (emp.caixa > reservaOperacional + 15) {
        const excedente = emp.caixa - reservaOperacional;
        const lucroDono = excedente * 0.78;
        emp.caixa -= lucroDono;
        dono.dinheiro += lucroDono;
        dono.totalGanho += lucroDono;
        emp.ciclosPrejuizo = 0;

        const porMerito = [...funcsAtivos].sort(
          (a, b) => b.esforco + b.habilidade - (a.esforco + a.habilidade)
        );
        if (porMerito.length > 0) {
          const melhor = porMerito[0];
          const capMerito = Math.max(pisoSobrevivencia, Math.round((emp.receitaUltimoCiclo / Math.max(1, funcsAtivos.length + 1)) * 0.85));
          if (melhor.esforco + melhor.habilidade >= 115 && melhor.cargo !== 'Gerente' && melhor.salarioMensal < capMerito) {
            const proximoCargo: CargoCidadao =
              melhor.cargo === 'Aprendiz'
                ? 'Operário'
                : melhor.cargo === 'Operário'
                  ? 'Especialista'
                  : 'Gerente';
            melhor.cargo = proximoCargo;
            melhor.salarioMensal = Math.min(
              capMerito,
              Math.round(Math.max(emp.salarioBase, melhor.salarioMensal * 1.12))
            );
            emp.proLabore = Math.max(emp.proLabore, Math.round(melhor.salarioMensal * 1.35));
            dono.salarioMensal = emp.proLabore;
            melhor.ultimaAcao = `Promovido a ${proximoCargo} por mérito ($${melhor.salarioMensal}/mês)`;
          }
        }
      }

      // Progressive administrative overhead & markup dynamics on large companies (Natural Monopoly Breakup!)
      const nFunc = emp.funcionariosIds.length;
      if (nFunc >= 4) {
        emp.custoAdminMensal = Math.round(
          Math.pow(nFunc - 3, 1.75) * Math.max(6, avgPriceTemp * 0.9)
        );
        emp.precoFator = Number(Math.min(1.36, emp.precoFator + 0.04).toFixed(2));
      } else {
        emp.custoAdminMensal = nFunc >= 2 ? nFunc * 4 : 0;
        emp.precoFator = Number(Math.max(0.86, emp.precoFator - 0.02).toFixed(2));
      }

      if (emp.custoAdminMensal > 0 && emp.caixa > emp.salarioBase * 0.65) {
        const pagoAdmin = Math.min(emp.custoAdminMensal, emp.caixa * 0.22);
        emp.caixa -= pagoAdmin;
        const prestadores = vivos.filter((x) => x.id !== emp.donoId && x.idadeDias >= 16 * 365);
        if (prestadores.length > 0) {
          const amostra = Math.min(6, prestadores.length);
          const cotaAdm = pagoAdmin / amostra;
          for (let a = 0; a < amostra; a++) {
            const rec = prestadores[Math.floor(Math.random() * prestadores.length)];
            rec.dinheiro += cotaAdm;
            rec.totalGanho += cotaAdm;
          }
        }
      }
    }

    // Struggling autonomous artisans with low monthly income enter the salaried job market
    for (const c of vivos) {
      if (
        c.empresaId === null &&
        c.cargo === 'Autônomo' &&
        c.profissao === 'artesao' &&
        c.idadeDias >= 16 * 365 &&
        c.rendaAutonomaUltimoMes < pisoSobrevivencia * 0.55 &&
        Math.random() < 0.22
      ) {
        c.cargo = 'Desempregado';
        c.diasDesempregado = 0;
        c.ultimaAcao = 'Buscando emprego assalariado após baixa renda autônoma';
      }
    }

    // 9b. Dynamic Supply & Demand Labor Market (Wage Bids, Layoff Pressures & +15% Job Switching)
    const ativasMercado = estado.empresas.filter((e) => e.ativa);
    const adultosMercado = vivos.filter((c) => c.idadeDias >= 16 * 365);
    const desempregadosMercado = adultosMercado.filter((c) => c.cargo === 'Desempregado');
    const taxaDesempMercado =
      (desempregadosMercado.length / Math.max(1, adultosMercado.length)) * 100;

    let totalVagasMercado = 0;
    for (const emp of ativasMercado) {
      // Sustainable marginal revenue per team member anchors hiring capacity & prevents wage-bankruptcy spirals
      const receitaPorMembro = emp.receitaUltimoCiclo / Math.max(1, emp.funcionariosIds.length + 1);
      const tetoEconomico = Math.max(pisoSobrevivencia, Math.round(receitaPorMembro * 0.78));

      // Adjust offered wage down if excess labor/unemployment, unprofitable, or solo firm can't afford its own offer
      if (
        emp.salarioBase > tetoEconomico * 1.10 ||
        emp.ciclosPrejuizo > 0 ||
        (emp.funcionariosIds.length === 0 && emp.caixa < emp.salarioBase * 1.25)
      ) {
        emp.salarioBase = Math.max(pisoSobrevivencia, Math.round(emp.salarioBase * 0.88));
      } else {
        emp.salarioBase = Math.max(pisoSobrevivencia, emp.salarioBase);
      }

      if (
        emp.ciclosPrejuizo < 1 &&
        emp.caixa >= emp.salarioBase * 1.25 &&
        emp.receitaUltimoCiclo >= emp.salarioBase * Math.max(0.75, emp.funcionariosIds.length * 0.72)
      ) {
        const alvoEquipe = Math.min(
          6,
          Math.floor(emp.caixa / Math.max(90, emp.salarioBase * 1.35))
        );
        emp.vagasAbertas = Math.max(0, alvoEquipe - emp.funcionariosIds.length);
      } else {
        emp.vagasAbertas = 0;
        // Trim excess staff if revenue dropped significantly below payroll cost
        if (
          emp.funcionariosIds.length > 1 &&
          emp.receitaUltimoCiclo < emp.salarioBase * emp.funcionariosIds.length * 0.70
        ) {
          const dispId = emp.funcionariosIds.pop()!;
          const disp = vivosById.get(dispId);
          if (disp) {
            disp.empresaId = null;
            disp.cargo = 'Desempregado';
            disp.diasDesempregado = 0;
            disp.salarioMensal = 0;
            disp.ultimaAcao = `Demitido por ajuste de receita em ${emp.nome}`;
          }
        }
      }
      totalVagasMercado += emp.vagasAbertas;
    }

    // Excess labor (high unemployment): firms reduce offered hiring salary by -10% down to survival floor
    const excessoMaoObra =
      taxaDesempMercado >= 4.5 ||
      desempregadosMercado.length > Math.max(1, totalVagasMercado * 1.15);
    if (excessoMaoObra) {
      for (const emp of ativasMercado) {
        if (emp.vagasAbertas > 0) {
          emp.salarioBase = Math.max(pisoSobrevivencia, Math.round(emp.salarioBase * 0.90));
        }
      }
    }

    // Single monthly matching roll per unemployed worker so frictional unemployment stays realistic
    const desempregadosAptos = new Set<number>();
    for (const d of desempregadosMercado) {
      const chanceMatch = 0.45 + (d.sorte / 100) * 0.35;
      if (Math.random() < chanceMatch) {
        desempregadosAptos.add(d.id);
      }
    }

    // Highest-paying firms recruit first (with realistic search matching friction)
    const contratantes = ativasMercado
      .filter((e) => e.vagasAbertas > 0)
      .sort((a, b) => b.salarioBase - a.salarioBase);

    for (const emp of contratantes) {
      let vagasRestantes = emp.vagasAbertas;
      if (vagasRestantes <= 0) continue;

      const setorProf: Profissao = emp.setor === 'fazenda_avancada' ? 'fazendeiro' : 'artesao';

      // Phase 1: Hire available Desempregados (who matched this month) & willing Autônomos
      const livres = vivos
        .filter((c) => {
          if (c.empresaId !== null || c.idadeDias < 16 * 365) return false;
          if (c.cargo === 'Desempregado') {
            if (emp.setor !== 'fazenda_avancada' && c.profissao === 'fazendeiro' && razaoProdutores < 0.36) {
              return false;
            }
            return emp.salarioBase >= pisoSobrevivencia && desempregadosAptos.has(c.id);
          }
          if (c.cargo === 'Autônomo' && c.profissao !== 'garimpeiro') {
            if (emp.setor !== 'fazenda_avancada' && c.profissao === 'fazendeiro' && razaoProdutores < 0.38) {
              return false;
            }
            const pisoAtracao = Math.max(pisoSobrevivencia, c.rendaAutonomaUltimoMes * 1.15);
            return c.profissao === setorProf
              ? emp.salarioBase >= pisoAtracao * 0.92
              : emp.salarioBase >= pisoAtracao * 1.05;
          }
          return false;
        })
        .sort((a, b) => {
          const aDes = a.cargo === 'Desempregado' ? 40 : 0;
          const bDes = b.cargo === 'Desempregado' ? 40 : 0;
          return (
            bDes +
            b.sorte * 0.65 +
            b.habilidade * 0.35 +
            Math.random() * 20 -
            (aDes + a.sorte * 0.65 + a.habilidade * 0.35 + Math.random() * 20)
          );
        });

      while (vagasRestantes > 0 && livres.length > 0) {
        const w = livres.shift()!;
        w.empresaId = emp.id;
        w.cargo = w.habilidade >= 70 ? 'Operário' : 'Aprendiz';
        w.diasDesempregado = 0;
        w.salarioMensal = emp.salarioBase;
        emp.funcionariosIds.push(w.id);
        vagasRestantes -= 1;

        if (w.dinheiro < avgPriceTemp * 20 && emp.caixa > emp.salarioBase * 1.25) {
          const adiant = Math.min(emp.salarioBase * 0.40, emp.caixa * 0.22);
          if (adiant >= 10) {
            emp.caixa -= adiant;
            w.dinheiro += adiant;
            w.totalGanho += adiant;
          }
        }
        w.ultimaAcao = `Contratado por ${emp.nome} ($${emp.salarioBase}/mês)`;
      }

      // Phase 2: Labor Scarcity! Firm still needs workers to expand -> raise wage offer +10% to +15% & poach!
      const desempAgora = vivos.filter((c) => c.cargo === 'Desempregado' && c.idadeDias >= 16 * 365).length;
      const taxaDesempAgora = (desempAgora / Math.max(1, adultosMercado.length)) * 100;
      const receitaPorMembro = emp.receitaUltimoCiclo / Math.max(1, emp.funcionariosIds.length + 1);
      const tetoSustentavel = Math.min(
        Math.round(receitaPorMembro * 0.85),
        Math.round(emp.caixa * 0.45)
      );

      if (
        vagasRestantes > 0 &&
        taxaDesempAgora < 7.0 &&
        emp.caixa >= emp.salarioBase * 1.45 &&
        tetoSustentavel > emp.salarioBase + 8
      ) {
        const fatorAumento = 1.10 + Math.random() * 0.05;
        const novoSalario = Math.min(
          tetoSustentavel,
          Math.max(emp.salarioBase + 8, Math.round(emp.salarioBase * fatorAumento))
        );

        if (novoSalario > emp.salarioBase) {
          emp.salarioBase = novoSalario;
          emp.proLabore = Math.max(emp.proLabore, Math.round(emp.salarioBase * 1.40));
          const donoEmp = vivosById.get(emp.donoId);
          if (donoEmp) donoEmp.salarioMensal = emp.proLabore;

          for (const fid of emp.funcionariosIds) {
            const ef = vivosById.get(fid);
            if (ef && ef.salarioMensal < emp.salarioBase && emp.caixa >= emp.salarioBase * 1.35) {
              ef.salarioMensal = Math.round((ef.salarioMensal + emp.salarioBase) / 2);
            }
          }

          // Workers & autonomous producers evaluate >= +15% wage offers and switch jobs!
          const alvosTroca = vivos
            .filter((c) => {
              if (c.cargo === 'Dono / CEO' || c.idadeDias < 16 * 365 || c.empresaId === emp.id) {
                return false;
              }
              if (c.empresaId !== null) {
                return emp.salarioBase >= c.salarioMensal * 1.15;
              }
              if (c.cargo === 'Autônomo' && c.profissao !== 'garimpeiro') {
                if (emp.setor !== 'fazenda_avancada' && c.profissao === 'fazendeiro' && razaoProdutores < 0.38) {
                  return false;
                }
                return (
                  emp.salarioBase >=
                  Math.max(pisoSobrevivencia, c.rendaAutonomaUltimoMes * 1.15)
                );
              }
              return false;
            })
            .sort((a, b) => b.habilidade + b.esforco - (a.habilidade + a.esforco));

          for (let t = 0; t < vagasRestantes && alvosTroca.length > 0; t++) {
            const cand = alvosTroca.shift()!;
            const veioDeOutraEmp = cand.empresaId !== null;
            if (veioDeOutraEmp) {
              const empAntiga = empresasById.get(cand.empresaId!);
              if (empAntiga) {
                empAntiga.funcionariosIds = empAntiga.funcionariosIds.filter((id) => id !== cand.id);
              }
            }
            cand.empresaId = emp.id;
            cand.cargo = cand.habilidade >= 70 ? 'Operário' : 'Aprendiz';
            cand.diasDesempregado = 0;
            cand.salarioMensal = emp.salarioBase;
            emp.funcionariosIds.push(cand.id);
            cand.ultimaAcao = veioDeOutraEmp
              ? `Trocou de emprego para ${emp.nome} por +15% ($${emp.salarioBase}/mês)`
              : `Atraído de autônomo para ${emp.nome} ($${emp.salarioBase}/mês)`;

            if (veioDeOutraEmp && Math.random() < 0.35) {
              adicionarLog(
                estado,
                'mobilidade',
                `Dia ${estado.dia}: ${cand.nome} trocou de emprego para ${emp.nome} atraído por salário de $${emp.salarioBase}/mês.`
              );
            }
          }
        }
      }
      emp.vagasAbertas = 0;
    }

    // Competitive Startup Creation & Spin-offs challenging high-markup giants (State of Nature equilibrium)
    const ativasAgora = estado.empresas.filter((e) => e.ativa);
    const maxEmpresas = Math.max(7, Math.round(vivos.length * 0.14));
    const haGiganteCaro = ativasAgora.some((e) => e.funcionariosIds.length >= 4 || e.precoFator >= 1.12);

    if (ativasAgora.length < maxEmpresas) {
      const empreendedores = vivos
        .filter(
          (c) =>
            c.cargo !== 'Dono / CEO' &&
            (c.empresaId === null || (haGiganteCaro && c.habilidade >= 58)) &&
            c.profissao !== 'garimpeiro' &&
            c.ambicao >= 56 &&
            c.dinheiro >= 55 &&
            c.idadeDias >= 18 * 365 &&
            (c.profissao === 'artesao' || razaoProdutores >= 0.34)
        )
        .sort((a, b) => b.ambicao + b.dinheiro * 0.2 - (a.ambicao + a.dinheiro * 0.2));

      if (empreendedores.length > 0 && Math.random() < (haGiganteCaro ? 0.78 : 0.55)) {
        const dono = empreendedores[0];
        if (dono.empresaId !== null) {
          const antiga = empresasById.get(dono.empresaId);
          if (antiga) {
            antiga.funcionariosIds = antiga.funcionariosIds.filter((id) => id !== dono.id);
          }
          dono.empresaId = null;
        }

        const setores: SetorEmpresa[] =
          dono.profissao === 'fazendeiro'
            ? ['fazenda_avancada', 'fabrica']
            : ['fabrica', 'luxo'];
        const setor = dono.dinheiro >= 150 ? pick(setores) : setores[0];
        const custo = setor === 'fazenda_avancada' ? 120 : setor === 'fabrica' ? 155 : 200;

        let capProprio = 0;
        let emprestimo = 0;
        if (dono.dinheiro >= custo + 30) {
          capProprio = custo;
          dono.dinheiro -= capProprio;
        } else {
          const necessario = Math.round(custo - Math.max(30, dono.dinheiro * 0.55));
          if (estado.reservaBanco >= necessario) {
            capProprio = Math.max(30, dono.dinheiro * 0.55);
            dono.dinheiro -= capProprio;
            emprestimo = necessario;
            estado.reservaBanco -= emprestimo;
          }
        }

        if (capProprio > 0) {
          const salMercadoBase = Math.max(
            pisoSobrevivencia,
            Math.round((estado.salarioMedioMensal || pisoSobrevivencia * 1.25) * 1.05)
          );
          const novaEmp = criarEmpresaInicial(
            estado.nextEmpresaId++,
            dono,
            setor,
            capProprio,
            emprestimo,
            haGiganteCaro ? 0.88 : 0.94,
            salMercadoBase
          );
          estado.empresas.push(novaEmp);
          dono.diasDesempregado = 0;
          dono.ultimaAcao = haGiganteCaro
            ? `Abriu concorrente enxuta ${novaEmp.nome}`
            : emprestimo > 0
              ? `Abriu ${novaEmp.nome} com empréstimo de $${emprestimo}`
              : `Fundou ${novaEmp.nome} com capital próprio`;

          adicionarLog(
            estado,
            'empresa',
            `Dia ${estado.dia}: ${dono.nome} abriu ${novaEmp.nome} (${NOMES_SETOR_EMPRESA[setor]})${haGiganteCaro ? ' para competir com margens menores' : ''}.`
          );
        }
      }
    }

    // Bank recycles excess reserve above $600 back to savers/economy so cash never gets locked in the bank!
    if (estado.reservaBanco > 600) {
      const excessoBanco = estado.reservaBanco - 600;
      const poupadores = vivos.filter(
        (x) => x.tier === 'Classe Média Alta' || x.tier === 'Elite' || x.tier === 'Magnatas'
      );
      const receptores = poupadores.length > 0 ? poupadores : vivos;
      if (receptores.length > 0) {
        estado.reservaBanco -= excessoBanco;
        const cota = excessoBanco / receptores.length;
        for (const r of receptores) {
          r.dinheiro += cota;
          r.totalGanho += cota;
        }
      }
    }

    estado.creditoBancarioTotal = estado.empresas
      .filter((e) => e.ativa)
      .reduce((acc, e) => acc + e.dividaBanco, 0);
  }

  // 10. House Construction (Wealth & Tier, keeping grocery buffer safe)
  const construtoresDisponiveis = vivos.filter((c) => c.profissao === 'artesao');
  for (const c of vivos) {
    if (c.comida < 1 || c.diasSemComer > 0) continue;

    const folgaComida = avgPriceTemp * 5.0;
    let custo = 0;
    let prox: NivelCasa | null = null;
    if (c.nivelCasa === 0 && (c.dinheiro >= 150 || ORDEM_TIERS[c.tier] >= 2) && c.dinheiro >= 55 + folgaComida && Math.random() < 0.25) {
      custo = 55;
      prox = 1;
    } else if (c.nivelCasa === 1 && (c.dinheiro >= 250 || ORDEM_TIERS[c.tier] >= 3) && c.dinheiro >= 105 + folgaComida && Math.random() < 0.20) {
      custo = 105;
      prox = 2;
    } else if (c.nivelCasa === 2 && (c.dinheiro >= 420 || c.tier === 'Magnatas') && c.dinheiro >= 190 + folgaComida && Math.random() < 0.16) {
      custo = 190;
      prox = 3;
    }

    if (prox !== null) {
      c.dinheiro -= custo;
      c.totalGasto += custo;
      c.nivelCasa = prox;
      estado.casasConstruidas += 1;
      c.ultimaAcao = `Construiu ${NOMES_NIVEL_CASA[prox]} ($${custo})`;

      if (construtoresDisponiveis.length > 0) {
        const ped = pick(construtoresDisponiveis);
        const imp = custo * taxaImposto;
        ped.dinheiro += custo - imp;
        ped.totalGanho += custo - imp;
        estado.caixaGoverno += imp;
      } else {
        const ped = pick(vivos);
        ped.dinheiro += custo;
        ped.totalGanho += custo;
      }
      if (prox === 3) {
        adicionarLog(
          estado,
          'construcao',
          `Dia ${estado.dia}: ${c.nome} (${c.tier}) ergueu uma Mansão Nobre.`
        );
      }
    }
  }

  // 11. Daily Consumption, Deaths, Exact Inheritance/Auction & Stratified Demographic Curve
  let mortesFomeHoje = 0;
  let mortesArtesaos = 0;
  let mortesFazendeiros = 0;
  let ultimoNomeVelhice: string | null = null;
  let nascimentosHoje = 0;

  const avgPrice = avgPriceTemp;
  const falecidosHoje: Cidadao[] = [];

  for (const c of vivos) {
    const consumo = c.idadeDias < 16 * 365 ? 0.5 : 1.0;
    if (c.comida >= consumo) {
      c.comida -= consumo;
      c.diasSemComer = 0;
    } else if (c.idadeDias < 16 * 365) {
      const pai = c.paiId ? vivosById.get(c.paiId) : undefined;
      const mae = c.maeId ? vivosById.get(c.maeId) : undefined;
      const provedor =
        [pai, mae].find((p) => p && p.vivo && p.comida >= 1.5) ??
        vivos.find((p) => p.vivo && p.comida >= 2 && p.id !== c.id);
      if (provedor) {
        provedor.comida -= consumo;
        c.diasSemComer = 0;
      } else {
        c.diasSemComer += 1;
      }
    } else {
      c.diasSemComer += 1;
    }

    const idadeAnos = c.idadeDias / 365;
    if (c.diasSemComer >= 3) {
      c.vivo = false;
      c.causaMorte = 'fome';
      mortesFomeHoje += 1;
      estado.mortesPorFome += 1;
      if (c.profissao === 'artesao') mortesArtesaos += 1;
      else mortesFazendeiros += 1;
      c.ultimaAcao = 'Faleceu por inanição (3 dias sem comer)';
      falecidosHoje.push(c);
    } else if (idadeAnos >= c.expectativaVidaAnos) {
      c.vivo = false;
      c.causaMorte = 'velhice';
      estado.mortesPorVelhice += 1;
      ultimoNomeVelhice = `${c.nome} (${Math.floor(idadeAnos)} anos)`;
      c.ultimaAcao = `Faleceu aos ${Math.floor(idadeAnos)} anos (velhice)`;
      falecidosHoje.push(c);
    }
  }

  // Exact Inheritance (Money + Company) or Citizen Auction / Treasury Estate
  const sobreviventesPosMorte = estado.cidadaos.filter((c) => c.vivo);
  const survById = new Map<number, Cidadao>(sobreviventesPosMorte.map((s) => [s.id, s]));

  for (const falecido of falecidosHoje) {
    const filhosVivos = falecido.filhosIds
      .map((fid) => survById.get(fid))
      .filter((f): f is Cidadao => Boolean(f && f.vivo));

    const empOwned =
      falecido.empresaId !== null && falecido.cargo === 'Dono / CEO'
        ? estado.empresas.find((e) => e.ativa && e.id === falecido.empresaId) ?? null
        : null;

    if (falecido.empresaId !== null && falecido.cargo !== 'Dono / CEO') {
      const empAntiga = estado.empresas.find((e) => e.id === falecido.empresaId);
      if (empAntiga) {
        empAntiga.funcionariosIds = empAntiga.funcionariosIds.filter((id) => id !== falecido.id);
      }
    }

    // 11a. Company Inheritance or Citizen Auction
    if (empOwned) {
      if (filhosVivos.length > 0) {
        const sucessor = [...filhosVivos].sort((a, b) => {
          const aLivre = a.cargo !== 'Dono / CEO' ? 1 : 0;
          const bLivre = b.cargo !== 'Dono / CEO' ? 1 : 0;
          if (aLivre !== bLivre) return bLivre - aLivre;
          return b.ambicao + b.habilidade - (a.ambicao + a.habilidade);
        })[0];

        if (sucessor.empresaId !== null && sucessor.empresaId !== empOwned.id) {
          const empAnt = estado.empresas.find((e) => e.id === sucessor.empresaId);
          if (empAnt && empAnt.donoId !== sucessor.id) {
            empAnt.funcionariosIds = empAnt.funcionariosIds.filter((id) => id !== sucessor.id);
          }
        }
        empOwned.donoId = sucessor.id;
        sucessor.empresaId = empOwned.id;
        sucessor.cargo = 'Dono / CEO';
        sucessor.salarioMensal = empOwned.proLabore;
        sucessor.ultimaAcao = `Herdou ${empOwned.nome} de ${falecido.nome}`;
      } else {
        // Childless CEO -> Auction only if solvent & healthy; otherwise liquidate cleanly
        const empresaSaudavel =
          empOwned.caixa >= Math.max(35, empOwned.salarioBase * 0.25) &&
          empOwned.ciclosPrejuizo < 2 &&
          empOwned.dividaBanco < empOwned.valorMercado;

        const arrematante = empresaSaudavel
          ? sobreviventesPosMorte
              .filter(
                (x) =>
                  x.vivo &&
                  x.cargo !== 'Dono / CEO' &&
                  x.profissao !== 'garimpeiro' &&
                  x.idadeDias >= 18 * 365 &&
                  x.dinheiro >= 55 + avgPrice * 8
              )
              .sort((a, b) => b.dinheiro + b.ambicao - (a.dinheiro + a.ambicao))[0]
          : undefined;

        if (arrematante) {
          const maxLanceSeguro = Math.max(0, arrematante.dinheiro - avgPrice * 8);
          const lance = Math.min(
            maxLanceSeguro,
            arrematante.dinheiro * 0.45,
            Math.max(40, empOwned.valorMercado * 0.45)
          );
          if (lance >= 35) {
            arrematante.dinheiro -= lance;
            arrematante.totalGasto += lance;
            if (arrematante.empresaId !== null) {
              const empAnt = estado.empresas.find((e) => e.id === arrematante.empresaId);
              if (empAnt) empAnt.funcionariosIds = empAnt.funcionariosIds.filter((id) => id !== arrematante.id);
            }
            empOwned.donoId = arrematante.id;
            arrematante.empresaId = empOwned.id;
            arrematante.cargo = 'Dono / CEO';
            arrematante.salarioMensal = empOwned.proLabore;
            arrematante.ultimaAcao = `Arrematou ${empOwned.nome} em leilão ($${lance.toFixed(0)})`;

            if (estado.aliquotaImposto > 0) {
              estado.caixaGoverno += lance;
            } else if (sobreviventesPosMorte.length > 0) {
              const divLeilao = lance / sobreviventesPosMorte.length;
              for (const s of sobreviventesPosMorte) {
                s.dinheiro += divLeilao;
                s.totalGanho += divLeilao;
              }
            }
            adicionarLog(
              estado,
              'empresa',
              `Dia ${estado.dia}: Leilão sem herdeiros — ${arrematante.nome} arrematou ${empOwned.nome} por $${lance.toFixed(0)}.`
            );
          } else {
            empOwned.ativa = false;
          }
        } else {
          // Dissolve unbought / insolvent firm and distribute remaining cash cleanly
          if (empOwned.caixa > 0 && sobreviventesPosMorte.length > 0) {
            if (empOwned.dividaBanco > 0) {
              estado.reservaBanco += empOwned.caixa;
            } else if (estado.aliquotaImposto > 0) {
              estado.caixaGoverno += empOwned.caixa;
            } else {
              const cotaEmp = empOwned.caixa / sobreviventesPosMorte.length;
              for (const s of sobreviventesPosMorte) s.dinheiro += cotaEmp;
            }
            empOwned.caixa = 0;
          }
          for (const fid of empOwned.funcionariosIds) {
            const f = survById.get(fid);
            if (f) {
              f.empresaId = null;
              f.cargo = 'Desempregado';
              f.diasDesempregado = 0;
              f.salarioMensal = 0;
            }
          }
          empOwned.funcionariosIds = [];
          empOwned.ativa = false;
        }
      }
    }

    // 11b. Liquid Money Inheritance (split equally among living children, or auction/Treasury if childless)
    if (falecido.dinheiro > 0) {
      if (filhosVivos.length > 0) {
        const cota = falecido.dinheiro / filhosVivos.length;
        for (const filho of filhosVivos) {
          filho.dinheiro += cota;
          filho.totalGanho += cota;
          filho.ultimaAcao = `Herdou $${cota.toFixed(0)} de ${falecido.nome}`;
        }
        if (falecido.dinheiro >= 120 || empOwned) {
          adicionarLog(
            estado,
            'demografia',
            `Dia ${estado.dia}: Herança — ${falecido.nome} deixou $${falecido.dinheiro.toFixed(0)}${empOwned ? ` e ${empOwned.nome}` : ''} dividido entre ${filhosVivos.length} filho(s).`
          );
        }
      } else if (estado.aliquotaImposto > 0) {
        estado.caixaGoverno += falecido.dinheiro;
      } else if (sobreviventesPosMorte.length > 0) {
        // State of Nature (0% tax): unclaimed estate goes to local citizen auction pool
        const arrematadores = [...sobreviventesPosMorte]
          .sort((a, b) => a.dinheiro - b.dinheiro)
          .slice(0, Math.min(6, sobreviventesPosMorte.length));
        const cotaLeilao = falecido.dinheiro / arrematadores.length;
        for (const h of arrematadores) {
          h.dinheiro += cotaLeilao;
          h.totalGanho += cotaLeilao;
        }
      }
      falecido.dinheiro = 0;
    }
  }

  // 11c. Stratified Demographic Birth Curve (evaluated monthly for realistic couples aged 18–45)
  let vivosCount = sobreviventesPosMorte.length;
  const escassezPctAtual =
    compradores.length > 0 ? (compradoresSemComida / compradores.length) * 100 : 0;
  const sobraComidaMercado = vendedores.reduce((s, v) => s + v.estoqueRestante, 0);

  if (estado.dia % 30 === 0 && vivosCount >= 2) {
    // Malthusian Food Availability Brake (Freio Natural por Escassez): triggers on real physical scarcity or high food prices
    const escassezRealMalthus =
      sobraComidaMercado === 0 && escassezPctAtual > 0 ? escassezPctAtual : Math.max(0, escassezPctAtual - 20);
    const escassezFactor = Math.max(0.05, 1 - Math.min(0.95, escassezRealMalthus * 0.032));
    const precoFactor = estado.congelamentoAtivo
      ? escassezPctAtual > 15
        ? 0.20
        : 0.78
      : Math.min(1.25, Math.max(0.15, 12.2 / Math.max(6.5, avgPrice)));
    const sobraFactor =
      sobraComidaMercado >= Math.max(2, vivosCount * 0.05)
        ? 1.18
        : sobraComidaMercado > 0
          ? 1.02
          : 0.65;
    const capacidadeFactor =
      vivosCount >= 120
        ? 0.28
        : vivosCount >= 100
          ? 0.58
          : vivosCount >= 84
            ? 0.88
            : vivosCount < 55
              ? 1.38
              : 1.08;

    const disponibilidadeComida = Math.max(
      0.04,
      Math.min(1.55, escassezFactor * precoFactor * sobraFactor * capacidadeFactor)
    );

    const adultosFerteis = sobreviventesPosMorte
      .filter((c) => {
        const ia = c.idadeDias / 365;
        return (
          ia >= 18 &&
          ia <= 45 &&
          c.diasSemComer === 0 &&
          c.filhosGerados < 7 &&
          estado.dia - c.ultimoDiaFilho >= 365
        );
      })
      .sort((a, b) => ORDEM_TIERS[a.tier] - ORDEM_TIERS[b.tier] + (Math.random() - 0.5) * 1.4);

    for (let i = 0; i + 1 < adultosFerteis.length && vivosCount < 140; i += 2) {
      const p1 = adultosFerteis[i];
      const p2 = adultosFerteis[i + 1];
      const tierDominante =
        ORDEM_TIERS[p1.tier] >= ORDEM_TIERS[p2.tier] ? p1.tier : p2.tier;

      let taxaAnual = 0.06;
      if (tierDominante === 'Base da Pirâmide') {
        // adultosFerteis already requires diasSemComer === 0 (ate today); pause only if extreme scarcity or broke
        const fomeExtrema =
          escassezPctAtual > 30 &&
          p1.dinheiro < avgPrice * 0.5 &&
          p2.dinheiro < avgPrice * 0.5;
        taxaAnual = fomeExtrema ? 0.0 : 0.18;
      } else if (tierDominante === 'Elite' || tierDominante === 'Magnatas') {
        const perfilRef =
          ORDEM_TIERS[p1.tier] >= ORDEM_TIERS[p2.tier] ? p1.perfilFamiliar : p2.perfilFamiliar;
        taxaAnual = perfilRef === 'Dinastia' ? 0.22 : 0.03;
      } else {
        // Classe Trabalhadora & Classe Média Alta: 6% base inversely modulated by effort
        const mediaEsforco = (p1.esforco + p2.esforco) / 2;
        taxaAnual = 0.06 * (1.35 - (mediaEsforco / 100) * 0.85);
      }

      let chanceMensal = (taxaAnual / 12) * disponibilidadeComida;
      // Anti-extinction safeguard if population dips very low while food is available
      if (vivosCount < 35 && escassezPctAtual < 15) {
        chanceMensal = Math.max(chanceMensal, 0.09);
      }

      if (Math.random() < chanceMensal) {
        const doteP1 = Math.min(p1.dinheiro * 0.10, 20);
        const doteP2 = Math.min(p2.dinheiro * 0.10, 20);
        const dote = doteP1 + doteP2;
        p1.dinheiro -= doteP1;
        p1.totalGasto += doteP1;
        p2.dinheiro -= doteP2;
        p2.totalGasto += doteP2;

        p1.ultimoDiaFilho = estado.dia;
        p2.ultimoDiaFilho = estado.dia;
        p1.filhosGerados += 1;
        p2.filhosGerados += 1;

        const vivosAtuais = estado.cidadaos.filter((x) => x.vivo);
        const fazCount = vivosAtuais.filter((x) => x.profissao === 'fazendeiro').length;
        const propFaz = fazCount / Math.max(1, vivosAtuais.length);
        const novaProfissao: Profissao =
          propFaz < 0.40 ? 'fazendeiro' : Math.random() < 0.44 ? 'fazendeiro' : 'artesao';

        const genetica: GeneticaOpcional = {
          esforco: herdarAtributo(p1.esforco, p2.esforco),
          habilidade: herdarAtributo(p1.habilidade, p2.habilidade),
          ambicao: herdarAtributo(p1.ambicao, p2.ambicao),
          paiId: p1.id,
          maeId: p2.id,
        };

        const novo = criarCidadao(
          estado.nextId++,
          novaProfissao,
          Math.floor(Math.random() * 30),
          30,
          estado.mapaSeed,
          nomesUsados,
          0,
          dote,
          1.5,
          avgPrice,
          genetica
        );
        novo.ultimaAcao = `Nasceu filho(a) de ${p1.nome.split(' ')[0]} & ${p2.nome.split(' ')[0]}`;
        p1.filhosIds.push(novo.id);
        p2.filhosIds.push(novo.id);

        estado.cidadaos.push(novo);
        estado.diasNascimentos.push(estado.dia);
        vivosCount += 1;
        nascimentosHoje += 1;
        estado.nascimentos += 1;
      }
    }
  }

  // Keep all living citizens plus up to 120 recent deceased citizens (so family trees remain inspectable)
  if (estado.cidadaos.length > 260) {
    const vivosKeep = estado.cidadaos.filter((c) => c.vivo);
    const mortosKeep = estado.cidadaos.filter((c) => !c.vivo).slice(-120);
    estado.cidadaos = [...mortosKeep, ...vivosKeep];
  }
  if (estado.empresas.length > 45) {
    estado.empresas = estado.empresas.filter((e) => e.ativa);
  }

  // 12. Visual Targets
  const todosVivos = estado.cidadaos.filter((c) => c.vivo);
  for (const c of todosVivos) {
    if (c.foiAoMercadoHoje) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 0.02 + Math.random() * 0.10;
      c.targetX = 0.5 + Math.cos(ang) * rad * 1.1;
      c.targetY = 0.5 + Math.sin(ang) * rad * 0.92;
    } else if (c.empresaId !== null && empresasById.has(c.empresaId) && Math.random() < 0.65) {
      const emp = empresasById.get(c.empresaId)!;
      c.targetX = emp.x + (Math.random() - 0.5) * 0.04;
      c.targetY = emp.y + (Math.random() - 0.5) * 0.04;
    } else {
      c.targetX = c.homeX;
      c.targetY = c.homeY;
    }
  }

  // 13. Public Debt Interest every 30 days
  if (estado.dia % 30 === 0 && estado.dividaPublica > 0) {
    const juros = estado.dividaPublica * TAXA_JUROS_DIVIDA_30D;
    estado.dividaPublica += juros;
    adicionarLog(
      estado,
      'politica',
      `Dia ${estado.dia}: Juros de 6% cobrados sobre a Dívida Pública (+$${juros.toFixed(2)}).`
    );
  }

  // 14. Reclassify Tiers, Mobility & Annualized Birth Rate
  const ehCicloMensal = estado.dia % 30 === 0;
  const dist = recalcularTiersEDistribuicao(estado, ehCicloMensal);
  if (ehCicloMensal) {
    estado.ultimoCicloSubiram = dist.subiram;
    estado.ultimoCicloCairam = dist.cairam;
    estado.totalSubiramTier += dist.subiram;
    estado.totalCairamTier += dist.cairam;
    if (dist.subiram > 0 || dist.cairam > 0) {
      adicionarLog(
        estado,
        'mobilidade',
        `Dia ${estado.dia}: Mobilidade mensal — ${dist.subiram} cidadãos subiram de Tier e ${dist.cairam} caíram. Top 10% concentra ${(dist.pctTop1 + dist.pctTop10).toFixed(1)}% da riqueza.`
      );
    }
  }

  estado.diasNascimentos = estado.diasNascimentos.filter((d) => d > estado.dia - 730);
  const janelaDias = Math.max(1, Math.min(730, estado.dia));
  estado.taxaNatalidadeAnualPct =
    estado.dia >= 30
      ? Number(
          (((estado.diasNascimentos.length / janelaDias) * 365 / Math.max(1, todosVivos.length)) * 100).toFixed(1)
        )
      : 0;

  // 15. Macro Metrics, Labor Market Indicators & History
  const adultosForca = todosVivos.filter((c) => c.idadeDias >= 16 * 365);
  const assalariadosVivos = adultosForca.filter(
    (c) => c.empresaId !== null && c.cargo !== 'Dono / CEO' && c.cargo !== 'Autônomo' && c.cargo !== 'Desempregado'
  );
  const desempregadosVivos = adultosForca.filter((c) => c.cargo === 'Desempregado');
  estado.salarioMedioMensal =
    assalariadosVivos.length > 0
      ? Number(
          (
            assalariadosVivos.reduce((s, c) => s + c.salarioMensal, 0) /
            assalariadosVivos.length
          ).toFixed(0)
        )
      : 0;
  estado.taxaDesempregoPct =
    adultosForca.length > 0
      ? Number(((desempregadosVivos.length / adultosForca.length) * 100).toFixed(1))
      : 0;

  const dinheiroCirculacao = todosVivos.reduce((acc, c) => acc + c.dinheiro, 0);
  estado.precoMedioComida = Number(avgPrice.toFixed(2));
  estado.volumeComidaNegociada = totalUnidadesNegociadas;
  estado.escassezUltimaRodada = compradoresSemComida;
  estado.compradoresUltimaRodada = compradores.length;

  const escassezPct =
    compradores.length > 0 ? Math.round((compradoresSemComida / compradores.length) * 100) : 0;

  if (registrarPontoHistorico) {
    estado.historico.push({
      dia: estado.dia,
      precoMedio: estado.precoMedioComida,
      populacao: todosVivos.length,
      mortesAcumuladas: estado.mortesPorFome,
      dinheiroCirculacao: Number(dinheiroCirculacao.toFixed(2)),
      dividaPublica: Number(estado.dividaPublica.toFixed(2)),
      caixaGoverno: Number(estado.caixaGoverno.toFixed(2)),
      escassezPct,
      pctRiquezaTop1: dist.pctTop1,
      pctRiquezaTop10: dist.pctTop10,
      pctRiquezaMediaAlta: dist.pctMediaAlta,
      pctRiquezaTrabalhadora: dist.pctTrabalhadora,
      pctRiquezaBase: dist.pctBase,
      subiramTier: estado.ultimoCicloSubiram,
      cairamTier: estado.ultimoCicloCairam,
      empresasAtivas: estado.empresas.filter((e) => e.ativa).length,
      falenciasAcumuladas: estado.falencias,
      salarioMedioMensal: estado.salarioMedioMensal,
      taxaDesempregoPct: estado.taxaDesempregoPct,
    });
    if (estado.historico.length > 240) {
      estado.historico.shift();
    }
  }

  if (mortesFomeHoje > 0) {
    const grupo =
      mortesArtesaos > mortesFazendeiros
        ? 'os artesãos'
        : mortesFazendeiros > mortesArtesaos
          ? 'os fazendeiros'
          : 'a população';
    adicionarLog(
      estado,
      'crise',
      `Dia ${estado.dia}: Crise de fome atinge ${grupo} (${mortesFomeHoje} ${mortesFomeHoje === 1 ? 'morte' : 'mortes'}).`
    );
  }

  if (ultimoNomeVelhice && estado.mortesPorVelhice % 5 === 1) {
    adicionarLog(
      estado,
      'demografia',
      `Dia ${estado.dia}: ${ultimoNomeVelhice} atingiu sua expectativa de vida.`
    );
  }

  if (estado.congelamentoAtivo && escassezPct >= 30 && estado.dia % 4 === 0) {
    adicionarLog(
      estado,
      'mercado',
      `Dia ${estado.dia}: Desabastecimento sob congelamento — ${escassezPct}% dos compradores sem comida.`
    );
  }

  if (nascimentosHoje > 0 && (estado.nascimentos <= 3 || nascimentosHoje >= 2)) {
    adicionarLog(
      estado,
      'demografia',
      `Dia ${estado.dia}: Nascimento na vila (${nascimentosHoje} ${nascimentosHoje === 1 ? 'novo cidadão' : 'novos cidadãos'}).`
    );
  }
}

export function avancarDias(estadoAtual: EstadoSimulacao, quantidadeDias: number): EstadoSimulacao {
  const dias = Math.max(1, Math.floor(quantidadeDias));
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    cidadaos: estadoAtual.cidadaos.map((c) => ({ ...c, filhosIds: [...c.filhosIds] })),
    empresas: estadoAtual.empresas.map((e) => ({
      ...e,
      funcionariosIds: [...e.funcionariosIds],
    })),
    diasNascimentos: [...estadoAtual.diasNascimentos],
    historico: [...estadoAtual.historico],
    logs: [...estadoAtual.logs],
  };

  const nomesUsados = new Set(estado.cidadaos.map((x) => x.nome));
  const stepSample = dias <= 7 ? 1 : dias <= 30 ? 5 : 30;

  for (let i = 1; i <= dias; i++) {
    const registrar = i === dias || i % stepSample === 0;
    executarUmDiaMutavel(estado, registrar, nomesUsados);
    if (estado.cidadaos.every((c) => !c.vivo)) break;
  }

  return estado;
}

export function avancarDia(estadoAtual: EstadoSimulacao): EstadoSimulacao {
  return avancarDias(estadoAtual, 1);
}

export function imprimirDinheiro(estadoAtual: EstadoSimulacao): EstadoSimulacao {
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    cidadaos: estadoAtual.cidadaos.map((c) => ({ ...c, filhosIds: [...c.filhosIds] })),
    empresas: estadoAtual.empresas.map((e) => ({ ...e, funcionariosIds: [...e.funcionariosIds] })),
    diasNascimentos: [...estadoAtual.diasNascimentos],
    logs: [...estadoAtual.logs],
  };

  const vivos = estado.cidadaos.filter((c) => c.vivo);
  if (vivos.length === 0) return estado;

  const porCidadao = VALOR_IMPRESSAO_MOEDA / vivos.length;
  for (const c of vivos) {
    c.dinheiro += porCidadao;
  }

  estado.ultimoDiaImpressao = estado.dia;
  recalcularTiersEDistribuicao(estado, false);
  adicionarLog(
    estado,
    'inflacao',
    `Dia ${estado.dia}: Banco Central imprimiu $${VALOR_IMPRESSAO_MOEDA.toLocaleString('pt-BR')} (+$${porCidadao.toFixed(2)} por cidadão) sem aumentar comida.`
  );
  return estado;
}

export function aplicarProgramaSocial(estadoAtual: EstadoSimulacao): EstadoSimulacao {
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    cidadaos: estadoAtual.cidadaos.map((c) => ({ ...c, filhosIds: [...c.filhosIds] })),
    empresas: estadoAtual.empresas.map((e) => ({ ...e, funcionariosIds: [...e.funcionariosIds] })),
    diasNascimentos: [...estadoAtual.diasNascimentos],
    logs: [...estadoAtual.logs],
  };

  const vivos = estado.cidadaos.filter((c) => c.vivo);
  if (vivos.length === 0) return estado;

  const ordenados = [...vivos].sort((a, b) => a.dinheiro - b.dinheiro);
  const qtdBeneficiados = Math.max(1, Math.ceil(ordenados.length * 0.35));
  const auxilioUnitario = VALOR_PROGRAMA_SOCIAL / qtdBeneficiados;

  for (let i = 0; i < qtdBeneficiados; i++) {
    ordenados[i].dinheiro += auxilioUnitario;
  }

  estado.dividaPublica += VALOR_PROGRAMA_SOCIAL;
  recalcularTiersEDistribuicao(estado, false);
  adicionarLog(
    estado,
    'politica',
    `Dia ${estado.dia}: Programa Social contraiu $${VALOR_PROGRAMA_SOCIAL.toLocaleString('pt-BR')} em Dívida Pública para ${qtdBeneficiados} cidadãos mais pobres (+$${auxilioUnitario.toFixed(2)} cada).`
  );
  return estado;
}

export function alternarCongelamento(estadoAtual: EstadoSimulacao): EstadoSimulacao {
  const novoStatus = !estadoAtual.congelamentoAtivo;
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    congelamentoAtivo: novoStatus,
    logs: [...estadoAtual.logs],
  };

  adicionarLog(
    estado,
    'politica',
    novoStatus
      ? `Dia ${estado.dia}: Lei de Congelamento ATIVADA — preço máximo da comida travado em $${estado.precoTeto.toFixed(2)}.`
      : `Dia ${estado.dia}: Lei de Congelamento REVOGADA — mercado voltou aos preços livres.`
  );
  return estado;
}

export function alterarImposto(estadoAtual: EstadoSimulacao, novaAliquota: number): EstadoSimulacao {
  const clamped = Math.max(0, Math.min(50, Math.round(novaAliquota)));
  if (clamped === estadoAtual.aliquotaImposto) return estadoAtual;

  const estado: EstadoSimulacao = {
    ...estadoAtual,
    aliquotaImposto: clamped,
    logs: [...estadoAtual.logs],
  };

  adicionarLog(
    estado,
    'politica',
    `Dia ${estado.dia}: Alíquota de imposto sobre vendas ajustada para ${clamped}%.`
  );
  return estado;
}
