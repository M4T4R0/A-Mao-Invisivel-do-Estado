/**
 * Terreno do mundo como DADO (grade de células), independente de tela e de canvas.
 * O gerador é puro (semente + tamanho → grade) e o desenho, o motor e os saves leem a mesma grade.
 */

/** Tipos de terreno (código guardado em cada célula da grade). */
export const T = {
  MAR_PROFUNDO: 0,
  AGUA_RASA: 1,
  AREIA: 2,
  GRAMA: 3,
  FLORESTA: 4,
  MONTANHA: 5,
  PICO: 6,
} as const;
export type CodigoTerreno = (typeof T)[keyof typeof T];

/** Decoração por célula (camada separada do terreno). */
export const DECO = {
  NENHUMA: 0,
  LAVOURA: 1,
  ARVORE: 2,
  PINHEIRO: 3,
  ARBUSTO: 4,
} as const;

export const NOMES_TERRENO: Record<number, string> = {
  [T.MAR_PROFUNDO]: 'Mar profundo',
  [T.AGUA_RASA]: 'Água rasa',
  [T.AREIA]: 'Areia',
  [T.GRAMA]: 'Grama',
  [T.FLORESTA]: 'Floresta',
  [T.MONTANHA]: 'Montanha',
  [T.PICO]: 'Pico intransponível',
};

/** Tamanho padrão (150 x 100 células de 8 px = o mundo de 1200 x 800 que o jogo já usava). */
export const TILE_PADRAO = 8;
export const COLS_PADRAO = 150;
export const ROWS_PADRAO = 100;
/** Limites de segurança do tamanho do mundo (em células). */
export const COLS_MIN = 40;
export const ROWS_MIN = 30;
export const COLS_MAX = 1200;
export const ROWS_MAX = 900;

export interface GradeMundo {
  cols: number;
  rows: number;
  tile: number;
  /** Um código `T.*` por célula, em ordem de linha (índice = y * cols + x). */
  terreno: Uint8Array;
  /** Um código `DECO.*` por célula. */
  deco: Uint8Array;
}

/** Forma que vai para o estado do jogo e para os saves (JSON puro). */
export interface MapaSerial {
  versao: 1;
  cols: number;
  rows: number;
  tile: number;
  /** Terreno comprimido (RLE) em base64. */
  terreno: string;
  /** Decoração comprimida (RLE) em base64. */
  deco: string;
}

/** Terra firme: onde dá para andar e construir sem ser água, areia da praia ou pico. */
export function ehTerraFirme(t: number): boolean {
  return t === T.GRAMA || t === T.FLORESTA || t === T.MONTANHA;
}

export function ehAguaTerreno(t: number): boolean {
  return t === T.MAR_PROFUNDO || t === T.AGUA_RASA;
}

// ---------------------------------------------------------------------------------------------
// Ruído determinístico (usado pelo gerador e pelo desenho)
// ---------------------------------------------------------------------------------------------

export function hash2d(ix: number, iy: number, seed: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function smoothNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2d(ix, iy, seed);
  const b = hash2d(ix + 1, iy, seed);
  const c = hash2d(ix, iy + 1, seed);
  const d = hash2d(ix + 1, iy + 1, seed);

  return a * (1 - ux) * (1 - uy) + b * ux * (1 - uy) + c * (1 - ux) * uy + d * ux * uy;
}

export function fbmNoise(x: number, y: number, seed: number): number {
  return (
    smoothNoise(x, y, seed) * 0.65 +
    smoothNoise(x * 2.1, y * 2.1, seed + 17) * 0.25 +
    smoothNoise(x * 4.3, y * 4.3, seed + 53) * 0.1
  );
}

// ---------------------------------------------------------------------------------------------
// Gerador
// ---------------------------------------------------------------------------------------------

/** Cobertura de nuvem: a ilha é uma elipse com bordas irregulares (a mesma fórmula que o jogo já usava). */
export function elevacao(tx: number, ty: number, cols: number, rows: number, seed: number): number {
  const cx = cols * 0.5;
  const cy = rows * 0.5;
  const dx = (tx - cx) / (cols * 0.48);
  const dy = (ty - cy) / (rows * 0.46);
  const radialDist = Math.hypot(dx, dy);
  const n = fbmNoise(tx * 0.085, ty * 0.085, seed);
  return 1.0 - radialDist * 0.92 + (n - 0.5) * 0.48;
}

/** Gera a grade de um mundo: uma ilha com praia, mata, lavouras e clareiras. */
export function gerarGrade(
  seed: number,
  cols: number = COLS_PADRAO,
  rows: number = ROWS_PADRAO,
  tile: number = TILE_PADRAO
): GradeMundo {
  const terreno = new Uint8Array(cols * rows);
  const deco = new Uint8Array(cols * rows);
  const cx = cols * 0.5;
  const cy = rows * 0.5;

  for (let ty = 0; ty < rows; ty++) {
    for (let tx = 0; tx < cols; tx++) {
      const i = ty * cols + tx;
      const dx = (tx - cx) / (cols * 0.48);
      const dy = (ty - cy) / (rows * 0.46);
      const radialDist = Math.hypot(dx, dy);
      const n = fbmNoise(tx * 0.085, ty * 0.085, seed);
      const elev = 1.0 - radialDist * 0.92 + (n - 0.5) * 0.48;
      const rand = hash2d(tx, ty, seed + 99);

      if (elev < 0.2) {
        terreno[i] = T.MAR_PROFUNDO;
      } else if (elev < 0.28) {
        terreno[i] = T.AGUA_RASA;
      } else if (elev < 0.34) {
        terreno[i] = T.AREIA;
      } else {
        terreno[i] = T.GRAMA;
        const normDist = Math.hypot(tx - cx, ty - cy) / Math.min(cols, rows);
        // Manchas de vegetação: bosques densos, campos de lavoura e clareiras, em qualquer parte da ilha
        const bosque = fbmNoise(tx * 0.055 + 40, ty * 0.055 + 40, seed + 7);
        const campo = fbmNoise(tx * 0.07 + 80, ty * 0.07 + 80, seed + 13);
        const r2 = hash2d(tx, ty, seed + 5);
        if (normDist > 0.1 && campo > 0.68 && n > 0.5 && rand > 0.45) {
          deco[i] = DECO.LAVOURA;
        } else {
          const chance = bosque > 0.62 ? 0.2 : bosque > 0.52 ? 0.06 : 0.014;
          if (elev > 0.4 && r2 < chance) {
            deco[i] = r2 < chance * 0.25 ? DECO.PINHEIRO : DECO.ARVORE;
          } else if (elev > 0.4 && rand > 0.985) {
            deco[i] = DECO.ARBUSTO;
          }
        }
      }
    }
  }
  return { cols, rows, tile, terreno, deco };
}

// ---------------------------------------------------------------------------------------------
// Compressão para o estado e os saves
// ---------------------------------------------------------------------------------------------

/** RLE: grupos de 3 bytes (valor, repetições baixo, repetições alto), até 65535 por grupo. */
function comprimirRle(dados: Uint8Array): string {
  const saida: number[] = [];
  let i = 0;
  while (i < dados.length) {
    const v = dados[i];
    let n = 1;
    while (i + n < dados.length && dados[i + n] === v && n < 65535) n++;
    saida.push(v, n & 255, n >> 8);
    i += n;
  }
  let bin = '';
  for (let k = 0; k < saida.length; k += 8192) {
    bin += String.fromCharCode(...saida.slice(k, k + 8192));
  }
  return btoa(bin);
}

function descomprimirRle(texto: string, tamanho: number): Uint8Array {
  const bin = atob(texto);
  const saida = new Uint8Array(tamanho);
  let pos = 0;
  for (let k = 0; k + 2 < bin.length; k += 3) {
    const v = bin.charCodeAt(k);
    const n = bin.charCodeAt(k + 1) | (bin.charCodeAt(k + 2) << 8);
    const fim = Math.min(tamanho, pos + n);
    if (v !== 0) saida.fill(v, pos, fim);
    pos = fim;
    if (pos >= tamanho) break;
  }
  return saida;
}

export function serializarGrade(g: GradeMundo): MapaSerial {
  return {
    versao: 1,
    cols: g.cols,
    rows: g.rows,
    tile: g.tile,
    terreno: comprimirRle(g.terreno),
    deco: comprimirRle(g.deco),
  };
}

// Cache: a mesma grade decodificada serve ao desenho e ao motor sem refazer a descompressão
const cacheGrades = new WeakMap<MapaSerial, GradeMundo>();

/** Devolve a grade de um mapa serializado (decodifica uma vez e guarda). */
export function lerGrade(m: MapaSerial): GradeMundo {
  const guardada = cacheGrades.get(m);
  if (guardada) return guardada;
  const n = m.cols * m.rows;
  const g: GradeMundo = {
    cols: m.cols,
    rows: m.rows,
    tile: m.tile,
    terreno: descomprimirRle(m.terreno, n),
    deco: descomprimirRle(m.deco, n),
  };
  cacheGrades.set(m, g);
  return g;
}

/** Gera e serializa o mapa de um mundo novo (ou de um save antigo que só tinha a semente). */
export function gerarMapa(seed: number, cols: number = COLS_PADRAO, rows: number = ROWS_PADRAO): MapaSerial {
  const c = Math.min(COLS_MAX, Math.max(COLS_MIN, Math.round(cols)));
  const r = Math.min(ROWS_MAX, Math.max(ROWS_MIN, Math.round(rows)));
  const g = gerarGrade(seed, c, r, TILE_PADRAO);
  const m = serializarGrade(g);
  cacheGrades.set(m, g);
  return m;
}

/** Confere se um objeto carregado de um save tem a forma de um mapa válido. */
export function mapaValido(m: unknown): m is MapaSerial {
  const x = m as Partial<MapaSerial> | null;
  return Boolean(
    x &&
      typeof x === 'object' &&
      x.versao === 1 &&
      typeof x.cols === 'number' &&
      typeof x.rows === 'number' &&
      typeof x.tile === 'number' &&
      typeof x.terreno === 'string' &&
      typeof x.deco === 'string' &&
      x.cols >= COLS_MIN &&
      x.rows >= ROWS_MIN &&
      x.cols <= COLS_MAX &&
      x.rows <= ROWS_MAX
  );
}

/** Dimensões do mundo em pixels (o mundo não depende da tela). */
export function larguraMundoPx(m: { cols: number; tile: number }): number {
  return m.cols * m.tile;
}
export function alturaMundoPx(m: { rows: number; tile: number }): number {
  return m.rows * m.tile;
}

/** Terreno da célula que contém o ponto (x, y) em coordenadas de 0 a 1. */
export function terrenoEm(g: GradeMundo, x: number, y: number): number {
  const tx = Math.min(g.cols - 1, Math.max(0, Math.floor(x * g.cols)));
  const ty = Math.min(g.rows - 1, Math.max(0, Math.floor(y * g.rows)));
  return g.terreno[ty * g.cols + tx];
}
