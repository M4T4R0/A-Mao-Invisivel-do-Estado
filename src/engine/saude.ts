/**
 * Saúde individual (fase 3). Opcional: desligado, nada disso roda.
 * Cada pessoa tem uma saúde de 0 a 100 (cai com fome, falta de moradia e velhice). Doenças comuns aparecem aos
 * poucos e surtos contagiosos se espalham pela população. Quem está doente trabalha menos e pode morrer.
 * O Estado atende de graça conforme o investimento em saúde; quem fica sem vaga paga o tratamento do próprio bolso
 * (o dinheiro vai para os servidores, que fazem o papel de médicos). Quem não consegue pagar fica sem tratamento.
 */
import { aleatorio } from './aleatorio';
import { R } from '../regras';
import type { Cidadao, EstadoSimulacao, LogTipo } from './simulation';

export interface Doenca {
  nome: string;
  /** 1 = leve, 2 = moderada, 3 = grave. */
  gravidade: 1 | 2 | 3;
  /** Último dia doente (inclusive o dia anterior a este). */
  ate: number;
  tratado: boolean;
  surto: boolean;
}

export interface SaudeStats {
  doentes: number;
  pctDoentes: number;
  graves: number;
  saudeMedia: number;
  surto: string | null;
  tratadosPublico: number;
  gastoPrivadoMes: number;
}

type Log = (estado: EstadoSimulacao, tipo: LogTipo, mensagem: string) => void;

const NOMES_SURTO = ['Febre do mercado', 'Tosse seca', 'Peste do porto', 'Febre dos pântanos'];
const NOMES_COMUM = ['Gripe', 'Febre', 'Infecção', 'Dor de barriga'];
const porGravidade = (m: { leve: number; moderada: number; grave: number }, g: 1 | 2 | 3): number => (g === 1 ? m.leve : g === 2 ? m.moderada : m.grave);

function limitar(x: number, a: number, b: number) {
  return Math.min(b, Math.max(a, x));
}

export function estaDoente(estado: EstadoSimulacao, c: Cidadao): boolean {
  return !!estado.saudeIndividual && !!c.doenca && c.doenca.ate >= estado.dia;
}

export function fatorTrabalhoSaude(estado: EstadoSimulacao, c: Cidadao): number {
  if (!estaDoente(estado, c)) return 1;
  return porGravidade(R.saude.fatorTrabalho, c.doenca!.gravidade);
}

/** Penalidade de satisfação por doença (maior sem tratamento). */
export function penalidadeDoenca(estado: EstadoSimulacao, c: Cidadao): number {
  if (!estaDoente(estado, c)) return 0;
  const d = c.doenca!;
  return (d.gravidade * R.saude.geral.penalidadePorGravidade) * (d.tratado ? R.saude.geral.penalidadeTratado : 1);
}

function alvoSaude(c: Cidadao): number {
  let alvo = 100;
  if (c.diasSemComer > 0) alvo -= Math.min(R.saude.alvo.fomeMaxima, R.saude.alvo.fomePorDia * c.diasSemComer);
  if ((c.diasSemCasa ?? 0) > 0) alvo -= Math.min(R.saude.alvo.semCasaMaxima, R.saude.alvo.semCasaBase + (c.diasSemCasa ?? 0) * R.saude.alvo.semCasaPorDia);
  const anos = c.idadeDias / 365;
  if (anos > R.saude.alvo.idadeInicioQueda) alvo -= Math.min(R.saude.alvo.idadeMaxima, (anos - R.saude.alvo.idadeInicioQueda) * R.saude.alvo.idadePorAno);
  return Math.max(R.saude.alvo.minimo, alvo);
}

function cobertura(estado: EstadoSimulacao): number {
  return limitar(estado.investimentoSaudePct / R.saude.geral.investimentoParaCoberturaTotalPct, 0, 1);
}

/** Tenta tratar o doente: vaga pública (grátis) ou, sem vaga, pagando do próprio bolso. */
function tratar(estado: EstadoSimulacao, c: Cidadao, vivos: Cidadao[], stats: { publico: number; privado: number }): void {
  const d = c.doenca;
  if (!d || d.tratado) return;
  if (aleatorio() < cobertura(estado)) {
    d.tratado = true;
    stats.publico++;
    c.ultimaAcao = `Tratado no posto de saúde (${d.nome})`;
    return;
  }
  const preco = Math.max(1, (estado.precoMedioComida || R.saude.tratamento.precoComidaPadrao) * R.saude.tratamento.refeicoesPorDia * R.saude.tratamento.dias);
  if (c.dinheiro >= preco) {
    c.dinheiro -= preco;
    c.totalGasto += preco;
    // Orçamento das famílias (sem importar a função, para não criar dependência circular)
    if (!estado.gastoFamiliasCiclo) estado.gastoFamiliasCiclo = {};
    estado.gastoFamiliasCiclo.saude = (estado.gastoFamiliasCiclo.saude ?? 0) + preco;
    const medicos = vivos.filter((x) => x.cargo === 'Servidor Público' && x.id !== c.id);
    const recebem = medicos.length > 0 ? medicos : vivos.filter((x) => x.id !== c.id);
    if (recebem.length > 0) {
      const cota = preco / recebem.length;
      for (const r of recebem) {
        r.dinheiro += cota;
        r.totalGanho += cota;
      }
    } else estado.caixaGoverno += preco;
    d.tratado = true;
    stats.privado += preco;
    c.ultimaAcao = `Pagou o tratamento (${d.nome})`;
  }
}

function adoecer(c: Cidadao, estado: EstadoSimulacao, nome: string, surto: boolean): void {
  const frac = c.saude ?? 100;
  const r = aleatorio();
  const grave = frac < R.saude.doenca.saudeBaixa ? R.saude.doenca.graveSaudeBaixa : R.saude.doenca.graveNormal;
  const moderada = frac < R.saude.doenca.saudeBaixa ? R.saude.doenca.moderadaSaudeBaixa : R.saude.doenca.moderadaNormal;
  const gravidade: 1 | 2 | 3 = r < grave ? 3 : r < grave + moderada ? 2 : 1;
  const dias = gravidade === 1 ? R.saude.duracao.leveBase + Math.floor(aleatorio() * R.saude.duracao.leveSorteio) : gravidade === 2 ? R.saude.duracao.moderadaBase + Math.floor(aleatorio() * R.saude.duracao.moderadaSorteio) : R.saude.duracao.graveBase + Math.floor(aleatorio() * R.saude.duracao.graveSorteio);
  c.doenca = { nome, gravidade, ate: estado.dia + dias, tratado: false, surto };
  estado.totalCasosDoenca = (estado.totalCasosDoenca ?? 0) + 1;
  c.ultimaAcao = `Adoeceu (${nome})`;
}

/** Roda uma vez por dia, depois da economia. */
export function atualizarSaude(estado: EstadoSimulacao, vivos: Cidadao[], log: Log): void {
  if (!estado.saudeIndividual || vivos.length === 0) return;
  const pub = cobertura(estado);
  const educ = limitar(estado.investimentoEducacaoPct / R.saude.geral.investimentoEducacaoCheioPct, 0, 1);
  const stats = { publico: 0, privado: 0 };

  // 1. Saúde caminha para o alvo; a doença puxa para baixo
  for (const c of vivos) {
    const alvoBase = alvoSaude(c);
    const doente = c.doenca && c.doenca.ate >= estado.dia;
    const alvo = doente ? Math.max(R.saude.alvo.minimo, alvoBase - c.doenca!.gravidade * R.saude.doenca.quedaPorGravidade) : alvoBase;
    const atual = c.saude ?? 100;
    c.saude = atual + (alvo - atual) * (R.saude.geral.velocidadeSaude + R.saude.geral.velocidadeSaudeComCobertura * pub);
  }

  // 2. Doentes: tratamento, morte ou cura
  const doentes = vivos.filter((c) => c.doenca && c.doenca.ate >= estado.dia);
  for (const c of doentes) {
    const d = c.doenca!;
    if (!d.tratado) tratar(estado, c, vivos, stats);
    // sem tratamento, o quadro moderado pode piorar
    if (!d.tratado && d.gravidade === 2 && aleatorio() < R.saude.doenca.chancePiorar) d.gravidade = 3;
    const idoso = c.idadeDias / 365 > R.saude.mortalidade.idosoAcimaDeAnos ? R.saude.mortalidade.fatorIdoso : 1;
    const frag = R.saude.mortalidade.fragilidadeBase + (1 - (c.saude ?? 100) / 100) * R.saude.mortalidade.fragilidadePorSaude;
    const chance = porGravidade(R.saude.mortalidadePorDia, d.gravidade) * frag * idoso * (d.tratado ? R.saude.mortalidade.fatorTratado : 1);
    if (aleatorio() < chance) c.morteDoencaPendente = true;
  }
  for (const c of vivos) {
    if (c.doenca && c.doenca.ate < estado.dia && !c.morteDoencaPendente) {
      c.imuneAteDia = estado.dia + R.saude.geral.imunidadeDias;
      c.doenca = undefined;
    }
  }

  // 3. Novos casos: doenças comuns e contágio de surto
  const idoso = (c: Cidadao) => 1 + Math.max(0, (c.idadeDias / 365 - R.saude.risco.idadeInicio) / R.saude.risco.idadeFaixa);
  const risco = (c: Cidadao) => R.saude.risco.porDia * (R.saude.risco.fragilidadeBase - (c.saude ?? 100) / 100) * idoso(c) * (1 - R.saude.risco.reducaoPorCobertura * pub) * (1 - R.saude.risco.reducaoPorEducacao * educ);
  const surtoAtivo = doentes.filter((c) => c.doenca?.surto && c.doenca.ate >= estado.dia);
  const nomeSurto = surtoAtivo[0]?.doenca?.nome ?? null;
  const fracContagio = surtoAtivo.length / vivos.length;
  const pInfecta = nomeSurto ? limitar(R.saude.surto.contagio * fracContagio * (1 - R.saude.surto.reducaoPorCobertura * pub) * (1 - R.saude.surto.reducaoPorEducacao * educ) * (surtoAtivo.length > 1 ? R.saude.surto.fatorVariosDoentes : 1) * R.saude.surto.multiplicador, 0, R.saude.surto.chanceMaxima) : 0;
  for (const c of vivos) {
    if (c.doenca) continue;
    if ((c.imuneAteDia ?? 0) > estado.dia) continue;
    if (nomeSurto && aleatorio() < pInfecta * (R.saude.surto.vulnerabilidadeBase - (c.saude ?? 100) / 100 * R.saude.surto.vulnerabilidadePorSaude)) {
      adoecer(c, estado, nomeSurto, true);
    } else if (aleatorio() < risco(c)) {
      adoecer(c, estado, NOMES_COMUM[Math.floor(aleatorio() * NOMES_COMUM.length)], false);
    }
  }

  // 4. Novo surto (só se não há um ativo)
  if (!nomeSurto && vivos.length >= R.saude.surto.populacaoMinima && aleatorio() < R.saude.surto.chanceNovoPorDia * (1 - R.saude.surto.reducaoNovoPorCobertura * pub)) {
    const nome = NOMES_SURTO[Math.floor(aleatorio() * NOMES_SURTO.length)];
    const sementes = R.saude.surto.sementesBase + Math.floor(aleatorio() * R.saude.surto.sementesSorteio);
    for (let i = 0; i < sementes; i++) {
      const c = vivos[Math.floor(aleatorio() * vivos.length)];
      if (!c.doenca && (c.imuneAteDia ?? 0) <= estado.dia) adoecer(c, estado, nome, true);
    }
    log(estado, 'social', `Dia ${estado.dia}: surto de ${nome} começou a se espalhar.`);
    estado.diaUltimoSurto = estado.dia;
  }
  if (nomeSurto && surtoAtivo.length >= 0 && doentes.length > 0 && estado.dia % R.saude.surto.avisoACadaDias === 0 && surtoAtivo.length >= Math.max(R.saude.surto.avisoMinimo, vivos.length * R.saude.surto.avisoFracao)) {
    log(estado, 'social', `Dia ${estado.dia}: ${surtoAtivo.length} pessoas doentes com ${nomeSurto}.`);
  }

  // 5. Estatísticas
  const agora = vivos.filter((c) => c.doenca && c.doenca.ate >= estado.dia);
  const antes = estado.saudeStats;
  estado.saudeStats = {
    doentes: agora.length,
    pctDoentes: Number(((agora.length / vivos.length) * 100).toFixed(1)),
    graves: agora.filter((c) => c.doenca!.gravidade === 3).length,
    saudeMedia: Number((vivos.reduce((s, c) => s + (c.saude ?? 100), 0) / vivos.length).toFixed(1)),
    surto: agora.find((c) => c.doenca!.surto)?.doenca!.nome ?? null,
    tratadosPublico: (antes?.tratadosPublico ?? 0) + stats.publico,
    gastoPrivadoMes: Number((((antes?.gastoPrivadoMes ?? 0) * 29) / 30 + stats.privado).toFixed(1)),
  };
}
