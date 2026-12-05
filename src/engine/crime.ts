/**
 * Crime e segurança (fase 2). Opcional: desligado, nada disso roda.
 * Quem passa fome, está sem emprego ou muito insatisfeito pode roubar quem tem dinheiro. A polícia (custa dinheiro do
 * Tesouro, pago aos servidores) aumenta a chance de pegar o ladrão; preso, ele não trabalha e custa ao Estado.
 * O dinheiro roubado só muda de mão (devolvido à vítima se o ladrão é pego e ainda o tem).
 */
import { aleatorio } from './aleatorio';
import { R } from '../regras';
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
}

type Log = (estado: EstadoSimulacao, tipo: LogTipo, mensagem: string) => void;

const IDADE_ADULTA = 16 * 365;
/** Nomes das penas na tela; os dias e a dissuasão de cada uma ficam em R.crime.penas. */
export const PENAS: Record<RigorPenal, { nome: string }> = {
  branda: { nome: 'Branda' },
  media: { nome: 'Média' },
  dura: { nome: 'Dura' },
};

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
  const vitima = c.vitimaDia !== undefined && estado.dia - c.vitimaDia < R.crime.satisfacao.diasVitima ? R.crime.satisfacao.penalidadeVitima : 0;
  const geral = limitar((estado.crimeStats?.taxaPorMil ?? 0) * R.crime.satisfacao.penalidadePorTaxa, 0, R.crime.satisfacao.penalidadeGeralMaxima);
  return { vitima, geral };
}

function propensao(estado: EstadoSimulacao, c: Cidadao, ef: number, dissuasao: number): number {
  let p = R.crime.propensao.base;
  if (c.diasSemComer > 0) p += R.crime.propensao.fomeBase + R.crime.propensao.fomePorDia * Math.min(R.crime.propensao.fomeDiasMaximos, c.diasSemComer);
  if (c.diasDesempregado > R.crime.propensao.diasDesempregoParaPesar) p += R.crime.propensao.desemprego;
  if (estado.dinamicaSocial && c.satisfacao !== undefined && c.satisfacao < R.crime.propensao.satisfacaoBaixa) p += ((R.crime.propensao.satisfacaoBaixa - c.satisfacao) / R.crime.propensao.satisfacaoBaixa) * R.crime.propensao.insatisfacao;
  p *= R.crime.propensao.altruismoBase - (c.altruismo / 100) * R.crime.propensao.altruismoPeso;
  if ((c.crimesTotal ?? 0) > 0) p *= R.crime.propensao.reincidencia;
  return p * (1 - R.crime.propensao.reducaoPorEficacia * ef) * dissuasao;
}

/** Roda uma vez por dia, depois da economia. */
export function atualizarCrime(estado: EstadoSimulacao, vivos: Cidadao[], pibMes: number, log: Log): void {
  if (!estado.crimeSeguranca) return;
  const adultos = vivos.filter((c) => c.idadeDias >= IDADE_ADULTA);
  if (adultos.length < 2) return;
  const rigor = R.crime.penas[estado.rigorPenal ?? 'media'];
  const pol = limitar(estado.policiaPct ?? 0, 0, 100) / 100;
  const rep = limitar(estado.repressaoPct ?? 0, 0, 100) / 100;
  const pibDia = Math.max(0, pibMes) / 30;
  const presos = adultos.filter((c) => (c.presoAteDia ?? 0) > estado.dia);

  // Custos: polícia + presídio, pagos aos servidores (ou a todos, se não houver). Sem caixa, a polícia fica sem verba.
  const custoPolicia = pol * R.crime.custo.fatiaPibPolicia * pibDia * 30 / 30;
  const custoPresos = presos.length * R.crime.custo.presoSobreRendaMedia * (pibDia / adultos.length);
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
  const ef = limitar((1 - Math.exp(-R.crime.eficacia.curva * pol * financiado)) + R.crime.eficacia.pesoRepressao * rep, 0, R.crime.eficacia.maxima);
  const pegar = R.crime.eficacia.chancePegarBase + R.crime.eficacia.chancePegarComEficacia * ef;

  // Crimes do dia
  let crimes = 0;
  let roubado = 0;
  let pegos = 0;
  for (const ladrao of adultos) {
    if ((ladrao.presoAteDia ?? 0) > estado.dia) continue;
    if (aleatorio() > propensao(estado, ladrao, ef, rigor.dissuasao)) continue;
    let alvo: Cidadao | null = null;
    for (let i = 0; i < R.crime.roubo.vitimasObservadas; i++) {
      const v = adultos[Math.floor(aleatorio() * adultos.length)];
      if (v.id === ladrao.id || (v.presoAteDia ?? 0) > estado.dia) continue;
      if (!alvo || v.dinheiro > alvo.dinheiro) alvo = v;
    }
    if (!alvo || alvo.dinheiro < R.crime.roubo.dinheiroMinimoDaVitima) continue;
    const loot = alvo.dinheiro * (R.crime.roubo.fracaoMinima + aleatorio() * R.crime.roubo.fracaoSorteada);
    alvo.dinheiro -= loot;
    ladrao.dinheiro += loot;
    alvo.vitimaDia = estado.dia;
    ladrao.crimesTotal = (ladrao.crimesTotal ?? 0) + 1;
    crimes++;
    roubado += loot;
    ladrao.ultimaAcao = 'Roubou alguém';
    if (aleatorio() < pegar) {
      const devolve = Math.min(loot, Math.max(0, ladrao.dinheiro));
      ladrao.dinheiro -= devolve;
      alvo.dinheiro += devolve;
      ladrao.presoAteDia = estado.dia + rigor.dias;
      ladrao.protestoAteDia = 0;
      ladrao.ultimaAcao = `Preso por roubo (${rigor.dias} dias)`;
      pegos++;
    }
  }

  // Estatísticas (janela de 30 dias)
  const crimesDia = [...(estado.crimeStats?.crimesDia ?? []), crimes].slice(-30);
  const crimesMes = crimesDia.reduce((s, x) => s + x, 0);
  const dias = Math.max(1, crimesDia.length);
  const antes = estado.crimeStats;
  estado.crimeStats = {
    crimesDia,
    crimesMes,
    presos: adultos.filter((c) => (c.presoAteDia ?? 0) > estado.dia).length,
    taxaPorMil: Number((((crimesMes / dias) * 30) / adultos.length * 1000).toFixed(1)),
    roubadoMes: Number((((antes?.roubadoMes ?? 0) * 29) / 30 + roubado).toFixed(1)),
    custoMes: Number((((antes?.custoMes ?? 0) * 29) / 30 + pago).toFixed(1)),
    eficacia: Number(ef.toFixed(2)),
  };
  estado.totalCrimes = (estado.totalCrimes ?? 0) + crimes;
  estado.totalPrisoes = (estado.totalPrisoes ?? 0) + pegos;

  // Onda de crimes: aviso no máximo uma vez por mês
  if (crimes >= Math.max(R.crime.onda.minimo, adultos.length * R.crime.onda.fracaoAdultos) && estado.dia - (estado.diaUltimaOndaCrime ?? -999) >= R.crime.onda.intervaloAvisoDias) {
    estado.diaUltimaOndaCrime = estado.dia;
    log(estado, 'social', `Dia ${estado.dia}: onda de crimes — ${crimes} roubos num só dia${pegos > 0 ? `, ${pegos} presos` : ', ninguém foi preso'}.`);
  }
}
