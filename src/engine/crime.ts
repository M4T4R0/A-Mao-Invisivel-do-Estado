/**
 * Crime e segurança (fase 2). Opcional: desligado, nada disso roda.
 * Quem passa fome, está sem emprego ou muito insatisfeito pode roubar quem tem dinheiro. A polícia (custa dinheiro do
 * Tesouro, pago aos servidores) aumenta a chance de pegar o ladrão; preso, ele não trabalha e custa ao Estado.
 * O dinheiro roubado só muda de mão (devolvido à vítima se o ladrão é pego e ainda o tem).
 */
import { aleatorio } from './aleatorio';
import type { Cidadao, EstadoSimulacao, LogTipo } from './simulation';

export type RigorPenal = 'branda' | 'media' | 'dura';

export interface CrimeStats {
  /** Crimes dos últimos 30 dias, um número por dia (o mais recente por último). */
  crimesDia: number[];
  crimesMes: number;
  presos: number;
  /** Crimes por mil adultos por mês. */
  taxaPorMil: number;
  roubadoMes: number;
  custoMes: number;
  /** 0 a 1: chance extra de pegar o ladrão que a polícia dá (já descontada a falta de verba). */
  eficacia: number;
  roubosEmpresasMes?: number;
  roubosEvitadosMes?: number;
  empresasVigiadas?: number;
  casasVigiadas?: number;
}

type Log = (estado: EstadoSimulacao, tipo: LogTipo, mensagem: string) => void;

const IDADE_ADULTA = 16 * 365;
export const PENAS: Record<RigorPenal, { dias: number; dissuasao: number; nome: string }> = {
  branda: { dias: 6, dissuasao: 0.92, nome: 'Branda' },
  media: { dias: 18, dissuasao: 0.78, nome: 'Média' },
  dura: { dias: 45, dissuasao: 0.58, nome: 'Dura' },
};
/** Custo da polícia no máximo (100%): fatia do PIB. */
const FATIA_PIB_POLICIA = 0.02;

function limitar(x: number, a: number, b: number) {
  return Math.min(b, Math.max(a, x));
}

export function estaPreso(estado: EstadoSimulacao, c: Cidadao): boolean {
  return !!estado.crimeSeguranca && (c.presoAteDia ?? 0) > estado.dia;
}

/** Produtividade: quem está preso não trabalha. */
export function fatorTrabalhoCrime(estado: EstadoSimulacao, c: Cidadao): number {
  return estaPreso(estado, c) ? 0 : 1;
}

/** Penalidade de satisfação por insegurança (vítima recente + taxa geral de crime). */
export function penalidadeInseguranca(estado: EstadoSimulacao, c: Cidadao): { vitima: number; geral: number } {
  if (!estado.crimeSeguranca) return { vitima: 0, geral: 0 };
  const vitima = c.vitimaDia !== undefined && estado.dia - c.vitimaDia < 30 ? 6 : 0;
  const geral = limitar((estado.crimeStats?.taxaPorMil ?? 0) * 0.08, 0, 6);
  return { vitima, geral };
}

function propensao(estado: EstadoSimulacao, c: Cidadao, ef: number, dissuasao: number): number {
  let p = 0.0001;
  if (c.diasSemComer > 0) p += 0.004 + 0.003 * Math.min(4, c.diasSemComer);
  if (c.diasDesempregado > 20) p += 0.0015;
  if (estado.dinamicaSocial && c.satisfacao !== undefined && c.satisfacao < 40) p += ((40 - c.satisfacao) / 40) * 0.004;
  p *= 1.4 - (c.altruismo / 100) * 0.8;
  if ((c.crimesTotal ?? 0) > 0) p *= 1.4;
  return p * (1 - 0.5 * ef) * dissuasao;
}

/** Roda uma vez por dia, depois da economia. */
export function atualizarCrime(estado: EstadoSimulacao, vivos: Cidadao[], pibMes: number, log: Log): void {
  if (!estado.crimeSeguranca) return;
  const adultos = vivos.filter((c) => c.idadeDias >= IDADE_ADULTA);
  if (adultos.length < 2) return;
  const rigor = PENAS[estado.rigorPenal ?? 'media'];
  const pol = limitar(estado.policiaPct ?? 0, 0, 100) / 100;
  const rep = limitar(estado.repressaoPct ?? 0, 0, 100) / 100;
  const pibDia = Math.max(0, pibMes) / 30;
  const presos = adultos.filter((c) => (c.presoAteDia ?? 0) > estado.dia);

  // Custos: polícia + presídio, pagos aos servidores (ou a todos, se não houver). Sem caixa, a polícia fica sem verba.
  const custoPolicia = pol * FATIA_PIB_POLICIA * pibDia * 30 / 30;
  const custoPresos = presos.length * 0.5 * (pibDia / adultos.length);
  const custo = custoPolicia + custoPresos;
  const pago = Math.min(Math.max(0, estado.caixaGoverno), custo);
  if (pago > 0) {
    estado.caixaGoverno -= pago;
    const servidores = vivos.filter((c) => c.cargo === 'Servidor Público');
    const receb = servidores.length > 0 ? servidores : vivos;
    const cota = pago / receb.length;
    for (const r of receb) {
      r.dinheiro += cota;
      r.totalGanho += cota;
    }
  }
  const financiado = custo > 0 ? pago / custo : 1;
  const ef = limitar((1 - Math.exp(-2.2 * pol * financiado)) + 0.25 * rep, 0, 0.95);
  const pegar = 0.08 + 0.72 * ef;

  const casasPorId = new Map((estado.casas ?? []).map((h) => [h.id, h]));
  const vigilanciasAtivas = estado.empresas.filter((e) => e.ativa && e.setor === 'vigilancia');
  const temVigilanciaPrivada = pol === 0 && vigilanciasAtivas.length > 0;

  // Crimes contra pessoas (e proteção pela taxa de vigilância de rua quando polícia estatal está desligada)
  let crimes = 0;
  let roubado = 0;
  let pegos = 0;
  let roubosEvitados = 0;
  let roubosEmpresas = 0;
  for (const ladrao of adultos) {
    if ((ladrao.presoAteDia ?? 0) > estado.dia) continue;
    if (aleatorio() > propensao(estado, ladrao, ef, rigor.dissuasao)) continue;
    let alvo: Cidadao | null = null;
    for (let i = 0; i < 6; i++) {
      const v = adultos[Math.floor(aleatorio() * adultos.length)];
      if (v.id === ladrao.id || (v.presoAteDia ?? 0) > estado.dia) continue;
      if (!alvo || v.dinheiro > alvo.dinheiro) alvo = v;
    }
    if (!alvo || alvo.dinheiro < 1) continue;
    const casaAlvo = alvo.casaId != null ? casasPorId.get(alvo.casaId) : undefined;
    if (temVigilanciaPrivada && casaAlvo?.vigilanciaAtiva && aleatorio() < 0.65) {
      roubosEvitados++;
      alvo.ultimaAcao = 'Vigilância de rua evitou roubo';
      continue;
    }
    const loot = alvo.dinheiro * (0.1 + aleatorio() * 0.25);
    alvo.dinheiro -= loot;
    ladrao.dinheiro += loot;
    alvo.vitimaDia = estado.dia;
    ladrao.crimesTotal = (ladrao.crimesTotal ?? 0) + 1;
    crimes++;
    roubado += loot;
    ladrao.ultimaAcao = 'Roubou alguém';
    const chancePegar = temVigilanciaPrivada && casaAlvo?.vigilanciaAtiva ? Math.max(pegar, 0.35) : pegar;
    if (aleatorio() < chancePegar) {
      const devolve = Math.min(loot, Math.max(0, ladrao.dinheiro));
      ladrao.dinheiro -= devolve;
      alvo.dinheiro += devolve;
      ladrao.presoAteDia = estado.dia + rigor.dias;
      ladrao.protestoAteDia = 0;
      ladrao.ultimaAcao = `Preso por roubo (${rigor.dias} dias)`;
      pegos++;
    }
  }

  // Risco de roubo/prejuízo em lojas, fábricas e fazendas (reduzido por contrato de ronda da Vigilância Privada)
  const necessitados = adultos.filter((c) => (c.presoAteDia ?? 0) <= estado.dia && (c.diasSemComer > 0 || c.diasDesempregado > 15 || (c.satisfacao ?? 60) < 42));
  const estresseSocial = adultos.length > 0 ? necessitados.length / adultos.length : 0;
  const taxaBaseEmpresa = (0.002 + estresseSocial * 0.012) * (1 - 0.8 * ef) * rigor.dissuasao;
  if (taxaBaseEmpresa > 0 && adultos.length >= 2) {
    const candidatosLadrao = necessitados.length > 0 ? necessitados : adultos;
    for (const emp of estado.empresas) {
      if (!emp.ativa || emp.estatal || emp.setor === 'vigilancia' || emp.setor === 'banco' || emp.setor === 'seguradora' || emp.caixa <= 20) continue;
      const protegido = temVigilanciaPrivada && !!emp.vigilanciaAtiva;
      const chance = protegido ? taxaBaseEmpresa * 0.18 : taxaBaseEmpresa;
      if (aleatorio() >= chance) continue;
      if (protegido && aleatorio() < 0.6) {
        roubosEvitados++;
        continue;
      }
      const ladrao = candidatosLadrao[Math.floor(aleatorio() * candidatosLadrao.length)];
      if (!ladrao || ladrao.id === emp.donoId) continue;
      const loot = Number(Math.min(emp.caixa * (0.04 + aleatorio() * 0.07), Math.max(8, (estado.salarioMedioPrivado || 195) * 0.3)).toFixed(2));
      if (loot < 1) continue;
      emp.caixa -= loot;
      ladrao.dinheiro += loot;
      ladrao.crimesTotal = (ladrao.crimesTotal ?? 0) + 1;
      ladrao.ultimaAcao = `Furtou ${emp.nome}`;
      crimes++;
      roubosEmpresas++;
      roubado += loot;
      if (aleatorio() < pegar) {
        const devolve = Math.min(loot, Math.max(0, ladrao.dinheiro));
        ladrao.dinheiro -= devolve;
        emp.caixa += devolve;
        ladrao.presoAteDia = estado.dia + rigor.dias;
        ladrao.protestoAteDia = 0;
        ladrao.ultimaAcao = `Preso por furto em ${emp.nome} (${rigor.dias} dias)`;
        pegos++;
      }
    }
  }

  // Estatísticas (janela de 30 dias)
  const crimesDia = [...(estado.crimeStats?.crimesDia ?? []), crimes].slice(-30);
  const crimesMes = crimesDia.reduce((s, x) => s + x, 0);
  const dias = Math.max(1, crimesDia.length);
  const antes = estado.crimeStats;
  const empresasVigiadas = pol === 0 ? estado.empresas.filter((e) => e.ativa && e.vigilanciaAtiva).length : 0;
  const casasVigiadas = pol === 0 ? (estado.casas ?? []).filter((h) => !h.publica && h.vigilanciaAtiva).length : 0;
  estado.crimeStats = {
    crimesDia,
    crimesMes,
    presos: adultos.filter((c) => (c.presoAteDia ?? 0) > estado.dia).length,
    taxaPorMil: Number((((crimesMes / dias) * 30) / adultos.length * 1000).toFixed(1)),
    roubadoMes: Number((((antes?.roubadoMes ?? 0) * 29) / 30 + roubado).toFixed(1)),
    custoMes: Number((((antes?.custoMes ?? 0) * 29) / 30 + pago).toFixed(1)),
    eficacia: Number(ef.toFixed(2)),
    roubosEmpresasMes: Number((((antes?.roubosEmpresasMes ?? 0) * 29) / 30 + roubosEmpresas).toFixed(1)),
    roubosEvitadosMes: Number((((antes?.roubosEvitadosMes ?? 0) * 29) / 30 + roubosEvitados).toFixed(1)),
    empresasVigiadas,
    casasVigiadas,
  };
  estado.totalCrimes = (estado.totalCrimes ?? 0) + crimes;
  estado.totalPrisoes = (estado.totalPrisoes ?? 0) + pegos;

  // Onda de crimes: aviso no máximo uma vez por mês
  if (crimes >= Math.max(3, adultos.length * 0.02) && estado.dia - (estado.diaUltimaOndaCrime ?? -999) >= 30) {
    estado.diaUltimaOndaCrime = estado.dia;
    log(estado, 'social', `Dia ${estado.dia}: onda de crimes — ${crimes} roubos num só dia${pegos > 0 ? `, ${pegos} presos` : ', ninguém foi preso'}.`);
  }
}
