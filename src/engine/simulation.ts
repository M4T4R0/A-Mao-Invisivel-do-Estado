import {
  ajustarAoTerreno,
  GradeMundo,
  gerarMapa,
  lerGrade,
  locaisCivicos,
  lugarValido,
  mapaDeLugar,
  MapaSerial,
  T,
  TipoLugar,
} from './terreno';
import { aleatorio, estadoAleatorio, semearAleatorio, sortearSemente } from './aleatorio';
import { ativarRegras, R, type AjustesRegras, type ParametrosRitmo } from '../regras';
import { acharCaminho, medirCaminho } from './caminhos';
import { construirRedeEstradas, chaveDosPontos, pontosDaRede, rotaPelaEstrada, type RedeEstradas } from './estradas';
import { atualizarCasais, CasaisStats } from './casais';
import { atualizarSaude, Doenca, fatorTrabalhoSaude, SaudeStats } from './saude';
import { atualizarCrime, CrimeStats, fatorTrabalhoCrime, RigorPenal } from './crime';
import { atualizarDinamicaSocial, fatorTrabalhoSocial, HumorPopular, RespostaRevolta } from './dinamicaSocial';

export type Profissao = 'fazendeiro' | 'artesao' | 'garimpeiro' | 'comerciante' | 'pescador';

export type SetorEmpresa =
  | 'fazenda_avancada'
  | 'padaria'
  | 'fabrica'
  | 'luxo'
  | 'mercado'
  | 'construtora'
  | 'servicos'
  | 'restaurante'
  | 'transportadora'
  | 'usina'
  | 'posto'
  | 'concessionaria'
  | 'exportadora'
  | 'banco'
  | 'bar'
  | 'teatro'
  | 'mina'
  | 'madeireira'
  | 'marcenaria'
  | 'jornal'
  | 'radio'
  | 'seguradora'
  | 'clinica'
  | 'vigilancia';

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
  | 'Dono / CEO'
  | 'Político'
  | 'Servidor Público'
  | 'Motorista';

export type ModoProgramaSocial = 'desligado' | 'focalizado' | 'rbu';

export type ModoPrevidencia = 'nenhuma' | 'estatal' | 'privada' | 'ambas';

/** Quem decide a Selic: o jogador (manual) ou o Copom seguindo a meta de inflação (automático). */
/** automatico = Copom persegue a meta de inflação; manual = o jogador fixa; livre = o juro acompanha o juro natural (sem manipulação). */
export type ModoCopom = 'manual' | 'automatico' | 'livre';

/**
 * Velocidade da política monetária. 'jogo': o Copom se reúne a cada 15 dias, olha a inflação de curto
 * prazo e a Selic chega rápido ao crédito e à poupança. 'realista': reunião a cada 45 dias, inflação de
 * 12 meses e as defasagens de meses de uma economia de verdade.
 */
export type RitmoMonetario = 'jogo' | 'realista';

export interface OrcamentoMensal {
  diaReferencia: number;
  arrecadacao: number;
  gastoPoliticos: number;
  gastoServidores: number;
  gastoProgramasSociais: number;
  gastoPrevidencia: number;
  gastoSaude: number;
  gastoEducacao: number;
  gastoInfraestrutura: number;
  jurosDivida: number;
  totalGastos: number;
  saldo: number;
  dividaEmitidaMes: number;
  moedaImpressaJurosMes: number;
  numPoliticos: number;
  numServidores: number;
  beneficiariosSociais: number;
  beneficiariosPrevidencia: number;
  salarioPoliticoMes: number;
  salarioServidorMes: number;
  valorBeneficioMes: number;
}

export type LogTipo =
  | 'politica'
  | 'inflacao'
  | 'crise'
  | 'mercado'
  | 'demografia'
  | 'construcao'
  | 'empresa'
  | 'mobilidade'
  | 'social';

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

export interface RotaComercial {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  tipo: 'b2b_insumo' | 'b2b_atacado' | 'b2c_varejo';
}

export interface Empresa {
  id: number;
  nome: string;
  setor: SetorEmpresa;
  donoId: number;
  caixa: number;
  saldoBanco: number;
  ultimoDepositoDia?: number;
  ultimoSaqueDia?: number;
  somaSaldoCiclo?: number;   // soma dos saldos de fim de dia no mês (base do rendimento)
  folhaAtrasada?: number;
  dividaBanco: number;
  /** Meses seguidos em que a empresa não conseguiu pagar o juro do banco (o juro foi somado à dívida). */
  mesesSemPagarJuros?: number;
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
  // 3-Tier Supply Chain & Real Cost Accounting
  estoqueInsumo: number;
  custoInsumoMedio: number;
  estoqueProduto: number;
  /** Parcela do estoque de comida da loja vinda do Porto (peixe), para manter variedade <= 50%. */
  estoqueComidaPorto?: number;
  custoUnitario: number;
  estoqueBens: number;
  custoUnitarioBens: number;
  margemLucro: number;
  vendasDia: number;
  /** Média móvel exponencial (fator 0,1) das vendas diárias para rateio de custos fixos. */
  vendasMediaDia?: number;
  encalheDias: number;
  /** Empresas de serviço: ocupação média da agenda (0-1), guia contratação e demissão. */
  ocupacaoServico?: number;
  /** Empresas de serviço: clientes por dia que ficaram sem atendimento (média), vira vagas. */
  demandaReprimidaServico?: number;
  /** Empréstimo subsidiado do governo (pago com dinheiro impresso), com juro abaixo da Selic. */
  dividaGoverno?: number;
  /** Porto: padaria que recebe peixe (dos pescadores e da própria frota) em vez de grão. */
  porto?: boolean;
  /** Bens de capital prontos (arado, barcos, moinho, máquinas...): aumentam a produtividade enquanto duram. */
  capital?: BemCapital[];
  /** Obra de capital em andamento (leva meses: só depois de pronta produz mais). */
  obra?: ObraCapital | null;
  /** Fazenda grande: colheita do último dia, capacidade de armazenagem e total colhido. */
  producaoDia?: number;
  capacidadeProducao?: number;
  producaoTotal?: number;
  /** Empresa pública: sem lucro, o Estado cobre os prejuízos e fica com o lucro. */
  estatal?: boolean;
  /** Dinâmica social: greve em andamento (até que dia) e a última que houve. */
  greveAteDia?: number;
  diaUltimaGreve?: number;
  /** Quanto gastou comprando insumos e mercadoria no mês (para apurar o lucro de verdade). */
  custoInsumoCiclo?: number;
  /** Custo de insumos/mercadoria do mês fechado (para dimensionar equipe pelo valor agregado). */
  custoInsumoUltimoCiclo?: number;
  /** Transportadora: caminhões da frota (cada um precisa de um motorista). */
  caminhoes?: number;
  /** Usina: geradores instalados (cada um gera até 30 de energia por dia e precisa de um operador). */
  geradores?: number;
  /** Usina: dias seguidos em que a demanda passou da capacidade (sinal para pôr outro gerador). */
  diasSobrecarga?: number;
  /** Transportadora: ônibus (cada um precisa de um motorista; os ônibus têm prioridade na escala). */
  onibus?: number;
  /** Transportadora: passageiros no mês e ônibus que faltaram hoje (fila de passageiros). */
  passageirosCiclo?: number;
  passageirosUltimoCiclo?: number;
  filaOnibusHoje?: number;
  horasOnibusHoje?: number;
  mesesOnibusOcioso?: number;
  /** Fábrica: unidades de bens já vendidas como carro, que saem da produção dos próximos dias. */
  encomendaBens?: number;
  /** Posto: clientes atendidos hoje. */
  atendimentosHoje?: number;
  /** Mercadoria comprada que ainda está na estrada, por estoque de destino. */
  emTransito?: Partial<Record<CampoCarga, number>>;
  /** Frota própria: funcionários que dirigem os caminhões da empresa (não produzem). */
  motoristasIds?: number[];
  /** Frete do mês: unidades que a empresa recebeu ou despachou e quanto pagou a transportadoras. */
  freteUnCiclo?: number;
  fretePagoCiclo?: number;
  freteUnUltimoCiclo?: number;
  fretePagoUltimoCiclo?: number;
  /** Meses seguidos em que a frota própria rodou pouco (vende o caminhão se continuar). */
  mesesFrotaOciosa?: number;
  /** Concessionária: veículos vendidos no mês, clientes que não foram atendidos e vendas por tipo. */
  vendasVeiculosMes?: number;
  vendasVeiculosUltimoMes?: number;
  filaVeiculosMes?: number;
  vendasPorTipoMes?: Partial<Record<'carro' | 'caminhao' | 'van', number>>;
  vendasPorTipoUltimoMes?: Partial<Record<'carro' | 'caminhao' | 'van', number>>;
  /** Exportadora: unidades embarcadas hoje e no mês, e comissão recebida no mês. */
  embarquesHoje?: number;
  filaEmbarqueHoje?: number;
  embarquesMes?: number;
  embarquesUltimoMes?: number;
  comissaoMes?: number;
  comissaoUltimoMes?: number;
  /** Lazer (bar e teatro): qualidade da diversão (0..1), capacidade/dia, visitas e preço do ingresso. */
  qualidadeLazer?: number;
  capacidadeDia?: number;
  visitasHoje?: number;
  visitasMes?: number;
  visitasTotal?: number;
  precoIngresso?: number;
  /** Rádio: anúncios vendidos para empresas no mês (vendasDia conta os do dia). */
  anunciosMes?: number;
  /** Seguradora: apólice mensal ativa contra quebra/insolvência. */
  seguroAtivo?: boolean;
  /** Último prêmio mensal pago pela empresa à seguradora (com imposto, se houver). */
  seguroPremioMes?: number;
  /** Último dia em que a empresa acionou o resgate contra falência (carência de 365 dias). */
  ultimoSinistroDia?: number;
  /** Vigilância Privada: contrato de ronda mensal ativo na empresa. */
  vigilanciaAtiva?: boolean;
  /** Última mensalidade do contrato de ronda paga à Vigilância Privada. */
  vigilanciaTaxaMes?: number;
  /** Último dia em que o contrato mensal de ronda foi cobrado. */
  vigilanciaPagoDia?: number;
}

/** Estoque da empresa compradora onde a carga entra quando chega. */
export type CampoCarga = 'estoqueInsumo' | 'estoqueProduto' | 'estoqueBens' | 'estoqueLojaComida' | 'estoqueLojaBens';
export type BemCarga = 'graos' | 'peixe' | 'minerio' | 'madeira' | 'comida' | 'bens' | 'combustivel';

/** Mercadoria comprada a caminho do comprador (frete físico). */
export interface Carga {
  id: number;
  bem: BemCarga;
  qtd: number;
  ox: number;
  oy: number;
  /** Comprador: empresa, ou o comerciante autônomo (banca) quando destCidadaoId vem preenchido. */
  destEmpresaId: number;
  destCidadaoId?: number;
  /** Empresa que vendeu (pode levar com a frota própria). */
  origemEmpresaId?: number;
  /** Indica se a carga de comida veio de um Porto (para controle de variedade nas lojas). */
  origemPorto?: boolean;
  campo: CampoCarga;
  diaCriada: number;
  /** aguardando caminhão, ou indo a pé (o vendedor ou o comprador carrega) */
  modo: 'aguardando' | 'pe';
  diasRestantes: number;
}

/** Viagem de caminhão feita hoje (o mapa desenha o caminhão; o motorista some dentro dele). */
export interface ViagemCaminhao {
  transportadoraId: number;
  motoristaId: number;
  ox: number;
  oy: number;
  dx: number;
  dy: number;
  qtd: number;
  bem: BemCarga;
  /** Caminhão da própria empresa (não de transportadora). */
  propria?: boolean;
}

export interface EstatEnergia {
  demandaDia: number;
  ofertaDia: number;
  /** Fração da demanda atendida ontem (0 sem usina; abaixo de 1 = racionamento). */
  servidoFrac: number;
  precoUn: number;
  receitaMes: number;
  receitaUltimoMes: number;
  diasRacionamentoMes: number;
  diasRacionamentoUltimoMes: number;
  casasLigadas: number;
  consumoEmpresasDia: number;
  consumoCasasDia: number;
  combustivelDia: number;
}

/** Carros das famílias e postos de combustível (etapa 4). */
export interface EstatCarros {
  frota: number;
  compradosMes: number;
  compradosUltimoMes: number;
  importadosMes: number;
  importadosUltimoMes: number;
  financiados: number;
  saldoFinanciado: number;
  inadimplentes: number;
  retomadosMes: number;
  retomadosUltimoMes: number;
  /** Viagens de ida e volta ao trabalho de carro. */
  viagensMes: number;
  viagensUltimoMes: number;
  horasPeMes: number;
  horasCarroMes: number;
  horasPeUltimoMes: number;
  horasCarroUltimoMes: number;
  combustivelMes: number;
  combustivelUltimoMes: number;
  gastoCombustivelMes: number;
  gastoCombustivelUltimoMes: number;
  impostoMes: number;
  impostoUltimoMes: number;
  /** Combustível comprado direto no porto (sem posto), mais caro. */
  semPostoMes: number;
  semPostoUltimoMes: number;
  precoCombustivel: number;
  /** Viagens de hoje, para o desenho (dono do carro e trajeto). */
  carrosHoje: number;
}

/** Linha de ônibus do dia: do bairro onde moram os passageiros até o local de trabalho. */
export interface LinhaOnibus {
  transportadoraId: number;
  motoristaId: number;
  ox: number;
  oy: number;
  dx: number;
  dy: number;
  passageiros: number;
  paradas: { x: number; y: number }[];
}

export interface EstatFrete {
  unCaminhaoMes: number;
  unPeMes: number;
  /** Unidades levadas por frota própria das empresas. */
  unProprioMes?: number;
  unProprioUltimoMes?: number;
  receitaMes: number;
  horasUsadasMes: number;
  horasDisponiveisMes: number;
  unCaminhaoUltimoMes: number;
  unPeUltimoMes: number;
  receitaUltimoMes: number;
  ocupacaoUltimoMes: number;
  /** Frete médio pago por unidade no último mês */
  tarifaMediaUltimoMes: number;
  viagensHoje: ViagemCaminhao[];
  /** Ônibus: passageiros atendidos, faturamento e passageiros que queriam ônibus e não tinham lugar. */
  passageirosMes?: number;
  passageirosUltimoMes?: number;
  receitaOnibusMes?: number;
  receitaOnibusUltimoMes?: number;
  demandaOnibusMes?: number;
  demandaOnibusUltimoMes?: number;
  /** Empregados que moram a mais de 45 min a pé do trabalho (dias-pessoa no mês). */
  moramLongeMes?: number;
  moramLongeUltimoMes?: number;
  /** Desses, quantos foram de carro. */
  vaoDeCarroMes?: number;
  vaoDeCarroUltimoMes?: number;
  /** Horas médias de ida e volta: a pé e de ônibus (de quem foi de ônibus). */
  horasPeOnibusMes?: number;
  horasBusMes?: number;
  horasPeUltimoMes?: number;
  horasBusUltimoMes?: number;
  linhasHoje?: LinhaOnibus[];
}

export type TipoCapitalId =
  | 'arado'
  | 'irrigacao'
  | 'barcos'
  | 'estaleiro'
  | 'forno'
  | 'moinho'
  | 'ferramentas'
  | 'maquinas';

export interface BemCapital {
  tipo: TipoCapitalId;
  ganho: number;
  valorOriginal: number;
  valor: number;
  vidaMeses: number;
  mesesRestantes: number;
}

export interface ObraCapital {
  tipo: TipoCapitalId;
  custoTotal: number;
  custoMaoDeObra: number;
  pago: number;
  minerioNec: number;
  minerioRecebido: number;
  diasPrazo: number;
  diasFeitos: number;
  diasParada: number;
  diaInicio: number;
  financiadoBanco: number;
  /** Dinheiro separado para a obra (aporte do dono + empréstimo). Não se mistura com o caixa da empresa. */
  fundo?: number;
  /** Juro do banco (ao mês) quando a obra foi decidida: mostra se nasceu de crédito barato. */
  juroNaDecisao: number;
  juroNaturalNaDecisao: number;
  /** Por que está parada: sem minério na praça ou sem dinheiro/crédito para pagar. */
  motivoParada?: 'minerio' | 'credito';
}

export type FaseCiclo = 'equilibrio' | 'boom' | 'aperto' | 'crise';

export interface EstatisticasCapital {
  obrasIniciadas: number;
  obrasConcluidas: number;
  obrasAbandonadas: number;
  /** Dinheiro gasto em obras que nunca ficaram prontas (malinvestimento). */
  malinvestimento: number;
  /** Obras iniciadas com juro do banco abaixo do juro natural. */
  obrasComCreditoBarato: number;
  diasAbandonos: number[];
}

/** Por onde o dinheiro impresso entrou na economia (efeito Cantillon). */
export interface CanaisImpressao {
  /** Bônus e reajustes de políticos e servidores. */
  politica: number;
  /** Reforço de programas sociais e aposentadorias. */
  social: number;
  /** Contratos públicos pagos às empresas mais ligadas ao governo. */
  contratos: number;
  /** Crédito subsidiado do governo às empresas. */
  credito: number;
  /** Sem Estado montado: o dinheiro sai em obras pagas a quem estiver disponível. */
  obras: number;
}

export type ModoJogo = 'estabelecido' | 'sobrevivencia';

/** Uma moradia: casa avulsa (1 família) ou prédio de apartamentos (várias famílias, pagam aluguel). */
export interface Casa {
  id: number;
  nivel: NivelCasa;
  predio: boolean;
  x: number;
  y: number;
  /** Quem é o dono (null = Estado, herança vacante). */
  donoId: number | null;
  moradoresIds: number[];
  /** Quantas famílias cabem (1 na casa, 5 no prédio). */
  capacidade: number;
  valor: number;
  aVenda: boolean;
  preco: number;
  /** Aluguel mensal por família (prédio, ou casa posta para alugar). */
  aluguel: number;
  /** Casa avulsa que o dono (ou o Estado) aluga para uma família, porque não achou comprador. */
  paraAlugar?: boolean;
  /** Dias vazia à venda / para alugar (o preço cai com o tempo). */
  diasAVenda?: number;
  construtorId: number | null;
  diaConstrucao: number;
  autoconstruida?: boolean;
  /** Construtora dona do imóvel enquanto ele não é vendido (casa nova à venda, prédio de aluguel). */
  empresaId?: number | null;
  /** Prédio público do Estado no mapa e na tabela de construções. */
  publica?: 'prefeitura' | 'hospital' | 'delegacia';
  /** Taxa de vigilância de rua mensal paga pelos moradores à Vigilância Privada. */
  vigilanciaAtiva?: boolean;
  /** Último dia em que a taxa mensal de vigilância de rua foi cobrada. */
  vigilanciaPagoDia?: number;
}

export type PeriodoDia = 'manha' | 'tarde' | 'noite';
/** Onde o cidadão está num período do dia e o que fez ali. `dentro`: está dentro de um prédio (some do mapa). */
export interface PontoRota {
  x: number;
  y: number;
  dentro: boolean;
  txt: string;
}
export type RotaDia = Record<PeriodoDia, PontoRota> & {
  /** Destino físico do dia no mapa (o mob caminha devagar até lá, como antes): lazer, loja ou trabalho. */
  principal: PontoRota;
};

export type TipoLazer = 'bar' | 'teatro' | 'jornal' | 'radio';
export type PoliticaLazer = 'livre' | 'subsidiado' | 'proibido';

/** @deprecated Mantido apenas para leitura de saves antigos; bares e teatros agora são `Empresa`. */
export interface EstabelecimentoLazer {
  id: number;
  tipo: TipoLazer | 'taverna';
  nome: string;
  donoId: number | null;
  x: number;
  y: number;
  preco: number;
  qualidade: number;
  caixa: number;
  receitaMes: number;
  custoMes: number;
  visitasHoje: number;
  visitasMes: number;
  visitasTotal: number;
  capacidadeDia: number;
  diaAbertura: number;
  mesesNoVermelho: number;
  ativa: boolean;
  diaFechamento?: number;
  funcionariosIds?: number[];
}

export interface Cidadao {
  id: number;
  /** Loja onde comprou hoje (para o mob ir fisicamente até lá). */
  compraLoja?: { x: number; y: number; nome: string } | null;
  /** Rotina de hoje (manhã, tarde, noite) e textos de ontem. */
  rota?: RotaDia;
  rotinaOntem?: Record<PeriodoDia, string>;
  /** Ânimo / lazer de 0 a 100: cai todo dia e sobe com festa, bar e teatro (cada visita rende menos quanto mais animado). */
  lazer?: number;
  /**
   * Necessidades (0 a 100), que caem todo dia e sobem com compras:
   * moradia (conforto e manutenção da casa, limitado pelo tipo de casa) e bens (roupas, móveis, ferramentas).
   */
  necMoradia?: number;
  necBens?: number;
  /** Teto da necessidade de moradia que a casa atual permite (tenda 40, cabana 65, alvenaria 85, mansão 100). */
  tetoMoradia?: number;
  /** Orçamento do mês (definido no dia do pagamento, em cascata) e quanto já gastou dele. */
  orcBensMes?: number;
  orcServMes?: number;
  /** Camada 4: serviços pessoais e lazer com o que sobra (a poupança fica só com a parte da impaciência). */
  orcLuxoMes?: number;
  gastoLuxoMes?: number;
  gastoBensMes?: number;
  gastoServMes?: number;
  /** Para onde foi se divertir hoje (id da empresa bar/teatro) — só visual. */
  lazerHojeId?: number | null;
  gastoLazerTotal?: number;
  /** Dinâmica social: satisfação de 0 a 100 (só quem é adulto), dias muito insatisfeito, e até que dia protesta ou está em greve. */
  satisfacao?: number;
  diasMuitoInsatisfeito?: number;
  /** Crime: preso até esse dia, último dia em que foi vítima e total de crimes cometidos. */
  /** Saúde individual: saúde 0 a 100, doença atual, imune até esse dia e morte marcada pela doença (acontece no próximo dia, com herança). */
  saude?: number;
  doenca?: Doenca;
  imuneAteDia?: number;
  morteDoencaPendente?: boolean;
  /** Último dia coberto pelo plano/seguro saúde barato da Clínica e Farmácia. */
  planoSaudeAteDia?: number;
  /** Casamento: cônjuge atual, dia do casamento, viuvez e separação recentes. */
  conjugeId?: number | null;
  diaCasamento?: number;
  viuvoDia?: number;
  divorcioDia?: number;
  presoAteDia?: number;
  vitimaDia?: number;
  crimesTotal?: number;
  protestoAteDia?: number;
  greveAteDia?: number;
  nome: string;
  sexo: 'F' | 'M';
  profissao: Profissao;
  aparencia: AparenciaCidadao;
  nivelCasa: NivelCasa;
  /** Casa onde mora (saves antigos não têm: a moradia é montada no primeiro dia). */
  casaId?: number | null;
  /** Produção de grão/pescado do último dia e acumulada (agricultura familiar e pesca). */
  producaoDia?: number;
  producaoTotal?: number;
  /** Impaciência (preferência temporal) de 0 a 100: quem é paciente poupa mais e aceita juro menor. */
  preferenciaTemporal?: number;
  /** Dias seguidos sem teto (adulto sem casa tenta comprar, alugar ou montar uma tenda). */
  diasSemCasa?: number;
  dinheiro: number;
  /** Dinheiro guardado no banco (depósito / poupança). Rende juros de mercado. */
  poupanca: number;
  /** Previdência privada: fundo individual no banco, só sai na aposentadoria (65+) ou para herdeiros. */
  fundoPrevidencia: number;
  /** Quanto o fundo privado paga por mês depois dos 65 anos. */
  aposentadoriaPrivadaMes: number;
  comida: number;
  // 3-Tier Supply Chain inventory for autonomous producers (Elo 1) & merchants (Elo 3)
  graos: number;
  /** Pescado guardado no barco, à venda para o porto (saves antigos não têm: tratar como 0). */
  peixe: number;
  /**
   * Pescador com barco próprio: pesca por conta e vende ao porto (ganha mais). Sem barco, trabalha no
   * porto usando os barcos da empresa. Saves antigos não têm: quem já pescava por conta tem barco.
   */
  barco?: boolean;
  minerio: number;
  estoqueLojaComida: number;
  /** Parcela da comida da banca vinda do Porto (peixe), para manter variedade <= 50%. */
  estoqueLojaComidaPorto?: number;
  custoLojaComida: number;
  estoqueLojaBens: number;
  custoLojaBens: number;
  custoUnitario: number;
  margemLucro: number;
  preco_aceitavel: number;
  preco_servico: number;
  diasSemComer: number;
  idadeDias: number;
  expectativaBaseAnos: number;
  expectativaVidaAnos: number;
  desvioExpectativaPct: number;
  esforco: number;
  habilidade: number;
  sorte: number;
  ambicao: number;
  altruismo: number;
  perfilFamiliar: PerfilFamiliar;
  paiId: number | null;
  maeId: number | null;
  filhosIds: number[];
  tier: TierSocial;
  tierAnterior: TierSocial;
  tierNascimento: TierSocial;
  notificouSelfMade: boolean;
  empresaId: number | null;
  cargo: CargoCidadao;
  salarioMensal: number;
  adiantamentoCiclo: number;
  rendaAutonomaCiclo: number;
  rendaAutonomaUltimoMes: number;
  diasDesempregado: number;
  beneficioSocialMes: number;
  beneficioPrevidenciaMes: number;
  recebeuBeneficioMes: boolean;
  patrimonioTotal: number;
  totalGanho: number;
  totalGasto: number;
  comprasRealizadas: number;
  vendasRealizadas: number;
  ultimoDiaFilho: number;
  filhosGerados: number;
  causaMorte?: 'fome' | 'velhice' | 'emigrou' | 'doenca';
  vivo: boolean;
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
  /** Comerciante autônomo: mercadoria comprada que ainda está na estrada. */
  emTransito?: Partial<Record<CampoCarga, number>>;
  /** Último dia em que foi trabalhar de ônibus (vale-transporte). */
  onibusDia?: number;
  /** Carro próprio (valor pago e dia da compra). */
  carro?: { valor: number; dia: number } | null;
  /** Último dia em que foi trabalhar de carro. */
  carroDia?: number;
  /** Financiamento do carro no banco. */
  financCarro?: { saldo: number; parcela: number; atraso: number } | null;
  /** Seguradora: apólice pessoal ativa (desemprego, residencial e vida; não cobre doença nem aposentadoria). */
  seguroAtivo?: boolean;
  /** Dias restantes de seguro-desemprego (~70% do último salário por 30 dias). */
  seguroDesempregoDias?: number;
  /** Valor diário pago pela seguradora durante o seguro-desemprego. */
  seguroDesempregoDiario?: number;
  /** Último salário/renda mensal registrada na apólice pessoal. */
  ultimoSalarioSegurado?: number;
  /** Último dia em que o cidadão acionou o seguro-desemprego (carência entre sinistros). */
  ultimoDesempSeguroDia?: number;
}

export interface EstatSeguradora {
  /** Multiplicador dinâmico de risco (1.0 = normal; sobe com sinistros, cai em períodos calmos). */
  fatorRisco: number;
  /** Apólices ativas de empresas e cidadãos. */
  apolicesEmpresas: number;
  apolicesCidadaos: number;
  /** Total histórico de empresas salvas da falência por resgate. */
  empresasSalvas: number;
  /** Total histórico de sinistros pagos por cobertura (sem doença e sem aposentadoria). */
  sinistrosDesemprego: number;
  sinistrosResidenciais: number;
  sinistrosVida: number;
  sinistrosSaude?: number;
  /** Prêmios e indenizações no mês corrente (em acumulação) e no último mês fechado. */
  premiosCiclo: number;
  indenizacoesCiclo: number;
  premiosMes: number;
  indenizacoesMes: number;
  /** Acumulado histórico. */
  premiosTotal: number;
  indenizacoesTotal: number;
  /** IOF / imposto sobre seguros arrecadado no ciclo atual e no último mês fechado. */
  impostoSegurosCiclo: number;
  impostoSegurosMes: number;
  /** Sinistralidade do último mês: indenizações / prêmios (%). */
  sinistralidadePct: number;
  /** Verdadeiro quando a seguradora quebrou por falta de caixa (prédio com tábuas no mapa). */
  falida: boolean;
  /** Dia da última falência da seguradora. */
  diaFalencia?: number;
  /** Último dia em que um sinistro foi pago. */
  ultimoSinistroDia?: number;
  /** Total histórico de quebras da seguradora. */
  falenciasSeguradora: number;
  /** Quantidade de sinistros pagos no ciclo mensal corrente (guia decaimento do risco). */
  sinistrosNoCiclo: number;
}

export interface EventoLog {
  id: number;
  dia: number;
  tipo: LogTipo;
  mensagem: string;
}

/** Categorias do orçamento das famílias (o que os adultos gastam no mês). */
export type CategoriaGasto = 'comida' | 'moradia' | 'transporte' | 'bens' | 'servicos' | 'lazer' | 'saude';
export const CATEGORIAS_GASTO: CategoriaGasto[] = ['comida', 'moradia', 'transporte', 'bens', 'servicos', 'lazer', 'saude'];
export const NOMES_CATEGORIA_GASTO: Record<CategoriaGasto, string> = {
  comida: 'Comida',
  moradia: 'Moradia',
  transporte: 'Transporte',
  bens: 'Bens',
  servicos: 'Serviços',
  lazer: 'Lazer',
  saude: 'Saúde',
};

export type BemComerciavel = 'graos' | 'minerio' | 'madeira' | 'bens';

export interface ComercioExterior {
  /** Moeda local por 1 unidade da moeda mundial. Sobe = a moeda da ilha desvaloriza. */
  cambio: number;
  /** Preços no mercado mundial, em moeda mundial. */
  precoMundial: Record<BemComerciavel, number>;
  /** Inflação mundial acumulada (1 = início). */
  indiceMundial: number;
  /** Média recente da balança (positivo = déficit), puxa o câmbio. */
  pressaoBalanca?: number;
  exportMes: number;
  importMes: number;
  tarifaMes: number;
  exportUltimoMes: number;
  importUltimoMes: number;
  tarifaUltimoMes: number;
  exportUnMes: Record<BemComerciavel, number>;
  importUnMes: Record<BemComerciavel, number>;
  exportUnUltimoMes: Record<BemComerciavel, number>;
  importUnUltimoMes: Record<BemComerciavel, number>;
  /** Unidades que já passaram pelo porto hoje (capacidade diária). */
  usadoHoje: Record<BemComerciavel, number>;
  exportAcumulado: number;
  importAcumulado: number;
}

export interface PontoHistorico {
  dia: number;
  precoMedio: number;
  precoGraos: number;
  precoAtacado: number;
  populacao: number;
  mortesAcumuladas: number;
  dinheiroCirculacao: number;
  /** Dinheiro total da economia privada: em mãos + poupança + caixa das empresas (ver dinheiroTotalEconomia). */
  dinheiroTotal?: number;
  /** Custo de vida mensal de um adulto (cesta ampla: comida, moradia, bens, lazer e serviços). */
  custoVida?: number;
  /** Cesta básica (30 dias de comida), como a do DIEESE. */
  cestaBasica?: number;
  /** Total impresso pelo Banco Central desde o início do jogo, até este dia. */
  impressoAcumulado?: number;
  dividaPublica: number;
  caixaGoverno: number;
  escassezPct: number;
  /** Dinâmica social (opcionais). */
  satisfacaoMedia?: number;
  pctProtestando?: number;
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
  depositosBanco?: number;
  creditoBancario?: number;
  jurosEmprestimoAnualPct?: number;
  precoMercadoNegro?: number;
  depositoTesouro?: number;
  selicAnualPct?: number;
  inflacao12mPct?: number;
  metaInflacaoPct?: number;
  juroNaturalAnualPct?: number;
  capitalInstalado?: number;
  capitalEmObra?: number;
  malinvestimento?: number;
}

export interface EstadoSimulacao {
  mapaSeed: number;
  /** Estado do sorteio com semente (ver aleatorio.ts): o mesmo valor aqui dá sempre os mesmos dias seguintes. */
  sementeSorteio?: number;
  /** Regras do jogo que este mundo mudou em relação ao padrão de src/regras (o resto segue o padrão). */
  regrasAjustes?: AjustesRegras;
  /** Terreno do mundo (grade de células) e o tamanho dele. Saves antigos ganham um gerado pela semente. */
  mapa: MapaSerial;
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
  taxaFecundidadeTotal: number;
  dinheiroPerCapitaBase: number;
  ultimoDiaImigracao: number;
  salarioMedioMensal: number;
  salarioMedioPrivado: number;
  taxaDesempregoPct: number;
  totalOuroGarimpado: number;
  casasConstruidas: number;
  /** 'estabelecido' = sociedade pronta; 'sobrevivencia' = todos começam iguais, sem casa nem empresa. */
  modoJogo?: ModoJogo;
  /** Sobrevivência: fartura de caça e coleta na natureza (cai com o uso, volta devagar). */
  selvagem?: number;
  selvagemMax?: number;
  /** Sobrevivência: dia em que a primeira loja/padaria abriu. Antes disso o preço é o da feira, e a troca de regime não é inflação. */
  diaInicioVarejo?: number;
  /** Juro natural (ao mês): a taxa do poupador marginal que cobre a procura por crédito com poupança real. */
  juroNaturalMes?: number;
  /** Procura por crédito novo nos últimos ~30 dias (aberturas e obras que queriam financiamento). */
  demandaCreditoNova?: number;
  demandaCreditoAcum?: number;
  faseCiclo?: FaseCiclo;
  diaFaseCiclo?: number;
  capitalStats?: EstatisticasCapital;
  /** Obras abandonadas que ainda aparecem no mapa como esqueletos. */
  ruinas?: { x: number; y: number; dia: number; nome: string }[];
  precoMinerioMedio?: number;
  /** O Banco Central salva o banco quebrado imprimindo dinheiro (true) ou deixa a crise de crédito seguir (false). */
  resgateBancario?: boolean;
  /** Dinheiro impresso pelo Banco Central para tapar o rombo do banco (resgates), acumulado. */
  totalResgatesBanco?: number;
  ultimoDiaResgate?: number;
  /** O banco deve mais do que tem: não empresta nada até se recompor. */
  bancoInsolvente?: boolean;
  diaInsolvencia?: number;
  /** Quanto os depositantes perderam em liquidações do banco (sem resgate). */
  totalPerdasDepositantes?: number;
  /** Todas as moradias do mapa (saves antigos não têm). */
  casas?: Casa[];
  nextCasaId?: number;
  /** Migração única de saves antigos: indica que casas sobrepostas já foram espalhadas. */
  casasEspalhadas?: boolean;
  /** Trânsito de pedestres numa grade sobre o mapa (TRAFEGO_W x TRAFEGO_H): onde passa mais gente, a estrada de terra é mais larga. */
  trafego?: number[];
  /** Sobrevivência: já surgiu casa de verdade na ilha, então ninguém mais monta barraca. */
  fimDasTendas?: boolean;
  /** Rede de estradas: liga as sedes das empresas e os bairros, traçada pelo terreno (cresce quando surgem empresas). */
  estradas?: RedeEstradas;
  /** Custo de deslocamento: a distância casa-trabalho tira horas do expediente. Sempre ligado (o campo fica por compatibilidade). */
  custoDeslocamento?: boolean;
  /** Dinâmica social ligada: satisfação, protestos, greves e revoltas (padrão: desligada). */
  dinamicaSocial?: boolean;
  /** 0 a 100: quanto o Estado reprime protestos. Reduz protestos, mas azeda o humor de todos. */
  repressaoPct?: number;
  /** O que o governo faz quando o povo se revolta. */
  respostaRevolta?: RespostaRevolta;
  humorPopular?: HumorPopular;
  diasTensaoAlta?: number;
  diaUltimaRevolta?: number;
  totalRevoltas?: number;
  /** Protestos e greves proibidos até esse dia (depois de uma repressão). */
  supressaoAteDia?: number;
  /** Casais e casamento ligados (padrão: ligado; desligado, os filhos nascem de pai sorteado). */
  casamentos?: boolean;
  casaisStats?: CasaisStats;
  totalCasamentos?: number;
  totalDivorcios?: number;
  /** Saúde individual ligada: doenças, surtos e tratamento (padrão: ligada). */
  saudeIndividual?: boolean;
  saudeStats?: SaudeStats;
  totalCasosDoenca?: number;
  mortesPorDoenca?: number;
  diaUltimoSurto?: number;
  /** Crime e segurança ligados (padrão: ligado). */
  crimeSeguranca?: boolean;
  /** 0 a 100: orçamento da polícia (100% = 2% do PIB). */
  policiaPct?: number;
  rigorPenal?: RigorPenal;
  crimeStats?: CrimeStats;
  totalCrimes?: number;
  totalPrisoes?: number;
  diaUltimaOndaCrime?: number;
  /** Último dia com o custo ligado: média de horas de ida e volta e de produtividade perdida de quem trabalha em empresa. */
  deslocamentoStats?: { horasMedias: number; perdaMedia: number; trabalhadores: number };
  /** @deprecated Bares e teatros agora ficam em `estado.empresas`. */
  lazerLocais?: EstabelecimentoLazer[];
  /** Crédito liberado no mês para empresas com fila de clientes (gatilho de demanda). */
  creditoDemandaMes?: number;
  politicaLazer?: PoliticaLazer;
  /** Imposto extra sobre o lazer, em % do preço (imposto do pecado). */
  impostoLazerPct?: number;
  /** Tarifa de importação (%): política do jogador. Encarece o que vem de fora; a arrecadação vai ao cofre. */
  tarifaImportacaoPct?: number;
  /** Comércio exterior: câmbio, preços do mercado mundial e balança comercial. */
  comercio?: ComercioExterior;
  /** Rede elétrica: oferta e demanda do dia, racionamento e contas do mês. */
  energia?: EstatEnergia;
  carros?: EstatCarros;
  /** Passagem da linha pública de ônibus, em % da passagem de referência (0 = de graça). */
  tarifaOnibusPublicoPct?: number;
  /** Imposto sobre combustível, em % do preço de importação (padrão 20). */
  impostoCombustivelPct?: number;
  /** Teto do preço da energia (política): 0 = preço de mercado. */
  tetoEnergia?: number;
  /** Frete físico ligado (padrão): mercadoria viaja de caminhão ou a pé em vez de se teletransportar. */
  freteFisico?: boolean;
  cargas?: Carga[];
  nextCargaId?: number;
  frete?: EstatFrete;
  /** Modo fiscal avançado (tributos separados) e quanto cada um já arrecadou. */
  fiscal?: PoliticaFiscal;
  arrecadacaoFiscal?: ArrecadacaoFiscal;
  /** Impostômetro: arrecadação do ano por tributo. */
  impostometro?: Impostometro;
  /** Diagnóstico: quantas empresas fecharam e por qual motivo. */
  fechamentosPorCausa?: Record<string, number>;
  /** Calote da dívida pública: bloqueia novos títulos por anos e deixa um prêmio de risco nos juros. */
  calote?: { dia: number; pct: number; bloqueadoAteDia: number; totalCancelado: number };
  /** Juros da dívida pagos no ano corrente e no anterior. */
  jurosDividaAno?: number;
  jurosDividaAnoAnterior?: number;
  anoJuros?: number;
  totalImpostoLazer?: number;
  totalSubsidioLazer?: number;
  visitasLazerMes?: number;
  visitasLazerAcum?: number;
  falencias: number;
  totalSubiramTier: number;
  totalCairamTier: number;
  ultimoCicloSubiram: number;
  ultimoCicloCairam: number;
  aliquotaImposto: number;
  caixaGoverno: number;
  arrecadacaoCiclo: number;
  arrecadacaoUltimoMes: number;
  totalGastoObrasPublicas: number;
  /** Dinheiro vivo guardado no cofre do banco (reservas). */
  reservaBanco: number;
  /** Fundo de reserva do banco aplicado em banco externo (fora do jogo): protege a solvência e rende sem inflacionar o crédito local. */
  reservaExternaBanco?: number;
  depositosEmpresas: number;
  iliquidezDia?: number; iliquidezQtd?: number; iliquidezFalta?: number;
  /** Soma das poupanças dos cidadãos (o que o banco deve aos depositantes). */
  depositosBanco: number;
  /** Alavancagem máxima: o banco precisa manter em caixa 1/alavancagem dos depósitos. */
  alavancagemBancos: number;
  /** Juro de mercado dos empréstimos, ao mês (0.02 = 2% a.m.). Também remunera a dívida pública. */
  jurosEmprestimoMes: number;
  /** Gasto das famílias por categoria no mês corrente (ainda acumulando). */
  gastoFamiliasCiclo?: Partial<Record<CategoriaGasto, number>>;
  /** Gasto das famílias por categoria no último mês fechado. */
  gastoFamiliasMes?: Partial<Record<CategoriaGasto, number>>;
  /** Juro de empréstimos (empresas e carros) efetivamente recebido em dinheiro pelo banco no mês corrente. */
  jurosRecebidosBancoCiclo?: number;
  /** Juro de empréstimos recebido em dinheiro no último mês fechado. */
  jurosRecebidosBancoMes?: number;
  /** Baixas por calote acumuladas pelo banco no ciclo mensal corrente. */
  calotesBancoCiclo?: number;
  /** Baixas por calote do banco no último mês fechado. */
  calotesBancoMes?: number;
  /** Lucro operacional do banco no último mês fechado (jurosRecebidosNoMes - baixasPorCaloteNoMes). */
  lucroOperacionalBancoMes?: number;
  /** Total de juros efetivamente distribuído aos depositantes no último mês fechado. */
  jurosDepositantesBancoMes?: number;
  /** Legado mantido em 0: o banco comercial não gera mais rendimento externo automático. */
  rendimentoExternoBancoMes?: number;
  /** Juro efetivo pago à poupança, ao mês (0 quando lucro operacional <= 0). */
  jurosPoupancaMes: number;
  /**
   * Taxa Selic (ao ano, %): juro básico do Banco Central. É o piso do juro dos bancos, remunera a
   * dívida pública e puxa o rendimento da poupança. Selic alta = crédito caro e mais poupança = menos consumo.
   */
  selicAnualPct: number;
  modoCopom: ModoCopom;
  /** Meta de inflação ao ano (%) que o Copom persegue no modo automático. */
  metaInflacaoPct: number;
  /** Inflação acumulada em 12 meses (%), medida pelo preço médio mensal da comida (nosso IPCA). */
  inflacao12mPct: number;
  /** Preço médio da comida em cada um dos últimos meses (até 15), para medir a inflação. */
  precosMensais: number[];
  somaPrecoMes: number;
  diasPrecoMes: number;
  ultimoDiaCopom: number;
  ritmoMonetario: RitmoMonetario;
  /** Médias móveis do preço da comida (30 e 180 dias) para a inflação de curto prazo do modo jogo. */
  precoMediaCurta: number;
  precoMediaLonga: number;
  /** Inflação anualizada de curto prazo (%), comparando o último mês com o último semestre. */
  inflacaoCurtaPct: number;
  ultimoDiaCorridaBancaria: number;
  /** Superávit do governo aplicado no banco (vira crédito para as empresas e rende juros ao Tesouro). */
  depositoTesouro: number;
  /** Modelo de previdência: estatal (repartição), privada (capitalização), ambas ou nenhuma. */
  modoPrevidencia: ModoPrevidencia;
  /** % do salário de quem trabalha que vai para o Tesouro (previdência estatal). */
  contribuicaoEstatalPct: number;
  /** % do salário que vai para o fundo individual de cada trabalhador (previdência privada). */
  contribuicaoPrivadaPct: number;
  arrecadacaoPrevidenciaCiclo: number;
  arrecadacaoPrevidenciaMes: number;
  /** Mercado negro sob congelamento: preço médio e vendas do dia. */
  precoMercadoNegro: number;
  vendasMercadoNegroDia: number;
  ultimoDiaLogMercadoNegro: number;
  totalMultasMercadoNegro: number;
  /** Preço da comida no fechamento do mês anterior (para medir inflação). */
  precoComidaMesAnterior: number;
  /** Tamanho de referência do mundo (população inicial): escala limites como teto populacional. */
  populacaoReferencia: number;
  /** 0..1 — quanto do orçamento já é gasto com políticas programadas (suaviza obras automáticas). */
  intensidadeOrcamento: number;
  dividaPublica: number;
  creditoBancarioTotal: number;
  congelamentoAtivo: boolean;
  precoTeto: number;
  /** 0..1 — quanto do comércio ainda aceita repor comida sob congelamento (1 = normal) */
  viabilidadeProducao: number;
  /** Custo real de repor uma unidade de comida na prateleira (já com imposto). */
  custoReposicaoVarejo: number;
  // Phase 2: Estado & Políticas Públicas (0 / 'desligado' = Estado de Natureza)
  tamanhoClassePoliticaPct: number;
  salarioPoliticoRelativoPct: number;
  metaFuncionalismoPct: number;
  premioSalarialPublicoPct: number;
  modoProgramaSocial: ModoProgramaSocial;
  valorBeneficioSocialPct: number;
  previdenciaPct: number;
  investimentoSaudePct: number;
  investimentoEducacaoPct: number;
  investimentoInfraPct: number;
  ultimoOrcamento: OrcamentoMensal;
  ultimoDiaEleicao: number;
  precoMedioComida: number;
  precoMedioGraos: number;
  precoMedioAtacado: number;
  estoqueTotalLojas: number;
  volumeComidaNegociada: number;
  escassezUltimaRodada: number;
  compradoresUltimaRodada: number;
  /** Snapshots mensais para log de diagnóstico (empresas abertas e falidas no mês). */
  diagNextEmpresaIdMes?: number;
  /** Indicadores e estado da Seguradora privada da ilha. */
  seguradora?: EstatSeguradora;
  diagFalenciasMes?: number;
  rotasComerciais: RotaComercial[];
  historico: PontoHistorico[];
  logs: EventoLog[];
  nextLogId: number;
  ultimoDiaImpressao: number;
  /**
   * Dinheiro impresso que o Tesouro ainda vai gastar. Ele não cai no bolso de todo mundo de uma vez:
   * entra aos poucos pelo gasto público, primeiro para quem está perto do governo.
   */
  impressaoPendente?: number;
  diasImpressaoRestantes?: number;
  /** Quanto do dinheiro impresso já chegou a cada grupo (desde o começo do mundo). */
  impressaoPorCanal?: CanaisImpressao;
  /** Acumuladores mensais somente leitura do livro-razão monetário (opcional para compatibilidade com saves antigos). */
  razaoMonetario?: RazaoMonetario;
  /** Histórico do livro caixa monetário (somente leitura; 1 linha por dia ou pulso de avancarDias). */
  livroCaixa?: LinhaLivroCaixa[];
}

/** Linha do livro caixa monetário exibida na tabela (representa 1 dia ou 1 pulso da simulação). */
export interface LinhaLivroCaixa {
  /** Primeiro dia incluído no pulso. */
  diaInicio: number;
  /** Último dia incluído no pulso. */
  diaFim: number;
  /** Quantidade de dias efetivamente simulados no pulso. */
  dias: number;
  /** Base monetária atual (dinheiroTotalEconomia) no início do pulso. */
  baseAnt: number;
  /** Base monetária atual (dinheiroTotalEconomia) no fim do pulso. */
  base: number;
  /** Variação percentual da base atual no pulso (null se baseAnt <= 0). */
  basePct: number | null;
  /** Base monetária completa no início do pulso. */
  baseCompletaAnt: number;
  /** Base monetária completa no fim do pulso. */
  baseCompleta: number;
  /** Variação percentual da base completa no pulso (null se baseCompletaAnt <= 0). */
  baseCompletaPct: number | null;
  /** Crédito novo liberado de reservaBanco (líquido de estornos imediatos). */
  creditoNovo: number;
  /** Principal efetivamente devolvido ao banco. */
  amortizado: number;
  /** Dívida baixada por calote sem pagamento. */
  baixadoCalote: number;
  /** Juros capitalizados nas dívidas bancárias das empresas. */
  jurosCapitalizados: number;
  /** Parcela dos juros capitalizados das empresas efetivamente paga. */
  jurosPagos: number;
  /** Déficit público monetizado no orçamento mensal. */
  deficitMonetizado: number;
  /** Moeda impressa manualmente distribuída nos canais (exclui resgates bancários). */
  impressaManual: number;
  /** Resgates bancários ocorridos no pulso. */
  resgateBanco: number;
  /** Exportações realizadas no pulso. */
  exportacoes: number;
  /** Importações realizadas no pulso. */
  importacoes: number;
  /** Legado mantido em 0: rendimento externo do banco foi removido. */
  rendimentoExterno: number;
  /** Valor transferido de reservaExternaBanco para reservaBanco. */
  resgateReservaExterna: number;
  /** Dinheiro trazido por imigrantes no pulso. */
  imigrantes: number;
  /** Juros de empréstimos (empresas + carros) efetivamente recebidos em dinheiro pelo banco no pulso. */
  jurosRecebidosBanco?: number;
  /** Juros efetivamente distribuídos aos depositantes no pulso (debitados do caixa/patrimônio do banco). */
  jurosDepositantes?: number;
  /** Lucro operacional bancário no pulso (jurosRecebidosBanco - baixadoCalote). */
  lucroOperacionalBanco?: number;
  /** Patrimônio do banco (patrimonioBancoDe) no fim do pulso. */
  patrimonioBanco: number;
  /** Capacidade de empréstimo (capacidadeEmprestimo) no fim do pulso. */
  capacidadeEmprestimo: number;
}

/** Livro-razão monetário mensal (somente leitura; zerado a cada 30 dias no fechamento). */
export interface RazaoMonetario {
  /** Base monetária atual (dinheiroTotalEconomia) no fechamento anterior. */
  baseAnt?: number;
  /** Base monetária completa no fechamento anterior. */
  baseCompletaAnt?: number;
  /** Total acumulado em impressaoPorCanal no fechamento anterior. */
  impressaoTotalAnt?: number;
  /** Total acumulado em totalResgatesBanco no fechamento anterior. */
  resgatesBancoAnt?: number;
  /** Crédito novo liberado de reservaBanco (empresas, usina, carros, startups e obras, líquido de estornos imediatos). */
  creditoNovo: number;
  /** Principal efetivamente devolvido ao banco (parcelas, carros, liquidações, estatização e sobra de obra). */
  amortizado: number;
  /** Dívida baixada por calote sem pagamento (falências/encerramentos e perda na retomada de carros). */
  baixadoCalote: number;
  /** Déficit público monetizado no orçamento mensal (moedaImpressaJurosMes). */
  deficitMonetizado: number;
  /** Exportações do mês capturadas antes de zerar c.exportMes. */
  exportacoes: number;
  /** Importações do mês capturadas antes de zerar c.importMes. */
  importacoes: number;
  /** Legado mantido em 0: rendimento externo automático do banco foi removido. */
  rendimentoExterno: number;
  /** Dinheiro trazido por imigrantes (trava anti-extinção) no mês. */
  imigrantes: number;
  /** Juros capitalizados nas dívidas bancárias das empresas (emp.dividaBanco += juros). */
  jurosCapitalizados: number;
  /** Parcela dos juros capitalizados das empresas efetivamente paga no mês. */
  jurosPagos: number;
  /** Total de juros de empréstimos (empresas + carros) recebidos em dinheiro pelo banco no mês. */
  jurosRecebidosBanco?: number;
  /** Total de juros distribuídos aos depositantes no mês (debitado do caixa/patrimônio do banco). */
  jurosDepositantes?: number;
  /** Valor transferido de reservaExternaBanco para reservaBanco no mês. */
  resgateReservaExterna: number;
}

/** Primeiros nomes por sexo (o nome sai do sexo do mob: homem com nome de homem, mulher com nome de mulher). */
export const NOMES_MASCULINOS = [
  'Arthur', 'Bento', 'Bernardo', 'Bruno', 'Caio', 'Cauã', 'Daniel', 'Davi',
  'Eduardo', 'Enzo', 'Felipe', 'Francisco', 'Gabriel', 'Gael', 'Gustavo', 'Heitor',
  'Henrique', 'Inácio', 'João', 'Joaquim', 'Leonardo', 'Lorenzo', 'Lucas', 'Luiz',
  'Marcelo', 'Mateus', 'Miguel', 'Murilo', 'Nicolas', 'Otávio', 'Pedro', 'Rafael',
  'Raul', 'Rodrigo', 'Samuel', 'Theo', 'Thiago', 'Tomás', 'Vicente', 'Vítor',
  'Antônio', 'Benedito', 'Fábio', 'Jorge', 'Paulo', 'Sérgio',
];
export const NOMES_FEMININOS = [
  'Ana', 'Aurora', 'Beatriz', 'Camila', 'Catarina', 'Cecília', 'Clara', 'Clarice',
  'Elena', 'Eloá', 'Esther', 'Fernanda', 'Gabriela', 'Giovanna', 'Helena', 'Isabel',
  'Isabela', 'Julia', 'Juliana', 'Lara', 'Larissa', 'Laura', 'Letícia', 'Lívia',
  'Lúcia', 'Manuela', 'Mariana', 'Natália', 'Olívia', 'Paula', 'Raquel', 'Renata',
  'Sofia', 'Stella', 'Valentina', 'Valéria', 'Yasmin', 'Antônia', 'Benedita', 'Joana',
  'Marta', 'Rosa', 'Teresa', 'Vera', 'Alice', 'Sílvia',
];
const NOMES_POR_SEXO: Record<'F' | 'M', readonly string[]> = { F: NOMES_FEMININOS, M: NOMES_MASCULINOS };
const CONJUNTO_MASC = new Set(NOMES_MASCULINOS);
const CONJUNTO_FEM = new Set(NOMES_FEMININOS);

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
const PREFIXOS_PORTO = ['Porto', 'Cais', 'Pescados', 'Ancoradouro', 'Maré Cheia'];

const PREFIXOS_EMPRESA: Record<SetorEmpresa, string[]> = {
  fazenda_avancada: ['AgroVale', 'Colheita Real', 'Granja Dourada', 'Terras do Sul', 'Semente Forte'],
  padaria: ['Padaria Central', 'Moinho Dourado', 'Fornada Real', 'Panificadora', 'Boulangerie'],
  fabrica: ['Manufatura', 'Indústria', 'Oficina Central', 'Metalúrgica', 'Fiação'],
  luxo: ['Casa Nobre', 'Atelier Imperial', 'Galeria', 'Joalheria', 'Estúdio'],
  mercado: ['Mercado Central', 'Empório da Praça', 'Armazém', 'Quitanda Real', 'Mercearia'],
  construtora: ['Construtora', 'Obras', 'Alvenaria', 'Reformas', 'Mestre de Obras'],
  restaurante: ['Restaurante', 'Cantina', 'Casa de Pasto', 'Bistrô', 'Churrascaria'],
  servicos: ['Serviços', 'Ofícios', 'Barbearia e Costura', 'Atende Bem', 'Prestadora'],
  transportadora: ['Transportes', 'Fretes', 'Rodoviária', 'Cargas', 'Expresso'],
  usina: ['Usina', 'Termelétrica', 'Força e Luz', 'Energia', 'Companhia Elétrica'],
  posto: ['Posto', 'Auto Posto', 'Posto e Oficina', 'Combustíveis', 'Auto Center'],
  concessionaria: ['Concessionária', 'Auto Veículos', 'Motores', 'Garagem Real', 'Rodas & Cia'],
  exportadora: ['Exportadora', 'Trading', 'Comércio Exterior', 'Navegação', 'Embarques'],
  banco: ['Banco da Ilha', 'Banco Real', 'Casa Bancária', 'Banco Comercial', 'Banco Mercantil'],
  bar: ['Bar do Porto', 'Bar da Esquina', 'Bar do Javali', 'Casa do Vinho', 'Bar da Lua', 'Boteco do Zé', 'Bar do Ouro'],
  teatro: ['Teatro da Praça', 'Teatro Municipal', 'Palco do Povo', 'Teatro das Máscaras'],
  mina: ['Mina da Serra', 'Mineradora', 'Jazida', 'Extração Mineral', 'Pedreira Real'],
  madeireira: ['Madeireira', 'Serraria', 'Madeiras do Vale', 'Extração Florestal', 'Pinhal'],
  marcenaria: ['Marcenaria', 'Móveis Artesanais', 'Carpintaria', 'Oficina da Madeira', 'Movelaria'],
  jornal: ['Gazeta da Ilha', 'Jornal do Povo', 'Diário Econômico', 'Correio da Ilha', 'Folha Livre'],
  radio: ['Rádio da Ilha', 'Rádio Voz Livre', 'Difusora', 'Rádio Cidade', 'Ondas da Serra'],
  seguradora: ['Seguradora da Ilha', 'Proteção Real', 'Seguro Forte', 'Garantia Mútua', 'Escudo Seguros'],
  clinica: ['Clínica & Farmácia', 'Farmácia & Saúde', 'Clínica Popular', 'Drogaria & Clínica', 'Centro Médico'],
  vigilancia: ['Vigilância Privada', 'Ronda Segura', 'Guarda Patrimonial', 'Sentinela', 'Escolta & Ronda'],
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

const ROUPAS_PESCADOR = [
  ['#F59E0B', '#1E3A5F'],
  ['#0EA5E9', '#0F172A'],
  ['#E2E8F0', '#1E40AF'],
];

const ROUPAS_COMERCIANTE = [
  ['#0284C7', '#0F172A'],
  ['#0D9488', '#1E293B'],
  ['#059669', '#334155'],
  ['#2563EB', '#1E293B'],
];

export const NOMES_NIVEL_CASA: Record<NivelCasa, string> = {
  0: 'Tenda de Lona',
  1: 'Cabana de Madeira',
  2: 'Casa de Alvenaria',
  3: 'Mansão Nobre',
};

export const NOMES_SETOR_EMPRESA: Record<SetorEmpresa, string> = {
  fazenda_avancada: 'Fazenda Grande · agronegócio (Elo 1)',
  padaria: 'Padaria / Alimentos (Elo 2)',
  fabrica: 'Fábrica de Bens (Elo 2)',
  luxo: 'Atelier de Luxo (Elo 2)',
  mercado: 'Loja / Mercado (Elo 3)',
  construtora: 'Construtora · obras e reformas (serviços)',
  restaurante: 'Restaurante · refeição pronta (serviços)',
  servicos: 'Prestadora de serviços pessoais (serviços)',
  transportadora: 'Transportadora · frete de caminhão (serviços)',
  usina: 'Usina termelétrica · energia (infraestrutura)',
  posto: 'Posto de combustível e oficina · carros',
  concessionaria: 'Concessionária · carros, caminhões e vans',
  exportadora: 'Exportadora · embarca a produção para fora',
  banco: 'Banco Comercial · poupança e crédito',
  bar: 'Bar · bebidas e entretenimento',
  teatro: 'Teatro · espetáculos e cultura',
  mina: 'Mina · extração de minério (Elo 1)',
  madeireira: 'Madeireira · extração de madeira (Elo 1)',
  marcenaria: 'Marcenaria / Móveis (Elo 2)',
  jornal: 'Jornal · notícias e vendas (entretenimento)',
  radio: 'Rádio · transmissão e anúncios (entretenimento)',
  seguradora: 'Seguradora · seguros contra falência e emergências',
  clinica: 'Clínica e Farmácia · consultas, remédios e plano de saúde (serviços)',
  vigilancia: 'Vigilância Privada · ronda e segurança (serviços)',
};

export const ORDEM_TIERS: Record<TierSocial, number> = {
  'Base da Pirâmide': 0,
  'Classe Trabalhadora': 1,
  'Classe Média Alta': 2,
  'Elite': 3,
  'Magnatas': 4,
};

export const VALOR_IMPRESSAO_MOEDA = 3000;
/** @deprecated Os juros agora são de mercado (estado.jurosEmprestimoMes). Mantido só por compatibilidade. */
export const TAXA_JUROS_DIVIDA_30D = 0.06;
/** @deprecated Os juros agora são de mercado (estado.jurosEmprestimoMes). Mantido só por compatibilidade. */
export const TAXA_JUROS_BANCO_MENSAL = 0.08;
/**
 * Dinheiro total da economia privada: o que as pessoas têm em mãos e na poupança mais o caixa das
 * empresas. É a medida usada no indicador de expansão da base monetária (hoje contra 12 meses atrás).
 */
export function dinheiroTotalEconomia(estado: EstadoSimulacao): number {
  let total = 0;
  for (const c of estado.cidadaos) if (c.vivo) total += c.dinheiro + (c.poupanca || 0);
  for (const e of estado.empresas) if (e.ativa) total += Math.max(0, e.caixa);
  return total;
}

/**
 * Base monetária completa (somente leitura, para o livro-razão):
 * pessoas em mãos + poupança + caixa e saldoBanco das empresas ativas + caixaGoverno + depositoTesouro.
 */
function dinheiroTotalCompleto(estado: EstadoSimulacao): number {
  let total = Math.max(0, estado.caixaGoverno || 0) + Math.max(0, estado.depositoTesouro || 0);
  for (const c of estado.cidadaos) if (c.vivo) total += c.dinheiro + (c.poupanca || 0);
  for (const e of estado.empresas) if (e.ativa) total += Math.max(0, e.caixa) + Math.max(0, e.saldoBanco || 0);
  return total;
}

/** Cria o registro inicial do livro-razão monetário preservando os snapshots atuais (compatível com saves antigos). */
function criarRazaoMonetario(estado: EstadoSimulacao): RazaoMonetario {
  return {
    baseAnt: dinheiroTotalEconomia(estado),
    baseCompletaAnt: dinheiroTotalCompleto(estado),
    impressaoTotalAnt: impressoAcumulado(estado),
    resgatesBancoAnt: estado.totalResgatesBanco ?? 0,
    creditoNovo: 0,
    amortizado: 0,
    baixadoCalote: 0,
    deficitMonetizado: 0,
    exportacoes: 0,
    importacoes: 0,
    rendimentoExterno: 0,
    imigrantes: 0,
    jurosCapitalizados: 0,
    jurosPagos: 0,
    jurosRecebidosBanco: 0,
    jurosDepositantes: 0,
    resgateReservaExterna: 0,
  };
}

/** Retorna (ou inicializa preguiçosamente) o acumulador mensal do livro-razão monetário. */
function razaoDe(estado: EstadoSimulacao): RazaoMonetario {
  if (!estado.razaoMonetario) estado.razaoMonetario = criarRazaoMonetario(estado);
  return estado.razaoMonetario;
}

/** Registra uma baixa por calote tanto no ciclo operacional do banco quanto no livro-razão monetário. */
function registrarCaloteBanco(estado: EstadoSimulacao, valor: number): void {
  if (!(valor > 0)) return;
  estado.calotesBancoCiclo = (estado.calotesBancoCiclo ?? 0) + valor;
  razaoDe(estado).baixadoCalote += valor;
}

/** Limite máximo de linhas mantidas no histórico do livro caixa (evita inchaço de memória e saves). */
const MAX_LINHAS_LIVRO_CAIXA = 500;

interface FluxosRazaoPulso {
  creditoNovo: number;
  amortizado: number;
  baixadoCalote: number;
  deficitMonetizado: number;
  rendimentoExterno: number;
  imigrantes: number;
  jurosCapitalizados: number;
  jurosPagos: number;
  jurosRecebidosBanco: number;
  jurosDepositantes: number;
  resgateReservaExterna: number;
}

/** Acumulador transitório preenchido quando um fechamento mensal (dia % 30 === 0) ocorre dentro de avancarDias. */
let fluxosMesFechadosNoPulso: FluxosRazaoPulso | null = null;

function zerarFluxosRazaoPulso(): FluxosRazaoPulso {
  return {
    creditoNovo: 0,
    amortizado: 0,
    baixadoCalote: 0,
    deficitMonetizado: 0,
    rendimentoExterno: 0,
    imigrantes: 0,
    jurosCapitalizados: 0,
    jurosPagos: 0,
    jurosRecebidosBanco: 0,
    jurosDepositantes: 0,
    resgateReservaExterna: 0,
  };
}

function somarFluxosRazaoPulso(dest: FluxosRazaoPulso, orig: RazaoMonetario): void {
  dest.creditoNovo += orig.creditoNovo;
  dest.amortizado += orig.amortizado;
  dest.baixadoCalote += orig.baixadoCalote;
  dest.deficitMonetizado += orig.deficitMonetizado;
  dest.rendimentoExterno += orig.rendimentoExterno;
  dest.imigrantes += orig.imigrantes;
  dest.jurosCapitalizados += orig.jurosCapitalizados;
  dest.jurosPagos += orig.jurosPagos;
  dest.jurosRecebidosBanco += orig.jurosRecebidosBanco ?? 0;
  dest.jurosDepositantes += orig.jurosDepositantes ?? 0;
  dest.resgateReservaExterna += orig.resgateReservaExterna;
}

function arredRazao(v: number): number {
  return Math.abs(v) < 1e-6 ? 0 : Number(v.toFixed(2));
}

/** Ferramentas e roupas em dia rendem mais: de 0,9x (barra vazia) a 1,1x (barra cheia). */
export function fatorBensProdutividade(c: Cidadao): number {
  return R.familias.produtividadeBensVazia + R.familias.produtividadeBensGanho * ((c.necBens ?? 60) / 100);
}

/** Soma um gasto de família na categoria do orçamento do mês. */
export function registrarGasto(estado: EstadoSimulacao, cat: CategoriaGasto, valor: number): void {
  if (!(valor > 0)) return;
  if (!estado.gastoFamiliasCiclo) estado.gastoFamiliasCiclo = {};
  estado.gastoFamiliasCiclo[cat] = (estado.gastoFamiliasCiclo[cat] ?? 0) + valor;
}


export interface CustoDeVida {
  /** Cesta básica: 30 dias de comida. */
  cestaBasica: number;
  /** Custo de vida mensal de um adulto (cesta ampla). */
  total: number;
  /** Quanto cada item da cesta custa hoje. */
  itens: { comida: number; moradia: number; bens: number; lazer: number; servicos: number };
}

/**
 * Custo de vida com os preços de hoje: comida na prateleira, aluguel médio, preço dos bens nas lojas,
 * ingresso de lazer e serviço de artesão. Quando um item não existe no mundo (sem loja de bens, por
 * exemplo), usa um preço de referência proporcional à comida, para o índice não pular.
 */
export function calcularCustoDeVida(estado: EstadoSimulacao): CustoDeVida {
  const pComida = Math.max(0.01, estado.precoMedioComida || precoComidaRef());
  const media = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
  const taxa = Math.max(0, estado.aliquotaImposto || 0) / 100;
  const alugueis = (estado.casas ?? []).filter((h) => h.aluguel > 0).map((h) => h.aluguel);
  let aluguel = media(alugueis);
  if (!Number.isFinite(aluguel)) aluguel = R.moradia.aluguelBasePredio * escalaPrecoMoradia(estado);
  const precosBens = estado.empresas
    .filter((e) => e.ativa && e.setor === 'mercado' && e.estoqueBens >= 1)
    .map((e) => e.custoUnitarioBens * (1 + e.margemLucro) * (1 + taxa));
  let bens = media(precosBens);
  if (!Number.isFinite(bens)) {
    const fabs = estado.empresas
      .filter((e) => e.ativa && (e.setor === 'fabrica' || e.setor === 'luxo' || e.setor === 'marcenaria'))
      .map((e) => e.custoUnitario * (1 + e.margemLucro) * (1 + taxa));
    bens = media(fabs);
  }
  if (!Number.isFinite(bens)) bens = pComida * 6;
  let lazer = media(lazerAtivos(estado).map((l) => l.precoIngresso ?? 0).filter((p) => p > 0));
  if (!Number.isFinite(lazer)) lazer = pComida * 2;
  let servicos = media(
    estado.cidadaos.filter((c) => c.vivo && c.profissao === 'artesao' && c.idadeDias >= 16 * 365).map((c) => c.preco_servico)
  );
  if (!Number.isFinite(servicos)) servicos = pComida * 2;
  const q = R.familias.cestaCustoVida;
  const itens = {
    comida: pComida * q.comida,
    moradia: aluguel * q.moradia,
    bens: bens * q.bens,
    lazer: lazer * q.lazer,
    servicos: servicos * q.servicos,
  };
  return {
    cestaBasica: itens.comida,
    total: itens.comida + itens.moradia + itens.bens + itens.lazer + itens.servicos,
    itens,
  };
}

/** Total impresso pelo Banco Central desde o início do jogo (somando todos os canais). */
export function impressoAcumulado(estado: EstadoSimulacao): number {
  const c = estado.impressaoPorCanal;
  return c ? c.politica + c.social + c.contratos + c.credito + c.obras : 0;
}

// ─── Produtividade da comida ───
/**
 * Quanto a produção de comida rende a mais que na calibração original (roça, pesca, fazenda e padaria).
 * Cada trabalhador produz FATOR vezes mais e o custo por unidade cai na mesma proporção: a comida fica
 * barata em relação ao salário e sobra renda para moradia, bens e lazer (saída da armadilha da subsistência).
 */

// Ganho de escala: +6% por membro além do dono, até +60%
function bonusEquipe(membros: number): number {
  return 1 + Math.min(R.economia.bonusEquipeMax, Math.max(0, membros - 1) * R.economia.bonusEquipePorMembro);
}

// Empresas de serviço: não têm estoque, vendem atendimentos do dia direto às famílias
export function ehSetorServico(setor: SetorEmpresa): boolean {
  return setor === 'construtora' || setor === 'servicos' || setor === 'restaurante';
}
// Atendimentos por dia por unidade de produtividade de cada membro
type SetorServico = 'construtora' | 'servicos' | 'restaurante';
/** Preço de referência da comida no começo do jogo (antes era 4,4). Também serve de régua de inflação. */
export function precoComidaRef(): number {
  return R.economia.precoComidaOriginal / R.economia.fatorProdutividadeComida;
}
/** Régua de preço para o que não é comida (lazer, saúde, administração): o preço antigo da comida corrigido pela inflação. */
export function precoRefNaoComida(precoComida: number): number {
  return precoComida * R.economia.fatorProdutividadeComida;
}

// ─── Orçamento em cascata (etapa 2 da economia por necessidades) ───

/**
 * Orçamento das famílias em cascata, no dia do pagamento. Cada adulto:
 *  1. separa a comida do mês (necessidade crítica: se não sobra nada, não compra mais nada);
 *  2. paga a moradia (aluguel) e reserva a manutenção da casa, até 30% da renda no total;
 *  3. reserva bens (roupas, móveis, ferramentas), até 35% da renda;
 *  4. o resto fica para lazer (diário, pelo ânimo) e poupança (pelo juro e pela impaciência).
 * A compra de fato acontece ao longo do mês, nos mercados de bens e de serviços, e só quando a
 * necessidade está baixa (utilidade marginal): barra cheia não compra, barra vazia compra logo.
 */
function planejarOrcamentoFamilias(estado: EstadoSimulacao, vivos: Cidadao[], precoComida: number): void {
  const casasPorId = new Map<number, Casa>((estado.casas ?? []).map((h) => [h.id, h]));
  for (const c of vivos) {
    c.gastoBensMes = 0;
    c.gastoServMes = 0;
    c.gastoLuxoMes = 0;
    c.orcLuxoMes = 0;
    if (c.idadeDias < 16 * 365) {
      c.orcBensMes = 0;
      c.orcServMes = 0;
      continue;
    }
    const casa = c.casaId != null ? casasPorId.get(c.casaId) : undefined;
    c.tetoMoradia = !casa ? R.familias.tetoMoradiaSemCasa : casa.predio ? R.familias.tetoMoradiaPredio : R.familias.tetoMoradiaPorNivel[casa.nivel];
    const renda = Math.max(0, rendaMensalCidadao(c));
    // 1. Comida do mês (quem tem grão no silo gasta menos)
    const comidaMes = precoComida * 30 * (c.graos >= R.familias.graosNoSiloParaEconomizar ? R.familias.gastoComidaComSilo : 1);
    let livre = renda - comidaMes;
    // Quem tem folga de patrimônio usa um pouco dele (3% ao mês do que passa de 3 meses de comida)
    const riqueza = c.dinheiro + (c.poupanca || 0);
    const folga = Math.max(0, riqueza - precoComida * R.familias.diasComidaReserva);
    livre += folga * R.familias.usoDaFolgaMes;
    if (livre <= 0) {
      c.orcBensMes = 0;
      c.orcServMes = 0;
      continue;
    }
    // 2. Moradia: aluguel (já cobrado pelo senhorio) + manutenção, até 30% da renda
    const aluguel = casa && casa.donoId !== c.id ? casa.aluguel : 0;
    const urgenciaCasa = Math.max(0, (c.tetoMoradia - (c.necMoradia ?? 60)) / Math.max(1, c.tetoMoradia));
    const manut = Math.max(0, Math.min(R.familias.tetoMoradiaRenda * Math.max(renda, folga * R.familias.usoDaFolgaMes) - aluguel, livre - aluguel)) * urgenciaCasa;
    c.orcServMes = Math.max(0, manut);
    livre -= aluguel + c.orcServMes;
    // 3. Bens, até 35% da renda, na medida da necessidade (barra cheia quase não compra)
    const urgenciaBens = Math.min(1, ((100 - (c.necBens ?? 60)) / 100) * R.familias.urgenciaBensPeso + R.familias.urgenciaBensMinima);
    c.orcBensMes = Math.max(0, Math.min(R.familias.tetoSecundarioRenda * Math.max(renda, folga * R.familias.usoDaFolgaMes), livre) * urgenciaBens);
    livre -= c.orcBensMes;
    // 4. O resto: poupança na medida da paciência (5% a 25%) e o restante em serviços pessoais e lazer
    const taxaPoupanca = R.familias.poupancaMin + R.familias.poupancaPaciencia * (1 - impaciencia(c) / 100);
    c.orcLuxoMes = Math.max(0, livre * (1 - taxaPoupanca));
  }
}


/** Converte a Selic anual (%) em taxa ao mês (fração). */
/** Governo sem acesso ao mercado de títulos (depois de um calote). */
export function creditoPublicoBloqueado(estado: EstadoSimulacao): boolean {
  return !!estado.calote && estado.dia < estado.calote.bloqueadoAteDia;
}

/** Prêmio de risco (p.p. ao ano) que os credores cobram por cima da Selic depois de um calote: 8 p.p. enquanto bloqueado, caindo a zero em 5 anos. */
export function premioRiscoAnualPct(estado: EstadoSimulacao): number {
  const c = estado.calote;
  if (!c) return 0;
  if (estado.dia < c.bloqueadoAteDia) return R.banco.premioRiscoCalotePct + c.pct * R.banco.premioRiscoPorPctCalote;
  const diasDepois = estado.dia - c.bloqueadoAteDia;
  return Math.max(0, (R.banco.premioRiscoCalotePct + c.pct * R.banco.premioRiscoPorPctCalote) * (1 - diasDepois / (R.banco.anosQuedaPremioRisco * 365)));
}

/** Juros efetivos da dívida (Selic + prêmio de risco), % ao ano. */
export function jurosDividaAnualPct(estado: EstadoSimulacao): number {
  return Math.max(0, estado.selicAnualPct) + premioRiscoAnualPct(estado);
}

/** PIB pela ótica da renda: salários, autônomos, pró-labore, lucros e folha do Estado. Devolve o PIB do mês. */
export function calcularPibMes(estado: EstadoSimulacao): number {
  let pib = 0;
  for (const c of estado.cidadaos) {
    if (!c.vivo) continue;
    if (c.cargo === 'Político' || c.cargo === 'Servidor Público') pib += c.salarioMensal;
    else if (c.empresaId !== null && c.cargo !== 'Dono / CEO') pib += c.salarioMensal;
    else if (c.empresaId === null && c.cargo === 'Autônomo') pib += c.rendaAutonomaUltimoMes || 0;
  }
  for (const e of estado.empresas) if (e.ativa) pib += e.proLabore + Math.max(0, e.lucroUltimoCiclo);
  return pib;
}

/** Dívida pública em % do PIB anual (null se ainda não há PIB medido). */
export function dividaPctPib(estado: EstadoSimulacao): number | null {
  const pibAno = calcularPibMes(estado) * 12;
  return pibAno > 0 ? (estado.dividaPublica / pibAno) * 100 : null;
}

export function selicMensal(selicAnualPct: number): number {
  return Math.pow(1 + Math.max(0, selicAnualPct) / 100, 1 / 12) - 1;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(aleatorio() * arr.length)];
}

function limitar(x: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, x));
}

/** Escala do mundo em relação à vila original de 60 habitantes. */
function escalaMundo(estado: EstadoSimulacao): number {
  return Math.max(0.5, (estado.populacaoReferencia || 60) / 60);
}

/** Patrimônio líquido total do banco comercial: dinheiro no cofre + caixa operacional + créditos a receber - depósitos devidos. */
export function patrimonioBancoDe(estado: EstadoSimulacao): number {
  const creditoAtual =
    estado.empresas.reduce((s, e) => s + (e.ativa ? e.dividaBanco : 0), 0) + creditoCarros(estado);
  const banco = estado.empresas.find((e) => e.ativa && e.setor === 'banco');
  const caixaBanco = banco ? Math.max(0, banco.caixa) : 0;
  const reservaExterna = Math.max(0, estado.reservaExternaBanco ?? 0);
  return estado.reservaBanco + reservaExterna + caixaBanco + creditoAtual - (estado.depositosBanco || 0);
}

export function baseCaptacaoBanco(estado: EstadoSimulacao): number {
  return Math.max(0, estado.depositosBanco || 0); // poupança + previdência + Tesouro + saldos das empresas
}
export function reservaMinimaBanco(estado: EstadoSimulacao): number {
  const alav = Math.max(R.banco.alavancagemMin, estado.alavancagemBancos || R.banco.alavancagemPadrao);
  const saldoEmp = Math.min(baseCaptacaoBanco(estado), Math.max(0, estado.depositosEmpresas || 0));
  const outros = Math.max(0, baseCaptacaoBanco(estado) - saldoEmp);
  return outros / alav + saldoEmp * Math.max(R.banco.reservaObrigatoriaEmpresasPct, 1 / alav);
}

/** Transfere para o caixa operacional do banco apenas capital próprio excedente do cofre, sem tocar em depósitos nem furar a reserva mínima. */
function sacarCapitalProprioBanco(estado: EstadoSimulacao, banco: Empresa, necessario: number): number {
  if (necessario <= 0 || banco.setor !== 'banco') return 0;
  const creditoAtual =
    estado.empresas.reduce((s, e) => s + (e.ativa ? e.dividaBanco : 0), 0) + creditoCarros(estado);
  const reservaMin = reservaMinimaBanco(estado);
  const patrCofre = estado.reservaBanco + creditoAtual - (estado.depositosBanco || 0);
  const excessoProprio = Math.max(0, Math.min(patrCofre, estado.reservaBanco - reservaMin));
  const transf = Math.min(necessario, excessoProprio);
  if (transf <= 0) return 0;
  estado.reservaBanco -= transf;
  banco.caixa += transf;
  return transf;
}

/** Quanto o banco ainda pode emprestar sem furar a reserva mínima (depósitos / alavancagem). */
export function capacidadeEmprestimo(estado: EstadoSimulacao): number {
  if (!estado.empresas.some((e) => e.ativa && e.setor === 'banco')) return 0;
  const alav = Math.max(R.banco.alavancagemMin, estado.alavancagemBancos || R.banco.alavancagemPadrao);
  const reservaMinima = reservaMinimaBanco(estado);
  const creditoAtual = (estado.empresas.reduce((s, e) => s + (e.ativa ? e.dividaBanco : 0), 0) + creditoCarros(estado));
  const banco = estado.empresas.find((e) => e.ativa && e.setor === 'banco');
  const caixaBanco = banco ? Math.max(0, banco.caixa) : 0;
  const reservaExterna = Math.max(0, estado.reservaExternaBanco ?? 0);
  const patrimonioLocal = estado.reservaBanco + caixaBanco + creditoAtual - (estado.depositosBanco || 0);
  const patrimonioTotal = patrimonioLocal + reservaExterna;
  // Limite de capital (Basileia simplificado): o fundo de reserva externo protege a solvência contra calotes
  // sem multiplicar a alavancagem por 10x (evita bolha de crédito). Se o patrimônio local ficar negativo após
  // calotes mas o banco seguir solvente graças à reserva externa, mantém crédito conservador para não travar a ilha.
  const limiteLocal = Math.max(0, patrimonioLocal) * alav;
  const limiteConservador = Math.min(
    Math.max(0, patrimonioTotal) * Math.min(alav, 1),
    (estado.depositosBanco || 0) * 0.4
  );
  const limiteCapital = Math.max(limiteLocal, limiteConservador) - creditoAtual;
  return Math.max(0, Math.min(estado.reservaBanco - reservaMinima, limiteCapital));
}

/** O banco tira dinheiro do cofre e entrega à empresa. O depositante continua com o saldo: é dinheiro novo. */
function emprestarParaEmpresa(estado: EstadoSimulacao, emp: Empresa, valor: number): number {
  if (emp.setor === 'banco') return 0;
  const liberado = Math.min(valor, capacidadeEmprestimo(estado));
  if (liberado < 1) return 0;
  estado.reservaBanco -= liberado;
  emp.caixa += liberado;
  emp.dividaBanco += liberado;
  razaoDe(estado).creditoNovo += liberado;
  return liberado;
}

/** Recebe parcela de empréstimo: principal volta para o cofre (reservaBanco) e o juro vira receita do banco comercial. */
function receberPagamentoEmprestimo(estado: EstadoSimulacao, totalPago: number, jurosDevidos: number): void {
  if (totalPago <= 0) return;
  const jurosPago = Math.min(totalPago, Math.max(0, jurosDevidos));
  const principalPago = totalPago - jurosPago;
  const banco = estado.empresas.find((e) => e.ativa && e.setor === 'banco');
  if (banco && jurosPago > 0) {
    banco.caixa += jurosPago;
    banco.receitaCiclo += jurosPago;
    estado.reservaBanco += principalPago;
  } else {
    estado.reservaBanco += totalPago;
  }
  estado.jurosRecebidosBancoCiclo = (estado.jurosRecebidosBancoCiclo ?? 0) + jurosPago;
  if (jurosPago > 0) {
    const rm = razaoDe(estado);
    rm.jurosRecebidosBanco = (rm.jurosRecebidosBanco ?? 0) + jurosPago;
  }
  if (principalPago > 0) razaoDe(estado).amortizado += principalPago;
}

function depositarFaturamentoEmpresa(estado: EstadoSimulacao, emp: Empresa): number {
  if (!emp.ativa || emp.setor === 'banco') return 0;
  const v = Math.max(0, emp.caixa);
  if (!(v >= 0.01)) return 0;
  emp.caixa -= v;
  emp.saldoBanco = Math.max(0, emp.saldoBanco || 0) + v;
  estado.reservaBanco += v;
  estado.depositosBanco = (estado.depositosBanco || 0) + v;
  estado.depositosEmpresas = (estado.depositosEmpresas || 0) + v;
  emp.ultimoDepositoDia = estado.dia;
  return v;
}

function sacarSaldoEmpresa(estado: EstadoSimulacao, emp: Empresa, valor: number): number {
  const saldo = Math.max(0, emp.saldoBanco || 0);
  const pedido = Math.min(valor, saldo);
  if (pedido <= 0) return 0;
  // mesma regra de sacarPoupanca: se o cofre não cobre, usa o fundo externo antes de falhar
  if (estado.reservaBanco < pedido && (estado.reservaExternaBanco ?? 0) > 0) {
    const ext = Math.min(pedido - estado.reservaBanco, estado.reservaExternaBanco ?? 0);
    estado.reservaExternaBanco = (estado.reservaExternaBanco ?? 0) - ext;
    estado.reservaBanco += ext;
    if (ext > 0) razaoDe(estado).resgateReservaExterna += ext;
  }
  const pago = Math.max(0, Math.min(pedido, estado.reservaBanco));
  if (pago <= 0) return 0;
  estado.reservaBanco -= pago;
  estado.depositosBanco = Math.max(0, (estado.depositosBanco || 0) - pago);
  estado.depositosEmpresas = Math.max(0, (estado.depositosEmpresas || 0) - pago);
  emp.saldoBanco = saldo - pago;
  emp.caixa += pago;
  return pago;
}

function garantirCaixa(estado: EstadoSimulacao, emp: Empresa, custo: number): boolean {
  if (emp.caixa >= custo) return true;
  if ((emp.saldoBanco || 0) > 0) sacarSaldoEmpresa(estado, emp, custo - emp.caixa);
  return emp.caixa >= custo;
}

function saldoMedioMes(emp: Empresa): number { return Math.max(0, (emp.somaSaldoCiclo ?? 0) / 30); }

function encerrarContaEmpresa(estado: EstadoSimulacao, emp: Empresa, vivosById: Map<number, Cidadao>): void {
  const saldo = Math.max(0, emp.saldoBanco || 0);
  if (saldo <= 0) return;
  const dono = vivosById.get(emp.donoId);
  if (!dono) { // sem dono vivo o saldo fica com o banco
    emp.saldoBanco = 0;
    estado.depositosBanco = Math.max(0, (estado.depositosBanco || 0) - saldo);
    estado.depositosEmpresas = Math.max(0, (estado.depositosEmpresas || 0) - saldo);
    return;
  }
  const pago = Math.max(0, Math.min(saldo, estado.reservaBanco));
  if (pago <= 0) return;
  estado.reservaBanco -= pago;
  estado.depositosBanco = Math.max(0, (estado.depositosBanco || 0) - pago);
  estado.depositosEmpresas = Math.max(0, (estado.depositosEmpresas || 0) - pago);
  emp.saldoBanco = saldo - pago;
  dono.dinheiro += pago;
}

function depositoDiarioEmpresas(estado: EstadoSimulacao, vivosById: Map<number, Cidadao>): void {
  for (const emp of estado.empresas) {
    if (!emp.ativa && (emp.saldoBanco || 0) > 0) encerrarContaEmpresa(estado, emp, vivosById);
  }
  const banco = estado.empresas.find((e) => e.ativa && e.setor === 'banco');
  if (banco) {
    for (const emp of estado.empresas) {
      if (!emp.ativa || emp.setor === 'banco') continue;
      if (emp.caixa < 0 && (emp.saldoBanco || 0) > 0) sacarSaldoEmpresa(estado, emp, -emp.caixa);
      depositarFaturamentoEmpresa(estado, emp);
      emp.somaSaldoCiclo = (emp.somaSaldoCiclo ?? 0) + Math.max(0, emp.saldoBanco || 0);
    }
  } else {
    for (const emp of estado.empresas) {
      if (emp.ativa && (emp.saldoBanco || 0) > 0) sacarSaldoEmpresa(estado, emp, emp.saldoBanco);
    }
  }
  if (estado.iliquidezDia === estado.dia && (estado.iliquidezQtd ?? 0) > 0) {
    adicionarLog(estado, 'crise',
      `Dia ${estado.dia}: ALERTA DE ILIQUIDEZ — o cofre do banco ($${Math.round(estado.reservaBanco)}) não cobriu o saque de ${estado.iliquidezQtd} empresa(s) para a folha, o pró-labore e os impostos (faltaram $${Math.round(estado.iliquidezFalta ?? 0)}). Os pagamentos foram reduzidos na mesma proporção e o resto fica atrasado.`);
  }
}

/** Saque da poupança: limitado ao dinheiro vivo no cofre (sem reservas = corrida bancária). */
function sacarPoupanca(estado: EstadoSimulacao, c: Cidadao, valor: number): number {
  const pedido = Math.min(valor, c.poupanca);
  if (pedido <= 0) return 0;
  // Se o cofre local não cobrir o saque, resgata do fundo de reserva no banco externo antes de declarar corrida
  if (estado.reservaBanco < pedido && (estado.reservaExternaBanco ?? 0) > 0) {
    const resgateExt = Math.min(pedido - estado.reservaBanco, estado.reservaExternaBanco ?? 0);
    estado.reservaExternaBanco = (estado.reservaExternaBanco ?? 0) - resgateExt;
    estado.reservaBanco += resgateExt;
    if (resgateExt > 0) razaoDe(estado).resgateReservaExterna += resgateExt;
  }
  const pago = Math.max(0, Math.min(pedido, estado.reservaBanco));
  if (pago < pedido && estado.dia - estado.ultimoDiaCorridaBancaria >= 15) {
    estado.ultimoDiaCorridaBancaria = estado.dia;
    adicionarLog(
      estado,
      'crise',
      `Dia ${estado.dia}: Corrida bancária — o banco emprestou demais e não tem dinheiro vivo para pagar os saques (cofre: $${estado.reservaBanco.toFixed(0)}).`
    );
  }
  if (pago <= 0) return 0;
  estado.reservaBanco -= pago;
  estado.depositosBanco = Math.max(0, estado.depositosBanco - pago);
  c.poupanca -= pago;
  c.dinheiro += pago;
  return pago;
}

function depositarPoupanca(estado: EstadoSimulacao, c: Cidadao, valor: number): void {
  if (!estado.empresas.some((e) => e.ativa && e.setor === 'banco')) return;
  const v = Math.min(valor, c.dinheiro);
  if (v <= 0) return;
  c.dinheiro -= v;
  c.poupanca += v;
  estado.reservaBanco += v;
  estado.depositosBanco += v;
}

/** Tudo o que o banco deve: poupanças, fundos de previdência privada, dinheiro do Tesouro e saldos das empresas. */
function somarDepositos(estado: EstadoSimulacao, vivos: Cidadao[]): number {
  estado.depositosEmpresas = estado.empresas.reduce((s, e) => s + Math.max(0, e.saldoBanco || 0), 0);
  return vivos.reduce((s, c) => s + (c.poupanca || 0) + (c.fundoPrevidencia || 0), 0)
    + (estado.depositoTesouro || 0) + estado.depositosEmpresas;
}

/**
 * Desconta a previdência do salário: a parte estatal vai para a conta do Tesouro no banco (fundo do governo
 * federal, que paga os aposentados e pode gastar no que quiser); a parte privada vai para o fundo individual
 * do trabalhador, guardado no banco. Quem já tem 65+ não contribui. Devolve o total descontado.
 */
function descontarPrevidencia(estado: EstadoSimulacao, c: Cidadao, salario: number): number {
  if (salario <= 0) return 0;
  const ir = descontarIR(estado, salario);
  if (c.idadeDias >= 65 * 365) return ir;
  const estatal = temPrevidenciaEstatal(estado) ? salario * (estado.contribuicaoEstatalPct / 100) : 0;
  const privada = temPrevidenciaPrivada(estado) ? salario * (estado.contribuicaoPrivadaPct / 100) : 0;
  if (estatal > 0) {
    // Vai para a conta do Tesouro no banco (mesmo fundo federal): rende juros, vira crédito e é
    // resgatada quando o orçamento precisa (aposentadorias ou qualquer outro gasto do governo).
    // Fica fora do caixa do dia a dia para as obras automáticas não gastarem a reserva dos aposentados.
    estado.depositoTesouro = (estado.depositoTesouro || 0) + estatal;
    estado.reservaBanco += estatal;
    estado.depositosBanco += estatal;
    estado.arrecadacaoCiclo += estatal;
    estado.arrecadacaoPrevidenciaCiclo += estatal;
    contarImposto(estado, 'previdencia', estatal);
  }
  if (privada > 0) {
    c.fundoPrevidencia = (c.fundoPrevidencia || 0) + privada;
    estado.reservaBanco += privada;
    estado.depositosBanco += privada;
  }
  return estatal + privada + ir;
}

export function temPrevidenciaEstatal(estado: EstadoSimulacao): boolean {
  return estado.modoPrevidencia === 'estatal' || estado.modoPrevidencia === 'ambas';
}

export function temPrevidenciaPrivada(estado: EstadoSimulacao): boolean {
  return estado.modoPrevidencia === 'privada' || estado.modoPrevidencia === 'ambas';
}

/** Renda mensal de um adulto (salário, pró-labore, renda autônoma e benefícios). */
function rendaMensalCidadao(c: Cidadao): number {
  const empregado = c.empresaId !== null || c.cargo === 'Servidor Público' || c.cargo === 'Político';
  const renda = empregado ? c.salarioMensal : c.rendaAutonomaUltimoMes;
  return Math.max(0, renda) + c.beneficioSocialMes + c.beneficioPrevidenciaMes;
}

/**
 * Classe social ABSOLUTA: renda mensal + 10% do patrimônio, medida em "meses de comida"
 * (preço da comida x 30). Se todos enriquecem, todos sobem de classe; inflação não muda a classe.
 */
function tierAbsoluto(indice: number): TierSocial {
  if (indice >= 15) return 'Magnatas';
  if (indice >= 5) return 'Elite';
  if (indice >= 2.5) return 'Classe Média Alta';
  if (indice >= 1) return 'Classe Trabalhadora';
  return 'Base da Pirâmide';
}

/**
 * Core cascading price formula:
 * Preco_Venda = (Custo_Unitario * (1 + Margem_Lucro)) * (1 + Aliquota_Imposto)
 * Never sells below cost + current stage tax (except under legal Price Freeze cap).
 */
export function calcularPrecoComImposto(
  custoUnitario: number,
  margemLucro: number,
  aliquotaImpostoPct: number
): { precoVenda: number; baseSemImposto: number; imposto: number } {
  const custoSeguro = Math.max(0.5, custoUnitario);
  const margemSegura = Math.max(0.02, margemLucro);
  const taxa = Math.max(0, aliquotaImpostoPct / 100);
  const baseSemImposto = custoSeguro * (1 + margemSegura);
  const imposto = baseSemImposto * taxa;
  const precoVenda = baseSemImposto + imposto;
  return {
    precoVenda: Number(precoVenda.toFixed(2)),
    baseSemImposto,
    imposto,
  };
}

/**
 * Rateio diário dos custos fixos da empresa por unidade vendida esperada.
 * Para 'padaria', folha e pró-labore já entram em custoMaoObraUnit; passe
 * incluirFolhaEProLabore = false para somar só juros e custoAdminMensal.
 */
function custoFixoPorUnidade(
  estado: EstadoSimulacao,
  emp: Empresa,
  vendasEsperadasDia: number,
  vivosById: Map<number, Cidadao>,
  incluirFolhaEProLabore = true
): number {
  const vendas = Math.max(1, vendasEsperadasDia);
  let custoFixoMensal =
    (emp.custoAdminMensal || 0) +
    (emp.dividaBanco || 0) * Math.max(0, estado.jurosEmprestimoMes || 0);
  if (incluirFolhaEProLabore) {
    const fisc = fiscalAvancado(estado);
    const encargoFolha = fisc ? fisc.folhaPct / 100 : 0;
    const folhaCheia = emp.funcionariosIds.reduce(
      (acc, fid) => acc + (vivosById.get(fid)?.salarioMensal ?? 0),
      0
    );
    custoFixoMensal += folhaCheia * (1 + encargoFolha) + (emp.proLabore || 0);
  }
  return custoFixoMensal / 30 / vendas;
}

export function gerarNomeAleatorio(nomesUsados?: Set<string>, sexo?: 'F' | 'M'): string {
  const lista = (): readonly string[] => NOMES_POR_SEXO[sexo ?? (aleatorio() < 0.5 ? 'F' : 'M')];
  for (let tentativa = 0; tentativa < 16; tentativa++) {
    const p1 = pick(lista());
    const s1 = pick(SOBRENOMES);
    const nome =
      aleatorio() < 0.16 ? `${p1} ${s1} ${pick(APELIDOS_OPCIONAIS)}` : `${p1} ${s1}`;
    if (!nomesUsados || !nomesUsados.has(nome)) {
      nomesUsados?.add(nome);
      return nome;
    }
  }
  const fallback = `${pick(lista())} ${pick(SOBRENOMES)} ${pick(SOBRENOMES)}`;
  nomesUsados?.add(fallback);
  return fallback;
}

/** True se o primeiro nome combina com o sexo (nomes fora das listas, como os de saves antigos, valem). */
export function nomeCombinaComSexo(nome: string, sexo: 'F' | 'M'): boolean {
  const primeiro = nome.split(' ')[0];
  return sexo === 'M' ? !CONJUNTO_FEM.has(primeiro) : !CONJUNTO_MASC.has(primeiro);
}

/**
 * Saves antigos sorteavam o nome sem olhar o sexo: troca só o primeiro nome de quem ficou com nome do
 * outro sexo (o sobrenome fica, a família continua a mesma).
 */
export function corrigirNomesPorSexo(cidadaos: Cidadao[]): number {
  let trocados = 0;
  for (const c of cidadaos) {
    if (nomeCombinaComSexo(c.nome, c.sexo)) continue;
    const partes = c.nome.split(' ');
    const lista = NOMES_POR_SEXO[c.sexo];
    partes[0] = lista[(c.id * 7919) % lista.length];
    c.nome = partes.join(' ');
    trocados++;
  }
  return trocados;
}

function gerarAparenciaUnica(profissao: Profissao): AparenciaCidadao {
  const paleta =
    profissao === 'fazendeiro'
      ? pick(ROUPAS_FAZENDEIRO)
      : profissao === 'garimpeiro'
        ? pick(ROUPAS_GARIMPEIRO)
        : profissao === 'pescador'
          ? pick(ROUPAS_PESCADOR)
          : profissao === 'comerciante'
            ? pick(ROUPAS_COMERCIANTE)
            : pick(ROUPAS_ARTESAO);

  let acessorio: Acessorio = 'nenhum';
  const r = aleatorio();
  if (profissao === 'fazendeiro') {
    if (r < 0.60) acessorio = 'chapeu_palha';
    else if (r < 0.80) acessorio = 'bandana';
    else if (r < 0.92) acessorio = 'mochila';
  } else if (profissao === 'garimpeiro') {
    if (r < 0.72) acessorio = 'capacete';
    else acessorio = 'mochila';
  } else if (profissao === 'pescador') {
    if (r < 0.55) acessorio = 'boina';
    else if (r < 0.80) acessorio = 'bandana';
    else if (r < 0.90) acessorio = 'mochila';
  } else if (profissao === 'comerciante') {
    if (r < 0.55) acessorio = 'avental';
    else if (r < 0.85) acessorio = 'boina';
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
    alturaOffset: aleatorio() < 0.45 ? 1 : 0,
  };
}

/** O que as posições precisam saber do mundo: a semente (espalha em padrões) e o terreno (onde dá para pôr coisas). */
export interface MundoRef {
  mapaSeed: number;
  mapa: MapaSerial;
}

/** Leva um ponto para a célula válida mais próxima do terreno do mundo (quem já está numa célula válida não se mexe). */
function noTerreno(mundo: MundoRef, p: { x: number; y: number }, tipo: TipoLugar = 'casa'): { x: number; y: number } {
  return ajustarAoTerreno(lerGrade(mundo.mapa), p.x, p.y, tipo);
}

function posFazenda(idx: number, total: number, mundo: MundoRef): { x: number; y: number } {
  const offset = (mundo.mapaSeed % 100) * 0.0628;
  const angle = offset + (idx / Math.max(1, total)) * Math.PI * 2 + (aleatorio() - 0.5) * 0.24;
  const radius = 0.34 + aleatorio() * 0.10;
  return noTerreno(mundo, {
    x: Math.max(0.08, Math.min(0.92, 0.5 + Math.cos(angle) * radius * 1.12)),
    y: Math.max(0.10, Math.min(0.90, 0.5 + Math.sin(angle) * radius * 0.90)),
  });
}

/** Pescadores moram na borda da ilha, perto da água (o mapa puxa a casa para a costa). */
function posPescador(idx: number, total: number, mundo: MundoRef): { x: number; y: number } {
  const offset = (mundo.mapaSeed % 91) * 0.069;
  const angle = offset + (idx / Math.max(1, total)) * Math.PI * 2 + (aleatorio() - 0.5) * 0.5;
  const radius = 0.40 + aleatorio() * 0.07;
  return noTerreno(mundo, {
    x: Math.max(0.06, Math.min(0.94, 0.5 + Math.cos(angle) * radius * 1.12)),
    y: Math.max(0.08, Math.min(0.92, 0.5 + Math.sin(angle) * radius * 0.92)),
  });
}

function posOficina(idx: number, total: number, mundo: MundoRef): { x: number; y: number } {
  const offset = (mundo.mapaSeed % 77) * 0.081;
  const angle = offset + (idx / Math.max(1, total)) * Math.PI * 2 + (aleatorio() - 0.5) * 0.26;
  const radius = 0.21 + aleatorio() * 0.08;
  return noTerreno(mundo, {
    x: Math.max(0.13, Math.min(0.87, 0.5 + Math.cos(angle) * radius * 1.08)),
    y: Math.max(0.13, Math.min(0.87, 0.5 + Math.sin(angle) * radius * 0.90)),
  });
}

/** Comércio espalhado pelo mapa (ângulo dourado + raio sorteado): cada loja nasce num lugar diferente. */
function posComercio(idx: number, total: number, mundo: MundoRef): { x: number; y: number } {
  const angle = (mundo.mapaSeed % 61) * 0.37 + idx * 2.399963 + (aleatorio() - 0.5) * 0.6;
  const radius = 0.13 + aleatorio() * 0.2;
  return noTerreno(mundo, {
    x: Math.max(0.16, Math.min(0.84, 0.5 + Math.cos(angle) * radius * 1.12)),
    y: Math.max(0.18, Math.min(0.82, 0.5 + Math.sin(angle) * radius * 0.92)),
  });
}

function posLojaPraca(idx: number, total: number, mundo: MundoRef): { x: number; y: number } {
  return posComercio(idx + 7, total, { ...mundo, mapaSeed: mundo.mapaSeed + 17 });
}

function posGarimpo(idx: number, total: number, mundo: MundoRef): { x: number; y: number } {
  const offset = (mundo.mapaSeed % 53) * 0.11;
  const angle = offset + (idx / Math.max(1, total)) * 1.6 - 0.8;
  const radius = 0.37 + aleatorio() * 0.07;
  return noTerreno(mundo, {
    x: Math.max(0.10, Math.min(0.90, 0.5 + Math.cos(angle) * radius * 1.10)),
    y: Math.max(0.11, Math.min(0.89, 0.5 + Math.sin(angle) * radius * 0.88)),
  });
}

function posHomePorProfissao(
  profissao: Profissao,
  idx: number,
  total: number,
  mundo: MundoRef
): { x: number; y: number } {
  if (profissao === 'fazendeiro') return posFazenda(idx, total, mundo);
  if (profissao === 'garimpeiro') return posGarimpo(idx, total, mundo);
  if (profissao === 'pescador') return posPescador(idx, total, mundo);
  if (profissao === 'comerciante') return posComercio(idx, total, mundo);
  return posOficina(idx, total, mundo);
}

function gerarExpectativaIndividual(): { anos: number; desvioPct: number } {
  const u = (aleatorio() + aleatorio()) / 2;
  const desvioPct = Math.round(-18 + u * 40);
  const anos = Number((R.populacao.expectativaMediaVida * (1 + desvioPct / 100)).toFixed(1));
  return { anos, desvioPct };
}

function herdarAtributo(a: number, b: number, origemBase = false): number {
  const media = (a + b) / 2;
  if (origemBase) {
    // Broad genetic variance in Base families + 18% "self-made" high-potential spark
    if (aleatorio() < 0.18) {
      return 78 + Math.floor(aleatorio() * 22);
    }
    const variacaoAmpla = (aleatorio() - 0.5) * 66;
    return Math.max(5, Math.min(100, Math.round(media + variacaoAmpla)));
  }
  const variacao = (aleatorio() - 0.5) * 34;
  return Math.max(5, Math.min(100, Math.round(media + variacao)));
}

interface GeneticaOpcional {
  esforco: number;
  habilidade: number;
  ambicao: number;
  altruismo: number;
  paiId: number | null;
  maeId: number | null;
  sexo?: 'F' | 'M';
  tierNascimento?: TierSocial;
}

function criarCidadao(
  id: number,
  profissao: Profissao,
  idxInGroup: number,
  totalInGroup: number,
  mundo: MundoRef,
  nomesUsados: Set<string>,
  idadeInicialAnos?: number,
  dinheiroInicial?: number,
  comidaInicial?: number,
  precoBase?: number,
  genetica?: GeneticaOpcional
): Cidadao {
  const home = posHomePorProfissao(profissao, idxInGroup, totalInGroup, mundo);
  const fCom = R.economia.fatorProdutividadeComida;
  const precoInicial =
    precoBase ??
    ((profissao === 'fazendeiro' ? 4.2 + aleatorio() * 1.3 : 4.5 + aleatorio() * 1.5) / fCom);

  const exp = gerarExpectativaIndividual();
  const anos = idadeInicialAnos ?? 18 + Math.floor(aleatorio() * 19);
  const dinheiro =
    dinheiroInicial ??
    (profissao === 'comerciante' ? 120 + aleatorio() * 50 : 85 + aleatorio() * 50);
  const sexo: 'F' | 'M' = genetica?.sexo ?? (id % 2 === 0 ? 'F' : 'M');

  return {
    id,
    nome: gerarNomeAleatorio(nomesUsados, sexo),
    sexo,
    profissao,
    aparencia: gerarAparenciaUnica(profissao),
    nivelCasa: 0,
    dinheiro,
    poupanca: 0,
    fundoPrevidencia: 0,
    aposentadoriaPrivadaMes: 0,
    comida: comidaInicial ?? 2.5,
    graos: profissao === 'fazendeiro' ? 5 : 0,
    peixe: profissao === 'pescador' ? 4 : 0,
    barco: profissao === 'pescador' && (idadeInicialAnos ?? 18) >= 16,
    minerio: profissao === 'garimpeiro' ? 3 : 0,
    estoqueLojaComida: profissao === 'comerciante' ? 6 : 0,
    custoLojaComida: Number((3.2 / fCom).toFixed(2)),
    estoqueLojaBens: profissao === 'comerciante' ? 2 : 0,
    custoLojaBens: 4.8,
    custoUnitario:
      profissao === 'fazendeiro'
        ? Number((1.35 / fCom).toFixed(2))
        : profissao === 'pescador'
          ? Number((1.45 / fCom).toFixed(2))
          : profissao === 'garimpeiro'
            ? 1.8
            : 3.2,
    margemLucro: 0.16,
    preco_aceitavel: Number(precoInicial.toFixed(2)),
    preco_servico: Number((6.0 + aleatorio() * 3.0).toFixed(2)),
    diasSemComer: 0,
    idadeDias: anos * 365 + (idadeInicialAnos === 0 ? 0 : Math.floor(aleatorio() * 365)),
    expectativaBaseAnos: exp.anos,
    expectativaVidaAnos: exp.anos,
    desvioExpectativaPct: exp.desvioPct,
    esforco: genetica ? genetica.esforco : 15 + Math.floor(aleatorio() * 85),
    habilidade: genetica ? genetica.habilidade : 15 + Math.floor(aleatorio() * 85),
    sorte: Math.floor(aleatorio() * 101),
    ambicao: genetica ? genetica.ambicao : Math.floor(aleatorio() * 101),
    altruismo: genetica ? genetica.altruismo : Math.floor(aleatorio() * 101),
    perfilFamiliar: aleatorio() < 0.5 ? 'Dinastia' : 'Focado',
    preferenciaTemporal: 12 + Math.floor(aleatorio() * 76),
    paiId: genetica ? genetica.paiId : null,
    maeId: genetica ? genetica.maeId : null,
    filhosIds: [],
    tier: 'Classe Trabalhadora',
    tierAnterior: 'Classe Trabalhadora',
    tierNascimento: genetica?.tierNascimento ?? 'Classe Trabalhadora',
    notificouSelfMade: false,
    empresaId: null,
    cargo: 'Autônomo',
    salarioMensal: 0,
    adiantamentoCiclo: 0,
    rendaAutonomaCiclo: 0,
    rendaAutonomaUltimoMes: 180,
    diasDesempregado: 0,
    beneficioSocialMes: 0,
    beneficioPrevidenciaMes: 0,
    recebeuBeneficioMes: false,
    patrimonioTotal: dinheiro,
    necMoradia: 55,
    necBens: 55,
    lazer: 50 + Math.floor(aleatorio() * 25),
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
    ultimaAcao:
      profissao === 'comerciante'
        ? 'Montou uma banca de varejo perto de casa'
        : profissao === 'pescador'
          ? 'Armou o barco de pesca na costa'
          : 'Montou acampamento inicial',
    comprouHoje: false,
    vendeuHoje: 0,
    foiAoMercadoHoje: false,
  };
}

/**
 * Perfil de cada tipo de empresa: tudo o que muda de um setor para outro na hora de abrir.
 * Toda empresa do jogo (fazenda, padaria, porto, usina, transportadora, posto, concessionária,
 * exportadora...) nasce da mesma função, criarEmpresaBase, a partir deste perfil.
 */
interface PerfilSetor {
  salario: number;
  estoqueInsumo: number;
  custoInsumo: number;
  estoqueProduto: number;
  custoUnitario: number;
  /** Capital para abrir (quem abre do zero paga isto, com ou sem banco). */
  custoAbertura: number;
  /** De qual profissão vêm o dono e os empregados preferidos. */
  profissao: Profissao;
  /** Onde a sede fica: na praça (comércio), perto da casa do dono, ou na costa (porto, exportadora). */
  lugar: 'praca' | 'dono' | 'costa' | 'montanha' | 'floresta';
}

function perfilSetor(setor: SetorEmpresa | 'porto'): PerfilSetor {
  const base = (p: Partial<PerfilSetor> & Pick<PerfilSetor, 'salario' | 'custoAbertura'>): PerfilSetor => ({
    estoqueInsumo: 0,
    custoInsumo: 2.1,
    estoqueProduto: 0,
    custoUnitario: 7.4,
    profissao: 'artesao',
    lugar: 'dono',
    ...p,
  });
  const fCom = R.economia.fatorProdutividadeComida;
  switch (setor) {
    case 'porto':
      return base({ salario: 195, custoAbertura: 145, estoqueInsumo: 28, custoInsumo: Number((1.55 / fCom).toFixed(2)), estoqueProduto: 20, custoUnitario: Number((2.65 / fCom).toFixed(2)), profissao: 'pescador', lugar: 'costa' });
    case 'fazenda_avancada':
      return base({ salario: 185, custoAbertura: 120, estoqueProduto: 26, custoUnitario: Number((1.35 / fCom).toFixed(2)), profissao: 'fazendeiro' });
    case 'mina':
      return base({ salario: 195, custoAbertura: 150, estoqueProduto: 14, custoUnitario: 1.85, profissao: 'garimpeiro', lugar: 'montanha' });
    case 'madeireira':
      return base({ salario: 190, custoAbertura: 125, estoqueProduto: 16, custoUnitario: 1.85, profissao: 'fazendeiro', lugar: 'floresta' });
    case 'padaria':
      return base({ salario: 195, custoAbertura: 145, estoqueInsumo: 28, custoInsumo: Number((1.55 / fCom).toFixed(2)), estoqueProduto: 20, custoUnitario: Number((2.65 / fCom).toFixed(2)) });
    case 'mercado':
      return base({ salario: 200, custoAbertura: 140, estoqueProduto: 20, custoUnitario: Number((3.25 / fCom).toFixed(2)), profissao: 'comerciante', lugar: 'praca' });
    case 'fabrica':
      return base({ salario: 205, custoAbertura: 160, estoqueInsumo: 14, custoInsumo: 2.0, estoqueProduto: 10, custoUnitario: 4.0 });
    case 'marcenaria':
      return base({ salario: 205, custoAbertura: 155, estoqueInsumo: 14, custoInsumo: 2.0, estoqueProduto: 10, custoUnitario: 4.0 });
    case 'luxo':
      return base({ salario: 205, custoAbertura: 185, estoqueInsumo: 10, custoInsumo: 2.0, estoqueProduto: 6, custoUnitario: 4.0 });
    case 'construtora':
      return base({ salario: 205, custoAbertura: 150, custoUnitario: 6 });
    case 'servicos':
      return base({ salario: 195, custoAbertura: 110, custoUnitario: 3 });
    case 'restaurante':
      return base({ salario: 195, custoAbertura: 130, custoUnitario: 3.5 });
    case 'transportadora':
      return base({ salario: 205, custoAbertura: 260 });
    case 'posto':
      return base({ salario: 205, custoAbertura: 180, profissao: 'comerciante' });
    case 'usina':
      return base({ salario: 255, custoAbertura: 200 });
    case 'concessionaria':
      return base({ salario: 210, custoAbertura: R.empresas.concessionaria.custoAbertura, profissao: 'comerciante', lugar: 'praca' });
    case 'exportadora':
      return base({ salario: 205, custoAbertura: R.empresas.exportadora.custoAbertura, profissao: 'comerciante', lugar: 'costa' });
    case 'banco':
      return base({ salario: 215, custoAbertura: 220, profissao: 'comerciante', lugar: 'praca' });
    case 'seguradora':
      return base({ salario: 145, custoAbertura: 420, profissao: 'comerciante', lugar: 'praca' });
    case 'bar':
      return base({ salario: 185, custoAbertura: Math.round(4.35 * R.lazer.custoObra.bar), profissao: 'comerciante', lugar: 'dono' });
    case 'teatro':
      return base({ salario: 205, custoAbertura: Math.round(4.35 * R.lazer.custoObra.teatro), profissao: 'comerciante', lugar: 'praca' });
    case 'jornal':
      return base({ salario: 195, custoAbertura: Math.round(4.35 * R.lazer.custoObra.jornal), profissao: 'comerciante', lugar: 'praca' });
    case 'radio':
      return base({ salario: 205, custoAbertura: Math.round(4.35 * R.lazer.custoObra.radio), profissao: 'comerciante', lugar: 'praca' });
    case 'clinica':
      return base({ salario: 175, custoAbertura: 155, custoUnitario: 10, profissao: 'artesao', lugar: 'praca' });
    case 'vigilancia':
      return base({ salario: 165, custoAbertura: 120, custoUnitario: 3.5, profissao: 'comerciante', lugar: 'praca' });
  }
}

/** Empresas que vendem serviço (agenda de atendimentos) e não estoque. */
export function ehSetorAgenda(setor: SetorEmpresa): boolean {
  return (
    ehSetorServico(setor) ||
    setor === 'transportadora' ||
    setor === 'usina' ||
    setor === 'posto' ||
    setor === 'concessionaria' ||
    setor === 'exportadora' ||
    setor === 'banco' ||
    setor === 'seguradora' ||
    setor === 'clinica' ||
    setor === 'vigilancia' ||
    setor === 'bar' ||
    setor === 'teatro' ||
    setor === 'jornal' ||
    setor === 'radio'
  );
}

/**
 * Quanto o dono rende no trabalho da empresa. O dono administra: com pelo menos um empregado ele não
 * produz; sozinho ele faz as duas funções e rende pouco. Prestadoras de serviço (construtora, serviços,
 * restaurante, clínica e vigilância) continuam como antes: o dono atende junto com a equipe.
 */
export function pesoTrabalhoDono(emp: Empresa, trabalhadores: number): number {
  if (ehSetorServico(emp.setor) || emp.setor === 'clinica' || emp.setor === 'vigilancia') return 1;
  return trabalhadores > 0 ? 0 : R.empresas.dono.produtividadeSozinho;
}

/** Equipe que produz (sem os motoristas da frota própria) e o peso do dono nela. */
export function equipeProdutiva(
  emp: Empresa,
  vivosById: Map<number, Cidadao>
): { equipe: Cidadao[]; dono: Cidadao | undefined; pesoDono: number; forca: number } {
  const equipe = emp.funcionariosIds
    .filter((id) => !ehMotoristaProprio(emp, id))
    .map((id) => vivosById.get(id))
    .filter((m): m is Cidadao => Boolean(m));
  const dono = vivosById.get(emp.donoId);
  const pesoDono = dono ? pesoTrabalhoDono(emp, equipe.length) : 0;
  return { equipe, dono, pesoDono, forca: equipe.length + pesoDono };
}

/**
 * Função base de toda empresa do jogo. Cria a empresa com o perfil do setor, faz do dono o
 * administrador (Dono / CEO) e põe a sede no mapa. Os casos especiais (usina, linha pública...)
 * ajustam o resultado depois.
 */
function criarEmpresaBase(
  empresaId: number,
  dono: Cidadao,
  setor: SetorEmpresa,
  capitalProprio: number,
  emprestimo: number,
  mundo: MundoRef & { empresas?: Empresa[] },
  idxLoja = 0,
  precoFatorInicial = 1.0,
  salarioBaseOverride?: number,
  porto = false
): Empresa {
  const perfil = perfilSetor(porto ? 'porto' : setor);
  const salarioBase = salarioBaseOverride ?? perfil.salario;
  const proLabore = Math.ceil(salarioBase * 1.1);
  const caixaInicial = capitalProprio + emprestimo;

  let pos: { x: number; y: number };
  if (setor === 'banco') {
    pos = locaisCivicos(lerGrade(mundo.mapa)).banco;
  } else if (setor === 'seguradora') {
    pos = locaisCivicos(lerGrade(mundo.mapa)).seguradora;
  } else if (setor === 'bar' || setor === 'teatro') {
    pos = noTerreno(mundo, {
      x: Math.max(0.16, Math.min(0.84, dono.homeX + (aleatorio() - 0.5) * 0.14)),
      y: Math.max(0.16, Math.min(0.84, dono.homeY + (aleatorio() - 0.5) * 0.14)),
    });
  } else if (perfil.lugar === 'montanha' || perfil.lugar === 'floresta') {
    pos = noTerreno(
      mundo,
      {
        x: Math.max(0.14, Math.min(0.86, dono.homeX + (aleatorio() - 0.5) * 0.18)),
        y: Math.max(0.14, Math.min(0.86, dono.homeY + (aleatorio() - 0.5) * 0.18)),
      },
      perfil.lugar
    );
  } else if (perfil.lugar === 'praca') {
    pos = posLojaPraca(idxLoja, Math.max(3, idxLoja + 1), mundo);
  } else if (perfil.lugar === 'costa' && !porto) {
    // exportadora: junto do porto (se houver) ou na costa mais perto do dono
    const portoRef = mundo.empresas?.find((e) => e.ativa && e.porto);
    const ref = portoRef ?? { x: dono.homeX, y: dono.homeY };
    pos = noTerreno(mundo, { x: ref.x + (aleatorio() - 0.5) * 0.05, y: ref.y + (aleatorio() - 0.5) * 0.05 }, 'costa');
  } else {
    pos = noTerreno(mundo, {
      x: Math.max(0.14, Math.min(0.86, dono.homeX + (aleatorio() - 0.5) * 0.05)),
      y: Math.max(0.14, Math.min(0.86, dono.homeY + (aleatorio() - 0.5) * 0.05)),
    });
  }

  const ehLazer = setor === 'bar' || setor === 'teatro' || setor === 'jornal' || setor === 'radio';
  const precoRefInit = precoRefNaoComida(precoComidaRef());
  const emp: Empresa = {
    id: empresaId,
    nome: porto
      ? `${pick(PREFIXOS_PORTO)} ${dono.nome.split(' ')[0]}`
      : setor === 'banco'
        ? 'Banco da Ilha'
        : setor === 'seguradora'
          ? 'Seguradora da Ilha'
          : `${pick(PREFIXOS_EMPRESA[setor])} ${dono.nome.split(' ')[0]}`,
    setor,
    donoId: dono.id,
    caixa: caixaInicial,
    saldoBanco: 0,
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
    x: pos.x,
    y: pos.y,
    ativa: true,
    estoqueInsumo: perfil.estoqueInsumo,
    custoInsumoMedio: perfil.custoInsumo,
    estoqueProduto: perfil.estoqueProduto,
    custoUnitario: perfil.custoUnitario,
    estoqueBens: setor === 'mercado' ? 8 : 0,
    custoUnitarioBens: 4.8,
    margemLucro: setor === 'concessionaria' ? R.empresas.concessionaria.margem : 0.16,
    vendasDia: 0,
    encalheDias: 0,
    ...(porto ? { porto: true } : {}),
    ...(setor === 'transportadora' ? { caminhoes: 1 } : {}),
    ...(setor === 'usina' ? { geradores: 1 } : {}),
    ...(ehLazer
      ? {
          qualidadeLazer:
            setor === 'teatro'
              ? R.lazer.qualidadeTeatro
              : setor === 'jornal'
                ? R.lazer.qualidadeJornal
                : setor === 'radio'
                  ? R.lazer.qualidadeRadio
                  : R.lazer.qualidadeBarMin + aleatorio() * R.lazer.qualidadeBarVariacao,
          capacidadeDia: R.lazer.capacidade[setor],
          visitasHoje: 0,
          visitasMes: 0,
          visitasTotal: 0,
          precoIngresso: Math.round(precoRefInit * R.lazer.precoRelativo[setor] * 100) / 100,
          ...(setor === 'radio' ? { anunciosMes: 0 } : {}),
        }
      : {}),
  };

  dono.empresaId = emp.id;
  dono.cargo = 'Dono / CEO';
  dono.salarioMensal = proLabore;
  if ((setor === 'mercado' || setor === 'banco' || setor === 'seguradora') && dono.profissao !== 'comerciante') {
    dono.profissao = 'comerciante';
    dono.aparencia = gerarAparenciaUnica('comerciante');
  }
  if (porto && dono.profissao !== 'pescador') {
    dono.profissao = 'pescador';
    dono.aparencia = gerarAparenciaUnica('pescador');
  }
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

  for (const c of vivos) {
    let valEmp = 0;
    if (c.empresaId !== null && c.cargo === 'Dono / CEO') {
      const emp = empresasById.get(c.empresaId);
      if (emp) valEmp = Math.max(0, emp.valorMercado - emp.dividaBanco);
    }
    c.patrimonioTotal = Math.max(0, c.dinheiro + (c.poupanca || 0) + (c.fundoPrevidencia || 0) + valEmp);
  }

  // Classe social absoluta (adultos por renda + patrimônio; crianças herdam a classe da família)
  const custoVidaMes = Math.max(1, estado.precoMedioComida || 4) * 30;
  const tierCalculado = new Map<number, TierSocial>();
  for (const c of vivos) {
    if (c.idadeDias < 16 * 365) continue;
    const indice = (rendaMensalCidadao(c) + c.patrimonioTotal * 0.1) / custoVidaMes;
    tierCalculado.set(c.id, tierAbsoluto(indice));
  }
  for (const c of vivos) {
    if (c.idadeDias >= 16 * 365) continue;
    const pais = [c.paiId, c.maeId]
      .map((id) => (id !== null ? tierCalculado.get(id) : undefined))
      .filter((t): t is TierSocial => Boolean(t));
    const melhor = pais.sort((a, b) => ORDEM_TIERS[b] - ORDEM_TIERS[a])[0];
    tierCalculado.set(c.id, melhor ?? (c.patrimonioTotal > custoVidaMes ? 'Classe Trabalhadora' : 'Base da Pirâmide'));
  }

  // As faixas de concentração (top 1%, top 10%...) continuam sendo por posição: são estatísticas de desigualdade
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

    const novoTier: TierSocial = tierCalculado.get(c.id) ?? 'Classe Trabalhadora';
    if (i >= n - top1Count) {
      sumTop1 += c.patrimonioTotal;
    } else if (i >= n - top10Total) {
      sumTop10 += c.patrimonioTotal;
    } else if (i >= n - top10Total - mediaAltaCount) {
      sumMediaAlta += c.patrimonioTotal;
    } else if (i < baseCount) {
      sumBase += c.patrimonioTotal;
    } else {
      sumTrabalhadora += c.patrimonioTotal;
    }

    totalRiqueza += c.patrimonioTotal;

    if (atualizarAnterior) {
      const diff = ORDEM_TIERS[novoTier] - ORDEM_TIERS[c.tierAnterior];
      if (diff > 0) subiram += 1;
      else if (diff < 0) cairam += 1;
    }

    c.tier = novoTier;

    if (
      estado.dia > 0 &&
      c.tierNascimento === 'Base da Pirâmide' &&
      (novoTier === 'Elite' || novoTier === 'Magnatas') &&
      !c.notificouSelfMade
    ) {
      c.notificouSelfMade = true;
      adicionarLog(
        estado,
        'mobilidade',
        `Dia ${estado.dia}: Circulação das Elites ("Self-Made") — ${c.nome}, nascido(a) na Base da Pirâmide, ascendeu para ${novoTier}!`
      );
    }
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


export interface OpcoesMundoInicial {
  populacao?: number;
  mapaSeed?: number;
  modo?: ModoJogo;
  /** Mapa pronto (ex.: o do mundo anterior ou um desenhado à mão). Sem ele, o terreno nasce da semente. */
  mapa?: MapaSerial;
  /** Tamanho do mundo em células, quando o mapa é gerado (padrão 150 x 100). */
  mundoCols?: number;
  mundoRows?: number;
  /** Semente do sorteio da simulação. Sem ela, sorteia uma nova (cada mundo é diferente). */
  semente?: number;
  /** Regras diferentes do padrão para este mundo (ex.: um cenário importado). */
  regrasAjustes?: AjustesRegras;
}


export function sortearMapaSeed(): number {
  return Math.floor(Math.random() * 900000) + 100000;
}

export function criarEstadoInicial(opcoes: OpcoesMundoInicial = {}): EstadoSimulacao {
  const mapaSeed = opcoes.mapaSeed ?? sortearMapaSeed();
  semearAleatorio(opcoes.semente ?? sortearSemente());
  ativarRegras(opcoes.regrasAjustes);
  const mapa = opcoes.mapa ?? gerarMapa(mapaSeed, opcoes.mundoCols, opcoes.mundoRows);
  const mundo: MundoRef = { mapaSeed, mapa };
  const populacao = Math.max(
    R.populacao.inicialMin,
    Math.min(R.populacao.inicialMax, Math.round(opcoes.populacao ?? R.populacao.inicialPadrao))
  );
  // Com 60 habitantes isso reproduz a divisão original (20 faz · 25 art · 12 com · 3 gar)
  const sobrev = opcoes.modo === 'sobrevivencia';
  const totalGarimpeiros = Math.max(4, Math.round(populacao * (sobrev ? 0.07 : 0.067)));
  const totalComerciantes = sobrev ? Math.max(3, Math.round(populacao * 0.06)) : Math.max(6, Math.round(populacao * 0.2));
  const totalPescadores = Math.max(4, Math.round(populacao * (sobrev ? 0.14 : 0.08)));
  const totalFazendeiros = sobrev
    ? Math.round(populacao * 0.4)
    : Math.round(populacao / 3) - totalPescadores;
  const totalArtesaos = populacao - totalFazendeiros - totalComerciantes - totalGarimpeiros - totalPescadores;
  const cidadaos: Cidadao[] = [];
  const nomesUsados = new Set<string>();
  let nextId = 1;

  for (let i = 0; i < totalFazendeiros; i++) {
    cidadaos.push(
      criarCidadao(nextId++, 'fazendeiro', i, totalFazendeiros, mundo, nomesUsados)
    );
  }
  for (let i = 0; i < totalPescadores; i++) {
    cidadaos.push(
      criarCidadao(nextId++, 'pescador', i, totalPescadores, mundo, nomesUsados)
    );
  }
  for (let i = 0; i < totalArtesaos; i++) {
    cidadaos.push(
      criarCidadao(nextId++, 'artesao', i, totalArtesaos, mundo, nomesUsados)
    );
  }
  for (let i = 0; i < totalComerciantes; i++) {
    cidadaos.push(
      criarCidadao(nextId++, 'comerciante', i, totalComerciantes, mundo, nomesUsados)
    );
  }
  for (let i = 0; i < totalGarimpeiros; i++) {
    cidadaos.push(
      criarCidadao(nextId++, 'garimpeiro', i, totalGarimpeiros, mundo, nomesUsados)
    );
  }

  const empresas: Empresa[] = [];
  let nextEmpresaId = 1;

  if (!sobrev) {
    for (const c of cidadaos) {
      c.dinheiro += 80;
      c.patrimonioTotal = c.dinheiro;
    }
  }

  // 'porto' é uma padaria que recebe peixe: dos pescadores autônomos e da frota do próprio porto
  const setoresIniciais: (SetorEmpresa | 'porto')[] = [
    'fazenda_avancada',
    'padaria',
    'porto',
    'mina',
    'madeireira',
    'fabrica',
    'marcenaria',
    'luxo',
    'mercado',
    'mercado',
  ];

  // Mundos maiores começam com mais empresas, senão a cadeia de comida não alimenta ninguém
  const fatorEmpresas = Math.max(1, Math.round(populacao / 60));
  const setoresDoMundo: (SetorEmpresa | 'porto')[] = [];
  if (!sobrev) for (let r = 0; r < fatorEmpresas; r++) setoresDoMundo.push(...setoresIniciais);

  const vagasIniciaisDe = (setor: SetorEmpresa, ehP?: boolean) =>
    ehP ||
    setor === 'fazenda_avancada' ||
    setor === 'madeireira' ||
    setor === 'mina' ||
    setor === 'fabrica' ||
    setor === 'marcenaria' ||
    setor === 'luxo'
      ? 0
      : 1;

  let lojaIdx = 0;
  for (const setorMundo of setoresDoMundo) {
    const ehPorto = setorMundo === 'porto';
    const setor: SetorEmpresa = ehPorto ? 'padaria' : setorMundo;
    const perfil = perfilSetor(ehPorto ? 'porto' : setor);
    const profPreferida: Profissao = perfil.profissao;
    const candidatos = cidadaos
      .filter((c) => c.empresaId === null && c.profissao === profPreferida)
      .sort((a, b) => b.ambicao + b.sorte - (a.ambicao + a.sorte));
    const dono = candidatos[0];
    if (!dono) continue;
    const vagasPrevistas = vagasIniciaisDe(setor, ehPorto);
    const proEst = Math.ceil(perfil.salario * 1.1);
    const folhaMensalEst = vagasPrevistas * perfil.salario + proEst;
    const giroInicial = Math.round(folhaMensalEst * 2.5 + perfil.estoqueInsumo * perfil.custoInsumo);
    dono.dinheiro += giroInicial;
    const capProprio = giroInicial;
    dono.dinheiro -= capProprio;
    const emp = criarEmpresaBase(
      nextEmpresaId++,
      dono,
      setor,
      capProprio,
      0,
      { ...mundo, empresas },
      setor === 'mercado' ? lojaIdx++ : 0,
      1.0,
      undefined,
      ehPorto
    );
    empresas.push(emp);
  }

  for (const emp of empresas) {
    const vagas = vagasIniciaisDe(emp.setor, emp.porto);
    const setorProf: Profissao = perfilSetor(emp.porto ? 'porto' : emp.setor).profissao;
    const candidatosSetor = cidadaos
      .filter((c) => c.empresaId === null && c.profissao === setorProf)
      .sort((a, b) => b.sorte + aleatorio() * 35 - (a.sorte + aleatorio() * 35));
    for (let v = 0; v < vagas && candidatosSetor.length > 0; v++) {
      const worker = candidatosSetor.shift()!;
      worker.empresaId = emp.id;
      worker.cargo = 'Operário';
      worker.salarioMensal = emp.salarioBase;
      worker.dinheiro += Math.round(emp.salarioBase * 0.35);
      emp.funcionariosIds.push(worker.id);
      worker.ultimaAcao = `Contratado por ${emp.nome} ($${emp.salarioBase}/mês)`;
    }
  }

  // Banco comercial da ilha (no modo estabelecido já nasce em operação no centro cívico)
  if (!sobrev) {
    const donoBanco =
      cidadaos
        .filter((c) => c.empresaId === null && c.profissao === 'comerciante')
        .sort((a, b) => b.ambicao + b.dinheiro - (a.ambicao + a.dinheiro))[0] ??
      cidadaos.find((c) => c.empresaId === null);
    if (donoBanco) {
      const perfilBanco = perfilSetor('banco');
      const vagasBanco = 1;
      const capBanco = Math.round((vagasBanco * perfilBanco.salario + Math.ceil(perfilBanco.salario * 1.1)) * 2.5);
      donoBanco.dinheiro += capBanco;
      donoBanco.dinheiro -= capBanco;
      const empBanco = criarEmpresaBase(
        nextEmpresaId++,
        donoBanco,
        'banco',
        capBanco,
        0,
        { ...mundo, empresas },
        0,
        1.0
      );
      empresas.push(empBanco);
      const candidatosBanco = cidadaos
        .filter((c) => c.empresaId === null && (c.profissao === 'comerciante' || c.profissao === 'artesao'))
        .sort((a, b) => (b.profissao === 'comerciante' ? 1 : 0) - (a.profissao === 'comerciante' ? 1 : 0) || b.habilidade - a.habilidade);
      for (let v = 0; v < vagasBanco && candidatosBanco.length > 0; v++) {
        const w = candidatosBanco.shift()!;
        w.empresaId = empBanco.id;
        w.cargo = 'Operário';
        w.salarioMensal = empBanco.salarioBase;
        w.dinheiro += Math.round(empBanco.salarioBase * 0.35);
        empBanco.funcionariosIds.push(w.id);
        w.ultimaAcao = `Contratado por ${empBanco.nome} ($${empBanco.salarioBase}/mês)`;
      }
    }

    // Seguradora privada da ilha (nasce em operação no modo estabelecido com reserva técnica inicial)
    const donoSeg =
      cidadaos
        .filter((c) => c.empresaId === null && c.profissao === 'comerciante')
        .sort((a, b) => b.ambicao + b.dinheiro - (a.ambicao + a.dinheiro))[0] ??
      cidadaos.find((c) => c.empresaId === null);
    if (donoSeg) {
      const escalaSeg = Math.max(0.67, populacao / 60);
      const reservaSegInit = Math.round(2400 * escalaSeg);
      const empSeg = criarEmpresaBase(
        nextEmpresaId++,
        donoSeg,
        'seguradora',
        reservaSegInit,
        0,
        { ...mundo, empresas },
        0,
        1.0
      );
      empresas.push(empSeg);
      // Em ilhas pequenas (<120 hab) o dono opera a seguradora sozinho para não consumir os prêmios em folha
      if (populacao >= 120) {
        const candidatoSeg = cidadaos
          .filter((c) => c.empresaId === null && (c.profissao === 'comerciante' || c.profissao === 'artesao'))
          .sort((a, b) => (b.profissao === 'comerciante' ? 1 : 0) - (a.profissao === 'comerciante' ? 1 : 0) || b.habilidade - a.habilidade)[0];
        if (candidatoSeg) {
          candidatoSeg.empresaId = empSeg.id;
          candidatoSeg.cargo = 'Operário';
          candidatoSeg.salarioMensal = empSeg.salarioBase;
          candidatoSeg.dinheiro += Math.round(empSeg.salarioBase * 0.35);
          empSeg.funcionariosIds.push(candidatoSeg.id);
          candidatoSeg.ultimaAcao = `Contratado por ${empSeg.nome} ($${empSeg.salarioBase}/mês)`;
        }
      }
    }

    // Clínica e Farmácia privada inicial: nasce apenas com o dono; contrata conforme a demanda
    const donoClinica =
      cidadaos
        .filter((c) => c.empresaId === null && (c.profissao === 'artesao' || c.profissao === 'comerciante'))
        .sort((a, b) => b.habilidade + b.ambicao - (a.habilidade + a.ambicao))[0] ??
      cidadaos.find((c) => c.empresaId === null);
    if (donoClinica) {
      const perfilCli = perfilSetor('clinica');
      const capCli = Math.round(perfilCli.salario * 2.5);
      const empCli = criarEmpresaBase(nextEmpresaId++, donoClinica, 'clinica', capCli, 0, { ...mundo, empresas }, 0, 1.0);
      empresas.push(empCli);
    }

    // Vigilância Privada inicial: nasce apenas com o dono (150 pts); contrata vigilantes conforme a demanda
    const donoVig =
      cidadaos
        .filter((c) => c.empresaId === null && (c.profissao === 'comerciante' || c.profissao === 'artesao'))
        .sort((a, b) => b.ambicao + b.dinheiro - (a.ambicao + a.dinheiro))[0] ??
      cidadaos.find((c) => c.empresaId === null);
    if (donoVig) {
      const perfilVig = perfilSetor('vigilancia');
      const capVig = Math.round(perfilVig.salario * 2.5);
      const empVig = criarEmpresaBase(nextEmpresaId++, donoVig, 'vigilancia', capVig, 0, { ...mundo, empresas }, 0, 1.0);
      empresas.push(empVig);
    }
  }

  // Initial unemployed job-seekers (~6.7% starting unemployment)
  if (sobrev) {
    // Todos no mesmo patamar: mesma quantia, mesma comida, nenhum bem
    for (const c of cidadaos) {
      c.dinheiro = R.populacao.dinheiroInicialSobrevivencia;
      c.patrimonioTotal = R.populacao.dinheiroInicialSobrevivencia;
      c.comida = 3;
      c.graos = c.profissao === 'fazendeiro' ? 4 : 0;
      c.peixe = c.profissao === 'pescador' ? 3 : 0;
      c.minerio = 0;
      c.estoqueLojaComida = 0;
      c.estoqueLojaBens = 0;
      c.tier = 'Classe Trabalhadora';
      c.tierAnterior = 'Classe Trabalhadora';
      c.tierNascimento = 'Classe Trabalhadora';
      c.nivelCasa = 0;
      c.ultimaAcao = 'Desembarcou na ilha sem nada além das próprias mãos';
    }
  }
  const livresIniciais = sobrev ? [] : cidadaos.filter((c) => c.empresaId === null && c.profissao === 'artesao');
  const desempregadosIniciais = Math.max(2, Math.round(populacao * 0.067));
  for (let i = 0; i < Math.min(desempregadosIniciais, livresIniciais.length); i++) {
    livresIniciais[i].cargo = 'Desempregado';
    livresIniciais[i].dinheiro += 60;
    livresIniciais[i].ultimaAcao = 'Procurando vaga assalariada';
  }

  const assalariadosInit = cidadaos.filter(
    (c) =>
      c.empresaId !== null &&
      c.cargo !== 'Dono / CEO' &&
      c.cargo !== 'Autônomo' &&
      c.cargo !== 'Desempregado'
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

  const dinheiroInicialTotal = cidadaos.reduce((acc, c) => acc + c.dinheiro, 0);
  const dinheiroPerCapitaBase = Math.max(80, dinheiroInicialTotal / Math.max(1, cidadaos.length));

  const estado: EstadoSimulacao = {
    mapaSeed,
    mapa,
    dia: 0,
    cidadaos,
    empresas,
    nextId,
    nextEmpresaId,
    // Deslocamento sempre conta (a distância custa tempo e dinheiro); casais, saúde e crime vêm ligados por padrão
    custoDeslocamento: true,
    casamentos: true,
    saudeIndividual: true,
    crimeSeguranca: true,
    policiaPct: 0,
    rigorPenal: 'media',
    mortesPorFome: 0,
    mortesPorVelhice: 0,
    nascimentos: 0,
    diasNascimentos: [],
    taxaNatalidadeAnualPct: 0,
    taxaFecundidadeTotal: 2.8,
    dinheiroPerCapitaBase,
    ultimoDiaImigracao: -999,
    salarioMedioMensal: salMedioInit,
    salarioMedioPrivado: salMedioInit || 195,
    taxaDesempregoPct: taxaDesempInit,
    totalOuroGarimpado: 0,
    casasConstruidas: 0,
    casasEspalhadas: true,
    modoJogo: sobrev ? 'sobrevivencia' : 'estabelecido',
    selvagemMax: sobrev ? Math.round(populacao * 12) : undefined,
    selvagem: sobrev ? Math.round(populacao * 12) : undefined,
    falencias: 0,
    totalSubiramTier: 0,
    totalCairamTier: 0,
    ultimoCicloSubiram: 0,
    ultimoCicloCairam: 0,
    aliquotaImposto: 0,
    caixaGoverno: 0,
    arrecadacaoCiclo: 0,
    arrecadacaoUltimoMes: 0,
    totalGastoObrasPublicas: 0,
    // Capital próprio do banco no cofre (dinheiro vivo local) + fundo de reserva investido em banco externo (fora do jogo)
    reservaBanco: sobrev ? 0 : Math.round(R.banco.reservaInicialBase * Math.max(0.67, populacao / 60)),
    reservaExternaBanco: sobrev ? 0 : Math.round(R.banco.reservaExternaInicialBase * Math.max(0.67, populacao / 60)),
    depositosBanco: 0,
    depositosEmpresas: 0,
    alavancagemBancos: R.banco.alavancagemPadrao,
    jurosEmprestimoMes: R.banco.jurosEmprestimoInicialMes,
    jurosPoupancaMes: 0,
    jurosRecebidosBancoCiclo: 0,
    jurosRecebidosBancoMes: 0,
    calotesBancoCiclo: 0,
    calotesBancoMes: 0,
    lucroOperacionalBancoMes: 0,
    jurosDepositantesBancoMes: 0,
    rendimentoExternoBancoMes: 0,
    selicAnualPct: R.banco.selicInicialPct,
    modoCopom: 'livre',
    metaInflacaoPct: R.banco.metaInflacaoPadraoPct,
    inflacao12mPct: 0,
    precosMensais: [],
    somaPrecoMes: 0,
    diasPrecoMes: 0,
    ultimoDiaCopom: 0,
    ritmoMonetario: 'jogo',
    precoMediaCurta: 0,
    precoMediaLonga: 0,
    inflacaoCurtaPct: 0,
    ultimoDiaCorridaBancaria: -999,
    depositoTesouro: 0,
    modoPrevidencia: 'estatal',
    contribuicaoEstatalPct: 0,
    contribuicaoPrivadaPct: 0,
    arrecadacaoPrevidenciaCiclo: 0,
    arrecadacaoPrevidenciaMes: 0,
    precoMercadoNegro: 0,
    vendasMercadoNegroDia: 0,
    ultimoDiaLogMercadoNegro: -999,
    totalMultasMercadoNegro: 0,
    precoComidaMesAnterior: Number((4.35 / R.economia.fatorProdutividadeComida).toFixed(2)),
    populacaoReferencia: populacao,
    intensidadeOrcamento: 0,
    dividaPublica: 0,
    creditoBancarioTotal: empresas.reduce((s, e) => s + e.dividaBanco, 0),
    congelamentoAtivo: false,
    precoTeto: R.governo.precoTetoCongelamento,
    viabilidadeProducao: 1,
    custoReposicaoVarejo: Number((4.35 / R.economia.fatorProdutividadeComida).toFixed(2)),
    tamanhoClassePoliticaPct: 0,
    salarioPoliticoRelativoPct: 0,
    metaFuncionalismoPct: 0,
    premioSalarialPublicoPct: 0,
    modoProgramaSocial: 'desligado',
    valorBeneficioSocialPct: 0,
    previdenciaPct: 0,
    investimentoSaudePct: 0,
    investimentoEducacaoPct: 0,
    investimentoInfraPct: 0,
    ultimoOrcamento: {
      diaReferencia: 0,
      arrecadacao: 0,
      gastoPoliticos: 0,
      gastoServidores: 0,
      gastoProgramasSociais: 0,
      gastoPrevidencia: 0,
      gastoSaude: 0,
      gastoEducacao: 0,
      gastoInfraestrutura: 0,
      jurosDivida: 0,
      totalGastos: 0,
      saldo: 0,
      dividaEmitidaMes: 0,
      moedaImpressaJurosMes: 0,
      numPoliticos: 0,
      numServidores: 0,
      beneficiariosSociais: 0,
      beneficiariosPrevidencia: 0,
      salarioPoliticoMes: 0,
      salarioServidorMes: 0,
      valorBeneficioMes: 0,
    },
    ultimoDiaEleicao: -999,
    precoMedioComida: Number((4.35 / R.economia.fatorProdutividadeComida).toFixed(2)),
    precoMedioGraos: Number((1.65 / R.economia.fatorProdutividadeComida).toFixed(2)),
    precoMedioAtacado: Number((3.15 / R.economia.fatorProdutividadeComida).toFixed(2)),
    estoqueTotalLojas: 98,
    volumeComidaNegociada: 0,
    escassezUltimaRodada: 0,
    compradoresUltimaRodada: 0,
    rotasComerciais: [],
    historico: [],
    logs: [
      {
        id: 1,
        dia: 0,
        tipo: 'demografia',
        mensagem:
          'Sociedade fundada no Estado de Natureza com cadeia produtiva em 3 elos: Produtores Primários → Padarias & Fábricas → Comerciantes.',
      },
    ],
    nextLogId: 2,
    ultimoDiaImpressao: -999,
    impressaoPendente: 0,
    diasImpressaoRestantes: 0,
    impressaoPorCanal: { politica: 0, social: 0, contratos: 0, credito: 0, obras: 0 },
    seguradora: criarEstatSeguradoraVazia(),
  };

  const dist = recalcularTiersEDistribuicao(estado, false);
  // Os 40% mais pobres na fundação começam com pouca instrução (base da transição demográfica)
  const pobresIniciais = new Set(
    [...estado.cidadaos]
      .sort((a, b) => a.patrimonioTotal - b.patrimonioTotal)
      .slice(0, Math.floor(estado.cidadaos.length * 0.4))
      .map((c) => c.id)
  );
  let jovensInitCount = 0;
  for (const c of estado.cidadaos) {
    if (pobresIniciais.has(c.id) && c.cargo !== 'Dono / CEO') c.tier = 'Base da Pirâmide';
    c.tierNascimento = c.tier;
    if (c.tier === 'Base da Pirâmide') {
      // Base da Pirâmide inicia com baixa instrução (12-42), gerando TFR inicial 4-6 (ou 7-11 se < 20)
      c.habilidade = Math.max(12, Math.min(42, Math.round(12 + (c.habilidade / 100) * 30)));
    }
    if (c.cargo !== 'Dono / CEO' && jovensInitCount < 6 && c.id % 9 === 0) {
      // Inclui jovens de 16-17 anos na força ativa para transição demográfica visível via Educação (<18a)
      c.idadeDias = (16 + (jovensInitCount % 2)) * 365 + Math.floor(aleatorio() * 180);
      jovensInitCount += 1;
    }
  }
  estado.taxaFecundidadeTotal = calcularTaxaFecundidadeTotal(estado, estado.cidadaos, estado.precoMedioComida, 0);
  criarLazerInicial(estado);
  if (!sobrev) {
    // Emissão inicial das apólices elegíveis no dia 0 (sem imprimir dinheiro: só circula caixa existente)
    const mapInit = new Map<number, Cidadao>(estado.cidadaos.map((c) => [c.id, c]));
    executarSeguradoraMensal(estado, estado.cidadaos, mapInit, true);
  }
  estado.diagNextEmpresaIdMes = estado.nextEmpresaId;
  estado.diagFalenciasMes = estado.falencias;
  const dinheiroTotal = cidadaos.reduce((acc, c) => acc + c.dinheiro, 0);

  estado.historico.push({
    dia: 0,
    precoMedio: estado.precoMedioComida,
    precoGraos: estado.precoMedioGraos,
    precoAtacado: estado.precoMedioAtacado,
    populacao: cidadaos.length,
    mortesAcumuladas: 0,
    dinheiroCirculacao: Number(dinheiroTotal.toFixed(2)),
    dinheiroTotal: Number(dinheiroTotalEconomia(estado).toFixed(2)),
    impressoAcumulado: 0,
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
    empresasAtivas: estado.empresas.filter((e) => e.ativa).length,
    falenciasAcumuladas: 0,
    salarioMedioMensal: salMedioInit,
    taxaDesempregoPct: taxaDesempInit,
  });

  // Formar casais iniciais: 55% dos adultos casados
  if (!sobrev) {
    const adultos = cidadaos.filter((c) => c.idadeDias >= 18 * 365 && c.vivo);
    const totalAdultos = adultos.length;
    const alvoCasados = Math.round(totalAdultos * 0.55);
    const solteiros = adultos.filter((c) => c.conjugeId == null).sort(() => aleatorio() - 0.5);
    let casados = 0;
    for (let i = 0; i < solteiros.length - 1 && casados < alvoCasados; i += 2) {
      const a = solteiros[i];
      const b = solteiros[i + 1];
      if (!a || !b) break;
      // Evita parentesco próximo
      const saoParentes = a.paiId === b.id || a.maeId === b.id || b.paiId === a.id || b.maeId === a.id ||
        (a.paiId != null && a.paiId === b.paiId) || (a.maeId != null && a.maeId === b.maeId);
      if (saoParentes) continue;
      // Diferença de idade <= 15 anos
      if (Math.abs(a.idadeDias - b.idadeDias) > 15 * 365) continue;
      a.conjugeId = b.id;
      b.conjugeId = a.id;
      a.diaCasamento = b.diaCasamento = 0;
      casados += 2;
    }
    adicionarLog(estado, 'demografia', `Dia 0: ${casados} adultos formaram casais iniciais (${Math.round(casados / totalAdultos * 100)}% da população adulta).`);
  }

  // Adicionar transportadora inicial com 1 ônibus
  if (!sobrev) {
    const candidatosTransp = cidadaos
      .filter((c) => c.empresaId === null && (c.profissao === 'comerciante' || c.profissao === 'artesao'))
      .sort((a, b) => b.ambicao + b.dinheiro - (a.ambicao + a.dinheiro));
    if (candidatosTransp.length > 0) {
      const donoTransp = candidatosTransp[0];
      const perfilTransp = perfilSetor('transportadora');
      const capTransp = Math.round((perfilTransp.salario * 1 + Math.ceil(perfilTransp.salario * 1.1)) * 2.5);
      donoTransp.dinheiro += capTransp;
      donoTransp.dinheiro -= capTransp;
      const empTransp = criarEmpresaBase(
        estado.nextEmpresaId++,
        donoTransp,
        'transportadora',
        capTransp,
        0,
        { ...mundo, empresas },
        0,
        1.0
      );
      // Adiciona 1 ônibus à transportadora
      empTransp.onibus = 1;
      empTransp.motoristasIds = [];
      empresas.push(empTransp);
      // Contratar motorista para o ônibus
      const motoristaCandidato = cidadaos
        .filter((c) => c.empresaId === null && c.profissao === 'comerciante')
        .sort((a, b) => b.habilidade - a.habilidade)[0];
      if (motoristaCandidato) {
        motoristaCandidato.empresaId = empTransp.id;
        motoristaCandidato.cargo = 'Motorista';
        motoristaCandidato.salarioMensal = empTransp.salarioBase;
        motoristaCandidato.dinheiro += Math.round(empTransp.salarioBase * 0.35);
        empTransp.motoristasIds.push(motoristaCandidato.id);
        empTransp.funcionariosIds.push(motoristaCandidato.id);
        motoristaCandidato.ultimaAcao = `Contratado por ${empTransp.nome} como motorista de ônibus ($${empTransp.salarioBase}/mês)`;
      }
      estado.diagNextEmpresaIdMes = estado.nextEmpresaId;
      if (estado.historico[0]) {
        estado.historico[0].empresasAtivas = estado.empresas.filter((e) => e.ativa).length;
      }
      adicionarLog(estado, 'demografia', `Dia 0: Transportadora ${empTransp.nome} criada com 1 ônibus.`);
    }
  }

  if (sobrev) {
    estado.casas = []; // ninguém tem casa: cada um monta a sua
    estado.nextCasaId = 1;
    adicionarLog(
      estado,
      'demografia',
      `Dia 0: ${cidadaos.length} sobreviventes desembarcam na ilha sem casa, sem empresas e sem estoque — só com $${R.populacao.dinheiroInicialSobrevivencia} e a fome de cada dia.`
    );
  } else {
    criarMoradiaInicial(estado);
  }
  sincronizarPrediosPublicos(estado);
  planejarOrcamentoFamilias(estado, estado.cidadaos, estado.precoMedioComida);
  atualizarEstradas(estado, true);
  if (opcoes.regrasAjustes) estado.regrasAjustes = opcoes.regrasAjustes;
  estado.razaoMonetario = criarRazaoMonetario(estado);
  estado.sementeSorteio = estadoAleatorio();
  return estado;
}

function calcularMetaFecundidadeMulher(
  estado: EstadoSimulacao,
  mulher: Cidadao,
  precoAtual: number,
  escassezPctAtual: number
): number {
  const variacaoIndividual = ((mulher.id * 37) % 100) / 100; // deterministic 0..0.99 per woman
  const indiceMonetario = Math.max(
    1.0,
    estado.cidadaos
      .filter((c) => c.vivo)
      .reduce((s, c) => s + c.dinheiro, 0) /
      Math.max(1, estado.cidadaos.filter((c) => c.vivo).length * estado.dinheiroPerCapitaBase)
  );
  const precoReal = precoAtual / Math.max(1, indiceMonetario);
  const criseOuPrecoAlto = escassezPctAtual >= 15 || precoReal >= 7.2 || estado.congelamentoAtivo && escassezPctAtual >= 10;

  if (mulher.tier === 'Base da Pirâmide') {
    // Education-driven Demographic Transition: as skill/education rises, Base fertility drops smoothly toward 1.5-2.0
    if (mulher.habilidade >= 65) {
      return Number((1.5 + variacaoIndividual * 0.5).toFixed(2));
    }
    if (mulher.habilidade >= 48) {
      const t = (mulher.habilidade - 48) / 17; // 0..1
      const baseMedia = 4.5 - t * 2.7;
      return Number((baseMedia + variacaoIndividual * 0.6).toFixed(2));
    }
    if (mulher.habilidade < 20 || criseOuPrecoAlto) {
      // Very low education (<20) or crisis/high prices -> 7 to 11 children/woman survival strategy
      return Number((7.0 + variacaoIndividual * 4.0).toFixed(2));
    }
    // Standard Base da Pirâmide -> 4 to 6 children/woman
    return Number((4.0 + variacaoIndividual * 2.0).toFixed(2));
  }

  if (mulher.tier === 'Elite' || mulher.tier === 'Magnatas') {
    if (mulher.perfilFamiliar === 'Dinastia') {
      return Number((4.0 + variacaoIndividual * 3.0).toFixed(2)); // 4 to 7
    }
    return Number((variacaoIndividual < 0.45 ? 0 : 1).toFixed(2)); // 0 to 1
  }

  // Classe Trabalhadora & Classe Média Alta -> 1.4 to 1.9, lower with higher effort at work
  const fatorEsforco = 1 - Math.max(0, Math.min(1, mulher.esforco / 100));
  return Number((1.4 + fatorEsforco * 0.4 + variacaoIndividual * 0.1).toFixed(2));
}

function calcularTaxaFecundidadeTotal(
  estado: EstadoSimulacao,
  vivos: Cidadao[],
  precoAtual: number,
  escassezPctAtual: number
): number {
  const mulheresFerteis = vivos.filter((c) => {
    const ia = c.idadeDias / 365;
    return c.sexo === 'F' && ia >= 18 && ia <= 45;
  });
  const grupo = mulheresFerteis.length > 0 ? mulheresFerteis : vivos.filter((c) => c.sexo === 'F');
  if (grupo.length === 0) return 0;
  const somaMetas = grupo.reduce(
    (s, m) => s + Math.max(m.filhosGerados, calcularMetaFecundidadeMulher(estado, m, precoAtual, escassezPctAtual)),
    0
  );
  return Number((somaMetas / grupo.length).toFixed(2));
}

// Arredondamento probabilístico: 2,4 vira 2 (60%) ou 3 (40%), evitando que produções pequenas travem em 0
function sorteioProducao(x: number): number {
  return Math.max(0, Math.floor(x + aleatorio()));
}

/**
 * Quanto do comércio ainda aceita repor comida sob o Congelamento de Preços.
 * 1 = teto cobre o custo real de reposição; 0 = teto 30% (ou mais) abaixo do custo.
 * Só o comerciante decide com isso (comprar para revender no prejuízo ou não). Padarias e
 * produtores reagem sozinhos pela cadeia: sem pedidos, o estoque encalha e eles produzem menos.
 */
function calcularViabilidadeCongelamento(
  estado: EstadoSimulacao,
  custoReposicaoComida: number
): number {
  if (!estado.congelamentoAtivo) return 1;
  const razao = estado.precoTeto / Math.max(0.01, custoReposicaoComida);
  return Math.max(0, Math.min(1, (razao - 0.7) / 0.3));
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

function atualizarCustoMedio(
  estoqueAtual: number,
  custoAtual: number,
  qtdNova: number,
  custoNovo: number
): number {
  const tot = estoqueAtual + qtdNova;
  if (tot <= 0) return custoNovo;
  return Number(((estoqueAtual * custoAtual + qtdNova * custoNovo) / tot).toFixed(2));
}

function calcularSalarioReferenciaPrivado(
  estado: EstadoSimulacao,
  vivos: Cidadao[],
  pressaoMonetaria: number
): number {
  const assPriv = vivos.filter(
    (c) =>
      c.idadeDias >= 16 * 365 &&
      c.empresaId !== null &&
      c.cargo !== 'Dono / CEO' &&
      c.cargo !== 'Político' &&
      c.cargo !== 'Servidor Público' &&
      c.cargo !== 'Autônomo' &&
      c.cargo !== 'Desempregado'
  );
  if (assPriv.length > 0) {
    const soma = assPriv.reduce((s, c) => s + c.salarioMensal, 0);
    return Math.max(80, Math.round(soma / assPriv.length));
  }
  return Math.max(120, Math.round(195 * Math.max(0.85, pressaoMonetaria)));
}

function removerDeEmpresaSeAplicavel(
  estado: EstadoSimulacao,
  vivosById: Map<number, Cidadao>,
  c: Cidadao,
  motivo: string
): void {
  if (c.empresaId === null) {
    c.adiantamentoCiclo = 0;
    c.diasDesempregado = 0;
    return;
  }
  const emp = estado.empresas.find((e) => e.ativa && e.id === c.empresaId);
  if (emp) {
    if (c.cargo === 'Dono / CEO' && emp.donoId === c.id) {
      emp.funcionariosIds = emp.funcionariosIds.filter((id) => id !== c.id && vivosById.has(id));
      if (emp.funcionariosIds.length > 0) {
        const sucessorId = emp.funcionariosIds.shift()!;
        const sucessor = vivosById.get(sucessorId);
        if (sucessor) {
          emp.donoId = sucessor.id;
          sucessor.cargo = 'Dono / CEO';
          sucessor.salarioMensal = emp.proLabore;
          sucessor.ultimaAcao = `Assumiu comando de ${emp.nome} (${motivo})`;
        } else {
          if (emp.dividaBanco > 0) registrarCaloteBanco(estado, emp.dividaBanco);
          emp.ativa = false;
        }
      } else {
        sacarSaldoEmpresa(estado, emp, emp.saldoBanco || 0);
        let pagBancoRazao = 0;
        if (emp.caixa > 0) {
          if (emp.dividaBanco > 0) {
            const pagBanco = Math.min(emp.caixa, emp.dividaBanco);
            estado.reservaBanco += pagBanco;
            emp.caixa -= pagBanco;
            pagBancoRazao = pagBanco;
          }
          c.dinheiro += emp.caixa;
          c.totalGanho += emp.caixa;
          emp.caixa = 0;
        }
        if (pagBancoRazao > 0) razaoDe(estado).amortizado += pagBancoRazao;
        if (emp.dividaBanco > pagBancoRazao) registrarCaloteBanco(estado, emp.dividaBanco - pagBancoRazao);
        contarFechamento(estado, 'dono_saiu_ou_morreu');
        emp.ativa = false;
      }
    } else {
      emp.funcionariosIds = emp.funcionariosIds.filter((id) => id !== c.id);
    }
  }
  c.empresaId = null;
  c.adiantamentoCiclo = 0;
  c.diasDesempregado = 0;
}

function aplicarAjusteExpectativaSaude(estado: EstadoSimulacao, c: Cidadao): void {
  const bonusSaude = 1 + 0.16 * (estado.investimentoSaudePct / 100);
  c.expectativaVidaAnos = Number((c.expectativaBaseAnos * bonusSaude).toFixed(1));
}


function parametrosRitmo(estado: EstadoSimulacao): ParametrosRitmo {
  return estado.ritmoMonetario === 'realista' ? R.banco.ritmo.realista : R.banco.ritmo.jogo;
}


/**
 * Efeito Cantillon: o dinheiro impresso entra pelo gasto do governo, um pouco por dia. Quem recebe primeiro
 * (políticos, servidores, beneficiários, empresas com contrato ou crédito público) gasta com os preços ainda
 * antigos; os preços sobem depois, conforme esse dinheiro circula, e quem recebe por último (assalariado
 * privado, autônomo) só sente a alta.
 */
function gastarDinheiroImpresso(estado: EstadoSimulacao, vivos: Cidadao[], empresasAtivas: Empresa[]): void {
  const pendente = estado.impressaoPendente ?? 0;
  const dias = estado.diasImpressaoRestantes ?? 0;
  if (pendente < 0.01 || dias <= 0) {
    estado.impressaoPendente = 0;
    estado.diasImpressaoRestantes = 0;
    return;
  }
  const hoje = pendente / dias;
  estado.impressaoPendente = pendente - hoje;
  estado.diasImpressaoRestantes = dias - 1;
  if (!estado.impressaoPorCanal) {
    estado.impressaoPorCanal = { politica: 0, social: 0, contratos: 0, credito: 0, obras: 0 };
  }
  const canais = estado.impressaoPorCanal;

  const politicos = vivos.filter((c) => c.cargo === 'Político' || c.cargo === 'Servidor Público');
  const beneficiarios = vivos.filter((c) => c.beneficioSocialMes > 0 || c.beneficioPrevidenciaMes > 0);
  // Empresas "amigas do governo": as maiores do país (é com elas que o governo contrata e para quem empresta)
  const amigas = [...empresasAtivas]
    .filter((e) => e.ativa)
    .sort((a, b) => b.valorMercado - a.valorMercado)
    .slice(0, Math.max(1, Math.ceil(empresasAtivas.length * R.governo.impressao.fracaoEmpresasAmigas)));
  const aptasCredito = amigas.filter((e) => e.ciclosPrejuizo < 2);

  const pesos = {
    politica: politicos.length > 0 ? R.governo.pesosCanaisImpressao.politica : 0,
    social: beneficiarios.length > 0 ? R.governo.pesosCanaisImpressao.social : 0,
    contratos: amigas.length > 0 ? R.governo.pesosCanaisImpressao.contratos : 0,
    credito: aptasCredito.length > 0 ? R.governo.pesosCanaisImpressao.credito : 0,
  };
  const somaPesos = pesos.politica + pesos.social + pesos.contratos + pesos.credito;

  if (somaPesos <= 0) {
    // Sem Estado nem empresas: o governo paga obras a quem estiver mais disponível
    const contratados = [...vivos]
      .filter((c) => c.idadeDias >= 16 * 365)
      .sort((a, b) => (a.empresaId === null ? -1 : 1) || a.dinheiro - b.dinheiro)
      .slice(0, Math.max(1, Math.round(R.governo.impressao.contratadosPorObra * escalaMundo(estado))));
    const cota = hoje / Math.max(1, contratados.length);
    for (const c of contratados) {
      c.dinheiro += cota;
      c.totalGanho += cota;
    }
    canais.obras += hoje;
    return;
  }

  // 1. Políticos (peso 3) e servidores (peso 1): bônus, verbas e reajustes
  const valorPolitica = (hoje * pesos.politica) / somaPesos;
  if (valorPolitica > 0) {
    const pesoTotal = politicos.reduce((s, c) => s + (c.cargo === 'Político' ? R.governo.impressao.pesoPoliticoSobreServidor : 1), 0);
    for (const c of politicos) {
      const v = (valorPolitica * (c.cargo === 'Político' ? R.governo.impressao.pesoPoliticoSobreServidor : 1)) / pesoTotal;
      c.dinheiro += v;
      c.totalGanho += v;
    }
    canais.politica += valorPolitica;
  }

  // 2. Beneficiários de programas sociais e aposentados
  const valorSocial = (hoje * pesos.social) / somaPesos;
  if (valorSocial > 0) {
    const cota = valorSocial / beneficiarios.length;
    for (const c of beneficiarios) {
      c.dinheiro += cota;
      c.totalGanho += cota;
    }
    canais.social += valorSocial;
  }

  // 3. Contratos públicos: viram faturamento das empresas ligadas ao governo
  const valorContratos = (hoje * pesos.contratos) / somaPesos;
  if (valorContratos > 0) {
    const cota = valorContratos / amigas.length;
    for (const e of amigas) {
      e.caixa += cota;
      e.receitaCiclo += cota;
    }
    canais.contratos += valorContratos;
  }

  // 4. Crédito subsidiado do governo (tipo BNDES): a empresa recebe agora e paga depois, com juro baixo
  const valorCredito = (hoje * pesos.credito) / somaPesos;
  if (valorCredito > 0) {
    const cota = valorCredito / aptasCredito.length;
    for (const e of aptasCredito) {
      e.caixa += cota;
      e.dividaGoverno = (e.dividaGoverno ?? 0) + cota;
    }
    canais.credito += valorCredito;
  }
}

/** A inflação que o Copom usa: 12 meses no modo realista, curto prazo (anualizada) no modo jogo. */
export function inflacaoDoCopom(estado: EstadoSimulacao): { valor: number; medida: boolean; rotulo: string } {
  if (estado.ritmoMonetario === 'realista') {
    return {
      valor: estado.inflacao12mPct ?? 0,
      medida: (estado.precosMensais?.length ?? 0) >= 8,
      rotulo: 'Inflação 12 meses',
    };
  }
  const idade =
    estado.modoJogo === 'sobrevivencia'
      ? estado.diaInicioVarejo === undefined
        ? 0
        : estado.dia - estado.diaInicioVarejo
      : estado.dia;
  return { valor: estado.inflacaoCurtaPct ?? 0, medida: idade >= 120, rotulo: 'Inflação anualizada' };
}

/**
 * IPCA do simulador: preço médio da comida no mês. A inflação em 12 meses compara o mês atual com o
 * mesmo mês do ano anterior (antes de completar 1 ano, anualiza o que já existe).
 * Copom: no modo automático, reúne-se a cada 45 dias e ajusta a Selic pela regra de Taylor:
 * Selic = juro real neutro + inflação + (inflação − meta), em passos de 0,25 p.p. (no máximo 1,5 p.p.).
 */
function atualizarInflacaoECopom(estado: EstadoSimulacao, precoDia: number): void {
  // Sobrevivência: o preço da feira (grão direto do produtor) dá lugar ao preço do varejo quando as
  // primeiras empresas abrem. Esse salto é mudança de regime, não inflação: a medição recomeça dali.
  const sobrev = estado.modoJogo === 'sobrevivencia';
  if (sobrev && estado.diaInicioVarejo === undefined && estado.empresas.some((e) => e.ativa && (e.setor === 'padaria' || e.setor === 'mercado'))) {
    estado.diaInicioVarejo = estado.dia;
    estado.precosMensais = [];
    estado.precoMediaCurta = 0;
    estado.precoMediaLonga = 0;
    estado.inflacaoCurtaPct = 0;
    estado.inflacao12mPct = 0;
    estado.somaPrecoMes = 0;
    estado.diasPrecoMes = 0;
  }
  const idadeEconomia = sobrev ? (estado.diaInicioVarejo === undefined ? 0 : estado.dia - estado.diaInicioVarejo) : estado.dia;
  estado.somaPrecoMes = (estado.somaPrecoMes || 0) + precoDia;
  estado.diasPrecoMes = (estado.diasPrecoMes || 0) + 1;
  if (!Array.isArray(estado.precosMensais)) estado.precosMensais = [];

  // Médias móveis para a inflação de curto prazo (começam depois que a economia se acomoda)
  if (idadeEconomia > 60) {
    if (!(estado.precoMediaCurta > 0) || !(estado.precoMediaLonga > 0)) {
      estado.precoMediaCurta = precoDia;
      estado.precoMediaLonga = precoDia;
    }
    estado.precoMediaCurta += (precoDia - estado.precoMediaCurta) / 30;
    estado.precoMediaLonga += (precoDia - estado.precoMediaLonga) / 180;
    // A média de 30 dias está ~2,5 meses "à frente" da de 180 dias: anualiza essa diferença
    const razao = estado.precoMediaCurta / Math.max(0.01, estado.precoMediaLonga);
    estado.inflacaoCurtaPct = Number(limitar((Math.pow(razao, 12 / 2.5) - 1) * 100, -60, 5000).toFixed(1));
  }

  // Os 2 primeiros meses são a economia se acomodando (preços iniciais arbitrários): não entram no IPCA
  if (estado.dia % 30 === 0 && idadeEconomia <= 60) {
    estado.somaPrecoMes = 0;
    estado.diasPrecoMes = 0;
  } else if (estado.dia % 30 === 0 && estado.diasPrecoMes > 0) {
    const mediaMes = estado.somaPrecoMes / estado.diasPrecoMes;
    estado.precosMensais.push(Number(mediaMes.toFixed(4)));
    if (estado.precosMensais.length > 15) estado.precosMensais.shift();
    estado.somaPrecoMes = 0;
    estado.diasPrecoMes = 0;
    // Compara médias de 3 meses (o preço da comida oscila muito de um mês para o outro)
    const pm = estado.precosMensais;
    const n = pm.length;
    const media3 = (ini: number) => (pm[ini] + pm[ini + 1] + pm[ini + 2]) / 3;
    if (n >= 15) {
      estado.inflacao12mPct = Number(((media3(n - 3) / Math.max(0.01, media3(n - 15)) - 1) * 100).toFixed(1));
    } else if (n >= 8) {
      const meses = n - 3;
      const acumulada = media3(n - 3) / Math.max(0.01, media3(0));
      estado.inflacao12mPct = Number(((Math.pow(acumulada, 12 / meses) - 1) * 100).toFixed(1));
    }
  }

  const ritmo = parametrosRitmo(estado);
  const referencia = inflacaoDoCopom(estado);
  if (
    estado.modoCopom === 'automatico' &&
    estado.dia - (estado.ultimoDiaCopom || 0) >= ritmo.intervaloCopomDias &&
    referencia.medida
  ) {
    estado.ultimoDiaCopom = estado.dia;
    const inflacao = limitar(referencia.valor, -20, 2000);
    const alvo = limitar(
      R.banco.juroRealNeutroPct + inflacao + ritmo.pesoDesvioMeta * (inflacao - estado.metaInflacaoPct),
      R.banco.selicPisoCopomPct,
      R.banco.selicMaxPct
    );
    const passo = limitar(
      Math.round((alvo - estado.selicAnualPct) * 4) / 4,
      -ritmo.passoMaximo,
      ritmo.passoMaximo
    );
    if (passo !== 0) {
      const anterior = estado.selicAnualPct;
      estado.selicAnualPct = Number(limitar(anterior + passo, R.banco.selicMinPct, R.banco.selicMaxPct).toFixed(2));
      adicionarLog(
        estado,
        'politica',
        `Dia ${estado.dia}: Copom ${passo > 0 ? 'elevou' : 'cortou'} a Selic em ${Math.abs(passo).toFixed(2).replace('.', ',')} p.p., para ${estado.selicAnualPct.toFixed(2).replace('.', ',')}% a.a. (inflação ${inflacao.toFixed(1).replace('.', ',')}% · meta ${estado.metaInflacaoPct.toFixed(1).replace('.', ',')}%).`
      );
    } else {
      adicionarLog(
        estado,
        'politica',
        `Dia ${estado.dia}: Copom manteve a Selic em ${estado.selicAnualPct.toFixed(2).replace('.', ',')}% a.a. (inflação ${inflacao.toFixed(1).replace('.', ',')}%).`
      );
    }
  }
}

/**
 * Mercado bancário: rendimento da poupança (no fechamento do mês), decisão de poupar ou sacar, juro do
 * empréstimo (Selic + spread) e juro da poupança. No modo jogo roda a cada 10 dias (a Selic chega rápido);
 * no realista, uma vez por mês.
 */
function executarMercadoBancario(
  estado: EstadoSimulacao,
  vivos: Cidadao[],
  precoComida: number,
  fechamentoMes: boolean
): void {
  const ritmo = parametrosRitmo(estado);
  const bancoEmp = estado.empresas.find((e) => e.ativa && e.setor === 'banco');
  if (bancoEmp) {
    const clientesAtivos =
      vivos.filter((c) => (c.poupanca || 0) > 1 || (c.fundoPrevidencia || 0) > 1 || Boolean(c.financCarro)).length +
      estado.empresas.filter((e) => e.ativa && e.dividaBanco > 1).length +
      (estado.depositoTesouro > 1 ? 1 : 0);
    const capBanco = Math.max(12, (bancoEmp.funcionariosIds.length + 1) * 12);
    bancoEmp.ocupacaoServico = Number((clientesAtivos / capBanco).toFixed(3));
    bancoEmp.demandaReprimidaServico = Math.max(0, clientesAtivos - capBanco);
    bancoEmp.vendasDia = clientesAtivos;
  }

  let taxaEfetivaMesPago = 0;
  if (fechamentoMes) {
    // (a) Fechamento operacional mensal do banco comercial (pass-through com trava de solvência):
    //     - Zero rendimento externo: lucro vem apenas do spread interno.
    //     - lucroOperacional = jurosRecebidosNoMes - baixasPorCaloteNoMes.
    //     - Se lucroOperacional <= 0, o rendimento pago aos depositantes é rigorosamente $0 (0%).
    //     - Se lucroOperacional > 0, distribui apenas uma fração (R.banco.poupanca.repasseLucroOperacional, ex: 55%)
    //       proporcionalmente aos saldos, debitando 100% do caixa operacional do banco para o cofre
    //       (banco.caixa -= creditado, reservaBanco += creditado, depositos += creditado),
    //       o que reduz patrimonioBancoDe em exatamente `creditado` e NÃO cria base monetária.
    const jurosRecebidosNoMes = Math.max(0, estado.jurosRecebidosBancoCiclo ?? 0);
    const baixasPorCaloteNoMes = Math.max(0, estado.calotesBancoCiclo ?? 0);
    const lucroOperacional = jurosRecebidosNoMes - baixasPorCaloteNoMes;
    estado.jurosRecebidosBancoMes = Number(jurosRecebidosNoMes.toFixed(2));
    estado.calotesBancoMes = Number(baixasPorCaloteNoMes.toFixed(2));
    estado.lucroOperacionalBancoMes = Number(lucroOperacional.toFixed(2));
    estado.jurosRecebidosBancoCiclo = 0;
    estado.calotesBancoCiclo = 0;
    estado.rendimentoExternoBancoMes = 0;

    let jurosDistribuidos = 0;
    const patrimonioAntes = patrimonioBancoDe(estado);
    if (bancoEmp && lucroOperacional > 0 && patrimonioAntes > 0 && bancoEmp.caixa > 0.01) {
      const fracJurosEmp = R.banco.fracaoJurosSaldoEmpresas;
      let basePonderada = 0;
      for (const c of vivos) {
        if (c.poupanca > 0) basePonderada += c.poupanca;
        if ((c.fundoPrevidencia || 0) > 0) basePonderada += c.fundoPrevidencia;
      }
      if (estado.depositoTesouro > 0) basePonderada += estado.depositoTesouro;
      for (const e of estado.empresas) {
        const med = saldoMedioMes(e);
        if (med > 0) basePonderada += med * fracJurosEmp;
      }
      if (basePonderada > 0) {
        const fracRepasse = limitar(R.banco.poupanca.repasseLucroOperacional, 0, 1);
        const orcamentoRepasse = lucroOperacional * fracRepasse;
        const tetoTaxa = Math.max(0, estado.jurosEmprestimoMes * R.banco.poupanca.repasseMaximo);
        const maxPorTaxa = basePonderada * tetoTaxa;
        // Só sai do caixa real do banco e nunca leva o patrimônio a ficar negativo
        const totalDistribuir = Math.min(orcamentoRepasse, maxPorTaxa, bancoEmp.caixa, patrimonioAntes);
        if (totalDistribuir > 0.01) {
          taxaEfetivaMesPago = totalDistribuir / basePonderada;
          let creditado = 0;
          for (const c of vivos) {
            if (c.poupanca > 0) {
              const r = c.poupanca * taxaEfetivaMesPago;
              c.poupanca += r;
              c.totalGanho += r;
              creditado += r;
            }
            if ((c.fundoPrevidencia || 0) > 0) {
              const r = c.fundoPrevidencia * taxaEfetivaMesPago;
              c.fundoPrevidencia += r;
              creditado += r;
            }
          }
          if (estado.depositoTesouro > 0) {
            const r = estado.depositoTesouro * taxaEfetivaMesPago;
            estado.depositoTesouro += r;
            creditado += r;
          }
          for (const e of estado.empresas) {
            const base = saldoMedioMes(e);
            if (base > 0) {
              const r = base * taxaEfetivaMesPago * fracJurosEmp;
              e.saldoBanco = Math.max(0, e.saldoBanco || 0) + r; // não é receita de vendas
              creditado += r;
            }
          }
          bancoEmp.caixa = Math.max(0, bancoEmp.caixa - creditado);
          bancoEmp.custoInsumoCiclo = (bancoEmp.custoInsumoCiclo ?? 0) + creditado;
          estado.reservaBanco += creditado;
          jurosDistribuidos = creditado;
        }
      }
    }
    estado.jurosDepositantesBancoMes = Number(jurosDistribuidos.toFixed(2));
    if (jurosDistribuidos > 0) {
      const rm = razaoDe(estado);
      rm.jurosDepositantes = (rm.jurosDepositantes ?? 0) + jurosDistribuidos;
    }
    // Atualiza imediatamente a taxa efetiva para as decisões de poupança deste fechamento
    estado.jurosPoupancaMes = Number(taxaEfetivaMesPago.toFixed(5));
    for (const e of estado.empresas) e.somaSaldoCiclo = 0;
  }
  // (b) Decisão de poupar: guarda parte do que sobra além da reserva de comida em mãos.
  //     Juro alto = guarda mais (e gasta menos); juro muito baixo = tira dinheiro do banco para gastar.
  // Selic alta: guardar dinheiro em casa sai caro, então as pessoas deixam só uns 15 dias de comida
  // na carteira e mandam o resto para o banco (Selic baixa: guardam até 45 dias em mãos)
  const diasEmMaos = limitar(R.banco.poupanca.diasEmMaosMax - estado.selicAnualPct * R.banco.poupanca.diasEmMaosPorPontoSelic, R.banco.poupanca.diasEmMaosMin, R.banco.poupanca.diasEmMaosMax);
  const reservaConsumo = Math.max(R.banco.poupanca.reservaMinimaEmMaos, precoComida * diasEmMaos);
  // Preferência temporal: cada um compara o que o banco paga com a própria impaciência.
  // Paciente + juro acima da sua taxa = guarda muito. Impaciente + juro baixo = gasta e até saca.
  const jPoup = estado.jurosPoupancaMes;
  for (const c of vivos) {
    if (c.idadeDias < 16 * 365) continue;
    const excesso = c.dinheiro - reservaConsumo;
    const rPessoal = taxaDescontoMes(c);
    if (excesso > 5 && bancoEmp) {
      const fatorClasse = c.tier === 'Base da Pirâmide' ? R.banco.poupanca.fatorBase : c.tier === 'Classe Trabalhadora' ? R.banco.poupanca.fatorTrabalhadora : R.banco.poupanca.fatorDemais;
      const paciencia = 1 - impaciencia(c) / 100;
      const atratividade = limitar((jPoup + 0.004) / (rPessoal + 0.004), 0.15, 2.5);
      const propensao = limitar(R.banco.poupanca.propensaoBase + R.banco.poupanca.propensaoPaciencia * paciencia * atratividade, R.banco.poupanca.propensaoMin, R.banco.poupanca.propensaoMax);
      depositarPoupanca(estado, c, excesso * propensao * fatorClasse);
    } else if (c.poupanca > 0 && excesso < 0 && (!bancoEmp || jPoup < rPessoal * R.banco.poupanca.sacaSeJuroAbaixoDe)) {
      sacarPoupanca(estado, c, c.poupanca * R.banco.poupanca.fracaoSaque);
    }
  }
  estado.depositosBanco = somarDepositos(estado, vivos);

  // (b2) Banco quebrado: calotes de empresas falidas comeram o capital próprio (o banco deve mais aos
  //      depositantes do que tem em caixa + créditos). Sem resgate, ele para de emprestar até se recompor
  //      (a liquidação austríaca). Com resgate ligado, o Banco Central imprime e o recapitaliza: o crédito
  //      volta logo, mas a base monetária cresce e as empresas ruins continuam recebendo dinheiro.
  {
    const patrimonio = patrimonioBancoDe(estado);
    const minimo = estado.depositosBanco * R.banco.capitalMinimoDepositos;
    if (patrimonio < 0 && !estado.bancoInsolvente) estado.diaInsolvencia = estado.dia;
    estado.bancoInsolvente = patrimonio < 0;
    // Sem resgate: depois de R.banco.diasAteLiquidacao dias quebrado, o banco é liquidado e os depositantes absorvem o prejuízo
    // (cada poupança perde a mesma fração). O dinheiro que só existia no papel some: crédito e preços encolhem.
    if (
      !estado.resgateBancario &&
      estado.bancoInsolvente &&
      estado.depositosBanco > 200 &&
      estado.dia - (estado.diaInsolvencia ?? estado.dia) >= R.banco.diasAteLiquidacao
    ) {
      if (bancoEmp) {
        estado.reservaBanco += Math.max(0, bancoEmp.caixa);
        bancoEmp.caixa = 0;
        bancoEmp.ativa = false;
        estado.falencias += 1;
        const vivosByIdLocal = new Map(vivos.map((v) => [v.id, v]));
        const donoB = vivosByIdLocal.get(bancoEmp.donoId);
        if (donoB) {
          donoB.empresaId = null;
          donoB.cargo = 'Desempregado';
          donoB.diasDesempregado = 0;
          donoB.salarioMensal = 0;
          donoB.ultimaAcao = `Banco ${bancoEmp.nome} foi liquidado`;
        }
        for (const fid of bancoEmp.funcionariosIds) {
          const f = vivosByIdLocal.get(fid);
          if (f) {
            f.empresaId = null;
            f.cargo = 'Desempregado';
            f.diasDesempregado = 0;
            f.salarioMensal = 0;
            f.ultimaAcao = `Desempregado após liquidação de ${bancoEmp.nome}`;
          }
        }
        bancoEmp.funcionariosIds = [];
      }
      if ((estado.reservaExternaBanco ?? 0) > 0) {
        const resgLiq = Math.max(0, estado.reservaExternaBanco ?? 0);
        estado.reservaBanco += resgLiq;
        estado.reservaExternaBanco = 0;
        razaoDe(estado).resgateReservaExterna += resgLiq;
      }
      const creditoPos = estado.empresas.reduce((acc, e) => acc + (e.ativa ? e.dividaBanco : 0), 0) + creditoCarros(estado);
      const patrimonioPos = estado.reservaBanco + creditoPos - estado.depositosBanco;
      const perda = Math.max(0, Math.min(estado.depositosBanco * R.banco.perdaMaximaLiquidacao, minimo - patrimonioPos));
      const fator = estado.depositosBanco > 0 ? 1 - perda / estado.depositosBanco : 1;
      for (const c of vivos) {
        if (c.poupanca > 0) c.poupanca *= fator;
        if ((c.fundoPrevidencia || 0) > 0) c.fundoPrevidencia *= fator;
      }
      estado.depositoTesouro = (estado.depositoTesouro || 0) * fator;
      for (const e of estado.empresas) { if ((e.saldoBanco || 0) > 0) e.saldoBanco *= fator; }
      estado.depositosBanco = somarDepositos(estado, vivos);
      estado.bancoInsolvente = false;
      estado.totalPerdasDepositantes = (estado.totalPerdasDepositantes ?? 0) + perda;
      adicionarLog(
        estado,
        'crise',
        `Dia ${estado.dia}: Banco liquidado — os calotes do boom comeram o capital e ninguém veio salvá-lo. Cada poupança perdeu ${((1 - fator) * 100).toFixed(1).replace('.', ',')}% ($${Math.round(perda)} no total). Um novo banco poderá abrir depois do saneamento.`
      );
    }
    if (
      estado.resgateBancario &&
      estado.depositosBanco > 200 &&
      patrimonio < minimo &&
      estado.dia - (estado.ultimoDiaResgate ?? -999) >= R.banco.diasEntreResgates
    ) {
      const resgate = Math.round(estado.depositosBanco * R.banco.capitalAposResgate - patrimonio);
      estado.reservaBanco += resgate;
      estado.totalResgatesBanco = (estado.totalResgatesBanco ?? 0) + resgate;
      estado.ultimoDiaResgate = estado.dia;
      if (!estado.impressaoPorCanal) estado.impressaoPorCanal = { politica: 0, social: 0, contratos: 0, credito: 0, obras: 0 };
      estado.impressaoPorCanal.credito += resgate;
      adicionarLog(
        estado,
        'crise',
        `Dia ${estado.dia}: Banco insolvente — os calotes das empresas falidas comeram o capital. O Banco Central imprimiu $${resgate} para recapitalizá-lo (resgate). O dinheiro novo volta a circular pelo crédito.`
      );
    }
  }

  // (c) Juro de mercado: sobe quando o crédito disponível está quase todo emprestado e com inflação;
  //     cai quando sobra dinheiro parado no banco
  estado.creditoBancarioTotal = estado.empresas
    .filter((e) => e.ativa)
    .reduce((acc, e) => acc + e.dividaBanco, 0) + creditoCarros(estado);
  const livreParaEmprestar = capacidadeEmprestimo(estado);
  const utilizacao = estado.creditoBancarioTotal / Math.max(1, estado.creditoBancarioTotal + livreParaEmprestar);
  // Inflação do mês: preço médio deste mês contra o do mês anterior (registrado no IPCA logo abaixo)
  estado.precoComidaMesAnterior = Number(
    ((estado.precoComidaMesAnterior > 0 ? estado.precoComidaMesAnterior : precoComida) * 0.6 +
      estado.precoMedioComida * 0.4).toFixed(3)
  );
  // Juro do banco = Selic (custo do dinheiro) + spread. O spread sobe quando o banco já emprestou
  // quase tudo o que pode. A inflação entra pela Selic: quem reage a ela é o Banco Central.
  // Juro livre: sem Banco Central fixando preço do dinheiro, a taxa básica segue o juro natural da poupança
  if (estado.modoCopom === 'livre' && estado.juroNaturalMes !== undefined) {
    const alvoLivre = limitar(anualizarMes(Math.max(0.0003, estado.juroNaturalMes - R.banco.spreadBaseMes)), R.banco.selicMinPct, R.banco.selicMaxPct);
    estado.selicAnualPct = Number((estado.selicAnualPct * 0.5 + alvoLivre * 0.5).toFixed(2));
  }
  const selicMes = selicMensal(estado.selicAnualPct);
  const jurosAlvo = selicMes + R.banco.spreadBaseMes + R.banco.spreadUtilizacaoMes * utilizacao * utilizacao;
  estado.jurosEmprestimoMes = Number(
    limitar(
      estado.jurosEmprestimoMes * (1 - ritmo.suavizacaoJuros) + jurosAlvo * ritmo.suavizacaoJuros,
      Math.max(0.001, selicMes),
      // Teto do juro do banco: 15% a.m. ou a Selic + 5 p.p. ao mês, o que for maior
      Math.max(R.banco.tetoJuroMes, selicMes + R.banco.tetoJuroAcimaSelicMes)
    ).toFixed(4)
  );
  // Poupança (pass-through puro): sem taxa fixa sobre depósitos ociosos e sem piso artificial sobre a Selic.
  // No fechamento do mês, jurosPoupancaMes já reflete a taxa efetiva distribuída a partir do lucro operacional;
  // nas atualizações intermediárias (modo jogo), projeta com base no último lucro operacional fechado (0 se <= 0).
  if (!fechamentoMes) {
    const lucroUlt = estado.lucroOperacionalBancoMes ?? 0;
    if (!bancoEmp || lucroUlt <= 0 || estado.depositosBanco <= 0) {
      estado.jurosPoupancaMes = 0;
    } else {
      const fracRepasse = limitar(R.banco.poupanca.repasseLucroOperacional, 0, 1);
      const tetoTaxa = Math.max(0, estado.jurosEmprestimoMes * R.banco.poupanca.repasseMaximo);
      const taxaProjetada = (lucroUlt * fracRepasse) / Math.max(1, estado.depositosBanco);
      estado.jurosPoupancaMes = Number(Math.min(tetoTaxa, taxaProjetada).toFixed(5));
    }
  }
  calcularJuroNatural(estado, vivos);
}

// ─────────────────────────────────────────────────────────────────────────────
// MORADIA: casas são entidades com dono e moradores. Ninguém ganha casa do nada:
// quem já nasce no cenário recebe a sua; filhos moram com os pais e herdam; os demais
// compram de um construtor (artesão com recursos), alugam apartamento ou, no limite, montam uma tenda.
// ─────────────────────────────────────────────────────────────────────────────

export const NOMES_TIPO_CASA = [
  'Tenda de Lona',
  'Cabana de Madeira',
  'Casa de Alvenaria',
  'Mansão Nobre',
] as const;
export const NOME_PREDIO = 'Prédio de Apartamentos';
export function nomeDaCasa(casa: Casa): string {
  if (casa.publica === 'prefeitura') return 'Prefeitura';
  if (casa.publica === 'hospital') return 'Hospital Público';
  if (casa.publica === 'delegacia') return 'Delegacia';
  return casa.predio ? NOME_PREDIO : NOMES_TIPO_CASA[casa.nivel];
}

export function estadoTemPrefeitura(estado: EstadoSimulacao): boolean {
  const vivos = estado.cidadaos.filter((c) => c.vivo);
  return (
    estado.tamanhoClassePoliticaPct > 0 ||
    estado.metaFuncionalismoPct > 0 ||
    estado.aliquotaImposto > 0 ||
    !!estado.fiscal?.avancado ||
    estado.modoProgramaSocial !== 'desligado' ||
    estado.investimentoSaudePct > 0 ||
    estado.investimentoEducacaoPct > 0 ||
    estado.investimentoInfraPct > 0 ||
    (estado.policiaPct ?? 0) > 0 ||
    vivos.some((c) => c.cargo === 'Político' || c.cargo === 'Servidor Público') ||
    estado.empresas.some((e) => e.ativa && e.estatal)
  );
}

/** Mantém Prefeitura, Hospital Público e Delegacia sincronizados em `estado.casas` quando há política pública ativa. */
export function sincronizarPrediosPublicos(estado: EstadoSimulacao): void {
  const g = lerGrade(estado.mapa);
  const civ = locaisCivicos(g);
  const desejados: Record<'prefeitura' | 'hospital' | 'delegacia', { ativo: boolean; pos: { x: number; y: number } }> = {
    prefeitura: { ativo: estadoTemPrefeitura(estado), pos: civ.palacio },
    hospital: { ativo: estado.investimentoSaudePct > 0, pos: civ.saude },
    delegacia: { ativo: (estado.policiaPct ?? 0) > 0, pos: civ.delegacia },
  };
  let casas = estado.casas ? [...estado.casas] : [];
  let alterou = false;
  for (const tipo of ['prefeitura', 'hospital', 'delegacia'] as const) {
    const idx = casas.findIndex((h) => h.publica === tipo);
    const { ativo, pos } = desejados[tipo];
    if (ativo && idx < 0) {
      const id = estado.nextCasaId ?? 1;
      estado.nextCasaId = id + 1;
      casas.push({
        id,
        nivel: 2,
        predio: false,
        publica: tipo,
        x: pos.x,
        y: pos.y,
        donoId: null,
        moradoresIds: [],
        capacidade: 0,
        valor: 0,
        aVenda: false,
        preco: 0,
        aluguel: 0,
        construtorId: null,
        diaConstrucao: estado.dia,
      });
      alterou = true;
    } else if (!ativo && idx >= 0) {
      casas.splice(idx, 1);
      alterou = true;
    }
  }
  if (alterou || !estado.casas) estado.casas = casas;
}

/** Aluguel mensal de uma casa avulsa: ~8% do valor ao mês. */
function aluguelDaCasa(casa: Casa): number {
  return Math.max(1, Math.round(casa.valor * R.moradia.aluguelSobreValorMes));
}
/** Na sobrevivência a tenda sai em poucos dias (cada um no seu ritmo); no mundo pronto, só no último caso. */
/**
 * Barraca (tenda de lona) só existe no começo do modo sobrevivência, enquanto ninguém construiu casa de verdade.
 * Depois da primeira casa (e sempre no modo normal) quem fica sem teto aluga ou vai morar de favor.
 */
export function podeMontarTenda(estado: EstadoSimulacao): boolean {
  if (estado.modoJogo !== 'sobrevivencia' || estado.fimDasTendas) return false;
  if ((estado.casas ?? []).some((h) => !h.publica && (h.predio || h.nivel >= 1))) {
    estado.fimDasTendas = true;
    return false;
  }
  return true;
}

function diasAteTenda(estado: EstadoSimulacao, c: Cidadao): number {
  return estado.modoJogo === 'sobrevivencia' ? 2 + (c.id % 5) : R.moradia.diasAteTenda;
}

function escalaPrecoMoradia(estado: EstadoSimulacao): number {
  return limitar((estado.precoMedioComida || precoComidaRef()) / precoComidaRef(), 1, 30);
}

function novaCasa(
  estado: EstadoSimulacao,
  dados: Pick<Casa, 'nivel' | 'predio' | 'x' | 'y' | 'donoId'> & Partial<Casa>
): Casa {
  if (!estado.casas) estado.casas = [];
  const escala = escalaPrecoMoradia(estado);
  const valor = Math.round((dados.predio ? R.moradia.valorBasePredio : R.moradia.valorBaseCasa[dados.nivel]) * escala);
  const casa: Casa = {
    id: estado.nextCasaId ?? 1,
    moradoresIds: [],
    capacidade: dados.predio ? R.moradia.capacidadePredio : 1,
    valor,
    aVenda: false,
    preco: 0,
    aluguel: dados.predio ? Math.round(R.moradia.aluguelBasePredio * escala) : 0,
    construtorId: null,
    diaConstrucao: estado.dia,
    ...dados,
  };
  estado.nextCasaId = casa.id + 1;
  estado.casas.push(casa);
  return casa;
}

// Distâncias mínimas entre moradias/empresas (em células da grade do mapa)
const DIST_MIN_CASA = 4;
const DIST_MIN_BARRACO = 2.5;

function ehBarracoCasa(h: Casa): boolean {
  return !h.predio && h.nivel === 0 && !!h.autoconstruida;
}

/** Marca no mapa de ocupação todas as células cujo centro está a menos de distMin de (px, py) [0..1]. */
function marcarOcupado(
  ocupado: Uint8Array,
  cols: number,
  rows: number,
  px: number,
  py: number,
  distMin: number
): void {
  const fx = px * cols;
  const fy = py * rows;
  const rCel = Math.ceil(distMin);
  const d2Max = distMin * distMin;
  const y0 = Math.max(0, Math.floor(fy - rCel));
  const y1 = Math.min(rows - 1, Math.floor(fy + rCel));
  const x0 = Math.max(0, Math.floor(fx - rCel));
  const x1 = Math.min(cols - 1, Math.floor(fx + rCel));
  for (let ty = y0; ty <= y1; ty++) {
    const dy = ty + 0.5 - fy;
    const dy2 = dy * dy;
    const off = ty * cols;
    for (let tx = x0; tx <= x1; tx++) {
      const dx = tx + 0.5 - fx;
      if (dx * dx + dy2 < d2Max) ocupado[off + tx] = 1;
    }
  }
}

/** Marca a praça central como ocupada (mesma regra elíptica usada na fundação). */
function marcarPracaCentral(ocupado: Uint8Array, cols: number, rows: number): void {
  const x0 = Math.max(0, Math.floor((0.5 - 0.08) * cols));
  const x1 = Math.min(cols - 1, Math.ceil((0.5 + 0.08) * cols));
  const y0 = Math.max(0, Math.floor((0.5 - 0.08 / 1.2) * rows));
  const y1 = Math.min(rows - 1, Math.ceil((0.5 + 0.08 / 1.2) * rows));
  for (let ty = y0; ty <= y1; ty++) {
    const ny = (ty + 0.5) / rows;
    const off = ty * cols;
    for (let tx = x0; tx <= x1; tx++) {
      const nx = (tx + 0.5) / cols;
      if (Math.hypot(nx - 0.5, (ny - 0.5) * 1.2) < 0.08) ocupado[off + tx] = 1;
    }
  }
}

/** Monta a grade de ocupação em O((casas + empresas) * distMin²). */
function montarGradeOcupacao(
  cols: number,
  rows: number,
  casas: { x: number; y: number }[],
  empresasAtivas: { x: number; y: number }[],
  distMin: number,
  buffer?: Uint8Array
): Uint8Array {
  const ocupado = buffer ?? new Uint8Array(cols * rows);
  if (buffer) ocupado.fill(0);
  marcarPracaCentral(ocupado, cols, rows);
  for (const h of casas) marcarOcupado(ocupado, cols, rows, h.x, h.y, distMin);
  for (const e of empresasAtivas) marcarOcupado(ocupado, cols, rows, e.x, e.y, distMin);
  return ocupado;
}

/** Varre anéis crescentes de Chebyshev a partir de base e escolhe uma célula livre aleatória no primeiro anel disponível. */
function buscarEmAneis(
  g: GradeMundo,
  ocupado: Uint8Array,
  base: { x: number; y: number },
  raioMax: number,
  terrenoOk: (idx: number) => boolean
): { x: number; y: number } | null {
  const { cols, rows } = g;
  const cx0 = Math.min(cols - 1, Math.max(0, Math.floor(base.x * cols)));
  const cy0 = Math.min(rows - 1, Math.max(0, Math.floor(base.y * rows)));
  const candidatas: number[] = [];
  for (let r = 0; r <= raioMax; r++) {
    if (r === 0) {
      const idx = cy0 * cols + cx0;
      if (!ocupado[idx] && terrenoOk(idx)) candidatas.push(idx);
    } else {
      const yTop = cy0 - r;
      const yBot = cy0 + r;
      const xLeft = cx0 - r;
      const xRight = cx0 + r;
      const xIni = Math.max(0, xLeft);
      const xFim = Math.min(cols - 1, xRight);
      if (yTop >= 0 && yTop < rows) {
        const off = yTop * cols;
        for (let tx = xIni; tx <= xFim; tx++) {
          const idx = off + tx;
          if (!ocupado[idx] && terrenoOk(idx)) candidatas.push(idx);
        }
      }
      if (yBot >= 0 && yBot < rows) {
        const off = yBot * cols;
        for (let tx = xIni; tx <= xFim; tx++) {
          const idx = off + tx;
          if (!ocupado[idx] && terrenoOk(idx)) candidatas.push(idx);
        }
      }
      const yIni = Math.max(0, yTop + 1);
      const yFim = Math.min(rows - 1, yBot - 1);
      if (xLeft >= 0 && xLeft < cols) {
        for (let ty = yIni; ty <= yFim; ty++) {
          const idx = ty * cols + xLeft;
          if (!ocupado[idx] && terrenoOk(idx)) candidatas.push(idx);
        }
      }
      if (xRight >= 0 && xRight < cols) {
        for (let ty = yIni; ty <= yFim; ty++) {
          const idx = ty * cols + xRight;
          if (!ocupado[idx] && terrenoOk(idx)) candidatas.push(idx);
        }
      }
    }
    if (candidatas.length > 0) {
      const esc = candidatas[Math.floor(aleatorio() * candidatas.length)];
      const tx = esc % cols;
      const ty = Math.floor(esc / cols);
      // Pequeno desvio aleatório (±0,3 célula), mantendo o ponto dentro da célula escolhida
      return {
        x: (tx + 0.5 + (aleatorio() - 0.5) * 0.6) / cols,
        y: (ty + 0.5 + (aleatorio() - 0.5) * 0.6) / rows,
      };
    }
  }
  return null;
}

/** Fallback legado (10 sorteios + noTerreno), usado só se o mapa inteiro estiver lotado até distMin = 1,5. */
function posicaoNovaCasaLegada(
  estado: EstadoSimulacao,
  base: { x: number; y: number },
  casas: { x: number; y: number }[],
  empresasAtivas: { x: number; y: number }[],
  denso: boolean
): { x: number; y: number } {
  let melhor = { x: base.x, y: base.y };
  let melhorD = -1;
  const f = denso ? 0.3 : 1;
  for (let t = 0; t < 10; t++) {
    const x = limitar(base.x + (aleatorio() - 0.5) * 0.12 * f, 0.1, 0.9);
    const y = limitar(base.y + (aleatorio() - 0.5) * 0.1 * f, 0.1, 0.9);
    let d = Math.hypot(x - 0.5, (y - 0.5) * 1.2) < 0.08 ? 0 : 1;
    for (const o of casas) d = Math.min(d, Math.hypot(x - o.x, y - o.y));
    for (const e of empresasAtivas) d = Math.min(d, Math.hypot(x - e.x, y - e.y) * 0.8);
    if (d > melhorD) {
      melhorD = d;
      melhor = { x, y };
    }
  }
  return noTerreno(estado, melhor);
}

/** Encontra posição livre em anéis (primeiro grama, depois clareira em areia/floresta, reduzindo distMin até 1,5). */
function acharPosicaoCasa(
  estado: EstadoSimulacao,
  g: GradeMundo,
  base: { x: number; y: number },
  casas: { x: number; y: number }[],
  empresasAtivas: { x: number; y: number }[],
  denso: boolean,
  gradeInicial?: Uint8Array,
  bufferFallback?: Uint8Array
): { x: number; y: number } {
  const RAIO_BUSCA_MAX = Math.max(g.cols, g.rows);
  const valida = mapaDeLugar(g, 'casa');
  const ehGramaValida = (idx: number) => valida.alvo[idx] === idx;
  const ehClareira = (idx: number) => {
    const t = g.terreno[idx];
    return t === T.GRAMA || t === T.AREIA || t === T.FLORESTA;
  };
  const distInicial = denso ? DIST_MIN_BARRACO : DIST_MIN_CASA;
  const distancias: number[] = [];
  for (let d = distInicial; d > 1.5; d -= 1) distancias.push(d);
  distancias.push(1.5);

  let buf = bufferFallback;
  for (let i = 0; i < distancias.length; i++) {
    const d = distancias[i];
    const ocupado =
      i === 0 && gradeInicial
        ? gradeInicial
        : (buf = montarGradeOcupacao(g.cols, g.rows, casas, empresasAtivas, d, buf));
    const emGrama = buscarEmAneis(g, ocupado, base, RAIO_BUSCA_MAX, ehGramaValida);
    if (emGrama) return emGrama;
    const emClareira = buscarEmAneis(g, ocupado, base, RAIO_BUSCA_MAX, ehClareira);
    if (emClareira) return emClareira;
  }
  return posicaoNovaCasaLegada(estado, base, casas, empresasAtivas, denso);
}

function posicaoNovaCasa(estado: EstadoSimulacao, ref?: { x: number; y: number }, denso = false): { x: number; y: number } {
  const g = lerGrade(estado.mapa);
  const casas = estado.casas ?? [];
  const barracos = denso ? casas.filter(ehBarracoCasa) : [];
  const base =
    ref ??
    (denso && barracos.length >= 3 && aleatorio() < 0.7
      ? pick(barracos)
      : casas.length > 0
        ? pick(casas)
        : { x: 0.5, y: 0.5 });
  const empresasAtivas = estado.empresas.filter((e) => e.ativa);
  return acharPosicaoCasa(estado, g, base, casas, empresasAtivas, denso);
}

/**
 * Migração única para saves antigos: percorre as casas por ordem de id e recoloca
 * qualquer uma que esteja a menos de distMin de uma casa anterior ou empresa ativa,
 * atualizando homeX/homeY de todos os moradores. Devolve quantas casas foram movidas.
 */
export function espalharCasasSobrepostas(estado: EstadoSimulacao): number {
  if (estado.casasEspalhadas) return 0;
  const casas = estado.casas ?? [];
  if (casas.length === 0) {
    estado.casasEspalhadas = true;
    return 0;
  }
  const g = lerGrade(estado.mapa);
  const { cols, rows } = g;
  const empresasAtivas = estado.empresas.filter((e) => e.ativa);
  const cidadaosPorId = new Map<number, Cidadao>(estado.cidadaos.map((c) => [c.id, c]));
  const ordenadas = [...casas].sort((a, b) => a.id - b.id);

  // Grades incrementais para evitar remontar a cada casa quando a distância padrão já tem vaga
  const ocupadoCasa = montarGradeOcupacao(cols, rows, [], empresasAtivas, DIST_MIN_CASA);
  const ocupadoBarraco = montarGradeOcupacao(cols, rows, [], empresasAtivas, DIST_MIN_BARRACO);
  const bufferFallback = new Uint8Array(cols * rows);

  const fixas: Casa[] = [];
  let movidas = 0;

  for (const h of ordenadas) {
    if (h.publica) {
      fixas.push(h);
      continue;
    }
    const denso = ehBarracoCasa(h);
    const distMin = denso ? DIST_MIN_BARRACO : DIST_MIN_CASA;
    const d2Min = distMin * distMin;
    let sobreposta = false;
    for (const o of fixas) {
      const dx = (h.x - o.x) * cols;
      const dy = (h.y - o.y) * rows;
      if (dx * dx + dy * dy < d2Min) {
        sobreposta = true;
        break;
      }
    }
    if (!sobreposta) {
      for (const e of empresasAtivas) {
        const dx = (h.x - e.x) * cols;
        const dy = (h.y - e.y) * rows;
        if (dx * dx + dy * dy < d2Min) {
          sobreposta = true;
          break;
        }
      }
    }
    if (sobreposta) {
      const novo = acharPosicaoCasa(
        estado,
        g,
        { x: h.x, y: h.y },
        fixas,
        empresasAtivas,
        denso,
        denso ? ocupadoBarraco : ocupadoCasa,
        bufferFallback
      );
      h.x = novo.x;
      h.y = novo.y;
      for (const mid of h.moradoresIds) {
        const c = cidadaosPorId.get(mid);
        if (!c) continue;
        c.homeX = h.x;
        c.homeY = h.y;
      }
      movidas++;
    }
    fixas.push(h);
    marcarOcupado(ocupadoCasa, cols, rows, h.x, h.y, DIST_MIN_CASA);
    marcarOcupado(ocupadoBarraco, cols, rows, h.x, h.y, DIST_MIN_BARRACO);
  }

  estado.casasEspalhadas = true;
  return movidas;
}

function sairDaCasa(c: Cidadao, porId: Map<number, Casa>): void {
  if (c.casaId == null) return;
  const velha = porId.get(c.casaId);
  if (velha) velha.moradoresIds = velha.moradoresIds.filter((id) => id !== c.id);
  c.casaId = null;
}

function mudarPara(c: Cidadao, casa: Casa, porId: Map<number, Casa>): void {
  sairDaCasa(c, porId);
  c.casaId = casa.id;
  c.diasSemCasa = 0;
  if (!casa.moradoresIds.includes(c.id)) casa.moradoresIds.push(c.id);
  c.nivelCasa = casa.nivel;
  c.homeX = casa.x;
  c.homeY = casa.y;
}

/** Resultado de uma realocação por mudança do terreno. */
export interface ResultadoRealocacao {
  casas: number;
  empresas: number;
  lazer: number;
  cidadaos: number;
}

/**
 * Depois que o terreno muda (edição do mapa): casas, empresas, casas de lazer e moradores que ficaram em cima de
 * água, montanha, pico ou floresta vão para a célula válida mais próxima. Quem já está em lugar válido não se mexe.
 * Os mobs voltam para casa (as rotas são refeitas no próximo dia).
 */
export function realocarSobreTerreno(estado: EstadoSimulacao): ResultadoRealocacao {
  const g = lerGrade(estado.mapa);
  const res: ResultadoRealocacao = { casas: 0, empresas: 0, lazer: 0, cidadaos: 0 };
  let n = 0;
  const valida = mapaDeLugar(g, 'casa');
  const CAP_POR_CELULA = 2;
  const ocupacao = new Map<number, number>();
  const celulaDe = (o: { x: number; y: number }): number => {
    const tx = Math.min(g.cols - 1, Math.max(0, Math.floor(o.x * g.cols)));
    const ty = Math.min(g.rows - 1, Math.max(0, Math.floor(o.y * g.rows)));
    return ty * g.cols + tx;
  };
  const marcar = (i: number) => ocupacao.set(i, (ocupacao.get(i) ?? 0) + 1);
  // Quem já está em lugar válido ocupa a célula dele
  for (const h of estado.casas ?? []) if (lugarValido(g, h.x, h.y, 'casa')) marcar(celulaDe(h));
  for (const e of estado.empresas) if (e.ativa && lugarValido(g, e.x, e.y, 'casa')) marcar(celulaDe(e));
  const maxR = Math.max(g.cols, g.rows);
  /** Leva para a célula válida mais próxima que ainda tenha lugar, espalhando quem sai da mesma área. */
  const mover = (o: { x: number; y: number }): boolean => {
    if (lugarValido(g, o.x, o.y, 'casa')) return false;
    const i0 = celulaDe(o);
    const tx0 = i0 % g.cols;
    const ty0 = Math.floor(i0 / g.cols);
    let melhor = -1;
    for (let r = 0; r <= maxR && melhor < 0; r++) {
      let melhorD = Infinity;
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (Math.max(Math.abs(ox), Math.abs(oy)) !== r) continue;
          const tx = tx0 + ox;
          const ty = ty0 + oy;
          if (tx < 0 || ty < 0 || tx >= g.cols || ty >= g.rows) continue;
          const i = ty * g.cols + tx;
          if (valida.alvo[i] !== i || (ocupacao.get(i) ?? 0) >= CAP_POR_CELULA) continue;
          const d = ox * ox + oy * oy;
          if (d < melhorD) {
            melhorD = d;
            melhor = i;
          }
        }
      }
    }
    if (melhor < 0) {
      const p = ajustarAoTerreno(g, o.x, o.y, 'casa');
      o.x = p.x;
      o.y = p.y;
      return true;
    }
    marcar(melhor);
    const tx = melhor % g.cols;
    const ty = Math.floor(melhor / g.cols);
    const jx = (((n * 3) % 5) - 2) * 0.12;
    const jy = (((n * 2) % 5) - 2) * 0.1;
    n++;
    o.x = (tx + 0.5 + jx) / g.cols;
    o.y = (ty + 0.5 + jy) / g.rows;
    return true;
  };
  const casasPorId = new Map<number, Casa>();
  for (const h of estado.casas ?? []) {
    casasPorId.set(h.id, h);
    if (mover(h)) res.casas++;
  }
  for (const e of estado.empresas) {
    if (e.ativa && mover(e)) {
      if (e.setor === 'bar' || e.setor === 'teatro' || e.setor === 'jornal' || e.setor === 'radio') res.lazer++;
      else res.empresas++;
    }
  }
  for (const c of estado.cidadaos) {
    if (!c.vivo) continue;
    const casa = c.casaId != null ? casasPorId.get(c.casaId) : undefined;
    const casaDele = { x: c.homeX, y: c.homeY };
    const mudou = casa ? (c.homeX !== casa.x || c.homeY !== casa.y) : mover(casaDele);
    if (casa) {
      c.homeX = casa.x;
      c.homeY = casa.y;
    } else {
      c.homeX = casaDele.x;
      c.homeY = casaDele.y;
    }
    // O mob volta para casa
    if (mudou || !lugarValido(g, c.x, c.y, 'casa') || !lugarValido(g, c.targetX, c.targetY, 'casa')) {
      c.x = c.targetX = c.homeX;
      c.y = c.targetY = c.homeY;
      if (mudou) res.cidadaos++;
    }
  }
  const total = res.casas + res.empresas + res.lazer;
  if (total > 0 || res.cidadaos > 0) {
    adicionarLog(
      estado,
      'construcao',
      `Dia ${estado.dia}: obras no terreno deslocaram ${res.casas} casas, ${res.empresas} empresas e ${res.lazer} casas de lazer para terra firme.`
    );
  }
  return res;
}

/** Quem já existe quando o mapa começa recebe casa: adultos a sua própria, crianças a dos pais. */
export function criarMoradiaInicial(estado: EstadoSimulacao): void {
  estado.casas = [];
  estado.nextCasaId = 1;
  const porId = new Map<number, Casa>();
  const vivos = estado.cidadaos.filter((c) => c.vivo);
  const adultos = vivos.filter((c) => c.idadeDias >= 18 * 365);
  // Uma única mansão no começo: a do dono de empresa mais rico. Os outros ricos moram em casa de alvenaria
  // e ninguém começa em barraca (cabana de madeira para os mais pobres).
  const donos = new Set(estado.empresas.filter((e) => e.ativa && !e.estatal).map((e) => e.donoId));
  const dono = adultos
    .filter((c) => donos.has(c.id))
    .sort((a, b) => b.dinheiro + (b.poupanca || 0) - (a.dinheiro + (a.poupanca || 0)))[0];
  for (const c of adultos) {
    const ordem = ORDEM_TIERS[c.tier];
    const nivel: NivelCasa = c === dono ? 3 : ordem <= 1 ? 1 : 2;
    const casa = novaCasa(estado, { nivel, predio: false, x: c.homeX, y: c.homeY, donoId: c.id, diaConstrucao: -3650 });
    porId.set(casa.id, casa);
    mudarPara(c, casa, porId);
  }
  for (const c of vivos) {
    if (c.casaId != null) continue;
    const pai = vivos.find((p) => p.id === c.maeId) ?? vivos.find((p) => p.id === c.paiId);
    if (pai && pai.casaId != null) mudarPara(c, porId.get(pai.casaId)!, porId);
  }
}

function moradiaHerdeiros(falecidoDono: number, estado: EstadoSimulacao, vivosPorId: Map<number, Cidadao>): Cidadao[] {
  const f = estado.cidadaos.find((x) => x.id === falecidoDono);
  if (!f) return [];
  const filhos = f.filhosIds.map((id) => vivosPorId.get(id)).filter((x): x is Cidadao => !!x);
  if (filhos.length > 0) {
    return filhos.sort((a, b) => b.idadeDias - a.idadeDias);
  }
  const pais = [f.paiId, f.maeId].map((id) => (id != null ? vivosPorId.get(id) : undefined)).filter((x): x is Cidadao => !!x);
  if (pais.length > 0) return pais;
  const irmaos: Cidadao[] = [];
  for (const pid of [f.paiId, f.maeId]) {
    const pai = pid != null ? estado.cidadaos.find((x) => x.id === pid) : undefined;
    if (pai) for (const fid of pai.filhosIds) if (fid !== f.id) { const ir = vivosPorId.get(fid); if (ir) irmaos.push(ir); }
  }
  return irmaos;
}

function pagarPorImovel(
  estado: EstadoSimulacao,
  comprador: Cidadao,
  valor: number,
  vendedor: Cidadao | undefined,
  taxaImposto: number,
  construtora?: Empresa
): void {
  comprador.dinheiro -= valor;
  comprador.totalGasto += valor;
  const imp = valor - valor / (1 + taxaImposto);
  if (vendedor) {
    vendedor.dinheiro += valor - imp;
    vendedor.totalGanho += valor - imp;
    receberImposto(estado, 'consumo', imp);
  } else if (construtora) {
    // casa nova vendida pela construtora: o dinheiro entra no caixa da empresa
    construtora.caixa += valor - imp;
    construtora.receitaCiclo += valor - imp;
    receberImposto(estado, 'consumo', imp);
  } else {
    estado.caixaGoverno += valor; // herança vacante: o Estado vende e embolsa
    estado.arrecadacaoCiclo += valor;
  }
}

/** Construtora (ativa) que ainda é dona do imóvel; se ela fechou, o imóvel passa ao Estado. */
function construtoraDaCasa(estado: EstadoSimulacao, casa: Casa): Empresa | undefined {
  if (casa.empresaId == null) return undefined;
  const e = estado.empresas.find((x) => x.id === casa.empresaId);
  if (e && e.ativa) return e;
  casa.empresaId = null;
  return undefined;
}

export function processarMoradia(estado: EstadoSimulacao, avgPrice: number, taxaImposto: number): void {
  if (!estado.casas) criarMoradiaInicial(estado);
  const casas = estado.casas!;
  const porId = new Map<number, Casa>(casas.map((h) => [h.id, h]));
  const vivos = estado.cidadaos.filter((c) => c.vivo);
  const vivosPorId = new Map<number, Cidadao>(vivos.map((c) => [c.id, c]));
  const folga = avgPrice * R.moradia.diasComidaDeFolga;
  const escala = escalaPrecoMoradia(estado);

  // 1. Moradores mortos saem; casas cujo dono morreu vão para os herdeiros
  for (const casa of casas) {
    if (casa.publica) {
      casa.moradoresIds = [];
      casa.aVenda = false;
      casa.paraAlugar = false;
      continue;
    }
    casa.moradoresIds = casa.moradoresIds.filter((id) => vivosPorId.get(id)?.casaId === casa.id);
    if (casa.donoId !== null && !vivosPorId.has(casa.donoId)) {
      const herdeiros = moradiaHerdeiros(casa.donoId, estado, vivosPorId);
      const moradorAdulto = casa.moradoresIds
        .map((id) => vivosPorId.get(id)!)
        .find((m) => herdeiros.some((h) => h.id === m.id));
      const sucessor =
        moradorAdulto ?? herdeiros.find((h) => h.idadeDias >= 18 * 365 && h.casaId == null) ?? herdeiros[0];
      if (sucessor) {
        casa.donoId = sucessor.id;
        casa.aVenda = false;
        if (!casa.predio && sucessor.casaId == null && sucessor.idadeDias >= 16 * 365) mudarPara(sucessor, casa, porId);
        if (!casa.predio && casa.moradoresIds.length === 0) {
          casa.aVenda = true; // herdeiro já tem casa: coloca a herdada à venda
          casa.preco = Math.round(casa.valor * R.moradia.precoVendaSobreValor);
        }
      } else {
        casa.donoId = null;
        if (!casa.predio && casa.moradoresIds.length === 0) {
          casa.aVenda = true;
          casa.preco = Math.round(casa.valor * R.moradia.precoHerancaVacanteSobreValor);
        }
      }
    }
  }

  // 1b. Mercado de imóveis: casa vazia que não vende baixa o preço todo mês; depois de 2 meses o dono
  // (ou o Estado, se for herança vacante) também aceita alugar, e o aluguel cai se ninguém aparecer.
  for (const casa of casas) {
    if (casa.publica || casa.predio) continue;
    const vazia = casa.moradoresIds.length === 0;
    if (!vazia || (!casa.aVenda && !casa.paraAlugar)) {
      casa.diasAVenda = 0;
      continue;
    }
    casa.diasAVenda = (casa.diasAVenda ?? 0) + 1;
    if (casa.diasAVenda % 30 !== 0) continue;
    if (casa.aVenda) {
      const piso = casa.valor * (casa.donoId === null && casa.empresaId == null ? R.moradia.pisoPrecoSemDono : R.moradia.pisoPrecoComDono);
      casa.preco = Math.max(Math.round(piso), Math.round(casa.preco * R.moradia.descontoMensalSemComprador));
    }
    if (!casa.paraAlugar && casa.diasAVenda >= R.moradia.diasAVendaAteAlugar && casa.nivel > 0) {
      casa.paraAlugar = true;
      casa.aluguel = aluguelDaCasa(casa);
      const dono = casa.donoId !== null ? vivosPorId.get(casa.donoId) : undefined;
      if (dono) dono.ultimaAcao = `Sem comprador há ${casa.diasAVenda} dias: pôs ${nomeDaCasa(casa)} também para alugar ($${casa.aluguel}/mês)`;
    } else if (casa.paraAlugar && casa.diasAVenda >= R.moradia.diasAteBaixarAluguel) {
      casa.aluguel = Math.max(Math.round(aluguelDaCasa(casa) * R.moradia.pisoAluguelSobreNormal), Math.round(casa.aluguel * R.moradia.descontoMensalAluguelVago));
    }
  }

  // 2. Aluguel mensal dos apartamentos e das casas alugadas (adultos pagam ao dono)
  if (estado.dia % 30 === 0) {
    for (const casa of casas) {
      if (casa.publica || (!casa.predio && !casa.paraAlugar)) continue;
      const dono = casa.donoId !== null ? vivosPorId.get(casa.donoId) : undefined;
      for (const id of casa.moradoresIds) {
        const m = vivosPorId.get(id);
        if (!m || m.idadeDias < 18 * 365 || m.id === casa.donoId) continue;
        if (m.dinheiro < casa.aluguel) sacarPoupanca(estado, m, casa.aluguel - m.dinheiro);
        const pago = Math.max(0, Math.min(casa.aluguel, m.dinheiro));
        m.dinheiro -= pago;
        m.totalGasto += pago;
        registrarGasto(estado, 'moradia', pago);
        const construtora = dono ? undefined : construtoraDaCasa(estado, casa);
        if (dono) {
          dono.dinheiro += pago;
          dono.totalGanho += pago;
        } else if (construtora) {
          construtora.caixa += pago;
          construtora.receitaCiclo += pago;
        } else estado.caixaGoverno += pago;
      }
    }
  }

  // 3. Quem não tem casa (ou ainda mora com os pais) tenta comprar, alugar ou, em último caso, montar uma tenda
  const aVenda = () => casas.filter((h) => !h.publica && h.aVenda && !h.predio && h.moradoresIds.length === 0);
  // Imóvel para alugar que cabe no bolso (3 meses de folga): a casa avulsa vazia vem antes do apartamento
  const acharAluguel = (c: Cidadao, disp: number): Casa | undefined => {
    // Cabe no bolso: tem 2 meses guardados ou a renda do mês paga 4 aluguéis
    const renda = rendaMensalCidadao(c);
    const cabe = (h: Casa, folgaMeses: number) => disp >= h.aluguel * folgaMeses || renda >= h.aluguel * (folgaMeses + 2);
    const opcoes = casas.filter(
      (h) =>
        !h.publica &&
        h.donoId !== c.id &&
        cabe(h, 2) &&
        (h.predio ? h.moradoresIds.length < h.capacidade : h.paraAlugar && h.moradoresIds.length === 0)
    );
    if (opcoes.length === 0) return undefined;
    const casasAvulsas = opcoes.filter((h) => !h.predio && cabe(h, 4));
    const lista = casasAvulsas.length > 0 ? casasAvulsas : opcoes;
    return lista.sort((a, b) => a.aluguel - b.aluguel)[0];
  };
  const alugar = (c: Cidadao, h: Casa, txt: string): void => {
    mudarPara(c, h, porId);
    if (!h.predio) h.aVenda = false;
    c.ultimaAcao = `${txt} ${h.predio ? 'um apartamento' : nomeDaCasa(h)} ($${h.aluguel}/mês)`;
  };
  const barracosVazios: Casa[] = [];
  const tendaLiberada = podeMontarTenda(estado);
  /**
   * Sem barraca: aluga o que houver de mais barato (mesmo apertado) ou vai morar de favor com a família
   * (pais, filhos, irmãos) ou com uma família da vila que tenha espaço. Devolve false se não achou nada.
   */
  const abrigar = (c: Cidadao, atual: Casa | undefined): boolean => {
    const disp = c.dinheiro + (c.poupanca || 0);
    const renda = rendaMensalCidadao(c);
    const aluguel = casas
      .filter(
        (h) =>
          !h.publica &&
          h.donoId !== c.id &&
          h !== atual &&
          (disp >= h.aluguel || renda >= h.aluguel * 1.5) &&
          (h.predio ? h.moradoresIds.length < h.capacidade : h.paraAlugar && h.moradoresIds.length === 0)
      )
      .sort((a, b) => a.aluguel - b.aluguel)[0];
    if (aluguel) {
      alugar(c, aluguel, 'Sem casa: alugou');
      return true;
    }
    if (atual && !(atual.autoconstruida && atual.nivel === 0)) return false; // já mora de favor: fica onde está
    const parentes = [c.maeId, c.paiId, ...(c.filhosIds ?? [])]
      .map((id) => (id != null ? vivosPorId.get(id) : undefined))
      .map((p) => (p && p.casaId != null ? porId.get(p.casaId) : undefined))
      .filter((h): h is Casa => !!h && !h.publica && !h.predio && h !== atual && !(h.autoconstruida && h.nivel === 0));
    const familia = parentes.find((h) => h.moradoresIds.length < 6);
    const acolhe =
      familia ??
      casas
        .filter((h) => !h.publica && !h.predio && h !== atual && h.nivel >= 1 && h.moradoresIds.length > 0 && h.moradoresIds.length < 5)
        .sort((a, b) => a.moradoresIds.length - b.moradoresIds.length)[0];
    if (!acolhe) return false;
    mudarPara(c, acolhe, porId);
    c.ultimaAcao = familia ? 'Sem casa: foi morar com a família' : 'Sem casa: foi acolhido por uma família da vila';
    return true;
  };
  for (const c of vivos) {
    const atual = c.casaId != null ? porId.get(c.casaId) : undefined;
    if (c.casaId != null && !atual) c.casaId = null;
    const adulto = c.idadeDias >= 18 * 365;

    if (!adulto) {
      // acabou o tempo das barracas: criança que mora numa vai para a casa de um dos pais ou de uma família da vila
      if (!tendaLiberada && atual && atual.autoconstruida && atual.nivel === 0) {
        const casaPais = [c.maeId, c.paiId]
          .map((id) => (id != null ? vivosPorId.get(id) : undefined))
          .map((p) => (p && p.casaId != null ? porId.get(p.casaId) : undefined))
          .find((h): h is Casa => !!h && !h.publica && !(h.autoconstruida && h.nivel === 0));
        const destino =
          casaPais ??
          casas
            .filter((h) => !h.publica && !h.predio && h.nivel >= 1 && h.moradoresIds.length > 0 && h.moradoresIds.length < 5)
            .sort((a, b) => a.moradoresIds.length - b.moradoresIds.length)[0];
        if (destino) {
          mudarPara(c, destino, porId);
          if (atual.moradoresIds.length === 0) barracosVazios.push(atual);
        }
        continue;
      }
      if (c.casaId == null) {
        const parenteCasa = [c.maeId, c.paiId]
          .map((id) => (id != null ? vivosPorId.get(id) : undefined))
          .map((p) => (p && p.casaId != null ? porId.get(p.casaId) : undefined))
          .find((h): h is Casa => !!h && !h.publica);
        if (parenteCasa) mudarPara(c, parenteCasa, porId);
        else {
          // Órfão ou sem parentes no mapa: é acolhido por uma família da vila
          const acolhedoras = casas.filter((h) => !h.publica && !h.predio && h.moradoresIds.length > 0 && h.moradoresIds.length < 5);
          if (acolhedoras.length > 0) mudarPara(c, pick(acolhedoras), porId);
        }
      }
      continue;
    }

    // Já tem casa própria: só mantém coordenadas e nível em dia.
    // Quem mora em barraco/tenda e juntou dinheiro troca por uma casa à venda ou alugada.
    if (atual && atual.donoId === c.id) {
      c.homeX = atual.x;
      c.homeY = atual.y;
      c.nivelCasa = atual.nivel;
      if (atual.autoconstruida && atual.nivel === 0 && (!tendaLiberada || aleatorio() < 0.15)) {
        const dispB = c.dinheiro + (c.poupanca || 0);
        const orcB = dispB * R.moradia.fracaoPatrimonioNaCompra - folga;
        const compra = aVenda()
          .filter((h) => h.donoId !== c.id && h.preco <= orcB)
          .sort((a, b) => b.preco - a.preco)[0];
        if (compra) {
          if (c.dinheiro < compra.preco + folga) sacarPoupanca(estado, c, compra.preco + folga - c.dinheiro);
          if (c.dinheiro >= compra.preco) {
            pagarPorImovel(estado, c, compra.preco, compra.donoId !== null ? vivosPorId.get(compra.donoId) : undefined, taxaImposto, construtoraDaCasa(estado, compra));
            compra.donoId = c.id;
            compra.empresaId = null;
            compra.aVenda = false;
            compra.paraAlugar = false;
            mudarPara(c, compra, porId);
            c.ultimaAcao = `Saiu do barraco: comprou ${nomeDaCasa(compra)} ($${compra.preco})`;
            if (atual.moradoresIds.length === 0) barracosVazios.push(atual);
            continue;
          }
        }
        const casaAlugada = acharAluguel(c, dispB);
        if (casaAlugada && !casaAlugada.predio) {
          alugar(c, casaAlugada, 'Saiu do barraco: alugou');
          if (atual.moradoresIds.length === 0) barracosVazios.push(atual);
        } else if (!tendaLiberada) {
          // acabou o tempo das barracas: ninguém ergue casa sozinho, aluga ou vai morar com a família
          if (abrigar(c, atual) && atual.moradoresIds.length === 0) barracosVazios.push(atual);
        }
      }
      continue;
    }

    // Mora de favor (pais) / aluguel / sem teto: procura imóvel à venda
    const disp = c.dinheiro + (c.poupanca || 0);
    const deAluguel = !!atual && (atual.predio || !!atual.paraAlugar) && atual.donoId !== c.id;
    const querMudar = !atual || (deAluguel ? disp > R.moradia.compraSeSobramAlugueis * atual!.aluguel + R.moradia.compraSeSobramCasas * R.moradia.valorBaseCasa[1] * escala : true);
    if (atual) {
      c.homeX = atual.x;
      c.homeY = atual.y;
      c.nivelCasa = atual.nivel;
    }
    // Casa dos pais lotada ou adulto que não sai de casa: depois de um tempo ergue um barraco (favela) ou aluga apartamento
    const deFavor = !!atual && !deAluguel && !atual.predio && atual.donoId !== c.id;
    // morador (não dono) de barraca depois que elas acabaram: sai dela já
    if (deFavor && !tendaLiberada && atual!.autoconstruida && atual!.nivel === 0) {
      if (abrigar(c, atual) && atual!.moradoresIds.length === 0) barracosVazios.push(atual!);
      continue;
    }
    const lotada = deFavor && atual!.moradoresIds.length >= 4;
    if (deFavor) {
      c.diasSemCasa = (c.diasSemCasa ?? 0) + 1;
      const espera = lotada ? 20 : c.idadeDias >= 24 * 365 ? 90 : 100000;
      const apto2 = acharAluguel(c, disp);
      if (c.diasSemCasa >= espera && apto2 && aleatorio() < 0.5) {
        alugar(c, apto2, 'Saiu da casa dos pais e alugou');
        continue;
      }
      if (c.diasSemCasa >= espera && !tendaLiberada) {
        // sem barraca: aluga se der; senão continua com a família
        if (abrigar(c, atual)) continue;
      } else if (c.diasSemCasa >= espera) {
        const barracos = casas.filter((h) => !h.predio && h.nivel === 0 && h.autoconstruida);
        const ref = barracos.length >= 3 && aleatorio() < 0.7 ? pick(barracos) : { x: atual!.x, y: atual!.y };
        const pos = posicaoNovaCasa(estado, ref, true);
        const barraco = novaCasa(estado, { nivel: 0, predio: false, x: pos.x, y: pos.y, donoId: c.id, autoconstruida: true });
        porId.set(barraco.id, barraco);
        mudarPara(c, barraco, porId);
        c.ultimaAcao = lotada ? 'Casa lotada: ergueu um barraco perto da família' : 'Saiu da casa dos pais e ergueu um barraco';
        continue;
      }
    }
    if (!querMudar || aleatorio() > 0.35) {
      if (!atual) c.diasSemCasa = (c.diasSemCasa ?? 0) + 1;
      if (!atual && (c.diasSemCasa ?? 0) >= diasAteTenda(estado, c)) {
        const aluguelAntes = acharAluguel(c, disp);
        if (aluguelAntes) {
          alugar(c, aluguelAntes, 'Sem casa: alugou');
          continue;
        }
        if (!tendaLiberada) {
          abrigar(c, atual);
          continue;
        }
        const pos = posicaoNovaCasa(estado, { x: c.homeX, y: c.homeY }, true);
        const tenda = novaCasa(estado, { nivel: 0, predio: false, x: pos.x, y: pos.y, donoId: c.id, autoconstruida: true });
        porId.set(tenda.id, tenda);
        mudarPara(c, tenda, porId);
        c.ultimaAcao = estado.modoJogo === 'sobrevivencia' ? 'Armou uma tenda de lona com as próprias mãos' : 'Sem casa à venda nem aluguel: montou uma tenda de lona';
      }
      continue;
    }
    const orcamento = disp * R.moradia.fracaoPatrimonioNaCompra - folga;
    const opcoes = aVenda().filter((h) => h.donoId !== c.id && h.preco <= orcamento);
    if (opcoes.length > 0) {
      const alvo = opcoes.sort((a, b) => b.preco - a.preco)[0];
      if (c.dinheiro < alvo.preco + folga) sacarPoupanca(estado, c, alvo.preco + folga - c.dinheiro);
      if (c.dinheiro >= alvo.preco) {
        const vendedor = alvo.donoId !== null ? vivosPorId.get(alvo.donoId) : undefined;
        pagarPorImovel(estado, c, alvo.preco, vendedor, taxaImposto, vendedor ? undefined : construtoraDaCasa(estado, alvo));
        alvo.empresaId = null;
        const velha = atual;
        alvo.donoId = c.id;
        alvo.aVenda = false;
        alvo.paraAlugar = false;
        mudarPara(c, alvo, porId);
        c.ultimaAcao = `Comprou ${nomeDaCasa(alvo)} ($${alvo.preco})`;
        if (velha && !velha.predio && velha.donoId === c.id && velha.moradoresIds.length === 0) {
          velha.aVenda = true;
          velha.preco = Math.round(velha.valor * 1.05);
        }
        continue;
      }
    }
    if (!atual) {
      const apto = acharAluguel(c, disp);
      if (apto) {
        alugar(c, apto, 'Alugou');
        continue;
      }
      c.diasSemCasa = (c.diasSemCasa ?? 0) + 1;
      if (!tendaLiberada) {
        abrigar(c, atual);
      } else if ((c.diasSemCasa ?? 0) >= diasAteTenda(estado, c)) {
        const pos = posicaoNovaCasa(estado, { x: c.homeX, y: c.homeY }, true);
        const tenda = novaCasa(estado, { nivel: 0, predio: false, x: pos.x, y: pos.y, donoId: c.id, autoconstruida: true });
        porId.set(tenda.id, tenda);
        mudarPara(c, tenda, porId);
        c.ultimaAcao = estado.modoJogo === 'sobrevivencia' ? 'Armou uma tenda de lona com as próprias mãos' : 'Sem casa à venda nem aluguel: montou uma tenda de lona';
      }
    }
  }

  // Barracos abandonados por quem se mudou para uma casa de verdade são desmontados
  for (const b of barracosVazios) {
    if (b.moradoresIds.length > 0) continue;
    const i = casas.indexOf(b);
    if (i >= 0) casas.splice(i, 1);
  }

  // 4. A empresa construtora ergue casas (para vender) ou prédios (para alugar) quando há demanda.
  //    Ninguém constrói a própria casa: quem não tem casa compra ou aluga o que a construtora fez.
  const semTeto = vivos.filter((c) => c.idadeDias >= 18 * 365 && (c.casaId == null || porId.get(c.casaId!)?.donoId !== c.id));
  const demandaRica = semTeto
    .map((c) => c.dinheiro + (c.poupanca || 0))
    .filter((d) => d >= R.moradia.valorBaseCasa[1] * escala * R.moradia.margemConstrutor + folga)
    .sort((a, b) => b - a);
  const demandaPobre = semTeto.filter(
    (c) => c.dinheiro + (c.poupanca || 0) < R.moradia.valorBaseCasa[1] * escala * R.moradia.margemConstrutor + folga
  ).length;
  const casasAVenda = aVenda().length;
  const vagasPredio = casas.filter((h) => !h.publica && h.predio).reduce((s, h) => s + Math.max(0, h.capacidade - h.moradoresIds.length), 0);
  const querCasa = demandaRica.length > casasAVenda;
  const querPredio = demandaPobre - vagasPredio >= R.moradia.filaMinimaParaPredio;
  if ((querCasa || querPredio) && aleatorio() < R.moradia.chanceObraPorDia) {
    const construtoras = estado.empresas.filter((e) => e.ativa && e.setor === 'construtora' && vivosPorId.has(e.donoId));
    if (construtoras.length > 0) {
      const emp = pick(construtoras);
      const dono = vivosPorId.get(emp.donoId)!;
      const construiu = casas.filter((h) => h.empresaId === emp.id && h.aVenda).length;
      const ehPredio = querPredio && (!querCasa || aleatorio() < 0.5);
      let nivel: NivelCasa = 1;
      if (!ehPredio) {
        const medio = demandaRica[Math.floor(demandaRica.length / 2)] ?? 0;
        for (const n of [2, 3] as NivelCasa[]) {
          // mansão para vender só quando há gente com patrimônio de mansão de verdade
          if (n === 3 && medio < R.moradia.mansaoPatrimonioMinimo * escala) continue;
          if (R.moradia.valorBaseCasa[n] * escala * R.moradia.margemConstrutor + folga <= medio) nivel = n;
        }
      }
      const valor = (ehPredio ? R.moradia.valorBasePredio : R.moradia.valorBaseCasa[nivel]) * escala;
      const custo = Math.round(valor * R.moradia.custoObraSobreValor);
      // a obra sai do caixa da empresa (deixa um colchão para a folha do mês)
      const folhaMes = emp.proLabore + emp.funcionariosIds.reduce((a2, id) => a2 + (vivosPorId.get(id)?.salarioMensal ?? 0), 0);
      if (construiu < R.moradia.maxCasasAVendaPorConstrutor && garantirCaixa(estado, emp, custo + folhaMes * 0.5)) {
        emp.caixa -= custo;
        emp.custoInsumoCiclo = (emp.custoInsumoCiclo ?? 0) + custo;
        const imp = custo - custo / (1 + taxaImposto);
        receberImposto(estado, 'consumo', imp);
        // material: madeira (madeireiras), minério (minas) e mão de obra/tijolo de garimpeiros e artesãos
        let restanteMat = custo - imp;
        const madeireirasMat = estado.empresas.filter((e) => e.ativa && e.setor === 'madeireira' && e.estoqueProduto >= 1);
        if (madeireirasMat.length > 0 && restanteMat > 2) {
          const mad = pick(madeireirasMat);
          const pagoMad = Math.min(restanteMat * 0.25, mad.estoqueProduto * Math.max(1.5, mad.custoUnitario * (1 + mad.margemLucro)));
          const unMad = Math.max(1, Math.min(Math.floor(mad.estoqueProduto), Math.round(pagoMad / Math.max(1.5, mad.custoUnitario))));
          mad.estoqueProduto = Math.max(0, mad.estoqueProduto - unMad);
          mad.caixa += pagoMad;
          mad.receitaCiclo += pagoMad;
          mad.vendasDia += unMad;
          restanteMat -= pagoMad;
        }
        const minasMat = estado.empresas.filter((e) => e.ativa && e.setor === 'mina' && e.estoqueProduto >= 1);
        if (minasMat.length > 0 && restanteMat > 2) {
          const mina = pick(minasMat);
          const pagoMina = Math.min(restanteMat * 0.25, mina.estoqueProduto * Math.max(1.5, mina.custoUnitario * (1 + mina.margemLucro)));
          const unMina = Math.max(1, Math.min(Math.floor(mina.estoqueProduto), Math.round(pagoMina / Math.max(1.5, mina.custoUnitario))));
          mina.estoqueProduto = Math.max(0, mina.estoqueProduto - unMina);
          mina.caixa += pagoMina;
          mina.receitaCiclo += pagoMina;
          mina.vendasDia += unMina;
          restanteMat -= pagoMina;
        }
        const fornecedores = vivos.filter((c) => c.idadeDias >= 16 * 365 && c.empresaId === null && (c.profissao === 'artesao' || c.profissao === 'garimpeiro'));
        const alvos = fornecedores.length > 0 ? Array.from({ length: 3 }, () => pick(fornecedores)) : [];
        if (alvos.length > 0) {
          const parte = restanteMat / alvos.length;
          for (const o of alvos) {
            o.dinheiro += parte;
            o.totalGanho += parte;
          }
        } else estado.caixaGoverno += restanteMat;
        const pos = posicaoNovaCasa(estado, { x: emp.x, y: emp.y });
        const nova = novaCasa(estado, {
          nivel: ehPredio ? 2 : nivel,
          predio: ehPredio,
          x: pos.x,
          y: pos.y,
          donoId: null,
          construtorId: dono.id,
          empresaId: emp.id,
        });
        if (!ehPredio) {
          nova.aVenda = true;
          nova.preco = Math.round(nova.valor * R.moradia.margemConstrutor);
        }
        estado.casasConstruidas += 1;
        dono.ultimaAcao = ehPredio
          ? `${emp.nome} construiu um prédio de apartamentos para alugar ($${custo})`
          : `${emp.nome} construiu ${NOMES_TIPO_CASA[nivel]} para vender ($${custo})`;
        if (ehPredio || nivel === 3) {
          adicionarLog(estado, 'construcao', `Dia ${estado.dia}: a construtora ${emp.nome} ergueu ${ehPredio ? 'um prédio de apartamentos para alugar' : 'uma mansão para vender'}.`);
        }
      }
    }
  }
}



// ─────────────────────────────────────────────────────────────────────────────
// LAZER: o ânimo cai todo dia; quem tem dinheiro sobrando e comida na mesa vai ao bar ou ao teatro.
// Cada visita rende menos quanto mais animado a pessoa já está (utilidade marginal decrescente).
// Empreendedores abrem bares e teatros como empresas reais; fecham se ficarem no vermelho.
// O Estado pode deixar livre, subsidiar parte do ingresso, cobrar imposto extra ou proibir.
// ─────────────────────────────────────────────────────────────────────────────
const NOMES_LAZER: Record<TipoLazer, string[]> = {
  bar: ['Bar do Porto', 'Bar da Esquina', 'Bar do Javali', 'Casa do Vinho', 'Bar da Lua', 'Boteco do Zé', 'Bar do Ouro'],
  teatro: ['Teatro da Praça', 'Teatro Municipal', 'Palco do Povo', 'Teatro das Máscaras'],
  jornal: ['Gazeta da Ilha', 'Correio Popular', 'Diário do Porto', 'Folha Livre'],
  radio: ['Rádio Voz da Ilha', 'Rádio Maré', 'Rádio Cidade', 'Onda Livre FM'],
};


/** Lugar aleatório do mapa longe de casas e empresas (para comércio e lazer nascerem espalhados). */
function posicaoLivreAleatoria(estado: EstadoSimulacao): { x: number; y: number } {
  const pontos: { x: number; y: number }[] = [
    ...(estado.casas ?? []),
    ...estado.empresas.filter((e) => e.ativa),
  ];
  let melhor = { x: 0.3, y: 0.5 };
  let melhorD = -1;
  for (let t = 0; t < 14; t++) {
    const ang = aleatorio() * Math.PI * 2;
    const raio = 0.1 + aleatorio() * 0.24;
    const x = limitar(0.5 + Math.cos(ang) * raio * 1.12, 0.14, 0.86);
    const y = limitar(0.5 + Math.sin(ang) * raio * 0.92, 0.16, 0.84);
    let d = Math.hypot(x - 0.5, y - 0.5) < 0.09 ? 0 : 1;
    for (const o of pontos) d = Math.min(d, Math.hypot(x - o.x, y - o.y));
    if (d > melhorD) {
      melhorD = d;
      melhor = { x, y };
    }
  }
  return noTerreno(estado, melhor);
}

/** Mundo já em andamento: bares, jornal, rádio e teatro nas mãos de empresários. */
export function criarLazerInicial(estado: EstadoSimulacao): void {
  if (estado.modoJogo === 'sobrevivencia') return;
  if (lazerAtivos(estado).length > 0) return;
  const vivos = estado.cidadaos.filter(
    (c) =>
      c.vivo &&
      c.empresaId === null &&
      c.idadeDias >= 22 * 365 &&
      c.idadeDias < 65 * 365 &&
      c.cargo !== 'Político' &&
      c.cargo !== 'Servidor Público'
  );
  const ricos = [...vivos].sort((a, b) => b.dinheiro + b.poupanca - (a.dinheiro + a.poupanca));
  const preco = precoRefNaoComida(estado.precoMedioComida || precoComidaRef());
  const pop = estado.cidadaos.filter((c) => c.vivo).length;
  const tipos: TipoLazer[] = [];
  for (let k = 0; k < Math.max(1, Math.round(pop / 50)); k++) tipos.push('bar');
  if (pop >= R.lazer.populacaoMinimaJornal) tipos.push('jornal');
  if (pop >= R.lazer.populacaoMinimaRadio) tipos.push('radio');
  if (pop >= 100) tipos.push('teatro');
  const salBase = Math.max(
    preco * R.lazer.salarioMinimoEmComida,
    (estado.salarioMedioPrivado || 195) * R.lazer.salarioSobreMedioPrivado
  );
  tipos.forEach((tipo, k) => {
    const dono = ricos.find((c) => c.empresaId === null);
    if (!dono) return;
    const pos = posicaoLivreAleatoria(estado);
    const nome =
      NOMES_LAZER[tipo].find((n) => !estado.empresas.some((e) => e.nome === n)) ??
      `${NOMES_LAZER[tipo][0]} ${k + 1}`;
    const vagasEquipe = Math.min(1, R.lazer.equipe[tipo]);
    const salRedondo = Math.round(salBase);
    const proLaboreEst = Math.ceil(salRedondo * 1.1);
    const manutEst = Math.round(preco * R.lazer.manutencaoMes[tipo]);
    const capIni = Math.max(
      Math.round(preco * R.lazer.caixaInicialIngressos),
      Math.round((vagasEquipe * salRedondo + proLaboreEst + manutEst) * 2.5)
    );
    dono.dinheiro += capIni;
    const capProprio = capIni;
    dono.dinheiro -= capProprio;
    const emp = criarEmpresaBase(
      estado.nextEmpresaId++,
      dono,
      tipo,
      capProprio,
      0,
      estado,
      0,
      1.0,
      salRedondo
    );
    emp.nome = nome;
    emp.x = pos.x;
    emp.y = pos.y;
    emp.precoIngresso = Math.round(preco * R.lazer.precoRelativo[tipo] * 100) / 100;
    emp.custoAdminMensal = manutEst;
    if (tipo === 'radio') emp.anunciosMes = 0;
    const candidatos = estado.cidadaos
      .filter((c) => c.vivo && c.empresaId === null && c.id !== dono.id && c.idadeDias >= 18 * 365 && c.idadeDias < 65 * 365 && c.cargo !== 'Político' && c.cargo !== 'Servidor Público')
      .sort((a, b) => (a.cargo === 'Desempregado' ? -1 : 1) - (b.cargo === 'Desempregado' ? -1 : 1) || aleatorio() - 0.5);
    for (let i = 0; i < vagasEquipe && candidatos.length > 0; i++) {
      const w = candidatos.shift()!;
      w.empresaId = emp.id;
      w.cargo = w.habilidade >= 70 ? 'Operário' : 'Aprendiz';
      w.salarioMensal = emp.salarioBase;
      w.dinheiro += Math.round(emp.salarioBase * 0.35);
      emp.funcionariosIds.push(w.id);
      w.ultimaAcao = `Contratado por ${emp.nome} ($${emp.salarioBase}/mês)`;
    }
    estado.empresas.push(emp);
  });
}

export function lazerAtivos(estado: EstadoSimulacao): Empresa[] {
  return estado.empresas.filter(
    (e) => e.ativa && (e.setor === 'bar' || e.setor === 'teatro' || e.setor === 'jornal' || e.setor === 'radio')
  );
}

function qualidadePadraoLazer(tipo: TipoLazer): number {
  if (tipo === 'teatro') return R.lazer.qualidadeTeatro;
  if (tipo === 'jornal') return R.lazer.qualidadeJornal;
  if (tipo === 'radio') return R.lazer.qualidadeRadio;
  return R.lazer.qualidadeBarMin;
}

function atualizarLazerMensal(estado: EstadoSimulacao, avgPrice: number): void {
  const ref = precoRefNaoComida(avgPrice);
  estado.visitasLazerMes = 0;
  for (const l of lazerAtivos(estado)) {
    const tipo = l.setor as TipoLazer;
    const capDia = l.capacidadeDia ?? R.lazer.capacidade[tipo];
    const lotacao = (l.visitasMes ?? 0) / Math.max(1, capDia * 30);
    l.custoAdminMensal = Math.round(ref * R.lazer.manutencaoMes[tipo]);
    if (tipo === 'radio') {
      const ocupAnuncio = (l.anunciosMes ?? 0) / Math.max(1, R.lazer.maxAnunciosRadioDia * 30);
      l.ocupacaoServico = Number(Math.max(lotacao, ocupAnuncio).toFixed(3));
      l.precoIngresso = 0;
      const mult =
        ocupAnuncio > 0.65
          ? R.lazer.altaPrecoMes
          : ocupAnuncio < 0.25
            ? R.lazer.baixaPrecoMes
            : 1;
      l.precoFator = Number(limitar(l.precoFator * mult, 0.65, 2.2).toFixed(2));
      l.visitasMes = 0;
      l.anunciosMes = 0;
      continue;
    }
    l.ocupacaoServico = Number(lotacao.toFixed(3));
    const alvoPreco = ref * R.lazer.precoRelativo[tipo];
    const precoAtual = l.precoIngresso ?? alvoPreco;
    let novo =
      precoAtual *
      (lotacao > R.lazer.lotacaoParaSubirPreco
        ? R.lazer.altaPrecoMes
        : lotacao < R.lazer.lotacaoParaBaixarPreco
          ? R.lazer.baixaPrecoMes
          : 1);
    novo = limitar(novo, alvoPreco * R.lazer.precoMinSobreAlvo, alvoPreco * R.lazer.precoMaxSobreAlvo);
    l.precoIngresso = Math.round(novo * 100) / 100;
    l.precoFator = Number((l.precoIngresso / Math.max(0.01, alvoPreco)).toFixed(2));
    l.visitasMes = 0;
  }
}

function executarLazer(estado: EstadoSimulacao, vivos: Cidadao[], avgPrice: number, taxaImposto: number): void {
  const folga = avgPrice * 2.0;
  // Lazer não é comida: usa a régua de preço não-comida (o preço antigo da comida, corrigido pela inflação)
  avgPrice = precoRefNaoComida(avgPrice);
  const politica = estado.politicaLazer ?? 'livre';
  const impExtra = Math.max(0, estado.impostoLazerPct ?? 0) / 100;
  const salBase = Math.max(avgPrice * R.lazer.salarioMinimoEmComida, (estado.salarioMedioPrivado || 0) * R.lazer.salarioSobreMedioPrivado);
  const vivosById = new Map(vivos.map((v) => [v.id, v]));

  // Ânimo: cai um pouco por dia (crianças vivem brincando)
  for (const c of vivos) {
    if (c.lazer === undefined) c.lazer = 40 + Math.floor(aleatorio() * 40);
    c.lazerHojeId = null;
    c.lazer = c.idadeDias < 14 * 365 ? Math.max(c.lazer, 70) : Math.max(0, c.lazer - R.lazer.decaimentoAnimoDia);
  }
  const ativosInicial = lazerAtivos(estado);
  for (const l of ativosInicial) {
    l.visitasHoje = 0;
    if (l.setor === 'radio') l.precoIngresso = 0;
  }

  // Proibição: tudo fecha. A procura fica sem atendimento e o ânimo do povo despenca.
  if (politica === 'proibido') {
    for (const l of ativosInicial) {
      encerrarEmpresaFiscal(estado, l, vivosById, true);
      adicionarLog(estado, 'construcao', `Dia ${estado.dia}: ${l.nome} foi fechado pela proibição do lazer.`);
    }
    return;
  }

  const ativos = ativosInicial;
  const subsidioPct = politica === 'subsidiado' ? R.lazer.subsidioIngresso : 0;

  // 1. Visitas / consumo do dia (Bar, Teatro, Jornal pago; Rádio gratuita)
  if (ativos.length > 0) {
    const ordem = vivos.filter((c) => c.idadeDias >= 16 * 365 && (c.lazer ?? 100) < 70).sort(() => aleatorio() - 0.5);
    for (const c of ordem) {
      if (c.comida < 1.5 || c.diasSemComer > 0) continue;
      const falta = (100 - (c.lazer ?? 100)) / 100;
      const impac = (c.preferenciaTemporal ?? 50) / 100;
      // quem é impaciente gasta mais com diversão
      if (aleatorio() > falta * R.lazer.vontadeSair * (0.55 + impac * 0.9)) continue;
      const disponiveis = ativos.filter((l) => (l.visitasHoje ?? 0) < (l.capacidadeDia ?? R.lazer.capacidade[l.setor as TipoLazer]));
      if (disponiveis.length === 0) break;
      let alvo: Empresa | null = null;
      let melhor = -Infinity;
      for (const l of disponiveis) {
        const tipo = l.setor as TipoLazer;
        const ehRadio = tipo === 'radio';
        const precoIng = ehRadio ? 0 : (l.precoIngresso ?? Math.round(avgPrice * R.lazer.precoRelativo[tipo] * 100) / 100);
        const qual = l.qualidadeLazer ?? qualidadePadraoLazer(tipo);
        const custoCidadao = ehRadio
          ? 0
          : precoIng * (1 + impExtra) - (estado.caixaGoverno >= precoIng * subsidioPct * 5 ? precoIng * subsidioPct : 0);
        if (!ehRadio && c.dinheiro < custoCidadao + folga) continue;
        const dist = ehRadio || tipo === 'jornal' ? 0.12 : Math.hypot(c.homeX - l.x, c.homeY - l.y);
        const pesoCusto = 1.0 + (custoCidadao / Math.max(0.5, avgPrice)) * 0.22;
        const v = (qual * 60) / pesoCusto - dist * 20 + aleatorio() * 6;
        if (v > melhor) {
          melhor = v;
          alvo = l;
        }
      }
      if (!alvo) continue;
      const tipoAlvo = alvo.setor as TipoLazer;
      const qualAlvo = alvo.qualidadeLazer ?? qualidadePadraoLazer(tipoAlvo);
      if (tipoAlvo === 'radio') {
        alvo.visitasHoje = (alvo.visitasHoje ?? 0) + 1;
        alvo.visitasMes = (alvo.visitasMes ?? 0) + 1;
        alvo.visitasTotal = (alvo.visitasTotal ?? 0) + 1;
        estado.visitasLazerMes = (estado.visitasLazerMes ?? 0) + 1;
        estado.visitasLazerAcum = (estado.visitasLazerAcum ?? 0) + 1;
        const atual = c.lazer ?? 0;
        c.lazer = Math.min(100, atual + (R.lazer.ganhoAnimoFixo + R.lazer.ganhoAnimoQualidade * qualAlvo * (1 - atual / 100)));
        c.lazerHojeId = alvo.id;
        c.ultimaAcao = `Ouviu ${alvo.nome} (grátis)`;
        continue;
      }
      const precoIng = alvo.precoIngresso ?? Math.round(avgPrice * R.lazer.precoRelativo[tipoAlvo] * 100) / 100;
      // sem verba no cofre, o ingresso sai pelo preço cheio (o subsídio acaba, a diversão continua)
      const subsidio = estado.caixaGoverno >= precoIng * subsidioPct * 5 ? precoIng * subsidioPct : 0;
      const impostoLazer = precoIng * impExtra;
      const pago = precoIng + impostoLazer - subsidio;
      c.dinheiro -= pago;
      c.totalGasto += pago;
      registrarGasto(estado, 'lazer', pago);
      c.gastoLazerTotal = (c.gastoLazerTotal ?? 0) + pago;
      const impVenda = precoIng - precoIng / (1 + taxaImposto);
      alvo.caixa += precoIng - impVenda;
      alvo.receitaCiclo += precoIng - impVenda;
      alvo.vendasDia += 1;
      receberImposto(estado, 'consumo', impVenda);
      receberImposto(estado, 'lazer', impostoLazer);
      estado.caixaGoverno -= subsidio;
      estado.totalImpostoLazer = (estado.totalImpostoLazer ?? 0) + impostoLazer;
      estado.totalSubsidioLazer = (estado.totalSubsidioLazer ?? 0) + subsidio;
      alvo.visitasHoje = (alvo.visitasHoje ?? 0) + 1;
      alvo.visitasMes = (alvo.visitasMes ?? 0) + 1;
      alvo.visitasTotal = (alvo.visitasTotal ?? 0) + 1;
      estado.visitasLazerMes = (estado.visitasLazerMes ?? 0) + 1;
      estado.visitasLazerAcum = (estado.visitasLazerAcum ?? 0) + 1;
      const atual = c.lazer ?? 0;
      // utilidade marginal decrescente: o 1º copo vale muito, o 5º quase nada
      c.lazer = Math.min(100, atual + (R.lazer.ganhoAnimoFixo + R.lazer.ganhoAnimoQualidade * qualAlvo * (1 - atual / 100)));
      c.lazerHojeId = alvo.id;
      c.ultimaAcao = tipoAlvo === 'jornal' ? `Comprou ${alvo.nome} ($${pago.toFixed(1)})` : `Foi ao ${alvo.nome} ($${pago.toFixed(1)})`;
    }
  }

  // 1b. Rádios se financiam exclusivamente com anúncios pagos por empresas ativas (zero dinheiro do nada)
  const radios = ativos.filter((l) => l.setor === 'radio');
  if (radios.length > 0) {
    const taxaCons = Math.max(0, taxaImposto);
    const anunciantes = estado.empresas.filter(
      (e) =>
        e.ativa &&
        !e.estatal &&
        e.setor !== 'radio' &&
        e.caixa + Math.max(0, e.saldoBanco || 0) > e.salarioBase * 1.4 &&
        e.receitaUltimoCiclo > e.salarioBase * 0.8
    );
    for (const r of radios) {
      const capDia = r.capacidadeDia ?? R.lazer.capacidade.radio;
      const audienciaFator = 0.45 + 0.55 * Math.min(1, (r.visitasHoje ?? 0) / Math.max(1, capDia * 0.35));
      const precoAnuncio = Math.max(0.5, avgPrice * R.lazer.precoAnuncioRadioRelativo * r.precoFator * audienciaFator);
      const maxAnuncios = Math.max(4, Math.round(R.lazer.maxAnunciosRadioDia * Math.min(2.5, 0.7 + 0.3 * (r.funcionariosIds.length + 1))));
      let vendidos = 0;
      const filaAnunciantes = [...anunciantes].sort(() => aleatorio() - 0.5);
      for (const anunc of filaAnunciantes) {
        if (vendidos >= maxAnuncios) break;
        if (aleatorio() > 0.72) continue;
        garantirCaixa(estado, anunc, precoAnuncio + anunc.salarioBase * 1.1);
        if (anunc.caixa < precoAnuncio + anunc.salarioBase * 1.1) continue;
        anunc.caixa -= precoAnuncio;
        anunc.custoInsumoCiclo = (anunc.custoInsumoCiclo ?? 0) + precoAnuncio;
        const impVenda = precoAnuncio - precoAnuncio / (1 + taxaCons);
        r.caixa += precoAnuncio - impVenda;
        r.receitaCiclo += precoAnuncio - impVenda;
        r.vendasDia += 1;
        r.anunciosMes = (r.anunciosMes ?? 0) + 1;
        receberImposto(estado, 'consumo', impVenda);
        vendidos += 1;
      }
      const ocupAudiencia = (r.visitasHoje ?? 0) / Math.max(1, capDia);
      const ocupAnuncio = vendidos / Math.max(1, maxAnuncios);
      const ocupDia = Math.max(ocupAudiencia, ocupAnuncio);
      r.ocupacaoServico = Number((((r.ocupacaoServico ?? ocupDia) * 0.7) + ocupDia * 0.3).toFixed(3));
      r.demandaReprimidaServico = (r.visitasHoje ?? 0) >= capDia ? 1 : 0;
      if (ocupDia < 0.12) r.encalheDias += 1;
      else r.encalheDias = Math.max(0, r.encalheDias - 1);
    }
  }

  for (const l of ativos) {
    if (l.setor === 'radio') continue;
    const capDia = l.capacidadeDia ?? R.lazer.capacidade[l.setor as TipoLazer];
    const ocupDia = (l.visitasHoje ?? 0) / Math.max(1, capDia);
    l.ocupacaoServico = Number((((l.ocupacaoServico ?? ocupDia) * 0.7) + ocupDia * 0.3).toFixed(3));
    l.demandaReprimidaServico = (l.visitasHoje ?? 0) >= capDia ? 1 : 0;
    if (ocupDia < 0.12) l.encalheDias += 1;
    else l.encalheDias = Math.max(0, l.encalheDias - 1);
  }

  // 2. Abertura: procura sem atendimento atrai empreendedores (bar, teatro, jornal ou rádio)
  if (estado.dia % 30 === 15 && !(estado.modoJogo === 'sobrevivencia' && estado.dia < 360)) {
    const lotados = ativos.filter((l) => (l.visitasMes ?? 0) / Math.max(1, (l.capacidadeDia ?? R.lazer.capacidade[l.setor as TipoLazer]) * 15) > 0.3).length;
    const adultosComPosse = vivos.filter((c) => c.idadeDias >= 16 * 365 && c.comida >= 1.5 && c.dinheiro > folga * 2);
    const semAnimo = adultosComPosse.filter((c) => (c.lazer ?? 100) < 50).length;
    const limite = Math.max(1, Math.ceil(vivos.length / R.lazer.habitantesPorCasaDeLazer));
    const pop = vivos.length;
    const nJornal = ativos.filter((l) => l.setor === 'jornal').length;
    const nRadio = ativos.filter((l) => l.setor === 'radio').length;
    const faltaJornal = pop >= R.lazer.populacaoMinimaJornal && nJornal < Math.ceil(pop / R.lazer.habitantesPorJornal);
    const faltaRadio = pop >= R.lazer.populacaoMinimaRadio && nRadio < Math.ceil(pop / R.lazer.habitantesPorRadio);
    const querAbrir =
      (semAnimo >= 4 && (ativos.length < limite || (lotados === ativos.length && ativos.length < limite * 2))) ||
      faltaJornal ||
      faltaRadio;
    if (querAbrir) {
      const tipo: TipoLazer =
        faltaJornal
          ? 'jornal'
          : faltaRadio
            ? 'radio'
            : pop >= R.lazer.populacaoMinimaTeatro && ativos.filter((l) => l.setor === 'bar').length >= 2 && ativos.filter((l) => l.setor === 'teatro').length < Math.ceil(pop / R.lazer.habitantesPorTeatro)
              ? 'teatro'
              : 'bar';
      const custo = R.lazer.custoObra[tipo] * avgPrice;
      const candidatos = vivos
        .filter(
          (c) =>
            c.empresaId === null &&
            c.idadeDias >= 20 * 365 &&
            c.idadeDias < 70 * 365 &&
            c.cargo !== 'Político' &&
            c.cargo !== 'Servidor Público' &&
            c.comida >= 1.5
        )
        .filter((c) => c.dinheiro + (c.poupanca || 0) >= custo + folga * 2)
        .sort((a, b) => (b.profissao === 'comerciante' ? 1 : 0) - (a.profissao === 'comerciante' ? 1 : 0) || aleatorio() - 0.5);
      const dono = candidatos[0];
      if (dono) {
        if (dono.dinheiro < custo + folga) sacarPoupanca(estado, dono, custo + folga - dono.dinheiro);
        if (dono.dinheiro >= custo) {
          dono.dinheiro -= custo;
          dono.totalGasto += custo;
          const caixaEmp = Math.min(custo * 0.4, avgPrice * R.lazer.caixaInicialIngressos);
          const obraLiq = Math.max(0, custo - caixaEmp);
          const imp = obraLiq - obraLiq / (1 + taxaImposto);
          receberImposto(estado, 'consumo', imp);
          const operarios = vivos.filter((c) => c.id !== dono.id && c.idadeDias >= 16 * 365 && (c.profissao === 'artesao' || c.profissao === 'garimpeiro'));
          const alvos = operarios.length > 0 ? Array.from({ length: 3 }, () => pick(operarios)) : [pick(vivos)];
          for (const o of alvos) {
            o.dinheiro += (obraLiq - imp) / alvos.length;
            o.totalGanho += (obraLiq - imp) / alvos.length;
          }
          const pos = posicaoLivreAleatoria(estado);
          const usados = new Set(estado.empresas.map((e) => e.nome));
          const nome = NOMES_LAZER[tipo].find((n) => !usados.has(n)) ?? `${NOMES_LAZER[tipo][0]} ${estado.empresas.length + 1}`;
          const novo = criarEmpresaBase(
            estado.nextEmpresaId++,
            dono,
            tipo,
            caixaEmp,
            0,
            estado,
            0,
            1.0,
            Math.round(salBase)
          );
          novo.nome = nome;
          novo.x = pos.x;
          novo.y = pos.y;
          novo.precoIngresso = Math.round(avgPrice * R.lazer.precoRelativo[tipo] * 100) / 100;
          if (tipo === 'radio') novo.anunciosMes = 0;
          novo.valorMercado = Math.max(120, custo * 1.15);
          estado.empresas.push(novo);
          dono.diasDesempregado = 0;
          dono.ultimaAcao = `Abriu ${nome} ($${custo.toFixed(0)})`;
          const rotuloLazer =
            tipo === 'teatro' ? 'o teatro' : tipo === 'jornal' ? 'o jornal' : tipo === 'radio' ? 'a rádio' : 'o bar';
          adicionarLog(estado, 'construcao', `Dia ${estado.dia}: ${dono.nome} abriu ${rotuloLazer} "${nome}".`);
        }
      }
    }
  }
}



export const TRAFEGO_W = 64;
export const TRAFEGO_H = 40;
const _dist = new Float64Array(TRAFEGO_W * TRAFEGO_H);
const _prev = new Int32Array(TRAFEGO_W * TRAFEGO_H);
const _caminhos = new Map<string, number[]>();

/** Células de uma reta entre duas células (Bresenham). */
function celulasDaReta(x0: number, y0: number, x1: number, y1: number, saida: number[]): void {
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  for (let n = 0; n < 200; n++) {
    saida.push(y0 * TRAFEGO_W + x0);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      y0 += sy;
    }
  }
}

/**
 * Caminho mais barato entre duas células. Trilha já aberta por outro mob custa muito menos, então todos tendem a
 * seguir o mesmo caminho: é assim que nascem as vias.
 */
function caminhoPelaTrilha(g: number[], sx: number, sy: number, tx: number, ty: number): number[] {
  const origem = sy * TRAFEGO_W + sx;
  const destino = ty * TRAFEGO_W + tx;
  if (origem === destino) return [origem];
  _dist.fill(Infinity);
  _prev.fill(-1);
  _dist[origem] = 0;
  const hc: number[] = [0];
  const hn: number[] = [origem];
  const push = (c: number, n: number) => {
    let i = hc.length;
    hc.push(c);
    hn.push(n);
    while (i > 0) {
      const pai = (i - 1) >> 1;
      if (hc[pai] <= hc[i]) break;
      const tc = hc[pai];
      hc[pai] = hc[i];
      hc[i] = tc;
      const tn = hn[pai];
      hn[pai] = hn[i];
      hn[i] = tn;
      i = pai;
    }
  };
  while (hc.length > 0) {
    const c = hc[0];
    const n = hn[0];
    const uc = hc.pop()!;
    const un = hn.pop()!;
    if (hc.length > 0) {
      hc[0] = uc;
      hn[0] = un;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < hc.length && hc[l] < hc[m]) m = l;
        if (r < hc.length && hc[r] < hc[m]) m = r;
        if (m === i) break;
        const tc = hc[m];
        hc[m] = hc[i];
        hc[i] = tc;
        const tn = hn[m];
        hn[m] = hn[i];
        hn[i] = tn;
        i = m;
      }
    }
    if (c > _dist[n]) continue;
    if (n === destino) break;
    const nx = n % TRAFEGO_W;
    const ny = (n / TRAFEGO_W) | 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const mx = nx + dx;
        const my = ny + dy;
        if (mx < 0 || my < 0 || mx >= TRAFEGO_W || my >= TRAFEGO_H) continue;
        const m = my * TRAFEGO_W + mx;
        const passo = dx !== 0 && dy !== 0 ? 1.414 : 1;
        const custo = c + passo / (1 + 0.6 * Math.min(12, Math.sqrt(g[m])));
        if (custo < _dist[m]) {
          _dist[m] = custo;
          _prev[m] = n;
          push(custo, m);
        }
      }
    }
  }
  const cels: number[] = [];
  for (let n = destino; n !== -1 && cels.length < 200; n = _prev[n]) cels.push(n);
  return cels;
}

/**
 * Estradas: sedes das empresas e bairros que mudaram fazem a rede crescer (a rede antiga entra como estrada já
 * aberta, então só os trechos novos são traçados).
 */
export function atualizarEstradas(estado: EstadoSimulacao, forcar = false): void {
  const g = lerGrade(estado.mapa);
  const sedes = estado.empresas.filter((e) => e.ativa).map((e) => ({ x: e.x, y: e.y }));
  // prédios públicos também recebem estrada
  const civ = locaisCivicos(g);
  if (estadoTemPrefeitura(estado)) sedes.push(civ.palacio);
  if (estado.investimentoSaudePct > 0) sedes.push(civ.saude);
  if ((estado.policiaPct ?? 0) > 0) sedes.push(civ.delegacia);
  const casas = estado.cidadaos.filter((c) => c.vivo).map((c) => ({ x: c.homeX, y: c.homeY }));
  const pontos = pontosDaRede(g, sedes, casas, R.transporte.estradas.quadraBairroCelulas, R.transporte.estradas.casasPorBairro);
  const chave = chaveDosPontos(g, pontos);
  if (!forcar && estado.estradas && estado.estradas.chave === chave) return;
  estado.estradas = construirRedeEstradas(g, pontos, estado.estradas);
}

/** A viagem do dia (casa → destino → casa) vira trânsito; o tempo apaga as trilhas pouco usadas. */
export function registrarTrafego(estado: EstadoSimulacao, vivos: Cidadao[]): void {
  if (!estado.trafego || estado.trafego.length !== TRAFEGO_W * TRAFEGO_H) {
    estado.trafego = new Array(TRAFEGO_W * TRAFEGO_H).fill(0);
    _caminhos.clear();
  }
  const g = estado.trafego;
  if (estado.dia % 10 === 0 || _caminhos.size > 6000) _caminhos.clear(); // refaz os caminhos para seguir as vias novas
  let calculados = 0;
  const cg = (v: number, n: number) => Math.max(0, Math.min(n - 1, Math.floor(v * n)));
  for (const c of vivos) {
    if (!c.rota) continue;
    const b = c.rota.principal;
    const sx = cg(c.homeX, TRAFEGO_W);
    const sy = cg(c.homeY, TRAFEGO_H);
    const tx = cg(b.x, TRAFEGO_W);
    const ty = cg(b.y, TRAFEGO_H);
    if (sx === tx && sy === ty) continue;
    const chave = `${estado.mapaSeed}:${sy * TRAFEGO_W + sx}:${ty * TRAFEGO_W + tx}`;
    let cels = _caminhos.get(chave);
    if (!cels) {
      if (calculados < 60) {
        calculados++;
        cels = caminhoPelaTrilha(g, sx, sy, tx, ty);
        _caminhos.set(chave, cels);
      } else {
        cels = [];
        celulasDaReta(sx, sy, tx, ty, cels);
      }
    }
    for (const cel of cels) g[cel] += 2; // ida e volta
  }
  // Trilhas esquecidas: a cada 5 dias perde ~10%
  if (estado.dia % 5 === 0) {
    for (let i = 0; i < g.length; i++) {
      if (g[i] === 0) continue;
      const v = g[i] * 0.9;
      g[i] = v < 0.5 ? 0 : Math.round(v * 10) / 10;
    }
  }
}

/** Monta a agenda do dia: manhã, tarde e noite. Quem trabalha vai ao trabalho; as compras entram antes ou depois do expediente. */
function montarRotinaDia(
  estado: EstadoSimulacao,
  c: Cidadao,
  empresasById: Map<number, Empresa>
): RotaDia {
  const base = montarRotinaBase(estado, c, empresasById);
  // Destino físico do dia (o mob caminha até ele devagar e entra): lazer, depois loja, depois trabalho
  const ehCompra = (t: string) => /^(Antes do trabalho|De manhã|Depois do trabalho|À tarde):/.test(t);
  let principal: PontoRota = base.manha;
  if (c.lazerHojeId != null) {
    const lazerEmp = empresasById.get(c.lazerHojeId);
    if (lazerEmp && (lazerEmp.setor === 'bar' || lazerEmp.setor === 'teatro')) principal = base.noite;
  }
  if (principal === base.manha) {
    if (c.compraLoja) principal = ehCompra(base.manha.txt) ? base.manha : ehCompra(base.tarde.txt) ? base.tarde : base.manha;
    else if (ehCompra(base.manha.txt)) principal = base.tarde;
  }
  const rota: RotaDia = { ...base, principal };
  const empDono = c.cargo === 'Dono / CEO' && c.empresaId !== null ? empresasById.get(c.empresaId) : undefined;
  if (empDono && empDono.ativa && empDono.setor !== 'banco' &&
      (empDono.ultimoDepositoDia === estado.dia || empDono.ultimoSaqueDia === estado.dia)) {
    const agencia = [...empresasById.values()].find((e) => e.ativa && e.setor === 'banco');
    if (agencia) {
      const saque = empDono.ultimoSaqueDia === estado.dia;
      const jit = () => (aleatorio() - 0.5) * 0.008;
      const pt: PontoRota = {
        x: agencia.x + jit(), y: agencia.y + 0.012 + jit(), dentro: true,
        txt: saque ? `Foi à agência ${agencia.nome} sacar o saldo de ${empDono.nome} para a folha e os impostos`
                   : `Depositou o faturamento de ${empDono.nome} no ${agencia.nome}`,
      };
      rota.tarde = pt;                                            // tempo real: fim do dia no banco
      if (saque || (estado.dia + c.id) % 3 === 0) rota.principal = pt; // pulsos: dia 30 e 1 de cada 3 dias
    }
  }
  return rota;
}

function montarRotinaBase(
  estado: EstadoSimulacao,
  c: Cidadao,
  empresasById: Map<number, Empresa>
): Record<PeriodoDia, PontoRota> {
  const jit = () => (aleatorio() - 0.5) * 0.008;
  const ponto = (x: number, y: number, dentro: boolean, txt: string): PontoRota => ({ x: x + jit(), y: y + jit(), dentro, txt });
  const casa = { x: c.homeX, y: c.homeY };
  // Prédios públicos: ficam em terra válida perto do centro do mundo
  const civ = locaisCivicos(lerGrade(estado.mapa));
  // Loja mais próxima de casa (para quem foi às compras sem registro de loja)
  const lojasVarejo = [...empresasById.values()].filter((e) => e.ativa && e.setor === 'mercado');
  const lojaPerto = () =>
    lojasVarejo.sort((a, b) => Math.hypot(a.x - c.homeX, a.y - c.homeY) - Math.hypot(b.x - c.homeX, b.y - c.homeY))[0];
  const empresasAtivas = [...empresasById.values()].filter((e) => e.ativa);
  const idade = c.idadeDias / 365;
  const emp = c.empresaId !== null ? empresasById.get(c.empresaId) : undefined;
  const comprou = c.comprouHoje || c.foiAoMercadoHoje;
  const ua = c.ultimaAcao ?? '';
  const compra = /^(Comprou|Abasteceu|Esgotou)/.test(ua)
    ? ua
    : c.comprouHoje
      ? 'Foi às compras'
      : 'Passou numa loja';
  const extra = ua && !/^(Comprou|Abasteceu|Esgotou|Foi ao|Ouviu|Coletou|A mata|Chegou)/.test(ua) ? ua : '';

  // Noite: bar/teatro ou casa (quem lê jornal ou ouve rádio aproveita em casa)
  const lazerLocal = c.lazerHojeId != null ? empresasById.get(c.lazerHojeId) : undefined;
  const moradores = c.casaId != null ? (estado.casas ?? []).find((h) => h.id === c.casaId)?.moradoresIds.length ?? 1 : 1;
  const noite =
    lazerLocal && (lazerLocal.setor === 'bar' || lazerLocal.setor === 'teatro')
      ? ponto(lazerLocal.x, lazerLocal.y + 0.012, true, `Foi ao ${lazerLocal.nome} e se divertiu`)
      : ponto(
          casa.x,
          casa.y,
          true,
          lazerLocal?.setor === 'jornal'
            ? `Leu ${lazerLocal.nome} em casa`
            : lazerLocal?.setor === 'radio'
              ? `Ouviu ${lazerLocal.nome} em casa`
              : idade >= 65
                ? 'Descansou em casa'
                : moradores > 1
                  ? 'Jantou e passou a noite com a família'
                  : 'Jantou e dormiu cedo'
        );

  // Crianças: escola ou brincadeira
  if (idade < 14) {
    const escola = estado.investimentoEducacaoPct >= 15 && idade >= 5;
    const manha = escola ? ponto(civ.escola.x - 0.01, civ.escola.y, true, 'Foi à escola') : ponto(casa.x, casa.y, true, 'Ficou em casa com a família');
    const tarde = ponto(casa.x, casa.y, false, 'Brincou perto de casa');
    return { manha, tarde, noite };
  }

  // Trabalho do dia
  let wx = casa.x;
  let wy = casa.y;
  let dentro = true;
  let tManha = 'Ficou em casa';
  let tTarde = 'Ficou em casa';
  if (c.cargo === 'Político') {
    wx = civ.palacio.x;
    wy = civ.palacio.y + 0.025;
    tManha = 'Despachou no Palácio';
    tTarde = 'Participou de reuniões no Palácio';
  } else if (c.cargo === 'Servidor Público') {
    const locais: { x: number; y: number; m: string; t: string }[] = [{ x: civ.palacio.x, y: civ.palacio.y + 0.025, m: 'Atendeu o público na Prefeitura', t: 'Despachou processos na Prefeitura' }];
    if (estado.investimentoSaudePct > 0) locais.push({ x: civ.saude.x + 0.01, y: civ.saude.y, m: 'Atendeu no Hospital Público', t: 'Fez plantão no Hospital Público' });
    if (estado.investimentoEducacaoPct >= 15) locais.push({ x: civ.escola.x - 0.01, y: civ.escola.y, m: 'Deu aulas na escola', t: 'Corrigiu provas na escola' });
    if ((estado.policiaPct ?? 0) > 0) locais.push({ x: civ.delegacia.x, y: civ.delegacia.y, m: 'Fez ronda a partir da Delegacia', t: 'Atendeu ocorrências na Delegacia' });
    const l = locais[c.id % locais.length];
    wx = l.x;
    wy = l.y;
    tManha = l.m;
    tTarde = l.t;
  } else if (c.profissao === 'pescador' && idade >= 16) {
    dentro = false;
    tManha = 'Saiu de barco para pescar';
    tTarde = 'Voltou do mar com o pescado';
  } else if (emp) {
    wx = emp.x;
    wy = emp.y;
    const dono = c.cargo === 'Dono / CEO';
    tManha = dono ? `Abriu ${emp.nome} e cuidou dos negócios` : c.profissao === 'comerciante' ? `Atendeu no balcão de ${emp.nome}` : `Foi trabalhar em ${emp.nome}`;
    tTarde = dono ? `Fechou as contas de ${emp.nome}` : `Seguiu no trabalho em ${emp.nome}`;
  } else if (idade >= 65) {
    tManha = 'Descansou em casa';
    tTarde = 'Passeou perto de casa';
    dentro = false;
  } else if (c.cargo === 'Desempregado') {
    const alvoEmp = empresasAtivas.length > 0 ? empresasAtivas[(c.id + Math.floor(estado.dia / 30)) % empresasAtivas.length] : undefined;
    wx = alvoEmp ? alvoEmp.x : casa.x;
    wy = alvoEmp ? alvoEmp.y : casa.y;
    dentro = !!alvoEmp;
    tManha = alvoEmp ? `Procurou emprego em ${alvoEmp.nome}` : 'Procurou trabalho pela vila';
    tTarde = 'Continuou à procura de emprego';
  } else if (c.profissao === 'fazendeiro') {
    dentro = false;
    tManha = 'Cuidou da lavoura';
    tTarde = 'Colheu e armazenou os grãos';
  } else if (c.profissao === 'garimpeiro') {
    dentro = false;
    tManha = 'Foi garimpar minério';
    tTarde = 'Peneirou o cascalho do dia';
  } else if (c.profissao === 'comerciante') {
    dentro = false;
    tManha = 'Montou a banca em frente de casa';
    tTarde = 'Atendeu fregueses na banca';
  } else {
    tManha = 'Trabalhou na oficina de casa';
    tTarde = 'Terminou as encomendas da oficina';
  }
  const trabalho = (txt: string) => ponto(wx, wy, dentro, txt);
  const compraPt = (txt: string) => {
    const loja = c.compraLoja ?? (() => {
      const l = lojaPerto();
      return l ? { x: l.x, y: l.y } : { x: casa.x, y: casa.y };
    })();
    return ponto(loja.x, loja.y, true, txt);
  };
  const sufixo = extra ? ` · ${extra}` : '';
  if (!comprou) return { manha: trabalho(tManha), tarde: trabalho(tTarde + sufixo), noite };
  const antes = (c.id + estado.dia) % 2 === 0;
  const trabalha = c.cargo !== 'Desempregado' && idade < 65;
  return antes
    ? { manha: compraPt(`${trabalha ? 'Antes do trabalho' : 'De manhã'}: ${compra}`), tarde: trabalho(tManha + sufixo), noite }
    : { manha: trabalho(tManha), tarde: compraPt(`${trabalha ? 'Depois do trabalho' : 'À tarde'}: ${compra}${sufixo}`), noite };
}

// ─────────────────────────────────────────────────────────────────────────────
// MODO FISCAL AVANÇADO: o jogador mexe em cada tributo separadamente (tudo em %).
// No modo simples só existe a alíquota global (aliquotaImposto). No avançado a alíquota global passa a ser
// o IVA (imposto sobre vendas) e os demais tributos se somam a ele.
// ─────────────────────────────────────────────────────────────────────────────
export interface PoliticaFiscal {
  avancado: boolean;
  /** IGF: % ao ano sobre o patrimônio acima do teto (cobrado todo mês, 1/12). */
  igfPct: number;
  /** Teto do IGF em anos de salário médio privado (patrimônio acima disso paga). */
  igfTetoAnos: number;
  /** Imposto sobre o lucro da empresa (% do lucro do mês). */
  lucroEmpresaPct: number;
  /** Imposto sobre dividendos (% do que a empresa distribui ao dono). */
  dividendosPct: number;
  /** Imposto sobre herança (% do espólio). */
  herancaPct: number;
  /** Encargos da folha: % do salário pago pela empresa ao Estado. */
  folhaPct: number;
  /** IR progressivo: isento até X% do salário médio; alíquota média até 2,5x o salário médio; alta acima disso. */
  irIsencaoPct: number;
  irMediaPct: number;
  irAltaPct: number;
  /** IVA / imposto sobre vendas (substitui a alíquota global). */
  ivaPct: number;
  /** CPMF: % sobre a movimentação das empresas (vendas recebidas e salários pagos). */
  cpmfPct: number;
  /** IOF / Seguros: % sobre prêmios mensais de seguro pagos por empresas e cidadãos. */
  iofSegurosPct: number;
  /** Salário mínimo: % do piso de sobrevivência (0 = sem piso legal). */
  salarioMinimoPct: number;
  /** Subsídio da comida: % do preço pago pelo Estado na compra. */
  subsidioComidaPct: number;
  /** Quanto o Estado paga ao dono numa estatização, em % do valor de mercado. */
  indenizacaoPct: number;
}

export interface ArrecadacaoFiscal {
  igf: number;
  lucros: number;
  dividendos: number;
  heranca: number;
  folha: number;
  ir: number;
  cpmf: number;
  iofSeguros: number;
  subsidioComida: number;
  indenizacoes: number;
  aportesEstatais: number;
  lucroEstatais: number;
  emigrados: number;
  capitalFugido: number;
  empresasFechadasFuga: number;
}

export function fiscalPadrao(ivaPct: number): PoliticaFiscal {
  return {
    avancado: false,
    igfPct: 0,
    igfTetoAnos: R.governo.fiscalPadrao.igfTetoAnos,
    lucroEmpresaPct: 0,
    dividendosPct: 0,
    herancaPct: Math.round(ivaPct * R.governo.fiscalPadrao.herancaSobreIva),
    folhaPct: 0,
    irIsencaoPct: R.governo.fiscalPadrao.irIsencaoPct,
    irMediaPct: 0,
    irAltaPct: 0,
    ivaPct,
    cpmfPct: 0,
    iofSegurosPct: 0,
    salarioMinimoPct: 0,
    subsidioComidaPct: 0,
    indenizacaoPct: R.governo.fiscalPadrao.indenizacaoPct,
  };
}

export function arrecadacaoFiscalVazia(): ArrecadacaoFiscal {
  return {
    igf: 0,
    lucros: 0,
    dividendos: 0,
    heranca: 0,
    folha: 0,
    ir: 0,
    cpmf: 0,
    iofSeguros: 0,
    subsidioComida: 0,
    indenizacoes: 0,
    aportesEstatais: 0,
    lucroEstatais: 0,
    emigrados: 0,
    capitalFugido: 0,
    empresasFechadasFuga: 0,
  };
}

/** Política fiscal só quando o modo avançado está ligado. */
export function fiscalAvancado(estado: EstadoSimulacao): PoliticaFiscal | null {
  return estado.fiscal && estado.fiscal.avancado ? estado.fiscal : null;
}

/** Quanto o Tesouro ainda pode emitir de dívida (o mesmo teto do orçamento: 10 meses de arrecadação). */
export function espacoDividaPublica(estado: EstadoSimulacao): number {
  if (creditoPublicoBloqueado(estado)) return 0;
  const vivos = estado.cidadaos.filter((c) => c.vivo);
  const teto =
    estado.arrecadacaoUltimoMes > 0
      ? Math.max(1500, estado.arrecadacaoUltimoMes * 10)
      : Math.max(3000, vivos.reduce((a, c) => a + c.dinheiro, 0) * 0.5);
  return Math.max(0, teto - estado.dividaPublica);
}

/** Dinheiro que o Estado pode usar já: caixa, o que o Tesouro tem aplicado no banco e o espaço para emitir dívida. */
export function recursosGoverno(estado: EstadoSimulacao): number {
  return (
    Math.max(0, estado.caixaGoverno) +
    Math.min(Math.max(0, estado.depositoTesouro || 0), Math.max(0, estado.reservaBanco)) +
    espacoDividaPublica(estado)
  );
}

/**
 * Põe no caixa o que faltar para pagar `valor`: primeiro resgata o que o Tesouro tem no banco,
 * depois emite dívida (dentro do teto). Devolve se o caixa cobre.
 */
function resgatarTesouro(estado: EstadoSimulacao, valor: number): boolean {
  let falta = valor - estado.caixaGoverno;
  if (falta > 0 && (estado.depositoTesouro || 0) > 0) {
    const resgate = Math.min(falta, estado.depositoTesouro, Math.max(0, estado.reservaBanco));
    if (resgate > 0) {
      estado.depositoTesouro -= resgate;
      estado.reservaBanco -= resgate;
      estado.caixaGoverno += resgate;
      falta -= resgate;
    }
  }
  if (falta > 0) {
    const emitido = Math.min(falta, espacoDividaPublica(estado));
    if (emitido >= falta) {
      estado.dividaPublica += emitido;
      estado.caixaGoverno += emitido;
    }
  }
  return estado.caixaGoverno >= valor;
}

function registrarFiscal(estado: EstadoSimulacao, chave: keyof ArrecadacaoFiscal, valor: number, aoCaixa = true): void {
  if (valor <= 0) return;
  if (!estado.arrecadacaoFiscal) estado.arrecadacaoFiscal = arrecadacaoFiscalVazia();
  estado.arrecadacaoFiscal[chave] = (estado.arrecadacaoFiscal[chave] ?? 0) + valor;
  if (aoCaixa) {
    estado.caixaGoverno += valor;
    estado.arrecadacaoCiclo += valor;
  }
  if (chave === 'igf' || chave === 'lucros' || chave === 'dividendos' || chave === 'folha' || chave === 'ir' || chave === 'cpmf' || chave === 'iofSeguros') {
    contarImposto(estado, chave, valor);
  }
}

// IMPOSTÔMETRO: tudo o que o Estado arrecadou de impostos no ano, por tributo
export type TipoTributo =
  | 'consumo'
  | 'ir'
  | 'previdencia'
  | 'folha'
  | 'lucros'
  | 'dividendos'
  | 'igf'
  | 'heranca'
  | 'cpmf'
  | 'iofSeguros'
  | 'lazer'
  | 'multas';

export const NOMES_TRIBUTO: Record<TipoTributo, string> = {
  consumo: 'Consumo (vendas/IVA)',
  ir: 'Imposto de renda',
  previdencia: 'Previdência',
  folha: 'Encargos da folha',
  lucros: 'Lucro das empresas',
  dividendos: 'Dividendos',
  igf: 'Grandes fortunas',
  heranca: 'Herança',
  cpmf: 'CPMF',
  iofSeguros: 'IOF / Seguros',
  lazer: 'Imposto do lazer',
  multas: 'Multas',
};

export interface Impostometro {
  /** Ano do jogo (0 = primeiro ano). */
  ano: number;
  porTipo: Record<TipoTributo, number>;
  /** Total do ano anterior (null no primeiro ano). */
  anoAnterior: number | null;
  porTipoAnterior: Record<TipoTributo, number> | null;
  /** Desde o começo do jogo. */
  totalGeral: number;
}

function tributosZerados(): Record<TipoTributo, number> {
  return { consumo: 0, ir: 0, previdencia: 0, folha: 0, lucros: 0, dividendos: 0, igf: 0, heranca: 0, cpmf: 0, iofSeguros: 0, lazer: 0, multas: 0 };
}

export function totalImpostometro(im: Impostometro | undefined): number {
  if (!im) return 0;
  return Object.values(im.porTipo).reduce((s, v) => s + v, 0);
}

function contarImposto(estado: EstadoSimulacao, tipo: TipoTributo, valor: number): void {
  if (!(valor > 0)) return;
  if (!estado.impostometro) {
    estado.impostometro = { ano: Math.floor(estado.dia / 365), porTipo: tributosZerados(), anoAnterior: null, porTipoAnterior: null, totalGeral: 0 };
  }
  estado.impostometro.porTipo[tipo] += valor;
  estado.impostometro.totalGeral += valor;
}

function receberImposto(estado: EstadoSimulacao, tipo: TipoTributo, valor: number): void {
  estado.caixaGoverno += valor;
  estado.arrecadacaoCiclo += valor;
  contarImposto(estado, tipo, valor);
}

function contarFechamento(estado: EstadoSimulacao, causa: string, emp?: Empresa): void {
  if (!estado.fechamentosPorCausa) estado.fechamentosPorCausa = {};
  const chave = emp ? `${causa}:${emp.setor}` : causa;
  estado.fechamentosPorCausa[chave] = (estado.fechamentosPorCausa[chave] ?? 0) + 1;
}

function virarAnoImpostometro(estado: EstadoSimulacao): void {
  const im = estado.impostometro;
  const ano = Math.floor(estado.dia / 365);
  if ((estado.anoJuros ?? 0) !== ano) {
    estado.jurosDividaAnoAnterior = estado.jurosDividaAno ?? 0;
    estado.jurosDividaAno = 0;
    estado.anoJuros = ano;
  }
  if (!im || im.ano === ano) return;
  estado.impostometro = {
    ano,
    porTipo: tributosZerados(),
    anoAnterior: totalImpostometro(im),
    porTipoAnterior: { ...im.porTipo },
    totalGeral: im.totalGeral,
  };
}

/** No modo avançado o IVA não é cumulativo: as vendas entre empresas não pagam (crédito do imposto), só o varejo. */
function aliquotaAtacado(estado: EstadoSimulacao): number {
  return fiscalAvancado(estado) ? 0 : estado.aliquotaImposto;
}

/** IR progressivo (marginal) sobre um rendimento mensal. */
function calcularIR(estado: EstadoSimulacao, rendimento: number): number {
  const f = fiscalAvancado(estado);
  if (!f || rendimento <= 0 || (f.irMediaPct <= 0 && f.irAltaPct <= 0)) return 0;
  const media = Math.max(40, estado.salarioMedioPrivado || 195);
  const isento = media * (f.irIsencaoPct / 100);
  const alto = Math.max(isento + 1, media * R.governo.irFaixaAltaSobreMedia);
  const ir =
    Math.max(0, Math.min(rendimento, alto) - isento) * (f.irMediaPct / 100) +
    Math.max(0, rendimento - alto) * (f.irAltaPct / 100);
  return Math.min(ir, rendimento * R.governo.irTetoSobreRendimento);
}

function descontarIR(estado: EstadoSimulacao, rendimento: number): number {
  const ir = calcularIR(estado, rendimento);
  if (ir > 0) registrarFiscal(estado, 'ir', ir);
  return ir;
}

/** Carga total sobre o lucro do empresário (imposto da empresa + dividendos), de 0 a 1. */
function cargaSobreLucro(estado: EstadoSimulacao): number {
  const f = fiscalAvancado(estado);
  if (!f) return 0;
  return 1 - (1 - f.lucroEmpresaPct / 100) * (1 - f.dividendosPct / 100);
}

/** Empresas estatais não visam lucro: margem mínima. */
function aplicarEstatais(estado: EstadoSimulacao): void {
  for (const e of estado.empresas) if (e.estatal && e.ativa) e.margemLucro = R.governo.margemEstatal;
}

/** Fecha a empresa (fuga de capital, carga fiscal): paga o banco, demite todos; o resto fica com `destino`. */
function encerrarEmpresaFiscal(
  estado: EstadoSimulacao,
  emp: Empresa,
  porId: Map<number, Cidadao>,
  sobraParaDono: boolean
): void {
  sacarSaldoEmpresa(estado, emp, emp.saldoBanco || 0);
  const pagoBanco = Math.min(Math.max(0, emp.caixa), emp.dividaBanco);
  estado.reservaBanco += pagoBanco;
  const caloteFiscal = Math.max(0, emp.dividaBanco - pagoBanco);
  if (pagoBanco > 0) razaoDe(estado).amortizado += pagoBanco;
  if (caloteFiscal > 0) registrarCaloteBanco(estado, caloteFiscal);
  const sobra = Math.max(0, emp.caixa - pagoBanco);
  const dono = porId.get(emp.donoId);
  if (dono && sobraParaDono && sobra > 0) {
    dono.dinheiro += sobra;
    dono.totalGanho += sobra;
  }
  emp.caixa = 0;
  emp.dividaBanco = 0;
  for (const fid of emp.funcionariosIds) {
    const f = porId.get(fid);
    if (!f) continue;
    const salAntes = f.salarioMensal;
    f.empresaId = null;
    f.cargo = 'Desempregado';
    f.diasDesempregado = 0;
    f.adiantamentoCiclo = 0;
    f.salarioMensal = 0;
    f.ultimaAcao = `Desempregado: ${emp.nome} fechou as portas`;
    if (emp.setor !== 'seguradora') {
      acionarSeguroDesemprego(estado, f, salAntes, `Desempregado: ${emp.nome} fechou as portas`);
    }
  }
  emp.funcionariosIds = [];
  emp.ativa = false;
  if (emp.setor === 'seguradora') {
    cancelarTodasApolices(estado);
    const st = estatSeguradoraDe(estado);
    st.falida = true;
    st.diaFalencia = estado.dia;
    st.falenciasSeguradora += 1;
  }
  if (dono) {
    const salDono = dono.salarioMensal;
    dono.empresaId = null;
    dono.cargo = 'Desempregado';
    dono.diasDesempregado = 0;
    dono.adiantamentoCiclo = 0;
    dono.salarioMensal = 0;
    if (emp.setor !== 'seguradora') {
      acionarSeguroDesemprego(estado, dono, salDono, `Encerrou ${emp.nome}`);
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SEGURADORA PRIVADA — amortecedor de crises e circulação de dinheiro parado
// Cobre: insolvência empresarial (1x/365d), seguro-desemprego (70% por 30d),
// seguro residencial (reparo pago a construtora/artesão) e auxílio-família (vida).
// NÃO cobre aposentadoria (previdência) nem doenças (motor desativado).
// ─────────────────────────────────────────────────────────────────────────────
const CARENCIA_RESGATE_EMPRESA_DIAS = 365;
const CARENCIA_DESEMPREGO_CIDADAO_DIAS = 120;
const REABERTURA_SEGURADORA_DIAS = 180;

export function criarEstatSeguradoraVazia(): EstatSeguradora {
  return {
    fatorRisco: 1.0,
    apolicesEmpresas: 0,
    apolicesCidadaos: 0,
    empresasSalvas: 0,
    sinistrosDesemprego: 0,
    sinistrosResidenciais: 0,
    sinistrosVida: 0,
    sinistrosSaude: 0,
    premiosCiclo: 0,
    indenizacoesCiclo: 0,
    premiosMes: 0,
    indenizacoesMes: 0,
    premiosTotal: 0,
    indenizacoesTotal: 0,
    impostoSegurosCiclo: 0,
    impostoSegurosMes: 0,
    sinistralidadePct: 0,
    falida: false,
    falenciasSeguradora: 0,
    sinistrosNoCiclo: 0,
  };
}

export function estatSeguradoraDe(estado: EstadoSimulacao): EstatSeguradora {
  if (!estado.seguradora) estado.seguradora = criarEstatSeguradoraVazia();
  return estado.seguradora;
}

export function seguradoraAtivaDe(estado: EstadoSimulacao): Empresa | undefined {
  return estado.empresas.find((e) => e.ativa && e.setor === 'seguradora');
}

function cancelarTodasApolices(estado: EstadoSimulacao): void {
  for (const e of estado.empresas) {
    e.seguroAtivo = false;
    e.seguroPremioMes = 0;
  }
  for (const c of estado.cidadaos) {
    c.seguroAtivo = false;
    c.seguroDesempregoDias = 0;
    c.seguroDesempregoDiario = 0;
  }
  const st = estatSeguradoraDe(estado);
  st.apolicesEmpresas = 0;
  st.apolicesCidadaos = 0;
}

/** Falência sistêmica da seguradora: encerra operações, cancela todas as apólices e emite alerta grave. */
export function falirSeguradora(
  estado: EstadoSimulacao,
  vivosById: Map<number, Cidadao>,
  motivo: string
): void {
  const seg = seguradoraAtivaDe(estado);
  const st = estatSeguradoraDe(estado);
  const nomeSeg = seg?.nome ?? 'Seguradora da Ilha';
  if (seg) {
    contarFechamento(estado, 'falencia_seguradora', seg);
    seg.ativa = false;
    estado.falencias += 1;
    sacarSaldoEmpresa(estado, seg, seg.saldoBanco || 0);
    const pagoBanco = Math.min(Math.max(0, seg.caixa), seg.dividaBanco);
    estado.reservaBanco += pagoBanco;
    const caloteSeg = Math.max(0, seg.dividaBanco - pagoBanco);
    if (pagoBanco > 0) razaoDe(estado).amortizado += pagoBanco;
    if (caloteSeg > 0) registrarCaloteBanco(estado, caloteSeg);
    const sobra = Math.max(0, seg.caixa - pagoBanco);
    const dono = vivosById.get(seg.donoId);
    if (dono && sobra > 0) {
      dono.dinheiro += sobra;
      dono.totalGanho += sobra;
    }
    seg.caixa = 0;
    seg.dividaBanco = 0;
    for (const fid of seg.funcionariosIds) {
      const f = vivosById.get(fid);
      if (!f) continue;
      f.empresaId = null;
      f.cargo = 'Desempregado';
      f.diasDesempregado = 0;
      f.adiantamentoCiclo = 0;
      f.salarioMensal = 0;
      f.ultimaAcao = `Desempregado após colapso de ${nomeSeg}`;
    }
    seg.funcionariosIds = [];
    if (dono) {
      dono.empresaId = null;
      dono.cargo = 'Desempregado';
      dono.diasDesempregado = 0;
      dono.adiantamentoCiclo = 0;
      dono.salarioMensal = 0;
      dono.ultimaAcao = `Faliu com ${nomeSeg}`;
    }
  }
  cancelarTodasApolices(estado);
  st.falida = true;
  st.diaFalencia = estado.dia;
  st.falenciasSeguradora += 1;
  adicionarLog(
    estado,
    'crise',
    `Dia ${estado.dia}: COLAPSO DA SEGURADORA — ${nomeSeg} faliu (${motivo}). Todas as apólices ativas foram canceladas!`
  );
}

function tentarPagarSinistro(
  estado: EstadoSimulacao,
  seg: Empresa | undefined,
  valor: number,
  vivosById: Map<number, Cidadao>,
  motivoFalencia: string
): boolean {
  if (!seg || !seg.ativa || !(valor > 0)) return false;
  garantirCaixa(estado, seg, valor);
  if (seg.estatal && seg.caixa < valor) {
    const falta = valor - seg.caixa;
    if (resgatarTesouro(estado, falta)) {
      estado.caixaGoverno -= falta;
      registrarFiscal(estado, 'aportesEstatais', falta, false);
      seg.caixa += falta;
    }
  }
  if (seg.caixa >= valor) {
    seg.caixa -= valor;
    const st = estatSeguradoraDe(estado);
    st.indenizacoesCiclo += valor;
    st.indenizacoesTotal += valor;
    st.ultimoSinistroDia = estado.dia;
    st.sinistrosNoCiclo += 1;
    return true;
  }
  falirSeguradora(estado, vivosById, motivoFalencia);
  return false;
}

/** Cobrança/renovação mensal de apólices empresariais e pessoais + decaimento de risco em períodos calmos. */
function executarSeguradoraMensal(
  estado: EstadoSimulacao,
  vivos: Cidadao[],
  vivosById: Map<number, Cidadao>,
  inicial = false
): void {
  const st = estatSeguradoraDe(estado);
  if (!inicial) {
    st.premiosMes = Number(st.premiosCiclo.toFixed(2));
    st.indenizacoesMes = Number(st.indenizacoesCiclo.toFixed(2));
    st.impostoSegurosMes = Number(st.impostoSegurosCiclo.toFixed(2));
    st.sinistralidadePct =
      st.premiosCiclo > 0
        ? Number(Math.min(999, (st.indenizacoesCiclo / st.premiosCiclo) * 100).toFixed(1))
        : st.indenizacoesCiclo > 0
          ? 100
          : 0;
    st.premiosCiclo = 0;
    st.indenizacoesCiclo = 0;
    st.impostoSegurosCiclo = 0;
  }

  const seg = seguradoraAtivaDe(estado);
  if (!seg) {
    cancelarTodasApolices(estado);
    return;
  }
  st.falida = false;

  if (!inicial) {
    if (st.sinistrosNoCiclo === 0) {
      st.fatorRisco = Number(Math.max(1.0, st.fatorRisco - 0.08).toFixed(2));
    } else if (st.sinistralidadePct < 55) {
      st.fatorRisco = Number(Math.max(1.0, st.fatorRisco - 0.06).toFixed(2));
    } else if (st.sinistralidadePct < 75) {
      st.fatorRisco = Number(Math.max(1.0, st.fatorRisco - 0.03).toFixed(2));
    }
    st.sinistrosNoCiclo = 0;
  }

  const fisc = fiscalAvancado(estado);
  const aliqIof = fisc ? Math.max(0, (fisc.iofSegurosPct ?? 0) / 100) : 0;
  const encargoFolha = fisc ? fisc.folhaPct / 100 : 0;
  const precoComida = Math.max(0.5, estado.precoMedioComida || precoComidaRef());

  let apolicesEmp = 0;
  for (const emp of estado.empresas) {
    if (!emp.ativa || emp.estatal || emp.setor === 'seguradora' || emp.setor === 'banco') {
      emp.seguroAtivo = false;
      emp.seguroPremioMes = 0;
      continue;
    }
    const folha = emp.funcionariosIds.reduce((s, fid) => s + (vivosById.get(fid)?.salarioMensal ?? 0), 0);
    const baseCusto = folha * (1 + encargoFolha) + (emp.proLabore || emp.salarioBase * 1.5) + (emp.custoAdminMensal || 0);
    const agravoPrejuizo = emp.ciclosPrejuizo >= 1 ? 1.25 : 1.0;
    const premioBase = Math.max(10, baseCusto * 0.045 * st.fatorRisco * agravoPrejuizo);
    const iof = premioBase * aliqIof;
    const total = premioBase + iof;
    // Empresa contrata/renova automaticamente se tiver caixa confortável (> 5x o prêmio mensal)
    garantirCaixa(estado, emp, total * 5 + 1);
    if (emp.caixa > total * 5) {
      emp.caixa -= total;
      seg.caixa += premioBase;
      seg.receitaCiclo += premioBase;
      seg.vendasDia += 1;
      if (iof > 0) {
        registrarFiscal(estado, 'iofSeguros', iof);
        st.impostoSegurosCiclo += iof;
      }
      emp.seguroAtivo = true;
      emp.seguroPremioMes = Number(total.toFixed(2));
      st.premiosCiclo += premioBase;
      st.premiosTotal += premioBase;
      apolicesEmp += 1;
    } else {
      emp.seguroAtivo = false;
      emp.seguroPremioMes = 0;
    }
  }

  let apolicesCid = 0;
  const salRef = Math.max(60, estado.salarioMedioPrivado || 195);
  for (const c of vivos) {
    const aposentado = c.idadeDias >= 65 * 365 && c.empresaId === null;
    if (
      c.idadeDias < 16 * 365 ||
      aposentado ||
      c.cargo === 'Desempregado' ||
      c.diasSemComer > 0
    ) {
      c.seguroAtivo = false;
      continue;
    }
    const rendaRef =
      c.salarioMensal > 0
        ? c.salarioMensal
        : Math.max(salRef * 0.5, c.rendaAutonomaUltimoMes || c.rendaAutonomaCiclo || 0);
    const premioBase = limitar(rendaRef * 0.028 * st.fatorRisco, 3.0, 42 * st.fatorRisco);
    const iof = premioBase * aliqIof;
    const total = premioBase + iof;
    // Barato e atraente (~2,8% do salário base): desiste se risco+IOF passar de 12% da renda
    const reservaMin = Math.max(18, precoComida * 10 + total * 2.5);
    if (total <= rendaRef * 0.12 && c.dinheiro > reservaMin) {
      c.dinheiro -= total;
      c.totalGasto += total;
      if (!inicial) registrarGasto(estado, 'servicos', total);
      seg.caixa += premioBase;
      seg.receitaCiclo += premioBase;
      seg.vendasDia += 1;
      if (iof > 0) {
        registrarFiscal(estado, 'iofSeguros', iof);
        st.impostoSegurosCiclo += iof;
      }
      c.seguroAtivo = true;
      c.ultimoSalarioSegurado = Math.round(rendaRef);
      st.premiosCiclo += premioBase;
      st.premiosTotal += premioBase;
      apolicesCid += 1;
    } else {
      c.seguroAtivo = false;
    }
  }

  st.apolicesEmpresas = apolicesEmp;
  st.apolicesCidadaos = apolicesCid;
  if (inicial) {
    st.premiosMes = Number(st.premiosCiclo.toFixed(2));
    st.premiosCiclo = 0;
  }
  const capApolices = Math.max(1, (seg.funcionariosIds.length + 1) * 35);
  seg.ocupacaoServico = Math.min(1, (apolicesEmp + apolicesCid) / capApolices);
  seg.demandaReprimidaServico = Math.max(0, apolicesEmp + apolicesCid - capApolices);
}

/**
 * Gatilho corporativo: antes de uma empresa falir e fechar, aciona o seguro contra insolvência.
 * Injeta ~20 dias de folha + custos básicos. Carência de 365 dias por empresa.
 */
function tentarResgateSeguradora(
  estado: EstadoSimulacao,
  emp: Empresa,
  vivosById: Map<number, Cidadao>
): boolean {
  if (!emp.seguroAtivo || emp.estatal || emp.setor === 'banco' || emp.setor === 'seguradora') return false;
  if (emp.ultimoSinistroDia !== undefined && estado.dia - emp.ultimoSinistroDia < CARENCIA_RESGATE_EMPRESA_DIAS) {
    return false;
  }
  const seg = seguradoraAtivaDe(estado);
  if (!seg) return false;
  const fisc = fiscalAvancado(estado);
  const encargo = fisc ? fisc.folhaPct / 100 : 0;
  const folha = emp.funcionariosIds.reduce((s, fid) => s + (vivosById.get(fid)?.salarioMensal ?? 0), 0);
  const custoMensal = folha * (1 + encargo) + (emp.proLabore || emp.salarioBase * 1.5) + (emp.custoAdminMensal || 0);
  const resgate = Math.round(Math.max(85, (custoMensal * 20) / 30));
  const pago = tentarPagarSinistro(
    estado,
    seg,
    resgate,
    vivosById,
    `sem saldo para resgatar ${emp.nome} ($${resgate})`
  );
  if (!pago) return false;
  emp.caixa += resgate;
  emp.ciclosPrejuizo = 0;
  emp.mesesSemPagarJuros = 0;
  emp.ultimoSinistroDia = estado.dia;
  const st = estatSeguradoraDe(estado);
  st.empresasSalvas += 1;
  st.fatorRisco = Number(Math.min(3.5, st.fatorRisco + 0.16).toFixed(2));
  adicionarLog(
    estado,
    'empresa',
    `Dia ${estado.dia}: SEGURO — ${seg.nome} salvou ${emp.nome} da falência com resgate de $${resgate} (carência de ${CARENCIA_RESGATE_EMPRESA_DIAS} dias).`
  );
  return true;
}

/** Ativa seguro-desemprego (~70% do último salário por 30 dias) ao demitir/fechar empresa. */
function acionarSeguroDesemprego(
  estado: EstadoSimulacao,
  c: Cidadao,
  ultimoSalario: number,
  motivo: string
): void {
  if (!c.seguroAtivo || c.idadeDias < 16 * 365 || c.idadeDias >= 65 * 365) return;
  if (c.ultimoDesempSeguroDia !== undefined && estado.dia - c.ultimoDesempSeguroDia < CARENCIA_DESEMPREGO_CIDADAO_DIAS) {
    return;
  }
  const seg = seguradoraAtivaDe(estado);
  if (!seg) return;
  const baseSal = Math.max(ultimoSalario || 0, c.ultimoSalarioSegurado || 0);
  if (baseSal <= 0) return;
  const beneficioMensal = baseSal * 0.7;
  const diario = Number((beneficioMensal / 30).toFixed(2));
  if ((c.seguroDesempregoDias ?? 0) > 0 && (c.seguroDesempregoDiario ?? 0) >= diario) return;
  c.seguroDesempregoDias = 30;
  c.seguroDesempregoDiario = diario;
  c.ultimoSalarioSegurado = Math.round(baseSal);
  c.ultimoDesempSeguroDia = estado.dia;
  c.ultimaAcao = `${motivo} · seguro-desemprego ($${Math.round(beneficioMensal)}/30d)`;
  const st = estatSeguradoraDe(estado);
  st.sinistrosDesemprego += 1;
  st.fatorRisco = Number(Math.min(3.5, st.fatorRisco + 0.015).toFixed(2));
}

/** Auxílio-família / seguro de vida: se um trabalhador segurado morre com dependentes vivos. */
function acionarSeguroVida(
  estado: EstadoSimulacao,
  falecido: Cidadao,
  herdeiros: Cidadao[],
  survById: Map<number, Cidadao>
): void {
  if (!falecido.seguroAtivo || falecido.idadeDias < 16 * 365) return;
  if (falecido.idadeDias >= 65 * 365 && falecido.empresaId === null && falecido.cargo !== 'Autônomo') return;
  const seg = seguradoraAtivaDe(estado);
  if (!seg) return;
  // Dependentes: cônjuge/filhos vivos ou demais moradores da mesma casa
  let dependentes = herdeiros.filter((h) => h.vivo && h.id !== falecido.id);
  if (dependentes.length === 0 && falecido.casaId != null && estado.casas) {
    const casa = estado.casas.find((h) => h.id === falecido.casaId);
    if (casa) {
      dependentes = casa.moradoresIds
        .map((id) => survById.get(id))
        .filter((m): m is Cidadao => Boolean(m && m.vivo && m.id !== falecido.id));
    }
  }
  if (dependentes.length === 0) return;
  const baseSal = Math.max(falecido.ultimoSalarioSegurado || 0, falecido.salarioMensal || 0, estado.salarioMedioPrivado || 195);
  const indenizacao = Math.round(Math.max(100, baseSal * 1.5));
  const pago = tentarPagarSinistro(
    estado,
    seg,
    indenizacao,
    survById,
    `sem saldo para auxílio-família de ${falecido.nome} ($${indenizacao})`
  );
  if (!pago) return;
  const cota = indenizacao / dependentes.length;
  for (const dep of dependentes) {
    dep.dinheiro += cota;
    dep.totalGanho += cota;
  }
  const st = estatSeguradoraDe(estado);
  st.sinistrosVida += 1;
  st.fatorRisco = Number(Math.min(3.5, st.fatorRisco + 0.06).toFixed(2));
  adicionarLog(
    estado,
    'social',
    `Dia ${estado.dia}: SEGURO DE VIDA — ${seg.nome} pagou $${indenizacao} de auxílio-família aos dependentes de ${falecido.nome}.`
  );
}

/** Rotina diária da seguradora: paga parcelas do seguro-desemprego e cobre reparos residenciais pesados. */
function executarSeguradoraDiario(
  estado: EstadoSimulacao,
  vivos: Cidadao[],
  vivosById: Map<number, Cidadao>
): void {
  const seg = seguradoraAtivaDe(estado);

  // 1. Parcela diária do seguro-desemprego (pára assim que o cidadão consegue outro emprego)
  for (const c of vivos) {
    const dias = c.seguroDesempregoDias ?? 0;
    if (dias <= 0) continue;
    if (c.cargo !== 'Desempregado') {
      c.seguroDesempregoDias = 0;
      c.seguroDesempregoDiario = 0;
      continue;
    }
    if (!seg || !seg.ativa) {
      c.seguroDesempregoDias = 0;
      c.seguroDesempregoDiario = 0;
      continue;
    }
    const parcela = Math.max(0, c.seguroDesempregoDiario ?? 0);
    if (parcela > 0) {
      if (
        tentarPagarSinistro(
          estado,
          seg,
          parcela,
          vivosById,
          `sem saldo para seguro-desemprego de ${c.nome}`
        )
      ) {
        c.dinheiro += parcela;
        c.totalGanho += parcela;
        c.seguroDesempregoDias = dias - 1;
        if (c.seguroDesempregoDias <= 0) c.seguroDesempregoDiario = 0;
      } else {
        return; // Seguradora acabou de falir e cancelou todas as apólices
      }
    } else {
      c.seguroDesempregoDias = 0;
    }
  }

  // 2. Seguro Residencial: reparo pesado / avaria climática ou de crise pago a construtora ou artesão
  if (!seg || !seg.ativa || !estado.casas || estado.casas.length === 0) return;
  const emCrise =
    estado.congelamentoAtivo ||
    estado.aliquotaImposto >= 50 ||
    estado.dia - (estado.diaUltimaRevolta ?? -999) < 30;
  const chanceCasaDia = emCrise ? 0.0045 : 0.001;
  const escalaPreco = limitar(precoRefNaoComida(estado.precoMedioComida || precoComidaRef()) / 4.4, 0.8, 4);
  const construtoras = estado.empresas
    .filter((e) => e.ativa && e.setor === 'construtora')
    .sort((a, b) => a.precoFator - b.precoFator);
  const artesaos = vivos.filter(
    (x) => x.profissao === 'artesao' && x.empresaId === null && x.cargo === 'Autônomo' && x.idadeDias >= 16 * 365
  );
  if (construtoras.length === 0 && artesaos.length === 0) return;

  for (const casa of estado.casas) {
    if (!seg.ativa) break;
    if (casa.publica || casa.nivel < 1 || casa.donoId === null) continue;
    const dono = vivosById.get(casa.donoId);
    if (!dono || !dono.seguroAtivo) continue;
    if (aleatorio() >= chanceCasaDia) continue;

    const custoReparo = Math.round((18 + casa.nivel * 14) * escalaPreco);
    const pago = tentarPagarSinistro(
      estado,
      seg,
      custoReparo,
      vivosById,
      `sem saldo para sinistro residencial na casa de ${dono.nome} ($${custoReparo})`
    );
    if (!pago) break;

    let prestadorNome = '';
    if (construtoras.length > 0) {
      const cons = construtoras[Math.floor(aleatorio() * Math.min(2, construtoras.length))];
      cons.caixa += custoReparo;
      cons.receitaCiclo += custoReparo;
      cons.vendasDia += 1;
      prestadorNome = cons.nome;
    } else {
      const art = artesaos[Math.floor(aleatorio() * artesaos.length)];
      art.dinheiro += custoReparo;
      art.totalGanho += custoReparo;
      art.rendaAutonomaCiclo += custoReparo;
      art.vendeuHoje += 1;
      prestadorNome = art.nome;
    }
    dono.necMoradia = Math.min(dono.tetoMoradia ?? 80, (dono.necMoradia ?? 60) + 22);
    const st = estatSeguradoraDe(estado);
    st.sinistrosResidenciais += 1;
    st.fatorRisco = Number(Math.min(3.5, st.fatorRisco + 0.02).toFixed(2));
    adicionarLog(
      estado,
      'construcao',
      `Dia ${estado.dia}: SEGURO RESIDENCIAL — ${seg.nome} cobriu reparo de $${custoReparo} na casa de ${dono.nome} (pago a ${prestadorNome}).`
    );
  }
}

/**
 * Clínica e Farmácia:
 * 1) Seguro/plano de saúde bem barato pago mensalmente pelos mobs direto à clínica (entra no orçamento de 'saude').
 * 2) Loja farmácia: venda diária de remédios/vitaminas com limite de capacidade da equipe (sobe demanda para contratar).
 */
function executarClinicaFarmacia(
  estado: EstadoSimulacao,
  vivos: Cidadao[],
  vivosById: Map<number, Cidadao>
): void {
  const clinicas = estado.empresas
    .filter((e) => e.ativa && e.setor === 'clinica' && vivosById.has(e.donoId))
    .sort((a, b) => a.precoFator - b.precoFator);
  if (clinicas.length === 0) return;

  const f = fiscalAvancado(estado);
  const aliq = Math.max(0, (f ? f.ivaPct : estado.aliquotaImposto) / 100);
  const precoComida = Math.max(0.5, estado.precoMedioComida || precoComidaRef());
  const escalaComida = Math.max(0.8, precoComida / precoComidaRef());
  const salRef = Math.max(60, estado.salarioMedioPrivado || 195);

  const slots = clinicas.map((emp) => {
    emp.producaoDia = 0;
    const capTotal = Math.max(4, (emp.funcionariosIds.length + 1) * 7);
    const capFarmacia = Math.max(2, capTotal - Math.max(2, (emp.funcionariosIds.length + 1) * 2));
    return { emp, capFarmacia, atendidos: 0 };
  });

  // 1. Seguro/plano de saúde barato pago à Clínica (1/30 por dia para fluxo contínuo de caixa)
  let planoIdx = 0;
  for (const c of vivos) {
    if (c.idadeDias < 16 * 365 || c.diasSemComer > 0 || (c.presoAteDia ?? 0) > estado.dia) continue;
    const venceHoje = c.planoSaudeAteDia === undefined || c.id % 30 === estado.dia % 30;
    if (!venceHoje) continue;

    const clinica = clinicas[planoIdx % clinicas.length];
    planoIdx++;
    if (c.id === clinica.donoId) continue;

    const rendaRef =
      c.salarioMensal > 0
        ? c.salarioMensal
        : Math.max(salRef * 0.5, c.rendaAutonomaUltimoMes || c.rendaAutonomaCiclo || 0);
    // Bem baratinho (~2% da renda, mínimo $2.20, no mesmo padrão baixo da seguradora)
    const basePlano = Number((limitar(rendaRef * 0.02, 2.2, 14) * escalaComida * (clinica.precoFator || 1)).toFixed(2));
    const totalPlano = Number((basePlano * (1 + aliq)).toFixed(2));
    const reservaMin = Math.max(12, precoComida * 6 + totalPlano * 2);
    if (c.dinheiro > reservaMin) {
      c.dinheiro -= totalPlano;
      c.totalGasto += totalPlano;
      registrarGasto(estado, 'saude', totalPlano);
      clinica.caixa += basePlano;
      clinica.receitaCiclo += basePlano;
      clinica.vendasDia += 1;
      if (totalPlano > basePlano) receberImposto(estado, 'consumo', totalPlano - basePlano);
      c.planoSaudeAteDia = estado.dia + 30;
    }
  }

  // 2. Loja Farmácia: compra diária de remédios/vitaminas dentro da capacidade da equipe
  let reprimidosFarmacia = 0;
  const clientes = [...vivos].sort(() => aleatorio() - 0.5);
  for (const c of clientes) {
    if (c.idadeDias < 16 * 365 || c.diasSemComer > 0 || (c.presoAteDia ?? 0) > estado.dia) continue;
    const saudeAtual = c.saude ?? 100;
    const chanceCompra = c.doenca ? 0.22 : saudeAtual < 92 ? 0.14 : 0.045;
    if (aleatorio() >= chanceCompra) continue;

    const slot = slots
      .filter((s) => s.atendidos < s.capFarmacia && s.emp.donoId !== c.id)
      .sort((a, b) => a.emp.precoFator - b.emp.precoFator || a.atendidos - b.atendidos)[0];
    if (!slot) {
      reprimidosFarmacia++;
      continue;
    }

    const baseFarm = Number((4.0 * escalaComida * (slot.emp.precoFator || 1)).toFixed(2));
    const totalFarm = Number((baseFarm * (1 + aliq)).toFixed(2));
    const reservaMin = Math.max(14, precoComida * 7 + totalFarm * 2);
    if (c.dinheiro <= reservaMin) continue;

    c.dinheiro -= totalFarm;
    c.totalGasto += totalFarm;
    registrarGasto(estado, 'saude', totalFarm);
    slot.emp.caixa += baseFarm;
    slot.emp.receitaCiclo += baseFarm;
    slot.emp.vendasDia += 1;
    if (totalFarm > baseFarm) receberImposto(estado, 'consumo', totalFarm - baseFarm);
    c.saude = Math.min(100, saudeAtual + (c.doenca ? 3 : 5));
    c.ultimaAcao = `Comprou remédio na ${slot.emp.nome}`;
    slot.atendidos += 1;
  }

  for (const s of slots) {
    s.emp.producaoDia = s.atendidos;
    s.emp.producaoTotal = (s.emp.producaoTotal ?? 0) + s.atendidos;
    const capTotal = Math.max(4, (s.emp.funcionariosIds.length + 1) * 7);
    s.emp.capacidadeProducao = capTotal;
    if (!estado.saudeIndividual) {
      const ocup = s.capFarmacia > 0 ? Math.min(1, s.atendidos / s.capFarmacia) : 0;
      s.emp.ocupacaoServico = (s.emp.ocupacaoServico ?? 0.5) * 0.88 + ocup * 0.12;
    }
    s.emp.demandaReprimidaServico =
      (s.emp.demandaReprimidaServico ?? 0) * 0.85 + (reprimidosFarmacia / slots.length) * 0.15;
  }
}

/**
 * Vigilância Privada por sistema de capacidade em pontos:
 * - Cada vigilante (funcionários contratados + dono) gera 150 pontos de capacidade.
 * - Cada empresa protegida consome 4 pontos; cada casa protegida consome 1 ponto por morador adulto vivo.
 * - Reseta vigilanciaAtiva = false a cada ciclo, ordena clientes solventes (maior caixa / maior renda)
 *   e ativa enquanto houver pontosDisponiveis; sem pontos, os restantes ficam desprotegidos.
 */
function executarVigilanciaPrivada(
  estado: EstadoSimulacao,
  vivos: Cidadao[],
  vivosById: Map<number, Cidadao>
): void {
  const policiaAtiva = (estado.policiaPct ?? 0) > 0;
  const vigilancias = estado.empresas
    .filter((e) => e.ativa && e.setor === 'vigilancia' && vivosById.has(e.donoId))
    .sort((a, b) => a.precoFator - b.precoFator);

  // 1. Resetar vigilanciaAtiva = false em todas as empresas e casas antes de distribuir pontos
  for (const e of estado.empresas) {
    e.vigilanciaAtiva = false;
    if (!estado.crimeSeguranca || policiaAtiva || vigilancias.length === 0) {
      e.vigilanciaTaxaMes = 0;
    }
  }
  for (const h of estado.casas ?? []) {
    h.vigilanciaAtiva = false;
  }

  if (!estado.crimeSeguranca || policiaAtiva || vigilancias.length === 0) {
    return;
  }

  const f = fiscalAvancado(estado);
  const aliq = Math.max(0, (f ? f.ivaPct : estado.aliquotaImposto) / 100);
  const escalaComida = Math.max(0.8, (estado.precoMedioComida || precoComidaRef()) / precoComidaRef());

  const slotsVig = vigilancias.map((v) => {
    const cap = (v.funcionariosIds.length + 1) * 150;
    return { v, cap, pontosDisponiveis: cap, usados: 0 };
  });
  const menorPrecoFator = Math.min(...vigilancias.map((v) => v.precoFator || 1));

  type CandidatoVig =
    | {
        tipo: 'empresa';
        emp: Empresa;
        custoPontos: number;
        prioridade: number;
      }
    | {
        tipo: 'casa';
        casa: Casa;
        pagador: Cidadao;
        adultosQtd: number;
        custoPontos: number;
        prioridade: number;
      };

  const candidatos: CandidatoVig[] = [];

  // 2a. Empresas interessadas com saldo para pagar (priorizando maior caixa)
  const taxaEmpRef = Number(
    (Math.max(4, 5.5 * escalaComida * menorPrecoFator) * (1 + aliq)).toFixed(2)
  );
  for (const emp of estado.empresas) {
    if (!emp.ativa || emp.estatal || emp.setor === 'vigilancia' || emp.setor === 'banco' || emp.setor === 'seguradora') {
      emp.vigilanciaTaxaMes = 0;
      continue;
    }
    const jaPagou = emp.vigilanciaPagoDia !== undefined && estado.dia - emp.vigilanciaPagoDia < 30;
    const dispVig = emp.caixa + Math.max(0, emp.saldoBanco || 0);
    if ((jaPagou && dispVig > 5) || (!jaPagou && dispVig > taxaEmpRef * 4)) {
      candidatos.push({
        tipo: 'empresa',
        emp,
        custoPontos: 4,
        prioridade: dispVig * 0.22,
      });
    } else {
      emp.vigilanciaTaxaMes = 0;
    }
  }

  // 2b. Casas interessadas com saldo para pagar (priorizando moradores de maior renda)
  for (const casa of estado.casas ?? []) {
    if (casa.publica || casa.moradoresIds.length === 0) continue;
    const adultos = casa.moradoresIds
      .map((id) => vivosById.get(id))
      .filter((m): m is Cidadao => Boolean(m && m.idadeDias >= 16 * 365));
    if (adultos.length === 0) continue;

    const custoPontos = adultos.length; // 1 ponto por morador adulto vivo
    const pagador = [...adultos].sort((a, b) => b.dinheiro - a.dinheiro)[0];
    const maiorRenda = Math.max(
      ...adultos.map((m) => Math.max(rendaMensalCidadao(m), m.dinheiro * 0.25))
    );
    const baseCasaRef = Math.max(1.5, Math.min(6.0, 1.8 + 0.7 * custoPontos)) * escalaComida * menorPrecoFator;
    const totalCasaRef = Number((baseCasaRef * (1 + aliq)).toFixed(2));
    const jaPagou = casa.vigilanciaPagoDia !== undefined && estado.dia - casa.vigilanciaPagoDia < 30;
    if ((jaPagou && pagador.dinheiro > 2) || (!jaPagou && pagador.dinheiro > totalCasaRef * 3)) {
      candidatos.push({
        tipo: 'casa',
        casa,
        pagador,
        adultosQtd: custoPontos,
        custoPontos,
        prioridade: maiorRenda,
      });
    }
  }

  // Ordenar clientes interessados por capacidade financeira (maior caixa / maior renda)
  candidatos.sort((a, b) => b.prioridade - a.prioridade);

  // 3. Distribuir pontosDisponiveis; quando os pontos acabam, restantes ficam com vigilanciaAtiva = false
  let pontosReprimidos = 0;
  for (const cand of candidatos) {
    const slot = slotsVig
      .filter((s) => s.pontosDisponiveis >= cand.custoPontos)
      .sort((a, b) => b.pontosDisponiveis - a.pontosDisponiveis || a.v.precoFator - b.v.precoFator)[0];

    if (!slot) {
      pontosReprimidos += cand.custoPontos;
      if (cand.tipo === 'empresa') cand.emp.vigilanciaTaxaMes = 0;
      continue;
    }

    slot.pontosDisponiveis -= cand.custoPontos;
    slot.usados += cand.custoPontos;
    const vig = slot.v;

    if (cand.tipo === 'empresa') {
      const emp = cand.emp;
      emp.vigilanciaAtiva = true;
      const base = Number((Math.max(4, 5.5 * escalaComida * (vig.precoFator || 1))).toFixed(2));
      const total = Number((base * (1 + aliq)).toFixed(2));
      const precisaCobrar = emp.vigilanciaPagoDia === undefined || estado.dia - emp.vigilanciaPagoDia >= 30;
      if (precisaCobrar && garantirCaixa(estado, emp, total)) {
        emp.caixa -= total;
        vig.caixa += base;
        vig.receitaCiclo += base;
        vig.vendasDia += 1;
        if (total > base) receberImposto(estado, 'consumo', total - base);
        emp.vigilanciaPagoDia = estado.dia;
        emp.vigilanciaTaxaMes = total;
      } else if (!emp.vigilanciaTaxaMes) {
        emp.vigilanciaTaxaMes = total;
      }
    } else {
      const { casa, pagador, adultosQtd } = cand;
      casa.vigilanciaAtiva = true;
      const base = Number(
        (Math.max(1.5, Math.min(6.0, 1.8 + 0.7 * adultosQtd)) * escalaComida * (vig.precoFator || 1)).toFixed(2)
      );
      const total = Number((base * (1 + aliq)).toFixed(2));
      const precisaCobrar = casa.vigilanciaPagoDia === undefined || estado.dia - casa.vigilanciaPagoDia >= 30;
      if (precisaCobrar && pagador.dinheiro >= total) {
        pagador.dinheiro -= total;
        pagador.totalGasto += total;
        registrarGasto(estado, 'servicos', total);
        vig.caixa += base;
        vig.receitaCiclo += base;
        vig.vendasDia += 1;
        if (total > base) receberImposto(estado, 'consumo', total - base);
        casa.vigilanciaPagoDia = estado.dia;
      }
    }
  }

  for (const s of slotsVig) {
    s.v.capacidadeProducao = s.cap;
    s.v.producaoDia = s.usados;
    s.v.producaoTotal = (s.v.producaoTotal ?? 0) + s.usados;
    const ocup = s.cap > 0 ? Math.min(1, s.usados / s.cap) : 0;
    s.v.ocupacaoServico = (s.v.ocupacaoServico ?? 0.5) * 0.85 + ocup * 0.15;
    s.v.demandaReprimidaServico =
      (s.v.demandaReprimidaServico ?? 0) * 0.8 + (pontosReprimidos / slotsVig.length) * 0.2;
  }
}

/** Mensal: cobra o IGF dos patrimônios acima do teto. */
function cobrarIGF(estado: EstadoSimulacao, vivos: Cidadao[], empresasById: Map<number, Empresa>): void {
  const f = fiscalAvancado(estado);
  if (!f || f.igfPct <= 0) return;
  const teto = igfTeto(estado);
  for (const c of vivos) {
    if (c.idadeDias < 18 * 365 || c.cargo === 'Político' || c.cargo === 'Servidor Público') continue;
    const emp = c.cargo === 'Dono / CEO' && c.empresaId !== null ? empresasById.get(c.empresaId) : undefined;
    const patr = c.dinheiro + (c.poupanca || 0) + (emp && !emp.estatal ? emp.valorMercado : 0);
    if (patr <= teto) continue;
    let devido = ((patr - teto) * f.igfPct) / 100 / 12;
    // Paga do bolso; depois da poupança; por fim o dono tira da empresa (até metade do caixa)
    let pago = Math.min(devido, Math.max(0, c.dinheiro));
    c.dinheiro -= pago;
    devido -= pago;
    if (devido > 0.01 && (c.poupanca || 0) > 0) {
      const saque = sacarPoupanca(estado, c, devido);
      pago += saque;
      devido -= saque;
    }
    if (devido > 0.01 && emp) {
      const dispEmp = Math.max(0, emp.caixa) + Math.max(0, emp.saldoBanco || 0);
      const alvoTira = Math.min(devido, dispEmp * R.governo.igfMaxCaixaEmpresa);
      garantirCaixa(estado, emp, alvoTira);
      const tira = Math.min(alvoTira, Math.max(0, emp.caixa));
      emp.caixa -= tira;
      pago += tira;
    }
    if (pago > 0) {
      c.totalGasto += pago;
      registrarFiscal(estado, 'igf', pago);
    }
  }
}

export function igfTeto(estado: EstadoSimulacao): number {
  const f = estado.fiscal;
  return Math.max(60, (estado.salarioMedioPrivado || 195) * 12 * (f?.igfTetoAnos ?? R.governo.fiscalPadrao.igfTetoAnos));
}

/** Mensal, depois das mortes: quem tem fortuna acima do teto e é muito taxado vende tudo e vai embora com a família. */
function executarFugaECarga(estado: EstadoSimulacao, sobreviventes: Cidadao[], porId: Map<number, Cidadao>): void {
  const f = fiscalAvancado(estado);
  if (!f) return;
  if (!estado.arrecadacaoFiscal) estado.arrecadacaoFiscal = arrecadacaoFiscalVazia();
  const empresasById = new Map<number, Empresa>(estado.empresas.filter((e) => e.ativa).map((e) => [e.id, e]));

  // 1. Fuga de capitais por causa do IGF
  if (f.igfPct > R.governo.fuga.igfMinimoPct) {
    const teto = igfTeto(estado);
    const pFuga = limitar((f.igfPct - R.governo.fuga.igfMinimoPct) / R.governo.fuga.igfParaChanceMaxima, 0, R.governo.fuga.chanceMaxima);
    let saidas = 0;
    for (const c of sobreviventes) {
      if (!c.vivo || saidas >= R.governo.fuga.maxFamiliasPorDia) continue;
      if (c.idadeDias < 18 * 365 || c.cargo === 'Político' || c.cargo === 'Servidor Público') continue;
      const emp = c.cargo === 'Dono / CEO' && c.empresaId !== null ? empresasById.get(c.empresaId) : undefined;
      const patr = c.dinheiro + (c.poupanca || 0) + (emp && !emp.estatal ? emp.valorMercado : 0);
      if (patr <= teto || aleatorio() >= pFuga) continue;

      // Família que vai junto: filhos menores ou da mesma casa, mais o outro genitor
      const familia = new Map<number, Cidadao>();
      familia.set(c.id, c);
      for (const fid of c.filhosIds) {
        const filho = porId.get(fid);
        if (!filho || !filho.vivo || filho.cargo === 'Dono / CEO' || filho.cargo === 'Político') continue;
        if (filho.idadeDias < 18 * 365 || (c.casaId != null && filho.casaId === c.casaId)) {
          familia.set(filho.id, filho);
          const outro = [filho.paiId, filho.maeId].find((id) => id !== null && id !== c.id);
          const par = outro != null ? porId.get(outro) : undefined;
          if (par && par.vivo && par.cargo !== 'Dono / CEO' && par.cargo !== 'Político' && par.cargo !== 'Servidor Público') {
            familia.set(par.id, par);
          }
        }
      }
      if (emp) {
        const valorEmpresa = emp.valorMercado + Math.max(0, emp.caixa - emp.dividaBanco);
        encerrarEmpresaFiscal(estado, emp, porId, false);
        estado.arrecadacaoFiscal!.capitalFugido += valorEmpresa;
        estado.arrecadacaoFiscal!.empresasFechadasFuga += 1;
      }
      let levado = 0;
      for (const m of familia.values()) {
        const dep = (m.poupanca || 0) + (m.fundoPrevidencia || 0);
        const saque = Math.min(dep, Math.max(0, estado.reservaBanco));
        estado.reservaBanco -= saque;
        levado += Math.max(0, m.dinheiro) + saque;
        m.dinheiro = 0;
        m.poupanca = 0;
        m.fundoPrevidencia = 0;
        // Sai do emprego (se for empregado de outra empresa)
        if (m.empresaId !== null && m.cargo !== 'Dono / CEO') {
          const eAnt = estado.empresas.find((e) => e.id === m.empresaId);
          if (eAnt) eAnt.funcionariosIds = eAnt.funcionariosIds.filter((id) => id !== m.id);
        }
        m.empresaId = null;
        m.vivo = false;
        m.causaMorte = 'emigrou';
        m.ultimaAcao = `Emigrou do país (fuga de capitais por causa do IGF)`;
      }
      estado.arrecadacaoFiscal!.emigrados += familia.size;
      estado.arrecadacaoFiscal!.capitalFugido += levado;
      saidas += 1;
      adicionarLog(
        estado,
        'crise',
        `Dia ${estado.dia}: FUGA DE CAPITAIS — ${c.nome}${emp ? ` fechou ${emp.nome}` : ''} e deixou o país com ${familia.size - 1 > 0 ? `a família (${familia.size} pessoas)` : 'a fortuna'}, levando $${levado.toFixed(0)}.`
      );
    }
  }

  // 2. Carga sobre o lucro tão alta que o empresário joga a toalha
  const carga = cargaSobreLucro(estado);
  if (carga >= R.governo.fuga.cargaLucroFechamento) {
    for (const emp of estado.empresas) {
      if (!emp.ativa || emp.estatal || aleatorio() >= R.governo.fuga.chanceFechamentoDia) continue;
      const dono = porId.get(emp.donoId);
      if (!dono || !dono.vivo) continue;
      encerrarEmpresaFiscal(estado, emp, porId, true);
      dono.ultimaAcao = `Fechou ${emp.nome}: a tributação sobre o lucro não compensa`;
      adicionarLog(
        estado,
        'empresa',
        `Dia ${estado.dia}: ${emp.nome} fechou — impostos sobre lucros e dividendos (${(carga * 100).toFixed(0)}% do lucro) inviabilizaram o negócio.`
      );
    }
  }
}

/** Custo para o Estado estatizar uma empresa (indenização + dívida com o banco assumida). */
export function custoEstatizacao(emp: Empresa, indenizacaoPct: number): number {
  return Math.round((emp.valorMercado * indenizacaoPct) / 100 + emp.dividaBanco);
}

function estatizarMutavel(estado: EstadoSimulacao, emp: Empresa, indenizacaoPct: number): boolean {
  if (!emp.ativa || emp.estatal) return false;
  const custo = custoEstatizacao(emp, indenizacaoPct);
  if (estado.caixaGoverno < custo) return false;
  const dono = estado.cidadaos.find((c) => c.id === emp.donoId);
  const indenizacao = (emp.valorMercado * indenizacaoPct) / 100;
  estado.caixaGoverno -= custo;
  estado.reservaBanco += emp.dividaBanco;
  if (emp.dividaBanco > 0) {
    const rm = { ...razaoDe(estado) };
    rm.amortizado += emp.dividaBanco;
    estado.razaoMonetario = rm;
  }
  emp.dividaBanco = 0;
  if (dono) {
    dono.dinheiro += indenizacao;
    dono.totalGanho += indenizacao;
    dono.ultimaAcao = `${emp.nome} foi estatizada (indenização $${indenizacao.toFixed(0)}); segue como gestor`;
  }
  emp.estatal = true;
  emp.margemLucro = R.governo.margemEstatal;
  registrarFiscal(estado, 'indenizacoes', custo, false);
  return true;
}

function clonarParaFiscal(estadoAtual: EstadoSimulacao): EstadoSimulacao {
  return {
    ...estadoAtual,
    cidadaos: estadoAtual.cidadaos.map((c) => ({ ...c })),
    empresas: estadoAtual.empresas.map((e) => ({ ...e })),
    logs: [...estadoAtual.logs],
    fiscal: estadoAtual.fiscal ? { ...estadoAtual.fiscal } : undefined,
    arrecadacaoFiscal: { ...(estadoAtual.arrecadacaoFiscal ?? arrecadacaoFiscalVazia()) },
  };
}

export function estatizarEmpresas(
  estadoAtual: EstadoSimulacao,
  ids: number[],
  indenizacaoPct: number
): EstadoSimulacao {
  const estado = clonarParaFiscal(estadoAtual);
  let feitas = 0;
  let semCaixa = 0;
  for (const id of ids) {
    const emp = estado.empresas.find((e) => e.id === id);
    if (!emp) continue;
    if (estatizarMutavel(estado, emp, indenizacaoPct)) {
      feitas += 1;
      adicionarLog(estado, 'politica', `Dia ${estado.dia}: o Estado estatizou ${emp.nome} pagando ${indenizacaoPct}% do valor de mercado.`);
    } else if (emp.ativa && !emp.estatal) semCaixa += 1;
  }
  if (semCaixa > 0) {
    adicionarLog(estado, 'politica', `Dia ${estado.dia}: sem caixa para estatizar ${semCaixa} empresa(s) (indenização + dívidas).`);
  }
  if (feitas > 0) sincronizarPrediosPublicos(estado);
  return feitas > 0 || semCaixa > 0 ? estado : estadoAtual;
}


export function alterarPoliticaFiscal(
  estadoAtual: EstadoSimulacao,
  campos: Partial<PoliticaFiscal>
): EstadoSimulacao {
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    logs: [...estadoAtual.logs],
    fiscal: { ...(estadoAtual.fiscal ?? fiscalPadrao(estadoAtual.aliquotaImposto)) },
    arrecadacaoFiscal: estadoAtual.arrecadacaoFiscal ?? arrecadacaoFiscalVazia(),
  };
  const f = estado.fiscal!;
  if (campos.avancado !== undefined && campos.avancado !== f.avancado) {
    f.avancado = campos.avancado;
    if (f.avancado) {
      // Ao ligar, o IVA nasce igual à alíquota atual (nada muda de repente)
      f.ivaPct = estado.aliquotaImposto;
      f.herancaPct = Math.round(estado.aliquotaImposto * 0.25);
      adicionarLog(estado, 'politica', `Dia ${estado.dia}: modo fiscal avançado ligado — cada tributo passa a ser ajustado separadamente.`);
    } else {
      estado.aliquotaImposto = Math.round(f.ivaPct);
      adicionarLog(estado, 'politica', `Dia ${estado.dia}: voltou à alíquota global única (${estado.aliquotaImposto}%).`);
    }
  }
  for (const k of Object.keys(R.governo.limitesFiscal) as (keyof typeof R.governo.limitesFiscal)[]) {
    const v = campos[k];
    if (v === undefined) continue;
    const [mn, mx] = R.governo.limitesFiscal[k];
    f[k] = Math.round(limitar(v, mn, mx) * 10) / 10;
  }
  if (campos.ivaPct !== undefined && f.avancado) {
    estado.aliquotaImposto = Math.round(f.ivaPct);
  }
  if (campos.salarioMinimoPct !== undefined) {
    adicionarLog(estado, 'politica', `Dia ${estado.dia}: salário mínimo ${f.salarioMinimoPct > 0 ? `fixado em ${f.salarioMinimoPct}% do piso de sobrevivência` : 'extinto'}.`);
  }
  sincronizarPrediosPublicos(estado);
  return estado;
}

export function alterarPoliticaLazer(
  estadoAtual: EstadoSimulacao,
  campos: { politicaLazer?: PoliticaLazer; impostoLazerPct?: number }
): EstadoSimulacao {
  const estado = { ...estadoAtual, logs: [...estadoAtual.logs] };
  if (campos.politicaLazer && campos.politicaLazer !== (estado.politicaLazer ?? 'livre')) {
    estado.politicaLazer = campos.politicaLazer;
    const txt = { livre: 'liberou o lazer', subsidiado: 'passou a subsidiar 40% do ingresso', proibido: 'proibiu bares e teatros' }[campos.politicaLazer];
    adicionarLog(estado, 'politica', `Dia ${estado.dia}: o Estado ${txt}.`);
  }
  if (campos.impostoLazerPct !== undefined) estado.impostoLazerPct = limitar(campos.impostoLazerPct, 0, 200);
  return estado;
}

// ─────────────────────────────────────────────────────────────────────────────
// SOBREVIVÊNCIA: sem empresas, a comida vem da caça e coleta na natureza (que se esgota com o uso)
// e da feira: quem planta ou pesca vende o excedente direto a quem está com fome.
// ─────────────────────────────────────────────────────────────────────────────
function executarSubsistencia(estado: EstadoSimulacao, vivos: Cidadao[]): void {
  // A feira vale em todo modo: é o último recurso de quem não achou pão na loja.
  // Caça e coleta só existem no modo sobrevivência.
  const sobrev = estado.modoJogo === 'sobrevivencia';
  const K = estado.selvagemMax ?? 1000;
  let pool = estado.selvagem ?? K;
  pool += 0.015 * (K - pool); // a natureza se recompõe devagar
  const fartura = pool / K;
  const taxa = Math.max(0, estado.aliquotaImposto / 100);

  // 1. Feira: excedente de grão/peixe de quem produz é vendido a quem está sem comida (dinheiro troca de mãos)
  const vendedores = vivos.filter(
    (c) =>
      c.empresaId === null &&
      ((c.profissao === 'fazendeiro' && c.graos > 5) || (c.profissao === 'pescador' && (c.peixe ?? 0) > 5))
  );
  const compradores = vivos
    .filter((c) => c.idadeDias >= 14 * 365 && c.comida < 1.5 && c.dinheiro >= 1)
    .sort(() => aleatorio() - 0.5);
  for (const v of vendedores) {
    const ehFazendeiro = v.profissao === 'fazendeiro';
    const preco = calcularPrecoComImposto(v.custoUnitario, v.margemLucro, estado.aliquotaImposto).precoVenda;
    while ((ehFazendeiro ? v.graos : v.peixe ?? 0) > 4 && compradores.length > 0) {
      const b = compradores[0];
      if (b.id === v.id || b.dinheiro < preco) {
        compradores.shift();
        continue;
      }
      b.dinheiro -= preco;
      b.totalGasto += preco;
      b.comida += 1;
      b.comprasRealizadas += 1;
      b.comprouHoje = true;
      const imp = preco - preco / (1 + taxa);
      v.dinheiro += preco - imp;
      v.totalGanho += preco - imp;
      v.rendaAutonomaCiclo += preco - imp;
      v.vendasRealizadas += 1;
      v.vendeuHoje += 1;
      receberImposto(estado, 'consumo', imp);
      if (ehFazendeiro) v.graos -= 1;
      else v.peixe = (v.peixe ?? 0) - 1;
      if (b.comida >= 1.5) compradores.shift();
    }
  }

  if (!sobrev) return;
  // 2. Caça e coleta: quem ainda está com pouca comida sai atrás de frutos, raízes e caça
  const coletores = vivos.filter((c) => {
    if (c.idadeDias < 14 * 365 || c.comida >= 2.2) return false;
    if (c.profissao === 'fazendeiro' && c.graos >= 3) return false;
    if (c.profissao === 'pescador' && (c.peixe ?? 0) >= 3) return false;
    return true;
  });
  let retirado = 0;
  for (const c of coletores) {
    const rendimento = (0.55 + c.esforco / 200 + c.habilidade / 400) * 1.1 * fartura;
    const tirar = Math.min(rendimento, Math.max(0, pool - retirado));
    if (tirar <= 0) continue;
    c.comida += tirar;
    retirado += tirar;
    c.ultimaAcao = fartura > 0.5 ? 'Coletou frutos e caçou na mata' : 'A mata está esgotada: coletou o pouco que achou';
  }
  estado.selvagem = Math.max(0, pool - retirado);
}

// ─────────────────────────────────────────────────────────────────────────────
// TEORIA AUSTRÍACA DO CAPITAL E DO CICLO
// 1. Cada pessoa tem uma preferência temporal (impaciência). Quem é paciente poupa e aceita juro menor.
// 2. Juro natural: a taxa do poupador marginal quando a poupança real cobre a procura por crédito.
// 3. Estrutura de produção com tempo: empresas investem em bens de capital que levam meses para ficar
//    prontos (arado, barcos, moinho, máquinas). Só depois produzem mais. Quanto mais longa a obra
//    (ordem mais alta), mais o juro pesa na conta.
// 4. Ciclo: juro de mercado abaixo do natural torna viáveis obras longas que a poupança real não sustenta.
//    Elas disputam minério e trabalho, os preços sobem, o crédito encarece ou acaba e as obras param:
//    malinvestimento, falências concentradas em quem investiu em bens de capital.
// ─────────────────────────────────────────────────────────────────────────────

/** Impaciência do cidadão (0 a 100). Saves antigos não têm: deriva um valor estável do id. */
export function impaciencia(c: Cidadao): number {
  return c.preferenciaTemporal ?? 25 + ((c.id * 37) % 50);
}

/** Taxa de desconto pessoal ao mês: quanto a pessoa exige para adiar consumo. */
export function taxaDescontoMes(c: Cidadao): number {
  const i = impaciencia(c) / 100;
  return 0.002 + i * i * 0.045;
}

export const anualizarMes = (m: number) => (Math.pow(1 + m, 12) - 1) * 100;

interface InfoTipoCapital {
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


function setorCapital(emp: Empresa): InfoTipoCapital['setor'] | null {
  if (emp.porto) return 'porto';
  if (emp.setor === 'fazenda_avancada') return 'fazenda';
  if (emp.setor === 'padaria') return 'padaria';
  if (emp.setor === 'fabrica' || emp.setor === 'luxo' || emp.setor === 'marcenaria') return 'fabrica';
  return null;
}

// ---------------------------------------------------------------------------------------------
// Custo de deslocamento (fase 7): quem mora longe do trabalho perde horas do expediente
// ---------------------------------------------------------------------------------------------

/** Células andadas por hora de jogo (a mesma que o modo tempo real usa: 10 células/s no 1x, dia de 120 s). */
const CELULAS_POR_HORA = 50;
const HORAS_EXPEDIENTE = 8;
const cacheTempoCaminho = new WeakMap<GradeMundo, Map<string, number>>();

/** Tempo de caminhada (em células na grama) entre dois pontos normalizados, pelo caminho que contorna obstáculos. */
function tempoDeCaminho(g: GradeMundo, ax: number, ay: number, bx: number, by: number): number {
  const ca = Math.floor(ax * g.cols) + Math.floor(ay * g.rows) * g.cols;
  const cb = Math.floor(bx * g.cols) + Math.floor(by * g.rows) * g.cols;
  let cache = cacheTempoCaminho.get(g);
  if (!cache) {
    cache = new Map();
    cacheTempoCaminho.set(g, cache);
  }
  const chave = `${ca}:${cb}`;
  const guardado = cache.get(chave);
  if (guardado !== undefined) return guardado;
  const reto = Math.hypot((bx - ax) * g.cols, (by - ay) * g.rows);
  let tempo: number;
  if (reto < 1) tempo = reto;
  else {
    const rota = acharCaminho(g, ax, ay, bx, by);
    tempo = rota ? medirCaminho(g, ax, ay, rota).tempo : reto * 3; // sem rota por terra: estimativa dura
  }
  if (cache.size > 20000) cache.clear();
  cache.set(chave, tempo);
  return tempo;
}

/**
 * Fração do expediente aproveitada por quem mora em (hx,hy) e trabalha em (ex,ey). 1 = sem perda.
 * Investimento em infraestrutura encurta o trajeto (as mesmas estradas que o jogo desenha).
 */
export function fatorDeslocamento(
  estado: EstadoSimulacao,
  hx: number,
  hy: number,
  ex: number,
  ey: number,
  infraFator: number
): { fator: number; horas: number; perto: boolean } {
  const g = lerGrade(estado.mapa);
  const perto = ehPerto(g, hx, hy, ex, ey);
  const horas = (2 * tempoDeCaminho(g, hx, hy, ex, ey)) / R.transporte.pe.celulasPorHora / infraFator;
  // perto (o mesmo bairro, a vizinhança): vai a pé sem perder o expediente
  const perda = perto ? 0 : Math.min(R.transporte.perdaMaximaExpediente, horas / HORAS_EXPEDIENTE);
  return { fator: 1 - perda, horas, perto };
}

/** Perto = a poucas células em linha reta (a vizinhança da casa). Todo o resto é viagem longa. */
export function ehPerto(g: GradeMundo, ax: number, ay: number, bx: number, by: number): boolean {
  return Math.hypot((bx - ax) * g.cols, (by - ay) * g.rows) <= R.transporte.pe.pertoCelulas;
}

/**
 * Horas de ida e volta de um veículo: anda devagar fora da estrada até o eixo mais próximo, roda na estrada
 * na velocidade do veículo e sai perto do destino. Sem estrada que ligue as pontas, vai pela trilha (bem mais lento).
 */
function horasDeVeiculo(estado: EstadoSimulacao, g: GradeMundo, hx: number, hy: number, ex: number, ey: number, vel: number): number {
  const fora = vel * R.transporte.estradas.velForaDaEstrada;
  const rota = rotaPelaEstrada(estado.estradas, hx, hy, ex, ey);
  const semEstrada = tempoDeCaminho(g, hx, hy, ex, ey) / fora;
  if (!rota) return 2 * semEstrada;
  return 2 * Math.min(semEstrada, rota.fora / fora + rota.naEstrada / vel);
}

/** Multiplicador de produtividade dos bens de capital prontos da empresa. */
export function multiplicadorCapital(emp: Empresa): number {
  const cap = emp.capital;
  if (!cap || cap.length === 0) return 1;
  return Math.min(R.investimento.multiplicadorMaximo, 1 + cap.reduce((s, b) => s + b.ganho, 0));
}

function statsCapital(estado: EstadoSimulacao): EstatisticasCapital {
  if (!estado.capitalStats) {
    estado.capitalStats = {
      obrasIniciadas: 0,
      obrasConcluidas: 0,
      obrasAbandonadas: 0,
      malinvestimento: 0,
      obrasComCreditoBarato: 0,
      diasAbandonos: [],
    };
  }
  return estado.capitalStats;
}

/**
 * Juro natural (Wicksell): ordena os poupadores do mais paciente ao mais impaciente e acumula a poupança
 * real até cobrir a procura por crédito. A taxa de desconto de quem fecha a conta é o juro natural.
 * Se a procura passa de toda a poupança, o juro natural sobe além do mais impaciente.
 */
function calcularJuroNatural(estado: EstadoSimulacao, vivos: Cidadao[]): void {
  const poupadores = vivos
    .filter((c) => c.idadeDias >= 16 * 365 && (c.poupanca || 0) + (c.fundoPrevidencia || 0) > 1)
    .map((c) => ({ r: taxaDescontoMes(c), s: (c.poupanca || 0) + (c.fundoPrevidencia || 0) }));
  // O capital próprio do banco também é poupança de verdade (dos donos do banco), emprestada a juro baixo
  const creditoBanco = (estado.empresas.reduce((s, e) => s + (e.ativa ? e.dividaBanco : 0), 0) + creditoCarros(estado));
  const capitalBanco = patrimonioBancoDe(estado);
  if (capitalBanco > 0) poupadores.push({ r: 0.004, s: capitalBanco });
  poupadores.sort((a, b) => a.r - b.r);
  const totalPoupado = poupadores.reduce((s, p) => s + p.s, 0);
  const procura = creditoBanco + (estado.demandaCreditoNova ?? 0);
  let natural: number;
  if (poupadores.length === 0 || totalPoupado <= 1) {
    natural = 0.04;
  } else {
    // Mesmo sem procura, o juro não cai abaixo do que os 10% mais pacientes exigem
    const alvo = Math.max(procura, totalPoupado * 0.1);
    if (alvo >= totalPoupado) {
      const rMax = poupadores[poupadores.length - 1].r;
      natural = Math.min(0.05, rMax * Math.sqrt(alvo / totalPoupado));
    } else {
      let acum = 0;
      natural = poupadores[poupadores.length - 1].r;
      for (const p of poupadores) {
        acum += p.s;
        if (acum >= alvo) {
          natural = p.r;
          break;
        }
      }
    }
  }
  // O banco cobra um spread normal por cima do que paga ao poupador: compara-se com o juro do empréstimo
  const naturalEmprestimo = natural + R.banco.spreadBaseMes;
  estado.juroNaturalMes = Number(
    (estado.juroNaturalMes === undefined
      ? naturalEmprestimo
      : estado.juroNaturalMes * 0.6 + naturalEmprestimo * 0.4
    ).toFixed(4)
  );
}

/** Valor presente do ganho de uma obra: só rende depois de pronta, por `vida` meses, descontado ao juro `r`. */
function vplObra(custoRestante: number, ganhoMes: number, mesesAtePronta: number, vidaMeses: number, r: number): number {
  const rr = Math.max(0.0005, r);
  const anuidade = (1 - Math.pow(1 + rr, -vidaMeses)) / rr;
  return -custoRestante + (ganhoMes * anuidade) / Math.pow(1 + rr, mesesAtePronta);
}

function precoMinerioAtual(estado: EstadoSimulacao, garimpeiros: Cidadao[]): number {
  const aliq = aliquotaAtacado(estado);
  const precos: number[] = garimpeiros.map((g) => calcularPrecoComImposto(g.custoUnitario, g.margemLucro, aliq).precoVenda);
  for (const e of estado.empresas) {
    if (e.ativa && e.setor === 'mina') {
      precos.push(calcularPrecoComImposto(e.custoUnitario, e.margemLucro, aliq).precoVenda);
    }
  }
  if (precos.length === 0) return estado.precoMinerioMedio ?? 3.5;
  return precos.reduce((s, p) => s + p, 0) / precos.length;
}

function abandonarObra(estado: EstadoSimulacao, emp: Empresa, motivo: string): void {
  const obra = emp.obra;
  if (!obra) return;
  const st = statsCapital(estado);
  st.obrasAbandonadas += 1;
  st.malinvestimento += obra.pago;
  st.diasAbandonos.push(estado.dia);
  if (st.diasAbandonos.length > 60) st.diasAbandonos.shift();
  if (!estado.ruinas) estado.ruinas = [];
  estado.ruinas.push({ x: emp.x, y: emp.y, dia: estado.dia, nome: R.capital[obra.tipo].nome });
  if (estado.ruinas.length > 40) estado.ruinas.shift();
  adicionarLog(
    estado,
    'crise',
    `Dia ${estado.dia}: ${emp.nome} abandonou a obra (${R.capital[obra.tipo].nome}) com ${Math.round((obra.diasFeitos / obra.diasPrazo) * 100)}% feita — $${Math.round(obra.pago)} perdidos (${motivo}).`
  );
  // O dinheiro que sobrou da obra volta ao caixa e quita o que der da dívida
  emp.caixa += obra.fundo ?? 0;
  const folha = emp.proLabore + emp.salarioBase * emp.funcionariosIds.length;
  const devolver = Math.min(emp.dividaBanco, Math.max(0, emp.caixa - folha));
  if (devolver > 0) {
    emp.caixa -= devolver;
    emp.dividaBanco -= devolver;
    estado.reservaBanco += devolver;
    razaoDe(estado).amortizado += devolver;
  }
  emp.obra = null;
}

/** Paga uma despesa da obra: primeiro o fundo da obra, depois o caixa acima da folha, por último crédito novo. */
function pagarDaObra(estado: EstadoSimulacao, emp: Empresa, obra: ObraCapital, valor: number): boolean {
  const folha = emp.proLabore + emp.salarioBase * emp.funcionariosIds.length;
  const doFundo = Math.min(valor, obra.fundo ?? 0);
  let falta = valor - doFundo;
  if (falta > 0) garantirCaixa(estado, emp, falta + folha);
  const doCaixa = Math.min(falta, Math.max(0, emp.caixa - folha));
  falta -= doCaixa;
  if (falta > 0.01) {
    estado.demandaCreditoAcum = (estado.demandaCreditoAcum ?? 0) + falta;
    const obtido = emprestarParaEmpresa(estado, emp, falta * R.investimento.creditoExtraEstouro); // estouro de orçamento: pede um pouco a mais
    obra.financiadoBanco += obtido;
    if (obtido < falta) {
      // não conseguiu: devolve o que veio e a obra para
      const devolve = Math.min(obtido, emp.caixa);
      emp.caixa -= devolve;
      emp.dividaBanco -= devolve;
      estado.reservaBanco += devolve;
      obra.financiadoBanco -= devolve;
      // Estorno imediato no mesmo passo: desfaz o crédito novo recém-contabilizado em emprestarParaEmpresa
      if (devolve > 0) razaoDe(estado).creditoNovo -= devolve;
      return false;
    }
    emp.caixa -= obtido;
    obra.fundo = (obra.fundo ?? 0) + obtido - falta;
  }
  obra.fundo = (obra.fundo ?? 0) - doFundo;
  emp.caixa -= doCaixa;
  obra.pago += valor;
  return true;
}

/**
 * De manhã, antes das fábricas, as obras compram o minério que precisam. Pagam o preço da mina/garimpeiro e,
 * quando o minério some, o vendedor sobe o preço: é a disputa por recursos entre bens de capital (obras)
 * e bens de consumo (fábricas) que a teoria austríaca descreve no boom.
 */
function comprarMinerioParaObras(estado: EstadoSimulacao, vivos: Cidadao[]): void {
  const obras = estado.empresas.filter((e) => e.ativa && e.obra && e.obra.minerioRecebido < e.obra.minerioNec);
  if (obras.length === 0) return;
  const taxa = Math.max(0, aliquotaAtacado(estado) / 100);
  const aliq = aliquotaAtacado(estado);
  interface VendedorMinerio {
    g?: Cidadao;
    emp?: Empresa;
    preco: number;
  }
  const vendedores: VendedorMinerio[] = [
    ...vivos
      .filter((g) => g.profissao === 'garimpeiro' && g.empresaId === null && g.minerio >= 1)
      .map((g) => ({ g, preco: calcularPrecoComImposto(g.custoUnitario, g.margemLucro, aliq).precoVenda })),
    ...estado.empresas
      .filter((e) => e.ativa && e.setor === 'mina' && e.estoqueProduto >= 1)
      .map((emp) => ({ emp, preco: calcularPrecoComImposto(emp.custoUnitario, emp.margemLucro, aliq).precoVenda })),
  ].sort((a, b) => a.preco - b.preco);
  for (const emp of obras) {
    const obra = emp.obra!;
    const minAteHoje = Math.ceil((obra.minerioNec * (obra.diasFeitos + 1)) / obra.diasPrazo);
    let falta = Math.max(0, minAteHoje - obra.minerioRecebido);
    obra.motivoParada = undefined;
    for (const v of vendedores) {
      while (falta > 0 && (v.emp ? v.emp.estoqueProduto >= 1 : (v.g?.minerio ?? 0) >= 1)) {
        if (!pagarDaObra(estado, emp, obra, v.preco)) {
          obra.motivoParada = 'credito';
          falta = 0;
          break;
        }
        const imp = v.preco - v.preco / (1 + taxa);
        obra.minerioRecebido += 1;
        if (v.emp) {
          v.emp.estoqueProduto = Math.max(0, v.emp.estoqueProduto - 1);
          v.emp.caixa += v.preco - imp;
          v.emp.receitaCiclo += v.preco - imp;
          v.emp.vendasDia += 1;
          if (v.emp.estoqueProduto <= 0) v.emp.margemLucro = Number(Math.min(1.2, v.emp.margemLucro * 1.04 + 0.01).toFixed(3));
        } else if (v.g) {
          v.g.minerio -= 1;
          v.g.dinheiro += v.preco - imp;
          v.g.totalGanho += v.preco - imp;
          v.g.rendaAutonomaCiclo += v.preco - imp;
          v.g.vendasRealizadas += 1;
          if (v.g.minerio <= 0) v.g.margemLucro = Number(Math.min(1.2, v.g.margemLucro * 1.04 + 0.01).toFixed(3));
        }
        receberImposto(estado, 'consumo', imp);
        falta -= 1;
      }
      if (falta <= 0) break;
    }
    if (falta > 0 && !obra.motivoParada) obra.motivoParada = 'minerio';
  }
}

/**
 * Decisões de investimento (mensais) e andamento das obras (diário).
 * Paga trabalho a artesãos e garimpeiros, compra minério das minas e garimpeiros, toma crédito no banco quando o caixa
 * não basta. Obras sem dinheiro, sem minério ou que deixaram de compensar no juro atual param e, paradas
 * por 30 dias, são abandonadas.
 */
function executarCapital(estado: EstadoSimulacao, vivos: Cidadao[]): void {
  const st = statsCapital(estado);
  const taxa = Math.max(0, estado.aliquotaImposto / 100);
  const escala = limitar((estado.precoMedioComida || precoComidaRef()) / precoComidaRef(), 0.6, 30);
  const garimpeiros = vivos.filter(
    (c) => c.profissao === 'garimpeiro' && c.empresaId === null && c.idadeDias >= 16 * 365
  );
  const operarios = vivos.filter(
    (c) =>
      c.idadeDias >= 16 * 365 &&
      c.idadeDias < 70 * 365 &&
      (c.profissao === 'artesao' || c.profissao === 'garimpeiro') &&
      c.cargo !== 'Dono / CEO' &&
      c.cargo !== 'Político' &&
      c.cargo !== 'Servidor Público'
  );
  const precoMin = precoMinerioAtual(estado, garimpeiros);
  estado.precoMinerioMedio = Number(((estado.precoMinerioMedio ?? precoMin) * 0.9 + precoMin * 0.1).toFixed(2));
  const juroMercado = estado.jurosEmprestimoMes;
  const juroNatural = estado.juroNaturalMes ?? juroMercado;
  const premioRisco = R.investimento.premioRiscoMes;
  const mensal = estado.dia % 30 === 0;
  const empregaMinerio = garimpeiros.length > 0 || estado.empresas.some((e) => e.ativa && e.setor === 'mina');

  // Fecha a contagem de procura por crédito do mês
  if (mensal) {
    estado.demandaCreditoNova = Math.round(
      (estado.demandaCreditoNova ?? 0) * 0.5 + (estado.demandaCreditoAcum ?? 0) * 0.5
    );
    estado.demandaCreditoAcum = 0;
  }

  for (const emp of estado.empresas) {
    // Empresa que fechou leva a obra junto
    if (!emp.ativa) {
      if (emp.obra) abandonarObra(estado, emp, 'a empresa fechou');
      continue;
    }

    // Depreciação mensal: o capital se desgasta e precisa ser reposto
    if (mensal && emp.capital && emp.capital.length > 0) {
      for (const b of emp.capital) {
        b.mesesRestantes -= 1;
        b.valor = Math.max(0, (b.valorOriginal * b.mesesRestantes) / b.vidaMeses);
      }
      const gastos = emp.capital.filter((b) => b.mesesRestantes <= 0);
      if (gastos.length > 0) {
        emp.capital = emp.capital.filter((b) => b.mesesRestantes > 0);
        adicionarLog(
          estado,
          'empresa',
          `Dia ${estado.dia}: ${emp.nome} — ${gastos.map((b) => R.capital[b.tipo].nome).join(', ')} chegou ao fim da vida útil.`
        );
      }
    }

    const setorCap = setorCapital(emp);
    if (!setorCap) continue;
    // Capital substitui trabalho: a mesma produção com menos gente. O ganho esperado é a folha que deixa de pagar.
    const folhaMensal = Math.max(R.investimento.folhaMinimaRef * escala, emp.proLabore + emp.salarioBase * emp.funcionariosIds.length);
    const receitaRef = folhaMensal;
    const ganhoMesDe = (info: InfoTipoCapital) => (info.ganho / (1 + info.ganho)) * folhaMensal;

    // ---- Decisão de investir (uma vez por mês) ----
    if (mensal && !emp.obra && emp.encalheDias < 3 && emp.ciclosPrejuizo === 0) {
      const tem = new Set((emp.capital ?? []).map((b) => b.tipo));
      const opcoes = (Object.keys(R.capital) as TipoCapitalId[]).filter(
        (t) => R.capital[t].setor === setorCap && !tem.has(t)
      );
      // O empresário compara a obra mais longa e a mais curta e fica com a de maior VPL no juro do banco
      let melhor: { tipo: TipoCapitalId; vpl: number; custo: number; custoMO: number; min: number } | null = null;
      for (const t of opcoes) {
        const info = R.capital[t];
        const custoBase = info.mesesDeFolha * folhaMensal;
        const minNec = empregaMinerio ? info.minerio : 0;
        const custoMin = minNec * precoMin;
        const custoMO = custoBase * R.investimento.maoDeObraSobreCusto;
        const custo = custoMO + custoMin;
        const vpl = vplObra(custo, ganhoMesDe(info), info.prazoDias / 30, info.vidaMeses, juroMercado + premioRisco);
        if (vpl > 0 && (!melhor || vpl / custo > melhor.vpl / melhor.custo)) {
          melhor = { tipo: t, vpl, custo, custoMO, min: minNec };
        }
      }
      const dono = vivos.find((c) => c.id === emp.donoId);
      const animo = dono ? R.investimento.vontadeBase + dono.ambicao / R.investimento.ambicaoPorPontoVontade : R.investimento.vontadeSemDono;
      if (melhor && aleatorio() < animo) {
        const reservaCaixa = emp.salarioBase * (emp.funcionariosIds.length + 1);
        garantirCaixa(estado, emp, melhor.custo + reservaCaixa);
        const doBanco = Math.max(0, melhor.custo - Math.max(0, emp.caixa - reservaCaixa));
        estado.demandaCreditoAcum = (estado.demandaCreditoAcum ?? 0) + doBanco;
        // O banco libera o financiamento inteiro no começo (linha de crédito da obra). Se não tiver, a obra nem começa.
        let liberado = 0;
        if (doBanco > 0) {
          liberado = emprestarParaEmpresa(estado, emp, doBanco);
          if (liberado < doBanco * R.investimento.financiamentoMinimo) {
            emp.caixa -= liberado;
            emp.dividaBanco -= liberado;
            estado.reservaBanco += liberado;
            // Estorno imediato no mesmo passo: desfaz o crédito novo recém-contabilizado em emprestarParaEmpresa
            if (liberado > 0) razaoDe(estado).creditoNovo -= liberado;
            liberado = -1;
          }
        }
        if (liberado >= 0) {
          // Separa o dinheiro da obra: empréstimo + aporte próprio vão para o fundo da obra
          const aporte = Math.max(0, Math.min(melhor.custo - liberado, emp.caixa - liberado - reservaCaixa));
          const fundo = liberado + aporte;
          emp.caixa -= fundo;
          const info = R.capital[melhor.tipo];
          emp.obra = {
            tipo: melhor.tipo,
            custoTotal: Math.round(melhor.custo),
            custoMaoDeObra: Math.round(melhor.custoMO),
            pago: 0,
            minerioNec: melhor.min,
            minerioRecebido: 0,
            diasPrazo: info.prazoDias,
            diasFeitos: 0,
            diasParada: 0,
            diaInicio: estado.dia,
            financiadoBanco: liberado,
            fundo,
            juroNaDecisao: juroMercado,
            juroNaturalNaDecisao: juroNatural,
          };
          st.obrasIniciadas += 1;
          if (juroMercado < juroNatural - 0.001) st.obrasComCreditoBarato += 1;
          if (info.ordem === 4 || st.obrasIniciadas <= 3) {
            adicionarLog(
              estado,
              'empresa',
              `Dia ${estado.dia}: ${emp.nome} começou a construir ${info.nome} ($${Math.round(melhor.custo)}, ${Math.round(info.prazoDias / 30)} meses) com juro de ${anualizarMes(juroMercado).toFixed(1)}% a.a.${juroMercado < juroNatural - 0.001 ? ' — abaixo do juro natural' : ''}.`
            );
          }
        }
      }
    }

    // ---- Andamento da obra (diário) ----
    const obra = emp.obra;
    if (!obra) continue;
    const info = R.capital[obra.tipo];

    // Reavaliação mensal: com o juro de hoje, ainda compensa terminar? (o que já foi gasto não volta)
    if (mensal && obra.diasFeitos > 0) {
      const restante = Math.max(0, obra.custoTotal - obra.pago);
      const vplResto = vplObra(
        restante,
        ganhoMesDe(info),
        Math.max(0, obra.diasPrazo - obra.diasFeitos) / 30,
        info.vidaMeses,
        juroMercado + premioRisco
      );
      // O que já foi gasto não volta: só importa se o restante ainda compensa com o juro e os preços de hoje
      if (vplResto < -0.15 * restante) {
        abandonarObra(
          estado,
          emp,
          juroMercado > obra.juroNaDecisao + 0.002
            ? `o juro subiu de ${anualizarMes(obra.juroNaDecisao).toFixed(0)}% para ${anualizarMes(juroMercado).toFixed(0)}% a.a. e terminar deixou de compensar`
            : 'os custos subiram e terminar deixou de compensar'
        );
        continue;
      }
      if (emp.ciclosPrejuizo >= R.investimento.ciclosPrejuizoAbandono && emp.dividaBanco > receitaRef * R.investimento.dividaMesesFolhaAbandono) {
        abandonarObra(estado, emp, 'a empresa afundou em dívida');
        continue;
      }
    }

    // Material: o minério é comprado de manhã (antes das fábricas) em comprarMinerioParaObras
    const minAteHoje = Math.ceil((obra.minerioNec * (obra.diasFeitos + 1)) / obra.diasPrazo);
    const faltaMin = Math.max(0, minAteHoje - obra.minerioRecebido);
    const parcelaMO = obra.custoMaoDeObra / obra.diasPrazo;
    let parado = faltaMin > 0;
    const custoMinHoje = 0;
    const precisa = parado ? 0 : parcelaMO + custoMinHoje;
    // A obra nunca come o dinheiro da folha: paga do fundo dela, depois do caixa que sobra, depois do banco
    if (!parado && !pagarDaObra(estado, emp, obra, precisa)) {
      parado = true;
      obra.motivoParada = 'credito';
    }

    if (parado) {
      obra.diasParada += 1;
      if (obra.diasParada >= R.investimento.diasParadaAteAbandonar) {
        abandonarObra(
          estado,
          emp,
          faltaMin > 0 && obra.motivoParada !== 'credito'
            ? 'faltou minério: as obras disputaram o mesmo insumo e ele acabou'
            : 'o crédito secou e o caixa acabou'
        );
      }
      continue;
    }

    // Paga os operários (artesãos e garimpeiros contratados por empreitada)
    if (operarios.length > 0) {
      const n = Math.min(3, operarios.length);
      const imp = parcelaMO - parcelaMO / (1 + taxa);
      const porOp = (parcelaMO - imp) / n;
      for (let k = 0; k < n; k++) {
        const o = operarios[Math.floor(aleatorio() * operarios.length)];
        o.dinheiro += porOp;
        o.totalGanho += porOp;
        if (o.empresaId === null) o.rendaAutonomaCiclo += porOp;
      }
      receberImposto(estado, 'consumo', imp);
    } else {
      estado.caixaGoverno += parcelaMO; // ninguém para contratar: sobra em taxa (raro)
    }
    obra.diasFeitos += 1;
    obra.diasParada = 0;

    if (obra.diasFeitos >= obra.diasPrazo) {
      if (!emp.capital) emp.capital = [];
      emp.capital.push({
        tipo: obra.tipo,
        ganho: info.ganho,
        valorOriginal: Math.round(obra.pago),
        valor: Math.round(obra.pago),
        vidaMeses: info.vidaMeses,
        mesesRestantes: info.vidaMeses,
      });
      st.obrasConcluidas += 1;
      emp.valorMercado += Math.round(obra.pago * R.investimento.valorDeMercadoSobreCusto);
      emp.caixa += obra.fundo ?? 0;
      adicionarLog(
        estado,
        'empresa',
        `Dia ${estado.dia}: ${emp.nome} inaugurou ${info.nome} — produtividade +${Math.round(info.ganho * 100)}% por ${Math.round(info.vidaMeses / 12)} anos.`
      );
      emp.obra = null;
    }
  }

  // Fase do ciclo (mensal), com aviso quando muda
  if (mensal) {
    const abandonosRecentes = st.diasAbandonos.filter((d) => estado.dia - d <= 75).length;
    const obrasAtivas = estado.empresas.filter((e) => e.ativa && e.obra).length;
    const gap = juroMercado - juroNatural;
    const creditoTravado = estado.bancoInsolvente || (capacidadeEmprestimo(estado) < 1 && estado.depositosBanco > 200);
    const nova: FaseCiclo =
      abandonosRecentes >= 2
        ? 'crise'
        : gap < -0.002 && obrasAtivas >= 1
          ? 'boom'
          : gap > 0.004 || creditoTravado
            ? 'aperto'
            : 'equilibrio';
    if (nova !== estado.faseCiclo) {
      const textos: Record<FaseCiclo, string> = {
        boom: 'Boom artificial: o juro do banco está abaixo do juro natural e as empresas começam obras longas que a poupança real não sustenta.',
        crise: 'Crise: obras de capital sendo abandonadas. O dinheiro investido nelas virou malinvestimento.',
        aperto: 'Crédito caro ou travado: o juro do banco está acima do natural, ou o banco perdeu o capital com calotes e parou de emprestar. A economia reduz investimento e liquida os erros do boom.',
        equilibrio: 'Juro de mercado perto do natural: investimento sustentado pela poupança real.',
      };
      if (estado.faseCiclo !== undefined) {
        adicionarLog(estado, nova === 'crise' ? 'crise' : 'politica', `Dia ${estado.dia}: ${textos[nova]}`);
      }
      estado.faseCiclo = nova;
      estado.diaFaseCiclo = estado.dia;
    }
    if (estado.ruinas) estado.ruinas = estado.ruinas.filter((r) => estado.dia - r.dia <= 240);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SERVIÇOS COM EMPRESA: construtora (obras na casa) e prestadora (serviços pessoais).
// Cada membro atende algumas pessoas por dia; equipe maior rende mais por pessoa (bônus de equipe).
// O cliente compara ganho por dinheiro com o artesão autônomo e fica com o melhor.
// ─────────────────────────────────────────────────────────────────────────────
function executarServicosEmpresas(
  estado: EstadoSimulacao,
  empresasAtivas: Empresa[],
  vivosById: Map<number, Cidadao>,
  clientes: Cidadao[],
  artesaos: Cidadao[],
  avgPriceTemp: number,
  diasAtePagamento: number,
  taxaImposto: number,
  fDesloc: (m: Cidadao, emp: Empresa) => number
): void {
  // ordem sorteada todo dia: nenhuma empresa de serviço fica sempre com o orçamento dos clientes primeiro
  const firmas = empresasAtivas
    .filter((e) => e.ativa && ehSetorServico(e.setor) && vivosById.has(e.donoId))
    .sort(() => aleatorio() - 0.5);
  if (firmas.length === 0) return;
  const ref = precoRefNaoComida(avgPriceTemp);
  const precoArt = artesaos.length > 0 ? artesaos.reduce((a, c) => a + c.preco_servico, 0) / artesaos.length : Infinity;
  const fila = [...clientes].sort(() => aleatorio() - 0.5);
  for (const emp of firmas) {
    const membros = [
      vivosById.get(emp.donoId),
      ...emp.funcionariosIds.filter((id) => !ehMotoristaProprio(emp, id)).map((id) => vivosById.get(id)),
    ].filter((m): m is Cidadao => Boolean(m));
    let prod = 0;
    for (const m of membros) prod += (0.80 + m.esforco / 115) * (0.80 + m.habilidade / 135) * fDesloc(m, emp);
    prod *= bonusEquipe(membros.length) * multiplicadorCapital(emp) * fatorEnergia(estado, emp.setor);
    const tipo = emp.setor as SetorServico;
    const capF = prod * R.setores.atendimentosPorMembro[tipo];
    // parte fracionária vira chance de um atendimento a mais
    const capacidade = Math.floor(capF) + (aleatorio() < capF - Math.floor(capF) ? 1 : 0);
    const folhaDia =
      (emp.proLabore + emp.funcionariosIds.reduce((a, id) => a + (vivosById.get(id)?.salarioMensal ?? 0), 0)) / 30;
    // custo de um atendimento com a casa a 70% de ocupação
    const precoInsumo = estado.precoMedioComida || avgPriceTemp;
    const custoAtend =
      folhaDia / Math.max(0.5, capF * 0.7) +
      (tipo === 'construtora' ? ref * R.setores.materialObraRef : tipo === 'restaurante' ? precoInsumo : ref * 0.1);
    // Fornecedor do restaurante: padaria com estoque (senão, agricultor com grão)
    const fornecedorPad = tipo === 'restaurante' ? empresasAtivas.find((e) => e.ativa && e.setor === 'padaria' && e.estoqueProduto >= 5) : undefined;
    emp.custoUnitario = Number(custoAtend.toFixed(2));
    const base = Math.max(1, custoAtend * (1 + emp.margemLucro));
    const total = base * (1 + taxaImposto);
    let atendidos = 0;
    // Quem queria o serviço mas a agenda já estava cheia: sinal para contratar
    let reprimidos = 0;
    for (const cli of fila) {
      if (reprimidos >= 30) break;
      if (cli.empresaId === emp.id && cli.id !== emp.donoId) continue;
      const dRes = cli.empresaId !== null ? Math.min(24, diasAtePagamento + 2) : 2.8;
      if (cli.dinheiro - total < avgPriceTemp * dRes) continue;
      if (tipo === 'construtora') {
        const nec = cli.necMoradia ?? 60;
        const teto = cli.tetoMoradia ?? 60;
        if (nec >= teto - 10) continue;
        const orc = (cli.orcServMes ?? 0) - (cli.gastoServMes ?? 0);
        // obra é cara: pode passar um pouco do orçamento do mês
        if (orc < total * 0.5) continue;
        // compara ganho por dinheiro com o conserto do artesão
        const ganho = Math.min(R.setores.ganhoObraConstrutora, teto - nec);
        if (ganho / total < (R.setores.ganhoConsertoArtesao / (precoArt * (1 + taxaImposto))) * 0.9) continue;
        if (atendidos >= capacidade) {
          reprimidos += 1;
          continue;
        }
        cli.gastoServMes = (cli.gastoServMes ?? 0) + total;
        cli.necMoradia = Math.min(teto, nec + ganho);
        registrarGasto(estado, 'moradia', total);
      } else if (tipo === 'restaurante') {
        // Come fora quem tem orçamento de lazer/serviços sobrando e está sem ânimo ou sem comida em casa
        // A parte "pão" da refeição sai do dinheiro da comida; só o extra sai do orçamento de lazer/serviços
        const extra = Math.max(0, total - precoInsumo * 1.1);
        const orc = (cli.orcLuxoMes ?? 0) - (cli.gastoLuxoMes ?? 0);
        if (orc < extra) continue;
        if (cli.comida >= R.familias.maxEstoqueComida || ((cli.lazer ?? 100) >= 75 && cli.comida >= 2)) continue;
        if (atendidos >= capacidade) {
          reprimidos += 1;
          continue;
        }
        cli.gastoLuxoMes = (cli.gastoLuxoMes ?? 0) + extra;
        cli.comida += 1;
        cli.lazer = Math.min(100, (cli.lazer ?? 50) + R.setores.ganhoLazerRefeicao);
        registrarGasto(estado, 'comida', total - extra);
        registrarGasto(estado, 'lazer', extra);
        // usa o ingrediente da despensa (comprado no atacado e entregue); faltando, compra na hora
        if (emp.estoqueInsumo < 1) garantirCaixa(estado, emp, precoInsumo);
        if (emp.estoqueInsumo >= 1) {
          emp.estoqueInsumo -= 1;
        } else if (fornecedorPad && fornecedorPad.estoqueProduto >= 1) {
          fornecedorPad.estoqueProduto -= 1;
          fornecedorPad.caixa += precoInsumo;
          fornecedorPad.receitaCiclo += precoInsumo;
          emp.caixa -= precoInsumo;
          emp.custoInsumoCiclo = (emp.custoInsumoCiclo ?? 0) + precoInsumo;
        } else {
          const agr = fila.find((x) => x.profissao === 'fazendeiro' && x.empresaId === null && x.graos >= 3);
          if (agr) {
            agr.graos -= 1;
            agr.dinheiro += precoInsumo;
            agr.totalGanho += precoInsumo;
            agr.rendaAutonomaCiclo += precoInsumo;
            emp.caixa -= precoInsumo;
            emp.custoInsumoCiclo = (emp.custoInsumoCiclo ?? 0) + precoInsumo;
          }
        }
      } else {
        const orc = (cli.orcLuxoMes ?? 0) - (cli.gastoLuxoMes ?? 0);
        if (orc < total) continue;
        // Onde há prestadora o artesão não vende serviço pessoal (bloqueio de complexidade): sem comparação de preço
        if (atendidos >= capacidade) {
          reprimidos += 1;
          continue;
        }
        cli.gastoLuxoMes = (cli.gastoLuxoMes ?? 0) + total;
        registrarGasto(estado, 'servicos', total);
      }
      cli.dinheiro -= total;
      cli.totalGasto += total;
      emp.caixa += base;
      emp.receitaCiclo += base;
      receberImposto(estado, 'consumo', total - base);
      atendidos += 1;
    }
    emp.producaoDia = atendidos;
    emp.capacidadeProducao = capacidade;
    emp.producaoTotal = (emp.producaoTotal ?? 0) + atendidos;
    emp.vendasDia = atendidos;
    // Agenda cheia: sobe a margem; agenda vazia: baixa a margem e conta como "encalhe" (capacidade parada)
    const ocupacao = capF > 0 ? Math.min(1, atendidos / capF) : 1;
    emp.ocupacaoServico = (emp.ocupacaoServico ?? 0.7) * 0.93 + ocupacao * 0.07;
    emp.demandaReprimidaServico = (emp.demandaReprimidaServico ?? 0) * 0.9 + reprimidos * 0.1;
    if (ocupacao >= 0.95) emp.margemLucro = Math.min(0.3, emp.margemLucro + 0.01);
    else if (ocupacao < 0.5) emp.margemLucro = Math.max(0.03, emp.margemLucro - 0.01);
    if (emp.ocupacaoServico < 0.2) emp.encalheDias += 1;
    else emp.encalheDias = Math.max(0, emp.encalheDias - 1);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// COMÉRCIO EXTERIOR E CÂMBIO
// O mundo fora da ilha compra e vende grão, minério e bens a preços de referência (em moeda mundial).
// Exportar traz dinheiro de fora; importar manda dinheiro para fora. O câmbio flutua com a inflação
// da ilha (imprimir dinheiro desvaloriza a moeda) e com a balança comercial (superávit valoriza).
// ─────────────────────────────────────────────────────────────────────────────
const zeroBens = (): Record<BemComerciavel, number> => ({ graos: 0, minerio: 0, madeira: 0, bens: 0 });

export function comercioDe(estado: EstadoSimulacao): ComercioExterior {
  if (!estado.comercio) {
    // Mundo novo ou save antigo: o câmbio começa no nível de preços da ilha (grão ~0,66 no início)
    const nivel = Math.max(0.2, (estado.precoMedioGraos || R.comercioExterior.precoGraoIlhaRef) / R.comercioExterior.precoGraoIlhaRef);
    estado.comercio = {
      cambio: Number(nivel.toFixed(3)),
      precoMundial: { ...R.comercioExterior.precoMundialInicial },
      indiceMundial: 1,
      exportMes: 0,
      importMes: 0,
      tarifaMes: 0,
      exportUltimoMes: 0,
      importUltimoMes: 0,
      tarifaUltimoMes: 0,
      exportUnMes: zeroBens(),
      importUnMes: zeroBens(),
      exportUnUltimoMes: zeroBens(),
      importUnUltimoMes: zeroBens(),
      usadoHoje: zeroBens(),
      exportAcumulado: 0,
      importAcumulado: 0,
    };
  }
  return estado.comercio;
}

/** Quanto o exportador recebe por unidade, em moeda local (preço mundial x câmbio, menos o frete). */
export function precoExportacao(estado: EstadoSimulacao, bem: BemComerciavel): number {
  const c = comercioDe(estado);
  return c.precoMundial[bem] * c.cambio * (1 - R.comercioExterior.freteExterior);
}

/** Quanto custa importar uma unidade, em moeda local (preço mundial x câmbio, mais frete e tarifa). */
export function precoImportacao(estado: EstadoSimulacao, bem: BemComerciavel): number {
  const c = comercioDe(estado);
  const tarifa = Math.max(0, estado.tarifaImportacaoPct ?? R.comercioExterior.tarifaImportacaoPadrao) / 100;
  return c.precoMundial[bem] * c.cambio * (1 + R.comercioExterior.freteExterior) * (1 + tarifa);
}

/** Unidades por dia que o porto da ilha movimenta em cada sentido. */
function capacidadePortoDia(estado: EstadoSimulacao, bem: BemComerciavel): number {
  const portos = estado.empresas.filter((e) => e.ativa && e.porto).length;
  const base = bem === 'graos' ? R.comercioExterior.porto.graosDia : R.comercioExterior.porto.outrosDia;
  return Math.round(base * escalaMundo(estado) * (1 + R.comercioExterior.porto.ganhoPorPorto * portos));
}

function registrarImportacao(estado: EstadoSimulacao, bem: BemComerciavel, precoPago: number): void {
  const c = comercioDe(estado);
  const tarifa = Math.max(0, estado.tarifaImportacaoPct ?? R.comercioExterior.tarifaImportacaoPadrao) / 100;
  const valorTarifa = precoPago - precoPago / (1 + tarifa);
  // a tarifa fica no cofre; o resto sai da ilha (paga o fornecedor de fora)
  estado.caixaGoverno += valorTarifa;
  estado.arrecadacaoCiclo += valorTarifa;
  c.tarifaMes += valorTarifa;
  // a importadora (exportadora da ilha) desembarca a carga e fica com a comissão: esse pedaço não sai da ilha
  const imp = estado.empresas.find((e) => e.ativa && e.setor === 'exportadora');
  const comissao = imp ? (precoPago - valorTarifa) * R.empresas.exportadora.comissao : 0;
  if (imp) {
    imp.caixa += comissao;
    imp.receitaCiclo += comissao;
    imp.comissaoMes = (imp.comissaoMes ?? 0) + comissao;
    imp.embarquesMes = (imp.embarquesMes ?? 0) + 1;
  }
  c.importMes += precoPago - valorTarifa - comissao;
  c.importAcumulado += precoPago - valorTarifa - comissao;
  c.importUnMes[bem] += 1;
  c.usadoHoje[bem] += 1;
}

function podeImportar(estado: EstadoSimulacao, bem: BemComerciavel): boolean {
  return comercioDe(estado).usadoHoje[bem] < capacidadePortoDia(estado, bem) * R.comercioExterior.porto.importacaoSobreCapacidade;
}

/** Fim do mês: câmbio, preços mundiais e fechamento da balança. */
// ---------------------------------------------------------------------------------------------
// Frete físico: a mercadoria comprada viaja até o comprador. Com transportadora, vai de caminhão
// no mesmo dia (o comprador paga o frete, que vira salário de motorista). Sem caminhão, alguém
// carrega a pé: chega dias depois. O asfalto do Estado deixa o caminhão mais rápido.
// ---------------------------------------------------------------------------------------------


export function freteAtivo(estado: EstadoSimulacao): boolean {
  return estado.freteFisico !== false;
}

export function statsFrete(estado: EstadoSimulacao): EstatFrete {
  if (!estado.frete) {
    estado.frete = {
      unCaminhaoMes: 0,
      unPeMes: 0,
      receitaMes: 0,
      horasUsadasMes: 0,
      horasDisponiveisMes: 0,
      unCaminhaoUltimoMes: 0,
      unPeUltimoMes: 0,
      receitaUltimoMes: 0,
      ocupacaoUltimoMes: 0,
      tarifaMediaUltimoMes: 0,
      viagensHoje: [],
    };
  }
  return estado.frete;
}

/** Fração da malha asfaltada (a mesma regra que o mapa usa para pintar o asfalto). */
export function fracaoAsfalto(estado: EstadoSimulacao): number {
  return limitar(((estado.investimentoInfraPct ?? 0) - R.transporte.asfalto.infraInicioPct) / R.transporte.asfalto.infraParaTudoPct, 0, 1);
}

export function velocidadeCaminhao(estado: EstadoSimulacao): number {
  return R.transporte.caminhao.velTrilha + (R.transporte.caminhao.velAsfalto - R.transporte.caminhao.velTrilha) * fracaoAsfalto(estado);
}

function celulasEntre(estado: EstadoSimulacao, ox: number, oy: number, dx: number, dy: number): number {
  return tempoDeCaminho(lerGrade(estado.mapa), ox, oy, dx, dy);
}

/** Frete por unidade cobrado por uma transportadora para uma distância (em células). */
export function tarifaFreteUn(emp: Empresa, celulas: number, indice: number): number {
  return (R.transporte.freteBaseUn + R.transporte.fretePorCelulaUn * celulas) * Math.max(R.transporte.pisoIndicePrecos, indice) * emp.precoFator;
}

/** De onde sai a mercadoria importada: o porto mais perto, ou a borda do mapa se não há porto. */
function origemImportacao(estado: EstadoSimulacao, dest: Empresa): { x: number; y: number } {
  let melhor: { x: number; y: number } | null = null;
  let dMin = Infinity;
  for (const e of estado.empresas) {
    if (!e.ativa || !e.porto) continue;
    const d = Math.hypot(e.x - dest.x, e.y - dest.y);
    if (d < dMin) {
      dMin = d;
      melhor = { x: e.x, y: e.y };
    }
  }
  return melhor ?? { x: dest.x, y: dest.y < 0.5 ? 0.12 : 0.88 };
}

type DestCarga = Empresa | Cidadao;
const ehEmpresa = (d: DestCarga): d is Empresa => 'setor' in d;
const posDest = (d: DestCarga) => (ehEmpresa(d) ? { x: d.x, y: d.y } : { x: d.homeX, y: d.homeY });
const destAtivo = (d: DestCarga) => (ehEmpresa(d) ? d.ativa : d.vivo);

export function emTransitoDe(emp: DestCarga, campo: CampoCarga): number {
  return emp.emTransito?.[campo] ?? 0;
}

function emTransitoPorto(estado: EstadoSimulacao, dest: DestCarga, campo: CampoCarga): number {
  const cargas = estado.cargas;
  if (!cargas || cargas.length === 0) return 0;
  const ehEmp = ehEmpresa(dest);
  let soma = 0;
  for (const c of cargas) {
    if (!c.origemPorto || c.campo !== campo) continue;
    if (ehEmp ? c.destEmpresaId === dest.id : c.destCidadaoId === dest.id) soma += c.qtd;
  }
  return soma;
}

function lerCampo(d: DestCarga, campo: CampoCarga): number {
  return (d as unknown as Record<string, number>)[campo] ?? 0;
}
function somarCampo(d: DestCarga, campo: CampoCarga, q: number): void {
  (d as unknown as Record<string, number>)[campo] = lerCampo(d, campo) + q;
}

/** Registra a compra: com frete físico a mercadoria entra na estrada; sem ele, chega na hora. */
function enviarCarga(
  estado: EstadoSimulacao,
  bem: BemCarga,
  qtd: number,
  ox: number,
  oy: number,
  dest: DestCarga,
  campo: CampoCarga,
  origemEmpresaId?: number
): void {
  const origemPorto =
    origemEmpresaId !== undefined ? Boolean(estado.empresas.find((e) => e.id === origemEmpresaId)?.porto) : false;
  if (!freteAtivo(estado)) {
    somarCampo(dest, campo, qtd);
    if (origemPorto) {
      if (ehEmpresa(dest) && campo === 'estoqueProduto') {
        dest.estoqueComidaPorto = (dest.estoqueComidaPorto ?? 0) + qtd;
      } else if (!ehEmpresa(dest) && campo === 'estoqueLojaComida') {
        dest.estoqueLojaComidaPorto = (dest.estoqueLojaComidaPorto ?? 0) + qtd;
      }
    }
    return;
  }
  const destEmpresaId = ehEmpresa(dest) ? dest.id : -1;
  const destCidadaoId = ehEmpresa(dest) ? undefined : dest.id;
  const cargas = (estado.cargas ??= []);
  const mesma = cargas.find(
    (c) =>
      c.modo === 'aguardando' &&
      c.diaCriada === estado.dia &&
      c.destEmpresaId === destEmpresaId &&
      c.destCidadaoId === destCidadaoId &&
      c.campo === campo &&
      c.bem === bem &&
      Boolean(c.origemPorto) === origemPorto &&
      Math.abs(c.ox - ox) < 1e-6 &&
      Math.abs(c.oy - oy) < 1e-6
  );
  if (mesma) mesma.qtd += qtd;
  else {
    estado.nextCargaId = (estado.nextCargaId ?? 1) + 1;
    cargas.push({
      id: estado.nextCargaId,
      bem,
      qtd,
      ox,
      oy,
      destEmpresaId,
      ...(destCidadaoId !== undefined ? { destCidadaoId } : {}),
      ...(origemEmpresaId !== undefined ? { origemEmpresaId } : {}),
      ...(origemPorto ? { origemPorto: true } : {}),
      campo,
      diaCriada: estado.dia,
      modo: 'aguardando',
      diasRestantes: 0,
    });
  }
  dest.emTransito = { ...(dest.emTransito ?? {}), [campo]: emTransitoDe(dest, campo) + qtd };
}

function entregarCarga(carga: Carga, dest: DestCarga | undefined, custoFrete: number): void {
  if (!dest) return;
  dest.emTransito = { ...(dest.emTransito ?? {}), [carga.campo]: Math.max(0, emTransitoDe(dest, carga.campo) - carga.qtd) };
  if (!destAtivo(dest)) return;
  somarCampo(dest, carga.campo, carga.qtd);
  if (carga.origemPorto) {
    if (ehEmpresa(dest) && carga.campo === 'estoqueProduto') {
      dest.estoqueComidaPorto = (dest.estoqueComidaPorto ?? 0) + carga.qtd;
    } else if (!ehEmpresa(dest) && carga.campo === 'estoqueLojaComida') {
      dest.estoqueLojaComidaPorto = (dest.estoqueLojaComidaPorto ?? 0) + carga.qtd;
    }
  }
  if (custoFrete > 0) {
    // o frete entra no custo da mercadoria (e no preço que o comprador cobra depois)
    const porUn = custoFrete / Math.max(1, lerCampo(dest, carga.campo));
    if (ehEmpresa(dest)) {
      if (carga.campo === 'estoqueInsumo') dest.custoInsumoMedio += porUn;
      else if (carga.campo === 'estoqueProduto') dest.custoUnitario += porUn;
      else dest.custoUnitarioBens += porUn;
      dest.custoInsumoCiclo = (dest.custoInsumoCiclo ?? 0) + custoFrete;
    } else {
      if (carga.campo === 'estoqueLojaComida') dest.custoLojaComida += porUn;
      else dest.custoLojaBens += porUn;
    }
  }
}

function acharDestino(
  estado: EstadoSimulacao,
  c: Carga,
  empById: Map<number, Empresa>,
  cidById?: Map<number, Cidadao>
): DestCarga | undefined {
  if (c.destCidadaoId !== undefined) return cidById?.get(c.destCidadaoId) ?? estado.cidadaos.find((x) => x.id === c.destCidadaoId);
  return empById.get(c.destEmpresaId) ?? estado.empresas.find((e) => e.id === c.destEmpresaId);
}

/** Motoristas de frota própria que ainda trabalham na empresa. */
export function motoristasDe(emp: Empresa): number[] {
  if (!emp.motoristasIds || emp.motoristasIds.length === 0) return [];
  return emp.motoristasIds.filter((id) => emp.funcionariosIds.includes(id));
}
function ehMotoristaProprio(emp: Empresa, id: number): boolean {
  return !!emp.motoristasIds && emp.motoristasIds.includes(id) && emp.setor !== 'transportadora';
}

/** Começo do dia: chegam as cargas que vinham a pé; somem as de compradores que fecharam. */
function chegarCargasAPe(estado: EstadoSimulacao, empresasById: Map<number, Empresa>): void {
  const fr = statsFrete(estado);
  fr.viagensHoje = [];
  if (!estado.cargas || estado.cargas.length === 0) return;
  const ficam: Carga[] = [];
  for (const c of estado.cargas) {
    const dest = acharDestino(estado, c, empresasById);
    if (!dest || !destAtivo(dest)) {
      entregarCarga(c, dest, 0);
      continue;
    }
    if (c.modo === 'pe') {
      c.diasRestantes -= 1;
      if (c.diasRestantes <= 0) {
        entregarCarga(c, dest, 0);
        continue;
      }
    }
    ficam.push(c);
  }
  estado.cargas = ficam;
}

/**
 * Fim das compras do dia: cada transportadora usa as horas dos motoristas (um por caminhão) para
 * levar as cargas mais antigas primeiro. O que não cabe espera; depois de 2 dias vai a pé.
 */
function despacharCargas(estado: EstadoSimulacao, vivosById: Map<number, Cidadao>, indice: number): void {
  const fr = statsFrete(estado);
  const transps = estado.empresas.filter((e) => e.ativa && e.setor === 'transportadora' && vivosById.has(e.donoId));
  const horasLivres = new Map<number, number>();
  const motoristas = new Map<number, number[]>();
  const reprimidas = new Map<number, number>();
  for (const t of transps) {
    const esc = escalaMotoristas(t, vivosById);
    const n = esc.caminhoes.length;
    motoristas.set(t.id, esc.caminhoes);
    horasLivres.set(t.id, n * R.transporte.horasMotoristaDia * (t.greveAteDia && t.greveAteDia >= estado.dia ? 0 : 1));
    reprimidas.set(t.id, 0);
    fr.horasDisponiveisMes += n * R.transporte.horasMotoristaDia;
  }
  const porPreco = [...transps].sort((a, b) => a.precoFator - b.precoFator);
  const cargas = estado.cargas ?? [];
  const empById = new Map(estado.empresas.map((e) => [e.id, e] as [number, Empresa]));
  // frota própria: horas livres de cada motorista das empresas que têm caminhão
  const frotaLivre = new Map<number, number>();
  const frotaMot = new Map<number, number[]>();
  for (const e of estado.empresas) {
    if (!e.ativa || e.setor === 'transportadora' || !(e.caminhoes && e.caminhoes > 0)) continue;
    const mots = motoristasDe(e).filter((id) => vivosById.has(id)).slice(0, e.caminhoes);
    if (mots.length === 0) continue;
    frotaMot.set(e.id, mots);
    frotaLivre.set(e.id, mots.length * R.transporte.horasMotoristaDia);
  }
  const usarFrota = (e: Empresa | undefined, horas: number): number | null => {
    if (!e) return null;
    const livre = frotaLivre.get(e.id) ?? 0;
    if (livre < Math.min(horas, R.transporte.horasMotoristaDia)) return null;
    frotaLivre.set(e.id, livre - horas);
    const mots = frotaMot.get(e.id)!;
    return mots[Math.floor(aleatorio() * mots.length)];
  };
  const vel = velocidadeCaminhao(estado);
  const ficam: Carga[] = [];
  cargas.sort((a, b) => a.diaCriada - b.diaCriada);
  for (const c of cargas) {
    if (c.modo !== 'aguardando') {
      ficam.push(c);
      continue;
    }
    const dest = acharDestino(estado, c, empById, vivosById);
    if (!dest) continue;
    const pd = posDest(dest);
    const cel = celulasEntre(estado, c.ox, c.oy, pd.x, pd.y);
    const viagens = Math.ceil(c.qtd / R.transporte.caminhao.capacidade);
    const horas = viagens * ((2 * cel) / vel + R.transporte.horasCargaDescarga);
    const empDest = ehEmpresa(dest) ? dest : undefined;
    const empOrig = c.origemEmpresaId !== undefined ? empById.get(c.origemEmpresaId) : undefined;
    if (empDest) empDest.freteUnCiclo = (empDest.freteUnCiclo ?? 0) + c.qtd;
    if (empOrig) empOrig.freteUnCiclo = (empOrig.freteUnCiclo ?? 0) + c.qtd;
    // 1º caminhão do comprador, 2º do vendedor: sem frete a pagar
    const motProprio = usarFrota(empDest, horas) ?? usarFrota(empOrig, horas);
    if (motProprio !== null) {
      fr.unProprioMes = (fr.unProprioMes ?? 0) + c.qtd;
      entregarCarga(c, dest, 0);
      const dono = empDest && frotaMot.get(empDest.id)?.includes(motProprio) ? empDest : empOrig!;
      if (fr.viagensHoje.length < 40) {
        fr.viagensHoje.push({ transportadoraId: dono.id, motoristaId: motProprio, ox: c.ox, oy: c.oy, dx: pd.x, dy: pd.y, qtd: c.qtd, bem: c.bem, propria: true });
      }
      continue;
    }
    const t = porPreco.find((tt) => (horasLivres.get(tt.id) ?? 0) >= Math.min(horas, R.transporte.horasMotoristaDia));
    if (t) {
      horasLivres.set(t.id, (horasLivres.get(t.id) ?? 0) - horas);
      fr.horasUsadasMes += horas;
      const frete = c.qtd * tarifaFreteUn(t, cel, indice);
      if (ehEmpresa(dest)) garantirCaixa(estado, dest, frete);
      const pago = Math.max(0, Math.min(frete, ehEmpresa(dest) ? dest.caixa : dest.dinheiro));
      if (ehEmpresa(dest)) {
        dest.caixa -= pago;
        dest.fretePagoCiclo = (dest.fretePagoCiclo ?? 0) + pago;
      } else {
        dest.dinheiro -= pago;
        dest.totalGasto += pago;
      }
      t.caixa += pago;
      t.receitaCiclo += pago;
      t.vendasDia += c.qtd;
      fr.receitaMes += pago;
      fr.unCaminhaoMes += c.qtd;
      entregarCarga(c, dest, pago);
      const lista = motoristas.get(t.id) ?? [];
      const mot = lista[fr.viagensHoje.filter((v) => v.transportadoraId === t.id).length % Math.max(1, lista.length)];
      if (fr.viagensHoje.length < 40 && mot !== undefined) {
        fr.viagensHoje.push({ transportadoraId: t.id, motoristaId: mot, ox: c.ox, oy: c.oy, dx: pd.x, dy: pd.y, qtd: c.qtd, bem: c.bem });
      }
      continue;
    }
    if (porPreco.length > 0 && estado.dia - c.diaCriada < R.transporte.caminhao.diasEspera) {
      // fila: a transportadora mais barata vê o cliente esperando (sinal para contratar)
      reprimidas.set(porPreco[0].id, (reprimidas.get(porPreco[0].id) ?? 0) + horas);
      ficam.push(c);
      continue;
    }
    // ninguém tem caminhão livre: alguém carrega a pé, devagar e pouco por vez
    const horasAPe = (2 * cel) / CELULAS_POR_HORA;
    const viagensPe = Math.ceil(c.qtd / R.transporte.unidadesPorViagemAPe);
    c.modo = 'pe';
    c.diasRestantes = Math.max(1, Math.ceil((horasAPe * viagensPe) / R.transporte.horasAPeDia / 3));
    fr.unPeMes += c.qtd;
    ficam.push(c);
  }
  estado.cargas = ficam;
  // agenda das transportadoras: ocupação e clientes à espera guiam contratação (como nos serviços)
  for (const t of transps) {
    const n = motoristas.get(t.id)?.length ?? 0;
    const nOn = Math.min(t.onibus ?? 0, escalaMotoristas(t, vivosById).onibus.length);
    const total = (n + nOn) * R.transporte.horasMotoristaDia;
    const usado = n * R.transporte.horasMotoristaDia - Math.max(0, horasLivres.get(t.id) ?? 0) + (t.horasOnibusHoje ?? 0);
    const ocup = total > 0 ? Math.min(1, usado / total) : 1;
    t.ocupacaoServico = (t.ocupacaoServico ?? ocup) * 0.9 + ocup * 0.1;
    // ônibus sem motorista também é fila: precisa contratar
    const onibusSemMotorista = Math.max(0, (t.onibus ?? 0) - nOn);
    const fila = (reprimidas.get(t.id) ?? 0) / R.transporte.horasMotoristaDia + (t.filaOnibusHoje ?? 0) + onibusSemMotorista;
    t.demandaReprimidaServico = (t.demandaReprimidaServico ?? 0) * 0.9 + fila * 0.1;
  }
}


/**
 * Frota própria: a empresa compara o que gasta (ou gastaria) de frete no mês com o custo de ter
 * um caminhão (salário do motorista + desgaste do caminhão em 3 anos). Compensando, compra o
 * caminhão e contrata um motorista; rodando pouco por 3 meses, vende o caminhão e demite.
 */
function atualizarFrotasProprias(estado: EstadoSimulacao, indice: number, tarifaRef: number): void {
  const custoCaminhao = R.transporte.caminhao.custoRef * Math.max(R.transporte.pisoIndicePrecos, indice);
  const vivosById = new Map(estado.cidadaos.filter((c) => c.vivo).map((c) => [c.id, c] as [number, Cidadao]));
  for (const e of estado.empresas) {
    if (!e.ativa || e.setor === 'transportadora') continue;
    e.freteUnUltimoCiclo = e.freteUnCiclo ?? 0;
    e.fretePagoUltimoCiclo = e.fretePagoCiclo ?? 0;
    e.freteUnCiclo = 0;
    e.fretePagoCiclo = 0;
    if (e.motoristasIds) e.motoristasIds = motoristasDe(e);
    const frota = e.caminhoes ?? 0;
    const custoMes = e.salarioBase + custoCaminhao / R.transporte.frotaPropria.mesesAmortizacao;
    // valor do frete que a empresa movimenta (pago a terceiros, ou que pagaria)
    const valorFrete = Math.max(e.fretePagoUltimoCiclo, e.freteUnUltimoCiclo * tarifaRef);
    if (frota > 0) {
      // caminhão sem motorista (saiu ou foi demitido): contrata outro
      if ((e.motoristasIds?.length ?? 0) < frota) contratarMotorista(estado, e, vivosById);
      if (valorFrete < custoMes * R.transporte.frotaPropria.usoMinimo) e.mesesFrotaOciosa = (e.mesesFrotaOciosa ?? 0) + 1;
      else e.mesesFrotaOciosa = 0;
      if ((e.mesesFrotaOciosa ?? 0) >= R.transporte.mesesOciosoAteVender) {
        e.caminhoes = frota - 1;
        e.caixa += custoCaminhao * R.transporte.revendaSobreCusto;
        const sai = e.motoristasIds?.pop();
        if (sai !== undefined) {
          e.funcionariosIds = e.funcionariosIds.filter((id) => id !== sai);
          const m = vivosById.get(sai);
          if (m) {
            m.empresaId = null;
            m.cargo = 'Desempregado';
            m.diasDesempregado = 0;
            m.salarioMensal = 0;
            m.ultimaAcao = `${e.nome} vendeu o caminhão: motorista dispensado`;
          }
        }
        e.mesesFrotaOciosa = 0;
        adicionarLog(estado, 'empresa', `Dia ${estado.dia}: ${e.nome} vendeu o caminhão próprio (pouca carga).`);
      }
      continue;
    }
    if (valorFrete >= custoMes && garantirCaixa(estado, e, custoCaminhao + e.salarioBase * 2) && e.ciclosPrejuizo === 0) {
      e.caixa -= custoCaminhao;
      e.custoInsumoCiclo = (e.custoInsumoCiclo ?? 0) + custoCaminhao;
      e.valorMercado += custoCaminhao * R.transporte.valorMercadoSobreCusto;
      e.caminhoes = 1;
      pagarCaminhao(estado, custoCaminhao);
      const mot = contratarMotorista(estado, e, vivosById);
      adicionarLog(
        estado,
        'empresa',
        `Dia ${estado.dia}: ${e.nome} comprou caminhão próprio ($${custoCaminhao.toFixed(0)})${mot ? ` e contratou ${mot.nome} como motorista` : ''}: o frete do mês já pagava um motorista.`
      );
    }
  }
}

/** O caminhão vem da fábrica da ilha, ou é importado. */
/** Veículos na ilha: carros das famílias mais caminhões e vans das empresas. */
export function frotaVeiculos(estado: EstadoSimulacao): number {
  let n = 0;
  for (const c of estado.cidadaos) if (c.vivo && c.carro) n++;
  for (const e of estado.empresas) if (e.ativa) n += (e.caminhoes ?? 0) + (e.onibus ?? 0);
  return n;
}

export type TipoVeiculo = 'carro' | 'caminhao' | 'van';

/** Quantos veículos a concessionária consegue vender por mês (vendedores; o dono sozinho vende pouco). */
export function capacidadeConcessionaria(emp: Empresa): number {
  const equipe = emp.funcionariosIds.length;
  return R.empresas.concessionaria.vendasPorVendedorMes * (equipe > 0 ? equipe : R.empresas.dono.produtividadeSozinho);
}

/** Concessionária com vendedor livre neste mês (a mais barata primeiro). */
function concessionariaLivre(estado: EstadoSimulacao): Empresa | undefined {
  let melhor: Empresa | undefined;
  for (const e of estado.empresas) {
    if (!e.ativa || e.setor !== 'concessionaria') continue;
    if ((e.vendasVeiculosMes ?? 0) + 1 > capacidadeConcessionaria(e) + 0.001) {
      e.filaVeiculosMes = (e.filaVeiculosMes ?? 0) + 1;
      continue;
    }
    if (!melhor || e.precoFator < melhor.precoFator) melhor = e;
  }
  return melhor;
}

/**
 * Venda de um veículo (carro, caminhão ou van). Com concessionária, ela vende, fica com a margem e
 * encomenda o resto à fábrica da ilha (ou importa). Sem concessionária livre, o comprador encomenda
 * direto, como antes. Devolve true quando a fábrica da ilha montou o veículo.
 */
function venderVeiculo(estado: EstadoSimulacao, valor: number, tipo: TipoVeiculo): boolean {
  const conc = concessionariaLivre(estado);
  let paraFabrica = valor;
  if (conc) {
    const margem = valor - valor / (1 + R.empresas.concessionaria.margem * conc.precoFator);
    paraFabrica = valor - margem;
    conc.caixa += valor;
    conc.receitaCiclo += valor;
    conc.caixa -= paraFabrica;
    conc.custoInsumoCiclo = (conc.custoInsumoCiclo ?? 0) + paraFabrica;
    conc.vendasVeiculosMes = (conc.vendasVeiculosMes ?? 0) + 1;
    conc.vendasDia += 1;
    conc.vendasPorTipoMes = { ...(conc.vendasPorTipoMes ?? {}), [tipo]: (conc.vendasPorTipoMes?.[tipo] ?? 0) + 1 };
  }
  if (tipo === 'carro') {
    const fabricas = estado.empresas.filter((x) => x.ativa && x.setor === 'fabrica' && (x.encomendaBens ?? 0) < R.transporte.carro.bensPorCarro * 3);
    if (fabricas.length > 0) {
      const f = fabricas.sort((a, b) => (a.encomendaBens ?? 0) - (b.encomendaBens ?? 0))[0];
      f.caixa += paraFabrica;
      f.receitaCiclo += paraFabrica;
      f.encomendaBens = (f.encomendaBens ?? 0) + R.transporte.carro.bensPorCarro;
      return true;
    }
    registrarImportacao(estado, 'bens', paraFabrica);
    statsCarros(estado).importadosMes += 1;
    return false;
  }
  const fabricas = estado.empresas.filter((x) => x.ativa && x.setor === 'fabrica');
  if (fabricas.length > 0) {
    const f = fabricas[Math.floor(aleatorio() * fabricas.length)];
    f.caixa += paraFabrica;
    f.receitaCiclo += paraFabrica;
    return true;
  }
  registrarImportacao(estado, 'bens', paraFabrica);
  return false;
}

/** Fechamento do mês das concessionárias: agenda dos vendedores (vira vaga quando falta vendedor). */
function atualizarConcessionariasMensal(estado: EstadoSimulacao): void {
  for (const e of estado.empresas) {
    if (!e.ativa || e.setor !== 'concessionaria') continue;
    const cap = Math.max(0.5, capacidadeConcessionaria(e));
    const vendas = e.vendasVeiculosMes ?? 0;
    const fila = e.filaVeiculosMes ?? 0;
    const ocup = Math.min(1, vendas / cap);
    e.ocupacaoServico = (e.ocupacaoServico ?? ocup) * 0.5 + ocup * 0.5;
    e.demandaReprimidaServico = (e.demandaReprimidaServico ?? 0) * 0.5 + (fila / 30) * 0.5;
    e.vendasVeiculosUltimoMes = vendas;
    e.vendasPorTipoUltimoMes = e.vendasPorTipoMes ?? {};
    e.vendasVeiculosMes = 0;
    e.filaVeiculosMes = 0;
    e.vendasPorTipoMes = {};
    // sem venda e sem fila, a margem cai; com fila, sobe
    if (fila > 0) e.precoFator = Math.min(1.6, e.precoFator * 1.03);
    else if (vendas === 0) e.precoFator = Math.max(0.5, e.precoFator * 0.97);
  }
}

/** Compra de caminhão, van ou gerador: caminhões e vans saem da concessionária; o gerador vem direto da fábrica. */
function pagarCaminhao(estado: EstadoSimulacao, valor: number, tipo: TipoVeiculo | 'gerador' | 'barco' = 'caminhao'): void {
  if (tipo !== 'gerador' && tipo !== 'barco') {
    venderVeiculo(estado, valor, tipo);
    return;
  }
  const fabricas = estado.empresas.filter((x) => x.ativa && x.setor === 'fabrica');
  if (fabricas.length > 0) {
    const f = fabricas[Math.floor(aleatorio() * fabricas.length)];
    f.caixa += valor;
    f.receitaCiclo += valor;
  } else {
    registrarImportacao(estado, 'bens', valor);
  }
}

function contratarMotorista(estado: EstadoSimulacao, e: Empresa, vivosById: Map<number, Cidadao>): Cidadao | null {
  const adultos = [...vivosById.values()].filter((c) => c.idadeDias >= 18 * 365 && c.idadeDias < 62 * 365);
  const cand =
    adultos.find((c) => c.cargo === 'Desempregado') ??
    adultos
      .filter(
        (c) =>
          c.empresaId === null &&
          c.cargo === 'Autônomo' &&
          (c.profissao === 'artesao' || c.profissao === 'garimpeiro') &&
          (c.rendaAutonomaUltimoMes ?? 0) < e.salarioBase
      )
      .sort((a, b) => (a.rendaAutonomaUltimoMes ?? 0) - (b.rendaAutonomaUltimoMes ?? 0))[0];
  if (!cand) return null;
  cand.empresaId = e.id;
  cand.cargo = 'Operário';
  cand.salarioMensal = e.salarioBase;
  cand.diasDesempregado = 0;
  cand.ultimaAcao = `Contratado como motorista do caminhão de ${e.nome} ($${e.salarioBase}/mês)`;
  e.funcionariosIds.push(cand.id);
  e.motoristasIds = [...(e.motoristasIds ?? []), cand.id];
  return cand;
}


// ---------------------------------------------------------------------------------------------
// Ônibus (etapa 2): quem mora longe do trabalho perde horas do expediente andando. A empresa paga
// o vale-transporte quando a hora que o funcionário ganha vale mais que a passagem (o funcionário
// paga até 6% do salário, como no Brasil). As transportadoras põem ônibus com motorista nas linhas.
// ---------------------------------------------------------------------------------------------


export function velocidadeOnibus(estado: EstadoSimulacao): number {
  return R.transporte.onibus.velTrilha + (R.transporte.onibus.velAsfalto - R.transporte.onibus.velTrilha) * fracaoAsfalto(estado);
}

export function tarifaOnibus(estado: EstadoSimulacao, t: Empresa | null, indice: number): number {
  return R.transporte.onibus.tarifaRef * Math.max(R.transporte.pisoIndicePrecos, indice) * (t ? (t.estatal ? Math.max(0, (estado.tarifaOnibusPublicoPct ?? 50) / 100) : t.precoFator) : 1);
}

/** Ida e volta de ônibus (com a espera no ponto): fração do expediente aproveitada. */
export function fatorDeslocamentoOnibus(estado: EstadoSimulacao, hx: number, hy: number, ex: number, ey: number): { fator: number; horas: number } {
  const g = lerGrade(estado.mapa);
  const horas = horasDeVeiculo(estado, g, hx, hy, ex, ey, velocidadeOnibus(estado)) + 2 * R.transporte.onibus.esperaHoras;
  return { fator: 1 - Math.min(R.transporte.perdaMaximaExpediente, horas / HORAS_EXPEDIENTE), horas };
}

/** Motoristas da transportadora: os primeiros vão para os ônibus, os seguintes para os caminhões. */
function escalaMotoristas(t: Empresa, vivosById: Map<number, Cidadao>): { onibus: number[]; caminhoes: number[] } {
  // O dono administra: só pega o volante quando ainda não tem nenhum motorista contratado
  const contratados = t.funcionariosIds.filter((id) => vivosById.has(id));
  const equipe = contratados.length > 0 ? contratados : vivosById.has(t.donoId) ? [t.donoId] : [];
  const nOn = Math.min(equipe.length, t.onibus ?? 0);
  const nCam = Math.min(equipe.length - nOn, Math.max(0, t.caminhoes ?? 1));
  return { onibus: equipe.slice(0, nOn), caminhoes: equipe.slice(nOn, nOn + nCam) };
}

/**
 * Começo do dia de trabalho: decide quem vai de ônibus. Só com o custo de deslocamento ligado
 * (sem ele, andar não custa nada e ninguém pagaria passagem).
 */
function planejarOnibus(estado: EstadoSimulacao, vivos: Cidadao[], vivosById: Map<number, Cidadao>, infraFator: number, indice: number): void {
  const fr = statsFrete(estado);
  fr.linhasHoje = [];
  const transps = estado.empresas.filter((e) => e.ativa && e.setor === 'transportadora' && vivosById.has(e.donoId));
  for (const t of transps) {
    t.filaOnibusHoje = 0;
    t.horasOnibusHoje = 0;
  }
  if (estado.custoDeslocamento !== true) return;
  const empById = new Map(estado.empresas.map((e) => [e.id, e] as [number, Empresa]));
  // lugares nos ônibus de cada transportadora (mais barata primeiro)
  const porPreco = [...transps].sort((a, b) => a.precoFator - b.precoFator);
  const lugares = new Map<number, number>();
  const motOnibus = new Map<number, number[]>();
  for (const t of porPreco) {
    const esc = escalaMotoristas(t, vivosById);
    motOnibus.set(t.id, esc.onibus);
    lugares.set(t.id, esc.onibus.length * R.transporte.onibus.passageirosDia);
  }
  // quem compensa ir de ônibus: ganho de expediente maior que a passagem de ida e volta
  const candidatos: { c: Cidadao; emp: Empresa; ganhoDia: number; hPe: number; hBus: number }[] = [];
  for (const c of vivos) {
    if (c.empresaId === null || c.idadeDias < 16 * 365) continue;
    if (c.cargo === 'Político' || c.cargo === 'Servidor Público' || c.cargo === 'Autônomo' || c.cargo === 'Desempregado') continue;
    const emp = empById.get(c.empresaId);
    if (!emp || !emp.ativa) continue;
    if (emp.motoristasIds?.includes(c.id) || (emp.setor === 'transportadora')) continue;
    const pe = fatorDeslocamento(estado, c.homeX, c.homeY, emp.x, emp.y, infraFator);
    if (pe.perto || pe.horas < R.transporte.onibus.horasAPeMinimas) continue;
    fr.moramLongeMes = (fr.moramLongeMes ?? 0) + 1;
    if (c.carroDia === estado.dia) {
      fr.vaoDeCarroMes = (fr.vaoDeCarroMes ?? 0) + 1;
      continue; // foi de carro
    }
    const bus = fatorDeslocamentoOnibus(estado, c.homeX, c.homeY, emp.x, emp.y);
    const ganhoFrac = bus.fator - pe.fator;
    if (ganhoFrac <= 0) continue;
    const salDia = Math.max(c.salarioMensal, emp.salarioBase) / 22;
    candidatos.push({ c, emp, ganhoDia: salDia * ganhoFrac, hPe: pe.horas, hBus: bus.horas });
  }
  candidatos.sort((a, b) => b.ganhoDia - a.ganhoDia);
  const grupos = new Map<string, { transportadoraId: number; donoId: number; dx: number; dy: number; paradas: { x: number; y: number }[] }>();
  let demandaSemLugar = 0;
  for (const cand of candidatos) {
    const t = porPreco.find((tt) => (lugares.get(tt.id) ?? 0) >= 1);
    const passagemDia = 2 * tarifaOnibus(estado, t ?? null, indice);
    if (cand.ganhoDia < passagemDia) continue;
    if (!t) {
      demandaSemLugar += 1;
      if (porPreco[0]) porPreco[0].filaOnibusHoje = (porPreco[0].filaOnibusHoje ?? 0) + 1 / R.transporte.onibus.passageirosDia;
      continue;
    }
    // vale-transporte: o funcionário paga até 6% do salário, a empresa o resto
    const parteFunc = Math.min(passagemDia, (cand.c.salarioMensal * R.transporte.descontoValeTransporteSalario) / 22, Math.max(0, cand.c.dinheiro));
    const parteEmp = passagemDia - parteFunc;
    garantirCaixa(estado, cand.emp, parteEmp + cand.emp.salarioBase * 0.2);
    if (cand.emp.caixa < parteEmp + cand.emp.salarioBase * 0.2) continue;
    cand.emp.caixa -= parteEmp;
    cand.emp.custoInsumoCiclo = (cand.emp.custoInsumoCiclo ?? 0) + parteEmp;
    cand.c.dinheiro -= parteFunc;
    cand.c.totalGasto += parteFunc;
    registrarGasto(estado, 'transporte', parteFunc);
    t.caixa += passagemDia;
    t.receitaCiclo += passagemDia;
    t.passageirosCiclo = (t.passageirosCiclo ?? 0) + 1;
    t.horasOnibusHoje = (t.horasOnibusHoje ?? 0) + R.transporte.horasMotoristaDia / R.transporte.onibus.passageirosDia;
    lugares.set(t.id, (lugares.get(t.id) ?? 0) - 1);
    cand.c.onibusDia = estado.dia;
    fr.passageirosMes = (fr.passageirosMes ?? 0) + 1;
    fr.receitaOnibusMes = (fr.receitaOnibusMes ?? 0) + passagemDia;
    fr.horasPeOnibusMes = (fr.horasPeOnibusMes ?? 0) + cand.hPe;
    fr.horasBusMes = (fr.horasBusMes ?? 0) + cand.hBus;
    // linha: casas dos passageiros até o trabalho (um ônibus por linha no desenho)
    const chave = `${t.id}>${cand.emp.id}`;
    const g = grupos.get(chave);
    const casa = { x: cand.c.homeX, y: cand.c.homeY };
    if (g) {
      g.paradas.push(casa);
    } else {
      grupos.set(chave, {
        transportadoraId: t.id,
        donoId: t.donoId,
        dx: cand.emp.x,
        dy: cand.emp.y,
        paradas: [casa],
      });
    }
  }
  fr.demandaOnibusMes = (fr.demandaOnibusMes ?? 0) + demandaSemLugar;

  // ordena as paradas começando pela mais distante do trabalho e seguindo pelo vizinho mais próximo
  const ordenarParadas = (pontos: { x: number; y: number }[], dx: number, dy: number): { x: number; y: number }[] => {
    if (pontos.length <= 1) return [...pontos];
    const restantes = [...pontos];
    let idxIni = 0;
    let maiorD2 = -1;
    for (let i = 0; i < restantes.length; i++) {
      const d2 = (restantes[i].x - dx) ** 2 + (restantes[i].y - dy) ** 2;
      if (d2 > maiorD2) {
        maiorD2 = d2;
        idxIni = i;
      }
    }
    const ord: { x: number; y: number }[] = [restantes.splice(idxIni, 1)[0]];
    while (restantes.length > 0) {
      const atual = ord[ord.length - 1];
      let idxProx = 0;
      let menorD2 = Infinity;
      for (let i = 0; i < restantes.length; i++) {
        const d2 = (restantes[i].x - atual.x) ** 2 + (restantes[i].y - atual.y) ** 2;
        if (d2 < menorD2) {
          menorD2 = d2;
          idxProx = i;
        }
      }
      ord.push(restantes.splice(idxProx, 1)[0]);
    }
    return ord;
  };

  const diagonal = (pontos: { x: number; y: number }[]): number => {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of pontos) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    return Math.hypot(maxX - minX, maxY - minY);
  };

  // divide a linha por setor angular em volta do trabalho se passar da lotação ou ficar espalhada demais
  const capOnibus = R.transporte.onibus.passageirosDia;
  const maxDiag = 0.35;
  const maxArco = Math.PI * 0.65;
  const dividirGrupo = (pontos: { x: number; y: number }[], dx: number, dy: number): { x: number; y: number }[][] => {
    if (pontos.length <= 1) return [pontos];
    const diag = diagonal(pontos);
    const angs = pontos.map((p) => Math.atan2(p.y - dy, p.x - dx)).sort((a, b) => a - b);
    let maiorVao = angs[0] + Math.PI * 2 - angs[angs.length - 1];
    for (let i = 1; i < angs.length; i++) {
      const vao = angs[i] - angs[i - 1];
      if (vao > maiorVao) maiorVao = vao;
    }
    const arco = Math.PI * 2 - maiorVao;
    if (pontos.length <= capOnibus && diag <= maxDiag && !(arco > maxArco && diag > 0.15)) {
      return [pontos];
    }
    const numSetores = Math.max(4, Math.ceil(pontos.length / capOnibus));
    const setores: { x: number; y: number }[][] = Array.from({ length: numSetores }, () => []);
    for (const p of pontos) {
      const a = Math.atan2(p.y - dy, p.x - dx) + Math.PI; // [0, 2π]
      const s = Math.min(numSetores - 1, Math.floor((a / (Math.PI * 2)) * numSetores));
      setores[s].push(p);
    }
    const lotes: { x: number; y: number }[][] = [];
    for (const setor of setores) {
      if (setor.length === 0) continue;
      const diagSetor = diagonal(setor);
      const partesCap = Math.ceil(setor.length / capOnibus);
      const partesDist = diagSetor > maxDiag ? Math.ceil(diagSetor / maxDiag) : 1;
      const partes = Math.min(setor.length, Math.max(partesCap, partesDist));
      if (partes <= 1) {
        lotes.push(setor);
      } else {
        // agrupa por distância ao trabalho para não misturar ponta perto com ponta longe
        setor.sort((a, b) => ((b.x - dx) ** 2 + (b.y - dy) ** 2) - ((a.x - dx) ** 2 + (a.y - dy) ** 2));
        const tam = Math.ceil(setor.length / partes);
        for (let i = 0; i < setor.length; i += tam) lotes.push(setor.slice(i, i + tam));
      }
    }
    return lotes;
  };

  const linhasLista: LinhaOnibus[] = [];
  for (const g of grupos.values()) {
    const mots = motOnibus.get(g.transportadoraId) ?? [];
    for (const lote of dividirGrupo(g.paradas, g.dx, g.dy)) {
      const paradas = ordenarParadas(lote, g.dx, g.dy);
      let sx = 0;
      let sy = 0;
      for (const p of paradas) {
        sx += p.x;
        sy += p.y;
      }
      linhasLista.push({
        transportadoraId: g.transportadoraId,
        motoristaId: mots[linhasLista.length % Math.max(1, mots.length)] ?? g.donoId,
        ox: sx / paradas.length,
        oy: sy / paradas.length,
        dx: g.dx,
        dy: g.dy,
        passageiros: paradas.length,
        paradas,
      });
    }
  }
  fr.linhasHoje = linhasLista
    .sort((a, b) => b.passageiros - a.passageiros)
    .slice(0, 14);
}

/** Virada do mês dos ônibus: compra ônibus quando sobra passageiro sem lugar, vende quando roda vazio. */
function atualizarOnibusMensal(estado: EstadoSimulacao, indice: number, vivosById?: Map<number, Cidadao>): void {
  const fr = statsFrete(estado);
  fr.passageirosUltimoMes = fr.passageirosMes ?? 0;
  fr.receitaOnibusUltimoMes = fr.receitaOnibusMes ?? 0;
  fr.demandaOnibusUltimoMes = fr.demandaOnibusMes ?? 0;
  fr.moramLongeUltimoMes = fr.moramLongeMes ?? 0;
  fr.vaoDeCarroUltimoMes = fr.vaoDeCarroMes ?? 0;
  fr.moramLongeMes = 0;
  fr.vaoDeCarroMes = 0;
  fr.horasPeUltimoMes = (fr.passageirosMes ?? 0) > 0 ? (fr.horasPeOnibusMes ?? 0) / (fr.passageirosMes ?? 1) : 0;
  fr.horasBusUltimoMes = (fr.passageirosMes ?? 0) > 0 ? (fr.horasBusMes ?? 0) / (fr.passageirosMes ?? 1) : 0;
  fr.passageirosMes = 0;
  fr.receitaOnibusMes = 0;
  fr.demandaOnibusMes = 0;
  fr.horasPeOnibusMes = 0;
  fr.horasBusMes = 0;
  const custoOnibus = R.transporte.onibus.custoRef * Math.max(R.transporte.pisoIndicePrecos, indice);
  const transps = estado.empresas.filter((e) => e.ativa && e.setor === 'transportadora').sort((a, b) => a.precoFator - b.precoFator);
  // passageiros sem lugar por dia útil: a transportadora mais barata põe mais um ônibus
  const semLugarDia = (fr.demandaOnibusUltimoMes ?? 0) / 30;
  let comprou = false;
  for (const t of transps) {
    t.passageirosUltimoCiclo = t.passageirosCiclo ?? 0;
    t.passageirosCiclo = 0;
    const frota = t.onibus ?? 0;
    if (t.estatal) {
      // linha pública: a passagem é a que o Estado fixou; põe van nova (pagando com o caixa do governo) quando falta lugar
      t.precoFator = Math.max(0, (estado.tarifaOnibusPublicoPct ?? 50) / 100);
      if (!comprou && semLugarDia >= R.transporte.onibus.semLugarDiaPublico && recursosGoverno(estado) >= custoOnibus + t.salarioBase * 2 && resgatarTesouro(estado, custoOnibus)) {
        estado.caixaGoverno -= custoOnibus;
        registrarFiscal(estado, 'aportesEstatais', custoOnibus, false);
        t.onibus = frota + 1;
        t.valorMercado += custoOnibus * R.transporte.valorMercadoSobreCusto;
        pagarCaminhao(estado, custoOnibus, 'van');
        if (vivosById) contratarMotorista(estado, t, vivosById);
        comprou = true;
        adicionarLog(estado, 'politica', `Dia ${estado.dia}: a linha pública ${t.nome} pôs mais uma van na rua; ${Math.round(semLugarDia)} passageiros por dia ficavam sem lugar.`);
      }
      continue;
    }
    if (!comprou && semLugarDia >= R.transporte.onibus.semLugarDiaPrivado && (t.mesesSemPagarJuros ?? 0) === 0) {
      garantirCaixa(estado, t, custoOnibus + t.salarioBase);
      if (t.caixa < custoOnibus + t.salarioBase) emprestarParaEmpresa(estado, t, Math.round(custoOnibus + t.salarioBase - t.caixa));
      if (t.caixa >= custoOnibus + t.salarioBase * 0.5) {
        t.caixa -= custoOnibus;
        t.custoInsumoCiclo = (t.custoInsumoCiclo ?? 0) + custoOnibus;
        t.valorMercado += custoOnibus * R.transporte.valorMercadoSobreCusto;
        t.onibus = frota + 1;
        pagarCaminhao(estado, custoOnibus, 'van');
        // a linha nova já pede motorista (vira fila para contratar)
        t.demandaReprimidaServico = Math.max(t.demandaReprimidaServico ?? 0, 1.2);
        t.ocupacaoServico = Math.max(t.ocupacaoServico ?? 0, 0.85);
        comprou = true;
        adicionarLog(estado, 'empresa', `Dia ${estado.dia}: ${t.nome} pôs mais um ônibus na rua ($${custoOnibus.toFixed(0)}); ${Math.round(semLugarDia)} passageiros por dia ficavam sem lugar.`);
        continue;
      }
    }
    // ônibus rodando quase vazio por 3 meses: vende um
    if (frota > 0) {
      const porDia = (t.passageirosUltimoCiclo ?? 0) / 30;
      if (porDia < frota * R.transporte.onibus.passageirosDia * R.transporte.onibus.usoMinimo) t.mesesOnibusOcioso = (t.mesesOnibusOcioso ?? 0) + 1;
      else t.mesesOnibusOcioso = 0;
      if ((t.mesesOnibusOcioso ?? 0) >= R.transporte.mesesOciosoAteVender) {
        t.onibus = frota - 1;
        t.caixa += custoOnibus * R.transporte.revendaSobreCusto;
        t.mesesOnibusOcioso = 0;
        adicionarLog(estado, 'empresa', `Dia ${estado.dia}: ${t.nome} tirou um ônibus de circulação (poucos passageiros).`);
      }
    }
  }
}


// ---------------------------------------------------------------------------------------------
// Energia (etapa 3): a usina termelétrica queima minério e vende energia. Com luz, as máquinas das
// fábricas rendem mais (padaria, restaurante e serviços um pouco). Energia não se estoca: se a
// demanda passa da capacidade, há racionamento e o ganho cai. Casas ligadas pagam a conta de luz.
// Antes da primeira usina o mundo funciona como sempre (sem rede elétrica).
// ---------------------------------------------------------------------------------------------


export function statsEnergia(estado: EstadoSimulacao): EstatEnergia {
  if (!estado.energia) {
    estado.energia = {
      demandaDia: 0,
      ofertaDia: 0,
      servidoFrac: 0,
      precoUn: 0,
      receitaMes: 0,
      receitaUltimoMes: 0,
      diasRacionamentoMes: 0,
      diasRacionamentoUltimoMes: 0,
      casasLigadas: 0,
      consumoEmpresasDia: 0,
      consumoCasasDia: 0,
      combustivelDia: 0,
    };
  }
  return estado.energia;
}

/** Multiplicador de produtividade da energia para o setor (1 sem usina). */
export function fatorEnergia(estado: EstadoSimulacao, setor: SetorEmpresa): number {
  return 1 + (R.setores.ganhoEnergia[setor] ?? 0) * (estado.energia?.servidoFrac ?? 0);
}

export function precoEnergia(estado: EstadoSimulacao, usina: Empresa, indice: number): number {
  const mercado = R.energia.precoRef * Math.max(R.transporte.pisoIndicePrecos, indice) * usina.precoFator;
  const teto = estado.tetoEnergia ?? 0;
  return teto > 0 ? Math.min(mercado, teto * Math.max(R.transporte.pisoIndicePrecos, indice)) : mercado;
}

function operadoresUsina(u: Empresa, vivosById: Map<number, Cidadao>): number {
  // O dono administra: sem operador contratado, ele toca a usina sozinho e rende pouco
  const operadores = u.funcionariosIds.filter((id) => vivosById.has(id)).length;
  return operadores > 0 ? operadores : vivosById.has(u.donoId) ? R.empresas.dono.produtividadeSozinho : 0;
}

/** Atendentes de uma empresa de agenda (posto, concessionária...): os empregados, ou o dono sozinho rendendo pouco. */
function atendentes(e: Empresa): number {
  return e.funcionariosIds.length > 0 ? e.funcionariosIds.length : R.empresas.dono.produtividadeSozinho;
}

/** Fim do dia: as usinas geram, as empresas e casas consomem e pagam a conta. */
function executarEnergia(estado: EstadoSimulacao, vivosById: Map<number, Cidadao>, indice: number): void {
  const en = statsEnergia(estado);
  const usinas = estado.empresas.filter((e) => e.ativa && e.setor === 'usina' && vivosById.has(e.donoId));
  if (usinas.length === 0) {
    en.servidoFrac = 0;
    en.ofertaDia = 0;
    en.demandaDia = 0;
    en.casasLigadas = 0;
    return;
  }
  // demanda das empresas (por membro) e das casas com gente
  const consumidores: { e: Empresa; q: number }[] = [];
  let demEmp = 0;
  for (const e of estado.empresas) {
    if (!e.ativa || e.setor === 'usina') continue;
    const q = (R.setores.consumoEnergia[e.setor] ?? 0) * (e.funcionariosIds.length + 1);
    if (q <= 0) continue;
    consumidores.push({ e, q });
    demEmp += q;
  }
  const casas = (estado.casas ?? []).filter((h) => !h.publica && h.moradoresIds.some((id) => vivosById.has(id)));
  const demCasas = casas.length * R.energia.consumoCasaDia;
  const demanda = demEmp + demCasas;
  // oferta: geradores com operador e combustível
  let oferta = 0;
  const capU = new Map<number, number>();
  for (const u of usinas) {
    const cap = Math.min((u.geradores ?? 1) * R.energia.porGerador, operadoresUsina(u, vivosById) * R.energia.porOperador, u.estoqueInsumo * R.energia.porMinerio);
    capU.set(u.id, cap);
    oferta += cap;
  }
  const servido = demanda > 0 ? Math.min(1, oferta / demanda) : 1;
  const gerado = Math.min(oferta, demanda);
  en.demandaDia = demanda;
  en.ofertaDia = oferta;
  en.servidoFrac = servido;
  en.consumoEmpresasDia = demEmp;
  en.consumoCasasDia = demCasas;
  en.casasLigadas = casas.length;
  if (servido < 0.98) en.diasRacionamentoMes += 1;
  // quem gerou: cada usina na proporção da capacidade
  const ref = usinas.reduce((a, u) => a + u.precoFator, 0) / usinas.length;
  const preco = precoEnergia(estado, { ...usinas[0], precoFator: ref }, indice);
  en.precoUn = preco;
  let receita = 0;
  for (const { e, q } of consumidores) {
    garantirCaixa(estado, e, q * servido * preco);
    const conta = Math.min(q * servido * preco, Math.max(0, e.caixa));
    e.caixa -= conta;
    e.custoInsumoCiclo = (e.custoInsumoCiclo ?? 0) + conta;
    receita += conta;
  }
  for (const h of casas) {
    const pagador = h.moradoresIds
      .map((id) => vivosById.get(id))
      .filter((c): c is Cidadao => !!c && c.idadeDias >= 16 * 365)
      .sort((a, b) => b.dinheiro - a.dinheiro)[0];
    if (!pagador) continue;
    const conta = Math.min(R.energia.consumoCasaDia * servido * preco, Math.max(0, pagador.dinheiro));
    pagador.dinheiro -= conta;
    pagador.totalGasto += conta;
    registrarGasto(estado, 'moradia', conta);
    receita += conta;
  }
  en.receitaMes += receita;
  en.combustivelDia = gerado / R.energia.porMinerio;
  for (const u of usinas) {
    const parte = oferta > 0 ? (capU.get(u.id) ?? 0) / oferta : 1 / usinas.length;
    u.caixa += receita * parte;
    u.receitaCiclo += receita * parte;
    u.vendasDia += gerado * parte;
    u.estoqueInsumo = Math.max(0, u.estoqueInsumo - (gerado * parte) / R.energia.porMinerio);
    const capMax = (u.geradores ?? 1) * R.energia.porGerador;
    // agenda da usina: ocupação dos geradores e falta de operador viram contratação
    const ocup = capMax > 0 ? Math.min(1, (gerado * parte) / capMax) : 0;
    u.ocupacaoServico = (u.ocupacaoServico ?? ocup) * 0.9 + ocup * 0.1;
    const faltaOperador = Math.max(0, (u.geradores ?? 1) - operadoresUsina(u, vivosById));
    const faltaEnergia = Math.max(0, demanda - oferta) * parte / R.energia.porOperador;
    u.demandaReprimidaServico = (u.demandaReprimidaServico ?? 0) * 0.9 + (faltaOperador + Math.min(faltaEnergia, faltaOperador)) * 0.1;
    if (faltaOperador > 0) u.ocupacaoServico = Math.max(u.ocupacaoServico, 0.85);
    u.diasSobrecarga = demanda > oferta * 1.02 && capMax <= demanda * parte ? (u.diasSobrecarga ?? 0) + 1 : 0;
  }
}

/** Virada do mês: preço pela ocupação, gerador novo se faltou energia, e investimento em usina nova. */
function atualizarEnergiaMensal(estado: EstadoSimulacao, vivos: Cidadao[], indice: number): void {
  const en = statsEnergia(estado);
  en.receitaUltimoMes = en.receitaMes;
  en.diasRacionamentoUltimoMes = en.diasRacionamentoMes;
  en.receitaMes = 0;
  en.diasRacionamentoMes = 0;
  const custoGerador = R.energia.custoGeradorRef * Math.max(R.transporte.pisoIndicePrecos, indice);
  const usinas = estado.empresas.filter((e) => e.ativa && e.setor === 'usina');
  for (const u of usinas) {
    // estatal vende a preço de custo; privada sobe com a usina cheia ou no prejuízo e só baixa com lucro
    if (u.estatal) u.precoFator = R.energia.precoFatorEstatal;
    else if ((u.ocupacaoServico ?? 0) > 0.9 || u.lucroUltimoCiclo < 0) u.precoFator = Math.min(R.energia.precoFatorMax, u.precoFator * R.energia.altaPrecoMes);
    else if ((u.ocupacaoServico ?? 0) < 0.5 && u.lucroUltimoCiclo > u.salarioBase * 0.3) u.precoFator = Math.max(R.energia.precoFatorMin, u.precoFator * R.energia.baixaPrecoMes);
    if ((u.diasSobrecarga ?? 0) >= R.energia.diasSobrecargaNovoGerador) {
      if (!u.estatal) garantirCaixa(estado, u, custoGerador + u.salarioBase);
      if (!u.estatal && u.caixa < custoGerador + u.salarioBase) emprestarParaEmpresa(estado, u, Math.round(custoGerador + u.salarioBase - u.caixa));
      const podePagar = u.estatal ? resgatarTesouro(estado, custoGerador) : u.caixa >= custoGerador;
      if (podePagar) {
        if (u.estatal) estado.caixaGoverno -= custoGerador;
        else u.caixa -= custoGerador;
        u.geradores = (u.geradores ?? 1) + 1;
        u.valorMercado += custoGerador * R.transporte.valorMercadoSobreCusto;
        u.diasSobrecarga = 0;
        pagarCaminhao(estado, custoGerador, 'gerador');
        adicionarLog(estado, 'empresa', `Dia ${estado.dia}: ${u.nome} instalou mais um gerador (agora ${u.geradores}); faltava energia.`);
      }
    }
  }
  if (usinas.length > 0) return;
  // ninguém gera: um investidor rico monta a usina quando há fábrica para comprar energia
  const temFabrica = estado.empresas.some(
    (e) => e.ativa && (e.setor === 'fabrica' || e.setor === 'luxo' || e.setor === 'marcenaria' || e.setor === 'mina' || e.setor === 'madeireira')
  );
  if (!temFabrica || estado.dia < 365) return;
  const custo = R.energia.custoUsinaRef * Math.max(R.transporte.pisoIndicePrecos, indice);
  const investidor = vivos
    .filter((c) => c.idadeDias >= 25 * 365 && c.cargo !== 'Político' && c.cargo !== 'Servidor Público' && c.cargo !== 'Dono / CEO')
    .sort((a, b) => b.dinheiro + (b.poupanca || 0) - (a.dinheiro + (a.poupanca || 0)))[0];
  if (!investidor) return;
  const riqueza = investidor.dinheiro + (investidor.poupanca || 0);
  if (riqueza < custo * R.energia.usinaPrivada.riquezaMinimaSobreCusto || aleatorio() > R.energia.usinaPrivada.chanceMes) return;
  const aporte = Math.min(riqueza * R.energia.usinaPrivada.aporteMaximoRiqueza, custo);
  const credito = Math.max(0, custo - aporte);
  if (credito > capacidadeEmprestimo(estado)) return;
  if (investidor.dinheiro < aporte) sacarPoupanca(estado, investidor, aporte - investidor.dinheiro);
  const aporteReal = Math.min(aporte, investidor.dinheiro);
  investidor.dinheiro -= aporteReal;
  abrirUsina(estado, investidor, aporteReal, credito, false);
}

function abrirUsina(estado: EstadoSimulacao, dono: Cidadao, capital: number, credito: number, estatal: boolean): Empresa {
  if (dono.empresaId !== null) {
    const antiga = estado.empresas.find((e) => e.id === dono.empresaId);
    if (antiga) antiga.funcionariosIds = antiga.funcionariosIds.filter((id) => id !== dono.id);
  }
  const u = criarEmpresaBase(estado.nextEmpresaId++, dono, 'usina', capital, 0, estado, 0, 1.0);
  if (credito > 0) {
    estado.reservaBanco -= credito;
    u.dividaBanco += credito;
    razaoDe(estado).creditoNovo += credito;
  }
  // a obra da usina consome quase todo o capital: o caixa que sobra é o de giro
  const obra = R.energia.custoUsinaRef * R.energia.obraSobreCusto;
  u.caixa = Math.max(u.salarioBase * 2, u.caixa + credito - obra);
  u.valorMercado = Math.max(u.valorMercado, obra);
  u.estoqueInsumo = R.energia.minerioInicial;
  u.custoInsumoMedio = 2.5;
  if (estatal) {
    u.estatal = true;
    u.margemLucro = 0.02;
    u.precoFator = R.energia.precoFatorEstatal;
  }
  // uma usina não fica no meio da vila: vai para a beira, perto do porto se houver
  const porto = estado.empresas.find((e) => e.ativa && e.porto);
  if (porto) {
    u.x = Math.max(0.12, Math.min(0.88, porto.x + (aleatorio() - 0.5) * 0.08));
    u.y = Math.max(0.12, Math.min(0.88, porto.y + (aleatorio() - 0.5) * 0.08));
  }
  estado.empresas.push(u);
  dono.ultimaAcao = estatal ? `Nomeado gestor da usina pública ${u.nome}` : `Montou a usina ${u.nome}: a ilha passa a ter luz`;
  adicionarLog(
    estado,
    'empresa',
    `Dia ${estado.dia}: ${estatal ? 'o Estado inaugurou a usina pública' : `${dono.nome} montou a usina`} ${u.nome}${credito > 0 ? ` (com $${credito.toFixed(0)} do banco)` : ''}. A ilha tem energia elétrica.`
  );
  return u;
}

export function custoUsinaPublica(estado: EstadoSimulacao): number {
  const vivos = estado.cidadaos.filter((c) => c.vivo);
  const pc = vivos.length > 0 ? dinheiroTotalEconomia(estado) / vivos.length : 0;
  const indice = Math.max(R.transporte.pisoIndicePrecos, pc / Math.max(1, estado.dinheiroPerCapitaBase));
  return Math.round(R.energia.custoUsinaRef * indice);
}

/** O Estado constrói uma usina pública, paga pelo caixa do governo. */
export function construirUsinaPublica(estadoAtual: EstadoSimulacao): EstadoSimulacao {
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    logs: [...estadoAtual.logs],
    empresas: estadoAtual.empresas.map((e) => ({ ...e, funcionariosIds: [...e.funcionariosIds] })),
    cidadaos: estadoAtual.cidadaos.map((c) => ({ ...c })),
  };
  const custo = custoUsinaPublica(estado);
  if (recursosGoverno(estado) < custo) return estadoAtual;
  const gestor = estado.cidadaos
    .filter((c) => c.vivo && c.idadeDias >= 25 * 365 && (c.cargo === 'Desempregado' || c.cargo === 'Servidor Público' || c.cargo === 'Autônomo'))
    .sort((a, b) => b.habilidade - a.habilidade)[0];
  if (!gestor) return estadoAtual;
  if (!resgatarTesouro(estado, custo)) return estadoAtual;
  estado.caixaGoverno -= custo;
  if (gestor.cargo === 'Servidor Público') gestor.empresaId = null;
  abrirUsina(estado, gestor, custo, 0, true);
  sincronizarPrediosPublicos(estado);
  return estado;
}

export function custoLinhaOnibusPublica(estado: EstadoSimulacao): number {
  const vivos = estado.cidadaos.filter((c) => c.vivo);
  const pc = vivos.length > 0 ? dinheiroTotalEconomia(estado) / vivos.length : 0;
  const indice = Math.max(R.transporte.pisoIndicePrecos, pc / Math.max(1, estado.dinheiroPerCapitaBase));
  return Math.round(R.transporte.onibus.custoRef * indice);
}

/** O Estado cria uma linha pública de ônibus: compra a van e nomeia um motorista (a folha sai do caixa público). */
export function criarLinhaOnibusPublica(estadoAtual: EstadoSimulacao): EstadoSimulacao {
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    logs: [...estadoAtual.logs],
    empresas: estadoAtual.empresas.map((e) => ({ ...e, funcionariosIds: [...e.funcionariosIds] })),
    cidadaos: estadoAtual.cidadaos.map((c) => ({ ...c })),
  };
  if (estado.empresas.some((e) => e.ativa && e.estatal && e.setor === 'transportadora')) return estadoAtual;
  const custo = custoLinhaOnibusPublica(estado);
  if (recursosGoverno(estado) < custo) return estadoAtual;
  const motorista = estado.cidadaos
    .filter((c) => c.vivo && c.idadeDias >= 20 * 365 && c.idadeDias < 62 * 365 && (c.cargo === 'Desempregado' || c.cargo === 'Autônomo'))
    .sort(
      (a, b) =>
        (a.cargo === 'Desempregado' ? -1 : 0) - (b.cargo === 'Desempregado' ? -1 : 0) ||
        (a.rendaAutonomaUltimoMes ?? 0) - (b.rendaAutonomaUltimoMes ?? 0)
    )[0];
  if (!motorista) return estadoAtual;
  if (!resgatarTesouro(estado, custo)) return estadoAtual;
  estado.caixaGoverno -= custo;
  registrarFiscal(estado, 'aportesEstatais', custo, false);
  const t = criarEmpresaBase(estado.nextEmpresaId++, motorista, 'transportadora', custo, 0, estado, 0, 1.0);
  t.estatal = true;
  t.margemLucro = 0.02;
  t.caminhoes = 0;
  t.onibus = 1;
  t.caixa = t.salarioBase + t.proLabore;
  t.valorMercado = custo * R.transporte.valorMercadoSobreCusto;
  t.nome = 'Linha Pública ' + motorista.nome.split(' ')[0];
  t.precoFator = Math.max(0, (estado.tarifaOnibusPublicoPct ?? 50) / 100);
  pagarCaminhao(estado, custo, 'van');
  // a garagem fica no meio dos bairros
  const moradores = estado.cidadaos.filter((c) => c.vivo);
  if (moradores.length > 0) {
    t.x = Math.max(0.1, Math.min(0.9, moradores.reduce((a, c) => a + c.homeX, 0) / moradores.length));
    t.y = Math.max(0.1, Math.min(0.9, moradores.reduce((a, c) => a + c.homeY, 0) / moradores.length));
  }
  estado.empresas.push(t);
  motorista.ultimaAcao = 'Nomeado motorista da ' + t.nome;
  adicionarLog(estado, 'politica', 'Dia ' + estado.dia + ': o Estado criou a ' + t.nome + ': uma van leva ao trabalho quem mora longe ($' + custo.toFixed(0) + ').');
  sincronizarPrediosPublicos(estado);
  return estado;
}

export function alterarTarifaOnibusPublico(estadoAtual: EstadoSimulacao, pct: number): EstadoSimulacao {
  const estado = { ...estadoAtual, logs: [...estadoAtual.logs], empresas: estadoAtual.empresas.map((e) => ({ ...e })) };
  estado.tarifaOnibusPublicoPct = Math.max(0, Math.min(200, pct));
  for (const e of estado.empresas) if (e.ativa && e.estatal && e.setor === 'transportadora') e.precoFator = estado.tarifaOnibusPublicoPct / 100;
  return estado;
}

export function alterarTetoEnergia(estadoAtual: EstadoSimulacao, teto: number): EstadoSimulacao {
  const estado = { ...estadoAtual, logs: [...estadoAtual.logs] };
  estado.tetoEnergia = Math.max(0, teto);
  adicionarLog(estado, 'politica', `Dia ${estado.dia}: ${teto > 0 ? `teto da energia fixado em $${teto.toFixed(2)}` : 'preço da energia liberado'}.`);
  return estado;
}

// ---------------------------------------------------------------------------------------------
// Carro próprio (etapa 4): quem mora longe e ganha bem compra carro (à vista ou financiado no
// banco). A fábrica da ilha monta o carro com a própria produção; sem fábrica, vem importado.
// O carro anda mais rápido que o ônibus e não espera no ponto, mas gasta combustível, que vem de
// fora pelo porto e é vendido nos postos (que também fazem a manutenção). O Estado cobra imposto
// sobre o combustível.
// ---------------------------------------------------------------------------------------------


export function statsCarros(estado: EstadoSimulacao): EstatCarros {
  if (!estado.carros) {
    estado.carros = {
      frota: 0,
      compradosMes: 0,
      compradosUltimoMes: 0,
      importadosMes: 0,
      importadosUltimoMes: 0,
      financiados: 0,
      saldoFinanciado: 0,
      inadimplentes: 0,
      retomadosMes: 0,
      retomadosUltimoMes: 0,
      viagensMes: 0,
      viagensUltimoMes: 0,
      horasPeMes: 0,
      horasCarroMes: 0,
      horasPeUltimoMes: 0,
      horasCarroUltimoMes: 0,
      combustivelMes: 0,
      combustivelUltimoMes: 0,
      gastoCombustivelMes: 0,
      gastoCombustivelUltimoMes: 0,
      impostoMes: 0,
      impostoUltimoMes: 0,
      semPostoMes: 0,
      semPostoUltimoMes: 0,
      precoCombustivel: 0,
      carrosHoje: 0,
    };
  }
  return estado.carros;
}

/** Saldo devedor dos financiamentos de carro (crédito do banco às famílias). */
export function creditoCarros(estado: EstadoSimulacao): number {
  let t = 0;
  for (const c of estado.cidadaos) if (c.vivo && c.financCarro) t += c.financCarro.saldo;
  return t;
}

export function velocidadeCarro(estado: EstadoSimulacao): number {
  return R.transporte.carro.velTrilha + (R.transporte.carro.velAsfalto - R.transporte.carro.velTrilha) * fracaoAsfalto(estado);
}

/** Ida e volta de carro: fração do expediente aproveitada. */
export function fatorDeslocamentoCarro(estado: EstadoSimulacao, hx: number, hy: number, ex: number, ey: number): { fator: number; horas: number } {
  const g = lerGrade(estado.mapa);
  const horas = horasDeVeiculo(estado, g, hx, hy, ex, ey, velocidadeCarro(estado));
  return { fator: 1 - Math.min(R.transporte.perdaMaximaExpediente, horas / HORAS_EXPEDIENTE), horas };
}

export function precoCarro(indice: number): number {
  return R.transporte.carro.custoRef * Math.max(R.transporte.pisoIndicePrecos, indice);
}

/** Custo de importar um galão, já com o imposto sobre combustível. */
export function custoGalaoImportado(estado: EstadoSimulacao): { custo: number; imposto: number } {
  const c = comercioDe(estado);
  const base = R.comercioExterior.precoMundialCombustivel * c.cambio * (1 + R.comercioExterior.freteExterior);
  const imposto = base * Math.max(0, estado.impostoCombustivelPct ?? R.comercioExterior.impostoCombustivelPadrao) / 100;
  return { custo: base + imposto, imposto };
}

export function precoGalaoPosto(estado: EstadoSimulacao, p: Empresa): number {
  return custoGalaoImportado(estado).custo * (1 + R.transporte.posto.margem) * p.precoFator;
}

function importarCombustivel(estado: EstadoSimulacao, galoes: number): number {
  const { custo, imposto } = custoGalaoImportado(estado);
  const c = comercioDe(estado);
  const impTotal = imposto * galoes;
  estado.caixaGoverno += impTotal;
  estado.arrecadacaoCiclo += impTotal;
  statsCarros(estado).impostoMes += impTotal;
  c.importMes += (custo - imposto) * galoes;
  c.importAcumulado += (custo - imposto) * galoes;
  return custo * galoes;
}

/** Renda mensal de referência de um adulto (salário, pró-labore ou ganho por conta própria). */
function rendaMensalRef(c: Cidadao, emp: Empresa | undefined): number {
  if (emp && emp.donoId === c.id) return Math.max(emp.proLabore, c.salarioMensal);
  if (c.empresaId !== null) return Math.max(c.salarioMensal, emp?.salarioBase ?? 0);
  return Math.max(c.salarioMensal, c.rendaAutonomaUltimoMes ?? 0);
}

/** Onde trabalha quem dirige: só quem tem local de trabalho fixo em uma empresa. */
function trabalhoDe(c: Cidadao, empById: Map<number, Empresa>): Empresa | undefined {
  if (c.empresaId === null) return undefined;
  if (c.cargo === 'Político' || c.cargo === 'Servidor Público' || c.cargo === 'Autônomo' || c.cargo === 'Desempregado') return undefined;
  const emp = empById.get(c.empresaId);
  if (!emp || !emp.ativa) return undefined;
  if (emp.motoristasIds?.includes(c.id) || emp.setor === 'transportadora') return undefined;
  return emp;
}

/**
 * Começo do dia: quem tem carro e trabalha longe vai de carro e abastece no posto mais barato
 * (sem posto, busca no porto, mais caro). Sem dinheiro para o combustível, vai a pé.
 */
function usarCarros(estado: EstadoSimulacao, vivos: Cidadao[], vivosById: Map<number, Cidadao>, infraFator: number, indice: number): void {
  const st = statsCarros(estado);
  st.carrosHoje = 0;
  const postos = estado.empresas
    .filter((e) => e.ativa && e.setor === 'posto' && vivosById.has(e.donoId))
    .sort((a, b) => a.precoFator - b.precoFator);
  for (const p of postos) p.atendimentosHoje = 0;
  const precoRef = postos[0] ? precoGalaoPosto(estado, postos[0]) : custoGalaoImportado(estado).custo * R.transporte.posto.agioSemPosto;
  st.precoCombustivel = precoRef;
  if (estado.custoDeslocamento !== true) return;
  const empById = new Map(estado.empresas.map((e) => [e.id, e] as [number, Empresa]));
  const porto = estado.empresas.find((e) => e.ativa && e.porto);
  for (const c of vivos) {
    if (!c.carro) continue;
    const emp = trabalhoDe(c, empById);
    if (!emp) continue;
    const pe = fatorDeslocamento(estado, c.homeX, c.homeY, emp.x, emp.y, infraFator);
    if (pe.perto || pe.horas < R.transporte.carro.horasAPeMinimas) continue; // perto: vai a pé
    const car = fatorDeslocamentoCarro(estado, c.homeX, c.homeY, emp.x, emp.y);
    const celulas = car.horas * velocidadeCarro(estado);
    const galoes = celulas / R.transporte.carro.celulasPorGalao;
    // posto com fila cheia: tenta o próximo; sem nenhum, compra no porto
    const p = postos.find((pp) => (pp.atendimentosHoje ?? 0) < R.transporte.posto.atendimentosFrentistaDia * atendentes(pp) * 1.5 && pp.estoqueProduto >= galoes);
    const preco = p ? precoGalaoPosto(estado, p) : custoGalaoImportado(estado).custo * R.transporte.posto.agioSemPosto;
    const conta = galoes * preco;
    if (c.dinheiro < conta + 1) continue; // sem dinheiro: vai a pé hoje
    c.dinheiro -= conta;
    c.totalGasto += conta;
    registrarGasto(estado, 'transporte', conta);
    if (p) {
      p.caixa += conta;
      p.receitaCiclo += conta;
      p.estoqueProduto -= galoes;
      p.vendasDia += galoes;
      p.atendimentosHoje = (p.atendimentosHoje ?? 0) + 1;
    } else {
      // sem posto: o porto vende o combustível que chega de fora (fica com a diferença)
      const custoImp = importarCombustivel(estado, galoes);
      if (porto) {
        porto.caixa += conta - custoImp;
        porto.receitaCiclo += conta - custoImp;
      }
      st.semPostoMes += 1;
    }
    c.carroDia = estado.dia;
    st.carrosHoje += 1;
    st.viagensMes += 1;
    st.combustivelMes += galoes;
    st.gastoCombustivelMes += conta;
    st.horasPeMes += pe.horas;
    st.horasCarroMes += car.horas;
  }
  // postos: agenda dos frentistas e reposição do tanque (o combustível vem do porto de caminhão)
  for (const p of postos) {
    const cap = R.transporte.posto.atendimentosFrentistaDia * atendentes(p);
    const at = p.atendimentosHoje ?? 0;
    const ocup = Math.min(1, at / cap);
    p.ocupacaoServico = (p.ocupacaoServico ?? ocup) * 0.9 + ocup * 0.1;
    p.demandaReprimidaServico = (p.demandaReprimidaServico ?? 0) * 0.9 + Math.max(0, at - cap) * 0.1;
    const vendaMedia = Math.max(4, p.receitaUltimoCiclo > 0 ? st.combustivelUltimoMes / 30 / Math.max(1, postos.length) : 4);
    const tanque = Math.round(vendaMedia * 6);
    const emCaminho = emTransitoDe(p, 'estoqueProduto');
    if (p.estoqueProduto + emCaminho < vendaMedia * 3) {
      const qtd = Math.max(1, tanque - Math.floor(p.estoqueProduto + emCaminho));
      const custo = custoGalaoImportado(estado).custo * qtd;
      if (p.caixa < custo) continue;
      p.caixa -= custo;
      p.custoInsumoCiclo = (p.custoInsumoCiclo ?? 0) + custo;
      importarCombustivel(estado, qtd);
      p.custoUnitario = custoGalaoImportado(estado).custo;
      enviarCarga(estado, 'combustivel', qtd, porto?.x ?? p.x, porto?.y ?? p.y, p, 'estoqueProduto', porto?.id);
    }
  }
  void indice;
}

/** Paga o carro: vendido pela concessionária (se houver); a fábrica da ilha monta, sem fábrica vem de fora. */
function pagarCarro(estado: EstadoSimulacao, valor: number): boolean {
  return venderVeiculo(estado, valor, 'carro');
}

/** Virada do mês dos carros: parcelas, manutenção, carros velhos, compras novas e preço dos postos. */
function atualizarCarrosMensal(estado: EstadoSimulacao, vivos: Cidadao[], indice: number): void {
  const st = statsCarros(estado);
  st.compradosUltimoMes = st.compradosMes;
  st.importadosUltimoMes = st.importadosMes;
  st.retomadosUltimoMes = st.retomadosMes;
  st.viagensUltimoMes = st.viagensMes;
  st.horasPeUltimoMes = st.horasPeMes;
  st.horasCarroUltimoMes = st.horasCarroMes;
  st.combustivelUltimoMes = st.combustivelMes;
  st.gastoCombustivelUltimoMes = st.gastoCombustivelMes;
  st.impostoUltimoMes = st.impostoMes;
  st.semPostoUltimoMes = st.semPostoMes;
  st.compradosMes = 0;
  st.importadosMes = 0;
  st.retomadosMes = 0;
  st.viagensMes = 0;
  st.horasPeMes = 0;
  st.horasCarroMes = 0;
  st.combustivelMes = 0;
  st.gastoCombustivelMes = 0;
  st.impostoMes = 0;
  st.semPostoMes = 0;

  const postos = estado.empresas.filter((e) => e.ativa && e.setor === 'posto').sort((a, b) => a.precoFator - b.precoFator);
  // preço do posto: fila cheia ou prejuízo sobe, ocioso e com lucro baixa
  for (const p of postos) {
    const ocup = p.ocupacaoServico ?? 0;
    if (ocup > 0.85 || p.lucroUltimoCiclo < 0) p.precoFator = Math.min(2, p.precoFator * 1.04);
    else if (ocup < 0.4 && p.lucroUltimoCiclo > p.salarioBase * 0.3) p.precoFator = Math.max(0.8, p.precoFator * 0.97);
  }

  const juros = estado.jurosEmprestimoMes;
  let frota = 0;
  let financiados = 0;
  let saldo = 0;
  let inad = 0;
  for (const c of vivos) {
    if (!c.carro) continue;
    // parcela do financiamento (cópia: o estado anterior pode estar guardado no histórico)
    const f = c.financCarro ? { ...c.financCarro } : null;
    c.financCarro = f;
    if (f) {
      const jurosMes = f.saldo * juros;
      const parcela = Math.min(f.parcela, f.saldo + jurosMes);
      if (c.dinheiro < parcela && (c.poupanca || 0) > 0) sacarPoupanca(estado, c, parcela - c.dinheiro);
      if (c.dinheiro >= parcela) {
        c.dinheiro -= parcela;
        c.totalGasto += parcela;
        registrarGasto(estado, 'transporte', parcela);
        receberPagamentoEmprestimo(estado, parcela, jurosMes);
        f.saldo = Math.max(0, f.saldo + jurosMes - parcela);
        f.atraso = 0;
      } else {
        f.saldo += jurosMes;
        f.atraso += 1;
      }
      if (f.saldo < 0.5) c.financCarro = null;
      else if (f.atraso >= R.transporte.carro.parcelasAtrasoRetomada) {
        // o banco retoma o carro e vende para fora por metade do valor; o resto é perda do banco
        const recuperado = Math.min(f.saldo, c.carro.valor * 0.5 * Math.max(0, 1 - (estado.dia - c.carro.dia) / (R.transporte.carro.vidaAnos * 365)));
        estado.reservaBanco += recuperado;
        if (recuperado > 0) razaoDe(estado).amortizado += recuperado;
        if (f.saldo > recuperado) registrarCaloteBanco(estado, f.saldo - recuperado);
        c.financCarro = null;
        c.carro = null;
        st.retomadosMes += 1;
        c.ultimaAcao = 'O banco tomou o carro: atrasou 3 parcelas';
        continue;
      }
    }
    // manutenção: vai para o posto/oficina (sem posto, um artesão conserta)
    const manut = c.carro.valor * R.transporte.carro.manutencaoMes;
    if (c.dinheiro >= manut) {
      c.dinheiro -= manut;
      c.totalGasto += manut;
      registrarGasto(estado, 'transporte', manut);
      const oficina = postos[0];
      if (oficina) {
        oficina.caixa += manut;
        oficina.receitaCiclo += manut;
      } else {
        const art = vivos.find((a) => a.profissao === 'artesao' && a.cargo === 'Autônomo' && a.id !== c.id);
        if (art) {
          art.dinheiro += manut;
          art.totalGanho += manut;
          art.rendaAutonomaCiclo += manut;
        }
      }
    }
    // carro velho vai para o ferro-velho
    if (estado.dia - c.carro.dia > (R.transporte.carro.vidaAnos * 365) && !c.financCarro) {
      c.carro = null;
      continue;
    }
    frota++;
    if (c.financCarro) {
      financiados++;
      saldo += c.financCarro.saldo;
      if (c.financCarro.atraso > 0) inad++;
    }
  }

  // compras novas
  const preco = precoCarro(indice);
  const empById = new Map(estado.empresas.map((e) => [e.id, e] as [number, Empresa]));
  const infraFator = 1 + R.transporte.ganhoVelocidadeInfra * (estado.investimentoInfraPct / 100);
  const precoGalao = st.precoCombustivel > 0 ? st.precoCombustivel : custoGalaoImportado(estado).custo * R.transporte.posto.agioSemPosto;
  const deslocLigado = estado.custoDeslocamento === true;
  for (const c of vivos) {
    if (c.carro || c.idadeDias < 18 * 365 || c.idadeDias > 75 * 365) continue;
    if ((c.presoAteDia ?? -1) > estado.dia) continue;
    const emp = trabalhoDe(c, empById);
    const renda = rendaMensalRef(c, emp);
    if (renda <= 0) continue;
    const riqueza = c.dinheiro + (c.poupanca || 0);
    // quanto o carro custa por mês: depreciação + manutenção + combustível do trajeto
    let ganhoMes = 0;
    let combMes = 0;
    if (emp && deslocLigado) {
      const pe = fatorDeslocamento(estado, c.homeX, c.homeY, emp.x, emp.y, infraFator);
      if (!pe.perto && pe.horas >= R.transporte.carro.horasAPeMinimas) {
        const car = fatorDeslocamentoCarro(estado, c.homeX, c.homeY, emp.x, emp.y);
        const bus = c.onibusDia !== undefined && estado.dia - c.onibusDia < 30 ? fatorDeslocamentoOnibus(estado, c.homeX, c.homeY, emp.x, emp.y).horas : pe.horas;
        const horasGanhas = Math.max(0, Math.min(pe.horas, bus) - car.horas);
        // a hora vale o que a pessoa ganha por hora de trabalho
        ganhoMes = horasGanhas * (renda / (22 * HORAS_EXPEDIENTE)) * 22;
        combMes = ((car.horas * velocidadeCarro(estado)) / R.transporte.carro.celulasPorGalao) * precoGalao * 22;
      }
    }
    const custoMes = preco / R.transporte.carro.mesesDepreciacao + preco * R.transporte.carro.manutencaoMes + combMes;
    // quem ganha tempo que vale mais que o custo compra; quem é muito rico compra pelo conforto
    const compensa = ganhoMes > 0 && ganhoMes >= custoMes * R.transporte.carro.compraSeGanhoCobre;
    const luxo = riqueza >= preco * R.transporte.carro.luxoRiquezaSobrePreco && renda >= preco * R.transporte.carro.luxoRendaSobrePreco;
    if (!compensa && !luxo) continue;
    if (aleatorio() > (compensa ? R.transporte.carro.chanceCompraMesCompensa : R.transporte.carro.chanceCompraMesLuxo)) continue;
    if (riqueza >= preco * R.transporte.carro.aVistaSeRiquezaSobrePreco) {
      // à vista
      if (c.dinheiro < preco) sacarPoupanca(estado, c, preco - c.dinheiro);
      if (c.dinheiro < preco) continue;
      c.dinheiro -= preco;
    } else {
      // financiado: 20% de entrada, parcela até 25% da renda
      const entrada = preco * R.transporte.carro.entrada;
      const credito = preco - entrada;
      const j = Math.max(0.001, juros);
      const parcela = (credito * j) / (1 - Math.pow(1 + j, -R.transporte.carro.mesesFinanciamento));
      if (riqueza < entrada + 20 || parcela > renda * R.transporte.carro.parcelaMaximaRenda) continue;
      if (credito > capacidadeEmprestimo(estado)) continue;
      if (c.dinheiro < entrada) sacarPoupanca(estado, c, entrada - c.dinheiro);
      if (c.dinheiro < entrada) continue;
      c.dinheiro -= entrada;
      estado.reservaBanco -= credito;
      if (credito > 0) razaoDe(estado).creditoNovo += credito;
      c.financCarro = { saldo: credito, parcela, atraso: 0 };
      financiados++;
      saldo += credito;
    }
    c.totalGasto += preco;
    registrarGasto(estado, 'transporte', preco);
    pagarCarro(estado, preco);
    c.carro = { valor: preco, dia: estado.dia };
    c.ultimaAcao = c.financCarro ? `Comprou um carro financiado ($${preco.toFixed(0)}, parcela $${c.financCarro.parcela.toFixed(0)}/mês)` : `Comprou um carro à vista ($${preco.toFixed(0)})`;
    st.compradosMes += 1;
    frota++;
    if (st.compradosMes <= 2) adicionarLog(estado, 'mercado', `Dia ${estado.dia}: ${c.nome} comprou um carro${c.financCarro ? ' financiado' : ''}.`);
  }
  st.frota = frota;
  st.financiados = financiados;
  st.saldoFinanciado = saldo;
  st.inadimplentes = inad;
}

export function alterarImpostoCombustivel(estadoAtual: EstadoSimulacao, pct: number): EstadoSimulacao {
  const estado = { ...estadoAtual, logs: [...estadoAtual.logs] };
  estado.impostoCombustivelPct = Math.max(0, Math.min(200, pct));
  adicionarLog(estado, 'politica', `Dia ${estado.dia}: imposto sobre combustível fixado em ${estado.impostoCombustivelPct.toFixed(0)}%.`);
  return estado;
}

/** Virada do mês do frete: estatísticas, preço da transportadora pela fila e compra de caminhão. */
function atualizarFreteMensal(estado: EstadoSimulacao, indice: number): void {
  const fr = statsFrete(estado);
  fr.unCaminhaoUltimoMes = fr.unCaminhaoMes;
  fr.unPeUltimoMes = fr.unPeMes;
  fr.receitaUltimoMes = fr.receitaMes;
  fr.ocupacaoUltimoMes = fr.horasDisponiveisMes > 0 ? fr.horasUsadasMes / fr.horasDisponiveisMes : 0;
  fr.tarifaMediaUltimoMes = fr.unCaminhaoMes > 0 ? fr.receitaMes / fr.unCaminhaoMes : 0;
  fr.unProprioUltimoMes = fr.unProprioMes ?? 0;
  fr.unProprioMes = 0;
  const tarifaRef = fr.tarifaMediaUltimoMes > 0 ? fr.tarifaMediaUltimoMes : (R.transporte.freteBaseUn + R.transporte.fretePorCelulaUn * 50) * Math.max(R.transporte.pisoIndicePrecos, indice);
  atualizarFrotasProprias(estado, indice, tarifaRef);
  fr.unCaminhaoMes = 0;
  fr.unPeMes = 0;
  fr.receitaMes = 0;
  fr.horasUsadasMes = 0;
  fr.horasDisponiveisMes = 0;
  const custoCaminhao = R.transporte.caminhao.custoRef * Math.max(R.transporte.pisoIndicePrecos, indice);
  for (const t of estado.empresas) {
    if (!t.ativa || t.setor !== 'transportadora' || t.estatal) continue;
    const ocup = t.ocupacaoServico ?? 0;
    // agenda cheia: frete sobe; caminhão parado: frete cai
    if (ocup > 0.85 || (t.demandaReprimidaServico ?? 0) > 0.3) t.precoFator = Math.min(2.5, t.precoFator * 1.05);
    else if (ocup < 0.4) t.precoFator = Math.max(0.6, t.precoFator * 0.95);
    // motorista sem caminhão: compra outro (da fábrica local, ou importado)
    const equipe = Math.max(1, t.funcionariosIds.length);
    const frota = t.caminhoes ?? 1;
    if (equipe > frota && garantirCaixa(estado, t, custoCaminhao + t.salarioBase)) {
      t.caixa -= custoCaminhao;
      t.custoInsumoCiclo = (t.custoInsumoCiclo ?? 0) + custoCaminhao;
      t.caminhoes = frota + 1;
      t.valorMercado += custoCaminhao * R.transporte.valorMercadoSobreCusto;
      pagarCaminhao(estado, custoCaminhao);
      adicionarLog(estado, 'empresa', `Dia ${estado.dia}: ${t.nome} comprou mais um caminhão ($${custoCaminhao.toFixed(0)}); frota de ${t.caminhoes}.`);
    }
  }
}

function atualizarComercioMensal(estado: EstadoSimulacao): void {
  const c = comercioDe(estado);
  const inflMundialMes = R.comercioExterior.inflacaoMundialMes;
  c.indiceMundial *= 1 + inflMundialMes;
  // Âncora de longo prazo (paridade do poder de compra): nível de preços da ilha / nível de preços do mundo.
  // Imprimir dinheiro sobe os preços da ilha e, com eles, o câmbio (a moeda perde valor lá fora).
  const nivelIlha =
    (Math.max(0.01, estado.precoMedioGraos || R.comercioExterior.precoGraoIlhaRef) / R.comercioExterior.precoGraoIlhaRef + Math.max(0.01, estado.precoMedioComida || precoComidaRef()) / precoComidaRef()) / 2;
  const ppp = nivelIlha / c.indiceMundial;
  // Pressão da balança: superávit seguido valoriza a moeda (câmbio cai), déficit desvaloriza
  const giro = c.exportMes + c.importMes + R.comercioExterior.cambio.giroMinimo * escalaMundo(estado);
  const saldoRel = (c.importMes - c.exportMes) / giro;
  c.pressaoBalanca = limitar((c.pressaoBalanca ?? 0) * R.comercioExterior.cambio.memoriaBalanca + saldoRel * R.comercioExterior.cambio.pesoBalancaDoMes, -R.comercioExterior.cambio.pressaoMaxima, R.comercioExterior.cambio.pressaoMaxima);
  const alvo = ppp * (1 + R.comercioExterior.cambio.efeitoBalanca * c.pressaoBalanca);
  // o câmbio anda 15% do caminho até o alvo por mês, no máximo 8%
  const fator = limitar(1 + ((alvo - c.cambio) / c.cambio) * R.comercioExterior.cambio.velocidade, R.comercioExterior.cambio.fatorMinimoMes, R.comercioExterior.cambio.fatorMaximoMes);
  c.cambio = Number(Math.max(R.comercioExterior.cambio.minimo, c.cambio * fator).toFixed(4));
  for (const b of ['graos', 'minerio', 'madeira', 'bens'] as BemComerciavel[]) {
    const ref = R.comercioExterior.precoMundialInicial[b] * c.indiceMundial;
    c.precoMundial[b] = Number(limitar(c.precoMundial[b] * (1 + inflMundialMes + (aleatorio() - 0.5) * R.comercioExterior.variacaoPrecoMundialMes), ref * R.comercioExterior.precoMundialMinSobreRef, ref * R.comercioExterior.precoMundialMaxSobreRef).toFixed(3));
  }
  // Captura exportações e importações do mês antes de zerar os acumuladores
  const rmComercio = razaoDe(estado);
  rmComercio.exportacoes += c.exportMes;
  rmComercio.importacoes += c.importMes;
  c.exportUltimoMes = c.exportMes;
  c.importUltimoMes = c.importMes;
  c.tarifaUltimoMes = c.tarifaMes;
  c.exportUnUltimoMes = c.exportUnMes;
  c.importUnUltimoMes = c.importUnMes;
  c.exportMes = 0;
  c.importMes = 0;
  c.tarifaMes = 0;
  c.exportUnMes = zeroBens();
  c.importUnMes = zeroBens();
}

/** Oferta que sobrou no mercado local (Elo 1 ou Elo 2) que o mundo pode comprar. */
interface OfertaExportavel {
  empresa: Empresa | null;
  agente?: Cidadao;
  tipo?: 'graos' | 'minerio' | 'peixe' | 'madeira' | 'bens';
  estoqueInicial: number;
  estoqueRestante: number;
  baseSemImposto: number;
}

/** Unidades por dia que as exportadoras ainda conseguem embarcar hoje (e quem embarca). */
export function capacidadeExportadora(emp: Empresa): number {
  const equipe = emp.funcionariosIds.length;
  return R.empresas.exportadora.unidadesPorFuncionarioDia * (equipe > 0 ? equipe : R.empresas.dono.produtividadeSozinho);
}

function exportadoraLivre(estado: EstadoSimulacao): Empresa | undefined {
  let melhor: Empresa | undefined;
  for (const e of estado.empresas) {
    if (!e.ativa || e.setor !== 'exportadora') continue;
    if ((e.embarquesHoje ?? 0) + 1 > capacidadeExportadora(e)) continue;
    if (!melhor || e.precoFator < melhor.precoFator) melhor = e;
  }
  return melhor;
}

/**
 * Uma exportadora (trading) só se paga quando a comissão sobre o que entra e sai da ilha
 * cobre o salário de mercado algumas vezes. Ilha pequena embarca pelo próprio cais.
 */
function exportadoraViavel(estado: EstadoSimulacao, ativas: Empresa[]): boolean {
  const c = estado.comercio;
  if (!c) return false;
  const volume = (c.exportUltimoMes ?? 0) + (c.importUltimoMes ?? 0);
  const comSalario = ativas.filter((e) => e.salarioBase > 0);
  const salarioMedio = comSalario.length > 0 ? comSalario.reduce((s, e) => s + e.salarioBase, 0) / comSalario.length : 150;
  return volume * R.empresas.exportadora.comissao >= salarioMedio * R.empresas.exportadora.salariosParaAbrir;
}

/** Fechamento do mês das exportadoras: agenda dos estivadores e comissão. */
function atualizarExportadorasMensal(estado: EstadoSimulacao): void {
  for (const e of estado.empresas) {
    if (!e.ativa || e.setor !== 'exportadora') continue;
    e.embarquesUltimoMes = e.embarquesMes ?? 0;
    e.comissaoUltimoMes = e.comissaoMes ?? 0;
    e.embarquesMes = 0;
    e.comissaoMes = 0;
  }
}

/** Começo do dia nas exportadoras: zera o embarque e mede a agenda (vira vaga quando o cais fica cheio). */
function abrirDiaExportadoras(estado: EstadoSimulacao): void {
  for (const e of estado.empresas) {
    if (!e.ativa || e.setor !== 'exportadora') continue;
    const cap = Math.max(1, capacidadeExportadora(e));
    const ocup = Math.min(1, (e.embarquesHoje ?? 0) / cap);
    e.ocupacaoServico = (e.ocupacaoServico ?? ocup) * 0.9 + ocup * 0.1;
    e.demandaReprimidaServico = (e.demandaReprimidaServico ?? 0) * 0.9 + (e.filaEmbarqueHoje ?? 0) * 0.1;
    e.embarquesHoje = 0;
    e.filaEmbarqueHoje = 0;
  }
}

/**
 * O mundo compra o que sobrou, de quem vende mais barato, enquanto o preço de fora compensar.
 * Quem embarca é a exportadora (fica com a comissão e precisa de gente no cais). Ilha sem exportadora
 * embarca pelo próprio cais; havendo exportadora, por fora dela só passa uma parte pequena do cais.
 */
function exportarSobras(
  estado: EstadoSimulacao,
  ofertas: OfertaExportavel[],
  bloquearComida: boolean,
  semConsumidor?: { minerio?: boolean; madeira?: boolean }
): void {
  const c = comercioDe(estado);
  const ordenadas = [...ofertas].sort((a, b) => a.baseSemImposto - b.baseSemImposto);
  const temExportadora = estado.empresas.some((e) => e.ativa && e.setor === 'exportadora');
  for (const of of ordenadas) {
    const bem: BemComerciavel =
      of.tipo === 'peixe' || of.tipo === 'graos'
        ? 'graos'
        : of.tipo === 'minerio'
          ? 'minerio'
          : of.tipo === 'madeira'
            ? 'madeira'
            : 'bens';
    // Com fome na ilha, comida não sai (proibição de exportar em crise)
    if (bem === 'graos' && bloquearComida) continue;
    const preco = precoExportacao(estado, bem);
    if (of.baseSemImposto > preco) continue;
    // Quem planta guarda para comer; empresa guarda um pouco para o mercado local (exceto quando não há comprador local desse insumo)
    const semCompradorLocal =
      (bem === 'minerio' && semConsumidor?.minerio) || (bem === 'madeira' && semConsumidor?.madeira);
    const reserva = semCompradorLocal
      ? 0
      : of.empresa
        ? Math.ceil(of.estoqueInicial * R.comercioExterior.reservaExportacao.empresa)
        : bem === 'graos'
          ? R.comercioExterior.reservaExportacao.graosProdutor
          : R.comercioExterior.reservaExportacao.outrosProdutor;
    const capCais = capacidadePortoDia(estado, bem);
    // ilha sem exportadora embarca pelo próprio cais; com exportadora, quem não passa por ela só usa uma parte do cais
    const capSozinho = temExportadora ? Math.floor(capCais * R.empresas.exportadora.fracaoCaisSemExportadora) : capCais;
    while (of.estoqueRestante > reserva && c.usadoHoje[bem] < capCais) {
      const exp = temExportadora ? exportadoraLivre(estado) : undefined;
      if (!exp) {
        // sem exportadora livre: embarca por conta própria só até a parte pequena do cais
        if (c.usadoHoje[bem] >= capSozinho) {
          if (temExportadora) {
            for (const e of estado.empresas) if (e.ativa && e.setor === 'exportadora') e.filaEmbarqueHoje = (e.filaEmbarqueHoje ?? 0) + Math.min(5, Math.max(1, of.estoqueRestante - reserva));
          }
          break;
        }
      }
      const comissao = exp ? preco * R.empresas.exportadora.comissao * exp.precoFator : 0;
      const recebe = preco - comissao;
      of.estoqueRestante -= 1;
      c.usadoHoje[bem] += 1;
      c.exportMes += preco;
      c.exportAcumulado += preco;
      c.exportUnMes[bem] += 1;
      if (exp) {
        exp.caixa += comissao;
        exp.receitaCiclo += comissao;
        exp.embarquesHoje = (exp.embarquesHoje ?? 0) + 1;
        exp.embarquesMes = (exp.embarquesMes ?? 0) + 1;
        exp.comissaoMes = (exp.comissaoMes ?? 0) + comissao;
        exp.vendasDia += 1;
      }
      if (of.empresa) {
        of.empresa.caixa += recebe;
        of.empresa.receitaCiclo += recebe;
        of.empresa.estoqueProduto = Math.max(0, of.empresa.estoqueProduto - 1);
        of.empresa.vendasDia += 1;
      } else if (of.agente) {
        const a = of.agente;
        a.dinheiro += recebe;
        a.totalGanho += recebe;
        a.rendaAutonomaCiclo += recebe;
        if (of.tipo === 'graos') a.graos = Math.max(0, a.graos - 1);
        else if (of.tipo === 'peixe') a.peixe = Math.max(0, (a.peixe ?? 0) - 1);
        else if (of.tipo === 'minerio') a.minerio = Math.max(0, a.minerio - 1);
        a.vendeuHoje += 1;
      }
    }
  }
}

export function alterarFreteFisico(estadoAtual: EstadoSimulacao, ligado: boolean): EstadoSimulacao {
  const estado = { ...estadoAtual, logs: [...estadoAtual.logs] };
  estado.freteFisico = ligado;
  if (!ligado && estado.cargas && estado.cargas.length > 0) {
    // desligou: tudo que estava na estrada chega na hora
    estado.empresas = estado.empresas.map((e) => ({ ...e, emTransito: undefined }));
    const porId = new Map(estado.empresas.map((e) => [e.id, e] as [number, Empresa]));
    estado.cidadaos = estado.cidadaos.map((c) => (c.emTransito ? { ...c, emTransito: undefined } : c));
    const cidPorId = new Map(estado.cidadaos.map((c) => [c.id, c] as [number, Cidadao]));
    for (const c of estado.cargas) {
      const d = c.destCidadaoId !== undefined ? cidPorId.get(c.destCidadaoId) : porId.get(c.destEmpresaId);
      if (d && destAtivo(d)) somarCampo(d, c.campo, c.qtd);
    }
    estado.cargas = [];
  }
  adicionarLog(estado, 'politica', `Dia ${estado.dia}: frete físico ${ligado ? 'ligado' : 'desligado'}.`);
  return estado;
}

export function alterarTarifaImportacao(estadoAtual: EstadoSimulacao, pct: number): EstadoSimulacao {
  const estado = { ...estadoAtual, logs: [...estadoAtual.logs] };
  const novo = limitar(Math.round(pct), 0, 200);
  if (novo !== (estado.tarifaImportacaoPct ?? R.comercioExterior.tarifaImportacaoPadrao)) {
    estado.tarifaImportacaoPct = novo;
    adicionarLog(estado, 'politica', `Dia ${estado.dia}: tarifa de importação fixada em ${novo}%.`);
  }
  return estado;
}

function executarUmDiaMutavel(
  estado: EstadoSimulacao,
  registrarPontoHistorico: boolean,
  nomesUsados: Set<string>
): void {
  // Garante snapshots iniciais do livro-razão antes das mutações do dia (inclusive para saves antigos)
  if (!estado.razaoMonetario) estado.razaoMonetario = criarRazaoMonetario(estado);
  estado.dia += 1;
  virarAnoImpostometro(estado);
  estado.rotasComerciais = [];
  {
    const ce = comercioDe(estado);
    ce.usadoHoje = zeroBens();
    if (estado.dia % 30 === 0) atualizarComercioMensal(estado);
  }
  const vivos = estado.cidadaos.filter((c) => c.vivo);
  if (vivos.length === 0) return;

  const vivosById = new Map<number, Cidadao>();
  for (const c of vivos) vivosById.set(c.id, c);

  aplicarEstatais(estado);
  const empresasAtivas = estado.empresas.filter((e) => e.ativa);
  const empresasById = new Map<number, Empresa>();
  for (const e of empresasAtivas) {
    e.vendasDia = 0;
    empresasById.set(e.id, e);
  }

  // Banco: quem está sem dinheiro para comer saca da poupança (limitado ao dinheiro vivo do cofre)
  estado.depositosBanco = somarDepositos(estado, vivos);
  for (const c of vivos) {
    if (c.poupanca > 0 && c.dinheiro < Math.max(4, estado.precoMedioComida * 2)) {
      sacarPoupanca(estado, c, Math.max(10, estado.precoMedioComida * 7));
    }
  }

  // Dinheiro impresso entrando pelo gasto do governo (efeito Cantillon)
  gastarDinheiroImpresso(estado, vivos, empresasAtivas);

  // Índice monetário: o dinheiro que está circulando (em mãos) mais uma parte pequena da poupança.
  // Dinheiro parado no banco não disputa comida na prateleira: é assim que a Selic alta segura os preços
  // (as pessoas guardam em vez de gastar). Imprimir dinheiro faz o contrário.
  const dinheiroTotalInicioPre = vivos.reduce((acc, x) => acc + x.dinheiro + (x.poupanca || 0) * 0.25, 0);
  const dinheiroPerCapitaPre = dinheiroTotalInicioPre / Math.max(1, vivos.length);
  const indiceMonetario = Math.max(
    0.85,
    dinheiroPerCapitaPre / Math.max(1, estado.dinheiroPerCapitaBase)
  );
  const pressaoMonetaria = indiceMonetario;
  const salPrivRefDia = calcularSalarioReferenciaPrivado(estado, vivos, indiceMonetario);
  estado.salarioMedioPrivado = salPrivRefDia;
  if (estado.dia % 30 === 0) {
    atualizarConcessionariasMensal(estado);
    atualizarExportadorasMensal(estado);
    atualizarFreteMensal(estado, indiceMonetario);
    atualizarOnibusMensal(estado, indiceMonetario, vivosById);
    atualizarEnergiaMensal(estado, vivos, indiceMonetario);
    atualizarCarrosMensal(estado, vivos, indiceMonetario);
  }
  chegarCargasAPe(estado, new Map(estado.empresas.map((e) => [e.id, e] as [number, Empresa])));

  const fatorCascataAtual = fiscalAvancado(estado) ? 1 + Math.max(0, estado.aliquotaImposto) / 100 : Math.pow(1 + Math.max(0, estado.aliquotaImposto) / 100, 3);
  const precoEquilibrioComida = precoComidaRef() * indiceMonetario * fatorCascataAtual;
  const sinalAltaPreco = estado.precoMedioComida > precoEquilibrioComida * 1.20;
  // Custo REAL de repor comida na prateleira: preço de atacado (já com imposto do Elo 2)
  // + manuseio do comerciante + margem mínima + imposto do varejo
  const aliquotaVarejo = Math.max(0, estado.aliquotaImposto) / 100;
  estado.custoReposicaoVarejo = Number(
    ((estado.precoMedioAtacado + (0.36 / R.economia.fatorProdutividadeComida) * indiceMonetario) * 1.02 * (1 + aliquotaVarejo)).toFixed(2)
  );
  const viabilidadeAlvo = calcularViabilidadeCongelamento(estado, estado.custoReposicaoVarejo);
  const viabilidadeAnterior = estado.viabilidadeProducao ?? 1;
  // ~10% ao dia em direção ao alvo: o comércio queima a reserva e desiste aos poucos (e volta aos poucos)
  estado.viabilidadeProducao = Number(
    (viabilidadeAnterior + (viabilidadeAlvo - viabilidadeAnterior) * 0.1).toFixed(4)
  );
  const viabilidadeCongelamento = estado.viabilidadeProducao;

  // Infrastructure productivity multiplier for all private firms (0% = 1.0x, 100% = 1.45x)
  const infraFator = 1 + R.transporte.ganhoVelocidadeInfra * (estado.investimentoInfraPct / 100);

  // Custo de deslocamento: acumula o que cada trabalhador perde (só com a opção ligada)
  const custoDesloc = estado.custoDeslocamento === true;
  const deslocAcc = { horas: 0, perda: 0, n: 0 };
  const fDesloc = (m: Cidadao, emp: Empresa): number => {
    const social = fatorTrabalhoSocial(estado, m) * fatorTrabalhoCrime(estado, m) * fatorTrabalhoSaude(estado, m); // greve (0) ou protesto (0,7); 1 com a dinâmica social desligada
    if (!custoDesloc) return social;
    const r =
      m.carroDia === estado.dia
        ? fatorDeslocamentoCarro(estado, m.homeX, m.homeY, emp.x, emp.y)
        : m.onibusDia === estado.dia
          ? fatorDeslocamentoOnibus(estado, m.homeX, m.homeY, emp.x, emp.y)
          : fatorDeslocamento(estado, m.homeX, m.homeY, emp.x, emp.y, infraFator);
    deslocAcc.horas += r.horas;
    deslocAcc.perda += 1 - r.fator;
    deslocAcc.n++;
    return r.fator * social;
  };
  abrirDiaExportadoras(estado);
  usarCarros(estado, vivos, vivosById, infraFator, indiceMonetario);
  planejarOnibus(estado, vivos, vivosById, infraFator, indiceMonetario);

  // 0. State Institutions: Classe Política & Concurso Público
  const salPoliticoAtual = Math.max(
    30,
    Math.round(salPrivRefDia * (1 + estado.salarioPoliticoRelativoPct / 100))
  );
  const salServidorAtual = Math.max(
    40,
    Math.round(salPrivRefDia * (1 + estado.premioSalarialPublicoPct / 100))
  );

  // 0a. Classe Política (Representação)
  const politicosAtuais = vivos.filter((c) => c.cargo === 'Político');
  const alvoPoliticos =
    estado.tamanhoClassePoliticaPct <= 0
      ? 0
      : Math.max(1, Math.round(vivos.length * (estado.tamanhoClassePoliticaPct / 100)));

  for (const pol of politicosAtuais) {
    pol.salarioMensal = salPoliticoAtual;
  }

  const precisaEleicaoGeral =
    alvoPoliticos > 0 && estado.dia - estado.ultimoDiaEleicao >= 365;
  if (precisaEleicaoGeral && politicosAtuais.length > 0) {
    // Periodic democratic turnover: up to half of seats can be challenged by ambitious citizens
    const renovaveis = [...politicosAtuais]
      .sort((a, b) => a.ambicao + a.sorte - (b.ambicao + b.sorte))
      .slice(0, Math.max(1, Math.floor(politicosAtuais.length / 2)));
    for (const r of renovaveis) {
      if (aleatorio() < 0.55) {
        r.cargo = 'Autônomo';
        r.salarioMensal = 0;
        r.ultimaAcao = 'Deixou mandato político após eleição';
      }
    }
    estado.ultimoDiaEleicao = estado.dia;
  }

  const politicosPosRenov = vivos.filter((c) => c.cargo === 'Político');
  if (politicosPosRenov.length > alvoPoliticos) {
    const excesso = politicosPosRenov.length - alvoPoliticos;
    const sair = [...politicosPosRenov]
      .sort((a, b) => a.ambicao - b.ambicao)
      .slice(0, excesso);
    for (const s of sair) {
      s.cargo = 'Autônomo';
      s.salarioMensal = 0;
      s.ultimaAcao = 'Mandato encerrado por redução da Classe Política';
    }
  } else if (
    politicosPosRenov.length < alvoPoliticos &&
    (estado.dia % 30 === 0 || politicosPosRenov.length === 0 || precisaEleicaoGeral)
  ) {
    const vagasPol = alvoPoliticos - politicosPosRenov.length;
    const salarioAtrativo = estado.salarioPoliticoRelativoPct >= 80;
    const candidatosPol = vivos
      .filter(
        (c) =>
          c.idadeDias >= 18 * 365 &&
          c.cargo !== 'Político' &&
          c.cargo !== 'Servidor Público' &&
          (salarioAtrativo || c.cargo !== 'Dono / CEO')
      )
      .sort(
        (a, b) =>
          b.ambicao * 0.65 +
          b.sorte * 0.25 +
          b.habilidade * 0.10 -
          (a.ambicao * 0.65 + a.sorte * 0.25 + a.habilidade * 0.10)
      );

    let eleitos = 0;
    for (const cand of candidatosPol) {
      if (eleitos >= vagasPol) break;
      removerDeEmpresaSeAplicavel(estado, vivosById, cand, 'eleito para cargo político');
      cand.cargo = 'Político';
      cand.salarioMensal = salPoliticoAtual;
      cand.ultimaAcao = `Eleito Político ($${salPoliticoAtual}/mês)`;
      eleitos += 1;
    }
    if (eleitos > 0) {
      estado.ultimoDiaEleicao = estado.dia;
      adicionarLog(
        estado,
        'politica',
        `Dia ${estado.dia}: Eleição preencheu ${eleitos} cadeira(s) da Classe Política (salário $${salPoliticoAtual}/mês).`
      );
    }
  }

  // 0b. Concurso Público Orgânico e Funcionalismo
  const servidoresAtuais = vivos.filter((c) => c.cargo === 'Servidor Público');
  const adultosAtivos = vivos.filter((c) => c.idadeDias >= 16 * 365);
  const alvoServidores =
    estado.metaFuncionalismoPct <= 0
      ? 0
      : Math.max(1, Math.round(adultosAtivos.length * (estado.metaFuncionalismoPct / 100)));

  for (const srv of servidoresAtuais) {
    srv.salarioMensal = salServidorAtual;
  }

  if (servidoresAtuais.length > alvoServidores) {
    const excesso = servidoresAtuais.length - alvoServidores;
    const dispensados = [...servidoresAtuais]
      .sort((a, b) => a.habilidade - b.habilidade)
      .slice(0, excesso);
    for (const d of dispensados) {
      d.cargo = 'Autônomo';
      d.salarioMensal = 0;
      d.ultimaAcao = 'Desligado após redução da meta de funcionalismo';
    }
  } else if (
    servidoresAtuais.length < alvoServidores &&
    (estado.dia % 30 === 0 || servidoresAtuais.length === 0 || estado.dia % 7 === 0)
  ) {
    const vagasSrv = alvoServidores - servidoresAtuais.length;
    const premioPositivo = estado.premioSalarialPublicoPct > 0;
    const inscritos = vivos
      .filter((c) => {
        if (c.idadeDias < 16 * 365 || c.cargo === 'Político' || c.cargo === 'Servidor Público') {
          return false;
        }
        if (premioPositivo) {
          // Skilled and ambitious citizens leave private companies or skip entrepreneurship for public exam
          return (
            c.cargo === 'Desempregado' ||
            c.habilidade >= 45 ||
            c.ambicao >= 45 ||
            salServidorAtual > c.salarioMensal * 0.95
          );
        }
        // When public wage <= private wage, only high altruismo or unemployed/low-income apply
        return (
          c.altruismo >= 65 ||
          c.cargo === 'Desempregado' ||
          (c.cargo === 'Autônomo' && c.rendaAutonomaUltimoMes < salServidorAtual * 0.85)
        );
      })
      .sort((a, b) => {
        const notaA = a.habilidade * 0.72 + a.sorte * 0.28 + (premioPositivo ? a.ambicao * 0.12 : a.altruismo * 0.12);
        const notaB = b.habilidade * 0.72 + b.sorte * 0.28 + (premioPositivo ? b.ambicao * 0.12 : b.altruismo * 0.12);
        return notaB - notaA;
      });

    let aprovados = 0;
    for (const cand of inscritos) {
      if (aprovados >= vagasSrv) break;
      removerDeEmpresaSeAplicavel(estado, vivosById, cand, 'aprovado em Concurso Público');
      cand.cargo = 'Servidor Público';
      cand.salarioMensal = salServidorAtual;
      cand.ultimaAcao = `Aprovado em Concurso Público ($${salServidorAtual}/mês · estável)`;
      aprovados += 1;
    }
    if (aprovados > 0) {
      adicionarLog(
        estado,
        'politica',
        `Dia ${estado.dia}: Concurso Público aprovou ${aprovados} servidor(es) (${inscritos.length} inscritos · salário $${salServidorAtual}/mês).`
      );
    }
  }

  // 1. Profession Migration & Subsistence Safeguard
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
  const comerciantesAutonomos = vivos.filter(
    (c) =>
      c.profissao === 'comerciante' &&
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

  const pescadoresAutonomos = vivos.filter(
    (c) =>
      c.profissao === 'pescador' &&
      c.empresaId === null &&
      c.cargo === 'Autônomo' &&
      c.idadeDias >= 16 * 365
  );
  const portosAtivos = empresasAtivas.filter((e) => e.porto);
  const fazendasAvancadas = empresasAtivas.filter((e) => e.setor === 'fazenda_avancada');
  const mercadosAtivos = empresasAtivas.filter((e) => e.setor === 'mercado');
  const padariasAtivas = empresasAtivas.filter((e) => e.setor === 'padaria');

  const trabalhadoresComida =
    fazendeirosAutonomos.length +
    pescadoresAutonomos.length +
    fazendasAvancadas.reduce((acc, e) => acc + e.funcionariosIds.length + 1, 0) +
    portosAtivos.reduce((acc, e) => acc + e.funcionariosIds.length + 1, 0);

  // Terra cultivável é limitada: só cabem ~16 agricultores autônomos por 60 habitantes.
  // Sem esse limite, quem fica sem renda vira agricultor de subsistência, para de comprar comida e
  // a demanda das empresas desaba (era a causa do colapso do emprego).
  const limiteTerra = Math.max(4, Math.round((16 / R.economia.fatorProdutividadeComida) * escalaMundo(estado)));
  let vagasTerra = limiteTerra - fazendeirosAutonomos.length;
  // O mar também tem limite: barcos demais dividem o mesmo cardume e cada um pesca menos
  const limiteMar = Math.max(2, Math.round((8 / R.economia.fatorProdutividadeComida) * escalaMundo(estado)));
  let vagasMar = limiteMar - pescadoresAutonomos.length;

  const razaoProdutores = trabalhadoresComida / Math.max(1, vivos.length);
  const escassezReal = estado.escassezUltimaRodada >= Math.max(2, Math.round(vivos.length * 0.06));
  const graosEscassos = razaoProdutores < 0.20 / R.economia.fatorProdutividadeComida || escassezReal || sinalAltaPreco;

  // Quem pode ir para a roça quando falta comida: artesão autônomo, desempregado, garimpeiro/comerciante sem
  // empresa e, em fome de verdade, quem trabalha em serviço (larga a vaga para plantar).
  // Antes só o artesão autônomo migrava; com o artesão empregado em prestadoras a cidade passava fome.
  const migrantesComida: Cidadao[] = graosEscassos
    ? vivos.filter(
        (c) =>
          c.idadeDias >= 16 * 365 &&
          c.idadeDias < 60 * 365 &&
          c.empresaId === null &&
          (c.cargo === 'Desempregado' ||
            (c.cargo === 'Autônomo' && (c.profissao === 'artesao' || c.profissao === 'garimpeiro' || c.profissao === 'comerciante')))
      )
    : [];
  if (graosEscassos && escassezReal && migrantesComida.length === 0 && vagasTerra > 0) {
    const emServico = vivos.filter((c) => {
      if (c.empresaId === null || c.cargo === 'Dono / CEO') return false;
      const e = empresasById.get(c.empresaId);
      return Boolean(e && ehSetorServico(e.setor));
    });
    for (const c of emServico.sort((a, b) => a.salarioMensal - b.salarioMensal).slice(0, Math.min(2, vagasTerra))) {
      const e = empresasById.get(c.empresaId!);
      if (e) e.funcionariosIds = e.funcionariosIds.filter((id) => id !== c.id);
      c.empresaId = null;
      c.salarioMensal = 0;
      migrantesComida.push(c);
    }
  }
  if (graosEscassos && migrantesComida.length > 0) {
    migrantesComida.sort((a, b) => a.dinheiro - b.dinheiro);
    const qtdMigrar = Math.min(
      Math.max(0, vagasTerra),
      sinalAltaPreco || escassezReal ? Math.min(3, migrantesComida.length) : estado.dia % 2 === 0 ? 1 : 0
    );
    vagasTerra -= qtdMigrar;
    for (let m = 0; m < qtdMigrar; m++) {
      const migrante = migrantesComida[m];
      migrante.cargo = 'Autônomo';
      migrante.diasDesempregado = 0;
      // Com porto aberto e mar livre, parte dos migrantes vai para o barco em vez da roça
      if (portosAtivos.length > 0 && vagasMar > 0 && m % 2 === 1) {
        vagasMar -= 1;
        migrante.profissao = 'pescador';
        migrante.aparencia = gerarAparenciaUnica('pescador');
        migrante.custoUnitario = Number(((1.55 / R.economia.fatorProdutividadeComida) * indiceMonetario).toFixed(2));
        migrante.peixe = 0;
        const novaCasa = posPescador(migrante.id, vivos.length, estado);
        migrante.homeX = novaCasa.x;
        migrante.homeY = novaCasa.y;
        // Barco próprio custa caro: quem não tem dinheiro pesca nos barcos do porto, como empregado
        const custoBarco = R.empresas.porto.barcoCustoRef * Math.max(R.transporte.pisoIndicePrecos, indiceMonetario);
        if (migrante.dinheiro >= custoBarco * 1.3) {
          migrante.dinheiro -= custoBarco;
          migrante.totalGasto += custoBarco;
          pagarCaminhao(estado, custoBarco, 'barco');
          migrante.barco = true;
          migrante.ultimaAcao = 'Comprou um barco e passou a pescar para vender ao porto (Elo 1)';
        } else {
          migrante.barco = false;
          migrante.cargo = 'Desempregado';
          migrante.ultimaAcao = 'Virou pescador e procura vaga nos barcos do porto';
        }
        continue;
      }
      migrante.profissao = 'fazendeiro';
      migrante.aparencia = gerarAparenciaUnica('fazendeiro');
      migrante.custoUnitario = Number(((1.65 / R.economia.fatorProdutividadeComida) * indiceMonetario).toFixed(2));
      const novaCasa = posFazenda(migrante.id, vivos.length, estado);
      migrante.homeX = novaCasa.x;
      migrante.homeY = novaCasa.y;
      migrante.ultimaAcao = sinalAltaPreco
        ? 'Migrou atraído pela alta nos preços para expandir oferta (Elo 1)'
        : 'Migrou para produção de grãos (Elo 1)';
    }
  } else if (
    !graosEscassos &&
    comerciantesAutonomos.length + mercadosAtivos.length < Math.max(5, Math.round(vivos.length * 0.14)) &&
    artesaosAutonomosElegiveis.length > 2 &&
    estado.dia % 3 === 0
  ) {
    const cand = artesaosAutonomosElegiveis.sort((a, b) => b.dinheiro - a.dinheiro)[0];
    if (cand && cand.dinheiro > estado.precoMedioAtacado * 3) {
      cand.profissao = 'comerciante';
      cand.aparencia = gerarAparenciaUnica('comerciante');
      const posC = posComercio(cand.id, Math.max(6, comerciantesAutonomos.length + 1), estado);
      cand.homeX = posC.x;
      cand.homeY = posC.y;
      cand.ultimaAcao = 'Abriu uma banca de comércio (Elo 3)';
    }
  } else if (
    !escassezReal &&
    !sinalAltaPreco &&
    razaoProdutores > 0.32 / R.economia.fatorProdutividadeComida &&
    fazendeirosAutonomos.length > 8 &&
    estado.dia % 2 === 0
  ) {
    const mig = fazendeirosAutonomos.sort((a, b) => b.habilidade - a.habilidade)[0];
    mig.profissao = 'artesao';
    mig.aparencia = gerarAparenciaUnica('artesao');
    const novaOf = posOficina(mig.id, vivos.length, estado);
    mig.homeX = novaOf.x;
    mig.homeY = novaOf.y;
    mig.ultimaAcao = 'Migrou para Artesanato / Manufatura (Elo 2)';
  }

  // Subsistence safeguard: only when severely hungry (2+ days) and broke, unemployed/autonomous turn to farming
  for (const c of vivos) {
    if (
      c.empresaId === null &&
      c.cargo !== 'Político' &&
      c.cargo !== 'Servidor Público' &&
      c.idadeDias >= 16 * 365 &&
      c.diasSemComer >= 2 &&
      (c.cargo !== 'Desempregado' || c.diasDesempregado >= 45) &&
      c.dinheiro < Math.max(4, estado.precoMedioComida * 1.1) &&
      c.profissao !== 'fazendeiro'
    ) {
      // Fome manda: mesmo com a terra cheia, a pessoa planta para comer (a terra lotada rende menos)
      vagasTerra -= 1;
      c.cargo = 'Autônomo';
      c.diasDesempregado = 0;
      c.profissao = 'fazendeiro';
      c.aparencia = gerarAparenciaUnica('fazendeiro');
      const novaCasa = posFazenda(c.id, vivos.length, estado);
      c.homeX = novaCasa.x;
      c.homeY = novaCasa.y;
      c.ultimaAcao = 'Passou a plantar grãos para subsistência (Elo 1)';
    }
  }

  // Garimpeiros (~4%-6% of pop)
  const dinheiroTotalInicio = vivos.reduce((acc, x) => acc + x.dinheiro, 0);
  const dinheiroPerCapita = dinheiroTotalInicio / Math.max(1, vivos.length);
  const alvoMinGarimpeiros = Math.max(2, Math.round(vivos.length * 0.04));
  const alvoMaxGarimpeiros = Math.max(3, Math.round(vivos.length * 0.06));
  if (
    estado.dia % 5 === 0 &&
    !graosEscassos &&
    garimpeirosAtivos.length < alvoMinGarimpeiros &&
    artesaosAutonomosElegiveis.length > 2
  ) {
    const cand = artesaosAutonomosElegiveis.sort((a, b) => a.dinheiro - b.dinheiro)[0];
    if (cand) {
      cand.profissao = 'garimpeiro';
      cand.aparencia = gerarAparenciaUnica('garimpeiro');
      const posG = posGarimpo(cand.id, Math.max(3, alvoMinGarimpeiros), estado);
      cand.homeX = posG.x;
      cand.homeY = posG.y;
      cand.ultimaAcao = 'Começou a extrair minério e ouro na serra (Elo 1)';
    }
  } else if (estado.dia % 5 === 0 && garimpeirosAtivos.length > alvoMaxGarimpeiros) {
    const mig = garimpeirosAtivos[0];
    if (mig) {
      mig.profissao = 'artesao';
      mig.aparencia = gerarAparenciaUnica('artesao');
      const novaOf = posOficina(mig.id, vivos.length, estado);
      mig.homeX = novaOf.x;
      mig.homeY = novaOf.y;
      mig.ultimaAcao = 'Deixou o garimpo e virou artesão';
    }
  }

  // 1.5 Parental & Community Child Support
  const adultosProvedores = vivos
    .filter((a) => a.idadeDias >= 16 * 365 && a.dinheiro > estado.precoMedioComida * 1.8)
    .sort((a, b) => b.dinheiro - a.dinheiro);
  let provIdx = 0;
  for (const c of vivos) {
    if (c.idadeDias < 16 * 365 && c.comida < 0.8) {
      const pai = c.paiId ? vivosById.get(c.paiId) : undefined;
      const mae = c.maeId ? vivosById.get(c.maeId) : undefined;
      const paisVivos = [pai, mae]
        .filter((p): p is Cidadao => Boolean(p && p.vivo))
        .sort((a, b) => b.comida + b.dinheiro - (a.comida + a.dinheiro));

      const provedorDireto = paisVivos[0];
      if (provedorDireto && provedorDireto.comida >= 1.5) {
        provedorDireto.comida -= 0.5;
        c.comida += 0.5;
      } else if (provedorDireto && provedorDireto.profissao === 'fazendeiro' && provedorDireto.graos >= 2) {
        provedorDireto.graos -= 1;
        c.comida += 1;
      } else {
        const alvoDinheiro = Math.max(4.5, estado.precoMedioComida * 1.35);
        const faltante = Math.max(0, alvoDinheiro - c.dinheiro);
        if (faltante > 0.1) {
          if (provedorDireto && provedorDireto.dinheiro > faltante + estado.precoMedioComida * 1.1) {
            provedorDireto.dinheiro -= faltante;
            provedorDireto.totalGasto += faltante;
            c.dinheiro += faltante;
            c.totalGanho += faltante;
          } else if (adultosProvedores.length > 0) {
            const benfeitor = adultosProvedores[provIdx % adultosProvedores.length];
            provIdx += 1;
            const mesada = Math.min(benfeitor.dinheiro * 0.35, faltante);
            if (mesada >= 0.5) {
              benfeitor.dinheiro -= mesada;
              benfeitor.totalGasto += mesada;
              c.dinheiro += mesada;
              c.totalGanho += mesada;
            }
          }
        }
      }
    }
  }

  // 2. ELO 1: Primary Production (Grãos & Minério — 1 worker feeds 4–5 people)
  const fatorLiquidezOuro =
    dinheiroPerCapita < estado.dinheiroPerCapitaBase * 0.72
      ? 1.25
      : dinheiroPerCapita > estado.dinheiroPerCapitaBase * 1.15
        ? 0.0
        : dinheiroPerCapita > estado.dinheiroPerCapitaBase * 0.96
          ? 0.35
          : 0.85;
  const custoTrabalhoElo1 = Math.min(
    2.45 * indiceMonetario,
    Math.max(1.55 * indiceMonetario, ((salPrivRefDia || 195) / 30) * 0.30)
  );
  const custoTrabalhoComida = custoTrabalhoElo1 / R.economia.fatorProdutividadeComida;
  // Sob congelamento o sinal de preço não chega aos produtores: sem "urgência" de produzir mais
  const multUrgenciaOferta =
    !estado.congelamentoAtivo && (sinalAltaPreco || escassezReal) ? 1.28 : 1.0;
  // Terra superlotada: o rendimento de cada agricultor autônomo cai
  const fatorTerra =
    fazendeirosAutonomos.length > limiteTerra ? limiteTerra / fazendeirosAutonomos.length : 1;
  const nBarcos = pescadoresAutonomos.length + portosAtivos.reduce((a, e) => a + e.funcionariosIds.length + 1, 0);
  const fatorMar = nBarcos > limiteMar * 1.5 ? (limiteMar * 1.5) / nBarcos : 1;

  for (const c of vivos) {
    c.comprouHoje = false;
    c.vendeuHoje = 0;
    c.foiAoMercadoHoje = false;
    c.compraLoja = null;
    c.idadeDias += 1;
    aplicarAjusteExpectativaSaude(estado, c);
    if (c.idadeDias >= 16 * 365) {
      c.necBens = Math.max(0, (c.necBens ?? 60) - R.familias.decaimentoBensDia);
      c.necMoradia = Math.min(c.tetoMoradia ?? 100, Math.max(0, (c.necMoradia ?? 60) - R.familias.decaimentoMoradiaDia));
    }

    if (c.idadeDias === 16 * 365) {
      const buscaVaga = aleatorio() < R.autonomos.chanceJovemBuscaVaga;
      c.cargo = buscaVaga ? 'Desempregado' : 'Autônomo';
      c.diasDesempregado = 0;
      c.ultimaAcao = buscaVaga
        ? 'Completou 16 anos e entrou na fila de empregos'
        : 'Completou 16 anos como autônomo';
    }

    if (c.cargo === 'Desempregado') {
      c.diasDesempregado += 1;
      if (c.diasDesempregado >= 90) {
        c.cargo = 'Autônomo';
        c.diasDesempregado = 0;
        c.ultimaAcao = 'Passou a atuar como autônomo após espera por vaga';
      }
    }

    if (
      c.empresaId === null &&
      c.cargo === 'Autônomo' &&
      c.profissao === 'fazendeiro' &&
      c.idadeDias >= 16 * 365
    ) {
      c.custoUnitario = Number((custoTrabalhoComida * (R.autonomos.agricultor.custoBase - (c.habilidade / 100) * R.autonomos.descontoCustoHabilidade)).toFixed(2));
      const fatorEstoque = c.graos >= R.autonomos.estoqueCheio * R.economia.fatorProdutividadeComida ? R.autonomos.ritmoEstoqueCheio : c.graos >= R.autonomos.estoqueMedio * R.economia.fatorProdutividadeComida ? R.autonomos.ritmoEstoqueMedio : R.autonomos.ritmoEstoqueBaixo;
      const rendimentoBase = Math.max(
        Math.round(R.autonomos.agricultor.colheitaMinima * R.economia.fatorProdutividadeComida),
        Math.round((R.autonomos.agricultor.colheitaBase + (c.esforco / 100) * R.autonomos.agricultor.colheitaEsforco) * R.economia.fatorProdutividadeComida * fatorEstoque * multUrgenciaOferta * fatorTerra * fatorBensProdutividade(c))
      );
      // Sob congelamento o fazendeiro não decide por "expectativa": se as padarias param de comprar,
      // o grão acumula em casa e o fatorEstoque acima já faz ele plantar menos
      const rendimento = sorteioProducao(rendimentoBase);
      const antesG = c.graos;
      c.graos = Math.min(Math.round(R.autonomos.agricultor.siloMaximo * R.economia.fatorProdutividadeComida), c.graos + rendimento);
      c.producaoDia = c.graos - antesG;
      c.producaoTotal = (c.producaoTotal ?? 0) + c.producaoDia;
    } else if (
      c.empresaId === null &&
      c.cargo === 'Autônomo' &&
      c.profissao === 'pescador' &&
      c.idadeDias >= 16 * 365
    ) {
      // Sem barco próprio: junta dinheiro para comprar um; enquanto isso pesca de canoa, bem menos
      if (c.barco === false) {
        const custoBarco = R.empresas.porto.barcoCustoRef * Math.max(R.transporte.pisoIndicePrecos, indiceMonetario);
        if (c.dinheiro >= custoBarco * 1.3) {
          c.dinheiro -= custoBarco;
          c.totalGasto += custoBarco;
          pagarCaminhao(estado, custoBarco, 'barco');
          c.barco = true;
          c.ultimaAcao = `Comprou o próprio barco ($${custoBarco.toFixed(0)}) e passou a vender o pescado ao porto`;
        }
      }
      const fatorBarco = c.barco === false ? R.empresas.porto.pescaSemBarco : 1;
      // Pesca: o pescador só enche o barco quando tem para quem vender (estoque alto = sai menos ao mar)
      c.custoUnitario = Number((custoTrabalhoComida * (R.autonomos.pescador.custoBase - (c.habilidade / 100) * R.autonomos.descontoCustoHabilidade)).toFixed(2));
      const peixeAtual = c.peixe ?? 0;
      const fatorEstoquePesca = peixeAtual >= R.autonomos.estoqueCheio * R.economia.fatorProdutividadeComida ? R.autonomos.ritmoEstoqueCheio : peixeAtual >= R.autonomos.estoqueMedio * R.economia.fatorProdutividadeComida ? R.autonomos.ritmoEstoqueMedio : R.autonomos.ritmoEstoqueBaixo;
      const pesca = sorteioProducao(
        Math.max(Math.round(R.autonomos.pescador.pescaMinima * R.economia.fatorProdutividadeComida), Math.round((R.autonomos.pescador.pescaBase + (c.esforco / 100) * R.autonomos.pescador.pescaEsforco) * R.economia.fatorProdutividadeComida * fatorEstoquePesca * multUrgenciaOferta * fatorMar * fatorBarco * fatorBensProdutividade(c)))
      );
      c.peixe = Math.min(Math.round(R.autonomos.pescador.estoqueMaximo * R.economia.fatorProdutividadeComida), peixeAtual + pesca);
      c.producaoDia = c.peixe - peixeAtual;
      c.producaoTotal = (c.producaoTotal ?? 0) + c.producaoDia;
    } else if (
      c.empresaId === null &&
      c.cargo === 'Autônomo' &&
      c.profissao === 'garimpeiro' &&
      c.idadeDias >= 16 * 365
    ) {
      c.custoUnitario = Number((custoTrabalhoElo1 * R.autonomos.garimpeiro.custoSobreTrabalho).toFixed(2));
      const minProd = aleatorio() < R.autonomos.garimpeiro.chanceDobroBase + (c.esforco / 100) * R.autonomos.garimpeiro.chanceDobroEsforco ? 2 : 1;
      c.minerio = Math.min(R.autonomos.garimpeiro.estoqueMaximo, c.minerio + minProd);
      const ouro = Number(((R.autonomos.garimpeiro.ouroBase + (c.esforco / 100) * R.autonomos.garimpeiro.ouroEsforco) * fatorLiquidezOuro).toFixed(2));
      if (ouro > 0) {
        c.dinheiro += ouro;
        c.totalGanho += ouro;
        c.rendaAutonomaCiclo += ouro;
        estado.totalOuroGarimpado += ouro;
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
        contarFechamento(estado, 'dono_morreu');
        emp.ativa = false;
        continue;
      }
    }

    if (emp.setor === 'fazenda_avancada') {
      // O dono administra: quem colhe são os empregados (sozinho, ele faz as duas coisas e rende pouco)
      const { equipe, dono: donoF, pesoDono, forca } = equipeProdutiva(emp, vivosById);
      const membros = pesoDono > 0 && donoF ? [...equipe, donoF] : equipe;
      if (membros.length === 0 || forca <= 0) continue;
      // Equipe grande divide tarefas, usa trator e silo juntos: cada pessoa a mais rende mais (até +60%)
      const fatorEquipe = bonusEquipe(Math.max(1, equipe.length));
      let prodTotal = 0;
      for (const m of membros) {
        const peso = m === donoF ? pesoDono : 1;
        prodTotal += peso * (R.setores.fazenda.produtividadeBase + m.esforco / R.setores.fazenda.esforcoPorPonto) * (R.setores.fazenda.produtividadeBase + m.habilidade / R.setores.fazenda.habilidadePorPonto) * fDesloc(m, emp);
      }
      prodTotal *= fatorEquipe * infraFator * multUrgenciaOferta * multiplicadorCapital(emp) * fatorEnergia(estado, emp.setor);
      const capFazenda = Math.max(Math.round(R.setores.fazenda.capacidadeMinima * R.economia.fatorProdutividadeComida), Math.round(Math.max(1, forca) * (R.setores.rendimentoFazendaPorMembro * R.economia.fatorProdutividadeComida) * R.setores.fazenda.capacidadeSobreProducao * infraFator * multiplicadorCapital(emp)));
      const espacoLivre = Math.max(0, capFazenda - emp.estoqueProduto);
      const graosGerados = Math.min(
        espacoLivre,
        sorteioProducao(Math.max(Math.round(R.setores.fazenda.colheitaMinima * R.economia.fatorProdutividadeComida), Math.round(prodTotal * (R.setores.rendimentoFazendaPorMembro * R.economia.fatorProdutividadeComida))))
      );
      if (graosGerados > 0) {
        const folhaDiaria =
          (emp.proLabore +
            emp.funcionariosIds.reduce((s, fid) => s + (vivosById.get(fid)?.salarioMensal ?? 0), 0)) /
          30;
        const custoUnit = Math.max(
          (1.20 / R.economia.fatorProdutividadeComida) * indiceMonetario,
          Math.min((1.48 / R.economia.fatorProdutividadeComida) * indiceMonetario, folhaDiaria / Math.max(5, prodTotal * (R.setores.rendimentoFazendaPorMembro * R.economia.fatorProdutividadeComida)))
        );
        emp.custoUnitario = atualizarCustoMedio(emp.estoqueProduto, emp.custoUnitario, graosGerados, custoUnit);
        emp.estoqueProduto += graosGerados;
      }
      emp.producaoDia = graosGerados;
      emp.capacidadeProducao = capFazenda;
      emp.producaoTotal = (emp.producaoTotal ?? 0) + graosGerados;
    } else if (emp.setor === 'mina') {
      const { equipe, dono: donoM, pesoDono, forca } = equipeProdutiva(emp, vivosById);
      const membros = pesoDono > 0 && donoM ? [...equipe, donoM] : equipe;
      if (membros.length === 0 || forca <= 0) continue;
      const fatorEquipe = bonusEquipe(Math.max(1, equipe.length));
      let prodTotal = 0;
      for (const m of membros) {
        const peso = m === donoM ? pesoDono : 1;
        prodTotal += peso * (R.setores.transformacao.produtividadeBase + m.esforco / R.setores.transformacao.esforcoPorPonto) * (R.setores.transformacao.produtividadeBase + m.habilidade / R.setores.transformacao.habilidadePorPonto) * fDesloc(m, emp);
      }
      prodTotal *= fatorEquipe * infraFator * multiplicadorCapital(emp) * fatorEnergia(estado, emp.setor);
      const capMina = Math.max(
        R.setores.transformacao.minaCapacidadeMinima,
        Math.round(Math.max(1, forca) * R.setores.transformacao.minaPorProdutividade * 1.45 * infraFator)
      );
      const espacoLivre = Math.max(0, capMina - emp.estoqueProduto);
      const minGerado = Math.min(espacoLivre, sorteioProducao(Math.max(3, Math.round(prodTotal * R.setores.transformacao.minaPorProdutividade))));
      if (minGerado > 0) {
        const folhaDiaria =
          (emp.proLabore + emp.funcionariosIds.reduce((s, fid) => s + (vivosById.get(fid)?.salarioMensal ?? 0), 0)) / 30;
        const custoUnit = Math.max(
          1.45 * indiceMonetario,
          Math.min(2.05 * indiceMonetario, folhaDiaria / Math.max(4, prodTotal * R.setores.transformacao.minaPorProdutividade))
        );
        emp.custoUnitario = atualizarCustoMedio(emp.estoqueProduto, emp.custoUnitario, minGerado, custoUnit);
        emp.estoqueProduto += minGerado;
      }
      emp.producaoDia = minGerado;
      emp.capacidadeProducao = capMina;
      emp.producaoTotal = (emp.producaoTotal ?? 0) + minGerado;
    } else if (emp.setor === 'madeireira') {
      const { equipe, dono: donoMd, pesoDono, forca } = equipeProdutiva(emp, vivosById);
      const membros = pesoDono > 0 && donoMd ? [...equipe, donoMd] : equipe;
      if (membros.length === 0 || forca <= 0) continue;
      const fatorEquipe = bonusEquipe(Math.max(1, equipe.length));
      let prodTotal = 0;
      for (const m of membros) {
        const peso = m === donoMd ? pesoDono : 1;
        prodTotal += peso * (R.setores.transformacao.produtividadeBase + m.esforco / R.setores.transformacao.esforcoPorPonto) * (R.setores.transformacao.produtividadeBase + m.habilidade / R.setores.transformacao.habilidadePorPonto) * fDesloc(m, emp);
      }
      prodTotal *= fatorEquipe * infraFator * multiplicadorCapital(emp) * fatorEnergia(estado, emp.setor);
      const capMad = Math.max(
        R.setores.transformacao.madeireiraCapacidadeMinima,
        Math.round(Math.max(1, forca) * R.setores.transformacao.madeireiraPorProdutividade * 1.45 * infraFator)
      );
      const espacoLivre = Math.max(0, capMad - emp.estoqueProduto);
      const madGerada = Math.min(espacoLivre, sorteioProducao(Math.max(4, Math.round(prodTotal * R.setores.transformacao.madeireiraPorProdutividade))));
      if (madGerada > 0) {
        const folhaDiaria =
          (emp.proLabore + emp.funcionariosIds.reduce((s, fid) => s + (vivosById.get(fid)?.salarioMensal ?? 0), 0)) / 30;
        const custoUnit = Math.max(
          1.65 * indiceMonetario,
          Math.min(2.25 * indiceMonetario, folhaDiaria / Math.max(5, prodTotal * R.setores.transformacao.madeireiraPorProdutividade))
        );
        emp.custoUnitario = atualizarCustoMedio(emp.estoqueProduto, emp.custoUnitario, madGerada, custoUnit);
        emp.estoqueProduto += madGerada;
      }
      emp.producaoDia = madGerada;
      emp.capacidadeProducao = capMad;
      emp.producaoTotal = (emp.producaoTotal ?? 0) + madGerada;
    }
  }

  // 2b. Obras de capital compram minério antes das fábricas (disputa por recursos)
  comprarMinerioParaObras(estado, vivos);

  // 3. B2B STAGE 1 (Elo 1 -> Elo 2): Padarias & Fábricas compram Grãos/Minério/Madeira (pagando imposto do Elo 1!)
  interface OfertaElo1 {
    tipo: 'graos' | 'minerio' | 'peixe' | 'madeira';
    agente: Cidadao;
    empresa: Empresa | null;
    estoqueInicial: number;
    estoqueRestante: number;
    precoVenda: number;
    baseSemImposto: number;
    imposto: number;
  }

  const ofertasGraos: OfertaElo1[] = [];
  const ofertasMinerio: OfertaElo1[] = [];
  const ofertasPeixe: OfertaElo1[] = [];
  const ofertasMadeira: OfertaElo1[] = [];

  for (const c of vivos) {
    if (c.empresaId === null && c.cargo === 'Autônomo' && c.profissao === 'fazendeiro' && c.graos >= 1) {
      const calc = calcularPrecoComImposto(c.custoUnitario, c.margemLucro, aliquotaAtacado(estado));
      ofertasGraos.push({
        tipo: 'graos',
        agente: c,
        empresa: null,
        estoqueInicial: c.graos,
        estoqueRestante: c.graos,
        ...calc,
      });
    } else if (c.empresaId === null && c.cargo === 'Autônomo' && c.profissao === 'pescador' && (c.peixe ?? 0) >= 1) {
      const calc = calcularPrecoComImposto(c.custoUnitario, c.margemLucro, aliquotaAtacado(estado));
      ofertasPeixe.push({
        tipo: 'peixe',
        agente: c,
        empresa: null,
        estoqueInicial: c.peixe ?? 0,
        estoqueRestante: c.peixe ?? 0,
        ...calc,
      });
    } else if (c.empresaId === null && c.cargo === 'Autônomo' && c.profissao === 'garimpeiro' && c.minerio >= 1) {
      const calc = calcularPrecoComImposto(c.custoUnitario, c.margemLucro, aliquotaAtacado(estado));
      ofertasMinerio.push({
        tipo: 'minerio',
        agente: c,
        empresa: null,
        estoqueInicial: c.minerio,
        estoqueRestante: c.minerio,
        ...calc,
      });
    }
  }

  for (const emp of empresasAtivas) {
    if (emp.setor === 'fazenda_avancada' && emp.estoqueProduto >= 1) {
      const dono = vivosById.get(emp.donoId);
      if (dono) {
        const calc = calcularPrecoComImposto(emp.custoUnitario, emp.margemLucro, aliquotaAtacado(estado));
        ofertasGraos.push({
          tipo: 'graos',
          agente: dono,
          empresa: emp,
          estoqueInicial: emp.estoqueProduto,
          estoqueRestante: emp.estoqueProduto,
          ...calc,
        });
      }
    } else if (emp.setor === 'mina' && emp.estoqueProduto >= 1) {
      const dono = vivosById.get(emp.donoId);
      if (dono) {
        const calc = calcularPrecoComImposto(emp.custoUnitario, emp.margemLucro, aliquotaAtacado(estado));
        ofertasMinerio.push({
          tipo: 'minerio',
          agente: dono,
          empresa: emp,
          estoqueInicial: emp.estoqueProduto,
          estoqueRestante: emp.estoqueProduto,
          ...calc,
        });
      }
    } else if (emp.setor === 'madeireira' && emp.estoqueProduto >= 1) {
      const dono = vivosById.get(emp.donoId);
      if (dono) {
        const calc = calcularPrecoComImposto(emp.custoUnitario, emp.margemLucro, aliquotaAtacado(estado));
        ofertasMadeira.push({
          tipo: 'madeira',
          agente: dono,
          empresa: emp,
          estoqueInicial: emp.estoqueProduto,
          estoqueRestante: emp.estoqueProduto,
          ...calc,
        });
      }
    }
  }

  ofertasGraos.sort((a, b) => a.precoVenda - b.precoVenda + (aleatorio() - 0.5) * 0.22);
  ofertasMinerio.sort((a, b) => a.precoVenda - b.precoVenda);
  ofertasMadeira.sort((a, b) => a.precoVenda - b.precoVenda);
  ofertasPeixe.sort((a, b) => a.precoVenda - b.precoVenda + (aleatorio() - 0.5) * 0.22);

  let somaGraosValor = 0;
  let somaGraosUn = 0;

  // Elo 2 firms (Padarias, Fábricas, Marcenarias, Luxo) order raw materials ONLY if their finished warehouse isn't clogged
  const empresasElo2 = empresasAtivas.filter(
    (e) =>
      e.ativa &&
      vivosById.has(e.donoId) &&
      (e.setor === 'padaria' || e.setor === 'fabrica' || e.setor === 'marcenaria' || e.setor === 'luxo' || e.setor === 'usina')
  );
  for (const emp of empresasElo2) {
    const membrosCount = emp.funcionariosIds.length + 1;
    const limiteEncalhe = Math.round(Math.max(24, membrosCount * 10) * (emp.setor === 'padaria' ? R.economia.fatorProdutividadeComida : 1));
    if (emp.estoqueProduto >= limiteEncalhe) {
      // Unsold finished goods are piling up because merchants stopped ordering!
      emp.encalheDias += 1;
      continue;
    }

    const alvoInsumo =
      emp.setor === 'usina'
        ? Math.ceil(((estado.energia?.demandaDia ?? 20) / R.energia.porMinerio) * 6) + 4
        : emp.setor === 'padaria'
          ? Math.round(Math.max(20, membrosCount * 9) * R.economia.fatorProdutividadeComida)
          : Math.max(8, membrosCount * 4);
    const precisaComprar = Math.max(0, Math.floor(alvoInsumo - emp.estoqueInsumo - emTransitoDe(emp, 'estoqueInsumo') * 0.5));
    const listaOfertas = emp.porto
      ? ofertasPeixe
      : emp.setor === 'padaria'
        ? ofertasGraos
        : emp.setor === 'marcenaria'
          ? ofertasMadeira
          : ofertasMinerio.length > 0 || emp.setor === 'usina'
            ? ofertasMinerio
            : ofertasGraos;

    // Importação automática: se câmbio < 0.98 (moeda forte), Elo 2 importa insumo do exterior
    const importacaoAuto = R.comercioExterior.importacaoAutomatica;
    const codigoBem = importacaoAuto?.bensPorSetor?.[emp.setor];
    const BEM_CODIGO: Record<number, BemComerciavel> = { 0: 'graos', 1: 'minerio', 2: 'madeira', 3: 'bens' };
    const bemImportacao = (importacaoAuto?.priorizarImportacao && codigoBem !== undefined)
      ? BEM_CODIGO[codigoBem]
      : null;

    const deveImportarAuto =
      importacaoAuto?.priorizarImportacao === 1 &&
      (importacaoAuto?.setoresElo2 ?? 0) >= 1 &&
      bemImportacao &&
      (estado.comercio?.cambio ?? 1) < (importacaoAuto.cambioLimite ?? 0.98);

    const podeImportarBem = bemImportacao && podeImportar(estado, bemImportacao);

    for (let k = 0; k < precisaComprar; k++) {
      // Prioriza importação automática se câmbio favorável
      if (deveImportarAuto && podeImportarBem) {
        const pImp = precoImportacao(estado, bemImportacao);
        garantirCaixa(estado, emp, pImp);
        if (emp.caixa >= pImp) {
          emp.caixa -= pImp;
          emp.custoInsumoCiclo = (emp.custoInsumoCiclo ?? 0) + pImp;
          emp.custoInsumoMedio = atualizarCustoMedio(emp.estoqueInsumo, emp.custoInsumoMedio, 1, pImp);
          const portoImp = origemImportacao(estado, emp);
          enviarCarga(estado, bemImportacao, 1, portoImp.x, portoImp.y, emp, 'estoqueInsumo');
          registrarImportacao(estado, bemImportacao, pImp);
          continue;
        }
      }

      const menor = listaOfertas.reduce((m, o) => (o.estoqueRestante >= 1 && o.precoVenda < m ? o.precoVenda : m), Infinity);
      if (menor < Infinity) garantirCaixa(estado, emp, menor);
      const of = listaOfertas.find((o) => o.estoqueRestante >= 1 && emp.caixa >= o.precoVenda);
      if (emp.setor === 'padaria' && !emp.porto && podeImportar(estado, 'graos')) {
        const pImp = precoImportacao(estado, 'graos');
        if (!of || of.precoVenda > pImp) garantirCaixa(estado, emp, pImp);
        if ((!of || of.precoVenda > pImp) && emp.caixa >= pImp) {
          emp.caixa -= pImp;
          emp.custoInsumoCiclo = (emp.custoInsumoCiclo ?? 0) + pImp;
          emp.custoInsumoMedio = atualizarCustoMedio(emp.estoqueInsumo, emp.custoInsumoMedio, 1, pImp);
          const portoImp = origemImportacao(estado, emp);
          enviarCarga(estado, 'graos', 1, portoImp.x, portoImp.y, emp, 'estoqueInsumo');
          registrarImportacao(estado, 'graos', pImp);
          continue;
        }
      }
      if (emp.setor === 'marcenaria' && podeImportar(estado, 'madeira')) {
        const pImp = precoImportacao(estado, 'madeira');
        if (!of || of.precoVenda > pImp) garantirCaixa(estado, emp, pImp);
        if ((!of || of.precoVenda > pImp) && emp.caixa >= pImp) {
          emp.caixa -= pImp;
          emp.custoInsumoCiclo = (emp.custoInsumoCiclo ?? 0) + pImp;
          emp.custoInsumoMedio = atualizarCustoMedio(emp.estoqueInsumo, emp.custoInsumoMedio, 1, pImp);
          const portoImp = origemImportacao(estado, emp);
          enviarCarga(estado, 'madeira', 1, portoImp.x, portoImp.y, emp, 'estoqueInsumo');
          registrarImportacao(estado, 'madeira', pImp);
          continue;
        }
      }
      if (!of) break;

      emp.caixa -= of.precoVenda;
      emp.custoInsumoCiclo = (emp.custoInsumoCiclo ?? 0) + of.precoVenda;
      emp.custoInsumoMedio = atualizarCustoMedio(emp.estoqueInsumo, emp.custoInsumoMedio, 1, of.precoVenda);
      enviarCarga(
        estado,
        of.tipo,
        1,
        of.empresa ? of.empresa.x : of.agente.homeX,
        of.empresa ? of.empresa.y : of.agente.homeY,
        emp,
        'estoqueInsumo',
        of.empresa?.id
      );

      if (of.empresa) {
        of.empresa.caixa += of.baseSemImposto;
        of.empresa.receitaCiclo += of.baseSemImposto;
        of.empresa.estoqueProduto = Math.max(0, of.empresa.estoqueProduto - 1);
        of.empresa.vendasDia += 1;
      } else {
        of.agente.dinheiro += of.baseSemImposto;
        of.agente.totalGanho += of.baseSemImposto;
        of.agente.rendaAutonomaCiclo += of.baseSemImposto;
        if (of.tipo === 'graos') of.agente.graos = Math.max(0, of.agente.graos - 1);
        else if (of.tipo === 'peixe') of.agente.peixe = Math.max(0, (of.agente.peixe ?? 0) - 1);
        else if (of.tipo === 'minerio') of.agente.minerio = Math.max(0, of.agente.minerio - 1);
      }
      of.agente.vendasRealizadas += 1;
      of.agente.vendeuHoje += 1;
      of.estoqueRestante -= 1;

      receberImposto(estado, 'consumo', of.imposto);

      if (of.tipo === 'graos') {
        somaGraosValor += of.precoVenda;
        somaGraosUn += 1;
      }

      if (estado.rotasComerciais.filter((r) => r.tipo === 'b2b_insumo').length < 7) {
        estado.rotasComerciais.push({
          fromX: of.empresa ? of.empresa.x : of.agente.homeX,
          fromY: of.empresa ? of.empresa.y : of.agente.homeY,
          toX: emp.x,
          toY: emp.y,
          tipo: 'b2b_insumo',
        });
      }
    }
  }

  // Exportação: o mundo compra grão, peixe, minério e madeira que sobraram, se o preço de fora compensar
  // Quando não existe indústria/obra na ilha consumindo minério ou madeira, mina e madeireira exportam todo o estoque
  const semConsumidorMinerio = !empresasAtivas.some(
    (e) => e.setor === 'fabrica' || e.setor === 'luxo' || e.setor === 'usina' || e.setor === 'construtora' || Boolean(e.obra)
  );
  const semConsumidorMadeira = !empresasAtivas.some(
    (e) => e.setor === 'marcenaria' || e.setor === 'construtora'
  );
  exportarSobras(
    estado,
    [...ofertasGraos, ...ofertasMinerio, ...ofertasMadeira, ...ofertasPeixe],
    escassezReal || sinalAltaPreco,
    { minerio: semConsumidorMinerio, madeira: semConsumidorMadeira }
  );

  // Update Elo 1 margins dynamically: scarce raises margin, excess stock aggressively cuts price by 10%-20%!
  const maxMargemDinamica = Math.min(1.65, 0.65 + Math.max(0, indiceMonetario - 1) * 0.45);
  for (const of of [...ofertasGraos, ...ofertasMinerio, ...ofertasMadeira, ...ofertasPeixe]) {
    const vendido = of.estoqueInicial - of.estoqueRestante;
    const selRate = vendido / Math.max(1, of.estoqueInicial);
    const curM = of.empresa ? of.empresa.margemLucro : of.agente.margemLucro;
    let novoMargem = curM;
    if (of.estoqueRestante === 0 && vendido > 0) {
      novoMargem = Math.min(maxMargemDinamica, curM + (indiceMonetario > 1.15 ? 0.05 : 0.03));
    } else if (of.estoqueRestante >= 10 && selRate < 0.45) {
      const corte = 0.10 + Math.min(0.10, (1 - selRate) * 0.12);
      novoMargem = Math.max(0.08, (1 + curM) * (1 - corte) - 1);
      if (of.empresa) {
        const ehComidaElo1 = of.tipo === 'graos' || of.tipo === 'peixe';
        const pisoElo1 = (ehComidaElo1 ? 1.45 / R.economia.fatorProdutividadeComida : 1.45) * indiceMonetario;
        const refTrabalho = ehComidaElo1 ? custoTrabalhoComida : custoTrabalhoElo1;
        of.empresa.custoUnitario = Number(
          Math.max(pisoElo1, of.empresa.custoUnitario * 0.90 + refTrabalho * 0.10).toFixed(2)
        );
      }
    }
    if (of.empresa) {
      of.empresa.margemLucro = Number(novoMargem.toFixed(3));
    } else {
      of.agente.margemLucro = Number(novoMargem.toFixed(3));
      if (vendido > 0) {
        of.agente.ultimaAcao = `Vendeu ${vendido} ${of.tipo} B2B (margem ${(novoMargem * 100).toFixed(0)}%)`;
      }
    }
  }

  // 4. ELO 2 TRANSFORMATION (Padarias: Grãos -> Comida Pronta; Fábricas/Marcenarias/Luxo: Minério/Madeira/Grãos -> Bens)
  for (const emp of empresasElo2) {
    if (emp.setor === 'usina') continue; // a usina queima o minério na geração de energia
    // O dono administra: quem produz (e quem sai nos barcos do porto) são os empregados
    const { equipe, dono: donoE, pesoDono, forca } = equipeProdutiva(emp, vivosById);
    const membros = pesoDono > 0 && donoE ? [...equipe, donoE] : equipe;
    if (membros.length === 0 || forca <= 0) continue;
    const fatorEquipe = bonusEquipe(Math.max(1, equipe.length));
    let prodTotal = 0;
    for (const m of membros) {
      prodTotal += (m === donoE ? pesoDono : 1) * (R.setores.transformacao.produtividadeBase + m.esforco / R.setores.transformacao.esforcoPorPonto) * (R.setores.transformacao.produtividadeBase + m.habilidade / R.setores.transformacao.habilidadePorPonto) * fDesloc(m, emp);
    }
    prodTotal *= fatorEquipe * infraFator * (emp.setor === 'padaria' ? multUrgenciaOferta : 1.0) * multiplicadorCapital(emp) * fatorEnergia(estado, emp.setor);

    // Frota do porto: os barcos do próprio porto saem ao mar e trazem peixe para o armazém
    if (emp.porto) {
      const alvoMax = Math.round(Math.max(R.setores.transformacao.portoEstoqueMinimo, Math.max(1, forca) * R.setores.transformacao.portoEstoquePorMembro) * R.economia.fatorProdutividadeComida);
      const pesca = Math.min(
        Math.max(0, Math.round(prodTotal * R.setores.transformacao.portoPescaPorProdutividade * R.economia.fatorProdutividadeComida * fatorMar)),
        Math.max(0, alvoMax - emp.estoqueInsumo)
      );
      if (pesca >= 1) {
        // Frota própria sai mais barata que comprar de terceiros: peixe do barco do porto custa só o trabalho
        const custoPescaFrota = Math.max((R.setores.transformacao.portoCustoPescaMinimo / R.economia.fatorProdutividadeComida) * indiceMonetario, custoTrabalhoComida * R.setores.transformacao.portoCustoPescaSobreTrabalho);
        emp.custoInsumoMedio = atualizarCustoMedio(emp.estoqueInsumo, emp.custoInsumoMedio, pesca, custoPescaFrota);
        emp.estoqueInsumo += pesca;
      }
    }
    const capProd =
      emp.setor === 'padaria'
        ? Math.max(Math.round(R.setores.transformacao.padariaCapacidadeMinima * R.economia.fatorProdutividadeComida), Math.round(prodTotal * R.setores.transformacao.padariaPorProdutividade * R.economia.fatorProdutividadeComida))
        : emp.setor === 'fabrica'
          ? Math.max(R.setores.transformacao.fabricaCapacidadeMinima, Math.round(prodTotal * R.setores.transformacao.fabricaPorProdutividade))
          : emp.setor === 'marcenaria'
            ? Math.max(R.setores.transformacao.marcenariaCapacidadeMinima, Math.round(prodTotal * R.setores.transformacao.marcenariaPorProdutividade))
            : Math.max(R.setores.transformacao.luxoCapacidadeMinima, Math.round(prodTotal * R.setores.transformacao.luxoPorProdutividade));

    const espacoArmazem = Math.max(
      0,
      Math.round(Math.max(R.setores.transformacao.armazemMinimo, Math.max(1, forca) * R.setores.transformacao.armazemPorMembro) * infraFator * (emp.setor === 'padaria' ? R.economia.fatorProdutividadeComida : 1)) - emp.estoqueProduto
    );
    const qtdTransformar = Math.min(espacoArmazem, capProd, Math.floor(emp.estoqueInsumo));

    if (qtdTransformar >= 1) {
      const folhaDiaria =
        (emp.proLabore +
          emp.funcionariosIds.reduce((s, fid) => s + (vivosById.get(fid)?.salarioMensal ?? 0), 0)) /
        30;
      const fComida = emp.setor === 'padaria' ? R.economia.fatorProdutividadeComida : 1;
      const custoMaoObraUnit = Math.max(
        (R.setores.transformacao.maoDeObraMinima / fComida) * indiceMonetario,
        Math.min((R.setores.transformacao.maoDeObraMaxima / fComida) * indiceMonetario, folhaDiaria / Math.max(R.setores.transformacao.capacidadeMinimaRateio, capProd))
      );
      const custoUnidadePronta = emp.custoInsumoMedio + custoMaoObraUnit;

      emp.custoUnitario = atualizarCustoMedio(
        emp.estoqueProduto,
        emp.custoUnitario,
        qtdTransformar,
        custoUnidadePronta
      );
      emp.estoqueProduto += qtdTransformar;
      emp.estoqueInsumo = Math.max(0, emp.estoqueInsumo - qtdTransformar);
    }
    // carros vendidos: a fábrica monta com o que produz (sai do estoque antes das lojas comprarem)
    if ((emp.encomendaBens ?? 0) > 0 && emp.estoqueProduto >= 1) {
      const q = Math.min(Math.floor(emp.estoqueProduto * R.setores.transformacao.fracaoEstoqueParaCarros), emp.encomendaBens ?? 0);
      emp.estoqueProduto -= q;
      emp.encomendaBens = Math.max(0, (emp.encomendaBens ?? 0) - q);
    }
  }

  // 5. B2B STAGE 2 (Elo 2 -> Elo 3): Comerciantes & Lojas/Mercados compram estoque das Padarias & Fábricas!
  interface OfertaElo2 {
    empresa: Empresa;
    setor: SetorEmpresa;
    estoqueInicial: number;
    estoqueRestante: number;
    precoVenda: number;
    baseSemImposto: number;
    imposto: number;
  }

  // Elo 3 buyers: Mercado companies + autonomous Comerciantes
  const lojasEmpresas = empresasAtivas.filter((e) => e.ativa && vivosById.has(e.donoId) && e.setor === 'mercado');
  const lojistasAutonomos = vivos.filter(
    (c) => c.profissao === 'comerciante' && c.empresaId === null && c.cargo === 'Autônomo' && c.idadeDias >= 16 * 365
  );
  const numVendedoresVarejo = Math.max(1, lojasEmpresas.length + lojistasAutonomos.length);
  const demandaPorLojaDia = vivos.length / numVendedoresVarejo;

  const ofertasPadarias: OfertaElo2[] = [];
  const ofertasFabricas: OfertaElo2[] = [];
  const ofertasLuxo: OfertaElo2[] = [];

  for (const emp of empresasElo2) {
    if (emp.estoqueProduto < 1) continue;
    // Padaria já inclui folha e pró-labore em custoMaoObraUnit; soma só juros e custoAdminMensal
    const custoOferta =
      emp.setor === 'padaria'
        ? emp.custoUnitario +
          custoFixoPorUnidade(
            estado,
            emp,
            Math.max(emp.vendasMediaDia ?? 0, 0.5 * demandaPorLojaDia, 1),
            vivosById,
            false
          )
        : emp.custoUnitario;
    const calc = calcularPrecoComImposto(custoOferta, emp.margemLucro, aliquotaAtacado(estado));
    const entry: OfertaElo2 = {
      empresa: emp,
      setor: emp.setor,
      estoqueInicial: Math.floor(emp.estoqueProduto),
      estoqueRestante: Math.floor(emp.estoqueProduto),
      ...calc,
    };
    if (emp.setor === 'padaria') ofertasPadarias.push(entry);
    else if (emp.setor === 'fabrica' || emp.setor === 'marcenaria') ofertasFabricas.push(entry);
    else ofertasLuxo.push(entry);
  }

  ofertasPadarias.sort((a, b) => a.precoVenda - b.precoVenda);
  ofertasFabricas.sort((a, b) => a.precoVenda - b.precoVenda);
  ofertasLuxo.sort((a, b) => a.precoVenda - b.precoVenda);

  let somaAtacadoValor = 0;
  let somaAtacadoUn = 0;

  // Order Food from Padarias
  const demandaRealPorMercado =
    vivos.length / Math.max(1, lojasEmpresas.length + lojistasAutonomos.length * 0.25);
  for (const loja of lojasEmpresas) {
    // Evita escassez artificial na prateleira quando há comerciantes autônomos inativos e padarias cheias
    const basePedido = Math.max(demandaRealPorMercado, loja.vendasMediaDia ?? 0);
    const fatorReposicao = loja.encalheDias === 0 && loja.estoqueProduto < 2 ? 1.85 : 1.45;
    const alvoPrateleira = Math.max(16, Math.round(basePedido * fatorReposicao * infraFator));
    const precisaComida = Math.max(0, Math.floor(alvoPrateleira - loja.estoqueProduto - emTransitoDe(loja, 'estoqueProduto') * 0.5));
    // Sob congelamento, repor no prejuízo é uma decisão do dono: aceita hoje com chance = viabilidade
    const lojaAceitaPrejuizo = aleatorio() < viabilidadeCongelamento;
    // If shelves are already backed up, merchant stops ordering from factories/bakeries!
    if (precisaComida > 0) {
      let comprouAtacado = 0;
      const tetoPortoLoja = Math.floor(alvoPrateleira * 0.5);
      let portoNoEstoque = (loja.estoqueComidaPorto ?? 0) + emTransitoPorto(estado, loja, 'estoqueProduto');
      for (let k = 0; k < precisaComida; k++) {
        const menorCom = ofertasPadarias.reduce((m, o) => (o.estoqueRestante >= 1 && o.precoVenda < m ? o.precoVenda : m), Infinity);
        if (menorCom < Infinity) garantirCaixa(estado, loja, menorCom);
        const haPaoPadaria = ofertasPadarias.some(
          (x) => !x.empresa.porto && x.estoqueRestante >= 1 && loja.caixa >= x.precoVenda
        );
        const of = ofertasPadarias.find((o) => {
          if (o.estoqueRestante < 1 || loja.caixa < o.precoVenda) return false;
          if (o.empresa.porto && portoNoEstoque >= tetoPortoLoja && haPaoPadaria) return false;
          // Custo real dessa unidade na prateleira (manuseio + margem mínima + imposto do varejo)
          const manuseioLoja = (0.38 / R.economia.fatorProdutividadeComida) * indiceMonetario;
          const custoNaPrateleira = (o.precoVenda + manuseioLoja) * 1.02 * (1 + aliquotaVarejo);
          if (
            estado.congelamentoAtivo &&
            custoNaPrateleira > estado.precoTeto &&
            (!lojaAceitaPrejuizo || loja.caixa < o.precoVenda * 5)
          )
            return false;
          return true;
        });
        if (!of) break;

        loja.caixa -= of.precoVenda;
        loja.custoInsumoCiclo = (loja.custoInsumoCiclo ?? 0) + of.precoVenda;
        const custoComManuseio = of.precoVenda + (0.38 / R.economia.fatorProdutividadeComida) * indiceMonetario;
        loja.custoUnitario = atualizarCustoMedio(loja.estoqueProduto, loja.custoUnitario, 1, custoComManuseio);
        enviarCarga(estado, 'comida', 1, of.empresa.x, of.empresa.y, loja, 'estoqueProduto', of.empresa.id);
        if (of.empresa.porto) portoNoEstoque += 1;

        of.empresa.caixa += of.baseSemImposto;
        of.empresa.receitaCiclo += of.baseSemImposto;
        of.empresa.estoqueProduto = Math.max(0, of.empresa.estoqueProduto - 1);
        of.empresa.vendasDia += 1;
        of.estoqueRestante -= 1;

        receberImposto(estado, 'consumo', of.imposto);
        somaAtacadoValor += of.precoVenda;
        somaAtacadoUn += 1;
        comprouAtacado += 1;

        if (comprouAtacado === 1 && estado.rotasComerciais.filter((r) => r.tipo === 'b2b_atacado').length < 7) {
          estado.rotasComerciais.push({
            fromX: of.empresa.x,
            fromY: of.empresa.y,
            toX: loja.x,
            toY: loja.y,
            tipo: 'b2b_atacado',
          });
        }
      }
      const donoLoja = vivosById.get(loja.donoId);
      if (donoLoja && comprouAtacado > 0) {
        donoLoja.ultimaAcao = `Comprou ${comprouAtacado} un. de comida no atacado para ${loja.nome}`;
        const ultimaOf = ofertasPadarias[0];
        if (ultimaOf) {
          donoLoja.targetX = ultimaOf.empresa.x;
          donoLoja.targetY = ultimaOf.empresa.y;
          donoLoja.foiAoMercadoHoje = true;
        }
      }
    }

    // Order Goods from Fábricas/Luxo (rotates across affordable suppliers so fabrica/marcenaria/luxo all turn stock)
    const alvoBens = Math.max(18, Math.round(demandaRealPorMercado * 0.85));
    const precisaBens = Math.max(0, Math.floor(alvoBens - loja.estoqueBens - emTransitoDe(loja, 'estoqueBens') * 0.5));
    const listaBens = [...ofertasFabricas, ...ofertasLuxo].sort(
      (a, b) => a.precoVenda - b.precoVenda + (aleatorio() - 0.5) * 0.9
    );
    if (precisaBens > 0) {
      const compradoPorEmp = new Map<number, number>();
      for (let k = 0; k < precisaBens; k++) {
        const menorBem = listaBens.reduce((m, o) => (o.estoqueRestante >= 1 && o.precoVenda < m ? o.precoVenda : m), Infinity);
        if (menorBem < Infinity) garantirCaixa(estado, loja, menorBem * 1.15);
        const candidatasBens = listaBens.filter((o) => o.estoqueRestante >= 1 && loja.caixa >= o.precoVenda * 1.15);
        candidatasBens.sort(
          (a, b) =>
            a.precoVenda * (1 + (compradoPorEmp.get(a.empresa.id) ?? 0) * 0.04) -
            b.precoVenda * (1 + (compradoPorEmp.get(b.empresa.id) ?? 0) * 0.04)
        );
        const of = candidatasBens[0];
        // Importa quando o bem de fora (com frete e tarifa) sai mais barato que o da fábrica local, ou não há fábrica
        if (podeImportar(estado, 'bens')) {
          const pImp = precoImportacao(estado, 'bens');
          garantirCaixa(estado, loja, pImp * 1.15);
          if ((!of || of.precoVenda > pImp) && loja.caixa >= pImp * 1.15) {
            loja.caixa -= pImp;
            loja.custoInsumoCiclo = (loja.custoInsumoCiclo ?? 0) + pImp;
            loja.custoUnitarioBens = atualizarCustoMedio(loja.estoqueBens, loja.custoUnitarioBens, 1, pImp);
            const portoImp = origemImportacao(estado, loja);
            enviarCarga(estado, 'bens', 1, portoImp.x, portoImp.y, loja, 'estoqueBens');
            registrarImportacao(estado, 'bens', pImp);
            continue;
          }
        }
        if (!of) break;
        compradoPorEmp.set(of.empresa.id, (compradoPorEmp.get(of.empresa.id) ?? 0) + 1);
        loja.caixa -= of.precoVenda;
        loja.custoInsumoCiclo = (loja.custoInsumoCiclo ?? 0) + of.precoVenda;
        loja.custoUnitarioBens = atualizarCustoMedio(loja.estoqueBens, loja.custoUnitarioBens, 1, of.precoVenda);
        enviarCarga(estado, 'bens', 1, of.empresa.x, of.empresa.y, loja, 'estoqueBens', of.empresa.id);

        of.empresa.caixa += of.baseSemImposto;
        of.empresa.receitaCiclo += of.baseSemImposto;
        of.empresa.estoqueProduto = Math.max(0, of.empresa.estoqueProduto - 1);
        of.empresa.vendasDia += 1;
        of.estoqueRestante -= 1;

        receberImposto(estado, 'consumo', of.imposto);
      }
    }
  }

  // Restaurantes enchem a despensa no atacado das padarias (chega de caminhão ou a pé)
  for (const rest of empresasAtivas) {
    if (!rest.ativa || rest.setor !== 'restaurante' || !vivosById.has(rest.donoId)) continue;
    const cozinheiros = rest.funcionariosIds.length + 1 - motoristasDe(rest).length;
    const alvoDespensa = Math.max(8, Math.round(cozinheiros * R.setores.atendimentosPorMembro.restaurante * 1.3));
    const falta = Math.max(0, Math.floor(alvoDespensa - rest.estoqueInsumo - emTransitoDe(rest, 'estoqueInsumo') * 0.5));
    for (let k = 0; k < falta; k++) {
      const menorRest = ofertasPadarias.reduce((m, o) => (o.estoqueRestante >= 1 && o.precoVenda < m ? o.precoVenda : m), Infinity);
      if (menorRest < Infinity) garantirCaixa(estado, rest, menorRest * 3);
      const of = ofertasPadarias.find((o) => o.estoqueRestante >= 1 && rest.caixa >= o.precoVenda * 3);
      if (!of) break;
      rest.caixa -= of.precoVenda;
      rest.custoInsumoCiclo = (rest.custoInsumoCiclo ?? 0) + of.precoVenda;
      rest.custoInsumoMedio = atualizarCustoMedio(rest.estoqueInsumo, rest.custoInsumoMedio, 1, of.precoVenda);
      enviarCarga(estado, 'comida', 1, of.empresa.x, of.empresa.y, rest, 'estoqueInsumo', of.empresa.id);
      of.empresa.caixa += of.baseSemImposto;
      of.empresa.receitaCiclo += of.baseSemImposto;
      of.empresa.estoqueProduto = Math.max(0, of.empresa.estoqueProduto - 1);
      of.empresa.vendasDia += 1;
      of.estoqueRestante -= 1;
      receberImposto(estado, 'consumo', of.imposto);
    }
  }

  for (const com of lojistasAutonomos) {
    const alvoComida = Math.max(6, Math.round(demandaPorLojaDia * 1.05));
    const precisa = Math.max(0, Math.floor(alvoComida - com.estoqueLojaComida - emTransitoDe(com, 'estoqueLojaComida') * 0.5));
    let comprouLoja = 0;
    const tetoPortoCom = Math.floor(alvoComida * 0.5);
    let portoNaBanca = (com.estoqueLojaComidaPorto ?? 0) + emTransitoPorto(estado, com, 'estoqueLojaComida');
    const bancaAceitaPrejuizo = aleatorio() < viabilidadeCongelamento;
    for (let k = 0; k < precisa; k++) {
      const of = ofertasPadarias.find((o) => {
        if (o.estoqueRestante < 1 || com.dinheiro < o.precoVenda + estado.precoMedioComida) return false;
        if (o.empresa.porto && portoNaBanca >= tetoPortoCom) return false;
        const custoNaPrateleira = (o.precoVenda + (0.34 / R.economia.fatorProdutividadeComida) * indiceMonetario) * 1.02 * (1 + aliquotaVarejo);
        if (
          estado.congelamentoAtivo &&
          custoNaPrateleira > estado.precoTeto &&
          (!bancaAceitaPrejuizo || com.dinheiro < o.precoVenda * 5)
        )
          return false;
        return true;
      });
      if (!of) break;

      com.dinheiro -= of.precoVenda;
      com.totalGasto += of.precoVenda;
      const custoComManuseio = of.precoVenda + (0.34 / R.economia.fatorProdutividadeComida) * indiceMonetario;
      com.custoLojaComida = atualizarCustoMedio(com.estoqueLojaComida, com.custoLojaComida, 1, custoComManuseio);
      enviarCarga(estado, 'comida', 1, of.empresa.x, of.empresa.y, com, 'estoqueLojaComida', of.empresa.id);
      if (of.empresa.porto) portoNaBanca += 1;

      of.empresa.caixa += of.baseSemImposto;
      of.empresa.receitaCiclo += of.baseSemImposto;
      of.empresa.estoqueProduto = Math.max(0, of.empresa.estoqueProduto - 1);
      of.empresa.vendasDia += 1;
      of.estoqueRestante -= 1;

      receberImposto(estado, 'consumo', of.imposto);
      somaAtacadoValor += of.precoVenda;
      somaAtacadoUn += 1;
      comprouLoja += 1;

      if (comprouLoja === 1 && estado.rotasComerciais.filter((r) => r.tipo === 'b2b_atacado').length < 7) {
        estado.rotasComerciais.push({
          fromX: of.empresa.x,
          fromY: of.empresa.y,
          toX: com.homeX,
          toY: com.homeY,
          tipo: 'b2b_atacado',
        });
      }
    }
    if (comprouLoja > 0) {
      com.ultimaAcao = `Abasteceu banca com ${comprouLoja} comida(s) do atacado`;
      com.foiAoMercadoHoje = true;
    }

    // Autonomous merchants also stock 1-2 manufactured goods
    if (com.estoqueLojaBens + emTransitoDe(com, 'estoqueLojaBens') < 3) {
      const ofB = ofertasFabricas.find(
        (o) => o.estoqueRestante >= 1 && com.dinheiro >= o.precoVenda + estado.precoMedioComida * 2
      );
      if (ofB) {
        com.dinheiro -= ofB.precoVenda;
        com.totalGasto += ofB.precoVenda;
        com.custoLojaBens = atualizarCustoMedio(com.estoqueLojaBens, com.custoLojaBens, 1, ofB.precoVenda);
        enviarCarga(estado, 'bens', 1, ofB.empresa.x, ofB.empresa.y, com, 'estoqueLojaBens', ofB.empresa.id);

        ofB.empresa.caixa += ofB.baseSemImposto;
        ofB.empresa.receitaCiclo += ofB.baseSemImposto;
        ofB.empresa.estoqueProduto = Math.max(0, ofB.empresa.estoqueProduto - 1);
        ofB.empresa.vendasDia += 1;
        ofB.estoqueRestante -= 1;

        receberImposto(estado, 'consumo', ofB.imposto);
      }
    }
  }

  // Caminhões levam o que foi comprado hoje (ou fica para ir a pé)
  if (freteAtivo(estado)) despacharCargas(estado, vivosById, indiceMonetario);
  // Rede elétrica: usinas geram, empresas e casas pagam a conta (o ganho vale a partir de amanhã)
  executarEnergia(estado, vivosById, indiceMonetario);

  // Exportação de bens manufaturados que sobraram nas fábricas e ateliês
  exportarSobras(
    estado,
    [...ofertasFabricas, ...ofertasLuxo],
    false
  );

  // Update Elo 2 profit margins & aggressive excess-stock markdowns (-10% to -20%)
  const maxMargemElo2 = Math.min(1.85, 0.75 + Math.max(0, indiceMonetario - 1) * 0.50);
  for (const of of [...ofertasPadarias, ...ofertasFabricas, ...ofertasLuxo]) {
    const emp = of.empresa;
    const vendido = of.estoqueInicial - of.estoqueRestante;
    const taxaVenda = vendido / Math.max(1, of.estoqueInicial);
    const membrosCount = emp.funcionariosIds.length + 1;
    if (of.estoqueRestante === 0 && vendido > 0) {
      emp.margemLucro = Number(
        Math.min(maxMargemElo2, emp.margemLucro + (indiceMonetario > 1.15 ? 0.055 : 0.035)).toFixed(3)
      );
      emp.encalheDias = Math.max(0, emp.encalheDias - 1);
    } else if (taxaVenda >= 0.52) {
      emp.encalheDias = Math.max(0, emp.encalheDias - 1);
    } else if (of.estoqueRestante >= Math.max(8, membrosCount * 4) && taxaVenda < 0.45) {
      // Unsold excess wholesale stock -> cut margin aggressively (-10% to -20% price drop)
      const corte = 0.10 + Math.min(0.10, (1 - taxaVenda) * 0.12);
      emp.margemLucro = Number(Math.max(0.08, (1 + emp.margemLucro) * (1 - corte) - 1).toFixed(3));
      if (of.estoqueRestante >= membrosCount * 3 && taxaVenda < 0.45) {
        emp.encalheDias += 1;
        const custoReposicaoPad = Math.max(
          (2.95 / R.economia.fatorProdutividadeComida) * indiceMonetario,
          (emp.custoInsumoMedio || (1.75 / R.economia.fatorProdutividadeComida) * indiceMonetario) + (1.45 / R.economia.fatorProdutividadeComida) * indiceMonetario
        );
        if (emp.setor === 'padaria' && emp.custoUnitario > custoReposicaoPad * 1.15) {
          emp.custoUnitario = Number((emp.custoUnitario * 0.88 + custoReposicaoPad * 0.12).toFixed(2));
        }
      }
    }
  }

  // 6. B2C RETAIL MARKET (Elo 3 -> População Final na Praça Central)
  interface VendedorVarejo {
    agente: Cidadao;
    empresa: Empresa | null;
    x: number;
    y: number;
    estoqueInicial: number;
    estoqueRestante: number;
    precoVenda: number;
    baseSemImposto: number;
    imposto: number;
  }

  // Seguradora (rotina diária): paga seguro-desemprego ANTES das compras de comida e cobre reparos residenciais
  executarSeguradoraDiario(estado, vivos, vivosById);
  // Vigilância Privada: contratos de ronda e taxa de vigilância de rua enquanto não há polícia estatal
  executarVigilanciaPrivada(estado, vivos, vivosById);
  // Clínica e Farmácia: plano de saúde barato + venda diária de remédios
  executarClinicaFarmacia(estado, vivos, vivosById);

  const vendedoresVarejo: VendedorVarejo[] = [];

  for (const loja of lojasEmpresas) {
    if (loja.estoqueProduto < 1) continue;
    const dono = vivosById.get(loja.donoId);
    if (!dono) continue;
    // Rateio competitivo de custo fixo: evita espiral de custo-mais-margem quando a loja tem equipe ociosa
    // ou movimento dividido entre muitos mercados, e divide a estrutura com a venda de bens manufaturados.
    const vendasNormaisLoja = Math.max(loja.vendasMediaDia ?? 0, demandaPorLojaDia, 18);
    const pesoComida = loja.estoqueBens >= 1 ? 0.65 : 0.85;
    const custoFixoBruto =
      custoFixoPorUnidade(estado, loja, vendasNormaisLoja, vivosById, true) * pesoComida;
    const custoFixoAlocado = Math.min(custoFixoBruto, Math.max(0.35, loja.custoUnitario * 0.55));
    const custoTotalLoja = loja.custoUnitario + custoFixoAlocado;
    const calc = calcularPrecoComImposto(custoTotalLoja, loja.margemLucro, estado.aliquotaImposto);
    const precoFinal = estado.congelamentoAtivo ? Math.min(calc.precoVenda, estado.precoTeto) : calc.precoVenda;
    const taxa = Math.max(0, estado.aliquotaImposto / 100);
    const baseFinal = precoFinal / (1 + taxa);
    const impFinal = precoFinal - baseFinal;

    vendedoresVarejo.push({
      agente: dono,
      empresa: loja,
      x: loja.x,
      y: loja.y,
      estoqueInicial: Math.floor(loja.estoqueProduto),
      estoqueRestante: Math.floor(loja.estoqueProduto),
      precoVenda: Number(precoFinal.toFixed(2)),
      baseSemImposto: baseFinal,
      imposto: impFinal,
    });
  }

  for (const com of lojistasAutonomos) {
    if (com.estoqueLojaComida < 1) continue;
    const calc = calcularPrecoComImposto(com.custoLojaComida, com.margemLucro, estado.aliquotaImposto);
    const precoFinal = estado.congelamentoAtivo ? Math.min(calc.precoVenda, estado.precoTeto) : calc.precoVenda;
    const taxa = Math.max(0, estado.aliquotaImposto / 100);
    const baseFinal = precoFinal / (1 + taxa);
    const impFinal = precoFinal - baseFinal;

    vendedoresVarejo.push({
      agente: com,
      empresa: null,
      x: com.homeX,
      y: com.homeY,
      estoqueInicial: Math.floor(com.estoqueLojaComida),
      estoqueRestante: Math.floor(com.estoqueLojaComida),
      precoVenda: Number(precoFinal.toFixed(2)),
      baseSemImposto: baseFinal,
      imposto: impFinal,
    });
  }

  // Emergency direct farm-gate fallback ONLY if total retail food supply is zero and bakeries/stores are out
  if (vendedoresVarejo.length === 0 && padariasAtivas.length === 0) {
    for (const c of vivos) {
      if (c.profissao === 'fazendeiro' && c.graos >= 2) {
        const calc = calcularPrecoComImposto(c.custoUnitario, c.margemLucro, estado.aliquotaImposto);
        const precoFinal = estado.congelamentoAtivo ? Math.min(calc.precoVenda, estado.precoTeto) : calc.precoVenda;
        const taxa = Math.max(0, estado.aliquotaImposto / 100);
        const baseFinal = precoFinal / (1 + taxa);
        vendedoresVarejo.push({
          agente: c,
          empresa: null,
          x: 0.5,
          y: 0.5,
          estoqueInicial: Math.floor(c.graos - 1),
          estoqueRestante: Math.floor(c.graos - 1),
          precoVenda: Number(precoFinal.toFixed(2)),
          baseSemImposto: baseFinal,
          imposto: precoFinal - baseFinal,
        });
      }
    }
  }

  vendedoresVarejo.sort((a, b) => a.precoVenda - b.precoVenda);

  const compradores: { agente: Cidadao; desejado: number; comprou: number; lojaX?: number; lojaY?: number; lojaNome?: string }[] = [];
  for (const c of vivos) {
    if (c.comida < 1) {
      // Autonomous farmers holding home grain and low cash eat from their own harvest rather than queuing broke
      if (
        c.profissao === 'fazendeiro' &&
        c.empresaId === null &&
        c.graos >= 2 &&
        c.dinheiro < estado.precoMedioComida * 1.25
      ) {
        c.graos -= 1;
        c.comida += 1;
        c.ultimaAcao = 'Consumiu grãos da própria colheita';
        // Autoconsumo entra no orçamento pelo preço do grão (como a despesa não monetária da POF/IBGE)
        registrarGasto(estado, 'comida', estado.precoMedioGraos > 0 ? estado.precoMedioGraos : estado.precoMedioComida);
        continue;
      }
      const querBuffer = estado.congelamentoAtivo && c.dinheiro > estado.precoTeto * 2.5 ? 2 : 1;
      compradores.push({ agente: c, desejado: querBuffer, comprou: 0 });
      c.foiAoMercadoHoje = true;
    }
  }

  for (let i = compradores.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [compradores[i], compradores[j]] = [compradores[j], compradores[i]];
  }

  let totalValorNegociado = 0;
  let totalUnidadesNegociadas = 0;

  /** Lado do vendedor de uma venda de varejo: recebe a base, o governo recebe o imposto, sai 1 unidade. */
  const registrarVendaVarejo = (vend: VendedorVarejo): void => {
    if (vend.empresa) {
      const estAntes = vend.empresa.estoqueProduto;
      vend.empresa.caixa += vend.baseSemImposto;
      vend.empresa.receitaCiclo += vend.baseSemImposto;
      vend.empresa.estoqueProduto = Math.max(0, vend.empresa.estoqueProduto - 1);
      if ((vend.empresa.estoqueComidaPorto ?? 0) > 0 && estAntes > 0) {
        const baixaPorto = Math.min(vend.empresa.estoqueComidaPorto!, vend.empresa.estoqueComidaPorto! / estAntes);
        vend.empresa.estoqueComidaPorto = Math.max(0, vend.empresa.estoqueComidaPorto! - baixaPorto);
      }
      vend.empresa.vendasDia += 1;
    } else {
      vend.agente.dinheiro += vend.baseSemImposto;
      vend.agente.totalGanho += vend.baseSemImposto;
      vend.agente.rendaAutonomaCiclo += vend.baseSemImposto;
      if (vend.agente.profissao === 'comerciante') {
        const estAntes = vend.agente.estoqueLojaComida;
        vend.agente.estoqueLojaComida = Math.max(0, vend.agente.estoqueLojaComida - 1);
        if ((vend.agente.estoqueLojaComidaPorto ?? 0) > 0 && estAntes > 0) {
          const baixaPorto = Math.min(vend.agente.estoqueLojaComidaPorto!, vend.agente.estoqueLojaComidaPorto! / estAntes);
          vend.agente.estoqueLojaComidaPorto = Math.max(0, vend.agente.estoqueLojaComidaPorto! - baixaPorto);
        }
      } else {
        vend.agente.graos = Math.max(0, vend.agente.graos - 1);
      }
    }
    vend.agente.vendasRealizadas += 1;
    vend.agente.vendeuHoje += 1;
    vend.estoqueRestante -= 1;
    receberImposto(estado, 'consumo', vend.imposto);
    totalValorNegociado += vend.precoVenda;
    totalUnidadesNegociadas += 1;
  };

  // Retail clearing: buyers bid based on wallet cash (real inflation when money is printed!)
  for (let pass = 0; pass < 2; pass++) {
    for (const comp of compradores) {
      if (pass === 0 && comp.comprou >= 1) continue;
      if (pass === 1 && comp.comprou >= comp.desejado) continue;

      const c = comp.agente;
      if (c.comida >= R.familias.maxEstoqueComida) continue;

      const fatorCarteira = c.diasSemComer >= 2 ? R.familias.lanceComida.doisDiasSemComer : c.diasSemComer >= 1 ? R.familias.lanceComida.umDiaSemComer : R.familias.lanceComida.alimentado;
      const limiteLance = estado.congelamentoAtivo
        ? Math.min(estado.precoTeto, c.dinheiro)
        : Math.max(c.preco_aceitavel, c.dinheiro * fatorCarteira);

      const vend = vendedoresVarejo.find(
        (v) => v.estoqueRestante >= 1 && v.precoVenda <= limiteLance && c.dinheiro >= v.precoVenda
      );

      if (vend) {
        const preco = vend.precoVenda;
        // Subsídio da comida: o Estado paga parte do preço (enquanto houver caixa)
        const subsPct = fiscalAvancado(estado)?.subsidioComidaPct ?? 0;
        const subsidio = subsPct > 0 && estado.caixaGoverno > preco ? preco * (subsPct / 100) : 0;
        if (subsidio > 0) {
          estado.caixaGoverno -= subsidio;
          registrarFiscal(estado, 'subsidioComida', subsidio, false);
        }
        c.dinheiro -= preco - subsidio;
        c.totalGasto += preco - subsidio;
        registrarGasto(estado, 'comida', preco - subsidio);
        c.comprasRealizadas += 1;
        c.comida += 1;
        c.comprouHoje = true;
        c.preco_aceitavel =
          preco > c.preco_aceitavel
            ? Number(preco.toFixed(2))
            : Number((c.preco_aceitavel * 0.78 + preco * 0.22).toFixed(2));

        registrarVendaVarejo(vend);

        comp.comprou += 1;
        comp.lojaX = vend.x;
        comp.lojaY = vend.y;
        comp.lojaNome = vend.empresa ? vend.empresa.nome : `banca de ${vend.agente.nome.split(' ')[0]}`;

        if (estado.rotasComerciais.filter((r) => r.tipo === 'b2c_varejo').length < 8 && aleatorio() < 0.35) {
          estado.rotasComerciais.push({
            fromX: vend.x,
            fromY: vend.y,
            toX: c.homeX,
            toY: c.homeY,
            tipo: 'b2c_varejo',
          });
        }
      }
    }
  }

  // MERCADO NEGRO: sob congelamento, quem não achou comida na loja compra por fora direto das padarias,
  // acima do teto e sem imposto. A fiscalização pega uma parte e multa a padaria.
  estado.vendasMercadoNegroDia = 0;
  if (estado.congelamentoAtivo) {
    const padariasComEstoque = empresasElo2.filter((e) => e.setor === 'padaria' && e.estoqueProduto >= 1);
    // preço do mercado negro: custo real de reposição + prêmio de risco de 40% (nunca abaixo de 25% acima do teto)
    const precoNegro = Number(
      Math.max(estado.custoReposicaoVarejo * R.governo.mercadoNegro.premioSobreCusto, estado.precoTeto * R.governo.mercadoNegro.minimoSobreTeto).toFixed(2)
    );
    const vendidoPorPadaria = new Map<number, number>();
    let qtdNegro = 0;
    for (const comp of compradores) {
      if (comp.comprou > 0) continue;
      const pad = padariasComEstoque.find((e) => e.estoqueProduto >= 1);
      if (!pad) break;
      const c = comp.agente;
      const fatorCarteira = c.diasSemComer >= 2 ? R.governo.mercadoNegro.lanceDoisDiasSemComer : c.diasSemComer >= 1 ? R.governo.mercadoNegro.lanceUmDiaSemComer : R.governo.mercadoNegro.lanceAlimentado;
      const aceita = Math.max(c.preco_aceitavel * R.governo.mercadoNegro.aceitaSobrePrecoHabitual, c.dinheiro * fatorCarteira);
      if (c.dinheiro < precoNegro || precoNegro > aceita) continue;
      c.dinheiro -= precoNegro;
      c.totalGasto += precoNegro;
      registrarGasto(estado, 'comida', precoNegro);
      c.comida += 1;
      c.comprouHoje = true;
      c.ultimaAcao = `Comprou comida no mercado negro ($${precoNegro.toFixed(2)})`;
      comp.comprou = 1;
      pad.caixa += precoNegro;
      pad.receitaCiclo += precoNegro;
      pad.estoqueProduto -= 1;
      pad.vendasDia += 1;
      vendidoPorPadaria.set(pad.id, (vendidoPorPadaria.get(pad.id) ?? 0) + precoNegro);
      qtdNegro += 1;
    }
    for (const [id, valor] of vendidoPorPadaria) {
      const pad = empresasById.get(id);
      if (!pad || aleatorio() >= R.governo.mercadoNegro.chanceFiscalizacao) continue;
      const multa = Math.min(Math.max(0, pad.caixa), valor * R.governo.mercadoNegro.multaSobreVenda);
      pad.caixa -= multa;
      receberImposto(estado, 'multas', multa);
      estado.totalMultasMercadoNegro += multa;
      if (multa >= 5) {
        adicionarLog(
          estado,
          'mercado',
          `Dia ${estado.dia}: Fiscalização flagrou ${pad.nome} vendendo acima do teto — multa de $${multa.toFixed(0)}.`
        );
      }
    }
    estado.vendasMercadoNegroDia = qtdNegro;
    if (qtdNegro > 0) estado.precoMercadoNegro = precoNegro;
    if (qtdNegro >= 3 && estado.dia - estado.ultimoDiaLogMercadoNegro >= 15) {
      estado.ultimoDiaLogMercadoNegro = estado.dia;
      adicionarLog(
        estado,
        'mercado',
        `Dia ${estado.dia}: Mercado negro — ${qtdNegro} pessoa(s) compraram comida por fora a $${precoNegro.toFixed(2)} (teto oficial $${estado.precoTeto.toFixed(2)}).`
      );
    }
  } else {
    estado.precoMercadoNegro = 0;
  }

  let compradoresSemComida = 0;
  for (const comp of compradores) {
    const c = comp.agente;
    if (comp.comprou === 0) {
      compradoresSemComida += 1;
      const tetoLanceIndiv = Math.max(12 * indiceMonetario * fatorCascataAtual, c.dinheiro * 0.65);
      c.preco_aceitavel = Number(
        Math.min(tetoLanceIndiv, Math.max(c.preco_aceitavel * 1.08, c.dinheiro * 0.40)).toFixed(2)
      );
      c.ultimaAcao = `Não conseguiu comprar na loja · teto $${c.preco_aceitavel.toFixed(2)}`;
    } else {
      c.ultimaAcao = `Comprou ${comp.comprou} comida(s) ${comp.lojaNome ? `em ${comp.lojaNome}` : 'na loja'}`;
      if (comp.lojaX !== undefined && comp.lojaY !== undefined) {
        c.targetX = comp.lojaX;
        c.targetY = comp.lojaY;
        c.compraLoja = { x: comp.lojaX, y: comp.lojaY, nome: comp.lojaNome ?? 'loja' };
      }
    }
  }

  // Update Elo 3 margins dynamically: excess shelf stock triggers aggressive -10% to -20% markdown!
  const maxMargemElo3 = Math.min(1.60, 0.50 + Math.max(0, indiceMonetario - 1) * 0.45);
  const mediaLance =
    compradores.length > 0
      ? compradores.reduce((s, cp) => s + Math.max(cp.agente.preco_aceitavel, cp.agente.dinheiro * 0.30), 0) /
        compradores.length
      : estado.precoMedioComida;
  const custoReposicaoVarejo = Math.max(
    (3.50 / R.economia.fatorProdutividadeComida) * indiceMonetario,
    estado.precoMedioAtacado || (3.65 / R.economia.fatorProdutividadeComida) * indiceMonetario
  );

  for (const v of vendedoresVarejo) {
    const vendido = v.estoqueInicial - v.estoqueRestante;
    const taxaVenda = vendido / Math.max(1, v.estoqueInicial);
    if (v.estoqueRestante === 0 && v.estoqueInicial > 0) {
      const gapLance = mediaLance > v.precoVenda * 1.15 ? 0.09 : 0.04;
      const boost = indiceMonetario > 1.15 ? Math.max(0.08, gapLance) : gapLance;
      if (v.empresa) {
        v.empresa.margemLucro = Number(Math.min(maxMargemElo3, v.empresa.margemLucro + boost).toFixed(3));
        v.empresa.encalheDias = Math.max(0, v.empresa.encalheDias - 1);
      } else {
        v.agente.margemLucro = Number(Math.min(maxMargemElo3, v.agente.margemLucro + boost).toFixed(3));
        v.agente.ultimaAcao = `Esgotou prateleira (${v.estoqueInicial} un.)`;
      }
    } else if (taxaVenda >= 0.55) {
      // Healthy turnover: if buyers have higher post-print bids, adjust margin up smoothly toward monetary plateau
      if (mediaLance > v.precoVenda * 1.25 && indiceMonetario > 1.12) {
        const ajMon = 0.04;
        if (v.empresa) {
          v.empresa.margemLucro = Number(Math.min(maxMargemElo3, v.empresa.margemLucro + ajMon).toFixed(3));
        } else {
          v.agente.margemLucro = Number(Math.min(maxMargemElo3, v.agente.margemLucro + ajMon).toFixed(3));
        }
      }
      if (v.empresa) v.empresa.encalheDias = Math.max(0, v.empresa.encalheDias - 1);
    } else if (v.estoqueRestante >= 8 && taxaVenda < 0.45) {
      // Excess stock on shelf -> aggressive -10% to -20% price drop before spoilage!
      const corte = 0.10 + Math.min(0.10, (1 - taxaVenda) * 0.12);
      if (v.empresa) {
        v.empresa.margemLucro = Number(
          Math.max(0.08, (1 + v.empresa.margemLucro) * (1 - corte) - 1).toFixed(3)
        );
        if (v.estoqueRestante >= 4 && v.empresa.custoUnitario > custoReposicaoVarejo * 1.15) {
          v.empresa.custoUnitario = Number(
            (v.empresa.custoUnitario * 0.88 + custoReposicaoVarejo * 0.12).toFixed(2)
          );
        }
        if (v.estoqueRestante >= 6 && taxaVenda < 0.45) v.empresa.encalheDias += 1;
      } else {
        v.agente.margemLucro = Number(
          Math.max(0.08, (1 + v.agente.margemLucro) * (1 - corte) - 1).toFixed(3)
        );
        if (v.agente.profissao === 'comerciante' && v.agente.custoLojaComida > custoReposicaoVarejo * 1.15) {
          v.agente.custoLojaComida = Number(
            (v.agente.custoLojaComida * 0.88 + custoReposicaoVarejo * 0.12).toFixed(2)
          );
        }
        v.agente.ultimaAcao = `Queima de estoque (-${Math.round(corte * 100)}%) · ${v.estoqueRestante} un. a $${v.precoVenda.toFixed(2)}`;
      }
    }
  }

  // Average prices across the 3 tiers
  const avgPriceTemp =
    totalUnidadesNegociadas > 0
      ? totalValorNegociado / totalUnidadesNegociadas
      : vendedoresVarejo.length > 0
        ? vendedoresVarejo.reduce((s, v) => s + v.precoVenda, 0) / vendedoresVarejo.length
        : estado.precoMedioComida;

  const avgGraosTemp =
    somaGraosUn > 0
      ? somaGraosValor / somaGraosUn
      : ofertasGraos.length > 0
        ? ofertasGraos.reduce((s, o) => s + o.precoVenda, 0) / ofertasGraos.length
        : estado.precoMedioGraos;

  const avgAtacadoTemp =
    somaAtacadoUn > 0
      ? somaAtacadoValor / somaAtacadoUn
      : ofertasPadarias.length > 0
        ? ofertasPadarias.reduce((s, o) => s + o.precoVenda, 0) / ofertasPadarias.length
        : estado.precoMedioAtacado;

  estado.precoMedioGraos = Number(avgGraosTemp.toFixed(2));
  estado.precoMedioAtacado = Number(avgAtacadoTemp.toFixed(2));

  // Retail B2C Goods (Elo 3 sells factory/luxury goods to citizens)
  const vendedoresBens: {
    agente: Cidadao;
    empresa: Empresa | null;
    estoqueRestante: number;
    precoVenda: number;
    baseSemImposto: number;
    imposto: number;
  }[] = [];

  for (const loja of lojasEmpresas) {
    if (loja.estoqueBens < 1) continue;
    const dono = vivosById.get(loja.donoId);
    if (!dono) continue;
    const calc = calcularPrecoComImposto(loja.custoUnitarioBens, loja.margemLucro, estado.aliquotaImposto);
    vendedoresBens.push({
      agente: dono,
      empresa: loja,
      estoqueRestante: Math.floor(loja.estoqueBens),
      ...calc,
    });
  }
  for (const com of lojistasAutonomos) {
    if (com.estoqueLojaBens < 1) continue;
    const calc = calcularPrecoComImposto(com.custoLojaBens, com.margemLucro, estado.aliquotaImposto);
    vendedoresBens.push({
      agente: com,
      empresa: null,
      estoqueRestante: Math.floor(com.estoqueLojaBens),
      ...calc,
    });
  }
  vendedoresBens.sort((a, b) => a.precoVenda - b.precoVenda);

  const diasAtePagamento = estado.dia % 30 === 0 ? 1 : 30 - (estado.dia % 30);
  const taxaImposto = Math.max(0, estado.aliquotaImposto / 100);

  for (const c of vivos) {
    if (vendedoresBens.length === 0) break;
    if (c.idadeDias < 16 * 365) continue;
    const diasReserva = c.empresaId !== null ? Math.min(10, diasAtePagamento + 2) : 3.0;
    const reservaComida = avgPriceTemp * diasReserva;
    // Utilidade marginal: só compra quem precisa (barra de bens baixa) e ainda tem orçamento no mês
    const necB = c.necBens ?? 60;
    const orcRest = (c.orcBensMes ?? 0) - (c.gastoBensMes ?? 0);
    if (necB >= R.familias.barraBensSemCompra || orcRest <= 0) continue;
    if (aleatorio() > ((100 - necB) / 100) * R.familias.vontadeComprarBens) continue;

    const vb = vendedoresBens.find(
      (v) =>
        v.estoqueRestante >= 1 &&
        v.precoVenda <= orcRest * R.familias.estouroOrcamentoBens &&
        c.dinheiro > reservaComida + v.precoVenda * 1.1
    );
    if (vb) {
      c.dinheiro -= vb.precoVenda;
      c.totalGasto += vb.precoVenda;
      c.gastoBensMes = (c.gastoBensMes ?? 0) + vb.precoVenda;
      c.necBens = Math.min(100, necB + R.familias.ganhoBem);
      registrarGasto(estado, 'bens', vb.precoVenda);
      if (vb.empresa) {
        vb.empresa.caixa += vb.baseSemImposto;
        vb.empresa.receitaCiclo += vb.baseSemImposto;
        vb.empresa.estoqueBens = Math.max(0, vb.empresa.estoqueBens - 1);
        vb.empresa.vendasDia += 1;
      } else {
        vb.agente.dinheiro += vb.baseSemImposto;
        vb.agente.totalGanho += vb.baseSemImposto;
        vb.agente.rendaAutonomaCiclo += vb.baseSemImposto;
        vb.agente.estoqueLojaBens = Math.max(0, vb.agente.estoqueLojaBens - 1);
      }
      vb.estoqueRestante -= 1;
      receberImposto(estado, 'consumo', vb.imposto);
    }
  }

  // Independent artisans sell local services/repairs directly
  const artesaosAutonomos = vivos.filter(
    (c) =>
      c.profissao === 'artesao' &&
      c.empresaId === null &&
      c.cargo === 'Autônomo' &&
      c.idadeDias >= 16 * 365
  );
  const potenciaisClientes = vivos
    .filter((c) => {
      if (c.idadeDias < 16 * 365) return false;
      const dRes = c.empresaId !== null ? Math.min(24, diasAtePagamento + 2) : 3.0;
      // Contrata conserto quem precisa (casa abaixo do conforto que ela permite) e tem orçamento de moradia,
      // ou serviço pessoal com o orçamento da camada 4
      const querCasa = (c.necMoradia ?? 60) < (c.tetoMoradia ?? 60) - 5 && (c.orcServMes ?? 0) - (c.gastoServMes ?? 0) >= 2;
      const querLuxo = (c.orcLuxoMes ?? 0) - (c.gastoLuxoMes ?? 0) >= 2;
      if (!querCasa && !querLuxo) return false;
      return c.dinheiro > avgPriceTemp * dRes;
    })
    .sort((a, b) => b.dinheiro - a.dinheiro);

  executarServicosEmpresas(estado, empresasAtivas, vivosById, potenciaisClientes, artesaosAutonomos, avgPriceTemp, diasAtePagamento, taxaImposto, fDesloc);

  // Bloqueio de complexidade: onde já existe prestadora de serviços, o artesão autônomo só faz conserto na casa
  const haPrestadora = empresasAtivas.some((e) => e.ativa && e.setor === 'servicos');
  for (const art of artesaosAutonomos) {
    if (potenciaisClientes.length === 0) break;
    const topSlice = Math.max(1, Math.ceil(potenciaisClientes.length * 0.8));
    let contratadoHoje = false;

    for (let tent = 0; tent < 4; tent++) {
      const cli = potenciaisClientes[Math.floor(aleatorio() * topSlice)];
      if (!cli || cli.id === art.id) continue;
      const dResCli = cli.empresaId !== null ? Math.min(24, diasAtePagamento + 2) : 2.8;
      const reservaCli = avgPriceTemp * dResCli;
      const orcCasaRest = (cli.necMoradia ?? 60) < (cli.tetoMoradia ?? 60) - 5 ? (cli.orcServMes ?? 0) - (cli.gastoServMes ?? 0) : 0;
      const ehCasa = orcCasaRest >= 2;
      if (!ehCasa && haPrestadora) continue;
      const orcServRest = ehCasa ? orcCasaRest : (cli.orcLuxoMes ?? 0) - (cli.gastoLuxoMes ?? 0);
      if (orcServRest < 2) continue;
      const baseSrv = Math.min(
        cli.dinheiro * 0.12,
        art.preco_servico * (0.75 + art.habilidade / 170),
        orcServRest / (1 + taxaImposto)
      );
      const impSrv = baseSrv * taxaImposto;
      const totalSrv = baseSrv + impSrv;
      if (cli.dinheiro - totalSrv >= reservaCli && baseSrv >= 2.0) {
        cli.dinheiro -= totalSrv;
        cli.totalGasto += totalSrv;
        if (ehCasa) {
          cli.gastoServMes = (cli.gastoServMes ?? 0) + totalSrv;
          cli.necMoradia = Math.min(cli.tetoMoradia ?? 100, (cli.necMoradia ?? 60) + R.setores.ganhoConsertoArtesao);
          // Conserto e manutenção da casa entram como moradia no orçamento (como na POF)
          registrarGasto(estado, 'moradia', totalSrv);
        } else {
          cli.gastoLuxoMes = (cli.gastoLuxoMes ?? 0) + totalSrv;
          registrarGasto(estado, 'servicos', totalSrv);
        }
        art.dinheiro += baseSrv;
        art.totalGanho += baseSrv;
        art.rendaAutonomaCiclo += baseSrv;
        art.vendasRealizadas += 1;
        receberImposto(estado, 'consumo', impSrv);
        art.preco_servico = Number(
          Math.min(Math.max(40, precoRefNaoComida(avgPriceTemp) * 4), art.preco_servico * 1.03).toFixed(2)
        );
        if (!art.foiAoMercadoHoje) {
          art.foiAoMercadoHoje = true;
          art.ultimaAcao = `Serviço autônomo (+$${baseSrv.toFixed(2)})`;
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
  for (const emp of empresasAtivas) {
    const dono = vivosById.get(emp.donoId);
    if (!dono) continue;

    const saidas: number[] = [];
    for (const fid of emp.funcionariosIds) {
      const func = vivosById.get(fid);
      if (!func) continue;
      if (func.diasSemComer >= 1 && func.dinheiro < avgPriceTemp * 1.6) {
        garantirCaixa(estado, emp, avgPriceTemp * 3.0);
        const vale = Math.min(avgPriceTemp * 3.0, func.salarioMensal * 0.25, emp.caixa * 0.45);
        if (vale >= avgPriceTemp && emp.caixa >= vale) {
          emp.caixa -= vale;
          func.dinheiro += vale;
          func.totalGanho += vale;
          func.adiantamentoCiclo += vale;
          func.ultimaAcao = `Recebeu vale emergencial de $${vale.toFixed(0)} de ${emp.nome}`;
        } else if (func.diasSemComer >= 2) {
          const salFuncAntes = func.salarioMensal;
          saidas.push(fid);
          func.empresaId = null;
          func.adiantamentoCiclo = 0;
          func.salarioMensal = 0;
          if (vagasTerra > 0) {
            vagasTerra -= 1;
            func.cargo = 'Autônomo';
            func.profissao = 'fazendeiro';
            func.aparencia = gerarAparenciaUnica('fazendeiro');
            const nc = posFazenda(func.id, vivos.length, estado);
            func.homeX = nc.x;
            func.homeY = nc.y;
            func.ultimaAcao = `Deixou ${emp.nome} sem caixa para subsistência`;
            contarFechamento(estado, 'SAIDA_sem_caixa_subsistencia');
          } else {
            func.cargo = 'Desempregado';
            func.diasDesempregado = 0;
            func.ultimaAcao = `Deixou ${emp.nome} sem caixa e foi procurar outro emprego`;
            if (emp.setor !== 'seguradora') {
              acionarSeguroDesemprego(estado, func, salFuncAntes, `Deixou ${emp.nome} sem caixa`);
            }
          }
        }
      }
    }
    if (saidas.length > 0) {
      const setS = new Set(saidas);
      emp.funcionariosIds = emp.funcionariosIds.filter((id) => !setS.has(id));
    }

    if (dono.diasSemComer >= 1 && dono.dinheiro < avgPriceTemp * 1.6) {
      if (emp.setor === 'banco' && emp.caixa < avgPriceTemp * 3.0) {
        sacarCapitalProprioBanco(estado, emp, avgPriceTemp * 3.0 - emp.caixa);
      }
      if (emp.setor !== 'banco') garantirCaixa(estado, emp, avgPriceTemp * 3.0);
      if (emp.estoqueProduto >= 1 && (emp.setor === 'padaria' || emp.setor === 'mercado')) {
        // Bakery/store owners eat 1 unit from their own inventory rather than shutting down while holding stock
        emp.estoqueProduto -= 1;
        dono.comida += 1;
      } else if (emp.caixa >= avgPriceTemp * 1.0 && (emp.caixa >= avgPriceTemp * 2.0 || dono.diasSemComer >= 2)) {
        // O dono nunca passa fome enquanto a empresa tem caixa: saca o suficiente para comer (mais do que metade, se preciso)
        const proVale = Math.min(avgPriceTemp * 3.0, emp.caixa * (emp.caixa >= avgPriceTemp * 2.0 ? 0.5 : 0.9));
        emp.caixa -= proVale;
        dono.dinheiro += proVale;
        dono.totalGanho += proVale;
        dono.adiantamentoCiclo += proVale;
      } else if (emp.estatal && resgatarTesouro(estado, avgPriceTemp * 3.0)) {
        // empresa pública sem receita (linha de ônibus de graça): o Tesouro adianta o pró-labore do gestor
        const proVale = avgPriceTemp * 3.0;
        estado.caixaGoverno -= proVale;
        registrarFiscal(estado, 'aportesEstatais', proVale, false);
        dono.dinheiro += proVale;
        dono.totalGanho += proVale;
        dono.adiantamentoCiclo += proVale;
      } else if (dono.diasSemComer >= 2 && emp.setor === 'seguradora') {
        falirSeguradora(estado, vivosById, 'sem caixa operacional para manter as portas abertas');
      } else if (dono.diasSemComer >= 2 && emp.setor !== 'banco') {
        if (tentarResgateSeguradora(estado, emp, vivosById)) {
          const proVale = Math.min(avgPriceTemp * 3.0, emp.caixa * 0.25);
          if (proVale > 0) {
            emp.caixa -= proVale;
            dono.dinheiro += proVale;
            dono.totalGanho += proVale;
            dono.adiantamentoCiclo += proVale;
          }
          continue;
        }
        sacarSaldoEmpresa(estado, emp, emp.saldoBanco || 0);
        contarFechamento(estado, 'dono_sem_comer', emp);
        emp.ativa = false;
        estado.falencias += 1;
        if (emp.caixa > 0) {
          // Primeiro paga o banco (só até o valor da dívida); o resto é do dono
          const pagoBanco = Math.min(emp.caixa, emp.dividaBanco);
          estado.reservaBanco += pagoBanco;
          emp.dividaBanco -= pagoBanco;
          if (pagoBanco > 0) razaoDe(estado).amortizado += pagoBanco;
          const sobra = emp.caixa - pagoBanco;
          dono.dinheiro += sobra;
          dono.totalGanho += sobra;
          emp.caixa = 0;
        }
        if (emp.dividaBanco > 0) registrarCaloteBanco(estado, emp.dividaBanco);
        emp.dividaBanco = 0;
        const salDonoAntes = dono.salarioMensal;
        dono.empresaId = null;
        dono.adiantamentoCiclo = 0;
        dono.salarioMensal = 0;
        if (vagasTerra > 0) {
          vagasTerra -= 1;
          dono.cargo = 'Autônomo';
          dono.profissao = 'fazendeiro';
          dono.aparencia = gerarAparenciaUnica('fazendeiro');
          const ncd = posFazenda(dono.id, vivos.length, estado);
          dono.homeX = ncd.x;
          dono.homeY = ncd.y;
          dono.ultimaAcao = `Encerrou ${emp.nome} sem caixa e foi para subsistência`;
        } else {
          dono.cargo = 'Desempregado';
          dono.diasDesempregado = 0;
          dono.ultimaAcao = `Encerrou ${emp.nome} sem caixa e foi procurar emprego`;
          acionarSeguroDesemprego(estado, dono, salDonoAntes, `Encerrou ${emp.nome} sem caixa`);
        }
        for (const fid of emp.funcionariosIds) {
          const f = vivosById.get(fid);
          if (f) {
            const salFuncAntes = f.salarioMensal;
            f.empresaId = null;
            f.cargo = 'Desempregado';
            f.diasDesempregado = 0;
            f.adiantamentoCiclo = 0;
            f.salarioMensal = 0;
            f.ultimaAcao = `Desempregado após fechamento de ${emp.nome}`;
            acionarSeguroDesemprego(estado, f, salFuncAntes, `Desempregado após fechamento de ${emp.nome}`);
          }
        }
        emp.funcionariosIds = [];
      }
    }
  }

  // 8. Orçamento público ÚNICO (não existe mais "modo Estado de Natureza x Fase 2", que mudava tudo em degrau).
  // Paga as políticas programadas; o que sobra amortiza dívida e uma parte vira obras automáticas.
  // Quanto mais o orçamento já está comprometido com políticas, menos obras automáticas (transição suave).
  const fatorRetornoObras = 0.78 - 0.23 * limitar((estado.aliquotaImposto - 40) / 40, 0, 1);
  if (estado.dia % 30 === 0) {
    estado.arrecadacaoUltimoMes = Number(estado.arrecadacaoCiclo.toFixed(2));
    estado.arrecadacaoCiclo = 0;
    estado.arrecadacaoPrevidenciaMes = Number(estado.arrecadacaoPrevidenciaCiclo.toFixed(2));
    estado.arrecadacaoPrevidenciaCiclo = 0;

    // A dívida pública paga a Selic (os títulos do Tesouro rendem a taxa básica)
    const jurosDividaMes =
      estado.dividaPublica > 0 ? estado.dividaPublica * selicMensal(jurosDividaAnualPct(estado)) : 0;
    estado.jurosDividaAno = (estado.jurosDividaAno ?? 0) + jurosDividaMes;
    const semCredito = creditoPublicoBloqueado(estado);
    const dinheiroCircAtual = vivos.reduce((acc, c) => acc + c.dinheiro, 0);
    const tetoDivida =
      estado.arrecadacaoUltimoMes > 0
        ? Math.max(1500, estado.arrecadacaoUltimoMes * 10)
        : Math.max(3000, dinheiroCircAtual * 0.5);

    // Re-rank wealth tiers first so Focalizado targets current Base da Pirâmide accurately
    recalcularTiersEDistribuicao(estado, false);

    const politicosFolha = vivos.filter((c) => c.cargo === 'Político');
    const servidoresFolha = vivos.filter((c) => c.cargo === 'Servidor Público');

    // Priority 1: Classe Política + Servidores Públicos
    const gastoPoliticos = politicosFolha.length * salPoliticoAtual;
    const gastoServidores = servidoresFolha.length * salServidorAtual;

    // Priority 2: Programas Sociais + Previdência (+65 anos)
    const valorBeneficioUnit =
      estado.modoProgramaSocial !== 'desligado' && estado.valorBeneficioSocialPct > 0
        ? Math.round(salPrivRefDia * (estado.valorBeneficioSocialPct / 100))
        : 0;
    const beneficiariosSociais =
      valorBeneficioUnit > 0
        ? estado.modoProgramaSocial === 'rbu'
          ? vivos
          : vivos.filter((c) => c.tier === 'Base da Pirâmide' && c.cargo !== 'Político')
        : [];
    const gastoProgramasSociais = beneficiariosSociais.length * valorBeneficioUnit;

    const valorPensaoUnit =
      temPrevidenciaEstatal(estado) && estado.previdenciaPct > 0
        ? Math.round(salPrivRefDia * (estado.previdenciaPct / 100))
        : 0;
    const idososBeneficiarios =
      valorPensaoUnit > 0 ? vivos.filter((c) => c.idadeDias >= 65 * 365) : [];
    const gastoPrevidencia = idososBeneficiarios.length * valorPensaoUnit;

    // Priority 3: Serviços Públicos (Saúde, Educação, Infraestrutura)
    const escalaNominal = Math.pow(pressaoMonetaria, 0.5);
    const gastoSaude = Number(
      (vivos.length * 10 * escalaNominal * (estado.investimentoSaudePct / 100)).toFixed(2)
    );
    const gastoEducacao = Number(
      (vivos.length * 8.5 * escalaNominal * (estado.investimentoEducacaoPct / 100)).toFixed(2)
    );
    const gastoInfraestrutura = Number(
      (vivos.length * 12 * escalaNominal * (estado.investimentoInfraPct / 100)).toFixed(2)
    );

    // Empresas públicas sem receita suficiente (linha de ônibus barata, usina a preço de custo): a folha
    // do mês entra no orçamento, financiada como o resto (caixa, Tesouro, dívida ou emissão)
    const salarioDe = new Map(vivos.map((c) => [c.id, c.salarioMensal] as [number, number]));
    const aportesEstatais = estado.empresas
      .filter((e) => e.ativa && e.estatal)
      .map((e) => ({
        e,
        v: Math.max(0, e.proLabore + e.funcionariosIds.reduce((a, id) => a + (salarioDe.get(id) ?? 0), 0) - (e.caixa + Math.max(0, e.saldoBanco || 0))),
      }))
      .filter((x) => x.v > 0);
    const gastoEstatais = aportesEstatais.reduce((a, x) => a + x.v, 0);
    const gastosProgramados =
      gastoPoliticos +
      gastoServidores +
      gastoProgramasSociais +
      gastoPrevidencia +
      gastoSaude +
      gastoEducacao +
      gastoInfraestrutura +
      gastoEstatais;
    const totalGastosMes = gastosProgramados + jurosDividaMes;

    let dividaEmitidaMes = 0;
    let moedaImpressaJurosMes = 0;

    // Falta caixa: primeiro o Tesouro resgata o que tem aplicado no banco, só depois emite dívida
    if (estado.caixaGoverno < totalGastosMes && estado.depositoTesouro > 0) {
      const resgate = Math.min(
        totalGastosMes - estado.caixaGoverno,
        estado.depositoTesouro,
        Math.max(0, estado.reservaBanco)
      );
      estado.depositoTesouro -= resgate;
      estado.reservaBanco -= resgate;
      estado.caixaGoverno += resgate;
    }

    if (estado.caixaGoverno >= totalGastosMes) {
      estado.caixaGoverno -= totalGastosMes;
    } else {
      const deficit = totalGastosMes - estado.caixaGoverno;
      estado.caixaGoverno = 0;
      const espacoDivida = semCredito ? 0 : Math.max(0, tetoDivida - estado.dividaPublica);
      const emitido = Math.min(deficit, espacoDivida);
      const monetizado = Math.max(0, deficit - emitido);

      estado.dividaPublica += emitido;
      dividaEmitidaMes = emitido;
      moedaImpressaJurosMes = monetizado;
      if (monetizado > 0) razaoDe(estado).deficitMonetizado += monetizado;
    }
    if (jurosDividaMes > 0) {
      const bancoDivida = estado.empresas.find((e) => e.ativa && e.setor === 'banco');
      if (bancoDivida) {
        const jBanco = jurosDividaMes * R.governo.calote.fracaoDividaNoBanco;
        bancoDivida.caixa += jBanco;
        bancoDivida.receitaCiclo += jBanco;
      }
    }
    for (const { e, v } of aportesEstatais) {
      e.caixa += v;
      registrarFiscal(estado, 'aportesEstatais', v, false);
    }

    // Disburse Priority 1: Politicians & Civil Servants
    for (const p of politicosFolha) {
      const descP = descontarPrevidencia(estado, p, salPoliticoAtual);
      p.dinheiro += salPoliticoAtual - descP;
      p.totalGanho += salPoliticoAtual - descP;
      p.foiAoMercadoHoje = true;
      p.ultimaAcao = `Recebeu subsídio político de $${salPoliticoAtual}`;
    }
    for (const s of servidoresFolha) {
      const descS = descontarPrevidencia(estado, s, salServidorAtual);
      s.dinheiro += salServidorAtual - descS;
      s.totalGanho += salServidorAtual - descS;
      s.foiAoMercadoHoje = true;
      s.ultimaAcao = `Recebeu salário público de $${salServidorAtual}`;
    }

    // Disburse Priority 2: Social Transfers & Pensions
    for (const c of vivos) {
      c.beneficioSocialMes = 0;
      c.beneficioPrevidenciaMes = 0;
      c.recebeuBeneficioMes = false;
    }
    for (const b of beneficiariosSociais) {
      b.dinheiro += valorBeneficioUnit;
      b.totalGanho += valorBeneficioUnit;
      b.beneficioSocialMes = valorBeneficioUnit;
      b.recebeuBeneficioMes = true;
      b.ultimaAcao = `Recebeu benefício (${estado.modoProgramaSocial === 'rbu' ? 'RBU' : 'Focalizado'}): $${valorBeneficioUnit}`;
    }
    for (const idoso of idososBeneficiarios) {
      idoso.dinheiro += valorPensaoUnit;
      idoso.totalGanho += valorPensaoUnit;
      idoso.beneficioPrevidenciaMes = valorPensaoUnit;
      idoso.recebeuBeneficioMes = true;
      idoso.ultimaAcao = `Recebeu aposentadoria (+65a): $${valorPensaoUnit}`;
    }

    // Previdência privada: quem tem 65+ recebe do próprio fundo, dividido pelos meses de vida esperados.
    // O fundo continua no banco rendendo juros; o saque depende de o banco ter dinheiro vivo.
    for (const c of vivos) {
      if (c.idadeDias < 65 * 365 || (c.fundoPrevidencia || 0) <= 0) {
        c.aposentadoriaPrivadaMes = 0;
        continue;
      }
      const mesesRestantes = Math.max(12, Math.round((c.expectativaVidaAnos - c.idadeDias / 365) * 12));
      const parcela = c.fundoPrevidencia / mesesRestantes;
      const paga = Math.max(0, Math.min(parcela, c.fundoPrevidencia, estado.reservaBanco));
      if (paga <= 0) continue;
      c.fundoPrevidencia -= paga;
      estado.reservaBanco -= paga;
      c.dinheiro += paga;
      c.totalGanho += paga;
      c.aposentadoriaPrivadaMes = Number(paga.toFixed(2));
      c.beneficioPrevidenciaMes += paga;
      c.recebeuBeneficioMes = true;
      c.ultimaAcao = `Recebeu aposentadoria privada: $${paga.toFixed(0)}`;
    }

    // Disburse Priority 3: Public Services back into local suppliers/workers (conserves money supply!)
    const gastoServicos = gastoSaude + gastoEducacao + gastoInfraestrutura;
    if (gastoServicos > 0 && vivos.length > 0) {
      estado.totalGastoObrasPublicas += gastoInfraestrutura;
      const executores = vivos.filter(
        (x) =>
          x.cargo === 'Servidor Público' ||
          x.profissao === 'artesao' ||
          x.profissao === 'comerciante' ||
          x.cargo === 'Desempregado'
      );
      const receptores = executores.length > 0 ? executores : vivos;
      const cotaServico = gastoServicos / receptores.length;
      for (const r of receptores) {
        r.dinheiro += cotaServico;
        r.totalGanho += cotaServico;
      }
    }

    // Apply Education Skill Boost to youths (<18 years), strongest in Base da Pirâmide
    if (estado.investimentoEducacaoPct > 0) {
      const jovens = vivos.filter((c) => c.idadeDias < 18 * 365);
      for (const j of jovens) {
        const baseGanho = j.tier === 'Base da Pirâmide' ? 2.4 : 1.1;
        const inc = baseGanho * (estado.investimentoEducacaoPct / 100);
        const ganhoInt = Math.floor(inc) + (aleatorio() < inc % 1 ? 1 : 0);
        if (ganhoInt > 0 && j.habilidade < 98) {
          j.habilidade = Math.min(98, j.habilidade + ganhoInt);
        }
      }
    }

    // Déficit acima do teto da dívida: o Banco Central imprime para pagar. Esse dinheiro já saiu acima, na
    // folha e nos benefícios, então os preços sobem sozinhos quando ele circula (sem salto artificial nos lances).
    if (moedaImpressaJurosMes > 0 && vivos.length > 0) {
      adicionarLog(
        estado,
        'inflacao',
        semCredito ? `Dia ${estado.dia}: Sem acesso ao mercado de títulos (calote recente) — Banco Central imprimiu $${moedaImpressaJurosMes.toFixed(0)} para cobrir déficit e juros!` : `Dia ${estado.dia}: Dívida atingiu o teto de 10x a arrecadação — Banco Central imprimiu $${moedaImpressaJurosMes.toFixed(0)} para cobrir déficit e juros!`
      );
    }

    // O que sobrou: amortiza parte da dívida e uma fração vira obras automáticas
    if (estado.dividaPublica > 0 && estado.caixaGoverno >= 10) {
      const amort = Math.min(estado.dividaPublica, estado.caixaGoverno * 0.3);
      estado.caixaGoverno -= amort;
      estado.dividaPublica = Math.max(0, estado.dividaPublica - amort);
    }
    estado.intensidadeOrcamento = Number(
      limitar(gastosProgramados / Math.max(1, estado.arrecadacaoUltimoMes), 0, 1).toFixed(3)
    );
    const fatorObras = fatorRetornoObras * (1 - estado.intensidadeOrcamento);
    let gastoObras = 0;
    if (estado.caixaGoverno >= 5 && fatorObras > 0.001 && vivos.length > 0) {
      gastoObras = estado.caixaGoverno * fatorObras;
      if (gastoObras >= 2) {
        estado.caixaGoverno -= gastoObras;
        estado.totalGastoObrasPublicas += gastoObras;
        const contratados = [...vivos]
          .sort((a, b) => (a.empresaId === null ? -1 : 1) || a.dinheiro - b.dinheiro)
          .slice(0, Math.min(vivos.length, Math.round(24 * escalaMundo(estado))));
        const pagUnitario = gastoObras / contratados.length;
        for (const trab of contratados) {
          trab.dinheiro += pagUnitario;
          trab.totalGanho += pagUnitario;
        }
        if (gastoObras >= 40) {
          adicionarLog(
            estado,
            'politica',
            `Dia ${estado.dia}: Governo investiu $${gastoObras.toFixed(0)} da arrecadação em obras públicas e salários.`
          );
        }
      } else {
        gastoObras = 0;
      }
    }

    // Superávit: o que passa de uma reserva de 1 mês de gastos é aplicado no banco. Vira crédito para
    // as empresas (o dinheiro volta para o povo como salário) e rende juros para o Tesouro.
    const reservaCaixaGoverno = Math.max(50, gastosProgramados + jurosDividaMes);
    if (estado.caixaGoverno > reservaCaixaGoverno + 10) {
      const aplicar = estado.caixaGoverno - reservaCaixaGoverno;
      estado.caixaGoverno -= aplicar;
      estado.depositoTesouro += aplicar;
      estado.reservaBanco += aplicar;
    }

    const totalComObras = totalGastosMes + gastoObras;
    estado.ultimoOrcamento = {
      diaReferencia: estado.dia,
      arrecadacao: Number(estado.arrecadacaoUltimoMes.toFixed(2)),
      gastoPoliticos: Number(gastoPoliticos.toFixed(2)),
      gastoServidores: Number(gastoServidores.toFixed(2)),
      gastoProgramasSociais: Number(gastoProgramasSociais.toFixed(2)),
      gastoPrevidencia: Number(gastoPrevidencia.toFixed(2)),
      gastoSaude,
      gastoEducacao,
      gastoInfraestrutura: Number((gastoInfraestrutura + gastoObras + gastoEstatais).toFixed(2)),
      jurosDivida: Number(jurosDividaMes.toFixed(2)),
      totalGastos: Number(totalComObras.toFixed(2)),
      saldo: Number((estado.arrecadacaoUltimoMes - totalComObras).toFixed(2)),
      dividaEmitidaMes: Number(dividaEmitidaMes.toFixed(2)),
      moedaImpressaJurosMes: Number(moedaImpressaJurosMes.toFixed(2)),
      numPoliticos: politicosFolha.length,
      numServidores: servidoresFolha.length,
      beneficiariosSociais: beneficiariosSociais.length,
      beneficiariosPrevidencia: idososBeneficiarios.length,
      salarioPoliticoMes: politicosFolha.length > 0 ? salPoliticoAtual : 0,
      salarioServidorMes: servidoresFolha.length > 0 ? salServidorAtual : 0,
      valorBeneficioMes: valorBeneficioUnit,
    };
  } else if (estado.caixaGoverno >= 20) {
    // Reciclagem diária suave em obras: diminui aos poucos com imposto alto (30%→50%)
    // e com o quanto o orçamento já está comprometido com políticas
    const pesoImposto = limitar((50 - estado.aliquotaImposto) / 20, 0, 1);
    const fracaoDia = 0.12 * pesoImposto * (1 - (estado.intensidadeOrcamento || 0));
    if (fracaoDia > 0.001) {
      const gastoObras = estado.caixaGoverno * fracaoDia;
      estado.caixaGoverno -= gastoObras;
      estado.totalGastoObrasPublicas += gastoObras;
      const contratados = [...vivos]
        .sort((a, b) => (a.empresaId === null ? -1 : 1) || a.dinheiro - b.dinheiro)
        .slice(0, Math.min(vivos.length, Math.round(15 * escalaMundo(estado))));
      const pagUnitario = gastoObras / contratados.length;
      for (const trab of contratados) {
        trab.dinheiro += pagUnitario;
        trab.totalGanho += pagUnitario;
      }
    }
  }

  // 9. Monthly Cycle (Every 30 Days): Monthly Payroll, Layoffs from Overstock & Labor Market
  if (estado.dia % 30 === 0) {
    // Orçamento das famílias: fecha o mês que passou
    estado.gastoFamiliasMes = estado.gastoFamiliasCiclo ?? {};
    estado.gastoFamiliasCiclo = {};
    planejarOrcamentoFamilias(estado, vivos, avgPriceTemp);

    atualizarLazerMensal(estado, avgPriceTemp);

    const fisc = fiscalAvancado(estado);
    const pisoLegalSM = fisc && fisc.salarioMinimoPct > 0 ? Math.round((115 * pressaoMonetaria * fisc.salarioMinimoPct) / 100) : 0;
    const pisoSobrevivencia = Math.max(55, Math.round(115 * pressaoMonetaria), pisoLegalSM);
    const encargoFolha = fisc ? fisc.folhaPct / 100 : 0;
    const cargaLucro = cargaSobreLucro(estado);
    // Peso do imposto nas decisões das empresas: cresce suavemente de 50% (0) a 90% (1) de alíquota.
    // No modo avançado também pesam a carga sobre o lucro (acima de 45%) e os encargos da folha (acima de 35%).
    const pressaoFiscal = Math.max(
      limitar((estado.aliquotaImposto - 50) / 40, 0, 1),
      limitar((cargaLucro - 0.45) / 0.4, 0, 1),
      limitar((encargoFolha * 100 - 35) / 50, 0, 1)
    );

    for (const c of vivos) {
      c.rendaAutonomaUltimoMes = Number(c.rendaAutonomaCiclo.toFixed(2));
      // IR progressivo também sobre a renda de quem trabalha por conta própria
      if (fisc && c.rendaAutonomaCiclo > 0 && c.cargo !== 'Político' && c.cargo !== 'Servidor Público') {
        const irAut = Math.min(calcularIR(estado, c.rendaAutonomaCiclo), Math.max(0, c.dinheiro));
        if (irAut > 0) {
          c.dinheiro -= irAut;
          c.totalGasto += irAut;
          registrarFiscal(estado, 'ir', irAut);
        }
      }
      c.rendaAutonomaCiclo = 0;
    }
    if (fisc) cobrarIGF(estado, vivos, empresasById);

    for (const emp of empresasAtivas) {
      if (!emp.ativa) continue;
      const dono = vivosById.get(emp.donoId);
      if (!dono) continue;

      let fatorFolhaMes = 1;
      if (emp.setor !== 'banco' && (emp.saldoBanco || 0) > 0) {
        const caixaAntes = Math.max(0, emp.caixa);
        const saldoAntes = Math.max(0, emp.saldoBanco || 0);
        const sacado = sacarSaldoEmpresa(estado, emp, saldoAntes);
        emp.ultimoSaqueDia = estado.dia;
        const faltou = saldoAntes - sacado;
        if (faltou > 1) {
          fatorFolhaMes = Math.max(0, Math.min(1, (caixaAntes + sacado) / (caixaAntes + saldoAntes)));
          if (estado.iliquidezDia !== estado.dia) { estado.iliquidezDia = estado.dia; estado.iliquidezQtd = 0; estado.iliquidezFalta = 0; }
          estado.iliquidezQtd = (estado.iliquidezQtd ?? 0) + 1;
          estado.iliquidezFalta = (estado.iliquidezFalta ?? 0) + faltou;
        }
      }

      if (emp.dividaBanco > 0) {
        // Juro de mercado (definido mensalmente pela oferta e procura de crédito)
        const juros = emp.dividaBanco * estado.jurosEmprestimoMes;
        emp.dividaBanco += juros;
        if (juros > 0) razaoDe(estado).jurosCapitalizados += juros;
        if (emp.caixa >= juros * 1.2) {
          const amort = Math.min(emp.dividaBanco, Math.max(juros, emp.caixa * 0.22));
          emp.caixa -= amort;
          emp.dividaBanco = Math.max(0, emp.dividaBanco - amort);
          receberPagamentoEmprestimo(estado, amort, juros);
          if (juros > 0) razaoDe(estado).jurosPagos += Math.min(amort, juros);
          emp.mesesSemPagarJuros = 0;
        } else {
          emp.ciclosPrejuizo += 1;
          emp.mesesSemPagarJuros = (emp.mesesSemPagarJuros ?? 0) + 1;
        }
      }

      // Crédito do governo: juro de meia Selic, parcela pequena e cobrança frouxa (se não der, rola a dívida)
      if ((emp.dividaGoverno ?? 0) > 0) {
        const dividaGov = emp.dividaGoverno ?? 0;
        const jurosGov = dividaGov * selicMensal(estado.selicAnualPct) * 0.5;
        const parcela = Math.min(dividaGov + jurosGov, jurosGov + dividaGov * 0.05);
        const pagoGov = emp.caixa >= parcela * 2 ? parcela : 0;
        emp.dividaGoverno = Math.max(0, dividaGov + jurosGov - pagoGov);
        if (pagoGov > 0) {
          emp.caixa -= pagoGov;
          estado.caixaGoverno += pagoGov;
        }
        if (emp.dividaGoverno < 0.5) emp.dividaGoverno = 0;
      }

      // Banco comercial doméstico: rendimento externo removido (caixa ocioso rende 0%).
      // O lucro do banco vem exclusivamente do spread interno (juros recebidos - juros pagos a depositantes - calotes).
      if (emp.setor === 'banco') {
        estado.rendimentoExternoBancoMes = 0;
      }

      const folhaPre = emp.funcionariosIds.reduce((acc, fid) => {
        const f = vivosById.get(fid);
        return acc + (f ? Math.max(0, f.salarioMensal - f.adiantamentoCiclo) : 0);
      }, 0);
      emp.receitaUltimoCiclo = emp.receitaCiclo;
      // Lucro de verdade: receita menos insumos/mercadoria, folha cheia (inclui vales), pró-labore e custos administrativos.
      // Para o banco, desconta também as baixas por calote acumuladas no ciclo (não distribui dividendo fictício após calote).
      const folhaCheia = emp.funcionariosIds.reduce((acc, fid) => acc + (vivosById.get(fid)?.salarioMensal ?? 0), 0);
      const calotesCicloBanco = emp.setor === 'banco' ? Math.max(0, estado.calotesBancoCiclo ?? 0) : 0;
      emp.lucroUltimoCiclo =
        emp.receitaCiclo -
        (emp.custoInsumoCiclo ?? 0) -
        calotesCicloBanco -
        folhaCheia * (1 + encargoFolha) -
        emp.proLabore -
        emp.custoAdminMensal;
      if (emp.lucroUltimoCiclo < 0) {
        emp.ciclosPrejuizo += 1;
      }
      emp.custoInsumoUltimoCiclo = emp.custoInsumoCiclo ?? 0;
      emp.custoInsumoCiclo = 0;
      if (fisc && !emp.estatal) {
        // Imposto sobre o lucro da empresa
        if (emp.lucroUltimoCiclo > 0 && fisc.lucroEmpresaPct > 0) {
          const impLucro = Math.min(emp.lucroUltimoCiclo * (fisc.lucroEmpresaPct / 100), Math.max(0, emp.caixa) * 0.6);
          emp.caixa -= impLucro;
          registrarFiscal(estado, 'lucros', impLucro);
        }
      }
      if (fisc && fisc.cpmfPct > 0) {
        // CPMF: micro-taxa sobre o dinheiro que entra (vendas) e sai (folha) da empresa
        const cpmf = Math.min(
          (emp.receitaUltimoCiclo + folhaPre + emp.proLabore) * (fisc.cpmfPct / 100),
          Math.max(0, emp.caixa) * 0.5
        );
        emp.caixa -= cpmf;
        registrarFiscal(estado, 'cpmf', cpmf);
      }
      emp.valorMercado = Math.max(
        60,
        emp.caixa + Math.max(0, emp.receitaCiclo * 2.0) + emp.funcionariosIds.length * 40
      );
      emp.receitaCiclo = 0;

      let funcsAtivos = emp.funcionariosIds
        .map((fid) => vivosById.get(fid))
        .filter((f): f is Cidadao => Boolean(f));
      // Salário mínimo: ninguém recebe abaixo do piso legal (se a empresa não aguentar, demite)
      if (pisoLegalSM > 0) {
        for (const f of funcsAtivos) if (f.salarioMensal < pisoLegalSM) f.salarioMensal = pisoLegalSM;
        emp.salarioBase = Math.max(emp.salarioBase, pisoLegalSM);
      }
      let somaSalarios =
        funcsAtivos.reduce((s, f) => s + Math.max(0, f.salarioMensal - f.adiantamentoCiclo), 0) *
        (1 + encargoFolha);
      // Estatal: o Estado cobre a folha e o pró-labore com o caixa público
      if (emp.estatal) {
        const necessario = somaSalarios + emp.proLabore;
        if (emp.caixa < necessario) {
          resgatarTesouro(estado, necessario - emp.caixa);
          const aporte = Math.min(necessario - emp.caixa, Math.max(0, estado.caixaGoverno));
          if (aporte > 0) {
            emp.caixa += aporte;
            estado.caixaGoverno -= aporte;
            registrarFiscal(estado, 'aportesEstatais', aporte, false);
          }
        }
      }

      // If inventory is backed up (encalhe) or revenue dropped under high taxes, firm cuts staff!
      if (
        funcsAtivos.length > 0 &&
        !emp.estatal &&
        emp.setor !== 'banco' &&
        emp.setor !== 'seguradora' &&
        ((emp.encalheDias >= 3 &&
          (emp.receitaUltimoCiclo < somaSalarios * 1.65 || aleatorio() < pressaoFiscal)) ||
          (aleatorio() < pressaoFiscal * pressaoFiscal &&
            emp.estoqueProduto >= (funcsAtivos.length + 1) * 5))
      ) {
        const cortados = Math.max(1, Math.ceil(funcsAtivos.length * 0.50));
        funcsAtivos.sort((a, b) => a.esforco + a.habilidade - (b.esforco + b.habilidade));
        for (let k = 0; k < cortados && funcsAtivos.length > 0; k++) {
          const dm = funcsAtivos.shift()!;
          const salDmAntes = dm.salarioMensal;
          somaSalarios -= Math.max(0, dm.salarioMensal - dm.adiantamentoCiclo) * (1 + encargoFolha);
          dm.empresaId = null;
          dm.cargo = 'Desempregado';
          dm.diasDesempregado = 0;
          dm.adiantamentoCiclo = 0;
          dm.salarioMensal = 0;
          dm.ultimaAcao = `Demitido por estoque encalhado em ${emp.nome}`;
          acionarSeguroDesemprego(estado, dm, salDmAntes, `Demitido por estoque encalhado em ${emp.nome}`);
          contarFechamento(estado, 'DEM_encalhe_ou_fiscal');
        }
        emp.funcionariosIds = funcsAtivos.map((f) => f.id);
        emp.encalheDias = 0;
        adicionarLog(
          estado,
          'empresa',
          `Dia ${estado.dia}: Estoques encalhados — ${emp.nome} demitiu ${cortados} funcionário(s) por falta de pedidos.`
        );
      }

      if (emp.caixa < somaSalarios) {
        const falta = somaSalarios - emp.caixa;
        if (emp.setor === 'banco') {
          sacarCapitalProprioBanco(estado, emp, falta);
        } else if (
          emp.ciclosPrejuizo < 2 &&
          emp.valorMercado > emp.dividaBanco &&
          capacidadeEmprestimo(estado) >= falta * 0.6
        ) {
          const emprestimoEmergencial = emprestarParaEmpresa(estado, emp, Math.round(falta * 1.15));
          if (emprestimoEmergencial > 0) {
            emp.ciclosPrejuizo += 0.5;
            adicionarLog(
              estado,
              'empresa',
              `Dia ${estado.dia}: ${emp.nome} contraiu empréstimo de $${emprestimoEmergencial.toFixed(0)} para folha.`
            );
          }
        }

        if (emp.caixa < somaSalarios && funcsAtivos.length > 0) {
          funcsAtivos.sort((a, b) => a.esforco + a.habilidade - (b.esforco + b.habilidade));
          let demitidos = 0;
          while (emp.caixa < somaSalarios && funcsAtivos.length > 0) {
            const dem = funcsAtivos.shift()!;
            const salDemAntes = dem.salarioMensal;
            somaSalarios -= Math.max(0, dem.salarioMensal - dem.adiantamentoCiclo) * (1 + encargoFolha);
            dem.empresaId = null;
            dem.cargo = 'Desempregado';
            dem.diasDesempregado = 0;
            dem.adiantamentoCiclo = 0;
            dem.salarioMensal = 0;
            dem.ultimaAcao = `Demitido por falta de caixa em ${emp.nome}`;
            if (emp.setor !== 'seguradora') {
              acionarSeguroDesemprego(estado, dem, salDemAntes, `Demitido por falta de caixa em ${emp.nome}`);
            }
            contarFechamento(estado, 'DEM_falta_caixa_folha');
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

      // Insolvência própria da seguradora (sem caixa para folha após prejuízos seguidos)
      if (!emp.estatal && emp.setor === 'seguradora' && emp.ciclosPrejuizo >= 4 && emp.caixa < somaSalarios + emp.salarioBase * 0.5) {
        falirSeguradora(estado, vivosById, '4 meses seguidos no vermelho e sem reserva');
        continue;
      }

      // Falência por dívida: sem caixa nem estoque, ou 6 meses seguidos sem pagar o juro do banco (a dívida
      // só crescia no papel). Sem a segunda regra, a empresa zumbi devia trilhões e o banco contava isso como ativo.
      const dividaImpagavel = emp.dividaBanco > 0 && (emp.mesesSemPagarJuros ?? 0) >= R.banco.mesesSemPagarJurosFalencia;
      if (
        !emp.estatal &&
        emp.setor !== 'banco' &&
        emp.setor !== 'seguradora' &&
        ((emp.caixa < 12 && emp.dividaBanco > 0 && emp.ciclosPrejuizo >= 2 && emp.estoqueProduto < 3) || dividaImpagavel)
      ) {
        // Antes de falir e virar ruína, aciona a apólice empresarial contra insolvência (se ativa e fora da carência de 365d).
        // Se for resgatada, segue para pagar a folha com o dinheiro do resgate.
        if (!tentarResgateSeguradora(estado, emp, vivosById)) {
        contarFechamento(estado, 'falencia_divida', emp);
        emp.ativa = false;
        estado.falencias += 1;
        // O banco recebe o caixa e cobra o resto da dívida do dono (deixando $20 para sobreviver);
        // só o que falta da dívida, nunca mais do que isso. O que não for pago vira prejuízo do banco.
        const caixaParaBanco = Math.max(0, Math.min(emp.caixa, emp.dividaBanco));
        estado.reservaBanco += caixaParaBanco;
        const saldoDevedor = Math.max(0, emp.dividaBanco - caixaParaBanco);
        dono.dinheiro += Math.max(0, emp.caixa - caixaParaBanco);
        emp.caixa = 0;
        const cobradoDono = Math.min(saldoDevedor, Math.max(0, dono.dinheiro - 20));
        if (cobradoDono > 0) {
          estado.reservaBanco += cobradoDono;
          dono.dinheiro -= cobradoDono;
        }
        const pagoFal = caixaParaBanco + cobradoDono;
        const caloteFal = Math.max(0, saldoDevedor - cobradoDono);
        if (pagoFal > 0) razaoDe(estado).amortizado += pagoFal;
        if (caloteFal > 0) registrarCaloteBanco(estado, caloteFal);
        emp.dividaBanco = 0;
        {
          // falido perde o padrão, mas não vai para a barraca: fica no máximo com uma cabana de madeira
          const cs = estado.casas?.find((h) => h.id === dono.casaId);
          if (cs && cs.donoId === dono.id && !cs.predio && cs.nivel > 1) {
            cs.nivel = 1;
            cs.valor = Math.round(90 * limitar((estado.precoMedioComida || precoComidaRef()) / precoComidaRef(), 1, 30));
          }
          dono.nivelCasa = Math.min(dono.nivelCasa, 1) as NivelCasa;
        }
        const salDonoAntes = dono.salarioMensal;
        dono.empresaId = null;
        dono.cargo = 'Desempregado';
        dono.diasDesempregado = 0;
        dono.adiantamentoCiclo = 0;
        dono.salarioMensal = 0;
        dono.ultimaAcao = `Faliu com ${emp.nome} e voltou à base`;
        acionarSeguroDesemprego(estado, dono, salDonoAntes, `Faliu com ${emp.nome}`);

        for (const f of funcsAtivos) {
          const salFuncAntes = f.salarioMensal;
          f.empresaId = null;
          f.cargo = 'Desempregado';
          f.diasDesempregado = 0;
          f.adiantamentoCiclo = 0;
          f.salarioMensal = 0;
          f.ultimaAcao = `Desempregado após falência de ${emp.nome}`;
          acionarSeguroDesemprego(estado, f, salFuncAntes, `Desempregado após falência de ${emp.nome}`);
        }
        emp.funcionariosIds = [];
        adicionarLog(
          estado,
          'empresa',
          dividaImpagavel
            ? `Dia ${estado.dia}: FALÊNCIA — ${emp.nome} passou ${R.banco.mesesSemPagarJurosFalencia} meses sem pagar o juro do banco e encerrou atividades; o banco deu baixa na dívida que ninguém vai pagar.`
            : `Dia ${estado.dia}: FALÊNCIA — ${emp.nome} encerrou atividades; funcionários ficaram desempregados.`
        );
        continue;
        }
      }

      // Lazer: 4 meses no vermelho sem caixa para folha + manutenção fecha as portas
      if (
        !emp.estatal &&
        (emp.setor === 'bar' || emp.setor === 'teatro' || emp.setor === 'jornal' || emp.setor === 'radio') &&
        emp.ciclosPrejuizo >= 4 &&
        emp.caixa < somaSalarios + emp.custoAdminMensal
      ) {
        if (!tentarResgateSeguradora(estado, emp, vivosById)) {
          contarFechamento(estado, 'zumbi_sem_clientes', emp);
          encerrarEmpresaFiscal(estado, emp, vivosById, true);
          adicionarLog(estado, 'empresa', `Dia ${estado.dia}: ${emp.nome} fechou as portas (4 meses no vermelho).`);
          continue;
        }
      }

      // Empresa zumbi: sem funcionários, estoque encalhado há mais de 45 dias e quase sem vendas.
      // Fecha as portas (antes ficava aberta derrubando o preço do atacado e travando o setor).
      if (
        !emp.estatal &&
        emp.setor !== 'banco' &&
        emp.setor !== 'seguradora' &&
        funcsAtivos.length === 0 &&
        emp.encalheDias >= 45 &&
        emp.receitaUltimoCiclo < emp.proLabore * 0.5
      ) {
        contarFechamento(estado, 'zumbi_sem_clientes', emp);
        emp.ativa = false;
        estado.falencias += 1;
        const pagoBanco = Math.min(Math.max(0, emp.caixa), emp.dividaBanco);
        estado.reservaBanco += pagoBanco;
        const caloteZumbi = Math.max(0, emp.dividaBanco - pagoBanco);
        if (pagoBanco > 0) razaoDe(estado).amortizado += pagoBanco;
        if (caloteZumbi > 0) registrarCaloteBanco(estado, caloteZumbi);
        const sobra = Math.max(0, emp.caixa - pagoBanco);
        dono.dinheiro += sobra;
        dono.totalGanho += sobra;
        emp.caixa = 0;
        emp.dividaBanco = 0;
        dono.empresaId = null;
        dono.cargo = 'Desempregado';
        dono.diasDesempregado = 0;
        dono.salarioMensal = 0;
        dono.adiantamentoCiclo = 0;
        dono.ultimaAcao = `Fechou ${emp.nome} por falta de clientes`;
        adicionarLog(
          estado,
          'empresa',
          `Dia ${estado.dia}: ${emp.nome} fechou as portas — estoque parado há ${emp.encalheDias} dias e sem clientes.`
        );
        continue;
      }

      for (const f of funcsAtivos) {
        const liquidoFolha = Math.max(0, f.salarioMensal - f.adiantamentoCiclo);
        f.adiantamentoCiclo = 0;
        const pg = Math.min(liquidoFolha * fatorFolhaMes, emp.caixa);
        if (fatorFolhaMes < 1) emp.folhaAtrasada = (emp.folhaAtrasada ?? 0) + Math.max(0, liquidoFolha - Math.max(0, pg));
        if (pg > 0) {
          emp.caixa -= pg;
          if (encargoFolha > 0) {
            const encargo = Math.min(pg * encargoFolha, Math.max(0, emp.caixa));
            emp.caixa -= encargo;
            registrarFiscal(estado, 'folha', encargo);
          }
          const descontos = descontarPrevidencia(estado, f, pg);
          f.dinheiro += pg - descontos;
          f.totalGanho += pg - descontos;
          f.foiAoMercadoHoje = true;
          f.ultimaAcao = `Recebeu salário mensal de $${pg.toFixed(0)} (${emp.nome})`;
        }
      }

      if ((emp.folhaAtrasada ?? 0) > 0 && fatorFolhaMes >= 1) {
        const baseAtraso = funcsAtivos.reduce((s, f) => s + f.salarioMensal, 0);
        if (baseAtraso <= 0) emp.folhaAtrasada = 0;
        else {
          const paga = Math.min(emp.folhaAtrasada ?? 0, Math.max(0, emp.caixa) * 0.7);
          if (paga > 0) {
            for (const f of funcsAtivos) {
              const parte = paga * (f.salarioMensal / baseAtraso);
              const desc = descontarPrevidencia(estado, f, parte);
              f.dinheiro += parte - desc; f.totalGanho += parte - desc;
              f.ultimaAcao = `Recebeu salário atrasado de $${parte.toFixed(0)} (${emp.nome})`;
            }
            emp.caixa -= paga;
            emp.folhaAtrasada = Math.max(0, (emp.folhaAtrasada ?? 0) - paga);
          }
        }
      }

      const maxFuncSal = funcsAtivos.reduce((mx, f) => Math.max(mx, f.salarioMensal), emp.salarioBase);
      emp.proLabore = Math.max(Math.ceil(maxFuncSal * 1.1), Math.ceil(emp.salarioBase * 1.1));
      dono.salarioMensal = emp.proLabore;
      const proLiquido = Math.max(0, emp.proLabore - dono.adiantamentoCiclo);
      dono.adiantamentoCiclo = 0;
      const reservaRepasseBanco =
        emp.setor === 'banco'
          ? Math.ceil(
              Math.max(0, (estado.jurosRecebidosBancoCiclo ?? 0) - (estado.calotesBancoCiclo ?? 0)) *
                limitar(R.banco.poupanca.repasseLucroOperacional, 0, 1) *
                1.05
            )
          : 0;
      const reservaMinimaCrescimento =
        emp.setor === 'banco'
          ? Math.max(
              reservaRepasseBanco,
              funcsAtivos.length === 0
                ? Math.min(emp.caixa * 0.48, emp.salarioBase * 1.15)
                : Math.min(emp.caixa * 0.30, somaSalarios * 0.35)
            )
          : funcsAtivos.length === 0
            ? Math.min(emp.caixa * 0.48, emp.salarioBase * 1.15)
            : Math.min(emp.caixa * 0.30, somaSalarios * 0.35);
      const caixaDisponivelPro = Math.max(0, emp.caixa - reservaMinimaCrescimento);
      if (caixaDisponivelPro >= 4 && proLiquido > 0) {
        const proPago = Math.min(proLiquido, caixaDisponivelPro * 0.78);
        emp.caixa -= proPago;
        const descontosPro = descontarPrevidencia(estado, dono, proPago);
        dono.dinheiro += proPago - descontosPro;
        dono.totalGanho += proPago - descontosPro;
      }

      const capitalGiro =
        emp.setor === 'mercado' || emp.setor === 'padaria'
          ? Math.max(85, Math.round(18 * avgPriceTemp))
          : emp.setor === 'banco'
            ? Math.max(
                100,
                emp.funcionariosIds.length === 0 ? Math.round(emp.salarioBase * 2 + emp.proLabore) : 0,
                reservaRepasseBanco
              )
            : emp.setor === 'seguradora'
              ? (() => {
                  const st = estatSeguradoraDe(estado);
                  return Math.max(
                    Math.round(1200 * escalaMundo(estado)),
                    Math.round((st.apolicesEmpresas * 280 + st.apolicesCidadaos * 40) * st.fatorRisco)
                  );
                })()
              : 60;
      const reservaOperacional = Math.max(
        capitalGiro,
        somaSalarios * 0.85 + Math.min(90, emp.salarioBase * 0.25)
      );
      if (emp.lucroUltimoCiclo >= 0 && emp.caixa > reservaOperacional + 15) {
        const excedente = emp.caixa - reservaOperacional;
        // O dono reinveste parte do lucro (antes levava 78% para casa e a empresa nunca tinha caixa para contratar)
        const lucroDono = excedente * 0.5;
        emp.caixa -= lucroDono;
        if (emp.estatal) {
          // Empresa pública: o lucro vai para o cofre do Estado, não para o dono
          registrarFiscal(estado, 'lucroEstatais', lucroDono);
        } else if (emp.setor === 'banco') {
          const patrBanco = patrimonioBancoDe(estado);
          const capMin = (estado.depositosBanco || 0) * R.banco.capitalMinimoDepositos;
          const capReservaAlvo = Math.max(
            capMin,
            (estado.depositosBanco || 0) * R.banco.reservaAlvoDepositos,
            (estado.creditoBancarioTotal || 0) * R.banco.reservaAlvoCredito
          );
          if (estado.bancoInsolvente || (estado.depositosBanco > 0 && patrBanco < capReservaAlvo)) {
            estado.reservaBanco += lucroDono;
          } else {
            const impDiv = fisc ? lucroDono * (fisc.dividendosPct / 100) : 0;
            if (impDiv > 0) registrarFiscal(estado, 'dividendos', impDiv);
            dono.dinheiro += lucroDono - impDiv;
            dono.totalGanho += lucroDono - impDiv;
          }
        } else {
          const impDiv = fisc ? lucroDono * (fisc.dividendosPct / 100) : 0;
          if (impDiv > 0) registrarFiscal(estado, 'dividendos', impDiv);
          dono.dinheiro += lucroDono - impDiv;
          dono.totalGanho += lucroDono - impDiv;
        }
        emp.ciclosPrejuizo = 0;

        const porMerito = [...funcsAtivos].sort(
          (a, b) => b.esforco + b.habilidade - (a.esforco + a.habilidade)
        );
        if (porMerito.length > 0) {
          const melhor = porMerito[0];
          const capMerito = Math.max(
            pisoSobrevivencia,
            Math.round((emp.receitaUltimoCiclo / Math.max(1, funcsAtivos.length + 1)) * 0.85)
          );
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
            emp.proLabore = Math.max(emp.proLabore, Math.ceil(melhor.salarioMensal * 1.1));
            dono.salarioMensal = emp.proLabore;
            melhor.ultimaAcao = `Promovido a ${proximoCargo} por mérito ($${melhor.salarioMensal}/mês)`;
          }
        }
      }

      if (emp.setor !== 'bar' && emp.setor !== 'teatro' && emp.setor !== 'jornal' && emp.setor !== 'radio') {
        const nFunc = emp.funcionariosIds.length;
        if (nFunc >= 4) {
          emp.custoAdminMensal = Math.round(Math.pow(nFunc - 3, 1.75) * Math.max(6, precoRefNaoComida(avgPriceTemp) * 0.9));
          emp.precoFator = Number(Math.min(1.36, emp.precoFator + 0.04).toFixed(2));
        } else {
          emp.custoAdminMensal = nFunc >= 2 ? nFunc * 4 : 0;
          emp.precoFator = Number(Math.max(0.86, emp.precoFator - 0.02).toFixed(2));
        }
      }

      if (emp.custoAdminMensal > 0 && emp.caixa > emp.salarioBase * 0.65) {
        const pagoAdmin = Math.min(emp.custoAdminMensal, emp.caixa * 0.22);
        emp.caixa -= pagoAdmin;
        const prestadores = vivos.filter((x) => x.id !== emp.donoId && x.idadeDias >= 16 * 365);
        if (prestadores.length > 0) {
          const amostra = Math.min(6, prestadores.length);
          const cotaAdm = pagoAdmin / amostra;
          for (let a = 0; a < amostra; a++) {
            const rec = prestadores[Math.floor(aleatorio() * prestadores.length)];
            rec.dinheiro += cotaAdm;
            rec.totalGanho += cotaAdm;
          }
        }
      }
    }

    // Seguradora privada: renova/cobra apólices para o próximo mês APÓS a folha e as checagens de falência,
    // garantindo que empresas que pagaram no mês anterior continuem cobertas na hora da quebra!
    executarSeguradoraMensal(estado, vivos, vivosById);

    // Behavioral impact of Social Programs & Pensions: reservation wage refusal & retirement
    for (const c of vivos) {
      if (c.cargo === 'Político' || c.cargo === 'Servidor Público' || c.cargo === 'Dono / CEO') {
        continue;
      }
      if (
        c.idadeDias >= 65 * 365 &&
        c.beneficioPrevidenciaMes > 0 &&
        // Aposenta quando a pensão repõe ao menos 60% do que ganha trabalhando (sem degrau fixo)
        c.beneficioPrevidenciaMes >= 0.6 * Math.max(1, rendaMensalCidadao(c) - c.beneficioPrevidenciaMes) &&
        c.cargo !== 'Autônomo'
      ) {
        if (c.empresaId !== null) {
          const empAnt = empresasById.get(c.empresaId);
          if (empAnt) empAnt.funcionariosIds = empAnt.funcionariosIds.filter((id) => id !== c.id);
          c.empresaId = null;
          c.salarioMensal = 0;
        }
        c.cargo = 'Autônomo';
        c.ultimaAcao = `Aposentado pela Previdência ($${c.beneficioPrevidenciaMes}/mês)`;
        continue;
      }
      const beneficioReserva = c.beneficioSocialMes + c.beneficioPrevidenciaMes;
      if (
        c.empresaId !== null &&
        beneficioReserva > 0 &&
        beneficioReserva >= c.salarioMensal * 1.02 &&
        aleatorio() < 0.65
      ) {
        const empAnt = empresasById.get(c.empresaId);
        if (empAnt) empAnt.funcionariosIds = empAnt.funcionariosIds.filter((id) => id !== c.id);
        c.empresaId = null;
        c.cargo = 'Autônomo';
        c.salarioMensal = 0;
        c.diasDesempregado = 0;
        c.ultimaAcao = `Deixou emprego privado (< benefício $${beneficioReserva})`;
      }
    }

    for (const c of vivos) {
      if (
        c.empresaId === null &&
        c.cargo === 'Autônomo' &&
        c.profissao === 'artesao' &&
        c.idadeDias >= 16 * 365 &&
        c.beneficioSocialMes + c.beneficioPrevidenciaMes < pisoSobrevivencia * 0.7 &&
        c.rendaAutonomaUltimoMes < pisoSobrevivencia * 0.55 &&
        aleatorio() < 0.22
      ) {
        c.cargo = 'Desempregado';
        c.diasDesempregado = 0;
        c.ultimaAcao = 'Buscando emprego assalariado após baixa renda autônoma';
      }
    }

    // 9b. Dynamic Supply & Demand Labor Market
    const ativasMercado = estado.empresas.filter((e) => e.ativa);
    const adultosMercado = vivos.filter((c) => c.idadeDias >= 16 * 365);
    const desempregadosMercado = adultosMercado.filter((c) => c.cargo === 'Desempregado');
    const taxaDesempMercado =
      (desempregadosMercado.length / Math.max(1, adultosMercado.length)) * 100;

    const lojasMercadoAtivas = Math.max(1, ativasMercado.filter((e) => e.setor === 'mercado').length);
    const demandaLojaRef = vivos.length / lojasMercadoAtivas;

    let totalVagasMercado = 0;
    for (const emp of ativasMercado) {
      const receitaPorMembro = emp.receitaUltimoCiclo / Math.max(1, emp.funcionariosIds.length + 1);
      const tetoEconomico = Math.max(pisoSobrevivencia, Math.round(receitaPorMembro * 0.78));

      if (
        emp.salarioBase > tetoEconomico * 1.10 ||
        emp.ciclosPrejuizo > 0 ||
        emp.encalheDias >= 5 ||
        (emp.funcionariosIds.length === 0 && emp.caixa < emp.salarioBase * 1.25)
      ) {
        emp.salarioBase = Math.max(pisoSobrevivencia, Math.round(emp.salarioBase * 0.88));
      } else {
        emp.salarioBase = Math.max(pisoSobrevivencia, emp.salarioBase);
      }

      const margemBrutaMes = Math.max(0, emp.receitaUltimoCiclo - (emp.custoInsumoUltimoCiclo ?? 0));
      const empresaSaudavelParaCrescer =
        aleatorio() >= pressaoFiscal &&
        cargaLucro < 0.6 &&
        emp.ciclosPrejuizo < 1 &&
        emp.encalheDias < 3 &&
        margemBrutaMes >= emp.salarioBase * Math.max(1.0, emp.funcionariosIds.length * 0.95);
      // Gatilho de demanda real: fila de clientes (serviço) ou estoque zerado vendendo (bens),
      // com o juro em dia e dívida baixa. Empresa zumbi não pega crédito só para pagar salário.
      const agenda = ehSetorAgenda(emp.setor);
      const porMembroAgenda =
        emp.setor === 'transportadora' || emp.setor === 'usina'
          ? 1
          : emp.setor === 'posto'
            ? R.transporte.posto.atendimentosFrentistaDia
            : emp.setor === 'concessionaria'
              ? R.empresas.concessionaria.vendasPorVendedorMes / 30
              : emp.setor === 'exportadora'
                ? R.empresas.exportadora.unidadesPorFuncionarioDia
                : emp.setor === 'banco'
                  ? 12
                  : emp.setor === 'seguradora'
                    ? 35
                    : emp.setor === 'clinica'
                      ? 7
                      : emp.setor === 'vigilancia'
                        ? 150
                        : emp.setor === 'bar' || emp.setor === 'teatro' || emp.setor === 'jornal' || emp.setor === 'radio'
                          ? (emp.capacidadeDia ?? R.lazer.capacidade[emp.setor]) / Math.max(1, R.lazer.equipe[emp.setor])
                          : R.setores.atendimentosPorMembro[emp.setor as SetorServico] ?? 1;
      const filaServico =
        agenda &&
        (emp.ocupacaoServico ?? 0) >= 0.8 &&
        (emp.demandaReprimidaServico ?? 0) >= 1;
      const estoqueZerado =
        !agenda &&
        emp.encalheDias === 0 &&
        emp.receitaUltimoCiclo > 0 &&
        emp.estoqueProduto <= (emp.funcionariosIds.length + 1) * 2;
      const creditoEmDia =
        (emp.mesesSemPagarJuros ?? 0) === 0 &&
        emp.ciclosPrejuizo === 0 &&
        emp.lucroUltimoCiclo >= 0 &&
        emp.dividaBanco < Math.max(emp.salarioBase * 2, emp.receitaUltimoCiclo * 3);
      const demandaReal = !emp.estatal && emp.setor !== 'banco' && (filaServico || estoqueZerado) && creditoEmDia;
      const vagasPorDemanda = !demandaReal
        ? 0
        : filaServico
          ? Math.min(3, Math.max(1, Math.ceil((emp.demandaReprimidaServico ?? 0) / (porMembroAgenda * 1.3))))
          : 1;
      if (demandaReal && aleatorio() < limitar(1.3 - estado.jurosEmprestimoMes * 20, 0.1, 0.95)) {
        // pede o suficiente para pagar 3 meses das vagas novas, descontado o caixa que já sobra
        const precisa = Math.round(
          emp.salarioBase * 1.35 * (emp.funcionariosIds.length + vagasPorDemanda) -
            emp.caixa +
            emp.salarioBase * vagasPorDemanda * 2 +
            (emp.setor === 'transportadora' ? R.transporte.caminhao.custoRef * indiceMonetario * vagasPorDemanda : 0)
        );
        if (precisa > 10) {
          const tomado = emprestarParaEmpresa(estado, emp, precisa);
          if (tomado > 0) {
            estado.creditoDemandaMes = (estado.creditoDemandaMes ?? 0) + tomado;
            adicionarLog(
              estado,
              'empresa',
              `Dia ${estado.dia}: ${emp.nome} tem fila de clientes e tomou $${tomado.toFixed(0)} no banco a ${(estado.jurosEmprestimoMes * 100).toFixed(1)}% a.m. para contratar.`
            );
          }
        }
      }
      // Crédito para expansão: empresa saudável sem caixa para contratar pega empréstimo.
      // Juro baixo = muitas pegam; juro alto = quase nenhuma (canal clássico de crédito)
      if (
        empresaSaudavelParaCrescer &&
        !emp.estatal &&
        emp.setor !== 'banco' &&
        emp.caixa < emp.salarioBase * 2.6 &&
        emp.dividaBanco < emp.valorMercado * 0.6 &&
        aleatorio() < limitar(1.2 - estado.jurosEmprestimoMes * 20, 0, 0.8)
      ) {
        const tomado = emprestarParaEmpresa(estado, emp, Math.round(emp.salarioBase * 2));
        if (tomado > 0) {
          adicionarLog(
            estado,
            'empresa',
            `Dia ${estado.dia}: ${emp.nome} tomou $${tomado.toFixed(0)} emprestados a ${(estado.jurosEmprestimoMes * 100).toFixed(1)}% a.m. para crescer.`
          );
        }
      }
      const bancoPodeContratarPrimeiro =
        emp.setor !== 'banco' ||
        emp.funcionariosIds.length > 0 ||
        (emp.caixa >= emp.salarioBase * 1.5 &&
          emp.receitaUltimoCiclo >= emp.salarioBase + emp.proLabore * 0.8);
      const maxEquipeMercado = Math.max(1, Math.min(3, Math.ceil(demandaLojaRef / 18)));
      const maxEquipeSeguradora = Math.min(3, Math.floor(vivos.length / 80));
      if (bancoPodeContratarPrimeiro && (empresaSaudavelParaCrescer || demandaReal) && emp.caixa >= emp.salarioBase * 1.25) {
        // A equipe cresce com o caixa e com o valor agregado (margem bruta), até 25 pessoas
        const tetoPelaReceita = Math.max(1, Math.floor(margemBrutaMes / Math.max(90, emp.salarioBase * 1.85)));
        const estoqueLimitandoExpansao =
          !agenda && emp.setor !== 'mercado' && emp.estoqueProduto > (emp.funcionariosIds.length + 1) * 4;
        const alvoEquipeBase =
          emp.setor === 'mercado'
            ? Math.min(
                maxEquipeMercado,
                tetoPelaReceita,
                Math.floor(emp.caixa / Math.max(90, emp.salarioBase * 1.35))
              )
            : emp.setor === 'seguradora'
              ? Math.min(
                  maxEquipeSeguradora,
                  Math.floor(emp.caixa / Math.max(120, emp.salarioBase * 3.0))
                )
              : emp.setor === 'bar' || emp.setor === 'teatro' || emp.setor === 'jornal' || emp.setor === 'radio'
                ? Math.min(
                    R.economia.tetoEquipeEmpresa,
                    tetoPelaReceita,
                    Math.floor(Math.max(0, emp.caixa - emp.custoAdminMensal) / Math.max(90, emp.salarioBase * 1.35)),
                    Math.round(
                      R.lazer.equipe[emp.setor] *
                        ((emp.ocupacaoServico ?? 0) > 0.75 ? 2 : (emp.ocupacaoServico ?? 0) > 0.5 ? 1.5 : 1)
                    )
                  )
                : Math.min(
                    R.economia.tetoEquipeEmpresa,
                    Math.floor(emp.caixa / Math.max(90, emp.salarioBase * 1.35)),
                    tetoPelaReceita,
                    // serviço não tem estoque: só contrata com a agenda cheia (clínica e vigilância exigem demanda reprimida real)
                    agenda
                      ? emp.funcionariosIds.length +
                          ((emp.ocupacaoServico ?? 0.7) >= 0.8 &&
                          ((emp.setor !== 'clinica' && emp.setor !== 'vigilancia') ||
                            (emp.demandaReprimidaServico ?? 0) >= (emp.setor === 'vigilancia' ? 4 : 1))
                            ? Math.min(3, Math.max(1, Math.ceil((emp.demandaReprimidaServico ?? 0) / (porMembroAgenda * 1.3))))
                            : 0)
                      : R.economia.tetoEquipeEmpresa
                  );
        const alvoEquipe = estoqueLimitandoExpansao ? Math.min(emp.funcionariosIds.length, alvoEquipeBase) : alvoEquipeBase;
        const vagaExtraEstoque =
          emp.setor !== 'mercado' &&
          estoqueZerado &&
          demandaReal &&
          margemBrutaMes >= emp.salarioBase * (emp.funcionariosIds.length + 1.8)
            ? 1
            : 0;
        emp.vagasAbertas = Math.max(0, alvoEquipe - emp.funcionariosIds.length, vagaExtraEstoque);
      } else {
        emp.vagasAbertas = 0;
        // O último empregado só sai quando a empresa não consegue mais pagá-lo: sem ele o dono teria de
        // largar a administração para produzir (prestadoras de serviço seguem a regra de sempre)
        const precisaDoUltimo =
          !ehSetorServico(emp.setor) && emp.setor !== 'clinica' && emp.setor !== 'vigilancia' && emp.funcionariosIds.length === 1 && emp.caixa >= emp.salarioBase * 1.2;
        const excessoMercado = emp.setor === 'mercado' && emp.funcionariosIds.length > maxEquipeMercado && emp.lucroUltimoCiclo < 0;
        if (
          emp.funcionariosIds.length > 0 &&
          !precisaDoUltimo &&
          (excessoMercado || emp.receitaUltimoCiclo < emp.salarioBase * emp.funcionariosIds.length * 0.65)
        ) {
          const dispId = emp.funcionariosIds.pop()!;
          const disp = vivosById.get(dispId);
          if (disp) {
            const salDispAntes = disp.salarioMensal;
            disp.empresaId = null;
            disp.cargo = 'Desempregado';
            disp.diasDesempregado = 0;
            disp.salarioMensal = 0;
            disp.ultimaAcao = `Demitido por ajuste de receita em ${emp.nome}`;
            if (emp.setor !== 'seguradora') {
              acionarSeguroDesemprego(estado, disp, salDispAntes, `Demitido por ajuste de receita em ${emp.nome}`);
            }
          }
        }
      }
      // Toda empresa (menos as prestadoras de serviço, clínica, vigilância, banco e seguradora) contrata o primeiro empregado quando o valor agregado comporta
      if (
        !ehSetorServico(emp.setor) &&
        emp.setor !== 'clinica' &&
        emp.setor !== 'vigilancia' &&
        emp.setor !== 'banco' &&
        emp.setor !== 'seguradora' &&
        emp.funcionariosIds.length === 0 &&
        emp.vagasAbertas === 0 &&
        emp.ciclosPrejuizo === 0 &&
        margemBrutaMes >= emp.salarioBase * (emp.porto ? 2.4 : 2.15) &&
        (!emp.porto || emp.estoqueProduto <= 8) &&
        emp.caixa >= emp.salarioBase * R.empresas.dono.caixaMinimoParaVaga
      ) {
        emp.vagasAbertas = 1;
      }
      totalVagasMercado += emp.vagasAbertas;
    }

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

    const desempregadosAptos = new Set<number>();
    for (const d of desempregadosMercado) {
      const chanceMatch = 0.45 + (d.sorte / 100) * 0.35;
      if (aleatorio() < chanceMatch) {
        desempregadosAptos.add(d.id);
      }
    }

    const contratantes = ativasMercado
      .filter((e) => e.vagasAbertas > 0)
      .sort((a, b) => b.salarioBase - a.salarioBase);

    for (const emp of contratantes) {
      let vagasRestantes = emp.vagasAbertas;
      if (vagasRestantes <= 0) continue;

      const setorProf: Profissao = emp.porto ? 'pescador' : perfilSetor(emp.setor).profissao;

      const livres = vivos
        .filter((c) => {
          if (
            c.empresaId !== null ||
            c.idadeDias < 16 * 365 ||
            c.cargo === 'Político' ||
            c.cargo === 'Servidor Público'
          ) {
            return false;
          }
          // Reservation wage: refuse private jobs paying less than social benefit / pension
          const reservaBeneficio = c.beneficioSocialMes + c.beneficioPrevidenciaMes;
          if (reservaBeneficio > 0 && emp.salarioBase < reservaBeneficio * 1.02) {
            if (c.cargo === 'Desempregado') {
              c.ultimaAcao = `Recusou vaga ($${emp.salarioBase}) abaixo do benefício ($${reservaBeneficio})`;
            }
            return false;
          }
          if (c.cargo === 'Desempregado') {
            return emp.salarioBase >= pisoSobrevivencia && desempregadosAptos.has(c.id);
          }
          if (c.cargo === 'Autônomo') {
            const pisoAtracao = Math.max(pisoSobrevivencia, c.rendaAutonomaUltimoMes * 1.15);
            return c.profissao === setorProf
              ? emp.salarioBase >= pisoAtracao * 0.92
              : emp.salarioBase >= pisoAtracao * (c.rendaAutonomaUltimoMes < pisoSobrevivencia ? 0.92 : 1.05);
          }
          return false;
        })
        .sort((a, b) => {
          // o porto chama primeiro quem é pescador e não tem barco (pesca nos barcos da empresa)
          const semBarco = (c: Cidadao) => (emp.porto && c.profissao === 'pescador' && c.barco === false ? 60 : 0);
          const aDes = (a.cargo === 'Desempregado' ? 40 : 0) + semBarco(a);
          const bDes = (b.cargo === 'Desempregado' ? 40 : 0) + semBarco(b);
          return (
            bDes +
            b.sorte * 0.65 +
            b.habilidade * 0.35 +
            aleatorio() * 20 -
            (aDes + a.sorte * 0.65 + a.habilidade * 0.35 + aleatorio() * 20)
          );
        });

      while (vagasRestantes > 0 && livres.length > 0) {
        const w = livres.shift()!;
        w.empresaId = emp.id;
        w.cargo = w.habilidade >= 70 ? 'Operário' : 'Aprendiz';
        w.diasDesempregado = 0;
        w.salarioMensal = emp.salarioBase;
        emp.funcionariosIds.push(w.id);
        contarFechamento(estado, 'CONTRATACAO');
        vagasRestantes -= 1;

        if (w.dinheiro < avgPriceTemp * 12 && emp.caixa > emp.salarioBase * 1.25) {
          const adiant = Math.min(emp.salarioBase * 0.40, emp.caixa * 0.22);
          if (adiant >= 10) {
            emp.caixa -= adiant;
            w.dinheiro += adiant;
            w.totalGanho += adiant;
          }
        }
        w.ultimaAcao = `Contratado por ${emp.nome} ($${emp.salarioBase}/mês)`;
      }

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
        const fatorAumento = 1.10 + aleatorio() * 0.05;
        const novoSalario = Math.min(
          tetoSustentavel,
          Math.max(emp.salarioBase + 8, Math.round(emp.salarioBase * fatorAumento))
        );

        if (novoSalario > emp.salarioBase) {
          emp.salarioBase = novoSalario;
          emp.proLabore = Math.max(emp.proLabore, Math.ceil(emp.salarioBase * 1.1));
          const donoEmp = vivosById.get(emp.donoId);
          if (donoEmp) donoEmp.salarioMensal = emp.proLabore;

          for (const fid of emp.funcionariosIds) {
            const ef = vivosById.get(fid);
            if (ef && ef.salarioMensal < emp.salarioBase && emp.caixa >= emp.salarioBase * 1.35) {
              ef.salarioMensal = Math.round((ef.salarioMensal + emp.salarioBase) / 2);
            }
          }

          const alvosTroca = vivos
            .filter((c) => {
              if (
                c.cargo === 'Dono / CEO' ||
                c.cargo === 'Político' ||
                c.cargo === 'Servidor Público' ||
                c.idadeDias < 16 * 365 ||
                c.empresaId === emp.id
              ) {
                return false;
              }
              const reservaBeneficio = c.beneficioSocialMes + c.beneficioPrevidenciaMes;
              if (reservaBeneficio > 0 && emp.salarioBase < reservaBeneficio * 1.02) {
                return false;
              }
              if (c.empresaId !== null) {
                return emp.salarioBase >= c.salarioMensal * 1.15;
              }
              if (c.cargo === 'Autônomo') {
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
          }
        }
      }
      emp.vagasAbertas = 0;
    }

    // Competitive Startup Creation across all 3 stages
    const ativasAgora = estado.empresas.filter((e) => e.ativa);
    const haGiganteCaro = ativasAgora.some((e) => e.funcionariosIds.length >= 4 || e.margemLucro >= 0.35);

    // Crédito barato = mais tentativas de abrir negócio por mês (e mundos maiores têm mais empreendedores)
    const creditoFacil = limitar((0.03 - estado.jurosEmprestimoMes) / 0.025, 0, 1);
    const tentativasAbertura = Math.max(1, Math.round(escalaMundo(estado) * (1 + 2 * creditoFacil)));
    for (let tentativa = 0; tentativa < tentativasAbertura; tentativa++) {
    if (
      aleatorio() >= pressaoFiscal &&
      !(estado.modoJogo === 'sobrevivencia' && estado.dia < 90)
    ) {
      const empreendedores = vivos
        .filter(
          (c) =>
            c.cargo !== 'Dono / CEO' &&
            c.cargo !== 'Político' &&
            c.cargo !== 'Servidor Público' &&
            (c.empresaId === null || (haGiganteCaro && c.habilidade >= 58)) &&
            c.ambicao >= 56 &&
            c.dinheiro + (c.poupanca || 0) >= 65 &&
            c.idadeDias >= 18 * 365
        )
        .sort((a, b) => b.ambicao + b.dinheiro * 0.2 - (a.ambicao + a.dinheiro * 0.2));

      if (empreendedores.length > 0 && aleatorio() < (haGiganteCaro ? 0.72 : 0.48)) {
        const dono = empreendedores[0];
        // O empreendedor olha o mercado antes de abrir: não entra em setor com estoque encalhado
        // nem em setores sem demanda mínima de viabilidade (sem teto arbitrário de quantidade).
        const ativasHoje = estado.empresas.filter((e) => e.ativa);
        const doSetor = (st: SetorEmpresa) => ativasHoje.filter((e) => e.setor === st);
        const encalheMedio = (st: SetorEmpresa) => {
          const fs = doSetor(st);
          return fs.length > 0 ? fs.reduce((s2, e) => s2 + e.encalheDias, 0) / fs.length : 0;
        };
        const salRefAbertura = Math.max(120, estado.salarioMedioPrivado || 195);
        const setorViavel: Record<SetorEmpresa, boolean> = {
          padaria:
            doSetor('padaria').filter((e) => !e.porto).length === 0 ||
            escassezReal ||
            vivos.length / Math.max(1, doSetor('padaria').length) >= 38,
          mercado:
            doSetor('mercado').length === 0 ||
            vivos.length / doSetor('mercado').length >= 42,
          fazenda_avancada: doSetor('fazenda_avancada').length === 0 || vivos.length / doSetor('fazenda_avancada').length >= 85,
          mina: doSetor('mina').length === 0 || vivos.length / doSetor('mina').length >= 85,
          madeireira: doSetor('madeireira').length === 0 || vivos.length / doSetor('madeireira').length >= 85,
          fabrica: doSetor('fabrica').length === 0 || vivos.length / doSetor('fabrica').length >= 85,
          marcenaria: doSetor('marcenaria').length === 0 || vivos.length / doSetor('marcenaria').length >= 85,
          luxo: doSetor('luxo').length === 0 || vivos.length / doSetor('luxo').length >= 85,
          construtora: doSetor('construtora').length === 0 || vivos.length / doSetor('construtora').length >= 85,
          servicos: doSetor('servicos').length === 0 || vivos.length / doSetor('servicos').length >= 85,
          restaurante: doSetor('restaurante').length === 0 || vivos.length / doSetor('restaurante').length >= 85,
          // só abre transportadora quando há carga suficiente indo a pé para pagar motorista + pró-labore
          transportadora:
            (estado.frete?.unPeUltimoMes ?? 0) >= Math.max(1500, Math.round(salRefAbertura * 11)) ||
            (estado.frete?.ocupacaoUltimoMes ?? 0) > 0.95 ||
            (estado.frete?.demandaOnibusUltimoMes ?? 0) / 30 >= 14,
          usina: false, // usina só abre pelo investimento próprio (executarInvestimentoUsina) ou pelo Estado
          // posto abre quando a ilha tem carros que precisam de combustível
          posto: (estado.carros?.frota ?? 0) >= 20,
          // concessionária abre quando a ilha já roda com carros, caminhões e vans
          concessionaria: frotaVeiculos(estado) >= R.empresas.concessionaria.frotaParaAbrir,
          // exportadora abre quando a comissão sobre o comércio exterior paga pelo menos uma equipe
          exportadora: exportadoraViavel(estado, ativasHoje),
          // o motor bancário usa cofre único (estado.reservaBanco), então só abre se não houver banco ativo
          banco:
            estado.modoJogo !== 'sobrevivencia' &&
            doSetor('banco').length === 0 &&
            doSetor('padaria').length > 0 &&
            doSetor('mercado').length > 0,
          // seguradora única na ilha: abre organicamente no sobrevivência (após banco) ou reabre 180d após falência
          seguradora:
            doSetor('seguradora').length === 0 &&
            doSetor('banco').length > 0 &&
            doSetor('padaria').length > 0 &&
            doSetor('mercado').length > 0 &&
            estado.dia - (estado.seguradora?.diaFalencia ?? -9999) >= REABERTURA_SEGURADORA_DIAS,
          clinica:
            estado.saudeIndividual !== false &&
            (doSetor('clinica').length === 0 || vivos.length / doSetor('clinica').length >= 90),
          vigilancia:
            estado.crimeSeguranca !== false &&
            (estado.policiaPct ?? 0) === 0 &&
            (doSetor('vigilancia').length === 0 || vivos.length / doSetor('vigilancia').length >= 110),
          bar: false, // lazer e mídia abrem na lógica de demanda de lazer em executarLazer
          teatro: false,
          jornal: false,
          radio: false,
        };
        const lucroMedio = (st: SetorEmpresa) => {
          const fs = doSetor(st);
          return fs.length > 0 ? fs.reduce((s2, e) => s2 + e.lucroUltimoCiclo, 0) / fs.length : 1;
        };
        const setorLivre = (st: SetorEmpresa) =>
          setorViavel[st] &&
          encalheMedio(st) < 6 &&
          (doSetor(st).length === 0 || lucroMedio(st) >= salRefAbertura * 0.35);
        // Quem vive da pesca abre um porto (se o armazém dos portos não está encalhado)
        const portosHoje = ativasHoje.filter((e) => e.porto);
        const portoLivre =
          dono.profissao === 'pescador' &&
          (portosHoje.length === 0 || portosHoje.reduce((s2, e) => s2 + e.encalheDias, 0) / portosHoje.length < 8);
        const preferidos: SetorEmpresa[] =
          dono.profissao === 'pescador'
            ? ['padaria']
            : dono.profissao === 'garimpeiro'
              ? ['mina']
              : dono.profissao === 'comerciante'
                ? ['mercado', 'banco', 'seguradora', 'vigilancia', 'clinica', 'exportadora', 'concessionaria', 'posto', 'transportadora', 'restaurante', 'padaria', 'fabrica', 'servicos']
                : dono.profissao === 'fazendeiro'
                  ? ['fazenda_avancada', 'madeireira', 'padaria', 'mercado', 'exportadora']
                  : ['construtora', 'clinica', 'marcenaria', 'transportadora', 'concessionaria', 'posto', 'servicos', 'restaurante', 'padaria', 'fabrica', 'mercado', 'luxo'];
        // Falta comida nas lojas: padaria e mercado passam na frente
        if (escassezReal) preferidos.sort((a) => (a === 'padaria' || a === 'mercado' ? -1 : 1));
        // Cadeia que falta (a ilha tem carros mas nenhuma concessionária, tem comércio mas nenhuma exportadora): passa na frente
        const faltando = (st: SetorEmpresa) => setorViavel[st] && doSetor(st).length === 0;
        if (!escassezReal) preferidos.sort((a, b) => Number(faltando(b)) - Number(faltando(a)));
        const abrirPorto = dono.profissao === 'pescador';
        // Só considera setores cujo custo de abertura cabe em dinheiro + poupança + crédito disponível
        const recursosDono = dono.dinheiro + (dono.poupanca || 0);
        const creditoDisp = capacidadeEmprestimo(estado);
        const cabeNoCapital = (st: SetorEmpresa) => {
          const custoSt = perfilSetor(abrirPorto ? 'porto' : st).custoAbertura;
          return st === 'banco' || st === 'seguradora'
            ? recursosDono >= custoSt + 30
            : recursosDono + creditoDisp >= custoSt;
        };
        const setores = (abrirPorto ? (portoLivre ? preferidos : []) : preferidos.filter(setorLivre)).filter(cabeNoCapital);
        if (setores.length === 0) continue; // sem setor viável ou sem capital/crédito suficiente
        const setor = recursosDono >= 150 && !(faltando(setores[0]) && aleatorio() < 0.6) ? pick(setores) : setores[0];
        const custo = perfilSetor(abrirPorto ? 'porto' : setor).custoAbertura;
        // Usa a poupança para montar o negócio
        if (dono.poupanca > 0) sacarPoupanca(estado, dono, Math.min(dono.poupanca, Math.max(260, custo + 30 - dono.dinheiro)));

        let capProprio = 0;
        let emprestimo = 0;
        if (dono.dinheiro >= custo + 30) {
          capProprio = custo;
          dono.dinheiro -= capProprio;
        } else {
          const necessario = Math.round(custo - Math.max(30, dono.dinheiro * 0.55));
          estado.demandaCreditoAcum = (estado.demandaCreditoAcum ?? 0) + necessario;
          // Com juro alto o empreendedor desiste de abrir negócio financiado
          const topaJuros = aleatorio() < limitar(1.4 - estado.jurosEmprestimoMes * 20, 0.15, 1);
          if (setor !== 'banco' && topaJuros && capacidadeEmprestimo(estado) >= necessario) {
            capProprio = Math.max(30, dono.dinheiro * 0.55);
            dono.dinheiro -= capProprio;
            emprestimo = necessario;
            // O banco libera o dinheiro do cofre (o crédito vira dívida registrada na nova empresa)
            estado.reservaBanco -= emprestimo;
            if (emprestimo > 0) razaoDe(estado).creditoNovo += emprestimo;
          }
        }

        if (capProprio > 0) {
          // Só larga o emprego antigo quando o negócio novo de fato abre
          if (dono.empresaId !== null) {
            const antiga = empresasById.get(dono.empresaId);
            if (antiga) {
              antiga.funcionariosIds = antiga.funcionariosIds.filter((id) => id !== dono.id);
            }
            dono.empresaId = null;
          }
          const salMercadoBase = Math.max(
            pisoSobrevivencia,
            Math.round((estado.salarioMedioMensal || pisoSobrevivencia * 1.25) * 1.02)
          );
          const lojasCount = ativasAgora.filter((e) => e.setor === 'mercado').length;
          let capCaixaBanco = capProprio;
          if (setor === 'banco' && estado.reservaBanco < 100) {
            const paraCofre = Math.round(capProprio * 0.75);
            estado.reservaBanco += paraCofre;
            capCaixaBanco = capProprio - paraCofre;
          }
          const novaEmp = criarEmpresaBase(
            estado.nextEmpresaId++,
            dono,
            setor,
            capCaixaBanco,
            emprestimo,
            estado,
            lojasCount,
            haGiganteCaro ? 0.88 : 0.94,
            salMercadoBase,
            abrirPorto
          );
          estado.empresas.push(novaEmp);
          if (setor === 'seguradora') {
            const st = estatSeguradoraDe(estado);
            st.falida = false;
            st.fatorRisco = Math.max(1.0, Number(Math.min(1.35, st.fatorRisco).toFixed(2)));
          }
          dono.diasDesempregado = 0;
          dono.ultimaAcao = `Abriu ${novaEmp.nome} (${novaEmp.porto ? 'Porto' : NOMES_SETOR_EMPRESA[setor]})`;
          adicionarLog(
            estado,
            'empresa',
            `Dia ${estado.dia}: ${dono.nome} abriu ${novaEmp.nome} (${novaEmp.porto ? 'Porto' : NOMES_SETOR_EMPRESA[setor]})${emprestimo > 0 ? ` com $${emprestimo} do banco` : ''}.`
          );
        }
      }
    }
    }

    // 9b1. Modo sobrevivência: o banco só surge quando o mob mais rico do mapa tiver dinheiro guardado
    // suficiente. Ele usa esse dinheiro para criar o banco e o fundo de reserva externo, começando sozinho
    // até juntar recursos para contratar o primeiro funcionário.
    if (
      estado.modoJogo === 'sobrevivencia' &&
      !estado.empresas.some((e) => e.ativa && e.setor === 'banco')
    ) {
      const escalaPop = Math.max(0.67, (estado.populacaoReferencia || 60) / 60);
      const custoBancoSobrev = Math.round(
        R.banco.capitalAberturaSobrevivencia * escalaPop * Math.max(1, pressaoMonetaria)
      );
      const reservaPessoal = Math.max(100, Math.round(avgPriceTemp * 45));
      const maisRico = vivos
        .filter(
          (c) =>
            c.idadeDias >= 18 * 365 &&
            c.cargo !== 'Político' &&
            c.cargo !== 'Servidor Público'
        )
        .sort((a, b) => b.dinheiro + (b.poupanca || 0) - (a.dinheiro + (a.poupanca || 0)))[0];
      if (maisRico) {
        const disponivelTotal =
          maisRico.dinheiro + Math.min(maisRico.poupanca || 0, Math.max(0, estado.reservaBanco));
        if (disponivelTotal >= custoBancoSobrev + reservaPessoal) {
          const antiga = maisRico.empresaId !== null ? empresasById.get(maisRico.empresaId) : undefined;
          const ehDonoAntiga = Boolean(antiga && antiga.ativa && antiga.donoId === maisRico.id);
          const equipeAntiga =
            ehDonoAntiga && antiga
              ? antiga.funcionariosIds.filter((id) => id !== maisRico.id && vivosById.has(id))
              : [];
          const bloqueadoUnicaEssencial =
            ehDonoAntiga &&
            antiga &&
            equipeAntiga.length === 0 &&
            (antiga.setor === 'padaria' || antiga.setor === 'mercado') &&
            estado.empresas.filter((e) => e.ativa && e.setor === antiga.setor).length <= 1;
          if (!bloqueadoUnicaEssencial) {
            if (maisRico.dinheiro < custoBancoSobrev + reservaPessoal && (maisRico.poupanca || 0) > 0) {
              sacarPoupanca(estado, maisRico, custoBancoSobrev + reservaPessoal - maisRico.dinheiro);
            }
            if (maisRico.dinheiro >= custoBancoSobrev + reservaPessoal) {
              if (antiga && antiga.ativa) {
                if (ehDonoAntiga) {
                  if (equipeAntiga.length > 0) {
                    const sucId = [...equipeAntiga].sort((a, b) => {
                      const ca = vivosById.get(a)!;
                      const cb = vivosById.get(b)!;
                      return cb.esforco + cb.habilidade - (ca.esforco + ca.habilidade);
                    })[0];
                    const suc = vivosById.get(sucId);
                    if (suc) {
                      antiga.donoId = suc.id;
                      antiga.funcionariosIds = equipeAntiga.filter((id) => id !== suc.id);
                      suc.cargo = 'Dono / CEO';
                      suc.salarioMensal = antiga.proLabore;
                      suc.ultimaAcao = `Assumiu comando de ${antiga.nome}`;
                    }
                  } else {
                    if (antiga.caixa > 0) {
                      const pagDiv = Math.min(antiga.caixa, antiga.dividaBanco);
                      if (pagDiv > 0) {
                        estado.reservaBanco += pagDiv;
                        antiga.dividaBanco -= pagDiv;
                        antiga.caixa -= pagDiv;
                        razaoDe(estado).amortizado += pagDiv;
                      }
                      maisRico.dinheiro += antiga.caixa;
                      antiga.caixa = 0;
                    }
                    if (antiga.dividaBanco > 0) registrarCaloteBanco(estado, antiga.dividaBanco);
                    antiga.ativa = false;
                  }
                } else {
                  antiga.funcionariosIds = antiga.funcionariosIds.filter((id) => id !== maisRico.id);
                }
                maisRico.empresaId = null;
              }
              const aporte = Math.max(
                custoBancoSobrev,
                Math.round((maisRico.dinheiro - reservaPessoal) * 0.85)
              );
              maisRico.dinheiro -= aporte;
              const paraExterna = Math.round(aporte * R.banco.fracaoAberturaReservaExterna);
              const paraCofre = Math.min(
                aporte - paraExterna,
                Math.round(aporte * R.banco.fracaoAberturaCofreLocal)
              );
              const paraCaixa = Math.max(1, aporte - paraExterna - paraCofre);
              estado.reservaExternaBanco = (estado.reservaExternaBanco ?? 0) + paraExterna;
              estado.reservaBanco += paraCofre;
              const salMercadoBase = Math.max(
                pisoSobrevivencia,
                Math.round((estado.salarioMedioMensal || pisoSobrevivencia * 1.25) * 1.02)
              );
              const lojasCount = ativasAgora.filter((e) => e.setor === 'mercado').length;
              const novoBanco = criarEmpresaBase(
                estado.nextEmpresaId++,
                maisRico,
                'banco',
                paraCaixa,
                0,
                estado,
                lojasCount,
                1.0,
                salMercadoBase,
                false
              );
              novoBanco.vagasAbertas = 0;
              estado.empresas.push(novoBanco);
              empresasById.set(novoBanco.id, novoBanco);
              maisRico.diasDesempregado = 0;
              maisRico.ultimaAcao = `Fundou ${novoBanco.nome} com $${aporte} guardados`;
              adicionarLog(
                estado,
                'empresa',
                `Dia ${estado.dia}: ${maisRico.nome} (mais rico da ilha) fundou ${novoBanco.nome} com $${aporte} guardados ($${paraExterna} no fundo de reserva externo, $${paraCofre} no cofre e $${paraCaixa} no caixa) e começa trabalhando sozinho.`
              );
            }
          }
        }
      }
    }

    // 9b2. Consumo das famílias com folga: quem tem muito mais do que precisa gasta parte em serviços
    // e bens (reformas, móveis, luxo). No modo sobrevivência sem banco, os cidadãos guardam o dinheiro
    // que sobra consigo mesmos até o mais rico juntar o suficiente para fundar o banco.
    const semBancoSobrev =
      estado.modoJogo === 'sobrevivencia' && !estado.empresas.some((e) => e.ativa && e.setor === 'banco');
    if (!semBancoSobrev) {
      const folgaMinima = Math.max(150, avgPriceTemp * 90);
      const artesaosServico = vivos.filter(
        (c) => c.profissao === 'artesao' && c.empresaId === null && c.cargo === 'Autônomo' && c.idadeDias >= 16 * 365
      );
      const fabricasEluxo = estado.empresas.filter(
        (e) => e.ativa && (e.setor === 'fabrica' || e.setor === 'luxo' || e.setor === 'marcenaria')
      );
      // Onde há construtora ou prestadora, a reforma e o serviço dos ricos vão para elas (com equipe), não para o artesão
      const firmasServico = estado.empresas.filter((e) => e.ativa && ehSetorServico(e.setor));
      const taxaConsumo = Math.max(0, estado.aliquotaImposto / 100);
      for (const c of vivos) {
        if (c.idadeDias < 18 * 365) continue;
        const riqueza = c.dinheiro + (c.poupanca || 0);
        if (riqueza <= folgaMinima * 2) continue;
        const gasto = (riqueza - folgaMinima * 2) * 0.05;
        if (gasto < 5) continue;
        if (c.dinheiro < gasto) sacarPoupanca(estado, c, gasto - c.dinheiro);
        const pago = Math.min(gasto, c.dinheiro);
        if (pago < 5) continue;
        c.dinheiro -= pago;
        c.totalGasto += pago;
        const base = pago / (1 + taxaConsumo);
        receberImposto(estado, 'consumo', pago - base);
        // metade em serviços de artesãos autônomos, metade em bens de fábricas e ateliês
        const temServico = firmasServico.length > 0 || artesaosServico.length > 0;
        const parteServico = temServico ? (fabricasEluxo.length > 0 ? 0.5 : 1) : 0;
        registrarGasto(estado, 'servicos', pago * parteServico);
        registrarGasto(estado, 'bens', pago * (1 - parteServico));
        if (parteServico > 0 && firmasServico.length > 0) {
          const fs = firmasServico[Math.floor(aleatorio() * firmasServico.length)];
          const valor = base * parteServico;
          fs.caixa += valor;
          fs.receitaCiclo += valor;
          // a encomenda pede gente: conta como clientes à espera (por dia, ao longo do mês)
          const precoAtend = Math.max(1, fs.custoUnitario * (1 + fs.margemLucro));
          fs.demandaReprimidaServico = (fs.demandaReprimidaServico ?? 0) + valor / precoAtend / 30;
        } else if (parteServico > 0) {
          const art = artesaosServico[Math.floor(aleatorio() * artesaosServico.length)];
          art.dinheiro += base * parteServico;
          art.totalGanho += base * parteServico;
          art.rendaAutonomaCiclo += base * parteServico;
        }
        const restante = base * (1 - parteServico);
        if (restante > 0) {
          if (fabricasEluxo.length > 0) {
            const fab = fabricasEluxo[Math.floor(aleatorio() * fabricasEluxo.length)];
            fab.caixa += restante;
            fab.receitaCiclo += restante;
          } else {
            const recebedor = vivos[Math.floor(aleatorio() * vivos.length)];
            recebedor.dinheiro += restante;
            recebedor.totalGanho += restante;
          }
        }
      }
    }
  }

  depositoDiarioEmpresas(estado, vivosById);

  // 9c. Mercado bancário: a cada 30 dias no modo realista, a cada 10 dias no modo jogo
  if (estado.dia % parametrosRitmo(estado).intervaloBancoDias === 0) {
    executarMercadoBancario(estado, vivos, avgPriceTemp, estado.dia % 30 === 0);
  }

  // 9c2. Capital: obras de bens de capital, investimento e ciclo econômico
  executarCapital(estado, vivos);

  // 9d. Moradia: herança, aluguel, compra de casas, construtores
  processarMoradia(estado, avgPriceTemp, taxaImposto);

  // 9e. Lazer: ânimo, bares e teatros
  executarLazer(estado, vivos, avgPriceTemp, taxaImposto);
  const casasPorId = new Map<number, Casa>((estado.casas ?? []).map((h) => [h.id, h]));

  // 10. Reforma: o dono contrata uma construtora para ampliar a própria casa (ninguém ergue casa sozinho;
  //     sem construtora aberta na ilha, não há reforma). Quem mora de favor ou de aluguel não reforma.
  const construtorasReforma = estado.empresas.filter((e) => e.ativa && e.setor === 'construtora' && vivosById.has(e.donoId));
  for (const c of construtorasReforma.length > 0 ? vivos : []) {
    if (c.idadeDias < 16 * 365 || c.comida < 1 || c.diasSemComer > 0) continue;
    const minhaCasa = c.casaId != null ? casasPorId.get(c.casaId) : undefined;
    if (!minhaCasa || minhaCasa.donoId !== c.id || minhaCasa.predio || minhaCasa.nivel === 0) continue;

    const folgaComida = avgPriceTemp * 5.0;
    const ordTier = estado.modoJogo === 'sobrevivencia' ? 0 : ORDEM_TIERS[c.tier];
    // Casa é compra grande: conta o dinheiro em mãos + a poupança
    const disp = c.dinheiro + (c.poupanca || 0);
    let custo = 0;
    let prox: NivelCasa | null = null;
    if (minhaCasa.nivel === 1 && (disp >= 250 || ordTier >= 3) && disp >= 105 + folgaComida && aleatorio() < 0.20) {
      custo = 105;
      prox = 2;
    } else if (
      // mansão é rara: só quem tem patrimônio de verdade (corrigido pela inflação), não basta ser da elite
      minhaCasa.nivel === 2 &&
      disp >= R.moradia.mansaoPatrimonioMinimo * escalaPrecoMoradia(estado) &&
      disp >= 190 + folgaComida &&
      aleatorio() < R.moradia.mansaoChanceDia
    ) {
      custo = 190;
      prox = 3;
    }

    if (prox !== null && c.dinheiro < custo + folgaComida) {
      sacarPoupanca(estado, c, custo + folgaComida - c.dinheiro);
      if (c.dinheiro < custo + folgaComida) prox = null; // banco sem dinheiro vivo: obra adiada
    }

    if (prox !== null) {
      const emp = pick(construtorasReforma);
      c.dinheiro -= custo;
      c.totalGasto += custo;
      registrarGasto(estado, 'moradia', custo);
      const imp = custo - custo / (1 + taxaImposto);
      emp.caixa += custo - imp;
      emp.receitaCiclo += custo - imp;
      receberImposto(estado, 'consumo', imp);
      c.nivelCasa = prox;
      minhaCasa.nivel = prox;
      minhaCasa.valor = Math.round(
        { 0: 25, 1: 90, 2: 190, 3: 380 }[prox] * limitar((estado.precoMedioComida || precoComidaRef()) / precoComidaRef(), 1, 30)
      );
      estado.casasConstruidas += 1;
      c.ultimaAcao = `Contratou a ${emp.nome}: reformou a casa para ${NOMES_NIVEL_CASA[prox]} ($${custo})`;
      if (prox === 3) {
        adicionarLog(estado, 'construcao', `Dia ${estado.dia}: ${c.nome} (${c.tier}) contratou a ${emp.nome} e ergueu uma Mansão Nobre.`);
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
  executarSubsistencia(estado, vivos);

  for (const c of vivos) {
    const consumo = c.idadeDias < 16 * 365 ? 0.5 : 1.0;
    if (c.comida >= consumo) {
      c.comida -= consumo;
      c.diasSemComer = 0;
    } else if (c.profissao === 'fazendeiro' && c.graos >= 1) {
      // Subsistence grain safeguard: farmers don't starve on their own farm
      c.graos -= 1;
      c.diasSemComer = 0;
    } else if (c.graos >= 1 && c.cargo === 'Dono / CEO') {
      // Dono com grãos guardados (ex.: fazenda avançada) come o que tem em casa
      c.graos -= 1;
      c.diasSemComer = 0;
    } else if (
      c.cargo === 'Dono / CEO' &&
      c.empresaId !== null &&
      (() => {
        const ep = estado.empresas.find((x) => x.id === c.empresaId && x.ativa);
        return Boolean(
          ep && ep.estoqueProduto >= 1 && (ep.setor === 'padaria' || ep.setor === 'mercado' || ep.setor === 'fazenda_avancada')
        );
      })()
    ) {
      // Dono de empresa de alimentos nunca morre de fome com o estoque cheio: come da própria produção
      const ep = estado.empresas.find((x) => x.id === c.empresaId)!;
      ep.estoqueProduto -= 1;
      c.diasSemComer = 0;
    } else if (c.profissao === 'pescador' && (c.peixe ?? 0) >= 1) {
      // O pescador também come do próprio barco
      c.peixe = (c.peixe ?? 0) - 1;
      c.diasSemComer = 0;
    } else if (
      c.idadeDias >= 16 * 365 &&
      c.diasSemComer >= 1 &&
      (() => {
        const loja = vendedoresVarejo.find((v) => v.estoqueRestante >= 1 && c.dinheiro >= v.precoVenda * 1.05);
        if (!loja) return false;
        // Adulto com fome e dinheiro compra pão de emergência numa loja com estoque (o dinheiro vai para o vendedor)
        c.dinheiro -= loja.precoVenda;
        c.totalGasto += loja.precoVenda;
        registrarGasto(estado, 'comida', loja.precoVenda);
        registrarVendaVarejo(loja);
        c.diasSemComer = 0;
        c.ultimaAcao = 'Comprou pão de emergência depois de um dia sem comer';
        return true;
      })()
    ) {
      // (compra de emergência feita acima)
    } else if (c.idadeDias < 16 * 365) {
      const pai = c.paiId ? vivosById.get(c.paiId) : undefined;
      const mae = c.maeId ? vivosById.get(c.maeId) : undefined;
      const pais = [pai, mae].filter((p): p is Cidadao => Boolean(p && p.vivo));
      const provedorComida =
        pais.find((p) => p.comida >= 1.0) ??
        vivos.find((p) => p.vivo && p.comida >= 1.5 && p.id !== c.id);
      const provedorGraos =
        pais.find((p) => p.profissao === 'fazendeiro' && p.graos >= 2) ??
        vivos.find((p) => p.vivo && p.profissao === 'fazendeiro' && p.graos >= 4);
      // Pais com dinheiro compram a comida do filho numa loja de verdade (o dinheiro vai para o vendedor)
      const lojaComEstoque = vendedoresVarejo.find((v) => v.estoqueRestante >= 1);
      const provedorDin = lojaComEstoque
        ? pais.find((p) => p.dinheiro >= lojaComEstoque.precoVenda * 1.1)
        : undefined;
      const chanceMerenda = limitar(
        (Math.max(estado.investimentoEducacaoPct, estado.investimentoSaudePct) - 10) / 30,
        0,
        1
      );
      if (provedorComida) {
        provedorComida.comida -= consumo;
        c.diasSemComer = 0;
      } else if (provedorGraos) {
        provedorGraos.graos -= 1;
        c.diasSemComer = 0;
      } else if (provedorDin && lojaComEstoque) {
        provedorDin.dinheiro -= lojaComEstoque.precoVenda;
        provedorDin.totalGasto += lojaComEstoque.precoVenda;
        registrarGasto(estado, 'comida', lojaComEstoque.precoVenda);
        registrarVendaVarejo(lojaComEstoque);
        c.comida += 1 - consumo; // a criança come meia porção e guarda o resto
        c.diasSemComer = 0;
      } else if (aleatorio() < chanceMerenda) {
        // Public school/clinic child nutrition safety net
        c.diasSemComer = 0;
      } else {
        c.diasSemComer += 1;
      }
    } else if (
      (c.cargo === 'Desempregado' || (c.cargo === 'Autônomo' && c.empresaId === null && c.dinheiro < avgPrice * 2)) &&
      c.diasSemComer >= 2
    ) {
      // (autônomo sem renda, como o garimpeiro sem comprador de minério, também recebe a ajuda)
      // Community grain charity keeps unemployed workers alive (but unable to buy retail bread) during tax slumps
      const doador = vivos.find((p) => p.vivo && p.profissao === 'fazendeiro' && p.graos >= 5);
      if (doador) {
        doador.graos -= 1;
        c.diasSemComer = 1;
        c.ultimaAcao = 'Sobrevivendo com doação comunitária enquanto busca emprego';
      } else {
        c.diasSemComer += 1;
      }
    } else if (
      c.diasSemComer >= 2 &&
      aleatorio() < 0.35 * limitar((estado.investimentoSaudePct - 40) / 40, 0, 1)
    ) {
      // Public clinic nutrition emergency intervention reduces preventable deaths (cresce aos poucos com o investimento)
      c.ultimaAcao = 'Atendido pelo posto de saúde pública';
    } else {
      c.diasSemComer += 1;
    }

    const idadeAnos = c.idadeDias / 365;
    // Saúde pública dá chance crescente de aguentar 1 dia a mais sem comer (antes: degrau em 50%)
    const chanceDiaExtra = limitar((estado.investimentoSaudePct - 20) / 40, 0, 1);
    const limiteInanicao = aleatorio() < chanceDiaExtra ? 4 : 3;
    if (c.diasSemComer >= limiteInanicao) {
      c.vivo = false;
      c.causaMorte = 'fome';
      contarFechamento(estado, 'morte_fome:' + c.cargo + (c.empresaId !== null ? '(emp)' : ''));
      mortesFomeHoje += 1;
      estado.mortesPorFome += 1;
      if (c.profissao === 'artesao') mortesArtesaos += 1;
      else mortesFazendeiros += 1;
      c.ultimaAcao = `Faleceu por inanição (${limiteInanicao} dias sem comer)`;
      falecidosHoje.push(c);
    } else if (c.morteDoencaPendente) {
      c.vivo = false;
      c.causaMorte = 'doenca';
      c.morteDoencaPendente = false;
      estado.mortesPorDoenca = (estado.mortesPorDoenca ?? 0) + 1;
      c.ultimaAcao = `Faleceu de doença (${c.doenca?.nome ?? 'doença'})`;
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

  const sobreviventesPosMorte = estado.cidadaos.filter((c) => c.vivo);
  const survById = new Map<number, Cidadao>(sobreviventesPosMorte.map((s) => [s.id, s]));

  // HERANÇA (regra única, sem depender da alíquota estar em 0 ou não):
  // herdeiros = filhos vivos → senão pais vivos → senão irmãos vivos.
  // Com herdeiros: o Estado cobra imposto sobre herança (1/4 da alíquota geral, como o ITCMD de 4–8%).
  // Sem herdeiros: herança vacante, tudo vai para o Estado (como na lei brasileira).
  const fiscHer = fiscalAvancado(estado);
  const aliquotaHeranca = fiscHer
    ? Math.min(0.95, fiscHer.herancaPct / 100)
    : Math.min(1, Math.max(0, estado.aliquotaImposto) / 100) * 0.25;
  const encontrarHerdeiros = (falecido: Cidadao): Cidadao[] => {
    const filhos = falecido.filhosIds
      .map((fid) => survById.get(fid))
      .filter((f): f is Cidadao => Boolean(f && f.vivo));
    // Com casamentos ligados, o cônjuge vivo herda junto com os filhos
    const conj = estado.casamentos && falecido.conjugeId != null ? survById.get(falecido.conjugeId) : undefined;
    if (conj && conj.vivo) return [conj, ...filhos];
    if (filhos.length > 0) return filhos;
    const pais = [falecido.paiId, falecido.maeId]
      .map((id) => (id !== null ? survById.get(id) : undefined))
      .filter((p): p is Cidadao => Boolean(p && p.vivo));
    if (pais.length > 0) return pais;
    const irmaosIds = new Set<number>();
    for (const p of [falecido.paiId, falecido.maeId]) {
      if (p === null) continue;
      const genitor = estado.cidadaos.find((x) => x.id === p);
      for (const fid of genitor?.filhosIds ?? []) if (fid !== falecido.id) irmaosIds.add(fid);
    }
    return [...irmaosIds]
      .map((id) => survById.get(id))
      .filter((s): s is Cidadao => Boolean(s && s.vivo));
  };
  const recolherAoEstado = (valor: number): void => {
    if (valor <= 0) return;
    estado.caixaGoverno += valor;
    estado.arrecadacaoCiclo += valor;
  };

  for (const falecido of falecidosHoje) {
    const herdeiros = encontrarHerdeiros(falecido);
    // Auxílio-família / seguro de vida pago diretamente aos dependentes vivos (fora do espólio/ITCMD)
    acionarSeguroVida(estado, falecido, herdeiros, survById);
    let espolio = 0; // dinheiro do espólio a dividir entre herdeiros (ou ir ao Estado)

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

    if (empOwned) {
      if (herdeiros.length > 0) {
        const sucessor = [...herdeiros].sort((a, b) => {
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
        empOwned.funcionariosIds = empOwned.funcionariosIds.filter((id) => id !== sucessor.id);
        sucessor.empresaId = empOwned.id;
        sucessor.cargo = 'Dono / CEO';
        sucessor.salarioMensal = empOwned.proLabore;
        sucessor.ultimaAcao = `Herdou ${empOwned.nome} de ${falecido.nome}`;
      } else {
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
                  x.dinheiro >= 55 + avgPrice * 6
              )
              .sort((a, b) => b.dinheiro + b.ambicao - (a.dinheiro + a.ambicao))[0]
          : undefined;

        const lance = arrematante
          ? Math.min(
              Math.max(0, arrematante.dinheiro - avgPrice * 6),
              arrematante.dinheiro * 0.45,
              Math.max(40, empOwned.valorMercado * 0.45)
            )
          : 0;

        if (arrematante && lance >= 35) {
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
          // O valor do leilão é do espólio (sem herdeiros, vai para o Estado logo abaixo)
          espolio += lance;
        } else {
          // Empresa fecha: o caixa paga o banco primeiro (só até a dívida); o resto entra no espólio
          const pagoBanco = Math.min(Math.max(0, empOwned.caixa), empOwned.dividaBanco);
          estado.reservaBanco += pagoBanco;
          const caloteMorte = Math.max(0, empOwned.dividaBanco - pagoBanco);
          if (pagoBanco > 0) razaoDe(estado).amortizado += pagoBanco;
          if (caloteMorte > 0) registrarCaloteBanco(estado, caloteMorte);
          espolio += Math.max(0, empOwned.caixa - pagoBanco);
          empOwned.caixa = 0;
          empOwned.dividaBanco = 0;
          for (const fid of empOwned.funcionariosIds) {
            const f = survById.get(fid);
            if (f) {
              const salFuncAntes = f.salarioMensal;
              f.empresaId = null;
              f.cargo = 'Desempregado';
              f.diasDesempregado = 0;
              f.salarioMensal = 0;
              if (empOwned.setor !== 'seguradora') {
                acionarSeguroDesemprego(estado, f, salFuncAntes, `Empresa ${empOwned.nome} encerrou`);
              }
            }
          }
          empOwned.funcionariosIds = [];
          empOwned.ativa = false;
          if (empOwned.setor === 'seguradora') {
            cancelarTodasApolices(estado);
            const st = estatSeguradoraDe(estado);
            st.falida = true;
            st.diaFalencia = estado.dia;
          }
        }
      }
    }

    espolio += Math.max(0, falecido.dinheiro);
    falecido.dinheiro = 0;

    if (herdeiros.length > 0) {
      const imposto = espolio * aliquotaHeranca;
      recolherAoEstado(imposto);
      contarImposto(estado, 'heranca', imposto);
      if (fiscHer) registrarFiscal(estado, 'heranca', imposto, false);
      const cota = (espolio - imposto) / herdeiros.length;
      // A poupança passa de conta para conta (não precisa sair do banco)
      const saldoBanco = (falecido.poupanca || 0) + (falecido.fundoPrevidencia || 0);
      const impostoPoupanca = saldoBanco * aliquotaHeranca;
      const cotaPoupanca = (saldoBanco - impostoPoupanca) / herdeiros.length;
      if (impostoPoupanca > 0) {
        const recebido = Math.min(impostoPoupanca, Math.max(0, estado.reservaBanco));
        estado.reservaBanco -= recebido;
        recolherAoEstado(recebido);
        contarImposto(estado, 'heranca', recebido);
        if (fiscHer) registrarFiscal(estado, 'heranca', recebido, false);
      }
      for (const h of herdeiros) {
        h.dinheiro += cota;
        h.totalGanho += cota;
        h.poupanca = (h.poupanca || 0) + Math.max(0, cotaPoupanca);
        if (cota + cotaPoupanca >= 1) {
          h.ultimaAcao = `Herdou $${(cota + cotaPoupanca).toFixed(0)} de ${falecido.nome}`;
        }
      }
    } else {
      // Herança vacante: o Estado fica com tudo; a poupança sai do banco até onde houver dinheiro no cofre
      recolherAoEstado(espolio);
      const saldoBancoVacante = (falecido.poupanca || 0) + (falecido.fundoPrevidencia || 0);
      if (saldoBancoVacante > 0) {
        const recebido = Math.min(saldoBancoVacante, Math.max(0, estado.reservaBanco));
        estado.reservaBanco -= recebido;
        recolherAoEstado(recebido);
      }
    }
    falecido.poupanca = 0;
    falecido.fundoPrevidencia = 0;
  }
  estado.depositosBanco = somarDepositos(estado, sobreviventesPosMorte);
  if (estado.dia % 30 === 0 && fiscalAvancado(estado)) {
    executarFugaECarga(estado, sobreviventesPosMorte, survById);
    estado.depositosBanco = somarDepositos(estado, estado.cidadaos.filter((c) => c.vivo));
  }

  // 11c. Real Total Fertility Rate (TFR - Filhos/Mulher), Demographic Transition & Anti-Extinction (<30)
  let vivosCount = sobreviventesPosMorte.length;
  const escassezPctAtual =
    compradores.length > 0 ? (compradoresSemComida / compradores.length) * 100 : 0;

  // Capacidade do território proporcional ao mundo (antes: números fixos da vila de 60,
  // que travavam nascimentos em mundos grandes). Limite absoluto de 650 por desempenho.
  const escalaPop = escalaMundo(estado);
  const tetoPopulacao = Math.min(650, Math.round(145 * escalaPop));
  if (estado.dia % 30 === 0 && vivosCount >= 2) {
    const ocupacao = vivosCount / tetoPopulacao;
    const capacidadeFactor =
      ocupacao >= 0.93
        ? 0.25
        : ocupacao >= 0.79
          ? 0.55
          : ocupacao >= 0.655
            ? 0.85
            : ocupacao < 0.31
              ? 1.38
              : 1.05;

    const mulheresFerteis = sobreviventesPosMorte
      .filter((c) => {
        const ia = c.idadeDias / 365;
        return (
          c.sexo === 'F' &&
          ia >= 18 &&
          ia <= 45 &&
          c.diasSemComer < 2 &&
          c.filhosGerados < 11 &&
          estado.dia - c.ultimoDiaFilho >= 330
        );
      })
      .sort(() => aleatorio() - 0.5);

    const paisDisponiveis = sobreviventesPosMorte
      .filter((c) => c.sexo === 'M' && c.idadeDias >= 18 * 365 && c.diasSemComer < 2)
      .sort(() => aleatorio() - 0.5);

    for (let i = 0; i < mulheresFerteis.length && vivosCount < tetoPopulacao; i++) {
      const mae = mulheresFerteis[i];
      const conjMae =
        estado.casamentos && mae.conjugeId != null ? sobreviventesPosMorte.find((x) => x.id === mae.conjugeId) : undefined;
      const pai =
        conjMae ??
        paisDisponiveis[i % Math.max(1, paisDisponiveis.length)] ??
        sobreviventesPosMorte.find((x) => x.id !== mae.id && x.idadeDias >= 18 * 365) ??
        mae;

      const metaFilhos = calcularMetaFecundidadeMulher(estado, mae, avgPrice, escassezPctAtual);
      if (mae.filhosGerados >= metaFilhos) continue;

      const idadeMaeAnos = mae.idadeDias / 365;
      const anosRestantes = Math.max(2, 45 - idadeMaeAnos);
      const restante = Math.max(0, metaFilhos - mae.filhosGerados);
      const taxaAnualAlvo = Math.min(0.85, restante / anosRestantes);

      // Severe physical famine curtails fertility for higher tiers, while Base maintains high-birth survival meta
      const fomeExtremaNaoBase =
        mae.tier !== 'Base da Pirâmide' && escassezPctAtual > 35 && mae.comida < 0.5;
      const fatorFome = fomeExtremaNaoBase ? 0.30 : 1.0;

      // Com casamentos ligados, o casal tem mais filhos do que quem não tem parceiro
      const fatorCasal = estado.casamentos ? (conjMae ? 1.3 : 0.5) : 1;
      let chanceMensal = (taxaAnualAlvo / 12) * capacidadeFactor * fatorFome * fatorCasal;
      if (vivosCount < 35 * escalaPop && mae.diasSemComer === 0) {
        chanceMensal = Math.max(chanceMensal, 0.10);
      }

      if (aleatorio() < chanceMensal) {
        const doteMae = Math.min(mae.dinheiro * 0.08, 18);
        const dotePai = pai.id !== mae.id ? Math.min(pai.dinheiro * 0.08, 18) : 0;
        const dote = doteMae + dotePai;
        mae.dinheiro -= doteMae;
        mae.totalGasto += doteMae;
        if (dotePai > 0) {
          pai.dinheiro -= dotePai;
          pai.totalGasto += dotePai;
        }

        mae.ultimoDiaFilho = estado.dia;
        mae.filhosGerados += 1;
        if (pai.id !== mae.id) {
          pai.ultimoDiaFilho = estado.dia;
          pai.filhosGerados += 1;
        }

        const vivosAtuais = estado.cidadaos.filter((x) => x.vivo);
        const fazCount = vivosAtuais.filter((x) => x.profissao === 'fazendeiro').length;
        const comCount = vivosAtuais.filter((x) => x.profissao === 'comerciante').length;
        const propFaz = fazCount / Math.max(1, vivosAtuais.length);
        const propCom = comCount / Math.max(1, vivosAtuais.length);
        const pescCount = vivosAtuais.filter((x) => x.profissao === 'pescador').length;
        const temPorto = estado.empresas.some((e) => e.ativa && e.porto);
        const novaProfissao: Profissao =
          temPorto && pescCount / Math.max(1, vivosAtuais.length) < 0.07
            ? 'pescador'
            : propFaz < 0.34
            ? 'fazendeiro'
            : propCom < 0.18
              ? 'comerciante'
              : aleatorio() < 0.38
                ? 'fazendeiro'
                : 'artesao';

        const origemBase = mae.tier === 'Base da Pirâmide' || pai.tier === 'Base da Pirâmide';
        const genetica: GeneticaOpcional = {
          esforco: herdarAtributo(mae.esforco, pai.esforco, origemBase),
          habilidade: herdarAtributo(mae.habilidade, pai.habilidade, origemBase),
          ambicao: herdarAtributo(mae.ambicao, pai.ambicao, origemBase),
          altruismo: herdarAtributo(mae.altruismo, pai.altruismo, origemBase),
          paiId: pai.id !== mae.id ? pai.id : null,
          maeId: mae.id,
          sexo: aleatorio() < 0.5 ? 'F' : 'M',
          tierNascimento: mae.tier,
        };

        const novo = criarCidadao(
          estado.nextId++,
          novaProfissao,
          Math.floor(aleatorio() * 30),
          30,
          estado,
          nomesUsados,
          0,
          dote,
          1.5,
          avgPrice,
          genetica
        );
        aplicarAjusteExpectativaSaude(estado, novo);
        // Preferência temporal: puxa a média dos pais (hábito de poupar passa em casa), com variação própria
        novo.preferenciaTemporal = Math.round(
          limitar((impaciencia(mae) + impaciencia(pai)) / 2 + (aleatorio() - 0.5) * 36, 5, 95)
        );
        novo.ultimaAcao =
          pai.id !== mae.id
            ? `Nasceu filho(a) de ${mae.nome.split(' ')[0]} & ${pai.nome.split(' ')[0]}`
            : `Nasceu filho(a) de ${mae.nome.split(' ')[0]}`;
        mae.filhosIds.push(novo.id);
        if (pai.id !== mae.id) pai.filhosIds.push(novo.id);

        estado.cidadaos.push(novo);
        estado.diasNascimentos.push(estado.dia);
        vivosCount += 1;
        nascimentosHoje += 1;
        estado.nascimentos += 1;
      }
    }
  }

  // Trava Anti-Extinção: if population drops below ~half of the founding size, boat immigrants arrive
  const limiarExtincao = Math.max(20, Math.round(30 * escalaPop));
  if (vivosCount < limiarExtincao && estado.dia - estado.ultimoDiaImigracao >= 15) {
    const qtdImigrantes = Math.min(Math.round(8 * escalaPop), limiarExtincao + 2 - vivosCount);
    const profsImig: Profissao[] = ['fazendeiro', 'artesao', 'comerciante', 'pescador'];
    for (let k = 0; k < qtdImigrantes; k++) {
      const prof = profsImig[k % profsImig.length];
      const imig = criarCidadao(
        estado.nextId++,
        prof,
        k,
        qtdImigrantes,
        estado,
        nomesUsados,
        18 + (k % 9),
        Math.max(120, Math.round(estado.dinheiroPerCapitaBase * 1.1)),
        2.5,
        avgPrice,
        {
          esforco: 45 + Math.floor(aleatorio() * 45),
          habilidade: 40 + Math.floor(aleatorio() * 45),
          ambicao: 40 + Math.floor(aleatorio() * 50),
          altruismo: 30 + Math.floor(aleatorio() * 55),
          paiId: null,
          maeId: null,
          sexo: k % 2 === 0 ? 'F' : 'M',
          tierNascimento: 'Classe Trabalhadora',
        }
      );
      aplicarAjusteExpectativaSaude(estado, imig);
      imig.ultimaAcao = 'Chegou de barco (Imigração anti-extinção)';
      estado.cidadaos.push(imig);
      razaoDe(estado).imigrantes += Math.max(0, imig.dinheiro);
      vivosCount += 1;
    }
    estado.ultimoDiaImigracao = estado.dia;
    adicionarLog(
      estado,
      'demografia',
      `Dia ${estado.dia}: Trava Anti-Extinção (< ${limiarExtincao} hab.) — barco trouxe ${qtdImigrantes} imigrantes para garantir continuidade da sociedade.`
    );
  }

  if (estado.cidadaos.length > 260) {
    const vivosKeep = estado.cidadaos.filter((c) => c.vivo);
    const mortosKeep = estado.cidadaos.filter((c) => !c.vivo).slice(-120);
    estado.cidadaos = [...mortosKeep, ...vivosKeep];
  }
  if (estado.empresas.length > 45) {
    estado.empresas = estado.empresas.filter((e) => e.ativa);
  }

  // 12. Rotina do dia (manhã, tarde, noite) e destinos visuais
  const todosVivos = estado.cidadaos.filter((c) => c.vivo);
  for (const c of todosVivos) {
    if (c.rota) c.rotinaOntem = { manha: c.rota.manha.txt, tarde: c.rota.tarde.txt, noite: c.rota.noite.txt };
    c.rota = montarRotinaDia(estado, c, empresasById);
    c.targetX = c.rota.principal.x;
    c.targetY = c.rota.principal.y;
  }
  if (estado.dia % 10 === 0 || !estado.estradas) atualizarEstradas(estado);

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
        `Dia ${estado.dia}: Mobilidade mensal — ${dist.subiram} cidadãos subiram de Tier e ${dist.cairam} caíram.`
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

  const escassezPct =
    compradores.length > 0 ? Math.round((compradoresSemComida / compradores.length) * 100) : 0;
  estado.taxaFecundidadeTotal = calcularTaxaFecundidadeTotal(estado, todosVivos, avgPrice, escassezPct);

  // 15. Macro Metrics, Retail Inventory & History
  const adultosForca = todosVivos.filter((c) => c.idadeDias >= 16 * 365);
  const assalariadosPrivadosVivos = adultosForca.filter(
    (c) =>
      c.empresaId !== null &&
      c.cargo !== 'Dono / CEO' &&
      c.cargo !== 'Político' &&
      c.cargo !== 'Servidor Público' &&
      c.cargo !== 'Autônomo' &&
      c.cargo !== 'Desempregado'
  );
  const assalariadosTotaisVivos = adultosForca.filter(
    (c) =>
      (c.empresaId !== null &&
        c.cargo !== 'Dono / CEO' &&
        c.cargo !== 'Autônomo' &&
        c.cargo !== 'Desempregado') ||
      c.cargo === 'Servidor Público'
  );
  const desempregadosVivos = adultosForca.filter((c) => c.cargo === 'Desempregado');
  if (assalariadosPrivadosVivos.length > 0) {
    estado.salarioMedioPrivado = Number(
      (
        assalariadosPrivadosVivos.reduce((s, c) => s + c.salarioMensal, 0) /
        assalariadosPrivadosVivos.length
      ).toFixed(0)
    );
  }
  estado.salarioMedioMensal =
    assalariadosTotaisVivos.length > 0
      ? Number(
          (
            assalariadosTotaisVivos.reduce((s, c) => s + c.salarioMensal, 0) /
            assalariadosTotaisVivos.length
          ).toFixed(0)
        )
      : 0;
  estado.taxaDesempregoPct =
    adultosForca.length > 0
      ? Number(((desempregadosVivos.length / adultosForca.length) * 100).toFixed(1))
      : 0;

  estado.estoqueTotalLojas =
    lojasEmpresas.reduce((s, l) => s + Math.floor(l.estoqueProduto), 0) +
    lojistasAutonomos.reduce((s, c) => s + Math.floor(c.estoqueLojaComida), 0);

  const dinheiroCirculacao = todosVivos.reduce((acc, c) => acc + c.dinheiro, 0);
  estado.creditoBancarioTotal = Number(
    (estado.empresas.reduce((s, e) => s + (e.ativa ? e.dividaBanco : 0), 0) + creditoCarros(estado)).toFixed(2)
  );
  // Atualiza média móvel de vendas diárias (fator 0,1) para rateio de custos fixos
  for (const e of estado.empresas) {
    if (!e.ativa) continue;
    e.vendasMediaDia =
      e.vendasMediaDia === undefined
        ? e.vendasDia
        : Number((e.vendasMediaDia * 0.9 + e.vendasDia * 0.1).toFixed(3));
  }
  estado.precoMedioComida = Number(avgPrice.toFixed(2));
  estado.volumeComidaNegociada = totalUnidadesNegociadas;
  atualizarInflacaoECopom(estado, avgPrice);
  estado.escassezUltimaRodada = compradoresSemComida;
  estado.compradoresUltimaRodada = compradores.length;

  // Instrumentação mensal para acompanhar preços, abertura/falência e juros
  if (estado.dia > 0 && estado.dia % 30 === 0) {
    const porSetor: Record<string, number> = {};
    for (const e of estado.empresas) {
      if (e.ativa) porSetor[e.setor] = (porSetor[e.setor] ?? 0) + 1;
    }
    const setoresStr = Object.entries(porSetor)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}:${v}`)
      .join(' ');
    const salRef = estado.salarioMedioMensal > 0 ? estado.salarioMedioMensal : estado.salarioMedioPrivado;
    const pctComida = salRef > 0 ? ((estado.precoMedioComida * 30) / salRef) * 100 : 0;
    const abertasMes = Math.max(0, estado.nextEmpresaId - (estado.diagNextEmpresaIdMes ?? estado.nextEmpresaId));
    const falidasMes = Math.max(0, estado.falencias - (estado.diagFalenciasMes ?? estado.falencias));
    estado.diagNextEmpresaIdMes = estado.nextEmpresaId;
    estado.diagFalenciasMes = estado.falencias;
    console.log(
      `[Dia ${estado.dia}] comida=$${estado.precoMedioComida.toFixed(2)} (${pctComida.toFixed(1)}% sal) | abertas=${abertasMes} falidas=${falidasMes} | selic=${estado.selicAnualPct.toFixed(2)}% infl=${estado.inflacaoCurtaPct.toFixed(1)}% | setores: ${setoresStr || 'nenhum'}`
    );

    // Livro-razão monetário mensal (somente leitura): imprime 1 linha e zera os acumuladores do mês
    const rm = razaoDe(estado);
    const baseAtual = dinheiroTotalEconomia(estado);
    const baseCompleta = dinheiroTotalCompleto(estado);
    const fmtPct = (atual: number, ant: number | undefined): string => {
      if (ant === undefined || ant <= 0) return 'n/d';
      const pct = ((atual - ant) / ant) * 100;
      return `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;
    };
    const fmtUsd = (v: number): string => `$${Math.round(v)}`;
    const totalCanais = impressoAcumulado(estado);
    const totalResg = estado.totalResgatesBanco ?? 0;
    const resgateBancoMes = Math.max(0, totalResg - (rm.resgatesBancoAnt ?? 0));
    // impressaoPorCanal.credito inclui resgates bancários; descontamos para isolar a impressão manual distribuída no mês
    const impressaManualMes = Math.max(0, totalCanais - (rm.impressaoTotalAnt ?? 0) - resgateBancoMes);
    const patrBanco = patrimonioBancoDe(estado);
    const capEmprestimo = capacidadeEmprestimo(estado);
    const jurosRecMes = rm.jurosRecebidosBanco ?? 0;
    const jurosDepMes = rm.jurosDepositantes ?? 0;
    const lucroOpMes = jurosRecMes - rm.baixadoCalote;
    const fmtUsdSinal = (v: number): string => `${v < 0 ? '-' : ''}$${Math.abs(Math.round(v))}`;
    console.log(
      `[Razão Dia ${estado.dia}] base=${fmtUsd(baseAtual)} (${fmtPct(baseAtual, rm.baseAnt)} no mês) | base completa=${fmtUsd(baseCompleta)} (${fmtPct(baseCompleta, rm.baseCompletaAnt)} no mês) | crédito novo=${fmtUsd(rm.creditoNovo)}, amortizado=${fmtUsd(rm.amortizado)}, baixado por calote=${fmtUsd(rm.baixadoCalote)} | juros cap=${fmtUsd(rm.jurosCapitalizados)} (pagos=${fmtUsd(rm.jurosPagos)}) | banco spread: juros rec=${fmtUsd(jurosRecMes)}, calote=${fmtUsd(rm.baixadoCalote)}, lucro op=${fmtUsdSinal(lucroOpMes)}, juros dep=${fmtUsd(jurosDepMes)} | impressão: déficit monetizado=${fmtUsd(rm.deficitMonetizado)}, impressa manual=${fmtUsd(impressaManualMes)}, resgate bancário=${fmtUsd(resgateBancoMes)} | exportações=${fmtUsd(rm.exportacoes)}, importações=${fmtUsd(rm.importacoes)} | resgate reserva externa=${fmtUsd(rm.resgateReservaExterna)} | imigrantes=${fmtUsd(rm.imigrantes)} | banco: patrimônio=${fmtUsd(patrBanco)}, cap. empréstimo=${fmtUsd(capEmprestimo)}`
    );
    // Preserva os fluxos do mês no acumulador do pulso antes de zerar o livro-razão mensal
    if (fluxosMesFechadosNoPulso) {
      somarFluxosRazaoPulso(fluxosMesFechadosNoPulso, rm);
    }
    // Zera os acumuladores do mês e guarda os novos snapshots para o próximo fechamento
    estado.razaoMonetario = {
      baseAnt: baseAtual,
      baseCompletaAnt: baseCompleta,
      impressaoTotalAnt: totalCanais,
      resgatesBancoAnt: totalResg,
      creditoNovo: 0,
      amortizado: 0,
      baixadoCalote: 0,
      deficitMonetizado: 0,
      exportacoes: 0,
      importacoes: 0,
      rendimentoExterno: 0,
      imigrantes: 0,
      jurosCapitalizados: 0,
      jurosPagos: 0,
      jurosRecebidosBanco: 0,
      jurosDepositantes: 0,
      resgateReservaExterna: 0,
    };
  }

  if (registrarPontoHistorico) {
    estado.historico.push({
      dia: estado.dia,
      precoMedio: estado.precoMedioComida,
      precoGraos: estado.precoMedioGraos,
      precoAtacado: estado.precoMedioAtacado,
      populacao: todosVivos.length,
      mortesAcumuladas: estado.mortesPorFome,
      dinheiroCirculacao: Number(dinheiroCirculacao.toFixed(2)),
      dinheiroTotal: Number(dinheiroTotalEconomia(estado).toFixed(2)),
      impressoAcumulado: Number(impressoAcumulado(estado).toFixed(2)),
      ...(() => {
        const cv = calcularCustoDeVida(estado);
        return { custoVida: Number(cv.total.toFixed(2)), cestaBasica: Number(cv.cestaBasica.toFixed(2)) };
      })(),
      dividaPublica: Number(estado.dividaPublica.toFixed(2)),
      caixaGoverno: Number(estado.caixaGoverno.toFixed(2)),
      escassezPct,
      satisfacaoMedia: estado.dinamicaSocial ? estado.humorPopular?.satisfacaoMedia : undefined,
      pctProtestando: estado.dinamicaSocial ? estado.humorPopular?.pctProtestando : undefined,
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
      depositosBanco: Number(estado.depositosBanco.toFixed(2)),
      creditoBancario: Number(
        (estado.empresas.reduce((s, e) => s + (e.ativa ? e.dividaBanco : 0), 0) + creditoCarros(estado)).toFixed(2)
      ),
      jurosEmprestimoAnualPct: Number(((Math.pow(1 + estado.jurosEmprestimoMes, 12) - 1) * 100).toFixed(1)),
      precoMercadoNegro: estado.precoMercadoNegro,
      depositoTesouro: Number(estado.depositoTesouro.toFixed(2)),
      selicAnualPct: estado.selicAnualPct,
      inflacao12mPct: inflacaoDoCopom(estado).medida ? inflacaoDoCopom(estado).valor : undefined,
      metaInflacaoPct: estado.metaInflacaoPct,
      juroNaturalAnualPct:
        estado.juroNaturalMes !== undefined
          ? Number(((Math.pow(1 + estado.juroNaturalMes, 12) - 1) * 100).toFixed(1))
          : undefined,
      capitalInstalado: Math.round(
        estado.empresas.reduce((s2, e) => s2 + (e.ativa ? (e.capital ?? []).reduce((a, b) => a + b.valor, 0) : 0), 0)
      ),
      capitalEmObra: Math.round(estado.empresas.reduce((s2, e) => s2 + (e.ativa && e.obra ? e.obra.pago : 0), 0)),
      malinvestimento: Math.round(estado.capitalStats?.malinvestimento ?? 0),
    });
    if (estado.historico.length > 240) {
      estado.historico.shift();
    }
  }

  if (mortesFomeHoje > 0) {
    const grupo =
      mortesArtesaos > mortesFazendeiros
        ? 'os trabalhadores urbanos'
        : mortesFazendeiros > mortesArtesaos
          ? 'os produtores'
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

  if (estado.congelamentoAtivo && estado.viabilidadeProducao < 0.6 && estado.dia % 15 === 0) {
    adicionarLog(
      estado,
      'mercado',
      estado.viabilidadeProducao <= 0.02
        ? `Dia ${estado.dia}: Comércio parou de repor comida — o teto de $${estado.precoTeto.toFixed(2)} está abaixo do custo real de reposição ($${estado.custoReposicaoVarejo.toFixed(2)}). Padarias e fazendas encalham e produzem menos.`
        : `Dia ${estado.dia}: Só ${Math.round(estado.viabilidadeProducao * 100)}% do comércio ainda repõe comida no prejuízo — teto $${estado.precoTeto.toFixed(2)} x custo real $${estado.custoReposicaoVarejo.toFixed(2)}.`
    );
  }

  if (estado.congelamentoAtivo && escassezPct >= 30 && estado.dia % 4 === 0) {
    adicionarLog(
      estado,
      'mercado',
      `Dia ${estado.dia}: Desabastecimento sob congelamento — ${escassezPct}% dos compradores sem comida nas lojas.`
    );
  }

  if (nascimentosHoje > 0 && (estado.nascimentos <= 3 || nascimentosHoje >= 2)) {
    adicionarLog(
      estado,
      'demografia',
      `Dia ${estado.dia}: Nascimento na vila (${nascimentosHoje} ${nascimentosHoje === 1 ? 'novo cidadão' : 'novos cidadãos'}).`
    );
  }
  if (custoDesloc && deslocAcc.n > 0) {
    estado.deslocamentoStats = {
      horasMedias: Number((deslocAcc.horas / deslocAcc.n).toFixed(2)),
      perdaMedia: Number((deslocAcc.perda / deslocAcc.n).toFixed(3)),
      trabalhadores: deslocAcc.n,
    };
  }
  // Dinâmica social (opcional): satisfação, protestos, greves e revoltas
  if (estado.dinamicaSocial) {
    atualizarDinamicaSocial(estado, estado.cidadaos.filter((c) => c.vivo), calcularPibMes(estado), adicionarLog);
  }
  if (estado.casamentos) {
    atualizarCasais(estado, estado.cidadaos.filter((c) => c.vivo), adicionarLog);
  }
  if (estado.saudeIndividual) {
    const fSaude = fiscalAvancado(estado);
    const taxaImpSaude = Math.max(0, (fSaude ? fSaude.ivaPct : estado.aliquotaImposto) / 100);
    atualizarSaude(estado, estado.cidadaos.filter((c) => c.vivo), adicionarLog, {
      receberImpostoConsumo: (est, v) => receberImposto(est, 'consumo', v),
      sacarPoupanca,
      taxaImposto: taxaImpSaude,
    });
  }
  if (estado.crimeSeguranca) {
    atualizarCrime(estado, estado.cidadaos.filter((c) => c.vivo), calcularPibMes(estado), adicionarLog);
  }
  sincronizarPrediosPublicos(estado);
}

export function avancarDias(estadoAtual: EstadoSimulacao, quantidadeDias: number): EstadoSimulacao {
  const dias = Math.max(1, Math.floor(quantidadeDias));
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    cidadaos: estadoAtual.cidadaos.map((c) => ({ ...c, filhosIds: [...c.filhosIds] })),
    casas: estadoAtual.casas?.map((h) => ({ ...h, moradoresIds: [...h.moradoresIds] })),
    lazerLocais: estadoAtual.lazerLocais?.map((l) => ({ ...l })),
    comercio: estadoAtual.comercio
      ? {
          ...estadoAtual.comercio,
          precoMundial: { ...estadoAtual.comercio.precoMundial },
          exportUnMes: { ...estadoAtual.comercio.exportUnMes },
          importUnMes: { ...estadoAtual.comercio.importUnMes },
          usadoHoje: { ...estadoAtual.comercio.usadoHoje },
        }
      : undefined,
    fiscal: estadoAtual.fiscal ? { ...estadoAtual.fiscal } : undefined,
    calote: estadoAtual.calote ? { ...estadoAtual.calote } : undefined,
    arrecadacaoFiscal: estadoAtual.arrecadacaoFiscal ? { ...estadoAtual.arrecadacaoFiscal } : undefined,
    seguradora: estadoAtual.seguradora ? { ...estadoAtual.seguradora } : undefined,
    impostometro: estadoAtual.impostometro
      ? { ...estadoAtual.impostometro, porTipo: { ...estadoAtual.impostometro.porTipo } }
      : undefined,
    trafego: estadoAtual.trafego ? [...estadoAtual.trafego] : undefined,
    empresas: estadoAtual.empresas.map((e) => ({
      ...e,
      funcionariosIds: [...e.funcionariosIds],
      ...(e.emTransito ? { emTransito: { ...e.emTransito } } : {}),
    })),
    cargas: estadoAtual.cargas?.map((c) => ({ ...c })),
    energia: estadoAtual.energia ? { ...estadoAtual.energia } : undefined,
    frete: estadoAtual.frete
      ? { ...estadoAtual.frete, viagensHoje: [...estadoAtual.frete.viagensHoje], linhasHoje: [...(estadoAtual.frete.linhasHoje ?? [])] }
      : undefined,
    diasNascimentos: [...estadoAtual.diasNascimentos],
    rotasComerciais: [...estadoAtual.rotasComerciais],
    historico: [...estadoAtual.historico],
    logs: [...estadoAtual.logs],
    razaoMonetario: estadoAtual.razaoMonetario ? { ...estadoAtual.razaoMonetario } : undefined,
    livroCaixa: estadoAtual.livroCaixa ? [...estadoAtual.livroCaixa] : undefined,
  };

  // O deslocamento sempre conta: não existe mais o botão para desligar
  estado.custoDeslocamento = true;
  // Usa as regras deste mundo e retoma o sorteio de onde ele parou (save antigo sem semente ganha uma nova)
  ativarRegras(estado.regrasAjustes);
  semearAleatorio(estado.sementeSorteio ?? sortearSemente());
  const nomesUsados = new Set(estado.cidadaos.map((x) => x.nome));
  const stepSample = dias <= 7 ? 1 : dias <= 30 ? 5 : 30;

  // Snapshots iniciais do pulso para o livro caixa (somente leitura)
  const diaInicioPulso = estado.dia + 1;
  const baseIniPulso = dinheiroTotalEconomia(estado);
  const baseCompIniPulso = dinheiroTotalCompleto(estado);
  const canaisIniPulso = impressoAcumulado(estado);
  const resgIniPulso = estado.totalResgatesBanco ?? 0;
  const expIniPulso = estado.comercio?.exportAcumulado ?? 0;
  const impIniPulso = estado.comercio?.importAcumulado ?? 0;
  const rmIniPulso = { ...razaoDe(estado) };
  const fechadosNoPulso = zerarFluxosRazaoPulso();
  const hookAnterior = fluxosMesFechadosNoPulso;
  fluxosMesFechadosNoPulso = fechadosNoPulso;

  try {
    for (let i = 1; i <= dias; i++) {
      const registrar = i === dias || i % stepSample === 0;
      executarUmDiaMutavel(estado, registrar, nomesUsados);
      if (estado.cidadaos.every((c) => !c.vivo)) break;
    }
  } finally {
    fluxosMesFechadosNoPulso = hookAnterior;
  }

  // Registra uma linha no livro caixa correspondente ao dia ou pulso efetivamente simulado
  if (estado.dia >= diaInicioPulso) {
    const rmFimPulso = razaoDe(estado);
    const baseFimPulso = dinheiroTotalEconomia(estado);
    const baseCompFimPulso = dinheiroTotalCompleto(estado);
    const resgateBancoPulso = Math.max(0, (estado.totalResgatesBanco ?? 0) - resgIniPulso);
    const impressaManualPulso = Math.max(0, impressoAcumulado(estado) - canaisIniPulso - resgateBancoPulso);
    const exportPulso = Math.max(0, (estado.comercio?.exportAcumulado ?? 0) - expIniPulso);
    const importPulso = Math.max(0, (estado.comercio?.importAcumulado ?? 0) - impIniPulso);
    const linha: LinhaLivroCaixa = {
      diaInicio: diaInicioPulso,
      diaFim: estado.dia,
      dias: estado.dia - diaInicioPulso + 1,
      baseAnt: arredRazao(baseIniPulso),
      base: arredRazao(baseFimPulso),
      basePct: baseIniPulso > 0 ? Number((((baseFimPulso - baseIniPulso) / baseIniPulso) * 100).toFixed(2)) : null,
      baseCompletaAnt: arredRazao(baseCompIniPulso),
      baseCompleta: arredRazao(baseCompFimPulso),
      baseCompletaPct:
        baseCompIniPulso > 0 ? Number((((baseCompFimPulso - baseCompIniPulso) / baseCompIniPulso) * 100).toFixed(2)) : null,
      creditoNovo: arredRazao(fechadosNoPulso.creditoNovo + rmFimPulso.creditoNovo - rmIniPulso.creditoNovo),
      amortizado: arredRazao(fechadosNoPulso.amortizado + rmFimPulso.amortizado - rmIniPulso.amortizado),
      baixadoCalote: arredRazao(fechadosNoPulso.baixadoCalote + rmFimPulso.baixadoCalote - rmIniPulso.baixadoCalote),
      jurosCapitalizados: arredRazao(fechadosNoPulso.jurosCapitalizados + rmFimPulso.jurosCapitalizados - rmIniPulso.jurosCapitalizados),
      jurosPagos: arredRazao(fechadosNoPulso.jurosPagos + rmFimPulso.jurosPagos - rmIniPulso.jurosPagos),
      deficitMonetizado: arredRazao(fechadosNoPulso.deficitMonetizado + rmFimPulso.deficitMonetizado - rmIniPulso.deficitMonetizado),
      impressaManual: arredRazao(impressaManualPulso),
      resgateBanco: arredRazao(resgateBancoPulso),
      exportacoes: arredRazao(exportPulso),
      importacoes: arredRazao(importPulso),
      rendimentoExterno: 0,
      resgateReservaExterna: arredRazao(
        fechadosNoPulso.resgateReservaExterna + rmFimPulso.resgateReservaExterna - rmIniPulso.resgateReservaExterna
      ),
      imigrantes: arredRazao(fechadosNoPulso.imigrantes + rmFimPulso.imigrantes - rmIniPulso.imigrantes),
      ...(() => {
        const jRec = arredRazao(
          fechadosNoPulso.jurosRecebidosBanco + (rmFimPulso.jurosRecebidosBanco ?? 0) - (rmIniPulso.jurosRecebidosBanco ?? 0)
        );
        const jDep = arredRazao(
          fechadosNoPulso.jurosDepositantes + (rmFimPulso.jurosDepositantes ?? 0) - (rmIniPulso.jurosDepositantes ?? 0)
        );
        const cal = arredRazao(fechadosNoPulso.baixadoCalote + rmFimPulso.baixadoCalote - rmIniPulso.baixadoCalote);
        return {
          jurosRecebidosBanco: jRec,
          jurosDepositantes: jDep,
          lucroOperacionalBanco: arredRazao(jRec - cal),
        };
      })(),
      patrimonioBanco: arredRazao(patrimonioBancoDe(estado)),
      capacidadeEmprestimo: arredRazao(capacidadeEmprestimo(estado)),
    };
    const lista = estado.livroCaixa ?? [];
    lista.push(linha);
    estado.livroCaixa = lista.length > MAX_LINHAS_LIVRO_CAIXA ? lista.slice(-MAX_LINHAS_LIVRO_CAIXA) : lista;
  }

  estado.sementeSorteio = estadoAleatorio();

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
    rotasComerciais: [...estadoAtual.rotasComerciais],
    logs: [...estadoAtual.logs],
  };

  const vivos = estado.cidadaos.filter((c) => c.vivo);
  if (vivos.length === 0) return estado;

  // Base: todo o dinheiro das pessoas (em mãos + poupança no banco)
  const dinheiroTotal = vivos.reduce((acc, c) => acc + c.dinheiro + (c.poupanca || 0), 0);
  const valorInjetado = Math.max(R.governo.impressao.valorMinimo, dinheiroTotal * R.governo.percentualImpressaoMoeda);

  // O dinheiro novo vai para o Tesouro, que o gasta aos poucos (ver gastarDinheiroImpresso).
  // Ninguém recebe nada hoje e os preços não pulam: eles sobem conforme o dinheiro circula.
  const duracao = parametrosRitmo(estado).diasGastoImpressao;
  estado.impressaoPendente = (estado.impressaoPendente ?? 0) + valorInjetado;
  estado.diasImpressaoRestantes = Math.max(estado.diasImpressaoRestantes ?? 0, duracao);
  estado.impressaoPorCanal = estado.impressaoPorCanal
    ? { ...estado.impressaoPorCanal }
    : { politica: 0, social: 0, contratos: 0, credito: 0, obras: 0 };

  estado.ultimoDiaImpressao = estado.dia;
  adicionarLog(
    estado,
    'inflacao',
    `Dia ${estado.dia}: Banco Central imprimiu +${Math.round(R.governo.percentualImpressaoMoeda * 100)}% da base monetária ($${valorInjetado.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}). O governo vai gastar esse dinheiro nos próximos ${duracao} dias: primeiro chegam políticos, servidores, beneficiários e empresas com contrato ou crédito público.`
  );
  return estado;
}

/** Calote: cancela parte da dívida pública. Os credores (o banco) perdem, o governo fica anos sem vender títulos e paga prêmio de risco depois. */
export function darCalote(estadoAtual: EstadoSimulacao, pct: number): EstadoSimulacao {
  const p = limitar(pct, 0, 100);
  if (estadoAtual.dividaPublica <= 0 || p <= 0) return estadoAtual;
  const estado: EstadoSimulacao = { ...estadoAtual, logs: [...estadoAtual.logs] };
  const perda = estado.dividaPublica * (p / 100);
  estado.dividaPublica -= perda;
  // Metade dos títulos está no banco (sai do capital dele); o resto é de investidores de fora
  const noBanco = Math.min(perda * R.governo.calote.fracaoDividaNoBanco, Math.max(0, estado.reservaBanco) * R.governo.calote.perdaMaximaCofre);
  estado.reservaBanco -= noBanco;
  const anos = p >= 100 ? R.governo.calote.anosBloqueioTotal : p >= 50 ? R.governo.calote.anosBloqueioMetade : R.governo.calote.anosBloqueioParcial;
  const ate = estado.dia + anos * 365;
  estado.calote = {
    dia: estado.dia,
    pct: Math.max(p, estado.calote?.pct ?? 0),
    bloqueadoAteDia: Math.max(ate, estado.calote?.bloqueadoAteDia ?? 0),
    totalCancelado: (estado.calote?.totalCancelado ?? 0) + perda,
  };
  adicionarLog(
    estado,
    'crise',
    `Dia ${estado.dia}: CALOTE — o Estado cancelou ${p}% da dívida pública ($${perda.toFixed(0)}). O banco perdeu $${noBanco.toFixed(0)}; o governo fica ${anos} anos sem vender títulos e depois paga juros de risco por mais ${R.banco.anosQuedaPremioRisco}.`
  );
  return estado;
}

export function aplicarProgramaSocial(estadoAtual: EstadoSimulacao): EstadoSimulacao {
  if (creditoPublicoBloqueado(estadoAtual)) {
    const bloqueado: EstadoSimulacao = { ...estadoAtual, logs: [...estadoAtual.logs] };
    adicionarLog(bloqueado, 'politica', `Dia ${bloqueado.dia}: o auxílio com títulos foi recusado — o Estado está sem acesso ao crédito depois do calote.`);
    return bloqueado;
  }
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    cidadaos: estadoAtual.cidadaos.map((c) => ({ ...c, filhosIds: [...c.filhosIds] })),
    empresas: estadoAtual.empresas.map((e) => ({ ...e, funcionariosIds: [...e.funcionariosIds] })),
    diasNascimentos: [...estadoAtual.diasNascimentos],
    rotasComerciais: [...estadoAtual.rotasComerciais],
    logs: [...estadoAtual.logs],
  };

  const vivos = estado.cidadaos.filter((c) => c.vivo);
  if (vivos.length === 0) return estado;

  const ordenados = [...vivos].sort((a, b) => a.dinheiro - b.dinheiro);
  const qtdBeneficiados = Math.max(1, Math.ceil(ordenados.length * R.governo.fracaoBeneficiadosProgramaSocial));
  const auxilioUnitario = R.governo.valorProgramaSocial / qtdBeneficiados;

  for (let i = 0; i < qtdBeneficiados; i++) {
    ordenados[i].dinheiro += auxilioUnitario;
    ordenados[i].totalGanho += auxilioUnitario;
  }

  estado.dividaPublica += R.governo.valorProgramaSocial;
  recalcularTiersEDistribuicao(estado, false);
  adicionarLog(
    estado,
    'politica',
    `Dia ${estado.dia}: Programa Social contraiu $${R.governo.valorProgramaSocial.toLocaleString('pt-BR')} em Dívida Pública para ${qtdBeneficiados} cidadãos mais pobres (+$${auxilioUnitario.toFixed(2)} cada).`
  );
  return estado;
}

export const NOMES_PROFISSAO: Record<Profissao, string> = {
  fazendeiro: 'Fazendeiro',
  artesao: 'Artesão',
  garimpeiro: 'Garimpeiro',
  comerciante: 'Comerciante',
  pescador: 'Pescador',
};

/** Coloca um novo cidadão adulto no mapa (posição normalizada 0..1), como no "spawn" do WorldBox. */
export function adicionarCidadao(
  estadoAtual: EstadoSimulacao,
  profissao: Profissao,
  x: number,
  y: number
): EstadoSimulacao {
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    cidadaos: estadoAtual.cidadaos.map((c) => ({ ...c, filhosIds: [...c.filhosIds] })),
    empresas: estadoAtual.empresas.map((e) => ({ ...e, funcionariosIds: [...e.funcionariosIds] })),
    rotasComerciais: [...estadoAtual.rotasComerciais],
    logs: [...estadoAtual.logs],
  };

  const alvoMob = noTerreno(estado, {
    x: Math.max(0.03, Math.min(0.97, x)),
    y: Math.max(0.05, Math.min(0.95, y)),
  });
  const px = alvoMob.x;
  const py = alvoMob.y;
  const nomesUsados = new Set(estado.cidadaos.map((c) => c.nome));
  const novo = criarCidadao(
    estado.nextId++,
    profissao,
    0,
    1,
    estado,
    nomesUsados,
    18 + Math.floor(aleatorio() * 12),
    Math.max(120, Math.round(estado.dinheiroPerCapitaBase * 1.1)),
    2.5,
    estado.precoMedioComida,
    {
      esforco: 35 + Math.floor(aleatorio() * 55),
      habilidade: 30 + Math.floor(aleatorio() * 55),
      ambicao: Math.floor(aleatorio() * 101),
      altruismo: Math.floor(aleatorio() * 101),
      paiId: null,
      maeId: null,
      sexo: aleatorio() < 0.5 ? 'F' : 'M',
      tierNascimento: 'Classe Trabalhadora',
    }
  );
  novo.x = novo.homeX = novo.targetX = px;
  novo.y = novo.homeY = novo.targetY = py;
  novo.ultimaAcao = 'Foi colocado no mapa pelo Presidente';
  aplicarAjusteExpectativaSaude(estado, novo);
  estado.cidadaos.push(novo);

  recalcularTiersEDistribuicao(estado, false);
  adicionarLog(
    estado,
    'demografia',
    `Dia ${estado.dia}: ${novo.nome} (${NOMES_PROFISSAO[profissao]}) apareceu no mapa por decreto presidencial.`
  );
  return estado;
}

export function alternarCongelamento(estadoAtual: EstadoSimulacao): EstadoSimulacao {
  const novoStatus = !estadoAtual.congelamentoAtivo;
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    congelamentoAtivo: novoStatus,
    // Ao ligar, o teto passa a ser o preço médio da comida NESTE momento (não mais fixo em $6)
    precoTeto: novoStatus
      ? Number(Math.max(0.5, estadoAtual.precoMedioComida).toFixed(2))
      : estadoAtual.precoTeto,
    logs: [...estadoAtual.logs],
  };

  adicionarLog(
    estado,
    'politica',
    novoStatus
      ? `Dia ${estado.dia}: Lei de Congelamento ATIVADA — preço máximo na prateleira travado em $${estado.precoTeto.toFixed(2)}.`
      : `Dia ${estado.dia}: Lei de Congelamento REVOGADA — lojas voltaram a precificar por custo + imposto.`
  );
  return estado;
}

export function alterarAlavancagem(estadoAtual: EstadoSimulacao, novaAlavancagem: number): EstadoSimulacao {
  const alav = Math.max(
    R.banco.alavancagemMin,
    Math.min(R.banco.alavancagemMax, Math.round(novaAlavancagem))
  );
  if (alav === estadoAtual.alavancagemBancos) return estadoAtual;
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    alavancagemBancos: alav,
    logs: [...estadoAtual.logs],
  };
  adicionarLog(
    estado,
    'politica',
    `Dia ${estado.dia}: Banco Central fixou a alavancagem máxima dos bancos em ${alav}x (reserva mínima de ${(100 / alav).toFixed(alav >= 10 ? 0 : 1)}% dos depósitos).`
  );
  return estado;
}

export function alterarPoliticaMonetaria(
  estadoAtual: EstadoSimulacao,
  campos: Partial<Pick<EstadoSimulacao, 'modoCopom' | 'selicAnualPct' | 'metaInflacaoPct' | 'ritmoMonetario' | 'resgateBancario'>>
): EstadoSimulacao {
  const ritmoMonetario = campos.ritmoMonetario ?? estadoAtual.ritmoMonetario ?? 'jogo';
  const modoCopom = campos.modoCopom ?? estadoAtual.modoCopom ?? 'livre';
  const selicAnualPct = Number(
    limitar(campos.selicAnualPct ?? estadoAtual.selicAnualPct ?? R.banco.selicInicialPct, R.banco.selicMinPct, R.banco.selicMaxPct).toFixed(2)
  );
  const metaInflacaoPct = Number(
    limitar(campos.metaInflacaoPct ?? estadoAtual.metaInflacaoPct ?? R.banco.metaInflacaoPadraoPct, 0, 15).toFixed(1)
  );
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    modoCopom,
    selicAnualPct,
    metaInflacaoPct,
    ritmoMonetario,
    resgateBancario: campos.resgateBancario ?? estadoAtual.resgateBancario ?? false,
    logs: [...estadoAtual.logs],
  };
  if (modoCopom !== estadoAtual.modoCopom && modoCopom === 'livre') {
    adicionarLog(
      estado,
      'politica',
      `Dia ${estado.dia}: Juro livre — o Banco Central deixa de fixar a Selic. A taxa básica passa a acompanhar o juro natural, definido pelo quanto as pessoas poupam.`
    );
  }
  if (campos.resgateBancario !== undefined && campos.resgateBancario !== (estadoAtual.resgateBancario ?? false)) {
    adicionarLog(
      estado,
      'politica',
      campos.resgateBancario
        ? `Dia ${estado.dia}: O Banco Central passa a salvar o banco se ele quebrar, imprimindo dinheiro (emprestador de última instância).`
        : `Dia ${estado.dia}: Fim dos resgates: se o banco quebrar, ele fica sem emprestar até se recompor (liquidação).`
    );
  }
  if (ritmoMonetario !== estadoAtual.ritmoMonetario) {
    adicionarLog(
      estado,
      'politica',
      ritmoMonetario === 'realista'
        ? `Dia ${estado.dia}: Política monetária em modo realista — Copom a cada 45 dias, olhando a inflação de 12 meses; a Selic leva meses para fazer efeito.`
        : `Dia ${estado.dia}: Política monetária em modo jogo — Copom a cada 30 dias e a Selic chega rápido ao crédito e à poupança.`
    );
  }
  if (modoCopom !== estadoAtual.modoCopom) {
    adicionarLog(
      estado,
      'politica',
      modoCopom === 'automatico'
        ? `Dia ${estado.dia}: Banco Central independente — o Copom passa a definir a Selic pela meta de inflação de ${metaInflacaoPct.toFixed(1).replace('.', ',')}%.`
        : `Dia ${estado.dia}: O Presidente assumiu o controle da Selic (fim da autonomia do Banco Central).`
    );
  } else if (modoCopom === 'manual' && selicAnualPct !== estadoAtual.selicAnualPct && campos.selicAnualPct !== undefined) {
    estado.ultimoDiaCopom = estado.dia;
  }
  return estado;
}

export function alterarPrevidencia(
  estadoAtual: EstadoSimulacao,
  campos: Partial<
    Pick<EstadoSimulacao, 'modoPrevidencia' | 'contribuicaoEstatalPct' | 'contribuicaoPrivadaPct' | 'previdenciaPct'>
  >
): EstadoSimulacao {
  const modo = campos.modoPrevidencia ?? estadoAtual.modoPrevidencia;
  const contribuicaoEstatalPct = Math.max(
    0,
    Math.min(40, Math.round(campos.contribuicaoEstatalPct ?? estadoAtual.contribuicaoEstatalPct))
  );
  const contribuicaoPrivadaPct = Math.max(
    0,
    Math.min(40, Math.round(campos.contribuicaoPrivadaPct ?? estadoAtual.contribuicaoPrivadaPct))
  );
  const previdenciaPct = Math.max(0, Math.min(100, Math.round(campos.previdenciaPct ?? estadoAtual.previdenciaPct)));
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    modoPrevidencia: modo,
    contribuicaoEstatalPct,
    contribuicaoPrivadaPct,
    previdenciaPct,
    logs: [...estadoAtual.logs],
  };
  if (modo !== estadoAtual.modoPrevidencia) {
    const nomes: Record<ModoPrevidencia, string> = {
      nenhuma: 'sem previdência',
      estatal: 'previdência estatal (repartição)',
      privada: 'previdência privada (capitalização)',
      ambas: 'previdência estatal + privada',
    };
    adicionarLog(estado, 'politica', `Dia ${estado.dia}: Reforma da Previdência — o país passa a ter ${nomes[modo]}.`);
  }
  return estado;
}

export function alterarImposto(estadoAtual: EstadoSimulacao, novaAliquota: number): EstadoSimulacao {
  const clamped = Math.max(0, Math.min(150, Math.round(novaAliquota)));
  if (clamped === estadoAtual.aliquotaImposto) return estadoAtual;

  const estado: EstadoSimulacao = {
    ...estadoAtual,
    aliquotaImposto: clamped,
    // No modo avançado o slider global é o IVA
    fiscal: estadoAtual.fiscal ? { ...estadoAtual.fiscal, ivaPct: clamped } : undefined,
    logs: [...estadoAtual.logs],
  };

  const fatorCascata = Math.pow(1 + clamped / 100, 3);
  adicionarLog(
    estado,
    'politica',
    `Dia ${estado.dia}: Alíquota de imposto ajustada para ${clamped}% (efeito cascata nos 3 elos: ~${fatorCascata.toFixed(1)}x no varejo).`
  );
  sincronizarPrediosPublicos(estado);
  return estado;
}

export function alterarClassePolitica(
  estadoAtual: EstadoSimulacao,
  tamanhoPct: number,
  salarioRelativoPct: number
): EstadoSimulacao {
  const tam = Math.max(0, Math.min(5, Number(tamanhoPct.toFixed(1))));
  const sal = Math.max(-50, Math.min(1000, Math.round(salarioRelativoPct)));
  if (
    tam === estadoAtual.tamanhoClassePoliticaPct &&
    sal === estadoAtual.salarioPoliticoRelativoPct
  ) {
    return estadoAtual;
  }
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    tamanhoClassePoliticaPct: tam,
    salarioPoliticoRelativoPct: sal,
    logs: [...estadoAtual.logs],
  };
  adicionarLog(
    estado,
    'politica',
    `Dia ${estado.dia}: Classe Política ajustada para ${tam}% da população (salário ${sal >= 0 ? `+${sal}` : sal}% sobre média privada).`
  );
  sincronizarPrediosPublicos(estado);
  return estado;
}

export function alterarFuncionalismoPublico(
  estadoAtual: EstadoSimulacao,
  metaPct: number,
  premioPct: number
): EstadoSimulacao {
  const meta = Math.max(0, Math.min(40, Math.round(metaPct)));
  const premio = Math.max(-30, Math.min(100, Math.round(premioPct)));
  if (
    meta === estadoAtual.metaFuncionalismoPct &&
    premio === estadoAtual.premioSalarialPublicoPct
  ) {
    return estadoAtual;
  }
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    metaFuncionalismoPct: meta,
    premioSalarialPublicoPct: premio,
    logs: [...estadoAtual.logs],
  };
  adicionarLog(
    estado,
    'politica',
    `Dia ${estado.dia}: Funcionalismo ajustado — meta de ${meta}% dos ativos (prêmio salarial ${premio >= 0 ? `+${premio}` : premio}%).`
  );
  sincronizarPrediosPublicos(estado);
  return estado;
}

export function alterarProgramaSocialConfig(
  estadoAtual: EstadoSimulacao,
  modo: ModoProgramaSocial,
  valorBeneficioPct: number
): EstadoSimulacao {
  const pct = Math.max(0, Math.min(100, Math.round(valorBeneficioPct)));
  if (modo === estadoAtual.modoProgramaSocial && pct === estadoAtual.valorBeneficioSocialPct) {
    return estadoAtual;
  }
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    modoProgramaSocial: modo,
    valorBeneficioSocialPct: pct,
    logs: [...estadoAtual.logs],
  };
  const label =
    modo === 'desligado'
      ? 'Desligado'
      : modo === 'focalizado'
        ? 'Focalizado (Base da Pirâmide)'
        : 'Renda Básica Universal';
  adicionarLog(
    estado,
    'politica',
    `Dia ${estado.dia}: Programa Social definido para ${label} (${pct}% do salário médio privado).`
  );
  sincronizarPrediosPublicos(estado);
  return estado;
}

export function alterarServicosPublicos(
  estadoAtual: EstadoSimulacao,
  campos: Partial<
    Pick<
      EstadoSimulacao,
      'previdenciaPct' | 'investimentoSaudePct' | 'investimentoEducacaoPct' | 'investimentoInfraPct'
    >
  >
): EstadoSimulacao {
  const previdenciaPct =
    campos.previdenciaPct !== undefined
      ? Math.max(0, Math.min(100, Math.round(campos.previdenciaPct)))
      : estadoAtual.previdenciaPct;
  const investimentoSaudePct =
    campos.investimentoSaudePct !== undefined
      ? Math.max(0, Math.min(100, Math.round(campos.investimentoSaudePct)))
      : estadoAtual.investimentoSaudePct;
  const investimentoEducacaoPct =
    campos.investimentoEducacaoPct !== undefined
      ? Math.max(0, Math.min(100, Math.round(campos.investimentoEducacaoPct)))
      : estadoAtual.investimentoEducacaoPct;
  const investimentoInfraPct =
    campos.investimentoInfraPct !== undefined
      ? Math.max(0, Math.min(100, Math.round(campos.investimentoInfraPct)))
      : estadoAtual.investimentoInfraPct;

  const estado: EstadoSimulacao = {
    ...estadoAtual,
    previdenciaPct,
    investimentoSaudePct,
    investimentoEducacaoPct,
    investimentoInfraPct,
    cidadaos:
      investimentoSaudePct !== estadoAtual.investimentoSaudePct
        ? estadoAtual.cidadaos.map((c) => {
            const copy = { ...c };
            copy.expectativaVidaAnos = Number(
              (copy.expectativaBaseAnos * (1 + 0.16 * (investimentoSaudePct / 100))).toFixed(1)
            );
            return copy;
          })
        : estadoAtual.cidadaos,
    logs: [...estadoAtual.logs],
  };

  sincronizarPrediosPublicos(estado);
  return estado;
}

export function alterarCrimeSeguranca(
  estadoAtual: EstadoSimulacao,
  campos: { crimeSeguranca?: boolean; policiaPct?: number; rigorPenal?: RigorPenal }
): EstadoSimulacao {
  const estado: EstadoSimulacao = {
    ...estadoAtual,
    ...campos,
    logs: [...estadoAtual.logs],
  };
  if (campos.policiaPct !== undefined && (campos.policiaPct > 0) !== ((estadoAtual.policiaPct ?? 0) > 0)) {
    adicionarLog(
      estado,
      'politica',
      campos.policiaPct > 0
        ? `Dia ${estado.dia}: Polícia do Estado ativada (${campos.policiaPct}%) — Delegacia aberta no mapa.`
        : `Dia ${estado.dia}: Polícia do Estado desativada — Vigilância Privada assume a proteção local.`
    );
  }
  sincronizarPrediosPublicos(estado);
  return estado;
}
