/**
 * Caminhos sobre a grade de terreno (fase 3).
 *
 * Todas as posições são normalizadas (0 a 1 do mundo), como no resto do motor. A busca roda na grade:
 * custo de cada passo = distância / velocidade do terreno, então a montanha e a água rasa são evitadas
 * quando há volta razoável e atravessadas quando não há. Pico e mar profundo bloqueiam.
 */
import { GradeMundo, PROPS } from './terreno';

export interface Ponto {
  x: number;
  y: number;
}

/** Abaixo disso o trecho é "lento" demais para valer como linha reta livre (montanha, água rasa). */
const VEL_LIVRE = 0.5;

function velCelula(g: GradeMundo, i: number): number {
  const p = PROPS[g.terreno[i]];
  return p && p.andavel ? p.velocidade : 0;
}

function celulaDe(g: GradeMundo, x: number, y: number): number {
  const cx = Math.min(g.cols - 1, Math.max(0, Math.floor(x * g.cols)));
  const cy = Math.min(g.rows - 1, Math.max(0, Math.floor(y * g.rows)));
  return cy * g.cols + cx;
}

/** Velocidade a pé (relativa à grama) no ponto. 0 = intransponível. */
export function velocidadeEm(g: GradeMundo, x: number, y: number): number {
  return velCelula(g, celulaDe(g, x, y));
}

/**
 * True se o segmento só passa por terreno andável e não lento (grama, areia, floresta), com folga de
 * um quarto de célula em volta (a linha não raspa a quina de um pico nem de um lago).
 */
export function linhaLivre(g: GradeMundo, x0: number, y0: number, x1: number, y1: number, velMin = VEL_LIVRE): boolean {
  const dx = (x1 - x0) * g.cols;
  const dy = (y1 - y0) * g.rows;
  const passos = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 4));
  const fx = 0.25 / g.cols;
  const fy = 0.25 / g.rows;
  for (let k = 0; k <= passos; k++) {
    const t = k / passos;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    if (velCelula(g, celulaDe(g, x, y)) < velMin) return false;
    if (velCelula(g, celulaDe(g, x + fx, y + fy)) < velMin) return false;
    if (velCelula(g, celulaDe(g, x - fx, y - fy)) < velMin) return false;
    if (velCelula(g, celulaDe(g, x + fx, y - fy)) < velMin) return false;
    if (velCelula(g, celulaDe(g, x - fx, y + fy)) < velMin) return false;
  }
  return true;
}

/** True se o arco de um trecho (desvio perpendicular máximo = curva * distância) fica em terreno livre. */
export function arcoLivre(g: GradeMundo, x0: number, y0: number, x1: number, y1: number, curva: number): boolean {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  if (dist === 0) return true;
  const nx = -dy / dist;
  const ny = dx / dist;
  const passos = Math.max(4, Math.ceil(dist * Math.max(g.cols, g.rows) * 2));
  for (let k = 1; k < passos; k++) {
    const t = k / passos;
    const a = Math.sin(Math.PI * t) * curva * dist;
    if (velocidadeEm(g, x0 + dx * t + nx * a, y0 + dy * t + ny * a) < VEL_LIVRE) return false;
  }
  return true;
}

// ---------------------------------------------------------------------------------------------
// Busca A*
// ---------------------------------------------------------------------------------------------

interface Buffers {
  custo: Float32Array;
  veio: Int32Array;
  marca: Uint32Array;
  fech: Uint32Array;
  gen: number;
  heap: Int32Array;
  prio: Float32Array;
  cache: Map<string, Ponto[] | null>;
}

const buffers = new WeakMap<GradeMundo, Buffers>();
const LIMITE_CACHE = 4000;

function bufs(g: GradeMundo): Buffers {
  let b = buffers.get(g);
  if (!b) {
    const n = g.cols * g.rows;
    b = {
      custo: new Float32Array(n),
      veio: new Int32Array(n),
      marca: new Uint32Array(n),
      fech: new Uint32Array(n),
      gen: 0,
      heap: new Int32Array(n * 2 + 8),
      prio: new Float32Array(n * 2 + 8),
      cache: new Map(),
    };
    buffers.set(g, b);
  }
  return b;
}

/** Célula andável mais próxima de `i` (busca em anéis). -1 se não houver nenhuma. */
function andavelMaisProxima(g: GradeMundo, i: number): number {
  if (velCelula(g, i) > 0) return i;
  const cx = i % g.cols;
  const cy = Math.floor(i / g.cols);
  const maxR = Math.max(g.cols, g.rows);
  for (let r = 1; r < maxR; r++) {
    let melhor = -1;
    let dMelhor = Infinity;
    for (let yy = cy - r; yy <= cy + r; yy++) {
      if (yy < 0 || yy >= g.rows) continue;
      const borda = yy === cy - r || yy === cy + r;
      const passo = borda ? 1 : 2 * r;
      for (let xx = cx - r; xx <= cx + r; xx += passo) {
        if (xx < 0 || xx >= g.cols) continue;
        const j = yy * g.cols + xx;
        if (velCelula(g, j) > 0) {
          const d = (xx - cx) ** 2 + (yy - cy) ** 2;
          if (d < dMelhor) {
            dMelhor = d;
            melhor = j;
          }
        }
      }
    }
    if (melhor >= 0) return melhor;
  }
  return -1;
}

const VIZ: Array<[number, number, number]> = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
];

/** A* ponderado: caminhos um pouco menos que ótimos (depois suavizados), mas bem mais rápidos em mundo grande. */
const PESO_HEURISTICA = 1.8;

function buscar(g: GradeMundo, ini: number, fim: number, limite: number): number[] | null {
  const b = bufs(g);
  const { custo, veio, marca, fech, heap, prio } = b;
  b.gen = (b.gen + 1) >>> 0;
  if (b.gen === 0) {
    marca.fill(0);
    fech.fill(0);
    b.gen = 1;
  }
  const gen = b.gen;
  const cols = g.cols;
  const fx = fim % cols;
  const fy = Math.floor(fim / cols);
  const h = (x: number, y: number) => {
    const dx = Math.abs(x - fx);
    const dy = Math.abs(y - fy);
    return PESO_HEURISTICA * (dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy));
  };

  let n = 0;
  const empurrar = (i: number, p: number) => {
    let k = n++;
    while (k > 0) {
      const pai = (k - 1) >> 1;
      if (prio[pai] <= p) break;
      heap[k] = heap[pai];
      prio[k] = prio[pai];
      k = pai;
    }
    heap[k] = i;
    prio[k] = p;
  };
  const tirar = (): number => {
    const topo = heap[0];
    n--;
    if (n > 0) {
      const i = heap[n];
      const p = prio[n];
      let k = 0;
      for (;;) {
        let f = 2 * k + 1;
        if (f >= n) break;
        if (f + 1 < n && prio[f + 1] < prio[f]) f++;
        if (prio[f] >= p) break;
        heap[k] = heap[f];
        prio[k] = prio[f];
        k = f;
      }
      heap[k] = i;
      prio[k] = p;
    }
    return topo;
  };

  marca[ini] = gen;
  custo[ini] = 0;
  veio[ini] = -1;
  empurrar(ini, h(ini % cols, Math.floor(ini / cols)));
  let expandidos = 0;
  while (n > 0) {
    const i = tirar();
    if (i === fim) {
      const rota: number[] = [];
      for (let k = i; k !== -1; k = veio[k]) rota.push(k);
      return rota.reverse();
    }
    if (fech[i] === gen) continue;
    fech[i] = gen;
    if (++expandidos > limite) return null;
    const x = i % cols;
    const y = (i - x) / cols;
    const ci = custo[i];
    for (let v = 0; v < 8; v++) {
      const nx = x + VIZ[v][0];
      const ny = y + VIZ[v][1];
      if (nx < 0 || ny < 0 || nx >= cols || ny >= g.rows) continue;
      const j = ny * cols + nx;
      const vel = velCelula(g, j);
      if (vel <= 0) continue;
      if (v >= 4) {
        // diagonal: não corta quina de obstáculo
        if (velCelula(g, y * cols + nx) <= 0 || velCelula(g, ny * cols + x) <= 0) continue;
      }
      const nc = ci + VIZ[v][2] / vel;
      if (marca[j] !== gen || nc < custo[j]) {
        marca[j] = gen;
        custo[j] = nc;
        veio[j] = i;
        empurrar(j, nc + h(nx, ny));
      }
    }
  }
  return null;
}

/** Remove pontos intermediários quando dá para ir direto (puxa o fio). */
function suavizar(g: GradeMundo, pts: Ponto[]): Ponto[] {
  if (pts.length <= 2) return pts;
  // Tira pontos alinhados (andar reto não precisa de ponto no meio)
  const enxuto: Ponto[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = enxuto[enxuto.length - 1];
    const c = pts[i + 1];
    const cruz = (pts[i].x - a.x) * (c.y - a.y) - (pts[i].y - a.y) * (c.x - a.x);
    if (Math.abs(cruz) > 1e-9) enxuto.push(pts[i]);
  }
  enxuto.push(pts[pts.length - 1]);
  // Puxa o fio, olhando no máximo JANELA pontos à frente (evita custo quadrado em caminhos longos)
  const JANELA = 40;
  const out: Ponto[] = [enxuto[0]];
  let a = 0;
  while (a < enxuto.length - 1) {
    let b = Math.min(enxuto.length - 1, a + JANELA);
    while (b > a + 1 && !linhaLivre(g, enxuto[a].x, enxuto[a].y, enxuto[b].x, enxuto[b].y)) b--;
    out.push(enxuto[b]);
    a = b;
  }
  return out;
}

/**
 * Caminho de (x0,y0) a (x1,y1), em coordenadas normalizadas. Devolve os pontos a seguir (sem o de partida,
 * com o destino no fim). Se a linha reta é livre, devolve só o destino. Se o destino cai em terreno
 * intransponível, usa a célula andável mais próxima. Sem rota possível (ilha isolada): null.
 */
export function acharCaminho(g: GradeMundo, x0: number, y0: number, x1: number, y1: number): Ponto[] | null {
  if (linhaLivre(g, x0, y0, x1, y1)) return [{ x: x1, y: y1 }];

  const b = bufs(g);
  const a = andavelMaisProxima(g, celulaDe(g, x0, y0));
  const z = andavelMaisProxima(g, celulaDe(g, x1, y1));
  if (a < 0 || z < 0) return null;
  const chave = `${a},${z}`;
  const guardado = b.cache.get(chave);
  if (guardado !== undefined) return guardado;

  const rota = buscar(g, a, z, Math.min(g.cols * g.rows, 500_000));
  let res: Ponto[] | null = null;
  if (rota) {
    const pts: Ponto[] = rota.map((i) => ({
      x: ((i % g.cols) + 0.5) / g.cols,
      y: (Math.floor(i / g.cols) + 0.5) / g.rows,
    }));
    // começa no ponto real, termina no destino pedido quando ele é andável
    pts[0] = { x: x0, y: y0 };
    if (velCelula(g, celulaDe(g, x1, y1)) > 0) pts[pts.length - 1] = { x: x1, y: y1 };
    res = suavizar(g, pts).slice(1);
    if (res.length === 0) res = [pts[pts.length - 1]];
  }
  if (b.cache.size >= LIMITE_CACHE) b.cache.clear();
  b.cache.set(chave, res);
  return res;
}

/** Comprimento (em células) e tempo relativo (em "células na grama") de um caminho. Útil para custo e testes. */
export function medirCaminho(g: GradeMundo, x0: number, y0: number, pts: Ponto[]): { celulas: number; tempo: number } {
  let celulas = 0;
  let tempo = 0;
  let px = x0;
  let py = y0;
  for (const p of pts) {
    const dx = (p.x - px) * g.cols;
    const dy = (p.y - py) * g.rows;
    const d = Math.hypot(dx, dy);
    const passos = Math.max(1, Math.ceil(d * 2));
    for (let k = 0; k < passos; k++) {
      const t = (k + 0.5) / passos;
      const v = velocidadeEm(g, px + (p.x - px) * t, py + (p.y - py) * t) || 0.05;
      tempo += d / passos / v;
    }
    celulas += d;
    px = p.x;
    py = p.y;
  }
  return { celulas, tempo };
}
