/**
 * Saúde individual (fase 3). Opcional: desligado, nada disso roda.
 * Cada pessoa tem uma saúde de 0 a 100 (cai com fome, falta de moradia e velhice). Doenças comuns aparecem aos
 * poucos e surtos contagiosos se espalham pela população. Quem está doente trabalha menos e pode morrer.
 * O Estado atende de graça conforme o investimento em saúde; quem fica sem vaga paga o tratamento do próprio bolso
 * (o dinheiro vai para os servidores, que fazem o papel de médicos). Quem não consegue pagar fica sem tratamento.
 */
import { aleatorio } from './aleatorio';
import type { Cidadao, Empresa, EstadoSimulacao, LogTipo } from './simulation';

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
  tratadosClinicaSegurado?: number;
  tratadosClinicaParticular?: number;
  pagoSeguradoraSaudeMes?: number;
}

export interface SaudeCallbacks {
  pagarSinistroSaude?: (estado: EstadoSimulacao, c: Cidadao, clinica: Empresa, valor: number, motivo: string) => boolean;
  receberImpostoConsumo?: (estado: EstadoSimulacao, valor: number) => void;
  sacarPoupanca?: (estado: EstadoSimulacao, c: Cidadao, preciso: number) => number;
  taxaImposto?: number;
}

type Log = (estado: EstadoSimulacao, tipo: LogTipo, mensagem: string) => void;

const NOMES_SURTO = ['Febre do mercado', 'Tosse seca', 'Peste do porto', 'Febre dos pântanos'];
const NOMES_COMUM = ['Gripe', 'Febre', 'Infecção', 'Dor de barriga'];
const TRABALHO: Record<number, number> = { 1: 0.6, 2: 0.3, 3: 0.05 };
const MORTALIDADE: Record<number, number> = { 1: 0.0004, 2: 0.004, 3: 0.025 };

function limitar(x: number, a: number, b: number) {
  return Math.min(b, Math.max(a, x));
}

export function estaDoente(estado: EstadoSimulacao, c: Cidadao): boolean {
  return !!estado.saudeIndividual && !!c.doenca && c.doenca.ate >= estado.dia;
}

export function fatorTrabalhoSaude(estado: EstadoSimulacao, c: Cidadao): number {
  if (!estaDoente(estado, c)) return 1;
  return TRABALHO[c.doenca!.gravidade];
}

/** Penalidade de satisfação por doença (maior sem tratamento). */
export function penalidadeDoenca(estado: EstadoSimulacao, c: Cidadao): number {
  if (!estaDoente(estado, c)) return 0;
  const d = c.doenca!;
  return (d.gravidade * 3) * (d.tratado ? 0.6 : 1);
}

function alvoSaude(c: Cidadao): number {
  let alvo = 100;
  if (c.diasSemComer > 0) alvo -= Math.min(50, 12 * c.diasSemComer);
  if ((c.diasSemCasa ?? 0) > 0) alvo -= Math.min(20, 5 + (c.diasSemCasa ?? 0) * 0.4);
  const anos = c.idadeDias / 365;
  if (anos > 55) alvo -= Math.min(35, (anos - 55) * 1.1);
  return Math.max(5, alvo);
}

function cobertura(estado: EstadoSimulacao): number {
  return limitar(estado.investimentoSaudePct / 40, 0, 1);
}

interface ClinicaDiaInfo {
  emp: Empresa;
  cap: number;
  atendidos: number;
  reprimidos: number;
}

function premioSeguroEquivalente(estado: EstadoSimulacao, c: Cidadao): number {
  const salRef = Math.max(60, estado.salarioMedioPrivado || 195);
  const rendaRef =
    c.salarioMensal > 0
      ? c.salarioMensal
      : Math.max(salRef * 0.5, c.rendaAutonomaUltimoMes || c.rendaAutonomaCiclo || 0);
  const fatorRisco = estado.seguradora?.fatorRisco ?? 1;
  return limitar(rendaRef * 0.028 * fatorRisco, 3.0, 42 * fatorRisco);
}

/** Tenta tratar o doente: vaga pública (grátis), Clínica Médica (Seguradora ou do bolso) ou fallback legado. */
function tratar(
  estado: EstadoSimulacao,
  c: Cidadao,
  vivos: Cidadao[],
  clinicasDia: ClinicaDiaInfo[],
  stats: { publico: number; privado: number; clinicaSegurado: number; clinicaParticular: number; pagoSeguradora: number },
  callbacks?: SaudeCallbacks
): void {
  const d = c.doenca;
  if (!d || d.tratado) return;
  if (estado.investimentoSaudePct > 0 && aleatorio() < cobertura(estado)) {
    d.tratado = true;
    stats.publico++;
    c.ultimaAcao = `Tratado no Hospital Público (${d.nome})`;
    return;
  }

  if (clinicasDia.length > 0) {
    // Ordena por menor preço e disponibilidade
    const disponiveis = clinicasDia.filter((cl) => cl.atendidos < cl.cap && cl.emp.donoId !== c.id);
    const candidatas = disponiveis.length > 0 ? disponiveis : clinicasDia.filter((cl) => cl.atendidos < cl.cap);
    if (candidatas.length === 0) {
      for (const cl of clinicasDia) cl.reprimidos += 1;
      return;
    }
    candidatas.sort((a, b) => a.emp.precoFator - b.emp.precoFator);
    const escolhida = candidatas[0];
    const clinica = escolhida.emp;

    const escalaComida = Math.max(0.8, (estado.precoMedioComida || 1.76) / 1.76);
    const premioEquiv = premioSeguroEquivalente(estado, c);
    // Consulta particular é sempre maior do que o cidadão pagaria à seguradora pelo seguro mensal
    const baseTabela = 18 * escalaComida * (clinica.precoFator || 1) * (1 + 0.35 * (d.gravidade - 1));
    const precoBase = Number(Math.max(baseTabela, premioEquiv * 2.25).toFixed(2));

    const segAtiva = estado.empresas.some((e) => e.ativa && e.setor === 'seguradora');
    if (segAtiva && c.seguroAtivo && callbacks?.pagarSinistroSaude) {
      const coberto = callbacks.pagarSinistroSaude(
        estado,
        c,
        clinica,
        precoBase,
        `consulta de ${c.nome} (${d.nome})`
      );
      if (coberto) {
        clinica.caixa += precoBase;
        clinica.receitaCiclo += precoBase;
        clinica.vendasDia += 1;
        escolhida.atendidos += 1;
        d.tratado = true;
        stats.clinicaSegurado += 1;
        stats.pagoSeguradora += precoBase;
        c.ultimaAcao = `Atendido em ${clinica.nome} (pago pela Seguradora)`;
        return;
      }
    }

    // Sem seguradora ativa ou sem apólice: paga do próprio bolso um valor maior que o seguro
    const aliq = callbacks?.taxaImposto ?? Math.max(0, (estado.aliquotaImposto ?? 0) / 100);
    const total = Number((precoBase * (1 + aliq)).toFixed(2));
    if (c.dinheiro < total && (c.poupanca || 0) > 0 && callbacks?.sacarPoupanca) {
      callbacks.sacarPoupanca(estado, c, total - c.dinheiro);
    }
    if (c.dinheiro >= total) {
      c.dinheiro -= total;
      c.totalGasto += total;
      if (!estado.gastoFamiliasCiclo) estado.gastoFamiliasCiclo = {};
      estado.gastoFamiliasCiclo.saude = (estado.gastoFamiliasCiclo.saude ?? 0) + total;
      clinica.caixa += precoBase;
      clinica.receitaCiclo += precoBase;
      clinica.vendasDia += 1;
      const imp = total - precoBase;
      if (imp > 0) {
        if (callbacks?.receberImpostoConsumo) callbacks.receberImpostoConsumo(estado, imp);
        else estado.caixaGoverno += imp;
      }
      escolhida.atendidos += 1;
      d.tratado = true;
      stats.privado += total;
      stats.clinicaParticular += 1;
      c.ultimaAcao = `Pagou consulta em ${clinica.nome} (-$${total.toFixed(0)})`;
    }
    return;
  }

  // Fallback quando não existe clínica privada na ilha
  const preco = Math.max(12, (estado.precoMedioComida || 1.76) * 2.5 * 4);
  if (c.dinheiro >= preco) {
    c.dinheiro -= preco;
    c.totalGasto += preco;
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
  const grave = frac < 50 ? 0.35 : 0.08;
  const moderada = frac < 50 ? 0.45 : 0.3;
  const gravidade: 1 | 2 | 3 = r < grave ? 3 : r < grave + moderada ? 2 : 1;
  const dias = gravidade === 1 ? 4 + Math.floor(aleatorio() * 4) : gravidade === 2 ? 8 + Math.floor(aleatorio() * 7) : 12 + Math.floor(aleatorio() * 10);
  c.doenca = { nome, gravidade, ate: estado.dia + dias, tratado: false, surto };
  estado.totalCasosDoenca = (estado.totalCasosDoenca ?? 0) + 1;
  c.ultimaAcao = `Adoeceu (${nome})`;
}

/** Roda uma vez por dia, depois da economia. */
export function atualizarSaude(
  estado: EstadoSimulacao,
  vivos: Cidadao[],
  log: Log,
  callbacks?: SaudeCallbacks
): void {
  if (!estado.saudeIndividual || vivos.length === 0) return;
  const pub = cobertura(estado);
  const educ = limitar(estado.investimentoEducacaoPct / 100, 0, 1);
  const stats = { publico: 0, privado: 0, clinicaSegurado: 0, clinicaParticular: 0, pagoSeguradora: 0 };

  const clinicasDia: ClinicaDiaInfo[] = estado.empresas
    .filter((e) => e.ativa && e.setor === 'clinica')
    .map((emp) => ({
      emp,
      cap: Math.max(2, Math.round((1 + emp.funcionariosIds.length) * 5)),
      atendidos: 0,
      reprimidos: 0,
    }));

  // 1. Saúde caminha para o alvo; a doença puxa para baixo
  for (const c of vivos) {
    const alvoBase = alvoSaude(c);
    const doente = c.doenca && c.doenca.ate >= estado.dia;
    const alvo = doente ? Math.max(5, alvoBase - c.doenca!.gravidade * 18) : alvoBase;
    const atual = c.saude ?? 100;
    c.saude = atual + (alvo - atual) * (0.12 + 0.05 * pub);
  }

  // 2. Doentes: tratamento, morte ou cura
  const doentes = vivos.filter((c) => c.doenca && c.doenca.ate >= estado.dia);
  for (const c of doentes) {
    const d = c.doenca!;
    if (!d.tratado) tratar(estado, c, vivos, clinicasDia, stats, callbacks);
    // sem tratamento, o quadro moderado pode piorar
    if (!d.tratado && d.gravidade === 2 && aleatorio() < 0.06) d.gravidade = 3;
    const idoso = c.idadeDias / 365 > 65 ? 2 : 1;
    const frag = 0.5 + (1 - (c.saude ?? 100) / 100) * 1.5;
    const chance = MORTALIDADE[d.gravidade] * frag * idoso * (d.tratado ? 0.25 : 1);
    if (aleatorio() < chance) c.morteDoencaPendente = true;
  }
  for (const cl of clinicasDia) {
    cl.emp.capacidadeProducao = cl.cap;
    cl.emp.producaoDia = cl.atendidos;
    cl.emp.producaoTotal = (cl.emp.producaoTotal ?? 0) + cl.atendidos;
    const ocup = cl.cap > 0 ? Math.min(1, cl.atendidos / cl.cap) : 0;
    cl.emp.ocupacaoServico = (cl.emp.ocupacaoServico ?? 0.5) * 0.9 + ocup * 0.1;
    cl.emp.demandaReprimidaServico = (cl.emp.demandaReprimidaServico ?? 0) * 0.85 + cl.reprimidos * 0.15;
    if (cl.reprimidos > 0) cl.emp.precoFator = Math.min(1.8, (cl.emp.precoFator || 1) + 0.01);
    else if (ocup < 0.25) cl.emp.precoFator = Math.max(0.75, (cl.emp.precoFator || 1) - 0.005);
  }
  for (const c of vivos) {
    if (c.doenca && c.doenca.ate < estado.dia && !c.morteDoencaPendente) {
      c.imuneAteDia = estado.dia + 180;
      c.doenca = undefined;
    }
  }

  // 3. Novos casos: doenças comuns e contágio de surto
  const idoso = (c: Cidadao) => 1 + Math.max(0, (c.idadeDias / 365 - 60) / 30);
  const risco = (c: Cidadao) => 0.0008 * (1.6 - (c.saude ?? 100) / 100) * idoso(c) * (1 - 0.35 * pub) * (1 - 0.2 * educ);
  const surtoAtivo = doentes.filter((c) => c.doenca?.surto && c.doenca.ate >= estado.dia);
  const nomeSurto = surtoAtivo[0]?.doenca?.nome ?? null;
  const fracContagio = surtoAtivo.length / vivos.length;
  const pInfecta = nomeSurto ? limitar(0.2 * fracContagio * (1 - 0.5 * pub) * (1 - 0.2 * educ) * (surtoAtivo.length > 1 ? 1.8 : 1) * 5, 0, 0.4) : 0;
  for (const c of vivos) {
    if (c.doenca) continue;
    if ((c.imuneAteDia ?? 0) > estado.dia) continue;
    if (nomeSurto && aleatorio() < pInfecta * (1.4 - (c.saude ?? 100) / 100 * 0.8)) {
      adoecer(c, estado, nomeSurto, true);
    } else if (aleatorio() < risco(c)) {
      adoecer(c, estado, NOMES_COMUM[Math.floor(aleatorio() * NOMES_COMUM.length)], false);
    }
  }

  // 4. Novo surto (só se não há um ativo)
  if (!nomeSurto && vivos.length >= 20 && aleatorio() < 0.0015 * (1 - 0.6 * pub)) {
    const nome = NOMES_SURTO[Math.floor(aleatorio() * NOMES_SURTO.length)];
    const sementes = 1 + Math.floor(aleatorio() * 3);
    for (let i = 0; i < sementes; i++) {
      const c = vivos[Math.floor(aleatorio() * vivos.length)];
      if (!c.doenca && (c.imuneAteDia ?? 0) <= estado.dia) adoecer(c, estado, nome, true);
    }
    log(estado, 'social', `Dia ${estado.dia}: surto de ${nome} começou a se espalhar.`);
    estado.diaUltimoSurto = estado.dia;
  }
  if (nomeSurto && surtoAtivo.length >= 0 && doentes.length > 0 && estado.dia % 15 === 0 && surtoAtivo.length >= Math.max(5, vivos.length * 0.08)) {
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
    tratadosClinicaSegurado: (antes?.tratadosClinicaSegurado ?? 0) + stats.clinicaSegurado,
    tratadosClinicaParticular: (antes?.tratadosClinicaParticular ?? 0) + stats.clinicaParticular,
    pagoSeguradoraSaudeMes: Number((((antes?.pagoSeguradoraSaudeMes ?? 0) * 29) / 30 + stats.pagoSeguradora).toFixed(1)),
  };
}
