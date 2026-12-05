/**
 * Rede de estradas (dado puro, usado pelo motor e pelo desenho).
 *
 * As estradas ligam as sedes das empresas e os bairros. Cada ligação é traçada pelo terreno com uma busca de
 * menor custo: grama é barata, areia e floresta custam mais, morro custa muito, lago e rio só com ponte (caro)
 * e mar profundo e pico são intransponíveis. Trecho que já é estrada sai quase de graça, então as ligações
 * novas reaproveitam os eixos que já existem (nasce uma malha de troncos, não uma grade).
 *
 * A rede vive numa grade igual à do terreno (ou reduzida em mundos enormes). Posições são normalizadas (0 a 1).
 */
import { GradeMundo, T } from './terreno';
import type { Ponto } from './caminhos';

export interface RedeEstradas {
  versao: 1;
  /** Tamanho da grade das estradas (a do terreno dividida por `passo`). */
  cols: number;
  rows: number;
  passo: number;
  /** Células que são estrada (índice = y * cols + x), em ordem crescente. */
  cel: number[];
  /** Quantas ligações passam por cada célula (mesma ordem de `cel`): define a largura do trecho. */
  nivel: number[];
  /** Assinatura dos pontos ligados: muda quando surge ou some uma empresa ou bairro. */
  chave: string;
}

/** Custo de abrir estrada em cada terreno (por passo). Infinity = não passa. */
const CUSTO_TERRENO: Record<number, number> = {
  [T.MAR_PROFUNDO]: Infinity,
  [T.AGUA_RASA]: 28, // ponte: só quando a volta é longa demais
  [T.AREIA]: 1.5,
  [T.GRAMA]: 1,
  [T.FLORESTA]: 2.6,
  [T.MONTANHA]: 10,
  [T.PICO]: Infinity,
};
/** Seguir uma estrada que já existe custa isso por passo (as ligações se juntam nos eixos). */
const CUSTO_ESTRADA = 0.3;
/** Traçado da rede anterior: mais barato que abrir mato, então a rede nova reaproveita os eixos que ainda servem. */
const CUSTO_ANTIGA = 0.55;

function passoDaGrade(g: GradeMundo): number {
  return Math.max(1, Math.ceil(Math.sqrt((g.cols * g.rows) / 24000)));
}

/** Terreno "pior" do bloco (a estrada não atravessa um lago escondido dentro de um bloco grande). */
function terrenoBloco(g: GradeMundo, passo: number, bx: number, by: number): number {
  if (passo === 1) return g.terreno[by * g.cols + bx];
  let pior: number = T.GRAMA;
  let custoPior = 1;
  for (let dy = 0; dy < passo; dy++) {
    for (let dx = 0; dx < passo; dx++) {
      const x = Math.min(g.cols - 1, bx * passo + dx);
      const y = Math.min(g.rows - 1, by * passo + dy);
      const t = g.terreno[y * g.cols + x];
      const c = CUSTO_TERRENO[t] ?? 1;
      if (c > custoPior) {
        custoPior = c;
        pior = t;
      }
    }
  }
  return pior;
}

interface Buffers {
  cols: number;
  rows: number;
  passo: number;
  custo: Float32Array;
  dist: Float64Array;
  prev: Int32Array;
  visto: Uint32Array;
  rodada: number;
}
const buffersPorGrade = new WeakMap<GradeMundo, Buffers>();

function buffers(g: GradeMundo): Buffers {
  let b = buffersPorGrade.get(g);
  if (b) return b;
  const passo = passoDaGrade(g);
  const cols = Math.ceil(g.cols / passo);
  const rows = Math.ceil(g.rows / passo);
  const n = cols * rows;
  const custo = new Float32Array(n);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const t = terrenoBloco(g, passo, x, y);
      let c = CUSTO_TERRENO[t] ?? 1;
      // beira de água e pé de morro também encarecem um pouco: a estrada passa afastada
      if (c < 5) {
        let perto = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
            const tv = terrenoBloco(g, passo, nx, ny);
            if (tv === T.AGUA_RASA || tv === T.MAR_PROFUNDO || tv === T.MONTANHA || tv === T.PICO) perto++;
          }
        }
        c += perto * 0.15;
      }
      custo[y * cols + x] = c;
    }
  }
  b = { cols, rows, passo, custo, dist: new Float64Array(n), prev: new Int32Array(n), visto: new Uint32Array(n), rodada: 0 };
  buffersPorGrade.set(g, b);
  return b;
}

/** Célula da grade das estradas que contém o ponto. */
function celulaDe(b: { cols: number; rows: number }, x: number, y: number): number {
  const cx = Math.min(b.cols - 1, Math.max(0, Math.floor(x * b.cols)));
  const cy = Math.min(b.rows - 1, Math.max(0, Math.floor(y * b.rows)));
  return cy * b.cols + cx;
}

/** Célula transitável mais próxima (a sede pode estar na areia da praia, o bairro na beira do lago). */
function transitavelMaisProxima(b: Buffers, c: number): number {
  if (Number.isFinite(b.custo[c]) && b.custo[c] < 20) return c;
  const cx = c % b.cols;
  const cy = (c / b.cols) | 0;
  for (let r = 1; r < 30; r++) {
    let melhor = -1;
    let dMelhor = Infinity;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || y < 0 || x >= b.cols || y >= b.rows) continue;
        const i = y * b.cols + x;
        if (!(b.custo[i] < 20)) continue;
        const d = dx * dx + dy * dy;
        if (d < dMelhor) {
          dMelhor = d;
          melhor = i;
        }
      }
    }
    if (melhor >= 0) return melhor;
  }
  return -1;
}

/** Fila de prioridade mínima simples (heap binário em arrays paralelos). */
class Heap {
  c: number[] = [];
  n: number[] = [];
  get tamanho() {
    return this.c.length;
  }
  push(custo: number, no: number) {
    const c = this.c;
    const n = this.n;
    let i = c.length;
    c.push(custo);
    n.push(no);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (c[p] <= c[i]) break;
      [c[p], c[i]] = [c[i], c[p]];
      [n[p], n[i]] = [n[i], n[p]];
      i = p;
    }
  }
  pop(): [number, number] {
    const c = this.c;
    const n = this.n;
    const top: [number, number] = [c[0], n[0]];
    const uc = c.pop()!;
    const un = n.pop()!;
    if (c.length > 0) {
      c[0] = uc;
      n[0] = un;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < c.length && c[l] < c[m]) m = l;
        if (r < c.length && c[r] < c[m]) m = r;
        if (m === i) break;
        [c[m], c[i]] = [c[i], c[m]];
        [n[m], n[i]] = [n[i], n[m]];
        i = m;
      }
    }
    return top;
  }
}

/** Traça uma ligação de a até z (A*), barateando o que já é estrada. Devolve as células ou null. */
function tracar(b: Buffers, ehEstrada: Uint8Array, a: number, z: number, antiga: Uint8Array): number[] | null {
  if (a === z) return [a];
  b.rodada++;
  const r = b.rodada;
  const zx = z % b.cols;
  const zy = (z / b.cols) | 0;
  const h = (i: number) => Math.hypot((i % b.cols) - zx, ((i / b.cols) | 0) - zy) * CUSTO_ESTRADA;
  const heap = new Heap();
  b.dist[a] = 0;
  b.prev[a] = -1;
  b.visto[a] = r;
  heap.push(h(a), a);
  let expandidos = 0;
  while (heap.tamanho > 0 && expandidos < 400_000) {
    const [, n] = heap.pop();
    if (n === z) break;
    expandidos++;
    const d = b.dist[n];
    const nx = n % b.cols;
    const ny = (n / b.cols) | 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const mx = nx + dx;
        const my = ny + dy;
        if (mx < 0 || my < 0 || mx >= b.cols || my >= b.rows) continue;
        const m = my * b.cols + mx;
        const base = ehEstrada[m] ? CUSTO_ESTRADA : antiga[m] ? Math.min(CUSTO_ANTIGA, b.custo[m]) : b.custo[m];
        if (!Number.isFinite(base)) continue;
        // diagonal não corta quina de água ou pico
        if (dx !== 0 && dy !== 0) {
          if (!Number.isFinite(b.custo[ny * b.cols + mx]) || !Number.isFinite(b.custo[my * b.cols + nx])) continue;
        }
        const nd = d + base * (dx !== 0 && dy !== 0 ? 1.414 : 1);
        if (b.visto[m] !== r || nd < b.dist[m]) {
          b.visto[m] = r;
          b.dist[m] = nd;
          b.prev[m] = n;
          heap.push(nd + h(m), m);
        }
      }
    }
  }
  if (b.visto[z] !== r) return null;
  const cels: number[] = [];
  for (let n = z; n !== -1 && cels.length < 100_000; n = b.prev[n]) cels.push(n);
  return cels.reverse();
}

/**
 * Monta a rede ligando os pontos (sedes e bairros). As ligações são uma árvore de menor distância entre os
 * pontos e alguns atalhos onde a volta pela árvore fica longa demais. As mais curtas são traçadas primeiro.
 * A rede anterior entra como traçado barato: a malha nova reaproveita os eixos antigos que ainda servem e o resto some.
 */
export function construirRedeEstradas(g: GradeMundo, pontos: Ponto[], anterior?: RedeEstradas | null): RedeEstradas {
  const b = buffers(g);
  const n = b.cols * b.rows;
  const ehEstrada = new Uint8Array(n);
  const antiga = new Uint8Array(n);
  const nivel = new Float32Array(n);
  if (anterior && anterior.cols === b.cols && anterior.rows === b.rows) {
    for (const c of anterior.cel) antiga[c] = 1;
  }
  // pontos na grade (sem repetir célula)
  const nos: number[] = [];
  const jaTem = new Set<number>();
  for (const p of pontos) {
    const c = transitavelMaisProxima(b, celulaDe(b, p.x, p.y));
    if (c < 0 || jaTem.has(c)) continue;
    jaTem.add(c);
    nos.push(c);
  }
  const chave = chaveDosPontos(g, pontos);
  if (nos.length < 2) return { versao: 1, cols: b.cols, rows: b.rows, passo: b.passo, cel: [], nivel: [], chave };

  const xy = nos.map((c) => [c % b.cols, (c / b.cols) | 0]);
  const dist = (i: number, j: number) => Math.hypot(xy[i][0] - xy[j][0], xy[i][1] - xy[j][1]);
  // árvore de menor distância (Prim)
  const N = nos.length;
  const naArvore = new Uint8Array(N);
  const melhorD = new Float64Array(N).fill(Infinity);
  const melhorDe = new Int32Array(N).fill(-1);
  const arestas: [number, number][] = [];
  const vizinhos: number[][] = nos.map(() => []);
  melhorD[0] = 0;
  for (let k = 0; k < N; k++) {
    let u = -1;
    for (let i = 0; i < N; i++) if (!naArvore[i] && (u < 0 || melhorD[i] < melhorD[u])) u = i;
    naArvore[u] = 1;
    if (melhorDe[u] >= 0) {
      arestas.push([melhorDe[u], u]);
      vizinhos[u].push(melhorDe[u]);
      vizinhos[melhorDe[u]].push(u);
    }
    for (let i = 0; i < N; i++) {
      if (naArvore[i]) continue;
      const d = dist(u, i);
      if (d < melhorD[i]) {
        melhorD[i] = d;
        melhorDe[i] = u;
      }
    }
  }
  // atalhos: ligação direta com um vizinho próximo quando a volta pela árvore passa de 2,2x a reta
  const atalhos: [number, number][] = [];
  if (N > 3) {
    for (let i = 0; i < N; i++) {
      // distância pela árvore a partir de i
      const dArv = new Float64Array(N).fill(Infinity);
      dArv[i] = 0;
      const fila = [i];
      while (fila.length > 0) {
        const u = fila.shift()!;
        for (const v of vizinhos[u]) {
          if (dArv[v] !== Infinity) continue;
          dArv[v] = dArv[u] + dist(u, v);
          fila.push(v);
        }
      }
      let alvo = -1;
      for (let j = 0; j < N; j++) {
        if (j === i || vizinhos[i].includes(j)) continue;
        if (dArv[j] > 2.2 * dist(i, j) && (alvo < 0 || dist(i, j) < dist(i, alvo))) alvo = j;
      }
      if (alvo >= 0 && i < alvo) atalhos.push([i, alvo]);
    }
  }
  const todas = [...arestas, ...atalhos.slice(0, Math.ceil(N / 4))].sort((p, q) => dist(p[0], p[1]) - dist(q[0], q[1]));
  for (const [i, j] of todas) {
    const cels = tracar(b, ehEstrada, nos[i], nos[j], antiga);
    if (!cels) continue;
    for (const c of cels) {
      ehEstrada[c] = 1;
      nivel[c] += 1;
    }
  }
  // Só fica o que liga alguma coisa hoje: estrada que não leva a lugar nenhum volta a ser mato
  const cel: number[] = [];
  const niv: number[] = [];
  for (let i = 0; i < n; i++) {
    if (!ehEstrada[i]) continue;
    cel.push(i);
    niv.push(nivel[i]);
  }
  return { versao: 1, cols: b.cols, rows: b.rows, passo: b.passo, cel, nivel: niv, chave };
}

/** Assinatura dos pontos (na grade do terreno) para saber quando a rede precisa crescer. */
export function chaveDosPontos(g: GradeMundo, pontos: Ponto[]): string {
  const cs = pontos.map((p) => Math.floor(p.y * g.rows) * g.cols + Math.floor(p.x * g.cols)).sort((a, b) => a - b);
  let h = 2166136261;
  for (const c of cs) {
    h ^= c;
    h = Math.imul(h, 16777619) >>> 0;
  }
  return `${cs.length}:${h.toString(36)}`;
}

/**
 * Pontos que a rede liga: as sedes das empresas e um ponto por bairro (casas agrupadas em quadras de ~`quadra`
 * células do terreno; bairro com menos de `minCasas` casas não puxa estrada própria).
 */
export function pontosDaRede(
  g: GradeMundo,
  sedes: Ponto[],
  casas: Ponto[],
  quadra = 12,
  minCasas = 2
): Ponto[] {
  // mapa grande: quadras maiores (senão cada casinha isolada puxa uma estrada e a ilha vira malha)
  quadra = Math.max(quadra, Math.round(Math.max(g.cols, g.rows) / 11));
  const grupos = new Map<number, Ponto[]>();
  const qc = Math.max(1, Math.ceil(g.cols / quadra));
  for (const c of casas) {
    const k = Math.floor((c.y * g.rows) / quadra) * qc + Math.floor((c.x * g.cols) / quadra);
    let l = grupos.get(k);
    if (!l) grupos.set(k, (l = []));
    l.push(c);
  }
  const bairros: Ponto[] = [];
  for (const l of grupos.values()) {
    if (l.length < minCasas) continue;
    const mx = l.reduce((s, p) => s + p.x, 0) / l.length;
    const my = l.reduce((s, p) => s + p.y, 0) / l.length;
    // a casa mais perto do centro (o centro pode cair num quintal ou no lago)
    let melhor = l[0];
    for (const p of l) if (Math.hypot(p.x - mx, p.y - my) < Math.hypot(melhor.x - mx, melhor.y - my)) melhor = p;
    bairros.push(melhor);
  }
  return [...sedes, ...bairros];
}

// ---------------------------------------------------------------------------------------------
// Andar pela rede
// ---------------------------------------------------------------------------------------------

interface IndiceRede {
  rede: RedeEstradas;
  /** Para cada célula da grade: posição em `rede.cel` ou -1. */
  pos: Int32Array;
  cache: Map<string, RotaEstrada | null>;
}
const indices = new Map<string, IndiceRede>();

function indiceDe(rede: RedeEstradas): IndiceRede {
  const k = `${rede.cols}x${rede.rows}:${rede.chave}:${rede.cel.length}`;
  let ix = indices.get(k);
  if (ix && ix.rede.cel.length === rede.cel.length) return ix;
  const pos = new Int32Array(rede.cols * rede.rows).fill(-1);
  rede.cel.forEach((c, i) => (pos[c] = i));
  ix = { rede, pos, cache: new Map() };
  if (indices.size > 4) indices.clear();
  indices.set(k, ix);
  return ix;
}

/** Célula de estrada mais próxima do ponto (busca em anéis). Devolve -1 se não há estrada a menos de `raio`. */
function estradaMaisProxima(ix: IndiceRede, x: number, y: number, raio = 40): number {
  const r0 = ix.rede;
  const c = celulaDe(r0, x, y);
  if (ix.pos[c] >= 0) return c;
  const cx = c % r0.cols;
  const cy = (c / r0.cols) | 0;
  for (let r = 1; r <= raio; r++) {
    let melhor = -1;
    let dMelhor = Infinity;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= r0.cols || ny >= r0.rows) continue;
        const i = ny * r0.cols + nx;
        if (ix.pos[i] < 0) continue;
        const d = dx * dx + dy * dy;
        if (d < dMelhor) {
          dMelhor = d;
          melhor = i;
        }
      }
    }
    if (melhor >= 0) return melhor;
  }
  return -1;
}

export interface RotaEstrada {
  /** Pontos a seguir (sem o de partida, com o destino no fim): entra na estrada, segue por ela e sai. */
  pts: Ponto[];
  /** Células (do terreno) andadas fora da estrada, somando a entrada e a saída. */
  fora: number;
  /** Células (do terreno) rodadas na estrada. */
  naEstrada: number;
}

/**
 * Caminho de (x0,y0) a (x1,y1) usando a rede: vai até a estrada mais próxima, segue por ela e sai perto do
 * destino. null quando não há estrada por perto ou as duas pontas estão em trechos desligados.
 */
export function rotaPelaEstrada(rede: RedeEstradas | null | undefined, x0: number, y0: number, x1: number, y1: number): RotaEstrada | null {
  if (!rede || rede.cel.length === 0) return null;
  const ix = indiceDe(rede);
  const a = estradaMaisProxima(ix, x0, y0);
  const z = estradaMaisProxima(ix, x1, y1);
  if (a < 0 || z < 0) return null;
  const chave = `${a}:${z}`;
  let base = ix.cache.get(chave);
  if (base === undefined) {
    base = rodar(ix, a, z);
    if (ix.cache.size > 5000) ix.cache.clear();
    ix.cache.set(chave, base);
  }
  if (!base) return null;
  const centro = (c: number): Ponto => ({ x: ((c % rede.cols) + 0.5) / rede.cols, y: (((c / rede.cols) | 0) + 0.5) / rede.rows });
  const pa = centro(a);
  const pz = centro(z);
  const terrX = rede.cols * rede.passo;
  const terrY = rede.rows * rede.passo;
  const fora = Math.hypot((pa.x - x0) * terrX, (pa.y - y0) * terrY) + Math.hypot((x1 - pz.x) * terrX, (y1 - pz.y) * terrY);
  return { pts: [...base.pts, { x: x1, y: y1 }], fora, naEstrada: base.naEstrada };
}

/** Menor caminho só por células de estrada (Dijkstra), simplificado nos trechos retos. */
function rodar(ix: IndiceRede, a: number, z: number): RotaEstrada | null {
  const rede = ix.rede;
  const nCel = rede.cel.length;
  const dist = new Float64Array(nCel).fill(Infinity);
  const prev = new Int32Array(nCel).fill(-1);
  const ia = ix.pos[a];
  const iz = ix.pos[z];
  dist[ia] = 0;
  const heap = new Heap();
  heap.push(0, ia);
  while (heap.tamanho > 0) {
    const [d, i] = heap.pop();
    if (d > dist[i]) continue;
    if (i === iz) break;
    const c = rede.cel[i];
    const cx = c % rede.cols;
    const cy = (c / rede.cols) | 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= rede.cols || ny >= rede.rows) continue;
        const j = ix.pos[ny * rede.cols + nx];
        if (j < 0) continue;
        const nd = d + (dx !== 0 && dy !== 0 ? 1.414 : 1);
        if (nd < dist[j]) {
          dist[j] = nd;
          prev[j] = i;
          heap.push(nd, j);
        }
      }
    }
  }
  if (dist[iz] === Infinity) return null;
  const seq: number[] = [];
  for (let i = iz; i !== -1; i = prev[i]) seq.push(rede.cel[i]);
  seq.reverse();
  // tira os pontos do meio de trechos retos
  const pts: Ponto[] = [];
  for (let k = 0; k < seq.length; k++) {
    const c = seq[k];
    if (k > 0 && k < seq.length - 1) {
      const p = seq[k - 1];
      const q = seq[k + 1];
      const d1x = (c % rede.cols) - (p % rede.cols);
      const d1y = ((c / rede.cols) | 0) - ((p / rede.cols) | 0);
      const d2x = (q % rede.cols) - (c % rede.cols);
      const d2y = ((q / rede.cols) | 0) - ((c / rede.cols) | 0);
      if (d1x === d2x && d1y === d2y) continue;
    }
    pts.push({ x: ((c % rede.cols) + 0.5) / rede.cols, y: (((c / rede.cols) | 0) + 0.5) / rede.rows });
  }
  return { pts, fora: 0, naEstrada: dist[iz] * rede.passo };
}
