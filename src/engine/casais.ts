/**
 * Casais e casamento (fase 4). Opcional: desligado, os filhos continuam nascendo como antes (pai sorteado).
 * Ligado: adultos solteiros se casam (idade e classe parecidas, sem parentesco), o casal passa a ter filhos juntos,
 * o mais rico ajuda o cônjuge que passa necessidade, o cônjuge herda, e o casal pode se separar (aí o dinheiro é
 * dividido ao meio). Todo dinheiro que muda de mão é rastreável.
 */
import { aleatorio } from './aleatorio';
import { R } from '../regras';
import type { Cidadao, EstadoSimulacao, LogTipo } from './simulation';

export interface CasaisStats {
  casados: number;
  pctCasados: number;
  solteiros: number;
  viuvos: number;
}

type Log = (estado: EstadoSimulacao, tipo: LogTipo, mensagem: string) => void;

const IDADE_CASAR = 18 * 365;
const ORDEM_TIER: Record<string, number> = {
  'Base da Pirâmide': 0,
  'Classe Trabalhadora': 1,
  'Classe Média Alta': 2,
  Elite: 3,
  Magnatas: 4,
};

export function conjugeDe(estado: EstadoSimulacao, c: Cidadao, porId: Map<number, Cidadao>): Cidadao | null {
  if (!estado.casamentos || c.conjugeId == null) return null;
  const x = porId.get(c.conjugeId);
  return x && x.vivo ? x : null;
}

/** Bem-estar da vida a dois (casado) ou do luto (viuvez recente), para a satisfação. */
export function bonusCasal(estado: EstadoSimulacao, c: Cidadao): { casado: number; luto: number } {
  if (!estado.casamentos) return { casado: 0, luto: 0 };
  const casado = c.conjugeId != null ? R.casais.satisfacao.bonusCasado : 0;
  const luto = c.viuvoDia !== undefined && estado.dia - c.viuvoDia < R.casais.satisfacao.diasLuto ? R.casais.satisfacao.lutoInicial * (1 - (estado.dia - c.viuvoDia) / R.casais.satisfacao.diasLuto) : 0;
  return { casado, luto };
}

function parentes(a: Cidadao, b: Cidadao): boolean {
  if (a.paiId === b.id || a.maeId === b.id || b.paiId === a.id || b.maeId === a.id) return true;
  if (a.paiId !== null && a.paiId === b.paiId) return true;
  if (a.maeId !== null && a.maeId === b.maeId) return true;
  return false;
}

/** Cerca de 70% das pessoas querem se casar (fixo por pessoa). */
function querCasar(c: Cidadao): boolean {
  return (c.id * 37) % 100 < R.casais.geral.percentualQuerCasar;
}

function disponivel(estado: EstadoSimulacao, c: Cidadao): boolean {
  if (!querCasar(c)) return false;
  if (c.conjugeId != null || c.idadeDias < IDADE_CASAR || c.diasSemComer >= 2) return false;
  if (c.viuvoDia !== undefined && estado.dia - c.viuvoDia < R.casais.geral.diasLutoSemCasar) return false;
  if (c.divorcioDia !== undefined && estado.dia - c.divorcioDia < R.casais.geral.diasAposDivorcio) return false;
  return true;
}

function juntarCasas(estado: EstadoSimulacao, a: Cidadao, b: Cidadao): void {
  const casas = estado.casas ?? [];
  const [semCasa, comCasa] = a.casaId == null ? [a, b] : b.casaId == null ? [b, a] : [null, null];
  if (!semCasa || !comCasa || comCasa.casaId == null) return;
  const casa = casas.find((h) => h.id === comCasa.casaId);
  if (!casa || casa.predio || casa.moradoresIds.length >= R.casais.geral.moradoresMaximoCasa) return;
  if (!casa.moradoresIds.includes(semCasa.id)) casa.moradoresIds.push(semCasa.id);
  semCasa.casaId = casa.id;
  semCasa.diasSemCasa = 0;
  semCasa.nivelCasa = casa.nivel;
  semCasa.homeX = casa.x;
  semCasa.homeY = casa.y;
}

/** Roda uma vez por dia, depois da economia. */
export function atualizarCasais(estado: EstadoSimulacao, vivos: Cidadao[], log: Log): void {
  if (!estado.casamentos) return;
  const porId = new Map(estado.cidadaos.map((c) => [c.id, c]));

  // 1. Viuvez: o cônjuge morreu
  for (const c of vivos) {
    if (c.conjugeId == null) continue;
    const x = porId.get(c.conjugeId);
    if (!x || !x.vivo) {
      c.conjugeId = null;
      c.viuvoDia = estado.dia;
    }
  }

  // 2. Casamentos (a cada 15 dias)
  if (estado.dia % R.casais.geral.intervaloCasamentosDias === 0) {
    const solteiros = vivos.filter((c) => disponivel(estado, c));
    const mulheres = solteiros.filter((c) => c.sexo === 'F').sort(() => aleatorio() - 0.5);
    const homens = solteiros.filter((c) => c.sexo === 'M');
    const usados = new Set<number>();
    for (const m of mulheres) {
      if (aleatorio() > R.casais.geral.chanceCasarPorRodada) continue;
      const tm = ORDEM_TIER[m.tier] ?? 1;
      let melhor: Cidadao | null = null;
      let melhorScore = -Infinity;
      for (let i = 0; i < R.casais.geral.candidatosAvaliados && homens.length > 0; i++) {
        const h = homens[Math.floor(aleatorio() * homens.length)];
        if (usados.has(h.id) || parentes(m, h)) continue;
        const dIdade = Math.abs(m.idadeDias - h.idadeDias) / 365;
        const dTier = Math.abs(tm - (ORDEM_TIER[h.tier] ?? 1));
        if (dIdade > R.casais.geral.diferencaIdadeMaxima || dTier > R.casais.geral.diferencaClasseMaxima) continue;
        const score = -dIdade - Math.abs(m.altruismo - h.altruismo) * R.casais.geral.pesoAltruismo - dTier * R.casais.geral.pesoClasse;
        if (score > melhorScore) {
          melhorScore = score;
          melhor = h;
        }
      }
      if (!melhor) continue;
      usados.add(melhor.id);
      usados.add(m.id);
      m.conjugeId = melhor.id;
      melhor.conjugeId = m.id;
      m.diaCasamento = melhor.diaCasamento = estado.dia;
      m.viuvoDia = melhor.viuvoDia = undefined;
      // Cartório e festa: cada um paga uma fatia pequena ao caixa do Estado
      for (const x of [m, melhor]) {
        const taxa = Math.min(x.dinheiro * R.casais.cartorio.fracaoDinheiro, R.casais.cartorio.maximo);
        x.dinheiro -= taxa;
        x.totalGasto += taxa;
        estado.caixaGoverno += taxa;
      }
      juntarCasas(estado, m, melhor);
      m.ultimaAcao = `Casou-se com ${melhor.nome.split(' ')[0]}`;
      melhor.ultimaAcao = `Casou-se com ${m.nome.split(' ')[0]}`;
      estado.totalCasamentos = (estado.totalCasamentos ?? 0) + 1;
      if (estado.totalCasamentos <= R.casais.log.casamentosSempre || estado.totalCasamentos % R.casais.log.casamentosACada === 0) {
        log(estado, 'social', `Dia ${estado.dia}: ${m.nome.split(' ')[0]} e ${melhor.nome.split(' ')[0]} se casaram (${estado.totalCasamentos}º casamento).`);
      }
    }
  }

  // 3. Mensal: ajuda entre cônjuges e separações
  if (estado.dia % R.casais.geral.intervaloMensalDias === 0) {
    const vistos = new Set<number>();
    for (const a of vivos) {
      if (a.conjugeId == null || vistos.has(a.id)) continue;
      const b = porId.get(a.conjugeId);
      if (!b || !b.vivo) continue;
      vistos.add(a.id);
      vistos.add(b.id);
      const [rico, pobre] = a.dinheiro >= b.dinheiro ? [a, b] : [b, a];
      const preco = Math.max(1, estado.precoMedioComida || R.casais.ajuda.precoComidaPadrao);
      if (pobre.diasSemComer > 0 || pobre.dinheiro < preco * R.casais.ajuda.refeicoesDoPobre) {
        const ajuda = Math.max(0, (rico.dinheiro - pobre.dinheiro) * R.casais.ajuda.fracaoDaDiferenca);
        if (ajuda > 0) {
          rico.dinheiro -= ajuda;
          pobre.dinheiro += ajuda;
        }
      }
      const media = ((a.satisfacao ?? 60) + (b.satisfacao ?? 60)) / 2;
      const estresse = (a.diasSemComer > 0 || b.diasSemComer > 0 ? R.casais.separacao.estresseFome : 0) + (estado.dinamicaSocial && media < R.casais.separacao.satisfacaoBaixa ? R.casais.separacao.estresseInsatisfacao : 0);
      if (aleatorio() < R.casais.separacao.chanceBase + estresse) {
        const total = a.dinheiro + b.dinheiro;
        a.dinheiro = b.dinheiro = total / 2;
        a.conjugeId = b.conjugeId = null;
        a.divorcioDia = b.divorcioDia = estado.dia;
        a.ultimaAcao = `Separou-se de ${b.nome.split(' ')[0]}`;
        b.ultimaAcao = `Separou-se de ${a.nome.split(' ')[0]}`;
        estado.totalDivorcios = (estado.totalDivorcios ?? 0) + 1;
        if (estado.totalDivorcios <= R.casais.log.divorciosSempre) log(estado, 'social', `Dia ${estado.dia}: ${a.nome.split(' ')[0]} e ${b.nome.split(' ')[0]} se separaram.`);
      }
    }
  }

  // 4. Estatísticas
  const adultos = vivos.filter((c) => c.idadeDias >= IDADE_CASAR);
  const casados = adultos.filter((c) => c.conjugeId != null).length;
  estado.casaisStats = {
    casados,
    pctCasados: adultos.length > 0 ? Number(((casados / adultos.length) * 100).toFixed(1)) : 0,
    solteiros: adultos.length - casados,
    viuvos: adultos.filter((c) => c.viuvoDia !== undefined && c.conjugeId == null && estado.dia - c.viuvoDia < 365 * R.casais.geral.anosViuvoContado).length,
  };
}
