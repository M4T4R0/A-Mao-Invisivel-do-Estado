/**
 * Dinâmica social (fase 1): satisfação, protesto, greve, emigração por desespero e revolta.
 *
 * Tudo é opcional e desligado por padrão (`estado.dinamicaSocial`). Desligado, nada aqui roda e a
 * economia é exatamente a de antes. O módulo só lê o estado e escreve nos campos sociais, nos
 * cidadãos e, em uma revolta, no caixa do governo (dinheiro sempre com origem rastreável).
 */
import { aleatorio } from './aleatorio';
import { penalidadeInseguranca } from './crime';
import { penalidadeDoenca } from './saude';
import { bonusCasal } from './casais';
import type { Cidadao, Empresa, EstadoSimulacao, LogTipo } from './simulation';

export type RespostaRevolta = 'ceder' | 'reprimir' | 'deixar_cair';

export interface HumorPopular {
  satisfacaoMedia: number;
  /** % dos adultos com satisfação abaixo de 30. */
  pctInsatisfeitos: number;
  pctProtestando: number;
  emGreve: number;
  /** 0 a 1: mistura de insatisfação e protesto. Alto por dias seguidos = revolta. */
  tensao: number;
  gini: number;
}

export interface DetalheSatisfacao {
  base: number;
  itens: { nome: string; valor: number }[];
  alvo: number;
}

type Log = (estado: EstadoSimulacao, tipo: LogTipo, mensagem: string) => void;

const BASE = 72;
const IDADE_ADULTA = 16 * 365;
const LIMITE_PROTESTO = 32;
const TENSAO_REVOLTA = 0.6;
const DIAS_TENSAO_REVOLTA = 7;
const CARENCIA_REVOLTA = 120;

function limitar(x: number, a: number, b: number) {
  return Math.min(b, Math.max(a, x));
}

/** Coeficiente de Gini do patrimônio (0 = igualdade total). */
export function gini(valores: number[]): number {
  const v = valores.map((x) => Math.max(0, x)).sort((a, b) => a - b);
  const n = v.length;
  const soma = v.reduce((s, x) => s + x, 0);
  if (n < 2 || soma <= 0) return 0;
  let acum = 0;
  for (let i = 0; i < n; i++) acum += (i + 1) * v[i];
  return (2 * acum) / (n * soma) - (n + 1) / n;
}

export interface ContextoSocial {
  carga: number;
  inflacao: number;
  gini: number;
  /** Percentil de patrimônio de cada adulto (0 = o mais pobre, 1 = o mais rico). */
  percentil: Map<number, number>;
}

export function montarContexto(estado: EstadoSimulacao, adultos: Cidadao[], pibMes: number): ContextoSocial {
  const ordenados = [...adultos].sort((a, b) => a.patrimonioTotal - b.patrimonioTotal);
  const percentil = new Map<number, number>();
  ordenados.forEach((c, i) => percentil.set(c.id, ordenados.length > 1 ? i / (ordenados.length - 1) : 0.5));
  return {
    carga: pibMes > 0 ? estado.arrecadacaoUltimoMes / pibMes : 0,
    inflacao: estado.inflacao12mPct ?? 0,
    gini: gini(adultos.map((c) => c.patrimonioTotal)),
    percentil,
  };
}

/** De onde vem a satisfação de alguém: itens positivos e negativos (usado também na ficha do cidadão). */
export function detalharSatisfacao(estado: EstadoSimulacao, c: Cidadao, ctx: ContextoSocial): DetalheSatisfacao {
  const itens: { nome: string; valor: number }[] = [];
  const add = (nome: string, valor: number) => {
    if (Math.abs(valor) >= 0.5) itens.push({ nome, valor: Number(valor.toFixed(1)) });
  };
  if (c.diasSemComer > 0) add('Fome', -Math.min(45, 14 * c.diasSemComer));
  if (c.diasDesempregado > 0 && c.idadeDias < 65 * 365) {
    const pen = Math.min(24, 4 + c.diasDesempregado * 0.4);
    add('Desemprego', -pen * (c.beneficioSocialMes > 0 ? 0.55 : 1));
  }
  if ((c.diasSemCasa ?? 0) > 0) add('Sem moradia', -Math.min(22, 6 + (c.diasSemCasa ?? 0) * 0.6));
  add('Carga de impostos', -limitar((ctx.carga - 0.25) * 60, 0, 18));
  add('Inflação', -limitar((ctx.inflacao - 8) * 0.5, 0, 14));
  add('Lazer e ânimo', ((c.lazer ?? 50) - 50) * 0.14);
  const p = ctx.percentil.get(c.id) ?? 0.5;
  add('Desigualdade', -(1 - p) * ctx.gini * 26 * (0.75 + c.ambicao / 200) + p * 3);
  add('Saúde e educação', Math.min(5, estado.investimentoSaudePct * 0.06) + Math.min(4, estado.investimentoEducacaoPct * 0.05));
  const ins = penalidadeInseguranca(estado, c);
  const casal = bonusCasal(estado, c);
  add('Vida a dois', casal.casado);
  add('Luto', -casal.luto);
  add('Doença', -penalidadeDoenca(estado, c));
  add('Vítima de crime', -ins.vitima);
  add('Insegurança', -ins.geral);
  add('Repressão', -(estado.repressaoPct ?? 0) * 0.1);
  add('Conforto da casa', ((c.necMoradia ?? 60) - 60) * 0.12);
  add('Roupas e bens', ((c.necBens ?? 60) - 60) * 0.08);
  add('Temperamento', (c.altruismo - 50) * 0.04);
  const alvo = limitar(BASE + itens.reduce((s, i) => s + i.valor, 0), 0, 100);
  return { base: BASE, itens, alvo };
}

/** Multiplicador de produtividade de quem está em greve (0) ou protestando (0,7). */
export function fatorTrabalhoSocial(estado: EstadoSimulacao, c: Cidadao): number {
  if (!estado.dinamicaSocial) return 1;
  if ((c.greveAteDia ?? 0) > estado.dia) return 0;
  if ((c.protestoAteDia ?? 0) > estado.dia) return 0.7;
  return 1;
}

export function estaProtestando(estado: EstadoSimulacao, c: Cidadao): boolean {
  return !!estado.dinamicaSocial && (c.protestoAteDia ?? 0) > estado.dia;
}
export function estaEmGreve(estado: EstadoSimulacao, c: Cidadao): boolean {
  return !!estado.dinamicaSocial && (c.greveAteDia ?? 0) > estado.dia;
}

/** Roda uma vez por dia (depois da economia do dia). */
export function atualizarDinamicaSocial(
  estado: EstadoSimulacao,
  vivos: Cidadao[],
  pibMes: number,
  log: Log
): void {
  if (!estado.dinamicaSocial) return;
  const adultos = vivos.filter((c) => c.idadeDias >= IDADE_ADULTA);
  if (adultos.length === 0) return;
  const ctx = montarContexto(estado, adultos, pibMes);
  const rep = limitar(estado.repressaoPct ?? 0, 0, 100) / 100;
  const suprimido = (estado.supressaoAteDia ?? 0) > estado.dia;

  // 1. Satisfação de cada um caminha para o alvo
  for (const c of adultos) {
    const alvo = detalharSatisfacao(estado, c, ctx).alvo;
    c.satisfacao = c.satisfacao === undefined ? alvo : c.satisfacao + (alvo - c.satisfacao) * 0.08;
    c.diasMuitoInsatisfeito = c.satisfacao < 15 ? (c.diasMuitoInsatisfeito ?? 0) + 1 : Math.max(0, (c.diasMuitoInsatisfeito ?? 0) - 2);
  }

  // 2. Protestos
  if (!suprimido) {
    for (const c of adultos) {
      const s = c.satisfacao ?? 70;
      if (s >= LIMITE_PROTESTO || (c.protestoAteDia ?? 0) > estado.dia || (c.greveAteDia ?? 0) > estado.dia) continue;
      const chance = Math.pow((LIMITE_PROTESTO - s) / LIMITE_PROTESTO, 1.2) * 0.05 * (1 - 0.8 * rep);
      if (aleatorio() < chance) c.protestoAteDia = estado.dia + 3 + Math.floor(aleatorio() * 4);
    }
  }

  // 3. Greves (a cada 5 dias): empresa com muita gente protestando ou muito insatisfeita
  if (!suprimido && estado.dia % 5 === 0) {
    const porId = new Map(vivos.map((c) => [c.id, c]));
    for (const emp of estado.empresas) {
      if (!emp.ativa || emp.estatal) continue;
      if ((emp.greveAteDia ?? 0) > estado.dia || estado.dia - (emp.diaUltimaGreve ?? -999) < 45) continue;
      const func = emp.funcionariosIds.map((id) => porId.get(id)).filter((c): c is Cidadao => !!c && c.idadeDias >= IDADE_ADULTA);
      if (func.length < 3) continue;
      const protestando = func.filter((c) => estaProtestando(estado, c)).length;
      const media = func.reduce((s, c) => s + (c.satisfacao ?? 70), 0) / func.length;
      if (protestando / func.length >= 0.4 || (media < 26 && aleatorio() < 0.5)) iniciarGreve(estado, emp, func, log);
    }
  }

  // 4. Emigração por desespero: muito tempo muito insatisfeito, sem dependentes pequenos, sem ser dono nem político
  const porIdTodos = new Map(estado.cidadaos.map((c) => [c.id, c]));
  let emigraram = 0;
  for (const c of adultos) {
    if ((c.diasMuitoInsatisfeito ?? 0) < 30 || aleatorio() > 0.012) continue;
    if (c.cargo === 'Dono / CEO' || c.cargo === 'Político' || c.cargo === 'Servidor Público') continue;
    const temDependente = c.filhosIds.some((id) => {
      const f = porIdTodos.get(id);
      return f && f.vivo && f.idadeDias < IDADE_ADULTA;
    });
    if (temDependente) continue;
    const dep = (c.poupanca || 0) + (c.fundoPrevidencia || 0);
    const saque = Math.min(dep, Math.max(0, estado.reservaBanco));
    estado.reservaBanco -= saque;
    c.dinheiro = 0;
    c.poupanca = 0;
    c.fundoPrevidencia = 0;
    if (c.empresaId !== null) {
      const emp = estado.empresas.find((e) => e.id === c.empresaId);
      if (emp) emp.funcionariosIds = emp.funcionariosIds.filter((id) => id !== c.id);
    }
    c.empresaId = null;
    c.vivo = false;
    c.causaMorte = 'emigrou';
    c.ultimaAcao = 'Emigrou, desesperado com as condições de vida';
    emigraram++;
  }
  if (emigraram > 0 && (emigraram >= 2 || estado.dia % 10 === 0)) {
    log(estado, 'social', `Dia ${estado.dia}: ${emigraram} ${emigraram === 1 ? 'pessoa deixou' : 'pessoas deixaram'} o país, desesperadas com as condições de vida.`);
  }

  // 5. Humor do povo e revolta
  const vivosAdultos = adultos.filter((c) => c.vivo);
  const n = Math.max(1, vivosAdultos.length);
  const media = vivosAdultos.reduce((s, c) => s + (c.satisfacao ?? 70), 0) / n;
  const pctInsat = vivosAdultos.filter((c) => (c.satisfacao ?? 70) < 30).length / n;
  const pctProt = vivosAdultos.filter((c) => estaProtestando(estado, c) || estaEmGreve(estado, c)).length / n;
  const tensaoAlvo = limitar(0.55 * (pctInsat / 0.5) + 0.45 * (pctProt / 0.25), 0, 1);
  const tensaoAntes = estado.humorPopular?.tensao ?? 0;
  const tensao = tensaoAntes + (tensaoAlvo - tensaoAntes) * 0.12;
  estado.humorPopular = {
    satisfacaoMedia: Number(media.toFixed(1)),
    pctInsatisfeitos: Number((pctInsat * 100).toFixed(1)),
    pctProtestando: Number((pctProt * 100).toFixed(1)),
    emGreve: vivosAdultos.filter((c) => estaEmGreve(estado, c)).length,
    tensao: Number(tensao.toFixed(3)),
    gini: Number(ctx.gini.toFixed(3)),
  };
  estado.diasTensaoAlta = tensao >= TENSAO_REVOLTA ? (estado.diasTensaoAlta ?? 0) + 1 : 0;
  if (
    (estado.diasTensaoAlta ?? 0) >= DIAS_TENSAO_REVOLTA &&
    estado.dia - (estado.diaUltimaRevolta ?? -9999) >= CARENCIA_REVOLTA &&
    vivosAdultos.length >= 10
  ) {
    revolta(estado, vivosAdultos, log);
  }
}

function iniciarGreve(estado: EstadoSimulacao, emp: Empresa, func: Cidadao[], log: Log) {
  const dias = 4 + Math.floor(aleatorio() * 5);
  emp.greveAteDia = estado.dia + dias;
  emp.diaUltimaGreve = estado.dia;
  for (const c of func) c.greveAteDia = estado.dia + dias;
  log(estado, 'social', `Dia ${estado.dia}: greve na ${emp.nome} — ${func.length} trabalhadores paralisados por ${dias} dias.`);
}

function revolta(estado: EstadoSimulacao, adultos: Cidadao[], log: Log) {
  const resposta: RespostaRevolta = estado.respostaRevolta ?? 'reprimir';
  estado.diaUltimaRevolta = estado.dia;
  estado.totalRevoltas = (estado.totalRevoltas ?? 0) + 1;
  estado.diasTensaoAlta = 0;
  const acalmar = (ajuste: number) => {
    for (const c of adultos) {
      c.protestoAteDia = 0;
      c.greveAteDia = 0;
      c.satisfacao = limitar((c.satisfacao ?? 70) + ajuste, 0, 100);
    }
  };
  if (resposta === 'ceder') {
    const pool = Math.max(0, Math.min(estado.caixaGoverno * 0.5, adultos.length * 80));
    if (pool >= adultos.length * 2) {
      const cota = pool / adultos.length;
      estado.caixaGoverno -= pool;
      for (const c of adultos) {
        c.dinheiro += cota;
        c.totalGanho += cota;
      }
      acalmar(15);
      estado.humorPopular && (estado.humorPopular.tensao = 0.4);
      log(estado, 'social', `Dia ${estado.dia}: REVOLTA POPULAR. O governo cedeu e distribuiu $${pool.toFixed(0)} do caixa ($${cota.toFixed(0)} por adulto). Os protestos cessaram.`);
    } else {
      acalmar(4);
      log(estado, 'social', `Dia ${estado.dia}: REVOLTA POPULAR. O governo quis ceder, mas o caixa está vazio; o povo só recebeu promessas.`);
    }
  } else if (resposta === 'reprimir') {
    estado.supressaoAteDia = estado.dia + 40;
    acalmar(-6);
    log(estado, 'social', `Dia ${estado.dia}: REVOLTA POPULAR reprimida pela força. Protestos e greves proibidos por 40 dias; o ressentimento fica.`);
  } else {
    let destituidos = 0;
    for (const c of estado.cidadaos) {
      if (c.vivo && c.cargo === 'Político') {
        c.cargo = 'Autônomo';
        c.salarioMensal = 0;
        c.ultimaAcao = 'Destituído quando o governo caiu';
        destituidos++;
      }
    }
    estado.ultimoDiaEleicao = estado.dia - 1000;
    acalmar(18);
    log(estado, 'social', `Dia ${estado.dia}: REVOLTA POPULAR derrubou o governo. ${destituidos} políticos destituídos; haverá nova eleição.`);
  }
}
