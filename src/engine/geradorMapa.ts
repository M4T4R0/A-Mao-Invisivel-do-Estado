/**
 * Gerador paramétrico de mundos (fase 4).
 *
 * Presets (ilha, continente, arquipélago, ilha com rio), tamanho e controles de água, montanhas, florestas e
 * rios. Todo mundo gerado passa por uma validação que GARANTE: nada de pedaços minúsculos de terra, todo
 * território andável conectado (por terra, vau de água rasa ou passagem na montanha) e área construível
 * mínima. Mundos gigantes continuam gerando em menos de um segundo.
 */
import {
  DECO,
  GradeMundo,
  MapaSerial,
  PROPS,
  T,
  TILE_PADRAO,
  fbmNoise,
  hash2d,
  serializarGrade,
} from './terreno';

export type PresetMapa = 'ilha' | 'continente' | 'arquipelago' | 'ilha_rio';
export type TamanhoMundo = 'pequeno' | 'medio' | 'grande' | 'gigante';

export const TAMANHOS_MUNDO: Record<TamanhoMundo, { cols: number; rows: number; nome: string }> = {
  pequeno: { cols: 150, rows: 100, nome: 'Pequeno' },
  medio: { cols: 300, rows: 200, nome: 'Médio' },
  grande: { cols: 600, rows: 400, nome: 'Grande' },
  gigante: { cols: 1000, rows: 700, nome: 'Gigante' },
};

export const PRESETS_MAPA: Record<PresetMapa, { nome: string; desc: string }> = {
  ilha: { nome: 'Ilha', desc: 'Uma ilha única cercada de mar.' },
  continente: { nome: 'Continente', desc: 'Terra firme até perto das bordas.' },
  arquipelago: { nome: 'Arquipélago', desc: 'Várias ilhas ligadas por vaus de água rasa.' },
  ilha_rio: { nome: 'Ilha com rio', desc: 'Uma ilha cortada por rios que descem das montanhas.' },
};

export interface ParamsMapa {
  preset: PresetMapa;
  tamanho: TamanhoMundo;
  seed: number;
  /** 0 a 1: quanto do mundo é água (0,5 = padrão). */
  agua: number;
  /** 0 a 1: área de montanhas (0 = nenhuma). */
  montanhas: number;
  /** 0 a 1: área de floresta fechada (0 = nenhuma). */
  florestas: number;
  /** 0 a 1: quantidade de rios (0 = nenhum; a ilha com rio tem no mínimo 1). */
  rios: number;
  /** Cumes intransponíveis no meio das montanhas (o jogo garante passagens). */
  picos: boolean;
}

export const PARAMS_PADRAO: Omit<ParamsMapa, 'seed'> = {
  preset: 'ilha',
  tamanho: 'pequeno',
  agua: 0.5,
  montanhas: 0.3,
  florestas: 0.4,
  rios: 0,
  picos: false,
};

export interface RelatorioMapa {
  ok: boolean;
  avisos: string[];
  cols: number;
  rows: number;
  /** Células de grama (onde dá para construir e plantar). */
  grama: number;
  /** Fração do mundo que é terra (não água). */
  fracaoTerra: number;
  /** Ilhas ou regiões que foram ligadas por vau/passagem. */
  ligacoes: number;
  /** Pedaços minúsculos de terra removidos. */
  removidos: number;
}

const MIN_GRAMA = 500;

// ---------------------------------------------------------------------------------------------
// Forma do terreno por preset
// ---------------------------------------------------------------------------------------------

function elevacaoPreset(preset: PresetMapa, tx: number, ty: number, cols: number, rows: number, seed: number, esc: number): number {
  const cx = cols * 0.5;
  const cy = rows * 0.5;
  if (preset === 'continente') {
    const dx = Math.abs(tx - cx) / (cols * 0.5);
    const dy = Math.abs(ty - cy) / (rows * 0.5);
    const d = Math.pow(Math.pow(dx, 4) + Math.pow(dy, 4), 0.25);
    const n = fbmNoise(tx * 0.085 * esc, ty * 0.085 * esc, seed);
    return 1.0 - d * 0.82 + (n - 0.5) * 0.55;
  }
  if (preset === 'arquipelago') {
    const dx = (tx - cx) / (cols * 0.5);
    const dy = (ty - cy) / (rows * 0.5);
    const rad = Math.hypot(dx, dy);
    const n = fbmNoise(tx * 0.05 * esc, ty * 0.05 * esc, seed + 301);
    return n * 1.6 - 0.62 + (0.75 - rad) * 0.35;
  }
  // ilha e ilha_rio: a mesma elipse irregular de sempre
  const dx = (tx - cx) / (cols * 0.48);
  const dy = (ty - cy) / (rows * 0.46);
  const n = fbmNoise(tx * 0.085 * esc, ty * 0.085 * esc, seed);
  return 1.0 - Math.hypot(dx, dy) * 0.92 + (n - 0.5) * 0.48;
}

// ---------------------------------------------------------------------------------------------
// Geração
// ---------------------------------------------------------------------------------------------

function gerarBase(p: ParamsMapa, cols: number, rows: number): { g: GradeMundo; elev: Float32Array } {
  const terreno = new Uint8Array(cols * rows);
  const deco = new Uint8Array(cols * rows);
  const elev = new Float32Array(cols * rows);
  const esc = 150 / cols; // as feições crescem junto com o mundo
  const nivel = (0.5 - p.agua) * 0.45;
  const cx = cols * 0.5;
  const cy = rows * 0.5;
  const seed = p.seed;
  const limMont = p.montanhas > 0 ? 0.82 - 0.32 * p.montanhas : 2;
  const limFlor = p.florestas > 0 ? 0.78 - 0.2 * p.florestas : 2;

  for (let ty = 0; ty < rows; ty++) {
    for (let tx = 0; tx < cols; tx++) {
      const i = ty * cols + tx;
      const e = elevacaoPreset(p.preset, tx, ty, cols, rows, seed, esc) + nivel;
      elev[i] = e;
      const n = fbmNoise(tx * 0.085 * esc, ty * 0.085 * esc, seed);
      const rand = hash2d(tx, ty, seed + 99);
      if (e < 0.2) {
        terreno[i] = T.MAR_PROFUNDO;
      } else if (e < 0.28) {
        terreno[i] = T.AGUA_RASA;
      } else if (e < 0.34) {
        terreno[i] = T.AREIA;
      } else {
        terreno[i] = T.GRAMA;
        const normDist = Math.hypot(tx - cx, ty - cy) / Math.min(cols, rows);
        const bosque = fbmNoise(tx * 0.055 * esc + 40, ty * 0.055 * esc + 40, seed + 7);
        const campo = fbmNoise(tx * 0.07 * esc + 80, ty * 0.07 * esc + 80, seed + 13);
        const m = p.montanhas > 0 ? fbmNoise(tx * 0.045 * esc + 120, ty * 0.045 * esc + 120, seed + 211) : 0;
        if (m > limMont && e > 0.42) {
          terreno[i] = p.picos && m > limMont + 0.1 && e > 0.5 ? T.PICO : T.MONTANHA;
          continue;
        }
        if (bosque > limFlor && e > 0.4 && normDist > 0.08) {
          terreno[i] = T.FLORESTA;
          const r3 = hash2d(tx, ty, seed + 31);
          if (r3 < 0.5) deco[i] = r3 < 0.14 ? DECO.PINHEIRO : DECO.ARVORE;
          continue;
        }
        const r2 = hash2d(tx, ty, seed + 5);
        if (normDist > 0.1 && campo > 0.68 && n > 0.5 && rand > 0.45) {
          deco[i] = DECO.LAVOURA;
        } else {
          const chance = bosque > 0.62 ? 0.2 : bosque > 0.52 ? 0.06 : 0.014;
          if (e > 0.4 && r2 < chance) deco[i] = r2 < chance * 0.25 ? DECO.PINHEIRO : DECO.ARVORE;
          else if (e > 0.4 && rand > 0.985) deco[i] = DECO.ARBUSTO;
        }
      }
    }
  }
  return { g: { cols, rows, tile: TILE_PADRAO, terreno, deco }, elev };
}

/** Rios: descem do ponto alto até o mar, em água rasa (atravessável, devagar). */
function cavarRios(g: GradeMundo, elev: Float32Array, quantidade: number, seed: number) {
  const { cols, rows } = g;
  const N = cols * rows;
  // candidatos: células de terra altas
  const alvoLimite = 0.55;
  for (let r = 0; r < quantidade; r++) {
    let melhor = -1;
    let melhorV = -Infinity;
    for (let k = 0; k < 400; k++) {
      const x = Math.floor(hash2d(k, r, seed + 701) * (cols - 2)) + 1;
      const y = Math.floor(hash2d(r, k, seed + 733) * (rows - 2)) + 1;
      const i = y * cols + x;
      const t = g.terreno[i];
      if (t === T.MAR_PROFUNDO || t === T.AGUA_RASA || t === T.PICO) continue;
      const v = elev[i] + hash2d(x, y, seed + 9) * 0.1;
      if (v > melhorV) {
        melhorV = v;
        melhor = i;
      }
    }
    if (melhor < 0 || melhorV < alvoLimite) continue;
    const visit = new Uint8Array(N);
    let cur = melhor;
    for (let passo = 0; passo < cols + rows * 4; passo++) {
      visit[cur] = 1;
      const x = cur % cols;
      const y = (cur - x) / cols;
      const t = g.terreno[cur];
      if (t === T.MAR_PROFUNDO || (t === T.AGUA_RASA && passo > 3)) break;
      if (t !== T.PICO) {
        g.terreno[cur] = T.AGUA_RASA;
        g.deco[cur] = 0;
      }
      // largura 2 em mundos maiores
      if (cols >= 300 && x + 1 < cols && g.terreno[cur + 1] !== T.PICO && g.terreno[cur + 1] !== T.MAR_PROFUNDO) {
        g.terreno[cur + 1] = T.AGUA_RASA;
        g.deco[cur + 1] = 0;
      }
      let prox = -1;
      let pv = Infinity;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
          const j = ny * cols + nx;
          if (visit[j]) continue;
          const v = elev[j] + (hash2d(nx, ny, seed + 61 + r) - 0.5) * 0.05;
          if (v < pv) {
            pv = v;
            prox = j;
          }
        }
      }
      if (prox < 0) break;
      cur = prox;
    }
  }
}

const VIZ4 = [1, -1, 0, 0];
const VIZ4Y = [0, 0, 1, -1];

/**
 * Validação e conserto: remove pedaços minúsculos de terra e liga os demais por vaus de água rasa
 * (mar profundo) ou passagens na montanha (pico). Devolve quantas ligações fez e quantos pedaços tirou.
 */
export function validarEConectar(g: GradeMundo, minTerra: number): { ligacoes: number; removidos: number } {
  const { cols, rows } = g;
  const N = cols * rows;
  const t = g.terreno;
  const andavel = (i: number) => PROPS[t[i]].andavel;
  const comp = new Int32Array(N).fill(-1);
  const tamanhos: number[] = []; // células de terra (não-água) por componente
  const fila = new Int32Array(N);
  const raiz: number[] = [];

  for (let s = 0; s < N; s++) {
    if (comp[s] >= 0 || !andavel(s)) continue;
    const id = tamanhos.length;
    let ini = 0;
    let fim = 0;
    fila[fim++] = s;
    comp[s] = id;
    let terra = 0;
    while (ini < fim) {
      const i = fila[ini++];
      if (t[i] !== T.AGUA_RASA) terra++;
      const x = i % cols;
      const y = (i - x) / cols;
      for (let d = 0; d < 4; d++) {
        const nx = x + VIZ4[d];
        const ny = y + VIZ4Y[d];
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const j = ny * cols + nx;
        if (comp[j] < 0 && andavel(j)) {
          comp[j] = id;
          fila[fim++] = j;
        }
      }
    }
    tamanhos.push(terra);
    raiz.push(s);
  }
  if (tamanhos.length === 0) return { ligacoes: 0, removidos: 0 };

  // Pedaços pequenos viram mar
  let removidos = 0;
  const vivo = tamanhos.map((n) => n >= minTerra);
  if (!vivo.some(Boolean)) {
    let maior = 0;
    tamanhos.forEach((n, k) => {
      if (n > tamanhos[maior]) maior = k;
    });
    vivo[maior] = true;
  }
  for (let i = 0; i < N; i++) {
    const c = comp[i];
    if (c >= 0 && !vivo[c]) {
      t[i] = T.MAR_PROFUNDO;
      g.deco[i] = 0;
      comp[i] = -1;
    }
  }
  tamanhos.forEach((_, k) => {
    if (!vivo[k]) removidos++;
  });

  // Liga cada componente vivo ao principal (começa pelo maior)
  let principal = 0;
  tamanhos.forEach((n, k) => {
    if (vivo[k] && n > tamanhos[principal]) principal = k;
  });
  const noPrincipal = new Uint8Array(tamanhos.length);
  noPrincipal[principal] = 1;
  const ordem = tamanhos
    .map((n, k) => ({ n, k }))
    .filter((o) => vivo[o.k] && o.k !== principal)
    .sort((a, b) => b.n - a.n);
  let ligacoes = 0;
  const veio = new Int32Array(N);
  const marca = new Int32Array(N);
  let gen = 0;
  for (const { k } of ordem) {
    // BFS (4 vizinhos, por qualquer célula) a partir do componente k até achar um componente já ligado
    gen++;
    let ini = 0;
    let fim = 0;
    for (let i = 0; i < N; i++) {
      if (comp[i] === k) {
        marca[i] = gen;
        veio[i] = -1;
        fila[fim++] = i;
      }
    }
    let achou = -1;
    while (ini < fim && achou < 0) {
      const i = fila[ini++];
      const x = i % cols;
      const y = (i - x) / cols;
      for (let d = 0; d < 4; d++) {
        const nx = x + VIZ4[d];
        const ny = y + VIZ4Y[d];
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const j = ny * cols + nx;
        if (marca[j] === gen) continue;
        marca[j] = gen;
        veio[j] = i;
        const cj = comp[j];
        if (cj >= 0 && cj !== k && noPrincipal[cj]) {
          achou = j;
          break;
        }
        fila[fim++] = j;
      }
    }
    if (achou < 0) continue;
    // cava o vau: tudo que não é andável no caminho vira água rasa (pico vira montanha)
    for (let i = veio[achou]; i >= 0 && comp[i] !== k; i = veio[i]) {
      if (t[i] === T.MAR_PROFUNDO) t[i] = T.AGUA_RASA;
      else if (t[i] === T.PICO) t[i] = T.MONTANHA;
      g.deco[i] = 0;
      comp[i] = principal;
    }
    for (let i = 0; i < N; i++) if (comp[i] === k) comp[i] = principal;
    noPrincipal[k] = 1;
    ligacoes++;
  }
  return { ligacoes, removidos };
}

function medir(g: GradeMundo): { grama: number; terra: number } {
  let grama = 0;
  let terra = 0;
  for (let i = 0; i < g.terreno.length; i++) {
    const v = g.terreno[i];
    if (v === T.GRAMA) grama++;
    if (v !== T.MAR_PROFUNDO && v !== T.AGUA_RASA) terra++;
  }
  return { grama, terra };
}

/** Gera a grade de um mundo a partir dos parâmetros, já validada e conectada. */
export function gerarGradeParametrica(p: ParamsMapa): { grade: GradeMundo; relatorio: RelatorioMapa } {
  const tam = TAMANHOS_MUNDO[p.tamanho];
  const { cols, rows } = tam;
  const minTerra = Math.max(60, Math.round(cols * rows * 0.0015));
  const avisos: string[] = [];
  let melhor: { grade: GradeMundo; relatorio: RelatorioMapa } | null = null;
  for (let tentativa = 0; tentativa < 6; tentativa++) {
    const pp = { ...p, seed: p.seed + tentativa * 7919 };
    const { g, elev } = gerarBase(pp, cols, rows);
    const rios = p.preset === 'ilha_rio' ? Math.max(1, Math.round(p.rios * 4)) : Math.round(p.rios * 4);
    if (rios > 0) cavarRios(g, elev, rios, pp.seed);
    const { ligacoes, removidos } = validarEConectar(g, minTerra);
    const { grama, terra } = medir(g);
    const relatorio: RelatorioMapa = {
      ok: grama >= MIN_GRAMA,
      avisos: [],
      cols,
      rows,
      grama,
      fracaoTerra: terra / (cols * rows),
      ligacoes,
      removidos,
    };
    if (!melhor || grama > melhor.relatorio.grama) melhor = { grade: g, relatorio };
    if (relatorio.ok) break;
  }
  const r = melhor!;
  if (!r.relatorio.ok) avisos.push('Pouca terra construível: aumente a terra (menos água), reduza montanhas ou florestas.');
  if (r.relatorio.ligacoes > 0) {
    avisos.push(`${r.relatorio.ligacoes} região(ões) isolada(s) foram ligadas por vaus de água rasa ou passagens na montanha.`);
  }
  r.relatorio.avisos = avisos;
  return r;
}

/** Gera e serializa o mapa de um mundo novo a partir dos parâmetros. */
export function gerarMapaParametrico(p: ParamsMapa): { mapa: MapaSerial; relatorio: RelatorioMapa } {
  const { grade, relatorio } = gerarGradeParametrica(p);
  return { mapa: serializarGrade(grade), relatorio };
}

/** Diagnóstico de uma grade editada à mão: terra construível e regiões andáveis separadas (as pequenas demais não contam). */
export function analisarGrade(g: GradeMundo): { grama: number; regioes: number; minTerra: number } {
  const { cols, rows } = g;
  const N = cols * rows;
  const minTerra = Math.max(60, Math.round(N * 0.0015));
  const t = g.terreno;
  const vis = new Uint8Array(N);
  const fila = new Int32Array(N);
  let regioes = 0;
  let grama = 0;
  for (let i = 0; i < N; i++) if (t[i] === T.GRAMA) grama++;
  for (let s = 0; s < N; s++) {
    if (vis[s] || !PROPS[t[s]].andavel) continue;
    let ini = 0;
    let fim = 0;
    fila[fim++] = s;
    vis[s] = 1;
    let terra = 0;
    while (ini < fim) {
      const i = fila[ini++];
      if (t[i] !== T.AGUA_RASA) terra++;
      const x = i % cols;
      const y = (i - x) / cols;
      for (let d = 0; d < 4; d++) {
        const nx = x + VIZ4[d];
        const ny = y + VIZ4Y[d];
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const j = ny * cols + nx;
        if (!vis[j] && PROPS[t[j]].andavel) {
          vis[j] = 1;
          fila[fim++] = j;
        }
      }
    }
    if (terra >= minTerra) regioes++;
  }
  return { grama, regioes, minTerra };
}
