import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Hand, Maximize2, Minus, PaintBucket, Paintbrush, Plus, Redo2, Undo2, Eraser, Library, Link2, X } from 'lucide-react';
import {
  COLS_MAX,
  COLS_MIN,
  DECO,
  GradeMundo,
  MapaSerial,
  NOMES_TERRENO,
  ROWS_MAX,
  ROWS_MIN,
  T,
  lerGrade,
  lugarValido,
  serializarGrade,
} from '../engine/terreno';
import { TAMANHOS_MUNDO, analisarGrade, validarEConectar } from '../engine/geradorMapa';
import type { EstadoSimulacao } from '../engine/simulation';
import { BibliotecaMapas } from './BibliotecaMapas';

interface EditorMapaProps {
  estado: EstadoSimulacao;
  onCancelar: () => void;
  onConfirmar: (mapa: MapaSerial) => void;
}

type Ferramenta = 'pincel' | 'balde' | 'borracha' | 'mao';
type Item = { tipo: 't' | 'd'; v: number; nome: string; cor: string };

const COR_TERRENO: Record<number, [number, number, number]> = {
  [T.MAR_PROFUNDO]: [22, 61, 92],
  [T.AGUA_RASA]: [45, 111, 163],
  [T.AREIA]: [224, 194, 122],
  [T.GRAMA]: [74, 154, 60],
  [T.FLORESTA]: [46, 107, 46],
  [T.MONTANHA]: [138, 138, 138],
  [T.PICO]: [236, 236, 236],
};
const COR_DECO: Record<number, [number, number, number]> = {
  [DECO.ARVORE]: [31, 90, 34],
  [DECO.PINHEIRO]: [23, 74, 32],
  [DECO.LAVOURA]: [201, 162, 39],
  [DECO.ARBUSTO]: [107, 143, 58],
};

const ITENS: Item[] = [
  { tipo: 't', v: T.MAR_PROFUNDO, nome: 'Mar profundo', cor: '#163D5C' },
  { tipo: 't', v: T.AGUA_RASA, nome: 'Água rasa / rio', cor: '#2D6FA3' },
  { tipo: 't', v: T.AREIA, nome: 'Areia', cor: '#E0C27A' },
  { tipo: 't', v: T.GRAMA, nome: 'Grama', cor: '#4A9A3C' },
  { tipo: 't', v: T.FLORESTA, nome: 'Floresta', cor: '#2E6B2E' },
  { tipo: 't', v: T.MONTANHA, nome: 'Montanha (lenta)', cor: '#8A8A8A' },
  { tipo: 't', v: T.PICO, nome: 'Pico (intransponível)', cor: '#ECECEC' },
  { tipo: 'd', v: DECO.ARVORE, nome: 'Árvore', cor: '#1F5A22' },
  { tipo: 'd', v: DECO.PINHEIRO, nome: 'Pinheiro', cor: '#174A20' },
  { tipo: 'd', v: DECO.LAVOURA, nome: 'Lavoura', cor: '#C9A227' },
  { tipo: 'd', v: DECO.ARBUSTO, nome: 'Arbusto', cor: '#6B8F3A' },
];

interface EntradaCelulas {
  k: 'c';
  idx: Uint32Array;
  antesT: Uint8Array;
  antesD: Uint8Array;
  depoisT: Uint8Array;
  depoisD: Uint8Array;
}
interface EntradaGrade {
  k: 'g';
  antes: GradeMundo;
  depois: GradeMundo;
}
type Entrada = EntradaCelulas | EntradaGrade;

function copiarGrade(g: GradeMundo): GradeMundo {
  return { cols: g.cols, rows: g.rows, tile: g.tile, terreno: g.terreno.slice(), deco: g.deco.slice() };
}

/** Redimensiona esticando o desenho (vizinho mais próximo). */
function redimensionar(g: GradeMundo, cols: number, rows: number): GradeMundo {
  const terreno = new Uint8Array(cols * rows);
  const deco = new Uint8Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    const sy = Math.min(g.rows - 1, Math.floor((y * g.rows) / rows));
    for (let x = 0; x < cols; x++) {
      const sx = Math.min(g.cols - 1, Math.floor((x * g.cols) / cols));
      terreno[y * cols + x] = g.terreno[sy * g.cols + sx];
      deco[y * cols + x] = g.deco[sy * g.cols + sx];
    }
  }
  return { cols, rows, tile: g.tile, terreno, deco };
}

const LIMITE_DESFAZER = 60;

export const EditorMapa: React.FC<EditorMapaProps> = ({ estado, onCancelar, onConfirmar }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gradeRef = useRef<GradeMundo>(copiarGrade(lerGrade(estado.mapa)));
  const offRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<ImageData | null>(null);
  const sujoRef = useRef<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  const viewRef = useRef({ z: 1, x: 0, y: 0, w: 800, h: 600 });
  const frameRef = useRef(0);
  const cursorRef = useRef<{ cx: number; cy: number } | null>(null);
  const deslocadosRef = useRef<{ x: number; y: number; tipo: string; ruim: boolean }[]>([]);

  const [ferramenta, setFerramenta] = useState<Ferramenta>('pincel');
  const [itemIdx, setItemIdx] = useState(3);
  const [pincel, setPincel] = useState(4);
  const [versao, setVersao] = useState(0);
  const [pilhaDesfazer, setPilhaDesfazer] = useState<Entrada[]>([]);
  const [pilhaRefazer, setPilhaRefazer] = useState<Entrada[]>([]);
  const [contagem, setContagem] = useState({ casas: 0, empresas: 0, lazer: 0 });
  const [diag, setDiag] = useState({ grama: 0, regioes: 1, minTerra: 60 });
  const [tamCols, setTamCols] = useState(gradeRef.current.cols);
  const [tamRows, setTamRows] = useState(gradeRef.current.rows);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [biblioteca, setBiblioteca] = useState<MapaSerial | null>(null);

  const ferramentaRef = useRef(ferramenta);
  ferramentaRef.current = ferramenta;
  const itemRef = useRef(ITENS[itemIdx]);
  itemRef.current = ITENS[itemIdx];
  const pincelRef = useRef(pincel);
  pincelRef.current = pincel;

  // ---------- desenho ----------
  const construirImagem = useCallback(() => {
    const g = gradeRef.current;
    const off = document.createElement('canvas');
    off.width = g.cols;
    off.height = g.rows;
    offRef.current = off;
    const ctx = off.getContext('2d')!;
    const img = ctx.createImageData(g.cols, g.rows);
    imgRef.current = img;
    for (let i = 0; i < g.terreno.length; i++) pintarPixel(i);
    ctx.putImageData(img, 0, 0);
    sujoRef.current = null;
  }, []);

  function pintarPixel(i: number) {
    const g = gradeRef.current;
    const img = imgRef.current!;
    const d = g.deco[i];
    const t = g.terreno[i];
    const c = (d && (t === T.GRAMA || t === T.FLORESTA) ? COR_DECO[d] : undefined) ?? COR_TERRENO[t] ?? [0, 0, 0];
    const o = i * 4;
    img.data[o] = c[0];
    img.data[o + 1] = c[1];
    img.data[o + 2] = c[2];
    img.data[o + 3] = 255;
  }

  const desenhar = useCallback(() => {
    frameRef.current = 0;
    const canvas = canvasRef.current;
    const off = offRef.current;
    const img = imgRef.current;
    if (!canvas || !off || !img) return;
    const g = gradeRef.current;
    const sujo = sujoRef.current;
    if (sujo) {
      off.getContext('2d')!.putImageData(img, 0, 0, sujo.x0, sujo.y0, sujo.x1 - sujo.x0 + 1, sujo.y1 - sujo.y0 + 1);
      sujoRef.current = null;
    }
    const v = viewRef.current;
    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0A0E15';
    ctx.fillRect(0, 0, v.w, v.h);
    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(v.z, 0, 0, v.z, v.x, v.y);
    ctx.drawImage(off, 0, 0);
    // grade de células quando dá zoom
    if (v.z >= 10) {
      ctx.lineWidth = 1 / v.z;
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      const x0 = Math.max(0, Math.floor(-v.x / v.z));
      const x1 = Math.min(g.cols, Math.ceil((v.w - v.x) / v.z));
      const y0 = Math.max(0, Math.floor(-v.y / v.z));
      const y1 = Math.min(g.rows, Math.ceil((v.h - v.y) / v.z));
      for (let x = x0; x <= x1; x++) {
        ctx.moveTo(x, y0);
        ctx.lineTo(x, y1);
      }
      for (let y = y0; y <= y1; y++) {
        ctx.moveTo(x0, y);
        ctx.lineTo(x1, y);
      }
      ctx.stroke();
    }
    // borda do mundo
    ctx.strokeStyle = 'rgba(148,163,184,0.7)';
    ctx.lineWidth = 2 / v.z;
    ctx.strokeRect(0, 0, g.cols, g.rows);
    // casas, empresas e lazer: vermelho = será deslocado
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const p of deslocadosRef.current) {
      const sx = p.x * g.cols * v.z + v.x;
      const sy = p.y * g.rows * v.z + v.y;
      if (sx < -10 || sy < -10 || sx > v.w + 10 || sy > v.h + 10) continue;
      ctx.fillStyle = p.ruim ? '#EF4444' : 'rgba(250,250,250,0.9)';
      ctx.strokeStyle = p.ruim ? '#FECACA' : 'rgba(15,23,42,0.8)';
      ctx.lineWidth = p.ruim ? 2 : 1;
      const r = p.ruim ? 4.5 : 2.2;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // contorno do pincel
    const cur = cursorRef.current;
    if (cur && ferramentaRef.current !== 'mao') {
      const r = ferramentaRef.current === 'balde' ? 0.5 : pincelRef.current + 0.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc((cur.cx + 0.5) * v.z + v.x, (cur.cy + 0.5) * v.z + v.y, Math.max(2, r * v.z), 0, Math.PI * 2);
      ctx.stroke();
    }
  }, []);

  const agendar = useCallback(() => {
    if (!frameRef.current) frameRef.current = requestAnimationFrame(desenhar);
  }, [desenhar]);

  const ajustarVisao = useCallback(() => {
    const v = viewRef.current;
    const g = gradeRef.current;
    v.z = Math.min(v.w / g.cols, v.h / g.rows) * 0.92;
    v.x = (v.w - g.cols * v.z) / 2;
    v.y = (v.h - g.rows * v.z) / 2 + 20;
  }, []);

  // montagem
  useEffect(() => {
    const container = containerRef.current!;
    const canvas = canvasRef.current!;
    construirImagem();
    const resize = () => {
      const r = container.getBoundingClientRect();
      const dpr = 1;
      canvas.width = Math.max(1, Math.floor(r.width * dpr));
      canvas.height = Math.max(1, Math.floor(r.height * dpr));
      viewRef.current.w = canvas.width;
      viewRef.current.h = canvas.height;
      agendar();
    };
    resize();
    ajustarVisao();
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    setDiag(analisarGrade(gradeRef.current));
    return () => {
      ro.disconnect();
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [agendar, ajustarVisao, construirImagem]);

  // prévia do que será deslocado + diagnóstico (espera a mão parar)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      // cópia rasa: o motor guarda cálculos por objeto de grade, e esta é editada no lugar
      const g = { ...gradeRef.current };
      const lista: { x: number; y: number; tipo: string; ruim: boolean }[] = [];
      const c = { casas: 0, empresas: 0, lazer: 0 };
      for (const h of estado.casas ?? []) {
        const ruim = !lugarValido(g, h.x, h.y, 'casa');
        if (ruim) c.casas++;
        lista.push({ x: h.x, y: h.y, tipo: 'casa', ruim });
      }
      for (const e of estado.empresas) {
        if (!e.ativa) continue;
        const ruim = !lugarValido(g, e.x, e.y, 'casa');
        if (ruim) c.empresas++;
        lista.push({ x: e.x, y: e.y, tipo: 'empresa', ruim });
      }
      for (const l of estado.lazerLocais ?? []) {
        if (!l.ativa) continue;
        const ruim = !lugarValido(g, l.x, l.y, 'casa');
        if (ruim) c.lazer++;
        lista.push({ x: l.x, y: l.y, tipo: 'lazer', ruim });
      }
      deslocadosRef.current = lista;
      setContagem(c);
      setDiag(analisarGrade(g));
      agendar();
    }, 250);
    return () => window.clearTimeout(timer);
  }, [versao, estado, agendar]);

  // ---------- edição ----------
  const aplicarCelula = (i: number, antes: Map<number, [number, number]>, item: Item | null, apagarDeco: boolean) => {
    const g = gradeRef.current;
    const t0 = g.terreno[i];
    const d0 = g.deco[i];
    let t = t0;
    let d = d0;
    if (apagarDeco) d = 0;
    else if (item && item.tipo === 't') {
      t = item.v;
      if (t !== T.GRAMA && t !== T.FLORESTA) d = 0;
    } else if (item && item.tipo === 'd') {
      if (t0 === T.GRAMA || t0 === T.FLORESTA) d = item.v;
    }
    if (t === t0 && d === d0) return;
    if (!antes.has(i)) antes.set(i, [t0, d0]);
    g.terreno[i] = t;
    g.deco[i] = d;
    pintarPixel(i);
    const x = i % g.cols;
    const y = (i - x) / g.cols;
    const s = sujoRef.current;
    if (!s) sujoRef.current = { x0: x, y0: y, x1: x, y1: y };
    else {
      s.x0 = Math.min(s.x0, x);
      s.y0 = Math.min(s.y0, y);
      s.x1 = Math.max(s.x1, x);
      s.y1 = Math.max(s.y1, y);
    }
  };

  const carimbo = (cx: number, cy: number, antes: Map<number, [number, number]>) => {
    const g = gradeRef.current;
    const r = pincelRef.current;
    const item = ferramentaRef.current === 'borracha' ? null : itemRef.current;
    const apagar = ferramentaRef.current === 'borracha';
    for (let y = Math.max(0, cy - r); y <= Math.min(g.rows - 1, cy + r); y++) {
      for (let x = Math.max(0, cx - r); x <= Math.min(g.cols - 1, cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.5) aplicarCelula(y * g.cols + x, antes, item, apagar);
      }
    }
  };

  const fecharTraco = (antes: Map<number, [number, number]>) => {
    if (antes.size === 0) return;
    const g = gradeRef.current;
    const n = antes.size;
    const idx = new Uint32Array(n);
    const antesT = new Uint8Array(n);
    const antesD = new Uint8Array(n);
    const depoisT = new Uint8Array(n);
    const depoisD = new Uint8Array(n);
    let k = 0;
    antes.forEach(([t, d], i) => {
      idx[k] = i;
      antesT[k] = t;
      antesD[k] = d;
      depoisT[k] = g.terreno[i];
      depoisD[k] = g.deco[i];
      k++;
    });
    empilhar({ k: 'c', idx, antesT, antesD, depoisT, depoisD });
  };

  const empilhar = (e: Entrada) => {
    setPilhaDesfazer((p) => [...p.slice(-(LIMITE_DESFAZER - 1)), e]);
    setPilhaRefazer([]);
    setVersao((v) => v + 1);
  };

  const balde = (cx: number, cy: number) => {
    const g = gradeRef.current;
    const item = itemRef.current;
    if (item.tipo !== 't') {
      setMensagem('O balde pinta terrenos. Escolha um terreno na paleta.');
      return;
    }
    const alvo = g.terreno[cy * g.cols + cx];
    if (alvo === item.v) return;
    const antes = new Map<number, [number, number]>();
    const fila: number[] = [cy * g.cols + cx];
    const visto = new Uint8Array(g.cols * g.rows);
    visto[fila[0]] = 1;
    for (let h = 0; h < fila.length; h++) {
      const i = fila[h];
      aplicarCelula(i, antes, item, false);
      const x = i % g.cols;
      const y = (i - x) / g.cols;
      if (x > 0 && !visto[i - 1] && g.terreno[i - 1] === alvo) (visto[i - 1] = 1), fila.push(i - 1);
      if (x < g.cols - 1 && !visto[i + 1] && g.terreno[i + 1] === alvo) (visto[i + 1] = 1), fila.push(i + 1);
      if (y > 0 && !visto[i - g.cols] && g.terreno[i - g.cols] === alvo) (visto[i - g.cols] = 1), fila.push(i - g.cols);
      if (y < g.rows - 1 && !visto[i + g.cols] && g.terreno[i + g.cols] === alvo) (visto[i + g.cols] = 1), fila.push(i + g.cols);
    }
    fecharTraco(antes);
    agendar();
  };

  // ---------- ponteiro ----------
  const aoVivoRef = useRef<{
    modo: 'pintar' | 'pan' | null;
    antes: Map<number, [number, number]>;
    ult: { cx: number; cy: number } | null;
    px: number;
    py: number;
  }>({ modo: null, antes: new Map(), ult: null, px: 0, py: 0 });

  const celulaDoEvento = (e: React.PointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    const v = viewRef.current;
    const sx = ((e.clientX - r.left) / r.width) * v.w;
    const sy = ((e.clientY - r.top) / r.height) * v.h;
    return { cx: Math.floor((sx - v.x) / v.z), cy: Math.floor((sy - v.y) / v.z), sx, sy };
  };

  const aoPressionar = (e: React.PointerEvent) => {
    const g = gradeRef.current;
    const { cx, cy, sx, sy } = celulaDoEvento(e);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    const al = aoVivoRef.current;
    setMensagem(null);
    if (ferramentaRef.current === 'mao' || e.button === 1 || e.button === 2) {
      al.modo = 'pan';
      al.px = sx;
      al.py = sy;
      return;
    }
    if (cx < 0 || cy < 0 || cx >= g.cols || cy >= g.rows) return;
    if (ferramentaRef.current === 'balde') {
      balde(cx, cy);
      return;
    }
    al.modo = 'pintar';
    al.antes = new Map();
    al.ult = { cx, cy };
    carimbo(cx, cy, al.antes);
    agendar();
  };

  const aoMover = (e: React.PointerEvent) => {
    const { cx, cy, sx, sy } = celulaDoEvento(e);
    cursorRef.current = { cx, cy };
    const al = aoVivoRef.current;
    const v = viewRef.current;
    if (al.modo === 'pan') {
      v.x += sx - al.px;
      v.y += sy - al.py;
      al.px = sx;
      al.py = sy;
    } else if (al.modo === 'pintar' && al.ult) {
      // interpola entre as amostras para o traço não ficar tracejado
      const dx = cx - al.ult.cx;
      const dy = cy - al.ult.cy;
      const passos = Math.max(Math.abs(dx), Math.abs(dy), 1);
      for (let k = 1; k <= passos; k++) {
        carimbo(Math.round(al.ult.cx + (dx * k) / passos), Math.round(al.ult.cy + (dy * k) / passos), al.antes);
      }
      al.ult = { cx, cy };
    }
    agendar();
  };

  const aoSoltar = () => {
    const al = aoVivoRef.current;
    if (al.modo === 'pintar') fecharTraco(al.antes);
    al.modo = null;
    al.antes = new Map();
    al.ult = null;
  };

  const zoomEm = (fator: number, sx?: number, sy?: number) => {
    const v = viewRef.current;
    const px = sx ?? v.w / 2;
    const py = sy ?? v.h / 2;
    const z = Math.min(40, Math.max(0.15, v.z * fator));
    const f = z / v.z;
    v.x = px - (px - v.x) * f;
    v.y = py - (py - v.y) * f;
    v.z = z;
    agendar();
  };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = canvas.getBoundingClientRect();
      zoomEm(e.deltaY < 0 ? 1.18 : 1 / 1.18, ((e.clientX - r.left) / r.width) * viewRef.current.w, ((e.clientY - r.top) / r.height) * viewRef.current.h);
    };
    canvas.addEventListener('wheel', wheel, { passive: false });
    return () => canvas.removeEventListener('wheel', wheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- desfazer / refazer ----------
  const aplicarEntrada = (e: Entrada, desfazer: boolean) => {
    if (e.k === 'g') {
      gradeRef.current = copiarGrade(desfazer ? e.antes : e.depois);
      construirImagem();
      setTamCols(gradeRef.current.cols);
      setTamRows(gradeRef.current.rows);
      ajustarVisao();
    } else {
      const g = gradeRef.current;
      const T_ = desfazer ? e.antesT : e.depoisT;
      const D_ = desfazer ? e.antesD : e.depoisD;
      for (let k = 0; k < e.idx.length; k++) {
        const i = e.idx[k];
        g.terreno[i] = T_[k];
        g.deco[i] = D_[k];
        pintarPixel(i);
      }
      const off = offRef.current!;
      off.getContext('2d')!.putImageData(imgRef.current!, 0, 0);
    }
    setVersao((v) => v + 1);
    agendar();
  };

  const desfazer = () => {
    const e = pilhaDesfazer[pilhaDesfazer.length - 1];
    if (!e) return;
    setPilhaDesfazer((p) => p.slice(0, -1));
    setPilhaRefazer((p) => [...p, e]);
    aplicarEntrada(e, true);
  };
  const refazer = () => {
    const e = pilhaRefazer[pilhaRefazer.length - 1];
    if (!e) return;
    setPilhaRefazer((p) => p.slice(0, -1));
    setPilhaDesfazer((p) => [...p, e]);
    aplicarEntrada(e, false);
  };

  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') {
        ev.preventDefault();
        if (ev.shiftKey) refazer();
        else desfazer();
      } else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'y') {
        ev.preventDefault();
        refazer();
      } else if (ev.key === '[') setPincel((p) => Math.max(0, p - 1));
      else if (ev.key === ']') setPincel((p) => Math.min(30, p + 1));
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  });

  // ---------- tamanho e conexão ----------
  const trocarGrade = (nova: GradeMundo) => {
    const antes = gradeRef.current;
    gradeRef.current = nova;
    construirImagem();
    setTamCols(nova.cols);
    setTamRows(nova.rows);
    ajustarVisao();
    empilhar({ k: 'g', antes: copiarGrade(antes), depois: copiarGrade(nova) });
    agendar();
  };

  const aplicarTamanho = () => {
    const c = Math.min(COLS_MAX, Math.max(COLS_MIN, Math.round(tamCols)));
    const r = Math.min(ROWS_MAX, Math.max(ROWS_MIN, Math.round(tamRows)));
    const g = gradeRef.current;
    if (c === g.cols && r === g.rows) return;
    trocarGrade(redimensionar(g, c, r));
    setMensagem(`Mundo redimensionado para ${c}×${r}. O desenho foi esticado; ajuste o que ficou torto.`);
  };

  const conectar = () => {
    const nova = copiarGrade(gradeRef.current);
    const { ligacoes, removidos } = validarEConectar(nova, diag.minTerra);
    if (ligacoes === 0 && removidos === 0) {
      setMensagem('Já está tudo conectado.');
      return;
    }
    trocarGrade(nova);
    setMensagem(`${ligacoes} região(ões) ligada(s) por vau ou passagem; ${removidos} pedaço(s) minúsculo(s) de terra removido(s).`);
  };

  const confirmar = () => {
    const total = contagem.casas + contagem.empresas + contagem.lazer;
    const avisos: string[] = [];
    if (diag.grama < 300) avisos.push('Há muito pouca grama (onde se constrói e planta).');
    if (diag.regioes > 1) avisos.push(`O mapa tem ${diag.regioes} regiões separadas: quem está numa não consegue chegar à outra.`);
    if (total > 0) avisos.push(`${contagem.casas} casas, ${contagem.empresas} empresas e ${contagem.lazer} casas de lazer serão deslocadas para a terra firme mais próxima.`);
    if (avisos.length && !window.confirm(`${avisos.join('\n')}\n\nAplicar o mapa mesmo assim?`)) return;
    onConfirmar(serializarGrade(gradeRef.current));
  };

  const cancelar = () => {
    if (pilhaDesfazer.length > 0 && !window.confirm('Descartar as alterações do mapa?')) return;
    onCancelar();
  };

  const totalDeslocar = contagem.casas + contagem.empresas + contagem.lazer;
  const ferramentas = useMemo(
    () =>
      [
        { v: 'pincel', t: 'Pincel', I: Paintbrush },
        { v: 'balde', t: 'Balde', I: PaintBucket },
        { v: 'borracha', t: 'Apagar decoração', I: Eraser },
        { v: 'mao', t: 'Mover a vista', I: Hand },
      ] as { v: Ferramenta; t: string; I: React.ComponentType<{ className?: string }> }[],
    []
  );
  const gAtual = gradeRef.current;

  return (
    <div className="absolute inset-0 z-30 bg-[#0A0E15]">
      <div ref={containerRef} className="absolute inset-0">
        <canvas
          ref={canvasRef}
          className="block h-full w-full touch-none"
          style={{ cursor: ferramenta === 'mao' ? 'grab' : 'crosshair' }}
          onPointerDown={aoPressionar}
          onPointerMove={aoMover}
          onPointerUp={aoSoltar}
          onPointerCancel={aoSoltar}
          onPointerLeave={() => {
            cursorRef.current = null;
            agendar();
          }}
          onContextMenu={(e) => e.preventDefault()}
        />
      </div>

      {/* Barra superior */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-center gap-2 p-3">
        <div className="pointer-events-auto rounded-xl border border-amber-500/40 bg-[#0B0F17]/92 px-3 py-2 text-xs text-amber-200 backdrop-blur">
          <span className="font-semibold">Editando o mapa</span>
          <span className="hidden text-slate-400 sm:inline"> · simulação pausada, mobs ocultos</span>
        </div>
        <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-slate-700/80 bg-[#0B0F17]/92 p-1 backdrop-blur">
          <button type="button" onClick={desfazer} disabled={!pilhaDesfazer.length} title="Desfazer (Ctrl+Z)" className="rounded-lg p-1.5 text-slate-200 hover:bg-slate-800 disabled:opacity-35">
            <Undo2 className="h-4 w-4" />
          </button>
          <button type="button" onClick={refazer} disabled={!pilhaRefazer.length} title="Refazer (Ctrl+Y)" className="rounded-lg p-1.5 text-slate-200 hover:bg-slate-800 disabled:opacity-35">
            <Redo2 className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1" />
        <div className="pointer-events-auto flex items-center gap-2">
          <button type="button" onClick={cancelar} className="inline-flex items-center gap-1 rounded-xl border border-slate-700/80 bg-[#0B0F17]/92 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800">
            <X className="h-3.5 w-3.5" />
            Cancelar
          </button>
          <button type="button" onClick={confirmar} className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400">
            <Check className="h-3.5 w-3.5" />
            Confirmar mapa
          </button>
        </div>
      </div>

      {/* Painel de ferramentas */}
      <div className="absolute inset-x-2 bottom-2 max-h-[44%] overflow-y-auto rounded-xl border border-slate-700/80 bg-[#0B0F17]/94 p-2.5 text-xs backdrop-blur sm:inset-x-auto sm:bottom-3 sm:left-3 sm:top-16 sm:max-h-none sm:w-56">
        <div className="grid grid-cols-4 gap-1">
          {ferramentas.map((f) => (
            <button
              key={f.v}
              type="button"
              title={f.t}
              onClick={() => setFerramenta(f.v)}
              className={`flex items-center justify-center rounded-lg border p-2 ${ferramenta === f.v ? 'border-sky-500/70 bg-sky-500/15 text-sky-300' : 'border-slate-700/80 text-slate-300 hover:border-slate-500'}`}
            >
              <f.I className="h-4 w-4" />
            </button>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-2 gap-1 sm:grid-cols-1">
          {ITENS.map((it, i) => (
            <button
              key={it.nome}
              type="button"
              onClick={() => {
                setItemIdx(i);
                if (ferramenta === 'borracha' || ferramenta === 'mao') setFerramenta('pincel');
              }}
              className={`flex items-center gap-2 rounded-md border px-2 py-1 text-left ${itemIdx === i ? 'border-sky-500/70 bg-sky-500/10 text-sky-200' : 'border-slate-700/80 text-slate-300 hover:border-slate-500'}`}
            >
              <span className="h-3.5 w-3.5 shrink-0 rounded-sm border border-black/40" style={{ background: it.cor }} />
              <span className="truncate text-[11px]">{it.nome}</span>
            </button>
          ))}
        </div>

        <div className="mt-2">
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>Tamanho do pincel</span>
            <span className="font-mono-tabular">{pincel * 2 + 1}</span>
          </div>
          <input type="range" min={0} max={30} step={1} value={pincel} onChange={(e) => setPincel(Number(e.target.value))} className="econ-slider mt-1" />
        </div>

        <div className="mt-3 border-t border-slate-700/60 pt-2">
          <div className="text-[11px] font-semibold text-slate-300">Tamanho do mundo</div>
          <div className="mt-1 grid grid-cols-4 gap-1">
            {(Object.keys(TAMANHOS_MUNDO) as (keyof typeof TAMANHOS_MUNDO)[]).map((k) => (
              <button
                key={k}
                type="button"
                title={`${TAMANHOS_MUNDO[k].cols}×${TAMANHOS_MUNDO[k].rows}`}
                onClick={() => {
                  setTamCols(TAMANHOS_MUNDO[k].cols);
                  setTamRows(TAMANHOS_MUNDO[k].rows);
                }}
                className="rounded border border-slate-700/80 px-1 py-1 text-[10px] text-slate-300 hover:border-slate-500"
              >
                {TAMANHOS_MUNDO[k].nome.slice(0, 3)}
              </button>
            ))}
          </div>
          <div className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-300">
            <input type="number" min={COLS_MIN} max={COLS_MAX} value={tamCols} onChange={(e) => setTamCols(Number(e.target.value))} className="w-14 rounded border border-slate-700 bg-[#121824] px-1 py-0.5 font-mono-tabular" />
            <span>×</span>
            <input type="number" min={ROWS_MIN} max={ROWS_MAX} value={tamRows} onChange={(e) => setTamRows(Number(e.target.value))} className="w-14 rounded border border-slate-700 bg-[#121824] px-1 py-0.5 font-mono-tabular" />
            <button type="button" onClick={aplicarTamanho} className="ml-auto rounded bg-slate-700 px-2 py-1 text-[11px] text-slate-100 hover:bg-slate-600">
              Aplicar
            </button>
          </div>
          <p className="mt-1 text-[10px] leading-snug text-slate-500">Atual: {gAtual.cols}×{gAtual.rows}. Ao mudar, o desenho é esticado.</p>
        </div>

        <button type="button" onClick={() => setBiblioteca(serializarGrade(gradeRef.current))} className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700/80 py-1.5 text-[11px] text-slate-200 hover:border-sky-500/50">
          <Library className="h-3.5 w-3.5 text-sky-400" />
          Biblioteca de mapas
        </button>

        <button type="button" onClick={conectar} className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700/80 py-1.5 text-[11px] text-slate-200 hover:border-sky-500/50">
          <Link2 className="h-3.5 w-3.5 text-sky-400" />
          Ligar regiões isoladas
        </button>

        <div className="mt-2 space-y-0.5 text-[10.5px] leading-snug">
          <div className="text-slate-400">
            Grama: <span className="font-mono-tabular text-slate-200">{diag.grama}</span> · Regiões: <span className={`font-mono-tabular ${diag.regioes > 1 ? 'text-amber-300' : 'text-slate-200'}`}>{diag.regioes}</span>
          </div>
          <div className={totalDeslocar > 0 ? 'text-red-300' : 'text-slate-500'}>
            {totalDeslocar > 0
              ? `Em vermelho: ${contagem.casas} casas, ${contagem.empresas} empresas e ${contagem.lazer} lazer serão deslocadas.`
              : 'Nada precisa ser deslocado.'}
          </div>
          {mensagem && <div className="text-amber-300">{mensagem}</div>}
        </div>
        <div className="mt-2 text-[10px] text-slate-500">
          Roda do mouse: zoom · botão direito/meio: mover · [ e ]: pincel · {NOMES_TERRENO[ITENS[itemIdx].v] && ITENS[itemIdx].tipo === 't' ? NOMES_TERRENO[ITENS[itemIdx].v] : ITENS[itemIdx].nome}
        </div>
      </div>

      {biblioteca && (
        <BibliotecaMapas
          mapaAtual={biblioteca}
          onFechar={() => setBiblioteca(null)}
          onUsar={(m) => {
            trocarGrade(copiarGrade(lerGrade(m)));
            setBiblioteca(null);
            setMensagem('Mapa da biblioteca carregado no editor. Confirme para aplicar ao mundo (desfazer volta ao anterior).');
          }}
        />
      )}

      {/* Zoom */}
      <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col items-center gap-1 rounded-xl border border-slate-700/80 bg-[#0B0F17]/92 p-1 backdrop-blur">
        <button type="button" onClick={() => zoomEm(1.4)} title="Aproximar" className="rounded-lg p-1.5 text-slate-200 hover:bg-slate-800">
          <Plus className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => zoomEm(1 / 1.4)} title="Afastar" className="rounded-lg p-1.5 text-slate-200 hover:bg-slate-800">
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            ajustarVisao();
            agendar();
          }}
          title="Ver o mundo inteiro"
          className="rounded-lg p-1.5 text-slate-200 hover:bg-slate-800"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
