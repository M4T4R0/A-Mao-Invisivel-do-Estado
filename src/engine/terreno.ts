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

// ---------------------------------------------------------------------------------------------
// Propriedades de cada terreno (usadas pelo motor; o movimento usa o fator de velocidade na fase 3)
// ---------------------------------------------------------------------------------------------

export interface PropsTerreno {
  /** Dá para construir casa ou empresa (areia só como último recurso, quando não há grama). */
  construivel: boolean;
  /** Dá para plantar. */
  plantavel: boolean;
  /** Um mob a pé consegue estar aí (pico e mar profundo não). */
  andavel: boolean;
  /** Barcos navegam. */
  navegavel: boolean;
  /** Velocidade a pé em relação à grama (0 = intransponível). */
  velocidade: number;
}

export const PROPS: Record<number, PropsTerreno> = {
  [T.MAR_PROFUNDO]: { construivel: false, plantavel: false, andavel: false, navegavel: true, velocidade: 0 },
  [T.AGUA_RASA]: { construivel: false, plantavel: false, andavel: true, navegavel: true, velocidade: 0.35 },
  [T.AREIA]: { construivel: true, plantavel: false, andavel: true, navegavel: false, velocidade: 0.85 },
  [T.GRAMA]: { construivel: true, plantavel: true, andavel: true, navegavel: false, velocidade: 1 },
  [T.FLORESTA]: { construivel: false, plantavel: false, andavel: true, navegavel: false, velocidade: 0.7 },
  [T.MONTANHA]: { construivel: false, plantavel: false, andavel: true, navegavel: false, velocidade: 0.3 },
  [T.PICO]: { construivel: false, plantavel: false, andavel: false, navegavel: false, velocidade: 0 },
};

// ---------------------------------------------------------------------------------------------
// Terra firme mais próxima (o mapa guarda, para cada célula, a célula válida mais perto)
// ---------------------------------------------------------------------------------------------

/**
 * Para cada ladrilho, qual é o ladrilho "válido" mais próximo. Num ladrilho válido ele aponta para si mesmo.
 */
export interface MapaTerra {
  cols: number;
  rows: number;
  tile: number;
  width: number;
  height: number;
  alvo: Int32Array;
}

/** Busca em largura a partir de todas as células válidas: dá a célula válida mais perto de cada ponto do mapa. */
export function calcularMapaTerra(
  firme: Uint8Array,
  cols: number,
  rows: number,
  tile: number,
  width: number,
  height: number
): MapaTerra {
  const alvo = new Int32Array(cols * rows).fill(-1);
  const fila = new Int32Array(cols * rows);
  let ini = 0;
  let fim = 0;
  for (let i = 0; i < firme.length; i++) {
    if (firme[i]) {
      alvo[i] = i;
      fila[fim++] = i;
    }
  }
  while (ini < fim) {
    const i = fila[ini++];
    const tx = i % cols;
    const ty = (i - tx) / cols;
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        if (ox === 0 && oy === 0) continue;
        const nx = tx + ox;
        const ny = ty + oy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const j = ny * cols + nx;
        if (alvo[j] !== -1) continue;
        alvo[j] = alvo[i];
        fila[fim++] = j;
      }
    }
  }
  return { cols, rows, tile, width, height, alvo };
}

/**
 * Leva um ponto (0..1) para a célula válida mais próxima. Quem já está numa célula válida não se mexe.
 * Mantém a posição dentro do ladrilho para que vários empurrados da água não fiquem empilhados.
 */
export function paraTerra(mapa: MapaTerra | null | undefined, x: number, y: number): { x: number; y: number } {
  if (!mapa) return { x, y };
  const fx = Math.max(0, Math.min(mapa.width - 1, x * mapa.width)) / mapa.tile;
  const fy = Math.max(0, Math.min(mapa.height - 1, y * mapa.height)) / mapa.tile;
  const tx = Math.min(mapa.cols - 1, Math.floor(fx));
  const ty = Math.min(mapa.rows - 1, Math.floor(fy));
  const i = ty * mapa.cols + tx;
  const destino = mapa.alvo[i];
  if (destino === i || destino < 0) return { x, y };
  const dtx = destino % mapa.cols;
  const dty = (destino - dtx) / mapa.cols;
  // Centro do ladrilho de destino, com um leve desvio conforme a posição original
  const nx = (dtx + 0.25 + (fx - tx) * 0.5) * mapa.tile;
  const ny = (dty + 0.25 + (fy - ty) * 0.5) * mapa.tile;
  return { x: nx / mapa.width, y: ny / mapa.height };
}

/** Mapa de terra firme (grama, floresta e montanha): onde um mob a pé pode ficar parado. */
export function criarMapaTerraFirme(g: GradeMundo): MapaTerra {
  const firme = new Uint8Array(g.cols * g.rows);
  for (let i = 0; i < firme.length; i++) if (ehTerraFirme(g.terreno[i])) firme[i] = 1;
  return calcularMapaTerra(firme, g.cols, g.rows, g.tile, g.cols * g.tile, g.rows * g.tile);
}

/** Tipos de lugar onde o motor coloca coisas. */
export type TipoLugar = 'casa' | 'costa' | 'montanha' | 'floresta';

const cacheMapasLugar = new WeakMap<GradeMundo, Partial<Record<TipoLugar, MapaTerra>>>();

/** Há água (mar ou rio) a até `raio` células de (tx, ty)? */
function aguaPerto(g: GradeMundo, tx: number, ty: number, raio: number): boolean {
  for (let oy = -raio; oy <= raio; oy++) {
    for (let ox = -raio; ox <= raio; ox++) {
      const x = tx + ox;
      const y = ty + oy;
      if (x < 0 || y < 0 || x >= g.cols || y >= g.rows) continue;
      if (ehAguaTerreno(g.terreno[y * g.cols + x])) return true;
    }
  }
  return false;
}

/** Há alguma célula num raio que atenda ao predicado (terreno + decoração)? */
function pertoDe(
  g: GradeMundo,
  tx: number,
  ty: number,
  raio: number,
  pred: (t: number, d: number) => boolean
): boolean {
  for (let oy = -raio; oy <= raio; oy++) {
    for (let ox = -raio; ox <= raio; ox++) {
      const x = tx + ox;
      const y = ty + oy;
      if (x < 0 || y < 0 || x >= g.cols || y >= g.rows) continue;
      const idx = y * g.cols + x;
      if (pred(g.terreno[idx], g.deco[idx])) return true;
    }
  }
  return false;
}

/**
 * Células onde dá para pôr uma casa, fazenda ou loja: grama. Se o mapa não tem grama, areia; se nem areia,
 * qualquer terra a pé. Para a costa (portos): essas mesmas células com água a até 4 células.
 * Para montanha/floresta (minas/madeireiras): células construíveis perto de serra ou mata.
 */
function celulasValidas(g: GradeMundo, tipo: TipoLugar): Uint8Array {
  const n = g.cols * g.rows;
  const nivel = (pred: (t: number) => boolean): Uint8Array => {
    const v = new Uint8Array(n);
    for (let i = 0; i < n; i++) if (pred(g.terreno[i])) v[i] = 1;
    return v;
  };
  const algum = (v: Uint8Array) => v.some((x) => x === 1);
  let base = nivel((t) => t === T.GRAMA);
  if (!algum(base)) base = nivel((t) => PROPS[t].construivel);
  if (!algum(base)) base = nivel((t) => PROPS[t].andavel && !ehAguaTerreno(t));
  if (tipo === 'costa') {
    const costa = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      if (!base[i]) continue;
      if (aguaPerto(g, i % g.cols, Math.floor(i / g.cols), 4)) costa[i] = 1;
    }
    if (algum(costa)) return costa;
  } else if (tipo === 'montanha') {
    const mont = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      if (!base[i]) continue;
      if (pertoDe(g, i % g.cols, Math.floor(i / g.cols), 4, (t) => t === T.MONTANHA || t === T.PICO)) mont[i] = 1;
    }
    if (algum(mont)) return mont;
  } else if (tipo === 'floresta') {
    const flor = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      if (!base[i]) continue;
      if (
        pertoDe(
          g,
          i % g.cols,
          Math.floor(i / g.cols),
          3,
          (t, d) => t === T.FLORESTA || d === DECO.ARVORE || d === DECO.PINHEIRO
        )
      ) {
        flor[i] = 1;
      }
    }
    if (algum(flor)) return flor;
  }
  return base;
}

/** Mapa da célula válida mais próxima para cada tipo de lugar (calculado uma vez por grade). */
export function mapaDeLugar(g: GradeMundo, tipo: TipoLugar): MapaTerra {
  let porTipo = cacheMapasLugar.get(g);
  if (!porTipo) {
    porTipo = {};
    cacheMapasLugar.set(g, porTipo);
  }
  let m = porTipo[tipo];
  if (!m) {
    m = calcularMapaTerra(celulasValidas(g, tipo), g.cols, g.rows, g.tile, g.cols * g.tile, g.rows * g.tile);
    porTipo[tipo] = m;
  }
  return m;
}

/** Leva um ponto (0..1) para a célula válida mais próxima do tipo pedido. Quem já está numa célula válida fica onde está. */
export function ajustarAoTerreno(
  g: GradeMundo,
  x: number,
  y: number,
  tipo: TipoLugar = 'casa'
): { x: number; y: number } {
  return paraTerra(mapaDeLugar(g, tipo), x, y);
}

/** O ponto (0..1) está numa célula válida para o tipo de lugar? */
export function lugarValido(g: GradeMundo, x: number, y: number, tipo: TipoLugar = 'casa'): boolean {
  const m = mapaDeLugar(g, tipo);
  const tx = Math.min(g.cols - 1, Math.max(0, Math.floor(x * g.cols)));
  const ty = Math.min(g.rows - 1, Math.max(0, Math.floor(y * g.rows)));
  const i = ty * g.cols + tx;
  return m.alvo[i] === i;
}

// ---------------------------------------------------------------------------------------------
// Água, costa e mar (para portos, barcos e pesca)
// ---------------------------------------------------------------------------------------------

export function ehAguaEm(g: GradeMundo, x: number, y: number): boolean {
  return ehAguaTerreno(terrenoEm(g, x, y));
}

/** Ponto da costa mais perto de (x, y) e o rumo (vetor unitário) para a água. */
export interface Margem {
  cx: number;
  cy: number;
  dx: number;
  dy: number;
}

const cacheMargens = new WeakMap<GradeMundo, Map<string, Margem>>();

/**
 * Costa mais próxima de um ponto: célula de terra (a pé) com água ao lado, e o rumo até a água.
 * Se o ponto já está na água, é a margem mais perto dele.
 */
export function margemMaisProxima(g: GradeMundo, x: number, y: number): Margem {
  let guardadas = cacheMargens.get(g);
  if (!guardadas) {
    guardadas = new Map();
    cacheMargens.set(g, guardadas);
  }
  const chave = `${Math.round(x * g.cols)},${Math.round(y * g.rows)}`;
  const guardada = guardadas.get(chave);
  if (guardada) return guardada;

  const tx0 = Math.min(g.cols - 1, Math.max(0, Math.floor(x * g.cols)));
  const ty0 = Math.min(g.rows - 1, Math.max(0, Math.floor(y * g.rows)));
  const ehCosta = (tx: number, ty: number): boolean => {
    const t = g.terreno[ty * g.cols + tx];
    if (ehAguaTerreno(t) || !PROPS[t].andavel) return false;
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = tx + ox;
      const ny = ty + oy;
      if (nx < 0 || ny < 0 || nx >= g.cols || ny >= g.rows) continue;
      if (ehAguaTerreno(g.terreno[ny * g.cols + nx])) return true;
    }
    return false;
  };
  let achou: { tx: number; ty: number } | null = null;
  const maxR = Math.max(g.cols, g.rows);
  for (let r = 0; r <= maxR && !achou; r++) {
    let melhorD = Infinity;
    for (let oy = -r; oy <= r; oy++) {
      for (let ox = -r; ox <= r; ox++) {
        if (Math.max(Math.abs(ox), Math.abs(oy)) !== r) continue;
        const tx = tx0 + ox;
        const ty = ty0 + oy;
        if (tx < 0 || ty < 0 || tx >= g.cols || ty >= g.rows) continue;
        if (!ehCosta(tx, ty)) continue;
        const d = ox * ox + oy * oy;
        if (d < melhorD) {
          melhorD = d;
          achou = { tx, ty };
        }
      }
    }
  }
  let m: Margem;
  if (!achou) {
    m = { cx: x, cy: y, dx: 0, dy: 1 };
  } else {
    // Rumo: soma dos vetores até as células de água num raio de 3
    let vx = 0;
    let vy = 0;
    for (let oy = -3; oy <= 3; oy++) {
      for (let ox = -3; ox <= 3; ox++) {
        const nx = achou.tx + ox;
        const ny = achou.ty + oy;
        if (nx < 0 || ny < 0 || nx >= g.cols || ny >= g.rows) continue;
        if (ehAguaTerreno(g.terreno[ny * g.cols + nx])) {
          vx += ox;
          vy += oy;
        }
      }
    }
    const len = Math.hypot(vx, vy);
    if (len < 0.001) {
      vx = 0;
      vy = 1;
    } else {
      vx /= len;
      vy /= len;
    }
    m = { cx: (achou.tx + 0.5) / g.cols, cy: (achou.ty + 0.5) / g.rows, dx: vx, dy: vy };
  }
  guardadas.set(chave, m);
  return m;
}

/** Ponto de água aberta, mar adentro a partir da margem, espalhado por identificador para os barcos não se empilharem. */
export function pontoNoMar(g: GradeMundo, m: Margem, id: number): { x: number; y: number } {
  const dist = 0.05 + (id % 5) * 0.013;
  const lado = ((id % 9) - 4) * 0.011;
  const nx = -m.dy;
  const ny = m.dx;
  const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  for (let extra = 0; extra < 0.2; extra += 0.01) {
    const x = lim(m.cx + m.dx * (dist + extra) + nx * lado, 0.02, 0.98);
    const y = lim(m.cy + m.dy * (dist + extra) + ny * lado, 0.03, 0.97);
    if (ehAguaEm(g, x, y)) return { x, y };
  }
  return { x: lim(m.cx + m.dx * 0.1, 0.02, 0.98), y: lim(m.cy + m.dy * 0.1, 0.03, 0.97) };
}

// ---------------------------------------------------------------------------------------------
// Prédios cívicos (palácio, posto de saúde, escola, banco): ficam em terra válida, perto do centro do mundo
// ---------------------------------------------------------------------------------------------

export interface LocaisCivicos {
  palacio: { x: number; y: number };
  saude: { x: number; y: number };
  escola: { x: number; y: number };
  /** Agência do banco: onde fica o cofre com as reservas e os depósitos. */
  banco: { x: number; y: number };
  /** Sede da seguradora privada: ao lado da praça e do banco. */
  seguradora: { x: number; y: number };
  /** Delegacia de polícia do Estado. */
  delegacia: { x: number; y: number };
}

export function locaisCivicos(g: GradeMundo): LocaisCivicos {
  return {
    palacio: ajustarAoTerreno(g, 0.5, 0.36),
    saude: ajustarAoTerreno(g, 0.38, 0.44),
    escola: ajustarAoTerreno(g, 0.62, 0.44),
    banco: ajustarAoTerreno(g, 0.5, 0.53),
    seguradora: ajustarAoTerreno(g, 0.41, 0.54),
    delegacia: ajustarAoTerreno(g, 0.59, 0.54),
  };
}
