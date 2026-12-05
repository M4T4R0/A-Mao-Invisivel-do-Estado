/**
 * Regras do jogo (números da economia) carregadas dos arquivos JSON desta pasta.
 *
 * O Vite embute os JSON no build: o jogo publicado continua um pacote só, sem download extra.
 * O motor lê tudo de `R` (por exemplo R.familias.tetoSecundarioRenda). Cada mundo guarda só os
 * ajustes que fez em relação ao padrão (EstadoSimulacao.regrasAjustes); o motor chama ativarRegras
 * ao criar ou avançar um mundo, e o resto segue o padrão atual destes arquivos.
 */
import banco from './banco.json';
import capital from './capital.json';
import comercioExterior from './comercio-exterior.json';
import economia from './economia.json';
import energia from './energia.json';
import familias from './familias.json';
import autonomos from './autonomos.json';
import atacado from './atacado.json';
import governo from './governo.json';
import investimento from './investimento.json';
import lazer from './lazer.json';
import moradia from './moradia.json';
import populacao from './populacao.json';
import setores from './setores.json';
import transporte from './transporte.json';
import varejo from './varejo.json';
import empresas from './empresas.json';
import saude from './saude.json';
import crime from './crime.json';
import casais from './casais.json';
import social from './social.json';
import vida from './vida.json';
import mundo from './mundo.json';
import iniciais from './iniciais.json';
import { ESQUEMA, type AjustesRegras, type No, type Regras } from './esquema';

export type { AjustesRegras, ParametrosRitmo, Regras } from './esquema';
export { ESQUEMA } from './esquema';

/** Regras padrão, como estão nos arquivos. Não mexa neste objeto: use ativarRegras. */
export const REGRAS_PADRAO: Regras = Object.freeze({
  economia,
  familias,
  autonomos,
  atacado,
  varejo,
  empresas,
  saude,
  crime,
  casais,
  social,
  vida,
  mundo,
  iniciais,
  setores,
  capital,
  investimento,
  moradia,
  lazer,
  banco,
  governo,
  populacao,
  comercioExterior,
  transporte,
  energia,
}) as unknown as Regras;

const clonar = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/** Regras em uso agora (as do mundo aberto). */
export const R: Regras = clonar(REGRAS_PADRAO);

let ajustesAtivos: AjustesRegras | undefined;

/**
 * Passa a usar as regras de um mundo: o padrão mais os ajustes dele. Ajustes inválidos (fora da
 * faixa ou com nome que não existe) são ignorados, com aviso no console.
 */
export function ativarRegras(ajustes?: AjustesRegras): void {
  if (ajustes === ajustesAtivos) return;
  ajustesAtivos = ajustes;
  const novas = clonar(REGRAS_PADRAO) as unknown as Record<string, unknown>;
  if (ajustes) {
    const erros: string[] = [];
    aplicarAjustes(novas, ajustes as Record<string, unknown>, ESQUEMA, '', erros);
    if (erros.length) console.warn('Ajustes de regras ignorados:\n' + erros.join('\n'));
  }
  Object.assign(R, novas);
}

function aplicarAjustes(destino: Record<string, unknown>, ajustes: Record<string, unknown>, esquema: No, caminho: string, erros: string[]): void {
  for (const [k, v] of Object.entries(ajustes)) {
    const sub = filho(esquema, k);
    const aqui = caminho ? `${caminho}.${k}` : k;
    if (!sub || !(k in destino)) {
      erros.push(`${aqui}: não existe`);
      continue;
    }
    if (sub.tipo === 'grupo' || sub.tipo === 'mapa') {
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        aplicarAjustes(destino[k] as Record<string, unknown>, v as Record<string, unknown>, sub, aqui, erros);
      } else erros.push(`${aqui}: esperava um grupo de valores`);
      continue;
    }
    const erro = conferirValor(sub, v, aqui);
    if (erro) erros.push(erro);
    else destino[k] = clonar(v);
  }
}

function filho(esquema: No, chave: string): No | undefined {
  if (esquema.tipo === 'grupo') return esquema.campos[chave];
  if (esquema.tipo === 'mapa') return esquema.item;
  return undefined;
}

function conferirValor(campo: No, v: unknown, caminho: string): string | null {
  switch (campo.tipo) {
    case 'numero':
      if (typeof v !== 'number' || !Number.isFinite(v)) return `${caminho}: esperava um número, veio ${JSON.stringify(v)}`;
      if (v < campo.min || v > campo.max) return `${caminho}: ${v} fora da faixa ${campo.min} a ${campo.max}`;
      if (campo.inteiro && !Number.isInteger(v)) return `${caminho}: esperava um número inteiro, veio ${v}`;
      return null;
    case 'booleano':
      return typeof v === 'boolean' ? null : `${caminho}: esperava sim ou não`;
    case 'texto':
      return typeof v === 'string' ? null : `${caminho}: esperava um texto`;
    case 'faixa':
      if (!Array.isArray(v) || v.length !== 2 || !v.every((x) => typeof x === 'number' && Number.isFinite(x)))
        return `${caminho}: esperava [mínimo, máximo]`;
      if (v[0] > v[1]) return `${caminho}: mínimo ${v[0]} maior que o máximo ${v[1]}`;
      if (v[0] < campo.min || v[1] > campo.max) return `${caminho}: [${v[0]}, ${v[1]}] fora da faixa ${campo.min} a ${campo.max}`;
      return null;
    default:
      return `${caminho}: esperava um valor, veio um grupo`;
  }
}

/**
 * Confere um conjunto completo de regras contra o esquema: todo número precisa ter descrição e
 * limites, estar na faixa, e nenhum campo pode sobrar ou faltar. Devolve a lista de erros (vazia = ok).
 */
export function validarRegras(regras: unknown = REGRAS_PADRAO): string[] {
  const erros: string[] = [];
  validarNo(regras, ESQUEMA, '', erros);
  // Regras que juntam mais de um campo
  const r = regras as Regras;
  if (r?.familias && r.familias.tetoMoradiaRenda + r.familias.tetoSecundarioRenda > 1)
    erros.push('familias: tetos de moradia e de bens somam mais de 100% da renda');
  if (r?.banco && !(r.banco.alavancagemMin <= r.banco.alavancagemPadrao && r.banco.alavancagemPadrao <= r.banco.alavancagemMax))
    erros.push('banco: alavancagem padrão precisa ficar entre a mínima e a máxima');
  if (r?.banco && !(r.banco.selicMinPct <= r.banco.selicInicialPct && r.banco.selicInicialPct <= r.banco.selicMaxPct))
    erros.push('banco: Selic inicial precisa ficar entre a mínima e a máxima');
  if (r?.populacao && !(r.populacao.inicialMin <= r.populacao.inicialPadrao && r.populacao.inicialPadrao <= r.populacao.inicialMax))
    erros.push('populacao: população padrão precisa ficar entre a mínima e a máxima');
  return erros;
}

function validarNo(v: unknown, esquema: No, caminho: string, erros: string[]): void {
  if (esquema.tipo === 'grupo' || esquema.tipo === 'mapa') {
    if (!v || typeof v !== 'object' || Array.isArray(v)) {
      erros.push(`${caminho || 'regras'}: esperava um grupo de valores`);
      return;
    }
    const obj = v as Record<string, unknown>;
    if (esquema.tipo === 'grupo') {
      for (const k of Object.keys(esquema.campos)) if (!(k in obj)) erros.push(`${caminho ? caminho + '.' : ''}${k}: faltando no arquivo`);
      for (const k of Object.keys(obj)) if (!(k in esquema.campos)) erros.push(`${caminho ? caminho + '.' : ''}${k}: não tem descrição no esquema (src/regras/esquema.ts)`);
    }
    for (const [k, filhoV] of Object.entries(obj)) {
      const sub = filho(esquema, k);
      if (sub) validarNo(filhoV, sub, caminho ? `${caminho}.${k}` : k, erros);
    }
    return;
  }
  const erro = conferirValor(esquema, v, caminho);
  if (erro) erros.push(erro);
}
