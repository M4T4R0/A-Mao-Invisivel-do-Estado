import React, { useEffect, useRef, useState } from 'react';
import { acharCaminho, arcoLivre, linhaLivre, velocidadeEm } from '../engine/caminhos';
import { rotaPelaEstrada, type RedeEstradas } from '../engine/estradas';
import {
  anualizarMes,
  calcularPrecoComImposto,
  Casa,
  impaciencia,
  taxaDescontoMes,
  TipoCapitalId,
  nomeDaCasa,
  Cidadao,
  Empresa,
  PeriodoDia,
  NivelCasa,
  NOMES_NIVEL_CASA,
  NOMES_PROFISSAO,
  NOMES_SETOR_EMPRESA,
  Profissao,
  RotaComercial,
  TierSocial,
  ViagemCaminhao,
  LinhaOnibus,
} from '../engine/simulation';
import {
  alturaMundoPx,
  criarMapaTerraFirme,
  DECO,
  ehAguaEm,
  ehAguaTerreno,
  fbmNoise,
  GradeMundo,
  hash2d,
  larguraMundoPx,
  lerGrade,
  locaisCivicos,
  LocaisCivicos,
  MapaSerial,
  MapaTerra,
  margemMaisProxima,
  paraTerra,
  pontoNoMar,
  PROPS,
  T,
} from '../engine/terreno';
import { R } from '../regras';

interface SocietyCanvasProps {
  mapaSeed: number;
  /** Terreno do mundo (grade de células); define também o tamanho do mundo. */
  mapa: MapaSerial;
  cidadaos: Cidadao[];
  empresas: Empresa[];
  rotasComerciais: RotaComercial[];
  aliquotaImposto: number;
  dia: number;
  congelamentoAtivo: boolean;
  precoTeto: number;
  investimentoInfraPct: number;
  /** Viagens de caminhão do dia (frete): o mapa desenha os caminhões e esconde os motoristas. */
  viagensCaminhao?: ViagemCaminhao[];
  /** Linhas de ônibus (lotação) do dia: o mapa desenha as vans e esconde os passageiros em trânsito. */
  linhasOnibus?: LinhaOnibus[];
  investimentoSaudePct: number;
  investimentoEducacaoPct: number;
  tamanhoClassePoliticaPct: number;
  metaFuncionalismoPct: number;
  policiaPct?: number;
  temPrefeitura?: boolean;
  selectedId: number | null;
  onSelectCidadao: (id: number | null) => void;
  /** Profissão sendo colocada no mapa (modo "adicionar mob") ou null */
  modoAdicionar: Profissao | null;
  onAdicionarMob: (x: number, y: number) => void;
  /** Duração do pulso da simulação em ms — define a velocidade da caminhada */
  pulsoMs: number;
  /** Multiplicador de velocidade (0,5x a 5x): acelera também o passeio à toa */
  velocidade?: number;
  /** Esconde os botões de zoom (modo só o mapa) */
  ocultarControles?: boolean;
  selectedEmpresaId?: number | null;
  /** Pedido para levar a câmera a um ponto do mundo (0 a 1); `n` muda a cada pedido. */
  focoPedido?: { x: number; y: number; n: number } | null;
  onSelectEmpresa?: (id: number | null) => void;
  /** Cofre e insolvência do banco comercial para desenhar moedas e porta do cofre */
  banco?: { cofre: number; insolvente: boolean };
  /** Estado da seguradora privada para desenhar sede ativa ou prédio fechado com tábuas */
  seguradora?: { caixa: number; falida: boolean; fatorRisco: number };
  casas?: Casa[];
  selectedCasaId?: number | null;
  onSelectCasa?: (id: number | null) => void;
  /** Esqueletos de obras abandonadas (malinvestimento) */
  ruinas?: { x: number; y: number; dia: number; nome: string }[];
  /** Dia da simulação: o relógio manhã/tarde/noite recomeça a cada dia novo */
  onFaseDia?: (fase: PeriodoDia) => void;
  /** Modo tempo real: o relógio (fração do dia, 0 = meia-noite) vem de fora e os mobs andam por horário */
  tempoReal?: { ativo: boolean; fracRef: React.MutableRefObject<number> };
  /** Trânsito de pedestres: vira estrada de terra no mapa */
  estradas?: RedeEstradas;
}

interface CitizenPanelProps {
  cidadaos: Cidadao[];
  empresas: Empresa[];
  aliquotaImposto: number;
  selectedId: number | null;
  onSelectCidadao: (id: number | null) => void;
  casas?: Casa[];
  onSelectCasa?: (id: number | null) => void;
  /** Período do dia que o mapa está mostrando agora */
  faseDia?: PeriodoDia;
  /** Dinâmica social ligada: devolve o detalhe da satisfação do cidadão (ou null). */
  /** Dia atual (para saber quem está preso). */
  diaHoje?: number;
  detalheSatisfacao?: (c: Cidadao) => { base: number; itens: { nome: string; valor: number }[]; alvo: number } | null;
}

const TIER_STYLES: Record<TierSocial, { text: string; bar: string }> = {
  'Base da Pirâmide': { text: 'text-slate-400', bar: 'bg-slate-500' },
  'Classe Trabalhadora': { text: 'text-emerald-400', bar: 'bg-emerald-500' },
  'Classe Média Alta': { text: 'text-violet-300', bar: 'bg-violet-400' },
  'Elite': { text: 'text-sky-400', bar: 'bg-sky-400' },
  'Magnatas': { text: 'text-amber-300', bar: 'bg-amber-400' },
};

/** Mantém a câmera por perto do mundo (mw x mh pixels). O mar em volta é navegável: a borda pode chegar até o centro da tela. */
function prenderVisaoEm(v: { z: number; x: number; y: number }, w: number, h: number, mw: number, mh: number): void {
  v.x = Math.min(w * 0.5, Math.max(w * 0.5 - mw * v.z, v.x));
  v.y = Math.min(h * 0.5, Math.max(h * 0.5 - mh * v.z, v.y));
}

/** Cache do terreno desenhado, com os dados derivados dele (pontos de pesca). */
interface CacheTerreno {
  /** Grade de onde o terreno foi desenhado (se mudar, redesenha). */
  grade: GradeMundo;
  seed: number;
  w: number;
  h: number;
  /** Mundo pequeno: o terreno inteiro num canvas só. Mundo grande: nulo (usa miniatura + blocos). */
  canvas: HTMLCanvasElement | null;
  /** Mundo grande: 1 pixel por célula, para quando o zoom está longe. */
  mini: HTMLCanvasElement | null;
  /** Mundo grande: blocos detalhados, desenhados só quando aparecem na tela (os mais antigos saem do cache). */
  blocos: Map<number, HTMLCanvasElement>;
  mapaTerra: MapaTerra | null;
  pescas?: Map<number, PontoPesca>;
}

/** Acima disso (pixels do mundo inteiro) o terreno é desenhado em blocos: canvas gigante estoura a memória, principalmente no celular. */
const AREA_MAX_CANVAS_UNICO = 8_000_000;
/** Lado de um bloco, em células. */
const BLOCO_CEL = 32;
const BLOCOS_MAX = 220;
/** Abaixo disso (pixels de tela por célula) a miniatura basta. */
const PX_CEL_DETALHE = 3.5;

interface PontoPesca {
  portoId: number;
  shore: { x: number; y: number };
  sea: { x: number; y: number };
}

/** Onde fica a sede da empresa no mapa: o porto fica na beira da água; as demais, em terra firme. */
function sedeEmpresa(cache: CacheTerreno, emp: Empresa): { x: number; y: number } {
  if (emp.porto) {
    const m = margemMaisProxima(cache.grade, emp.x, emp.y);
    return { x: m.cx, y: m.cy };
  }
  return paraTerra(cache.mapaTerra, emp.x, emp.y);
}

/** Cais e mar de cada pescador: o porto da empresa dele ou o mais próximo; sem porto, a costa da própria casa. */
function pontoDePesca(
  cache: CacheTerreno,
  c: Cidadao,
  portos: Empresa[]
): PontoPesca {
  if (!cache.pescas) cache.pescas = new Map();
  let porto: Empresa | null = null;
  if (c.empresaId !== null) porto = portos.find((e) => e.id === c.empresaId) ?? null;
  if (!porto && portos.length > 0) {
    let melhor = Infinity;
    for (const e of portos) {
      const d = Math.hypot(e.x - c.homeX, e.y - c.homeY);
      if (d < melhor) {
        melhor = d;
        porto = e;
      }
    }
  }
  const portoId = porto ? porto.id : -1;
  const guardado = cache.pescas.get(c.id);
  if (guardado && guardado.portoId === portoId) return guardado;
  const m = margemMaisProxima(cache.grade, porto ? porto.x : c.homeX, porto ? porto.y : c.homeY);
  const novo: PontoPesca = { portoId, shore: { x: m.cx, y: m.cy }, sea: pontoNoMar(cache.grade, m, c.id) };
  cache.pescas.set(c.id, novo);
  return novo;
}

/**
 * Desenha uma região do terreno (células x0..x1, y0..y1 exclusivo) em ctx, com a origem da região em (ox, oy).
 * As árvores passam do limite da própria célula, então as células de uma margem em volta também entram.
 */
function desenharRegiao(
  ctx: CanvasRenderingContext2D,
  g: GradeMundo,
  seed: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  const tile = g.tile;
  const cols = g.cols;
  const rows = g.rows;
  const ox = -x0 * tile;
  const oy = -y0 * tile;

  for (let ty = y0; ty < y1; ty++) {
    for (let tx = x0; tx < x1; tx++) {
      const i = ty * cols + tx;
      const t = g.terreno[i];
      const rand = hash2d(tx, ty, seed + 99);

      let color: string;
      if (t === T.MAR_PROFUNDO) {
        color = rand > 0.85 ? '#1B496E' : '#163D5C';
      } else if (t === T.AGUA_RASA) {
        color = rand > 0.8 ? '#2E729E' : '#245F87';
      } else if (t === T.AREIA) {
        color = rand > 0.65 ? '#E2C37D' : '#D4B06A';
      } else if (t === T.MONTANHA) {
        color = rand > 0.6 ? '#8B8D94' : '#7A7C83';
      } else if (t === T.PICO) {
        color = rand > 0.6 ? '#F1F5F9' : '#CBD5E1';
      } else if (g.deco[i] === DECO.LAVOURA) {
        color = '#5A462C';
      } else {
        const n = fbmNoise(tx * 0.085, ty * 0.085, seed);
        const bosque = fbmNoise(tx * 0.055 + 40, ty * 0.055 + 40, seed + 7);
        color = n > 0.62 ? '#3F7E31' : bosque > 0.6 ? '#3B7A30' : rand > 0.55 ? '#549E41' : '#498E38';
      }

      ctx.fillStyle = color;
      ctx.fillRect(tx * tile + ox, ty * tile + oy, tile, tile);

      if ((t === T.GRAMA || t === T.FLORESTA) && rand < 0.08) {
        ctx.fillStyle = rand < 0.025 ? '#FDE047' : rand < 0.05 ? '#F472B6' : '#65B552';
        ctx.fillRect(tx * tile + 2 + ox, ty * tile + 3 + oy, 2, 2);
      }
    }
  }

  const mx0 = Math.max(0, x0 - 1);
  const my0 = Math.max(0, y0 - 1);
  const mx1 = Math.min(cols, x1 + 1);
  const my1 = Math.min(rows, y1 + 1);

  for (let ty = my0; ty < my1; ty++) {
    for (let tx = mx0; tx < mx1; tx++) {
      if (g.deco[ty * cols + tx] !== DECO.LAVOURA) continue;
      const px = tx * tile + ox;
      const py = ty * tile + oy;
      ctx.fillStyle = '#D97706';
      ctx.fillRect(px + 1, py + 2, 2, 4);
      ctx.fillRect(px + 5, py + 1, 2, 5);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(px + 1, py + 1, 2, 2);
      ctx.fillRect(px + 5, py, 2, 2);
    }
  }

  for (let ty = my0; ty < my1; ty++) {
    for (let tx = mx0; tx < mx1; tx++) {
      const d = g.deco[ty * cols + tx];
      if (d !== DECO.ARVORE && d !== DECO.PINHEIRO && d !== DECO.ARBUSTO) continue;
      const x = tx * tile + ox;
      const y = ty * tile + oy;
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(x - 2, y + 6, 12, 4);
      if (d === DECO.ARBUSTO) {
        ctx.fillStyle = '#2F6B2A';
        ctx.fillRect(x, y + 1, 8, 5);
        ctx.fillStyle = '#4C9A3F';
        ctx.fillRect(x + 1, y, 5, 3);
        ctx.fillStyle = '#E879A8';
        ctx.fillRect(x + 5, y + 1, 1, 1);
        continue;
      }
      ctx.fillStyle = '#5C3A21';
      ctx.fillRect(x + 2, y + 2, 4, 6);
      if (d === DECO.ARVORE) {
        ctx.fillStyle = '#1E4D2B';
        ctx.fillRect(x - 2, y - 5, 12, 9);
        ctx.fillStyle = '#2E7D32';
        ctx.fillRect(x - 1, y - 7, 10, 8);
        ctx.fillStyle = '#4CAF50';
        ctx.fillRect(x, y - 6, 6, 4);
      } else {
        ctx.fillStyle = '#14532D';
        ctx.fillRect(x - 2, y - 1, 12, 5);
        ctx.fillStyle = '#166534';
        ctx.fillRect(x, y - 5, 8, 5);
        ctx.fillStyle = '#22C55E';
        ctx.fillRect(x + 2, y - 8, 4, 4);
      }
    }
  }
}

/** Miniatura do mundo grande: um pixel por célula, com a cor média de cada terreno. */
function desenharMiniatura(g: GradeMundo): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = g.cols;
  off.height = g.rows;
  const ctx = off.getContext('2d')!;
  const img = ctx.createImageData(g.cols, g.rows);
  const cor: Record<number, [number, number, number]> = {
    [T.MAR_PROFUNDO]: [0x16, 0x3d, 0x5c],
    [T.AGUA_RASA]: [0x24, 0x5f, 0x87],
    [T.AREIA]: [0xd4, 0xb0, 0x6a],
    [T.GRAMA]: [0x49, 0x8e, 0x38],
    [T.FLORESTA]: [0x3b, 0x7a, 0x30],
    [T.MONTANHA]: [0x7a, 0x7c, 0x83],
    [T.PICO]: [0xcb, 0xd5, 0xe1],
  };
  for (let i = 0; i < g.terreno.length; i++) {
    const d = g.deco[i];
    let c = cor[g.terreno[i]] ?? [0, 0, 0];
    if (d === DECO.LAVOURA) c = [0x8a, 0x6a, 0x2a];
    else if (d === DECO.ARVORE || d === DECO.PINHEIRO) c = [0x2a, 0x6e, 0x30];
    const o = i * 4;
    img.data[o] = c[0];
    img.data[o + 1] = c[1];
    img.data[o + 2] = c[2];
    img.data[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return off;
}

/** Um bloco detalhado (BLOCO_CEL x BLOCO_CEL células) do mundo grande. */
function desenharBloco(g: GradeMundo, seed: number, bx: number, by: number): HTMLCanvasElement {
  const off = document.createElement('canvas');
  const x0 = bx * BLOCO_CEL;
  const y0 = by * BLOCO_CEL;
  const x1 = Math.min(g.cols, x0 + BLOCO_CEL);
  const y1 = Math.min(g.rows, y0 + BLOCO_CEL);
  off.width = (x1 - x0) * g.tile;
  off.height = (y1 - y0) * g.tile;
  const ctx = off.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    desenharRegiao(ctx, g, seed, x0, y0, x1, y1);
  }
  return off;
}

/** Prepara o terreno: um canvas único em mundos pequenos; miniatura + blocos sob demanda nos grandes. */
function desenharTerreno(
  g: GradeMundo,
  seed: number
): { canvas: HTMLCanvasElement | null; mini: HTMLCanvasElement | null; mapaTerra: MapaTerra | null } {
  const width = g.cols * g.tile;
  const height = g.rows * g.tile;
  if (width * height > AREA_MAX_CANVAS_UNICO) {
    return { canvas: null, mini: desenharMiniatura(g), mapaTerra: criarMapaTerraFirme(g) };
  }
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const ctx = off.getContext('2d');
  if (!ctx) return { canvas: off, mini: null, mapaTerra: null };
  ctx.imageSmoothingEnabled = false;
  desenharRegiao(ctx, g, seed, 0, 0, g.cols, g.rows);
  return { canvas: off, mini: null, mapaTerra: criarMapaTerraFirme(g) };
}

/** Desenha o terreno (já com a câmera aplicada em ctx). Mundo grande: miniatura e, de perto, os blocos visíveis. */
function desenharTerrenoNaTela(
  ctx: CanvasRenderingContext2D,
  c: CacheTerreno,
  g: GradeMundo,
  visao: { z: number; x: number; y: number },
  vw: number,
  vh: number
) {
  if (c.canvas) {
    ctx.drawImage(c.canvas, 0, 0);
    return;
  }
  const tile = g.tile;
  const pxCel = tile * visao.z;
  ctx.imageSmoothingEnabled = pxCel < 2.5;
  ctx.drawImage(c.mini!, 0, 0, g.cols * tile, g.rows * tile);
  ctx.imageSmoothingEnabled = false;
  if (pxCel < PX_CEL_DETALHE) return;
  const lado = BLOCO_CEL * tile;
  const bx0 = Math.max(0, Math.floor(-visao.x / visao.z / lado));
  const by0 = Math.max(0, Math.floor(-visao.y / visao.z / lado));
  const bx1 = Math.min(Math.ceil(g.cols / BLOCO_CEL) - 1, Math.floor((vw - visao.x) / visao.z / lado));
  const by1 = Math.min(Math.ceil(g.rows / BLOCO_CEL) - 1, Math.floor((vh - visao.y) / visao.z / lado));
  const colsB = Math.ceil(g.cols / BLOCO_CEL);
  let orcamento = 8; // blocos novos por quadro: o resto aparece no quadro seguinte
  for (let by = by0; by <= by1; by++) {
    for (let bx = bx0; bx <= bx1; bx++) {
      const k = by * colsB + bx;
      let bloco = c.blocos.get(k);
      if (bloco) {
        // usado agora: vai para o fim da fila de saída
        c.blocos.delete(k);
        c.blocos.set(k, bloco);
      } else if (orcamento > 0) {
        orcamento--;
        bloco = desenharBloco(g, c.seed, bx, by);
        c.blocos.set(k, bloco);
        while (c.blocos.size > BLOCOS_MAX) {
          const antigo = c.blocos.keys().next().value as number;
          c.blocos.delete(antigo);
        }
      }
      if (bloco) ctx.drawImage(bloco, bx * lado, by * lado);
    }
  }
}


/**
 * Estradas: a rede que liga as sedes das empresas e os bairros (traçada pelo terreno no motor).
 * Trecho por onde passam poucas ligações é estrada de terra estreita; tronco por onde passam muitas é largo.
 * Com investimento em infraestrutura o Estado pavimenta, começando pelos troncos; o asfalto não some.
 */
function construirEstradas(
  largura: number,
  altura: number,
  rede: RedeEstradas,
  grade: GradeMundo,
  infraPct: number,
  pavimentado: Uint8Array
): HTMLCanvasElement {
  // Mundos grandes: as estradas ficam num canvas menor, esticado na hora de desenhar
  const rs = Math.min(1, 3000 / largura);
  const off = document.createElement('canvas');
  off.width = Math.max(1, Math.round(largura * rs));
  off.height = Math.max(1, Math.round(altura * rs));
  const ctx = off.getContext('2d');
  if (!ctx) return off;
  ctx.scale(rs, rs);
  const cw = largura / rede.cols;
  const ch = altura / rede.rows;
  const escala = Math.max(0.6, Math.min(1.6, largura / 1400));
  const pos = new Int32Array(rede.cols * rede.rows).fill(-1);
  rede.cel.forEach((c, i) => (pos[c] = i));
  const niveis = [...rede.nivel].sort((a, b) => a - b);
  const ref = Math.max(2, niveis.length > 0 ? niveis[Math.floor(niveis.length * 0.97)] : 2);
  const larg = (n: number) => (1.6 + 4.2 * Math.pow(Math.min(1.2, n / ref), 0.7)) * escala;
  // 15% de infraestrutura asfalta só os troncos; 60% asfalta tudo
  const fracPav = Math.max(0, Math.min(1, (infraPct - 10) / 50));
  if (fracPav > 0 && niveis.length > 0) {
    const limitePav = niveis[Math.min(niveis.length - 1, Math.floor(niveis.length * (1 - fracPav)))];
    rede.cel.forEach((c, i) => {
      if (rede.nivel[i] >= limitePav) pavimentado[c] = 1;
    });
  }
  const pav = (c: number) => fracPav > 0 && pavimentado[c] === 1;
  // ponte: trecho de estrada sobre a água
  const agua = (c: number) => ehAguaEm(grade, ((c % rede.cols) + 0.5) / rede.cols, (((c / rede.cols) | 0) + 0.5) / rede.rows);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const viz = [
    [1, 0],
    [0, 1],
    [1, 1],
    [1, -1],
  ];
  // Passadas: borda (acostamento), piso (terra batida, asfalto ou ponte de madeira) e faixa central do asfalto largo
  for (let passada = 0; passada < 3; passada++) {
    rede.cel.forEach((c, i) => {
      const gx = c % rede.cols;
      const gy = (c / rede.cols) | 0;
      const px = (gx + 0.5) * cw;
      const py = (gy + 0.5) * ch;
      const asfalto = pav(c);
      const ponte = agua(c);
      const w = asfalto ? Math.max(3.2 * escala, larg(rede.nivel[i])) : larg(rede.nivel[i]);
      if (passada === 2 && (!asfalto || w < 4.5 * escala || ponte)) return;
      const cor = ponte ? '#8B5A2B' : asfalto ? '#4B5563' : w < 2.6 * escala ? '#A0825A' : '#9C8560';
      ctx.strokeStyle = passada === 0 ? (ponte ? '#3F2A14' : asfalto ? '#1F2937' : 'rgba(94,69,40,0.85)') : passada === 2 ? 'rgba(250,204,21,0.7)' : cor;
      ctx.fillStyle = ctx.strokeStyle;
      let ligou = false;
      for (const [dx, dy] of viz) {
        const nx = gx + dx;
        const ny = gy + dy;
        if (nx < 0 || ny < 0 || nx >= rede.cols || ny >= rede.rows) continue;
        const j = pos[ny * rede.cols + nx];
        if (j < 0) continue;
        // diagonal só quando não há o caminho reto equivalente (evita "escadinha" dupla)
        if (dx !== 0 && dy !== 0 && (pos[gy * rede.cols + nx] >= 0 || pos[ny * rede.cols + gx] >= 0)) continue;
        const c2 = rede.cel[j];
        if (passada === 2 && !pav(c2)) continue;
        const w2 = pav(c2) ? Math.max(3.2 * escala, larg(rede.nivel[j])) : larg(rede.nivel[j]);
        const lw = (w + w2) / 2;
        ctx.lineWidth = passada === 0 ? lw + 2 * escala : passada === 2 ? 0.6 * escala : lw;
        if (passada === 2) ctx.setLineDash([2 * escala, 3 * escala]);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo((nx + 0.5) * cw, (ny + 0.5) * ch);
        ctx.stroke();
        if (passada === 2) ctx.setLineDash([]);
        ligou = true;
      }
      if (!ligou && passada !== 2) {
        ctx.beginPath();
        ctx.arc(px, py, (passada === 0 ? w + 2 * escala : w) / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }
  return off;
}

/** Lavoura em fileiras: verde quando nova, dourada quando madura (maturidade 0..1 = quanto há de colheita em estoque). */
function drawLavoura(
  ctx: CanvasRenderingContext2D,
  lx: number,
  ly: number,
  w: number,
  h: number,
  maturidade: number
) {
  const m = Math.max(0, Math.min(1, maturidade));
  const x = Math.floor(lx);
  const y = Math.floor(ly);
  ctx.fillStyle = '#5B3A1E';
  ctx.fillRect(x, y, w, h);
  const verde = [74, 222, 128];
  const ouro = [234, 179, 8];
  const cor = verde.map((v, i) => Math.round(v + (ouro[i] - v) * m));
  const altura = 2 + Math.round(m * 3);
  for (let fx = x + 2; fx < x + w - 1; fx += 3) {
    for (let fy = y + 3; fy < y + h - 1; fy += 4) {
      ctx.fillStyle = `rgb(${cor[0]},${cor[1]},${cor[2]})`;
      ctx.fillRect(fx, fy - altura + 2, 2, altura);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(fx, fy + 2, 2, 1);
    }
  }
  // cerca
  ctx.fillStyle = '#92400E';
  ctx.fillRect(x - 1, y - 1, w + 2, 1);
  ctx.fillRect(x - 1, y + h, w + 2, 1);
  ctx.fillRect(x - 1, y - 1, 1, h + 2);
  ctx.fillRect(x + w, y - 1, 1, h + 2);
}

/** Barquinho de pesca com vela, balançando na água. O pescador é desenhado por cima, em pé nele. */
function drawPixelBarco(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  time: number,
  viradoDireita: boolean,
  semente: number
) {
  const x = Math.floor(bx);
  const bob = Math.round(Math.sin(time / 520 + semente) * 1);
  const y = Math.floor(by) + bob;
  // marola
  ctx.fillStyle = Math.floor(time / 400 + semente) % 2 === 0 ? 'rgba(224,242,254,0.5)' : 'rgba(224,242,254,0.28)';
  ctx.fillRect(x - 12, y + 5, 24, 1);
  ctx.fillRect(x - 8, y + 7, 16, 1);
  // casco
  ctx.fillStyle = '#431407';
  ctx.fillRect(x - 8, y + 3, 16, 2);
  ctx.fillStyle = '#7C2D12';
  ctx.fillRect(x - 10, y - 1, 20, 4);
  ctx.fillStyle = '#B45309';
  ctx.fillRect(x - 10, y - 1, 20, 1);
  // mastro e vela
  const sinal = viradoDireita ? 1 : -1;
  ctx.fillStyle = '#451A03';
  ctx.fillRect(x + sinal * 2 - 1, y - 16, 1, 16);
  ctx.fillStyle = '#F8FAFC';
  for (let i = 0; i < 9; i++) {
    const larg = 8 - i;
    ctx.fillRect(viradoDireita ? x + sinal * 2 : x + sinal * 2 - larg, y - 16 + i, larg, 1);
  }
}

const COR_CARGA: Record<string, string> = {
  graos: '#FACC15',
  peixe: '#38BDF8',
  minerio: '#78716C',
  madeira: '#92400E',
  comida: '#F97316',
  bens: '#A78BFA',
  combustivel: '#1F2937',
};

/** Carro de passeio visto de lado, pintado com a cor da roupa do dono. */
/** Cor própria do carro de cada mob (estável: sai do id), saturada para destacar no mapa. */
const CORES_CARRO = ['#DC2626', '#2563EB', '#16A34A', '#F59E0B', '#7C3AED', '#0891B2', '#DB2777', '#EA580C', '#E5E7EB', '#1F2937', '#65A30D', '#B91C1C', '#0EA5E9', '#A16207'];
function corDoCarro(id: number): string {
  return CORES_CARRO[Math.abs(Math.imul(id + 7, 2654435761)) % CORES_CARRO.length];
}

/** Carro visto de lado. Com `motorista`, a cabeça do mob aparece na janela da frente (pele e cabelo dele). */
function drawPixelCarro(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  direita: boolean,
  cor: string,
  destaque: boolean,
  motorista?: { pele: string; cabelo: string }
) {
  const x = Math.floor(cx);
  const y = Math.floor(cy);
  ctx.fillStyle = 'rgba(15,23,42,0.35)';
  ctx.fillRect(x - 7, y + 3, 14, 2);
  ctx.fillStyle = cor;
  ctx.fillRect(x - 7, y - 2, 14, 4);
  ctx.fillRect(direita ? x - 4 : x - 3, y - 6, 7, 4);
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(direita ? x + 1 : x - 3, y - 5, 2, 3);
  ctx.fillRect(direita ? x - 3 : x + 1, y - 5, 2, 3);
  if (motorista) {
    // cabeça do motorista na janela da frente: cabelo em cima, rosto embaixo
    const jx = direita ? x + 1 : x - 3;
    ctx.fillStyle = motorista.pele;
    ctx.fillRect(jx, y - 4, 2, 2);
    ctx.fillStyle = motorista.cabelo;
    ctx.fillRect(jx, y - 5, 2, 1);
  }
  // friso escuro na base da carroceria
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(x - 7, y + 1, 14, 1);
  ctx.fillStyle = '#FEF9C3';
  ctx.fillRect(direita ? x + 6 : x - 7, y - 1, 1, 1);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(x - 5, y + 2, 3, 2);
  ctx.fillRect(x + 2, y + 2, 3, 2);
  if (destaque) {
    ctx.save();
    ctx.strokeStyle = 'rgba(125,211,252,0.9)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 2]);
    ctx.strokeRect(x - 10, y - 9, 20, 15);
    ctx.restore();
  }
}

/** Lotação (van) vista de lado: carroceria amarela com janelas; cabeças nas janelas = passageiros. */
function drawPixelVan(ctx: CanvasRenderingContext2D, cx: number, cy: number, direita: boolean, passageiros: number, destaque: boolean) {
  const x = Math.floor(cx);
  const y = Math.floor(cy);
  ctx.fillStyle = 'rgba(15,23,42,0.35)';
  ctx.fillRect(x - 9, y + 3, 18, 2);
  ctx.fillStyle = '#EAB308';
  ctx.fillRect(x - 9, y - 7, 18, 9);
  ctx.fillStyle = '#A16207';
  ctx.fillRect(x - 9, y, 18, 2);
  // janelas
  for (let i = 0; i < 4; i++) {
    const wx = direita ? x - 8 + i * 4 : x + 5 - i * 4;
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(wx, y - 5, 3, 3);
    if (i < Math.ceil(passageiros / 2.5)) {
      ctx.fillStyle = '#7C2D12';
      ctx.fillRect(wx + 1, y - 4, 1, 2);
    }
  }
  // para-brisa
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(direita ? x + 7 : x - 9, y - 6, 2, 4);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(x - 7, y + 2, 3, 2);
  ctx.fillRect(x + 4, y + 2, 3, 2);
  if (destaque) {
    ctx.save();
    ctx.strokeStyle = 'rgba(125,211,252,0.9)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 2]);
    ctx.strokeRect(x - 12, y - 11, 24, 17);
    ctx.restore();
  }
}

/** Caminhão de frete visto de lado: cabine, carroceria com a cor da carga (vazia na volta). */
function drawPixelCaminhao(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  direita: boolean,
  carga: string | null,
  destaque: boolean,
  corCabine = '#DC2626'
) {
  const x = Math.floor(cx);
  const y = Math.floor(cy);
  const s = direita ? 1 : -1;
  // sombra
  ctx.fillStyle = 'rgba(15,23,42,0.35)';
  ctx.fillRect(x - 9, y + 3, 18, 2);
  // carroceria (atrás da cabine)
  ctx.fillStyle = '#475569';
  ctx.fillRect(direita ? x - 9 : x - 1, y - 5, 10, 7);
  if (carga) {
    ctx.fillStyle = COR_CARGA[carga] ?? '#E2E8F0';
    ctx.fillRect(direita ? x - 8 : x, y - 7, 8, 4);
  }
  // cabine
  ctx.fillStyle = corCabine;
  ctx.fillRect(direita ? x + 1 : x - 7, y - 6, 6, 8);
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(direita ? x + 4 : x - 7, y - 5, 3, 3);
  // rodas
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(x - 7 * s - 1, y + 2, 3, 2);
  ctx.fillRect(x + 4 * s - 1, y + 2, 3, 2);
  if (destaque) {
    ctx.save();
    ctx.strokeStyle = 'rgba(125,211,252,0.9)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 2]);
    ctx.strokeRect(x - 12, y - 11, 24, 17);
    ctx.restore();
  }
}

/** Porto: cais de madeira entrando no mar, armazém, caixas de peixe e um barco atracado. */
function drawPixelPorto(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  rumoX: number,
  rumoY: number,
  time: number
) {
  ctx.save();
  ctx.translate(Math.floor(px), Math.floor(py));
  // o cais sai para o mar: gira o desenho em múltiplos de 90 graus
  const ang = Math.abs(rumoX) >= Math.abs(rumoY) ? (rumoX >= 0 ? 0 : Math.PI) : rumoY >= 0 ? Math.PI / 2 : -Math.PI / 2;
  ctx.rotate(ang);
  // sombra na água
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(-2, 5, 34, 4);
  // tábuas do cais
  ctx.fillStyle = '#78350F';
  ctx.fillRect(-4, -4, 34, 8);
  ctx.fillStyle = '#A16207';
  for (let i = -3; i < 30; i += 4) ctx.fillRect(i, -3, 3, 6);
  // estacas
  ctx.fillStyle = '#451A03';
  for (let i = 0; i <= 28; i += 9) {
    ctx.fillRect(i, -5, 2, 2);
    ctx.fillRect(i, 4, 2, 2);
  }
  // armazém, no lado da terra
  ctx.fillStyle = '#64748B';
  ctx.fillRect(-20, -9, 17, 14);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(-19, -8, 15, 12);
  ctx.fillStyle = '#1D4ED8';
  ctx.fillRect(-21, -12, 19, 5);
  ctx.fillStyle = '#3B82F6';
  ctx.fillRect(-19, -14, 15, 3);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(-14, -2, 5, 6);
  // caixas de peixe no cais
  ctx.fillStyle = '#0891B2';
  ctx.fillRect(6, -3, 5, 4);
  ctx.fillRect(12, -2, 4, 3);
  ctx.fillStyle = '#A5F3FC';
  ctx.fillRect(7, -2, 3, 1);
  // bandeira
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(25, -12, 1, 9);
  ctx.fillStyle = Math.floor(time / 450) % 2 === 0 ? '#EF4444' : '#DC2626';
  ctx.fillRect(26, -12, 5, 3);
  ctx.restore();
}

function drawPixelCompany(
  ctx: CanvasRenderingContext2D,
  ex: number,
  ey: number,
  emp: Empresa,
  time: number
) {
  const x = Math.floor(ex);
  const y = Math.floor(ey);

  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.fillRect(x - 15, y + 7, 30, 5);

  if (emp.setor === 'fazenda_avancada') {
    // Fazenda grande (agronegócio): lavouras largas dos dois lados, trator e silo duplo.
    // A colheita amadurece conforme o estoque de grão da fazenda.
    const colheita = emp.estoqueProduto / 54;
    drawLavoura(ctx, x + 20, y - 8, 34, 20, colheita);
    drawLavoura(ctx, x - 52, y - 8, 34, 20, colheita);
    const tx = Math.floor((time / 90) % 30);
    ctx.fillStyle = '#16A34A';
    ctx.fillRect(x + 22 + tx, y - 12, 7, 4);
    ctx.fillStyle = '#14532D';
    ctx.fillRect(x + 22 + tx, y - 8, 2, 2);
    ctx.fillRect(x + 27 + tx, y - 8, 2, 2);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x + 15, y - 10, 5, 17);
    // Barn + Grain Silo (Elo 1)
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(x - 12, y - 6, 18, 13);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(x - 13, y - 10, 20, 5);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(x - 6, y, 6, 7);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x + 7, y - 12, 7, 19);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(x + 8, y - 14, 5, 3);
  } else if (emp.setor === 'padaria') {
    // Bakery & Mill (Elo 2)
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x + 6, y - 17, 4, 9);
    const puff = Math.floor((time / 380 + x) % 4);
    ctx.fillStyle = 'rgba(254,243,199,0.55)';
    ctx.fillRect(x + 6 + puff, y - 20 - puff, 3, 2);

    ctx.fillStyle = '#B45309';
    ctx.fillRect(x - 12, y - 8, 24, 15);
    ctx.fillStyle = '#D97706';
    ctx.fillRect(x - 13, y - 12, 26, 5);
    // Glowing stone oven window + golden wheat sign
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(x - 9, y - 3, 6, 5);
    ctx.fillStyle = '#F97316';
    ctx.fillRect(x - 8, y - 2, 4, 3);
    ctx.fillStyle = '#451A03';
    ctx.fillRect(x + 1, y - 1, 6, 8);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x - 3, y - 10, 6, 2);
  } else if (emp.setor === 'mercado') {
    // Retail Store / Mercado (Elo 3)
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x - 13, y - 8, 26, 15);
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(x - 12, y - 7, 24, 13);
    // Striped Market Awning
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#0EA5E9' : '#F8FAFC';
      ctx.fillRect(x - 14 + i * 5, y - 13, 5, 5);
    }
    // Shop counter & wooden food crates
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x - 10, y + 1, 20, 5);
    if (emp.estoqueProduto > 0) {
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(x - 8, y - 2, 5, 3);
      ctx.fillStyle = '#10B981';
      ctx.fillRect(x - 1, y - 2, 5, 3);
    }
    if (emp.estoqueBens > 0) {
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(x + 5, y - 2, 4, 3);
    }
    // Tiny shelf stock bar above awning
    const fillRatio = Math.min(1, emp.estoqueProduto / 18);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(x - 11, y - 17, 22, 3);
    ctx.fillStyle = fillRatio > 0.65 ? '#F59E0B' : fillRatio > 0.15 ? '#10B981' : '#F43F5E';
    ctx.fillRect(x - 10, y - 16, Math.round(20 * fillRatio), 1);
  } else if (emp.setor === 'mina') {
    // Mina (Elo 1): encosta de pedra, túnel escorado, trilhos com vagoneta e monte de minério
    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 14, y - 13, 28, 19);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(x - 11, y - 16, 22, 6);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x - 6, y - 18, 12, 3);
    // entrada do túnel escorada em madeira
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x - 7, y - 6, 12, 12);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x - 8, y - 8, 14, 2);
    ctx.fillRect(x - 8, y - 6, 2, 12);
    ctx.fillRect(x + 4, y - 6, 2, 12);
    // trilhos e vagoneta animada
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x - 5, y + 6, 18, 1);
    const shift = Math.floor((time / 500 + x) % 3);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 2 + shift, y + 1, 7, 5);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(x + 3 + shift, y, 5, 2);
    // monte de minério à esquerda
    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 17, y + 1, 7, 5);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(x - 15, y + 2, 2, 2);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x - 13, y + 3, 2, 1);
  } else if (emp.setor === 'madeireira') {
    // Madeireira (Elo 1): serraria aberta, toras empilhadas, serra girando e pinheiros
    ctx.fillStyle = '#14532D';
    ctx.fillRect(x - 17, y - 14, 5, 11);
    ctx.fillRect(x + 12, y - 15, 5, 12);
    ctx.fillStyle = '#166534';
    ctx.fillRect(x - 16, y - 17, 3, 4);
    ctx.fillRect(x + 13, y - 18, 3, 4);
    // galpão de madeira
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x - 12, y - 7, 24, 14);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(x - 13, y - 11, 26, 4);
    ctx.fillStyle = '#451A03';
    ctx.fillRect(x - 9, y - 2, 9, 9);
    // disco de serra metálico piscando
    ctx.fillStyle = Math.floor(time / 180) % 2 === 0 ? '#E2E8F0' : '#94A3B8';
    ctx.fillRect(x - 6, y, 4, 4);
    // pilha de toras com miolo claro
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3 - row; col++) {
        const tx = x + 3 + col * 4 + row * 2;
        const ty = y + 3 - row * 4;
        ctx.fillStyle = '#78350F';
        ctx.fillRect(tx, ty, 3, 3);
        ctx.fillStyle = '#FDE68A';
        ctx.fillRect(tx + 1, ty + 1, 1, 1);
      }
    }
  } else if (emp.setor === 'fabrica') {
    // Brick Factory + Smokestacks (Elo 2)
    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 10, y - 18, 4, 10);
    ctx.fillRect(x + 3, y - 20, 4, 12);
    const puff = Math.floor((time / 350 + x) % 4);
    ctx.fillStyle = 'rgba(203,213,225,0.55)';
    ctx.fillRect(x - 10 + puff, y - 22 - puff, 4, 3);
    ctx.fillRect(x + 3 + puff, y - 24 - puff, 4, 3);

    ctx.fillStyle = '#7C2D12';
    ctx.fillRect(x - 13, y - 8, 26, 15);
    ctx.fillStyle = '#9A3412';
    ctx.fillRect(x - 12, y - 7, 24, 12);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 13, y - 11, 26, 4);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(x - 9, y - 3, 4, 4);
    ctx.fillRect(x - 2, y - 3, 4, 4);
    ctx.fillRect(x + 5, y - 3, 4, 4);
  } else if (emp.setor === 'marcenaria') {
    // Marcenaria (Elo 2): oficina de madeira com telhado verde-azulado, tábuas e móvel na vitrine
    ctx.fillStyle = '#92400E';
    ctx.fillRect(x - 13, y - 8, 26, 15);
    ctx.fillStyle = '#B45309';
    ctx.fillRect(x - 12, y - 7, 24, 12);
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(x - 14, y - 12, 28, 5);
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(x - 9, y - 4, 6, 4);
    ctx.fillStyle = '#451A03';
    ctx.fillRect(x - 1, y, 5, 7);
    // tábuas empilhadas e mesa de madeira pronta
    ctx.fillStyle = '#D97706';
    ctx.fillRect(x + 6, y - 2, 7, 2);
    ctx.fillRect(x + 6, y + 1, 7, 2);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x + 7, y + 3, 1, 3);
    ctx.fillRect(x + 11, y + 3, 1, 3);
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(x - 16, y, 3, 6);
  } else if (emp.setor === 'construtora') {
    // Canteiro de obras: galpão, andaime e guindaste
    ctx.fillStyle = '#A16207';
    ctx.fillRect(x - 12, y - 6, 24, 13);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x - 13, y - 9, 26, 3);
    ctx.fillStyle = '#1F2937';
    ctx.fillRect(x - 4, y + 1, 6, 6);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(x + 8, y - 22, 2, 16);
    ctx.fillRect(x - 2, y - 22, 14, 2);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 1, y - 20, 1, 5);
  } else if (emp.setor === 'restaurante') {
    // Restaurante: fachada vermelha, toldo listrado, mesas e fumaça da cozinha
    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(x - 12, y - 8, 24, 15);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#DC2626' : '#FEF2F2';
      ctx.fillRect(x - 13 + i * 5.2, y - 12, 5.2, 4);
    }
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(x - 9, y - 4, 5, 4);
    ctx.fillRect(x + 4, y - 4, 5, 4);
    ctx.fillStyle = '#451A03';
    ctx.fillRect(x - 2, y + 1, 4, 6);
    ctx.fillStyle = 'rgba(226,232,240,0.5)';
    const fum = Math.floor((time / 400 + x) % 3);
    ctx.fillRect(x + 7, y - 17 - fum, 3, 3);
  } else if (emp.setor === 'posto') {
    // Posto: cobertura vermelha sobre duas bombas, lojinha atrás e placa de preço
    ctx.fillStyle = '#E5E7EB';
    ctx.fillRect(x - 13, y - 6, 12, 12);
    ctx.fillStyle = '#93C5FD';
    ctx.fillRect(x - 11, y - 3, 4, 3);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 6, y + 1, 2, 5);
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(x - 2, y - 14, 18, 3);
    ctx.fillStyle = '#9CA3AF';
    ctx.fillRect(x, y - 11, 1, 16);
    ctx.fillRect(x + 13, y - 11, 1, 16);
    ctx.fillStyle = '#16A34A';
    ctx.fillRect(x + 3, y - 2, 3, 6);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x + 8, y - 2, 3, 6);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x + 3, y - 1, 3, 1);
    ctx.fillRect(x + 8, y - 1, 3, 1);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x + 16, y - 10, 1, 14);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(x + 14, y - 13, 6, 4);
  } else if (emp.setor === 'usina') {
    // Usina termelétrica: galpão de concreto, duas chaminés soltando fumaça e um poste com fios
    ctx.fillStyle = '#9CA3AF';
    ctx.fillRect(x - 14, y - 8, 28, 15);
    ctx.fillStyle = '#6B7280';
    ctx.fillRect(x - 15, y - 11, 30, 4);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 10, y - 24, 4, 14);
    ctx.fillRect(x - 3, y - 20, 4, 10);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(x - 10, y - 24, 4, 2);
    ctx.fillRect(x - 3, y - 20, 4, 2);
    const fum = Math.floor((time / 350 + x) % 4);
    ctx.fillStyle = 'rgba(203,213,225,0.55)';
    ctx.fillRect(x - 11 + fum, y - 29 - fum, 4, 3);
    ctx.fillRect(x - 4 + ((fum + 2) % 4), y - 25 - ((fum + 2) % 4), 4, 3);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x + 4, y - 4, 7, 7);
    ctx.fillStyle = '#1F2937';
    ctx.fillRect(x + 6, y - 3, 2, 3);
    ctx.fillRect(x + 7, y - 1, 2, 3);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x + 13, y - 16, 1, 16);
    ctx.fillRect(x + 11, y - 15, 5, 1);
  } else if (emp.setor === 'transportadora') {
    // Transportadora: galpão-garagem com portão de enrolar e um caminhão estacionado
    ctx.fillStyle = '#64748B';
    ctx.fillRect(x - 14, y - 8, 28, 15);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 15, y - 11, 30, 4);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(x - 11, y - 4, 10, 11);
    ctx.fillStyle = '#94A3B8';
    for (let i = 0; i < 4; i++) ctx.fillRect(x - 11, y - 3 + i * 3, 10, 1);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x + 1, y - 7, 11, 2);
    drawPixelCaminhao(ctx, x + 7, y + 4, false, null, false);
  } else if (emp.setor === 'concessionaria') {
    // Concessionária: vitrine envidraçada, faixa azul com bandeirinhas e um carro novo no pátio
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(x - 15, y - 8, 22, 15);
    ctx.fillStyle = '#1D4ED8';
    ctx.fillRect(x - 16, y - 12, 24, 4);
    ctx.fillStyle = '#93C5FD';
    ctx.fillRect(x - 13, y - 5, 18, 7);
    ctx.fillStyle = '#E2E8F0';
    for (let i = 0; i < 3; i++) ctx.fillRect(x - 8 + i * 6, y - 5, 1, 7);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 5, y + 3, 4, 4);
    // bandeirinhas tremulando
    const tremula = Math.floor(time / 250) % 2;
    const cores = ['#DC2626', '#FACC15', '#16A34A', '#2563EB'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = cores[i];
      ctx.fillRect(x - 14 + i * 6, y - 15 + ((i + tremula) % 2), 3, 2);
    }
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x + 12, y - 14, 1, 20);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x + 9, y - 15, 7, 3);
    drawPixelCarro(ctx, x + 13, y + 5, false, '#DC2626', false);
  } else if (emp.setor === 'exportadora') {
    // Exportadora: armazém de cais com contêineres empilhados e um guindaste
    ctx.fillStyle = '#A8A29E';
    ctx.fillRect(x - 15, y - 6, 16, 13);
    ctx.fillStyle = '#57534E';
    ctx.fillRect(x - 16, y - 9, 18, 3);
    ctx.fillStyle = '#44403C';
    ctx.fillRect(x - 10, y, 6, 7);
    const conts = ['#EA580C', '#2563EB', '#16A34A', '#DC2626'];
    ctx.fillStyle = conts[0];
    ctx.fillRect(x + 3, y + 1, 9, 5);
    ctx.fillStyle = conts[1];
    ctx.fillRect(x + 3, y - 4, 9, 5);
    ctx.fillStyle = conts[2];
    ctx.fillRect(x + 12, y + 1, 5, 5);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (let i = 0; i < 3; i++) ctx.fillRect(x + 5 + i * 3, y - 4, 1, 10);
    // guindaste: torre, lança e o gancho subindo e descendo
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x + 15, y - 20, 2, 20);
    ctx.fillRect(x + 4, y - 20, 13, 2);
    const gancho = Math.floor((time / 300) % 6);
    ctx.fillStyle = '#1F2937';
    ctx.fillRect(x + 7, y - 18, 1, 3 + gancho);
    ctx.fillStyle = conts[3];
    ctx.fillRect(x + 5, y - 15 + gancho, 5, 3);
  } else if (emp.setor === 'clinica') {
    // Clínica Médica privada: prédio branco limpo com telhado verde-água e cruz vermelha
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(x - 13, y - 9, 26, 16);
    ctx.fillStyle = '#0D9488';
    ctx.fillRect(x - 14, y - 13, 28, 4);
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(x - 10, y - 16, 20, 3);
    // Cruz médica no topo/fachada
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(x - 1, y - 8, 3, 7);
    ctx.fillRect(x - 3, y - 6, 7, 3);
    // Janelas e porta
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(x - 10, y - 5, 4, 4);
    ctx.fillRect(x + 6, y - 5, 4, 4);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 2, y + 1, 5, 6);
  } else if (emp.setor === 'vigilancia') {
    // Vigilância Privada: guarita/central escura com faixa âmbar, escudo e giroflex discreto
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x - 12, y - 9, 24, 16);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x - 13, y - 13, 26, 4);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(x - 12, y - 9, 24, 2);
    // Escudo de segurança na fachada
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(x - 3, y - 6, 6, 5);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x - 1, y - 5, 2, 3);
    // Luz de ronda no telhado
    ctx.fillStyle = Math.floor(time / 280) % 2 === 0 ? '#38BDF8' : '#F59E0B';
    ctx.fillRect(x - 1, y - 15, 3, 2);
    ctx.fillStyle = '#020617';
    ctx.fillRect(x - 2, y + 1, 5, 6);
  } else if (emp.setor === 'servicos') {
    // Prestadora: sobrado com placa e poste de barbearia
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(x - 12, y - 8, 24, 15);
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(x - 13, y - 12, 26, 5);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(x - 6, y - 11, 12, 3);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 3, y, 6, 7);
    ctx.fillStyle = (Math.floor(time / 300) % 2 === 0) ? '#DC2626' : '#2563EB';
    ctx.fillRect(x + 8, y - 6, 2, 8);
  } else {
    // Luxury Guild / Corporation Hall (Purple & Gold)
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(x - 14, y - 8, 28, 15);
    ctx.fillStyle = '#6D28D9';
    ctx.fillRect(x - 15, y - 14, 30, 7);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x - 14, y - 8, 28, 2);
    ctx.fillRect(x - 2, y - 17, 4, 3);
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(x - 10, y - 4, 4, 4);
    ctx.fillRect(x + 6, y - 4, 4, 4);
    ctx.fillStyle = '#1E1B4B';
    ctx.fillRect(x - 3, y, 6, 7);
  }
}

function drawPixelHouse(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  nivel: NivelCasa,
  tier: TierSocial,
  profissao: Profissao,
  time: number
) {
  const x = Math.floor(hx);
  const y = Math.floor(hy);

  // A casa é desenhada como ela é: mansão só quem de fato tem uma (o tier não "promove" a fachada)
  void tier;
  const effectiveLevel: NivelCasa = nivel;

  if (effectiveLevel === 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fillRect(x - 6, y + 2, 12, 3);
    ctx.fillStyle = profissao === 'fazendeiro' ? '#A3A375' : '#B89B72';
    ctx.fillRect(x - 5, y - 2, 10, 5);
    ctx.fillStyle = profissao === 'fazendeiro' ? '#C2C293' : '#D4B98C';
    ctx.fillRect(x - 3, y - 5, 6, 3);
    ctx.fillStyle = '#292524';
    ctx.fillRect(x - 1, y, 2, 3);
    return;
  }

  if (effectiveLevel === 1) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x - 8, y + 4, 16, 4);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x - 7, y - 2, 14, 7);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(x - 6, y - 1, 12, 5);
    ctx.fillStyle = profissao === 'fazendeiro' ? '#A16207' : '#9A3412';
    ctx.fillRect(x - 8, y - 6, 16, 4);
    ctx.fillStyle = profissao === 'fazendeiro' ? '#CA8A04' : '#C2410C';
    ctx.fillRect(x - 6, y - 8, 12, 3);
    ctx.fillStyle = '#292524';
    ctx.fillRect(x - 1, y + 1, 3, 4);
    ctx.fillStyle = '#FCD34D';
    ctx.fillRect(x - 5, y, 2, 2);
    return;
  }

  if (effectiveLevel === 2) {
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fillRect(x - 10, y + 5, 20, 4);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(x + 4, y - 13, 3, 5);
    const puff = Math.floor((time / 450 + x) % 3);
    ctx.fillStyle = 'rgba(226,232,240,0.45)';
    ctx.fillRect(x + 4 + puff, y - 16 - puff, 2, 2);

    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x - 9, y - 3, 18, 9);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(x - 8, y - 2, 16, 7);
    ctx.fillStyle = tier === 'Elite' ? '#0369A1' : '#991B1B';
    ctx.fillRect(x - 10, y - 8, 20, 5);
    ctx.fillStyle = tier === 'Elite' ? '#0EA5E9' : '#DC2626';
    ctx.fillRect(x - 8, y - 11, 16, 3);
    ctx.fillStyle = '#451A03';
    ctx.fillRect(x - 2, y + 1, 4, 5);
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(x - 7, y, 3, 3);
    ctx.fillRect(x + 4, y, 3, 3);
    return;
  }

  // Nivel 3 / Magnatas Palacete
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.fillRect(x - 13, y + 6, 26, 5);
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 6, y - 18, 4, 6);
  const puff = Math.floor((time / 400 + y) % 4);
  ctx.fillStyle = 'rgba(241,245,249,0.5)';
  ctx.fillRect(x + 6 + puff, y - 21 - puff, 3, 2);

  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(x - 12, y - 7, 24, 14);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(x - 11, y - 6, 22, 12);
  ctx.fillStyle = tier === 'Magnatas' ? '#B45309' : '#1E3A8A';
  ctx.fillRect(x - 13, y - 12, 26, 6);
  ctx.fillStyle = tier === 'Magnatas' ? '#F59E0B' : '#2563EB';
  ctx.fillRect(x - 10, y - 15, 20, 4);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(x - 12, y - 7, 24, 1);

  ctx.fillStyle = '#78350F';
  ctx.fillRect(x - 2, y + 1, 5, 6);
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(x - 9, y - 4, 3, 3);
  ctx.fillRect(x - 2, y - 4, 4, 3);
  ctx.fillRect(x + 6, y - 4, 3, 3);
  ctx.fillRect(x - 9, y + 1, 3, 3);
  ctx.fillRect(x + 6, y + 1, 3, 3);
}

/** Ícone pequeno de um bem de capital pronto, ao lado da empresa. */
function drawBemCapital(ctx: CanvasRenderingContext2D, hx: number, hy: number, tipo: TipoCapitalId, time: number) {
  const x = Math.floor(hx);
  const y = Math.floor(hy);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x - 4, y + 3, 9, 2);
  if (tipo === 'moinho') {
    ctx.fillStyle = '#E7E5E4';
    ctx.fillRect(x - 2, y - 7, 5, 10);
    ctx.fillStyle = '#78350F';
    const a = (time / 600) % (Math.PI * 2);
    for (let k = 0; k < 4; k++) {
      const ang = a + (k * Math.PI) / 2;
      ctx.fillRect(Math.round(x + Math.cos(ang) * 4), Math.round(y - 7 + Math.sin(ang) * 4), 2, 2);
    }
  } else if (tipo === 'estaleiro') {
    ctx.fillStyle = '#B45309';
    ctx.fillRect(x - 1, y - 9, 2, 12);
    ctx.fillRect(x - 1, y - 9, 7, 2);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x + 5, y - 7, 1, 4);
  } else if (tipo === 'irrigacao') {
    ctx.fillStyle = '#A8A29E';
    ctx.fillRect(x - 3, y - 8, 6, 11);
    ctx.fillStyle = '#57534E';
    ctx.fillRect(x - 3, y - 9, 6, 2);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(x - 5, y + 2, 11, 1);
  } else if (tipo === 'maquinas') {
    ctx.fillStyle = '#44403C';
    ctx.fillRect(x - 3, y - 3, 7, 6);
    ctx.fillRect(x + 1, y - 9, 2, 6);
    const puff = Math.floor((time / 300) % 3);
    ctx.fillStyle = 'rgba(226,232,240,0.5)';
    ctx.fillRect(x + 1 + puff, y - 12 - puff, 2, 2);
  } else if (tipo === 'barcos') {
    ctx.fillStyle = '#92400E';
    ctx.fillRect(x - 4, y, 9, 2);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(x, y - 5, 1, 5);
    ctx.fillRect(x + 1, y - 4, 2, 3);
  } else if (tipo === 'arado') {
    ctx.fillStyle = '#78716C';
    ctx.fillRect(x - 4, y, 8, 2);
    ctx.fillRect(x + 2, y - 3, 2, 3);
    ctx.fillStyle = '#A16207';
    ctx.fillRect(x - 5, y - 2, 4, 1);
  } else if (tipo === 'forno') {
    ctx.fillStyle = '#9A3412';
    ctx.fillRect(x - 3, y - 4, 7, 7);
    ctx.fillStyle = (Math.floor(time / 250) % 2 === 0) ? '#FB923C' : '#FDBA74';
    ctx.fillRect(x - 1, y - 1, 3, 2);
  } else {
    ctx.fillStyle = '#64748B';
    ctx.fillRect(x - 3, y - 3, 7, 6);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(x - 1, y - 1, 3, 2);
  }
}

/** Obra de capital: andaime de madeira, guindaste e barra de progresso (vermelha quando parada). */
function drawObraCapital(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  progresso: number,
  parada: boolean,
  time: number
) {
  const x = Math.floor(hx);
  const y = Math.floor(hy);
  const altura = Math.max(3, Math.round(14 * progresso));
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x - 8, y + 2, 17, 3);
  ctx.fillStyle = '#A8A29E';
  ctx.fillRect(x - 6, y + 2 - altura, 12, altura);
  ctx.fillStyle = '#B45309';
  for (let k = -7; k <= 7; k += 7) ctx.fillRect(x + k, y - 14, 1, 16);
  ctx.fillRect(x - 7, y - 14, 15, 1);
  ctx.fillRect(x - 7, y - 7, 15, 1);
  // guindaste balançando
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(x + 7, y - 20, 1, 7);
  ctx.fillRect(x - 2, y - 20, 10, 1);
  if (!parada) {
    const balanco = Math.round(Math.sin(time / 500) * 2);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(x - 2 + balanco, y - 19, 1, 4);
  }
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(x - 8, y + 6, 17, 2);
  ctx.fillStyle = parada ? '#F43F5E' : '#FBBF24';
  ctx.fillRect(x - 8, y + 6, Math.max(1, Math.round(17 * progresso)), 2);
}

/** Esqueleto de obra abandonada: pilares cinzentos sem telhado. */
function drawRuina(ctx: CanvasRenderingContext2D, hx: number, hy: number) {
  const x = Math.floor(hx);
  const y = Math.floor(hy);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x - 8, y + 2, 17, 3);
  ctx.fillStyle = '#57534E';
  ctx.fillRect(x - 7, y - 8, 2, 10);
  ctx.fillRect(x + 5, y - 5, 2, 7);
  ctx.fillRect(x - 1, y - 11, 2, 13);
  ctx.fillStyle = '#78716C';
  ctx.fillRect(x - 7, y - 8, 9, 1);
  ctx.fillRect(x - 3, y + 1, 4, 1);
}


/** Bar (barril, caneca, lanternas) ou teatro (fachada com cortina e frontão). Fechado fica apagado; com gente, toca música. */
function drawPixelLazer(ctx: CanvasRenderingContext2D, hx: number, hy: number, l: Empresa, time: number) {
  const x = Math.floor(hx);
  const y = Math.floor(hy);
  const vivo = l.ativa;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(x - 14, y + 6, 29, 4);
  if (l.setor === 'bar') {
    ctx.fillStyle = vivo ? '#7C4A21' : '#57534E';
    ctx.fillRect(x - 12, y - 12, 24, 19);
    ctx.fillStyle = vivo ? '#9A5B2B' : '#78716C';
    ctx.fillRect(x - 12, y - 12, 24, 3);
    ctx.fillStyle = vivo ? '#991B1B' : '#44403C';
    ctx.fillRect(x - 14, y - 17, 28, 6);
    ctx.fillStyle = vivo ? '#B91C1C' : '#57534E';
    ctx.fillRect(x - 14, y - 17, 28, 2);
    ctx.fillStyle = vivo ? '#FDE68A' : '#292524';
    ctx.fillRect(x - 8, y - 5, 5, 5);
    ctx.fillRect(x + 4, y - 5, 5, 5);
    ctx.fillStyle = '#1C1917';
    ctx.fillRect(x - 2, y - 4, 4, 11);
    // placa com caneca
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(x + 12, y - 9, 6, 5);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(x + 13, y - 8, 3, 3);
    // barris
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x - 19, y - 1, 5, 7);
    ctx.fillRect(x - 19, y + 1, 5, 1);
  } else if (l.setor === 'jornal') {
    // Jornal: redação e banca com placa de manchete, gráfica e pilhas de jornais
    ctx.fillStyle = vivo ? '#CBD5E1' : '#64748B';
    ctx.fillRect(x - 13, y - 12, 26, 19);
    ctx.fillStyle = vivo ? '#1E3A8A' : '#475569';
    ctx.fillRect(x - 14, y - 17, 28, 6);
    // faixa branca de manchete
    ctx.fillStyle = vivo ? '#F8FAFC' : '#94A3B8';
    ctx.fillRect(x - 10, y - 15, 20, 2);
    // vitrine da gráfica e porta
    ctx.fillStyle = vivo ? '#FEF3C7' : '#334155';
    ctx.fillRect(x - 10, y - 7, 10, 6);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 9 + (Math.floor(time / 300) % 2), y - 5, 8, 2);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x + 3, y - 4, 5, 11);
    // pilhas de jornais na calçada
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(x - 16, y + 1, 4, 5);
    ctx.fillRect(x + 11, y + 1, 4, 5);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x - 16, y + 3, 4, 1);
    ctx.fillRect(x + 11, y + 3, 4, 1);
  } else if (l.setor === 'radio') {
    // Estação de Rádio: estúdio, janela NO AR, torre alta de transmissão e ondas no ar
    ctx.fillStyle = vivo ? '#1E293B' : '#475569';
    ctx.fillRect(x - 13, y - 10, 26, 17);
    ctx.fillStyle = vivo ? '#334155' : '#64748B';
    ctx.fillRect(x - 14, y - 13, 28, 4);
    // estúdio NO AR
    ctx.fillStyle = vivo ? '#EF4444' : '#334155';
    ctx.fillRect(x - 9, y - 6, 7, 4);
    ctx.fillStyle = vivo ? '#38BDF8' : '#1E293B';
    ctx.fillRect(x + 2, y - 6, 7, 5);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x - 2, y, 4, 7);
    // torre metálica de transmissão
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x - 1, y - 31, 2, 19);
    ctx.fillRect(x - 4, y - 19, 8, 1);
    ctx.fillRect(x - 3, y - 24, 6, 1);
    ctx.fillRect(x - 2, y - 28, 4, 1);
    if (vivo) {
      const piscar = Math.floor(time / 350) % 2 === 0;
      ctx.fillStyle = piscar ? '#F43F5E' : '#FCA5A5';
      ctx.fillRect(x - 1, y - 33, 2, 2);
      // ondas de rádio animadas irradiando da antena
      const fase = Math.floor(time / 280) % 3;
      ctx.fillStyle = '#38BDF8';
      for (let k = 0; k < 3; k++) {
        ctx.globalAlpha = k === fase ? 0.95 : 0.35;
        const d = 4 + k * 4;
        ctx.fillRect(x - d - 1, y - 31 - k, 1, 4 + k * 2);
        ctx.fillRect(x + d + 1, y - 31 - k, 1, 4 + k * 2);
      }
      ctx.globalAlpha = 1;
    }
  } else {
    ctx.fillStyle = vivo ? '#E7E5E4' : '#78716C';
    ctx.fillRect(x - 15, y - 14, 30, 21);
    ctx.fillStyle = vivo ? '#B45309' : '#57534E';
    ctx.fillRect(x - 17, y - 19, 34, 5);
    ctx.fillRect(x - 11, y - 23, 22, 4);
    ctx.fillStyle = vivo ? '#7F1D1D' : '#44403C';
    ctx.fillRect(x - 7, y - 8, 14, 15);
    ctx.fillStyle = vivo ? '#B91C1C' : '#57534E';
    ctx.fillRect(x - 7, y - 8, 4, 15);
    ctx.fillRect(x + 3, y - 8, 4, 15);
    ctx.fillStyle = vivo ? '#FACC15' : '#44403C';
    for (let k = -1; k <= 1; k += 2) ctx.fillRect(x + k * 11 - 1, y - 10, 3, 3);
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(x - 2, y - 22, 5, 2);
  }
  if (vivo && (l.setor === 'bar' || l.setor === 'teatro')) {
    // lanternas piscando
    const piscar = Math.floor(time / 400) % 2 === 0;
    ctx.fillStyle = piscar ? '#FEF08A' : '#FDE047';
    ctx.fillRect(x - 15, y - 9, 2, 2);
    ctx.fillRect(x + 14, y - 9, 2, 2);
    // música quando há público: notas subindo
    if ((l.visitasHoje ?? 0) > 0) {
      ctx.fillStyle = '#F9A8D4';
      for (let k = 0; k < 3; k++) {
        const t = ((time / 900 + k / 3) % 1);
        const nx = x - 8 + k * 9 + Math.sin(time / 300 + k) * 2;
        const ny = y - 26 - t * 14;
        ctx.globalAlpha = 1 - t;
        ctx.fillRect(Math.floor(nx), Math.floor(ny), 2, 4);
        ctx.fillRect(Math.floor(nx) + 2, Math.floor(ny), 2, 1);
        ctx.fillRect(Math.floor(nx) - 1, Math.floor(ny) + 3, 3, 2);
      }
      ctx.globalAlpha = 1;
    }
  }
}

/** Prédio de apartamentos: 3 andares, janelas acesas conforme a ocupação. */
function drawPixelPredio(ctx: CanvasRenderingContext2D, hx: number, hy: number, ocupacao: number, time: number) {
  const x = Math.floor(hx);
  const y = Math.floor(hy);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(x - 13, y + 6, 26, 4);
  ctx.fillStyle = '#7C6F64';
  ctx.fillRect(x - 12, y - 22, 24, 29);
  ctx.fillStyle = '#A8A29E';
  ctx.fillRect(x - 11, y - 21, 22, 27);
  ctx.fillStyle = '#57534E';
  ctx.fillRect(x - 13, y - 25, 26, 4);
  ctx.fillStyle = '#B45309';
  ctx.fillRect(x - 11, y - 27, 22, 2);
  let k = 0;
  for (let andar = 0; andar < 3; andar++) {
    for (let col = 0; col < 3; col++) {
      const acesa = (k + 1) / 9 <= ocupacao + 0.01 && (Math.floor(time / 900) + k) % 11 !== 0;
      ctx.fillStyle = acesa ? '#FDE047' : '#334155';
      ctx.fillRect(x - 9 + col * 7, y - 19 + andar * 8, 4, 5);
      k++;
    }
  }
  ctx.fillStyle = '#292524';
  ctx.fillRect(x - 2, y + 1, 4, 6);
}

function drawInfrastructureOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  infraPct: number,
  time: number,
  g: GradeMundo
) {
  if (infraPct < 15) return;
  const cx = Math.floor(width * 0.5);
  const cy = Math.floor(height * 0.5);
  const plazaR = Math.floor(Math.min(width, height) * 0.14);
  // As avenidas só existem em terra: água, picos e mar profundo interrompem o traçado
  const ehTerra = (x: number, y: number): boolean => {
    const tx = Math.min(g.cols - 1, Math.max(0, Math.floor(x / g.tile)));
    const ty = Math.min(g.rows - 1, Math.max(0, Math.floor(y / g.tile)));
    const t = g.terreno[ty * g.cols + tx];
    return PROPS[t].andavel && !ehAguaTerreno(t);
  };
  const passo = g.tile;
  const y0 = Math.floor(height * 0.14);
  const y1 = Math.floor(height * 0.86);
  const x0 = Math.floor(width * 0.14);
  const x1 = Math.floor(width * 0.86);

  // Paved main avenues crossing the island
  for (let y = y0; y < y1; y += passo) {
    if (!ehTerra(cx, y)) continue;
    const h = Math.min(passo, y1 - y);
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx - 7, y, 14, h);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(cx - 7, y, 1, h);
    ctx.fillRect(cx + 6, y, 1, h);
  }
  for (let x = x0; x < x1; x += passo) {
    if (!ehTerra(x, cy)) continue;
    const w = Math.min(passo, x1 - x);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x, cy - 6, w, 12);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x, cy - 6, w, 1);
    ctx.fillRect(x, cy + 5, w, 1);
  }

  if (infraPct >= 45) {
    // Dashed center lines
    ctx.fillStyle = '#E2E8F0';
    for (let y = Math.floor(height * 0.16); y < height * 0.84; y += 12) {
      if (Math.abs(y - cy) > plazaR + 4 && ehTerra(cx, y)) ctx.fillRect(cx, y, 1, 6);
    }
    for (let x = Math.floor(width * 0.16); x < width * 0.84; x += 12) {
      if (Math.abs(x - cx) > plazaR + 4 && ehTerra(x, cy)) ctx.fillRect(x, cy, 6, 1);
    }

    // Streetlamps with warm glow
    const glowAlpha = 0.22 + Math.sin(time * 0.003) * 0.06;
    const lamps = [
      { x: cx - 10, y: cy - plazaR - 22 },
      { x: cx + 10, y: cy - plazaR - 22 },
      { x: cx - 10, y: cy + plazaR + 22 },
      { x: cx + 10, y: cy + plazaR + 22 },
      { x: cx - plazaR - 38, y: cy - 9 },
      { x: cx + plazaR + 38, y: cy - 9 },
    ];
    for (const lp of lamps) {
      if (!ehTerra(lp.x, lp.y)) continue;
      ctx.fillStyle = `rgba(253, 224, 71, ${glowAlpha})`;
      ctx.beginPath();
      ctx.arc(lp.x, lp.y - 7, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(lp.x - 1, lp.y - 6, 2, 8);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(lp.x - 2, lp.y - 8, 4, 3);
    }
  }
}

function drawCivicBuildings(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  showPalace: boolean,
  saudePct: number,
  eduPct: number,
  time: number,
  locais: LocaisCivicos,
  policiaPct = 0
) {
  // 1. Palácio / Prefeitura (North of plaza)
  if (showPalace) {
    const px = Math.floor(width * locais.palacio.x);
    const py = Math.floor(height * locais.palacio.y);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(px - 18, py + 7, 36, 5);
    // Marble base & facade
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(px - 16, py - 8, 32, 16);
    // Pediment roof
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(px - 18, py - 12, 36, 4);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(px - 8, py - 15, 16, 3);
    // Flag pole
    ctx.fillStyle = '#475569';
    ctx.fillRect(px, py - 22, 1, 7);
    ctx.fillStyle = Math.floor(time / 300) % 2 === 0 ? '#38BDF8' : '#0EA5E9';
    ctx.fillRect(px + 1, py - 22, 6, 4);
    // Columns
    ctx.fillStyle = '#94A3B8';
    for (const ox of [-13, -7, 5, 11]) {
      ctx.fillRect(px + ox, py - 7, 2, 14);
    }
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(px - 3, py - 1, 6, 9);
  }

  // 2. Posto de Saúde / Hospital Público (West of plaza)
  if (saudePct > 0) {
    const hx = Math.floor(width * locais.saude.x);
    const hy = Math.floor(height * locais.saude.y);
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fillRect(hx - 13, hy + 6, 26, 4);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(hx - 11, hy - 8, 22, 14);
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(hx - 12, hy - 11, 24, 3);
    // Red/Emerald medical cross
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(hx - 1, hy - 6, 3, 7);
    ctx.fillRect(hx - 3, hy - 4, 7, 3);
    ctx.fillStyle = '#334155';
    ctx.fillRect(hx - 2, hy + 1, 4, 5);
  }

  // 3. Escola Pública (East of plaza)
  if (eduPct >= 15) {
    const ex = Math.floor(width * locais.escola.x);
    const ey = Math.floor(height * locais.escola.y);
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fillRect(ex - 13, ey + 6, 26, 4);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(ex - 11, ey - 8, 22, 14);
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(ex - 12, ey - 11, 24, 3);
    ctx.fillRect(ex - 3, ey - 15, 6, 4);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(ex - 1, ey - 14, 2, 2);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(ex - 8, ey - 5, 4, 3);
    ctx.fillRect(ex + 4, ey - 5, 4, 3);
    ctx.fillStyle = '#451A03';
    ctx.fillRect(ex - 2, ey + 1, 4, 5);
  }

  // 4. Delegacia Pública
  if (policiaPct > 0) {
    const dx = Math.floor(width * locais.delegacia.x);
    const dy = Math.floor(height * locais.delegacia.y);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(dx - 14, dy + 6, 28, 4);
    // Fachada azul-marinho e cinza
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(dx - 12, dy - 8, 24, 14);
    ctx.fillStyle = '#1E3A8A';
    ctx.fillRect(dx - 13, dy - 12, 26, 4);
    ctx.fillStyle = '#1D4ED8';
    ctx.fillRect(dx - 12, dy - 8, 24, 2);
    // Distintivo dourado e sirene azul/vermelha
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(dx - 2, dy - 5, 4, 4);
    ctx.fillStyle = Math.floor(time / 240) % 2 === 0 ? '#2563EB' : '#EF4444';
    ctx.fillRect(dx - 1, dy - 14, 3, 2);
    // Janelas com grade e porta
    ctx.fillStyle = '#334155';
    ctx.fillRect(dx - 9, dy - 4, 4, 4);
    ctx.fillRect(dx + 5, dy - 4, 4, 4);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(dx - 2, dy + 1, 5, 5);
  }
}

/**
 * Agência do banco: prédio de pedra com colunas, letreiro "BANCO", porta do cofre e moedas na vitrine.
 * Cofre cheio = mais moedas; banco quebrado = portas fechadas com tábuas e letreiro vermelho.
 */
function drawPixelBanco(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  cofre: number,
  insolvente: boolean,
  destaque: boolean,
  time: number
) {
  const x = Math.floor(bx);
  const y = Math.floor(by);
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.fillRect(x - 17, y + 7, 34, 5);
  // escadaria e corpo de pedra
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(x - 16, y + 4, 32, 3);
  ctx.fillStyle = '#E7E5E4';
  ctx.fillRect(x - 15, y - 9, 30, 14);
  // frontão triangular em degraus
  ctx.fillStyle = '#A8A29E';
  ctx.fillRect(x - 17, y - 12, 34, 3);
  ctx.fillRect(x - 12, y - 15, 24, 3);
  ctx.fillRect(x - 6, y - 18, 12, 3);
  // letreiro
  ctx.fillStyle = insolvente ? '#B91C1C' : '#166534';
  ctx.fillRect(x - 9, y - 11, 18, 4);
  ctx.fillStyle = '#FDE68A';
  // "$" no frontão
  ctx.fillRect(x - 1, y - 18, 2, 3);
  ctx.fillRect(x - 2, y - 17, 4, 1);
  // colunas
  ctx.fillStyle = '#D6D3D1';
  for (const ox of [-13, -8, 6, 11]) ctx.fillRect(x + ox, y - 7, 2, 11);
  ctx.fillStyle = '#78716C';
  for (const ox of [-13, -8, 6, 11]) ctx.fillRect(x + ox, y - 7, 2, 1);
  // porta do cofre (redonda) ou tábuas, se o banco quebrou
  if (insolvente) {
    ctx.fillStyle = '#44403C';
    ctx.fillRect(x - 4, y - 5, 8, 9);
    ctx.fillStyle = '#A16207';
    ctx.fillRect(x - 5, y - 3, 10, 2);
    ctx.fillRect(x - 5, y + 1, 10, 2);
  } else {
    ctx.fillStyle = '#57534E';
    ctx.fillRect(x - 4, y - 5, 8, 9);
    ctx.fillStyle = '#A8A29E';
    ctx.fillRect(x - 3, y - 4, 6, 7);
    ctx.fillStyle = '#FACC15';
    const gira = Math.floor(time / 500) % 2;
    ctx.fillRect(x - 1, y - 1 - gira, 2, 2);
  }
  // pilhas de moedas na calçada: crescem com o dinheiro no cofre
  const pilhas = insolvente ? 0 : Math.max(1, Math.min(4, Math.round(Math.log10(Math.max(10, cofre)))));
  for (let i = 0; i < pilhas; i++) {
    const h = 2 + ((i * 3) % 4);
    ctx.fillStyle = '#CA8A04';
    ctx.fillRect(x + 17 + i * 3, y + 4 - h, 2, h);
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(x + 17 + i * 3, y + 4 - h, 2, 1);
  }
  if (destaque) {
    ctx.save();
    ctx.strokeStyle = 'rgba(125,211,252,0.95)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 2]);
    ctx.strokeRect(x - 20, y - 22, 46, 32);
    ctx.restore();
  }
}

/**
 * Sede da Seguradora privada: prédio azul-petróleo e pedra clara com escudo dourado no frontão.
 * Quando quebra (falida = true), aparece escurecida com tábuas de madeira pregadas na porta e placa "FECHADA".
 */
function drawPixelSeguradora(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  caixa: number,
  falida: boolean,
  fatorRisco: number,
  destaque: boolean,
  time: number
) {
  const x = Math.floor(bx);
  const y = Math.floor(by);
  // sombra
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.fillRect(x - 16, y + 7, 32, 5);
  // escadaria e corpo principal
  ctx.fillStyle = falida ? '#64748B' : '#CBD5E1';
  ctx.fillRect(x - 15, y + 4, 30, 3);
  ctx.fillStyle = falida ? '#94A3B8' : '#E2E8F0';
  ctx.fillRect(x - 14, y - 9, 28, 14);
  // telhado / frontão azul-petróleo
  ctx.fillStyle = falida ? '#334155' : '#0F766E';
  ctx.fillRect(x - 16, y - 12, 32, 3);
  ctx.fillStyle = falida ? '#475569' : '#115E59';
  ctx.fillRect(x - 11, y - 15, 22, 3);
  ctx.fillRect(x - 6, y - 18, 12, 3);
  // escudo dourado (ou cinza se falida) no topo
  ctx.fillStyle = falida ? '#64748B' : '#FACC15';
  ctx.fillRect(x - 2, y - 18, 4, 3);
  ctx.fillRect(x - 1, y - 15, 2, 1);
  // letreiro (cor varia com risco / falência)
  ctx.fillStyle = falida ? '#991B1B' : fatorRisco >= 1.5 ? '#B45309' : '#0D9488';
  ctx.fillRect(x - 9, y - 11, 18, 4);
  // detalhe de pixels "SEG" no letreiro
  ctx.fillStyle = falida ? '#FECACA' : '#F0FDFA';
  ctx.fillRect(x - 6, y - 10, 3, 2);
  ctx.fillRect(x - 1, y - 10, 3, 2);
  ctx.fillRect(x + 4, y - 10, 3, 2);
  // colunas laterais
  ctx.fillStyle = falida ? '#64748B' : '#94A3B8';
  for (const ox of [-12, -8, 6, 10]) ctx.fillRect(x + ox, y - 7, 2, 11);
  // janelas laterais
  ctx.fillStyle = falida ? '#1E293B' : '#38BDF8';
  ctx.fillRect(x - 11, y - 4, 2, 3);
  ctx.fillRect(x + 9, y - 4, 2, 3);

  // porta principal: se faliu, trancada com tábuas cruzadas e pregos!
  if (falida) {
    ctx.fillStyle = '#1C1917';
    ctx.fillRect(x - 4, y - 5, 8, 9);
    // tábuas horizontais + diagonais de madeira
    ctx.save();
    ctx.fillStyle = '#92400E';
    ctx.fillRect(x - 6, y - 4, 12, 2);
    ctx.fillRect(x - 6, y + 1, 12, 2);
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 5);
    ctx.lineTo(x + 6, y + 3);
    ctx.moveTo(x + 6, y - 5);
    ctx.lineTo(x - 6, y + 3);
    ctx.stroke();
    // pregos metálicos nas pontas das tábuas
    ctx.fillStyle = '#E2E8F0';
    for (const [nx, ny] of [
      [-5, -4],
      [4, -4],
      [-5, 1],
      [4, 1],
    ]) {
      ctx.fillRect(x + nx, y + ny, 1, 1);
    }
    // tábuas também nas janelas
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x - 12, y - 3, 4, 1);
    ctx.fillRect(x + 8, y - 3, 4, 1);
    // plaquinha vermelha FECHADA
    ctx.font = 'bold 5px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(x - 13, y + 6, 26, 6);
    ctx.fillStyle = '#FEE2E2';
    ctx.fillText('FECHADA', x, y + 11);
    ctx.restore();
  } else {
    ctx.fillStyle = '#1E3A5F';
    ctx.fillRect(x - 4, y - 5, 8, 9);
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(x - 3, y - 4, 6, 7);
    // pequeno brilho pulsante do escudo na porta quando há reserva saudável
    const brilha = caixa >= 600 && Math.floor(time / 700) % 2 === 0;
    ctx.fillStyle = brilha ? '#FDE047' : '#5EEAD4';
    ctx.fillRect(x - 1, y - 2, 2, 3);
  }

  if (destaque) {
    ctx.save();
    ctx.strokeStyle = 'rgba(45,212,191,0.95)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 2]);
    ctx.strokeRect(x - 19, y - 22, 38, 34);
    ctx.restore();
  }
}

function drawPixelCitizen(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  c: Cidadao,
  scale: number,
  walkStep: number,
  facingRight: boolean,
  isMoving: boolean,
  isHighlighted: boolean,
  time: number
) {
  const x = Math.floor(px);
  const bob = isMoving ? (walkStep % 2 === 0 ? -1 : 0) : 0;
  const y = Math.floor(py) + bob;
  const s = c.tier === 'Magnatas' ? scale * 1.2 : c.tier === 'Elite' ? scale * 1.1 : scale;
  const ap = c.aparencia;
  const hOff = ap.alturaOffset;

  // Tier Aura Rings (Top 1% Gold Pulse, Top 10% Sky/Silver)
  if (c.tier === 'Magnatas') {
    const pulse = Math.sin(time * 0.006) * 1.5;
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, Math.floor(py) + 4 * s, 6 * s + pulse, 2.5 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (c.tier === 'Elite') {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, Math.floor(py) + 4 * s, 5.2 * s, 2.2 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (c.tier === 'Classe Média Alta') {
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, Math.floor(py) + 4 * s, 4.5 * s, 1.8 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(x - 3 * s, Math.floor(py) + 4 * s, 6 * s, 2 * s);

  if (isHighlighted) {
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 5.5 * s, y - (9.5 + hOff) * s, 11 * s, (15 + hOff) * s);
  }

  if (c.diasSemComer >= 1) {
    ctx.strokeStyle = c.diasSemComer >= 2 ? '#F43F5E' : '#F59E0B';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, Math.floor(py) + 4 * s, 5 * s, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (ap.acessorio === 'mochila') {
    const bx = facingRight ? x - 4 * s : x + 2 * s;
    ctx.fillStyle = '#78350F';
    ctx.fillRect(bx, y - 2 * s, 2 * s, 4 * s);
  }

  const legLeftY = isMoving && walkStep === 0 ? 2 * s : 3 * s;
  const legRightY = isMoving && walkStep === 1 ? 2 * s : 3 * s;
  ctx.fillStyle = ap.roupaSecundaria;
  ctx.fillRect(x - 2 * s, y + legLeftY - s, 2 * s, 2 * s);
  ctx.fillRect(x + 0 * s, y + legRightY - s, 2 * s, 2 * s);

  // Robe / Tunic (Politicians get formal suit + sash, Civil Servants get civic uniform, Magnatas/Elite get noble trim)
  const isPolitico = c.cargo === 'Político';
  const isServidor = c.cargo === 'Servidor Público';
  ctx.fillStyle = isPolitico
    ? '#0F172A'
    : isServidor
      ? '#0369A1'
      : c.tier === 'Magnatas'
        ? '#7E22CE'
        : c.tier === 'Elite'
          ? '#0369A1'
          : ap.roupaCor;
  ctx.fillRect(x - 3 * s, y - (2 + hOff) * s, 6 * s, (4 + hOff) * s);
  if (isPolitico) {
    // Crimson & gold presidential/parliamentary sash
    ctx.fillStyle = '#E11D48';
    ctx.fillRect(x - 2 * s, y - (2 + hOff) * s, 4 * s, 1 * s);
    ctx.fillRect(x - 1 * s, y - (1 + hOff) * s, 3 * s, 1 * s);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x + 1 * s, y - (1.5 + hOff) * s, 1.2 * s, 1.2 * s);
  } else if (isServidor) {
    // Silver civic badge on public uniform
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(x + 0.8 * s, y - (1.2 + hOff) * s, 1.5 * s, 1.5 * s);
  } else if (c.tier === 'Magnatas') {
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x - 3 * s, y - (2 + hOff) * s, 6 * s, 1 * s);
  }

  if (ap.acessorio === 'avental' && c.tier !== 'Magnatas' && !isPolitico && !isServidor) {
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(x - 2 * s, y - 1 * s, 4 * s, 3 * s);
  }

  const armSwing = isMoving ? (walkStep === 0 ? -1 : 1) : 0;
  ctx.fillStyle = ap.pele;
  ctx.fillRect(x - 4 * s, y - (1 + armSwing) * s, 1 * s, 3 * s);
  ctx.fillRect(x + 3 * s, y - (1 - armSwing) * s, 1 * s, 3 * s);

  if (c.foiAoMercadoHoje) {
    const itemX = facingRight ? x + 3 * s : x - 5 * s;
    ctx.fillStyle =
      c.profissao === 'fazendeiro'
        ? '#FACC15'
        : c.profissao === 'comerciante'
          ? '#38BDF8'
          : '#D97706';
    ctx.fillRect(itemX, y - 2 * s, 2 * s, 2 * s);
  }

  ctx.fillStyle = ap.pele;
  ctx.fillRect(x - 2.5 * s, y - (6 + hOff) * s, 5 * s, 4 * s);

  ctx.fillStyle = '#0F172A';
  if (facingRight) {
    ctx.fillRect(x - 0.5 * s, y - (4.5 + hOff) * s, 1 * s, 1 * s);
    ctx.fillRect(x + 1.5 * s, y - (4.5 + hOff) * s, 1 * s, 1 * s);
  } else {
    ctx.fillRect(x - 2.5 * s, y - (4.5 + hOff) * s, 1 * s, 1 * s);
    ctx.fillRect(x - 0.5 * s, y - (4.5 + hOff) * s, 1 * s, 1 * s);
  }

  if (ap.cabeloEstilo !== 'careca') {
    ctx.fillStyle = ap.cabeloCor;
    ctx.fillRect(x - 2.5 * s, y - (7 + hOff) * s, 5 * s, 1.5 * s);
    if (ap.cabeloEstilo === 'longo') {
      ctx.fillRect(facingRight ? x - 3 * s : x + 2 * s, y - (6 + hOff) * s, 1.5 * s, 4 * s);
    } else if (ap.cabeloEstilo === 'topete') {
      ctx.fillRect(x - 1.5 * s, y - (8 + hOff) * s, 3 * s, 1.5 * s);
    }
  }

  // Headgear: Magnatas Crown, Politician Top Hat, Civil Servant Cap, or profession accessory
  if (c.tier === 'Magnatas') {
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x - 3 * s, y - (8.4 + hOff) * s, 6 * s, 1.4 * s);
    ctx.fillRect(x - 3 * s, y - (9.8 + hOff) * s, 1.4 * s, 1.4 * s);
    ctx.fillRect(x - 0.7 * s, y - (10.2 + hOff) * s, 1.4 * s, 1.8 * s);
    ctx.fillRect(x + 1.6 * s, y - (9.8 + hOff) * s, 1.4 * s, 1.4 * s);
  } else if (isPolitico) {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x - 3.6 * s, y - (7.2 + hOff) * s, 7.2 * s, 1.2 * s);
    ctx.fillRect(x - 2.4 * s, y - (9.6 + hOff) * s, 4.8 * s, 2.4 * s);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x - 2.4 * s, y - (7.8 + hOff) * s, 4.8 * s, 0.8 * s);
  } else if (isServidor) {
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(x - 3.2 * s, y - (7.6 + hOff) * s, 6.4 * s, 1.8 * s);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(x - 0.7 * s, y - (8.1 + hOff) * s, 1.4 * s, 1 * s);
  } else if (ap.acessorio === 'capacete') {
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(x - 3 * s, y - (7.8 + hOff) * s, 6 * s, 1.8 * s);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(x - 0.6 * s, y - (8.2 + hOff) * s, 1.2 * s, 1.2 * s);
  } else if (ap.acessorio === 'chapeu_palha') {
    ctx.fillStyle = '#EAB308';
    ctx.fillRect(x - 4 * s, y - (6.8 + hOff) * s, 8 * s, 1.3 * s);
    ctx.fillStyle = '#CA8A04';
    ctx.fillRect(x - 2.5 * s, y - (8.2 + hOff) * s, 5 * s, 1.6 * s);
  } else if (ap.acessorio === 'boina') {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x - 3 * s, y - (7.6 + hOff) * s, 6 * s, 1.6 * s);
  } else if (ap.acessorio === 'bandana') {
    ctx.fillStyle = c.profissao === 'fazendeiro' ? '#10B981' : '#EF4444';
    ctx.fillRect(x - 2.8 * s, y - (6.3 + hOff) * s, 5.6 * s, 1.2 * s);
  }

  if (c.diasSemComer >= 2) {
    ctx.fillStyle = '#F43F5E';
    ctx.fillRect(x - 1, y - (12 + hOff) * s, 2, 4);
    ctx.fillRect(x - 1, y - (7 + hOff) * s - 2, 2, 2);
  }
}

const PixelPortrait: React.FC<{ cidadao: Cidadao; size?: number }> = ({
  cidadao,
  size = 60,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#141D2E';
    ctx.fillRect(0, 0, size, size);
    drawPixelCitizen(ctx, size / 2, size * 0.64, cidadao, size / 18, 0, true, false, false, 0);
  }, [cidadao, size]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className="rounded-lg border border-slate-700/80 shrink-0"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};

export const SocietyCanvas: React.FC<SocietyCanvasProps> = ({
  mapaSeed,
  mapa,
  cidadaos,
  empresas,
  rotasComerciais,
  aliquotaImposto,
  dia,
  congelamentoAtivo,
  precoTeto,
  investimentoInfraPct,
  viagensCaminhao,
  linhasOnibus,
  investimentoSaudePct,
  investimentoEducacaoPct,
  tamanhoClassePoliticaPct,
  metaFuncionalismoPct,
  policiaPct = 0,
  temPrefeitura,
  selectedId,
  onSelectCidadao,
  modoAdicionar,
  onAdicionarMob,
  pulsoMs,
  velocidade = 1,
  ocultarControles = false,
  selectedEmpresaId = null,
  focoPedido = null,
  onSelectEmpresa,
  banco,
  seguradora,
  casas,
  ruinas = [],
  onFaseDia,
  tempoReal,
  estradas,
  selectedCasaId = null,
  onSelectCasa,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const terrainCacheRef = useRef<CacheTerreno | null>(null);

  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const pulsoMsRef = useRef<number>(pulsoMs);
  pulsoMsRef.current = pulsoMs;
  const velocidadeRef = useRef<number>(velocidade);
  velocidadeRef.current = velocidade;

  // Câmera: zoom (1 = mapa inteiro) e deslocamento em pixels da tela. Tudo é desenhado dentro dessa transformação.
  // O mundo tem proporção FIXA (a grade do mundo) em qualquer aparelho: a tela é só uma janela para ele.
  // Zoom 100% = o mundo cobre a tela inteira sem esticar (no celular em pé aparece um recorte; arraste ou afaste o zoom).
  // view.z é a escala total (pixels da tela por pixel do mundo); ZOOM_* são relativos ao 100%.
  const ZOOM_MAX = 6;
  const ZOOM_MIN = 0.45;
  const viewRef = useRef({ z: 1, x: 0, y: 0 });
  /** w/h = janela (pixels da tela); escala100 = escala do zoom 100% */
  const tamanhoRef = useRef({ w: 800, h: 460, escala100: 1 });
  // Terreno e tamanho do mundo (em pixels) vêm da grade do mundo atual
  const grade = lerGrade(mapa);
  const gradeRef = useRef<GradeMundo>(grade);
  gradeRef.current = grade;
  const mundoRef = useRef({ w: larguraMundoPx(grade), h: alturaMundoPx(grade) });
  mundoRef.current = { w: larguraMundoPx(grade), h: alturaMundoPx(grade) };
  const [zoomUi, setZoomUi] = useState(1);
  const zoomMostradoRef = useRef(1);
  const [hoveredEmpresaId, setHoveredEmpresaId] = useState<number | null>(null);
  const bancoRef = useRef(banco);
  bancoRef.current = banco;
  const seguradoraRef = useRef(seguradora);
  seguradoraRef.current = seguradora;
  const empresaSelRef = useRef<number | null>(selectedEmpresaId);
  empresaSelRef.current = selectedEmpresaId;
  const empresaHoverRef = useRef<number | null>(null);
  empresaHoverRef.current = hoveredEmpresaId;
  const ruinasRef = useRef(ruinas);
  ruinasRef.current = ruinas;
  const estradasRedeRef = useRef<RedeEstradas | undefined>(estradas);
  estradasRedeRef.current = estradas;
  // Trechos já pavimentados pelo Estado (persistem enquanto o mapa for o mesmo)
  const pavimentoRef = useRef<Uint8Array | null>(null);
  const estradasRef = useRef<{ canvas: HTMLCanvasElement | null; ref: RedeEstradas | undefined; grade: GradeMundo | null; w: number; h: number; t: number; infra?: number }>({
    canvas: null,
    ref: undefined,
    grade: null,
    w: 0,
    h: 0,
    t: 0,
  });
  const diaRef = useRef(dia);
  diaRef.current = dia;
  /** Milissegundos gastos buscando caminhos neste quadro: passou do orçamento, o resto espera o quadro seguinte. */
  const gastoCaminhoRef = useRef(0);
  const tempoRealRef = useRef(tempoReal);
  tempoRealRef.current = tempoReal;
  const onFaseDiaRef = useRef(onFaseDia);
  onFaseDiaRef.current = onFaseDia;
  const relogioRef = useRef({ dia: -1, t: 0, fase: 'tarde' as PeriodoDia });
  const escondidosRef = useRef(new Set<number>());
  const casasRef = useRef<Casa[] | undefined>(casas);
  casasRef.current = casas;
  const casaSelRef = useRef<number | null>(selectedCasaId);
  casaSelRef.current = selectedCasaId;
  const [hoveredCasaId, setHoveredCasaId] = useState<number | null>(null);
  const casaHoverRef = useRef<number | null>(null);
  casaHoverRef.current = hoveredCasaId;
  // Rótulos de nome: sempre no cidadão selecionado e no que está sob o cursor; "Nomes" mostra todos
  const [mostrarNomes, setMostrarNomes] = useState(false);
  const mostrarNomesRef = useRef(false);
  mostrarNomesRef.current = mostrarNomes;
  // Câmera que acompanha o cidadão selecionado durante a vida dele
  const [seguir, setSeguir] = useState(false);
  const seguirRef = useRef(false);
  seguirRef.current = seguir;
  const ponteirosRef = useRef(new Map<number, { x: number; y: number }>());
  const arrasteRef = useRef({ moveu: false, iniX: 0, iniY: 0, distPinca: 0 });

  const prenderVisao = (v: { z: number; x: number; y: number }) => {
    const { w, h } = tamanhoRef.current;
    prenderVisaoEm(v, w, h, mundoRef.current.w, mundoRef.current.h);
  };
  const limitarVisao = () => {
    const v = viewRef.current;
    const { escala100 } = tamanhoRef.current;
    v.z = Math.min(ZOOM_MAX * escala100, Math.max(ZOOM_MIN * escala100, v.z));
    prenderVisao(v);
    setZoomUi(v.z / escala100);
  };
  /** Muda o zoom mantendo o ponto (cx, cy) da tela parado embaixo do cursor */
  const zoomEm = (fator: number, cx: number, cy: number) => {
    const v = viewRef.current;
    const esc = tamanhoRef.current.escala100;
    const nz = Math.min(ZOOM_MAX * esc, Math.max(ZOOM_MIN * esc, v.z * fator));
    const wx = (cx - v.x) / v.z;
    const wy = (cy - v.y) / v.z;
    v.z = nz;
    v.x = cx - wx * nz;
    v.y = cy - wy * nz;
    limitarVisao();
  };
  const zoomCentro = (fator: number) => {
    const { w, h } = tamanhoRef.current;
    zoomEm(fator, w / 2, h / 2);
  };
  const resetarVisao = () => {
    const { w, h, escala100 } = tamanhoRef.current;
    viewRef.current = {
      z: escala100,
      x: w / 2 - (mundoRef.current.w / 2) * escala100,
      y: h / 2 - (mundoRef.current.h / 2) * escala100,
    };
    setZoomUi(1);
  };

  // Link de fora (tabela de empresas): aproxima e centraliza a câmera no ponto pedido
  useEffect(() => {
    if (!focoPedido) return;
    const v = viewRef.current;
    const { w, h, escala100 } = tamanhoRef.current;
    v.z = Math.max(v.z, 2.2 * escala100);
    v.x = w / 2 - focoPedido.x * mundoRef.current.w * v.z;
    v.y = h / 2 - focoPedido.y * mundoRef.current.h * v.z;
    limitarVisao();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focoPedido?.n]);

  // Roda do mouse dá zoom (listener nativo para poder impedir a rolagem da página)
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const aoRolar = (e: WheelEvent) => {
      e.preventDefault();
      const r = cv.getBoundingClientRect();
      zoomEm(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    };
    cv.addEventListener('wheel', aoRolar, { passive: false });
    return () => cv.removeEventListener('wheel', aoRolar);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const posMapRef = useRef<
    Map<
      number,
      {
        x: number;
        y: number;
        x0: number;
        y0: number;
        tx: number;
        ty: number;
        /** Destino real na tela, já puxado para a terra firme */
        dx: number;
        dy: number;
        t0: number;
        phase: number;
        facingRight: boolean;
        /** Posição na rota (sem o passeio à toa) */
        rx: number;
        ry: number;
        /** Cada mob sai num momento diferente e anda no próprio ritmo, por um caminho levemente curvo */
        atraso: number;
        ritmo: number;
        /** Janela de tempo (ms) em que a viagem atual deve caber */
        jan: number;
        curva: number;
        /** Caminho com desvios (só quando a linha reta é bloqueada): pontos a seguir e comprimentos acumulados */
        rota: Array<{ x: number; y: number }> | null;
        rotaAc: number[];
        /** Como faz a viagem atual: a pé (perto, ou longe sem carro) ou de carro pela estrada */
        modo: 'pe' | 'carro';
        /** Duração da viagem como fração da janela (proporcional ao caminho; carro ~3x mais rápido) */
        durF: number;
        /** Modo tempo real: posição atual, caminho até o ponto da hora e ponto de destino atual */
        rtX: number;
        rtY: number;
        rtPts: Array<{ x: number; y: number }>;
        rtI: number;
        rtChave: string;
        /** Passeio à toa quando está parado: deslocamento atual, alvo e quando muda de ideia */
        wx: number;
        wy: number;
        wtx: number;
        wty: number;
        proximaIdeia: number;
        /** Instante do último quadro (o passeio anda por tempo real, não por quadro) */
        tUlt: number;
        /** Velocidade de passo própria (pernas não balançam todas juntas) */
        cadencia: number;
      }
    >
  >(new Map());
  const cidadaosRef = useRef<Cidadao[]>(cidadaos);
  cidadaosRef.current = cidadaos;

  const empresasRef = useRef<Empresa[]>(empresas);
  empresasRef.current = empresas;

  const rotasRef = useRef<RotaComercial[]>(rotasComerciais);
  rotasRef.current = rotasComerciais;

  const selectedIdRef = useRef<number | null>(selectedId);
  selectedIdRef.current = selectedId;

  const hoveredIdRef = useRef<number | null>(hoveredId);
  hoveredIdRef.current = hoveredId;

  const congelamentoRef = useRef<boolean>(congelamentoAtivo);
  congelamentoRef.current = congelamentoAtivo;

  const infraRef = useRef<number>(investimentoInfraPct);
  infraRef.current = investimentoInfraPct;
  const viagensRef = useRef<ViagemCaminhao[]>([]);
  viagensRef.current = viagensCaminhao ?? [];
  const linhasRef = useRef<LinhaOnibus[]>([]);
  linhasRef.current = linhasOnibus ?? [];
  const rotasCaminhaoRef = useRef(new Map<string, { pts: { x: number; y: number }[]; ac: number[]; paradasAc?: number[] }>());

  const saudeRef = useRef<number>(investimentoSaudePct);
  saudeRef.current = investimentoSaudePct;

  const eduRef = useRef<number>(investimentoEducacaoPct);
  eduRef.current = investimentoEducacaoPct;

  const politicaMetaRef = useRef<{ pol: number; serv: number }>({
    pol: tamanhoClassePoliticaPct,
    serv: metaFuncionalismoPct,
  });
  politicaMetaRef.current = { pol: tamanhoClassePoliticaPct, serv: metaFuncionalismoPct };

  const policiaRef = useRef<number>(policiaPct);
  policiaRef.current = policiaPct;

  const temPrefeituraRef = useRef<boolean | undefined>(temPrefeitura);
  temPrefeituraRef.current = temPrefeitura;

  const seedRef = useRef<number>(mapaSeed);
  seedRef.current = mapaSeed;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let animFrame = 0;
    // width/height = tamanho do MUNDO (vem da grade; muda quando o mundo muda). vw/vh = janela (tela) do aparelho.
    let width = mundoRef.current.w;
    let height = mundoRef.current.h;
    let vw = 800;
    let vh = 460;
    let primeiraVez = true;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      vw = Math.max(200, Math.floor(rect.width));
      vh = Math.max(200, Math.floor(rect.height));
      canvas.width = vw;
      canvas.height = vh;
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      // 100% = o mundo cobre a tela sem esticar
      const nova = Math.max(vw / width, vh / height);
      const v = viewRef.current;
      const antiga = tamanhoRef.current.escala100;
      const rel = primeiraVez ? 1 : v.z / antiga;
      // Mantém o ponto do mundo que estava no centro da tela
      const cx = primeiraVez ? width / 2 : (tamanhoRef.current.w / 2 - v.x) / v.z;
      const cy = primeiraVez ? height / 2 : (tamanhoRef.current.h / 2 - v.y) / v.z;
      tamanhoRef.current = { w: vw, h: vh, escala100: nova };
      v.z = rel * nova;
      v.x = vw / 2 - cx * v.z;
      v.y = vh / 2 - cy * v.z;
      prenderVisaoEm(v, vw, vh, width, height);
      primeiraVez = false;
      zoomMostradoRef.current = v.z / nova;
      setZoomUi(v.z / nova);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const draw = (time: number) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;

      // Mundo novo com outro tamanho: a câmera recomeça no centro
      if (mundoRef.current.w !== width || mundoRef.current.h !== height) {
        width = mundoRef.current.w;
        height = mundoRef.current.h;
        primeiraVez = true;
        resize();
      }
      const cache = terrainCacheRef.current;
      if (!cache || cache.grade !== gradeRef.current || cache.seed !== seedRef.current) {
        const mundo = desenharTerreno(gradeRef.current, seedRef.current);
        terrainCacheRef.current = {
          grade: gradeRef.current,
          seed: seedRef.current,
          w: width,
          h: height,
          canvas: mundo.canvas,
          mini: mundo.mini,
          blocos: new Map(),
          mapaTerra: mundo.mapaTerra,
        };
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#163D5C';
      ctx.fillRect(0, 0, vw, vh);
      const visao = viewRef.current;
      if (seguirRef.current && selectedIdRef.current !== null) {
        const alvo = posMapRef.current.get(selectedIdRef.current);
        if (alvo) {
          // Segue o cidadão com suavidade, aproximando um pouco se o zoom estiver no mapa inteiro
          const esc = tamanhoRef.current.escala100;
          if (visao.z < 2.5 * esc) visao.z += (2.5 * esc - visao.z) * 0.1;
          const ax = vw / 2 - alvo.x * width * visao.z;
          const ay = vh / 2 - alvo.y * height * visao.z;
          visao.x += (ax - visao.x) * 0.12;
          visao.y += (ay - visao.y) * 0.12;
          prenderVisaoEm(visao, vw, vh, width, height);
          if (Math.abs(visao.z / esc - zoomMostradoRef.current) > 0.02) {
            zoomMostradoRef.current = visao.z / esc;
            setZoomUi(visao.z / esc);
          }
        }
      }
      // Mar aberto em volta do mapa: ondas esparsas que acompanham a vista
      {
        ctx.setTransform(visao.z, 0, 0, visao.z, visao.x, visao.y);
        // Muito afastado (mundo gigante) a vista cobre milhões de pixels do mundo: espaça as ondas para não varrer tudo
        const nOndas = (vw / visao.z / 34) * (vh / visao.z / 34);
        const passo = 34 * Math.max(1, Math.ceil(Math.sqrt(nOndas / 12000)));
        const x0 = Math.floor(-visao.x / visao.z / passo) - 1;
        const x1 = Math.ceil((vw - visao.x) / visao.z / passo) + 1;
        const y0 = Math.floor(-visao.y / visao.z / passo) - 1;
        const y1 = Math.ceil((vh - visao.y) / visao.z / passo) + 1;
        for (let gx = x0; gx <= x1; gx++) {
          for (let gy = y0; gy <= y1; gy++) {
            const wx = gx * passo;
            const wy = gy * passo;
            if (wx > -6 && wx < width + 6 && wy > -6 && wy < height + 6) continue; // dentro do mapa: só o terreno
            const h = Math.abs(Math.sin(gx * 127.1 + gy * 311.7) * 43758.5453) % 1;
            if (h < 0.55) continue;
            const fase = Math.floor(time / 700 + h * 10) % 2;
            ctx.fillStyle = fase === 0 ? 'rgba(125,190,230,0.22)' : 'rgba(125,190,230,0.12)';
            const ox = Math.floor(h * 20);
            ctx.fillRect(wx + ox, wy + Math.floor(h * 14), 8, 1);
            ctx.fillRect(wx + ox + 2, wy + Math.floor(h * 14) + 2, 5, 1);
          }
        }
      }
      ctx.setTransform(visao.z, 0, 0, visao.z, visao.x, visao.y);
      ctx.imageSmoothingEnabled = false;
      desenharTerrenoNaTela(ctx, terrainCacheRef.current!, gradeRef.current, visao, vw, vh);
      // Estradas de terra (trânsito real dos mobs), refeitas no máximo a cada meio segundo
      {
        const er = estradasRef.current;
        const tr = estradasRedeRef.current;
        const terr = gradeRef.current;
        if (!tr || tr.cel.length === 0) {
          er.canvas = null;
          er.ref = undefined;
        } else if (
          (er.ref !== tr || er.grade !== terr || er.w !== width || er.h !== height || er.infra !== infraRef.current) &&
          time - er.t > 500
        ) {
          if (!pavimentoRef.current || pavimentoRef.current.length !== tr.cols * tr.rows || er.grade !== terr) {
            pavimentoRef.current = new Uint8Array(tr.cols * tr.rows);
          }
          er.canvas = construirEstradas(width, height, tr, terr, infraRef.current, pavimentoRef.current);
          er.infra = infraRef.current;
          er.ref = tr;
          er.grade = terr;
          er.w = width;
          er.h = height;
          er.t = time;
        }
        if (er.canvas) ctx.drawImage(er.canvas, 0, 0, width, height);
      }
      // Ninguém mora, trabalha ou anda na água: tudo é puxado para a terra firme mais próxima
      const mapaTerra = terrainCacheRef.current!.mapaTerra;
      const cacheTerreno = terrainCacheRef.current!;
      const portosAtivos = empresasRef.current.filter((e) => e.ativa && e.porto);
      const casaEmTerra = (c: Cidadao) => paraTerra(mapaTerra, c.homeX, c.homeY);

      const shimmerTick = Math.floor(time / 550) % 2;
      if (shimmerTick === 0) {
        ctx.fillStyle = 'rgba(186, 230, 253, 0.14)';
        ctx.fillRect(14, 18, 6, 2);
        ctx.fillRect(width - 28, height - 24, 8, 2);
        ctx.fillRect(22, height - 30, 6, 2);
      }

      if (congelamentoRef.current) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.5, Math.min(width, height) * 0.14, 0, Math.PI * 2);
        ctx.stroke();
      }

      const list = cidadaosRef.current;
      const vivos = list.filter((c) => c.vivo);

      // (as avenidas em cruz no centro saíram: o Estado pavimenta as trilhas que os mobs formaram)

      const temOficiais =
        temPrefeituraRef.current ??
        (politicaMetaRef.current.pol > 0 ||
          politicaMetaRef.current.serv > 0 ||
          vivos.some((c) => c.cargo === 'Político' || c.cargo === 'Servidor Público'));
      drawCivicBuildings(
        ctx,
        width,
        height,
        temOficiais,
        saudeRef.current,
        eduRef.current,
        time,
        locaisCivicos(gradeRef.current),
        policiaRef.current
      );

      // 1. Casas (cada uma com dono e moradores) e lavouras, de trás para a frente
      const casasLista = casasRef.current;
      if (casasLista) {
        const porIdC = new Map(list.map((c) => [c.id, c]));
        const ordenadas = [...casasLista].sort((a, b) => a.y - b.y);
        for (const h of ordenadas) {
          const pos = paraTerra(mapaTerra, h.x, h.y);
          const hx = pos.x * width;
          const hy = pos.y * height;
          if (!h.publica) {
            const dono = h.donoId !== null ? porIdC.get(h.donoId) : undefined;
            const ref = dono ?? porIdC.get(h.moradoresIds[0]);
            if (!h.predio && dono && dono.profissao === 'fazendeiro' && dono.empresaId === null && dono.idadeDias >= 16 * 365) {
              drawLavoura(ctx, hx + 11, hy - 7, 20, 12, dono.graos / 30);
            }
            if (h.predio) drawPixelPredio(ctx, hx, hy, h.moradoresIds.length / Math.max(1, h.capacidade), time);
            else drawPixelHouse(ctx, hx, hy, h.nivel, ref?.tier ?? 'Classe Trabalhadora', ref?.profissao ?? 'artesao', time);
            const alugaSe = !h.predio && h.paraAlugar && h.moradoresIds.length === 0;
            if (h.aVenda || alugaSe) {
              // Placa de "vende-se" (amarela) ou "aluga-se" (verde)
              ctx.fillStyle = '#78350F';
              ctx.fillRect(Math.floor(hx) + 9, Math.floor(hy) - 6, 1, 9);
              ctx.fillStyle = alugaSe ? '#4ADE80' : '#FDE047';
              ctx.fillRect(Math.floor(hx) + 6, Math.floor(hy) - 9, 7, 4);
              ctx.fillStyle = '#7C2D12';
              ctx.fillRect(Math.floor(hx) + 8, Math.floor(hy) - 8, 3, 1);
            }
          }
          if (casaSelRef.current === h.id || casaHoverRef.current === h.id) {
            ctx.save();
            ctx.strokeStyle = casaSelRef.current === h.id ? 'rgba(125,211,252,0.95)' : 'rgba(255,255,255,0.55)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([3, 2]);
            const m = h.publica ? 18 : h.predio ? 15 : 12;
            ctx.strokeRect(Math.floor(hx) - m, Math.floor(hy) - m - 4, m * 2, m * 2 + 6);
            ctx.restore();
          }
        }
      } else {
        const sortedHomes = [...vivos].sort((a, b) => a.homeY - b.homeY);
        for (const c of sortedHomes) {
          const casa = casaEmTerra(c);
          if (c.profissao === 'fazendeiro' && c.empresaId === null && c.idadeDias >= 16 * 365) {
            drawLavoura(ctx, casa.x * width + 11, casa.y * height - 7, 20, 12, c.graos / 30);
          }
          drawPixelHouse(ctx, casa.x * width, casa.y * height, c.nivelCasa, c.tier, c.profissao, time);
        }
      }

      const activeCompanies = empresasRef.current.filter((e) => e.ativa).sort((a, b) => a.y - b.y);
      for (const emp of activeCompanies) {
        const sede = sedeEmpresa(cacheTerreno, emp);
        if (emp.porto) {
          const rumo = margemMaisProxima(cacheTerreno.grade, emp.x, emp.y);
          drawPixelPorto(ctx, sede.x * width, sede.y * height, rumo.dx, rumo.dy, time);
        } else if (emp.setor === 'banco') {
          const bi = bancoRef.current;
          drawPixelBanco(ctx, sede.x * width, sede.y * height, bi?.cofre ?? emp.caixa, !!bi?.insolvente, false, time);
        } else if (emp.setor === 'seguradora') {
          const si = seguradoraRef.current;
          drawPixelSeguradora(
            ctx,
            sede.x * width,
            sede.y * height,
            si?.caixa ?? emp.caixa,
            false,
            si?.fatorRisco ?? 1,
            false,
            time
          );
        } else if (emp.setor === 'bar' || emp.setor === 'teatro' || emp.setor === 'jornal' || emp.setor === 'radio') {
          drawPixelLazer(ctx, sede.x * width, sede.y * height, emp, time);
        } else {
          drawPixelCompany(ctx, sede.x * width, sede.y * height, emp, time);
        }
        // Bens de capital prontos ao lado do prédio e obra em andamento (andaime + barra de progresso)
        (emp.capital ?? []).forEach((b, k) => {
          drawBemCapital(ctx, sede.x * width - 24 - k * 11, sede.y * height + 4, b.tipo, time);
        });
        if (emp.obra) {
          drawObraCapital(
            ctx,
            sede.x * width + 24,
            sede.y * height + 6,
            emp.obra.diasFeitos / Math.max(1, emp.obra.diasPrazo),
            emp.obra.diasParada > 0,
            time
          );
        }
        if (empresaSelRef.current === emp.id || empresaHoverRef.current === emp.id) {
          const sel = empresaSelRef.current === emp.id;
          ctx.strokeStyle = sel ? 'rgba(250, 204, 21, 0.95)' : 'rgba(226, 232, 240, 0.7)';
          ctx.lineWidth = (sel ? 2 : 1.5) / visao.z;
          ctx.setLineDash([4 / visao.z, 3 / visao.z]);
          ctx.strokeRect(sede.x * width - 18, sede.y * height - 22, 36, 37);
          ctx.setLineDash([]);
        }
      }

      // Quando a seguradora quebra, o prédio permanece no mapa com tábuas na porta até reabrir
      if (
        seguradoraRef.current?.falida &&
        !activeCompanies.some((e) => e.setor === 'seguradora')
      ) {
        const pSeg = locaisCivicos(gradeRef.current).seguradora;
        drawPixelSeguradora(
          ctx,
          pSeg.x * width,
          pSeg.y * height,
          0,
          true,
          seguradoraRef.current.fatorRisco,
          false,
          time
        );
      }

      // Esqueletos de obras abandonadas: o malinvestimento fica visível no mapa por alguns meses
      for (const r of ruinasRef.current) {
        const p = paraTerra(mapaTerra, r.x, r.y);
        drawRuina(ctx, p.x * width + 24, p.y * height + 6);
      }

      // 1.5 Draw Live Supply-Chain Trade Flows (Elo 1 -> Elo 2 -> Elo 3 Stores -> Citizens)
      const rotas = rotasRef.current;
      if (rotas.length > 0) {
        const pulse = (time * 0.0014) % 1;
        for (let idx = 0; idx < rotas.length; idx++) {
          const r = rotas[idx];
          const de = paraTerra(mapaTerra, r.fromX, r.fromY);
          const para = paraTerra(mapaTerra, r.toX, r.toY);
          const x1 = de.x * width;
          const y1 = de.y * height;
          const x2 = para.x * width;
          const y2 = para.y * height;

          ctx.save();
          ctx.beginPath();
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = r.tipo === 'b2c_varejo' ? 1 : 1.4;
          ctx.strokeStyle =
            r.tipo === 'b2b_insumo'
              ? 'rgba(250, 204, 21, 0.36)'
              : r.tipo === 'b2b_atacado'
                ? 'rgba(56, 189, 248, 0.45)'
                : 'rgba(16, 185, 129, 0.25)';
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.restore();

          const t = (pulse + idx * 0.17) % 1;
          const px = x1 + (x2 - x1) * t;
          const py = y1 + (y2 - y1) * t;
          ctx.fillStyle =
            r.tipo === 'b2b_insumo'
              ? '#FACC15'
              : r.tipo === 'b2b_atacado'
                ? '#38BDF8'
                : '#10B981';
          ctx.fillRect(Math.floor(px) - 2, Math.floor(py) - 2, 4, 4);
        }
      }

      // Relógio do dia: manhã, tarde e noite dentro de cada pulso (em avanço rápido fica sempre na tarde)
      {
        const rel = relogioRef.current;
        if (rel.dia !== diaRef.current) {
          rel.dia = diaRef.current;
          rel.t = time;
        }
        const pulsoRel = pulsoMsRef.current;
        const longo = Math.max(1500, pulsoRel);
        const fracao = Math.min(0.999, (time - rel.t) / (longo * 0.95));
        const trc = tempoRealRef.current;
        const horaRT = trc?.ativo ? trc.fracRef.current * 24 : -1;
        const nova: PeriodoDia = horaRT >= 0
          ? horaRT >= 6 && horaRT < 12 ? 'manha' : horaRT >= 12 && horaRT < 18 ? 'tarde' : 'noite'
          : pulsoRel < 700 ? 'tarde' : fracao < 1 / 3 ? 'manha' : fracao < 2 / 3 ? 'tarde' : 'noite';
        if (nova !== rel.fase) {
          rel.fase = nova;
          onFaseDiaRef.current?.(nova);
        }
      }
      const faseAtual = relogioRef.current.fase;
      const escondidos = escondidosRef.current;
      escondidos.clear();
      gastoCaminhoRef.current = 0;

      // 2. Update Movement & Draw Citizens
      const posMap = posMapRef.current; 
      const activeIds = new Set<number>();

      interface RenderAgent {
        c: Cidadao;
        px: number;
        py: number;
        isMoving: boolean;
        facingRight: boolean;
        cadencia: number;
        phase: number;
        /** Pescador no mar: desenhado dentro de um barco (0 = no cais) */
        barco: boolean;
        /** Indo ou voltando do trabalho de carro: desenha o carro no lugar da pessoa. */
        carro?: boolean;
      }
      const renderList: RenderAgent[] = [];

      for (const c of vivos) {
        activeIds.add(c.id);
        let p = posMap.get(c.id);
        if (!p) {
          const inicio = paraTerra(mapaTerra, c.x, c.y);
          p = {
            x: inicio.x,
            y: inicio.y,
            x0: inicio.x,
            y0: inicio.y,
            tx: Number.NaN,
            ty: Number.NaN,
            dx: inicio.x,
            dy: inicio.y,
            t0: time,
            phase: Math.random() * Math.PI * 2,
            facingRight: Math.random() > 0.5,
            rx: inicio.x,
            ry: inicio.y,
            atraso: 0,
            ritmo: 1,
            jan: 0,
            curva: 0,
            rota: null,
            rotaAc: [],
            modo: 'pe',
            durF: 0,
            rtX: inicio.x,
            rtY: inicio.y,
            rtPts: [],
            rtI: 0,
            rtChave: '',
            wx: 0,
            wy: 0,
            wtx: 0,
            wty: 0,
            proximaIdeia: time + Math.random() * 4000,
            tUlt: time,
            cadencia: 120 + Math.random() * 90,
          };
          posMap.set(c.id, p);
        }

        // Novo destino vindo da simulação. Cada mob decide sozinho quando sair (atraso), em que ritmo
        // andar e por qual caminho (curva leve), então ninguém marcha em sincronia com os outros.
        // Pulso longo (Dia/Semana) = caminhada lenta; pulso curto (Mês/Ano) = quase teleporte.
        const pulso = pulsoMsRef.current;
        let pontoRota = c.rota ? c.rota.principal : undefined;
        const alvoX = c.targetX;
        const alvoY = c.targetY;
        let novoAlvo = p.tx !== alvoX || p.ty !== alvoY;
        if (novoAlvo && gastoCaminhoRef.current > 8 && gradeRef.current) {
          // Muita busca de caminho neste quadro (mundo grande): quem precisa de desvio espera o próximo
          const d0 = paraTerra(mapaTerra, alvoX, alvoY);
          if (!linhaLivre(gradeRef.current, p.rx, p.ry, d0.x, d0.y)) novoAlvo = false;
        }
        if (novoAlvo) {
          p.x0 = p.rx;
          p.y0 = p.ry;
          p.tx = alvoX;
          p.ty = alvoY;
          // Destino sempre em terra firme
          const destino = paraTerra(mapaTerra, alvoX, alvoY);
          p.dx = destino.x;
          p.dy = destino.y;
          // Quem foi de carro hoje começa o dia em casa. Sem isso o trajeto casa→trabalho nunca aparece:
          // ontem o mob já terminou no trabalho, então a viagem de hoje (trabalho→trabalho) tem ~0 células,
          // cai em "perto" e ele fica a pé.
          if (c.carro && c.carroDia === diaRef.current && gradeRef.current) {
            const gc = gradeRef.current;
            const casa = casaEmTerra(c);
            const perto = R.transporte.pe.pertoCelulas;
            const jaNoDestino = Math.hypot((p.dx - p.x0) * gc.cols, (p.dy - p.y0) * gc.rows) <= perto;
            const casaLonge = Math.hypot((p.dx - casa.x) * gc.cols, (p.dy - casa.y) * gc.rows) > perto;
            if (jaNoDestino && casaLonge) {
              p.x0 = casa.x;
              p.y0 = casa.y;
              p.rx = casa.x;
              p.ry = casa.y;
            }
          }
          p.t0 = time;
          // Largada espalhada por mais de um pulso inteiro e duração própria: cada um sai numa hora diferente
          // Cada um sai numa hora um pouco diferente, mas todos chegam antes do próximo pulso
          p.jan = 0;
          p.atraso = Math.random() * 0.12;
          p.ritmo = 0.45 + Math.random() * 0.4;
          p.curva = (Math.random() - 0.5) * 0.5;
          if (Math.abs(p.dx - p.x0) > 0.0015) p.facingRight = p.dx > p.x0;
          // Se a linha reta passa por pico, mar fundo ou terreno lento, segue o caminho que contorna
          p.rota = null;
          p.rotaAc = [];
          const g = gradeRef.current;
          // O arco de cada um também não pode passar por cima de um obstáculo: se passar, vai reto
          if (g && linhaLivre(g, p.x0, p.y0, p.dx, p.dy) && !arcoLivre(g, p.x0, p.y0, p.dx, p.dy, p.curva)) p.curva = 0;
          if (g && !linhaLivre(g, p.x0, p.y0, p.dx, p.dy)) {
            const tc = performance.now();
            const rota = acharCaminho(g, p.x0, p.y0, p.dx, p.dy);
            gastoCaminhoRef.current += performance.now() - tc;
            if (rota && rota.length > 0) {
              p.rota = rota;
              let ac = 0;
              let ax = p.x0;
              let ay = p.y0;
              for (const q of rota) {
                ac += Math.hypot(q.x - ax, q.y - ay);
                p.rotaAc.push(ac);
                ax = q.x;
                ay = q.y;
              }
              p.curva = 0;
            }
          }
          // Longe (fora da vizinhança) e com carro: vai de carro, pela estrada. Perto: a pé.
          const celulas = g ? Math.hypot((p.dx - p.x0) * g.cols, (p.dy - p.y0) * g.rows) : 0;
          const longe = celulas > R.transporte.pe.pertoCelulas;
          p.modo = c.carro && longe && c.idadeDias >= 18 * 365 ? 'carro' : 'pe';
          if (p.modo === 'carro') {
            const re = rotaPelaEstrada(estradasRedeRef.current, p.x0, p.y0, p.dx, p.dy);
            if (re && re.pts.length > 0) {
              p.rota = re.pts;
              p.rotaAc = [];
              let ac = 0;
              let ax = p.x0;
              let ay = p.y0;
              for (const q of re.pts) {
                ac += Math.hypot(q.x - ax, q.y - ay);
                p.rotaAc.push(ac);
                ax = q.x;
                ay = q.y;
              }
              p.curva = 0;
            }
          }
          // Duração proporcional ao caminho: a pé ~45 células cabem num pulso; de carro anda ~3x mais
          const comp = g && p.rota && p.rotaAc.length > 0 ? p.rotaAc[p.rotaAc.length - 1] * Math.max(g.cols, g.rows) * 0.8 : celulas;
          p.durF =
            p.modo === 'carro'
              ? Math.min(0.55, Math.max(0.08, comp / (45 * 3.2)))
              : Math.min(0.85, Math.max(0.12, (comp / 45) * (p.ritmo / 0.65)));
        }
        const janela = p.jan > 0 ? p.jan : Math.max(250, pulso * 0.95);
        const inicio = p.t0 + janela * p.atraso;
        // A viagem dura o tempo do caminho: quem mora perto chega logo, quem vai longe a pé demora o pulso
        // quase todo e quem vai de carro chega bem antes
        const duracao = Math.max(200, janela * (p.durF > 0 ? p.durF : p.ritmo));
        const k = Math.min(1, Math.max(0, (time - inicio) / duracao));
        const suave = k * k * (3 - 2 * k);
        const dx = p.dx - p.x0;
        const dy = p.dy - p.y0;
        const dist = Math.hypot(dx, dy);
        // Desvio perpendicular: o caminho faz um arco em vez de uma linha reta
        const arco = Math.sin(Math.PI * suave) * p.curva * dist;
        const nx = dist > 0 ? -dy / dist : 0;
        const ny = dist > 0 ? dx / dist : 0;
        p.rx = p.x0 + dx * suave + nx * arco;
        p.ry = p.y0 + dy * suave + ny * arco;
        let rotaDesvio = false;
        if (p.rota && p.rotaAc.length > 0) {
          const total = p.rotaAc[p.rotaAc.length - 1];
          const alvoD = total * suave;
          let i = 0;
          while (i < p.rotaAc.length - 1 && p.rotaAc[i] < alvoD) i++;
          const ini = i === 0 ? 0 : p.rotaAc[i - 1];
          const ax = i === 0 ? p.x0 : p.rota[i - 1].x;
          const ay = i === 0 ? p.y0 : p.rota[i - 1].y;
          const seg = p.rotaAc[i] - ini;
          const u = seg > 0 ? Math.min(1, Math.max(0, (alvoD - ini) / seg)) : 1;
          p.rx = ax + (p.rota[i].x - ax) * u;
          p.ry = ay + (p.rota[i].y - ay) * u;
          if (k < 1 && Math.abs(p.rota[i].x - ax) > 0.0015) p.facingRight = p.rota[i].x > ax;
          rotaDesvio = k < 1;
        }
        let naRota = k < 1 && (dist > 0.004 || rotaDesvio);
        let rtChegou: boolean | null = null;

        // Modo tempo real: o mob segue o ponto da rotina da hora (noite/manhã/tarde/noite), por caminho,
        // a velocidade constante de terreno (~50 células por hora de jogo no 1x)
        const trm = tempoRealRef.current;
        if (trm?.ativo && gradeRef.current) {
          const g = gradeRef.current;
          const hora = trm.fracRef.current * 24;
          const fRT: PeriodoDia = hora >= 6 && hora < 12 ? 'manha' : hora >= 12 && hora < 18 ? 'tarde' : 'noite';
          const alvo = c.rota ? c.rota[fRT] : undefined;
          const ax = alvo ? alvo.x : c.targetX;
          const ay = alvo ? alvo.y : c.targetY;
          if (alvo) pontoRota = alvo;
          const chave = `${ax.toFixed(4)},${ay.toFixed(4)}`;
          const dest = paraTerra(mapaTerra, ax, ay);
          const adiar =
            p.rtChave !== '' && p.rtChave !== chave && gastoCaminhoRef.current > 8 && !linhaLivre(g, p.rtX, p.rtY, dest.x, dest.y);
          if (p.rtChave !== chave && !adiar) {
            if (p.rtChave === '') {
              p.rtX = dest.x;
              p.rtY = dest.y;
              p.rtPts = [];
              p.rtI = 0;
            } else {
              const tc = performance.now();
              const longeRT = Math.hypot((dest.x - p.rtX) * g.cols, (dest.y - p.rtY) * g.rows) > R.transporte.pe.pertoCelulas;
              p.modo = c.carro && longeRT && c.idadeDias >= 18 * 365 ? 'carro' : 'pe';
              const pelaEstrada = p.modo === 'carro' ? rotaPelaEstrada(estradasRedeRef.current, p.rtX, p.rtY, dest.x, dest.y) : null;
              const rota = pelaEstrada
                ? pelaEstrada.pts
                : linhaLivre(g, p.rtX, p.rtY, dest.x, dest.y)
                  ? null
                  : acharCaminho(g, p.rtX, p.rtY, dest.x, dest.y);
              gastoCaminhoRef.current += performance.now() - tc;
              p.rtPts = rota && rota.length > 0 ? rota : [dest];
              p.rtI = 0;
            }
            p.rtChave = chave;
          }
          const dtRT = Math.min(100, Math.max(0, time - p.tUlt)) / 1000;
          // a pé: ~35 células por hora de jogo, mais devagar no mato e no morro; de carro: ~3x mais rápido
          let passo =
            p.modo === 'carro' && p.rtI < p.rtPts.length
              ? 7 * 3.2 * velocidadeRef.current * dtRT
              : 7 * velocidadeRef.current * Math.max(0.05, velocidadeEm(g, p.rtX, p.rtY)) * dtRT; // em células
          while (p.rtI < p.rtPts.length && passo > 0) {
            const q = p.rtPts[p.rtI];
            const dxc = (q.x - p.rtX) * g.cols;
            const dyc = (q.y - p.rtY) * g.rows;
            const d = Math.hypot(dxc, dyc);
            if (Math.abs(dxc) > 0.05) p.facingRight = dxc > 0;
            if (d <= passo) {
              p.rtX = q.x;
              p.rtY = q.y;
              passo -= d;
              p.rtI++;
            } else {
              p.rtX += (dxc / d / g.cols) * passo;
              p.rtY += (dyc / d / g.rows) * passo;
              passo = 0;
            }
          }
          p.rx = p.rtX;
          p.ry = p.rtY;
          rtChegou = p.rtI >= p.rtPts.length;
          naRota = !rtChegou;
          rotaDesvio = !rtChegou;
        }

        // Autonomia: independente da simulação (inclusive pausada), cada um decide sozinho quando dar uma volta
        // e quando ficar parado, com raio, velocidade e pausas próprios. Nunca todos parados ao mesmo tempo.
        const dtMs = Math.min(100, Math.max(0, time - p.tUlt));
        p.tUlt = time;
        if (time >= p.proximaIdeia) {
          const ficaQuieto = Math.random() < 0.25;
          const raio = 0.008 + Math.random() * 0.024;
          const ang = Math.random() * Math.PI * 2;
          p.wtx = ficaQuieto ? p.wx : Math.cos(ang) * raio;
          p.wty = ficaQuieto ? p.wy : Math.sin(ang) * raio * 0.8;
          p.proximaIdeia = time + 700 + Math.random() * 3800;
        }
        const velocidade = 0.0045 * 0.5 * velocidadeRef.current * (0.7 + p.cadencia / 300); // unidades do mapa por segundo
        const faltaX = p.wtx - p.wx;
        const faltaY = p.wty - p.wy;
        const faltaD = Math.hypot(faltaX, faltaY);
        const andandoAtoa = faltaD > 0.0004;
        if (andandoAtoa) {
          const mover = Math.min(faltaD, (velocidade * dtMs) / 1000);
          p.wx += (faltaX / faltaD) * mover;
          p.wy += (faltaY / faltaD) * mover;
          if (!naRota && Math.abs(faltaX) > 0.0008) p.facingRight = faltaX > 0;
        }
        // O passeio à toa e a curva do caminho também não entram na água
        const emCarro = p.modo === 'carro' && naRota;
        const pe = emCarro
          ? { x: p.rx, y: p.ry }
          : rotaDesvio
          ? gradeRef.current && velocidadeEm(gradeRef.current, p.rx + p.wx, p.ry + p.wy) > 0
            ? { x: p.rx + p.wx, y: p.ry + p.wy }
            : { x: p.rx, y: p.ry }
          : paraTerra(mapaTerra, p.rx + p.wx, p.ry + p.wy);
        p.x = pe.x;
        p.y = pe.y;
        let isMoving = naRota || andandoAtoa;

        // Pescadores adultos saem de barco: ficam um tempo no cais, vão para o mar, pescam e voltam
        let noBarco = false;
        if (c.profissao === 'pescador' && c.idadeDias >= 16 * 365) {
          const ponto = pontoDePesca(cacheTerreno, c, portosAtivos);
          const periodo = 24000 + (c.id % 7) * 3500;
          const fase = ((time + c.id * 977) % periodo) / periodo;
          let u: number;
          if (fase < 0.08) u = fase / 0.08;
          else if (fase < 0.62) u = 1;
          else if (fase < 0.7) u = 1 - (fase - 0.62) / 0.08;
          else u = 0;
          const us = u * u * (3 - 2 * u);
          if (u > 0.02) {
            const derivaX = Math.sin(time / 2300 + c.id) * 0.004 * us;
            const derivaY = Math.cos(time / 2900 + c.id * 1.7) * 0.003 * us;
            p.x = ponto.shore.x + (ponto.sea.x - ponto.shore.x) * us + derivaX;
            p.y = ponto.shore.y + (ponto.sea.y - ponto.shore.y) * us + derivaY;
            noBarco = true;
            isMoving = false;
            const indo = fase < 0.62;
            p.facingRight = indo ? ponto.sea.x >= ponto.shore.x : ponto.shore.x >= ponto.sea.x;
          } else {
            // No cais, anda só um pouco pelas tábuas
            p.x = ponto.shore.x + p.wx * 0.3;
            p.y = ponto.shore.y + p.wy * 0.3;
          }
        }

        // Entrou no prédio (casa, empresa, bar, teatro, escola, Palácio): some do mapa até sair
        if (c.onibusDia === diaRef.current && isMoving && !noBarco) escondidos.add(c.id);
        if (pontoRota?.dentro && !noBarco && (rtChegou ?? (k >= 1 || Math.hypot(p.rx - p.dx, p.ry - p.dy) < 0.012))) escondidos.add(c.id);

        // Respiração leve, com frequência própria de cada um (só no desenho)
        const respira = isMoving ? 0 : Math.sin(time * (0.0012 + (p.cadencia % 7) * 0.0002) + p.phase) * 0.0012;

        renderList.push({
          c,
          px: p.x * width,
          py: (p.y + respira) * height,
          isMoving,
          facingRight: p.facingRight,
          cadencia: p.cadencia,
          phase: p.phase,
          barco: noBarco,
          carro: (emCarro || (c.carroDia === diaRef.current && naRota)) && !noBarco,
        });
      }

      renderList.sort((a, b) => a.py - b.py);

      // Lotação: vans levam os passageiros do bairro ao trabalho e voltam; motorista e passageiros vão dentro
      {
        const cacheRotas = rotasCaminhaoRef.current;
        const g = gradeRef.current;
        linhasRef.current.forEach((l, i) => {
          escondidos.add(l.motoristaId);
          // mundos salvos antigos podem não ter paradas; usa ox,oy como parada única
          const paradasOrig = l.paradas && l.paradas.length > 0 ? l.paradas : [{ x: l.ox, y: l.oy }];
          const chaveParadas = paradasOrig.map((p) => `${p.x.toFixed(3)},${p.y.toFixed(3)}`).join(';');
          const chave = `${estradasRedeRef.current?.chave ?? ''}bus${chaveParadas}>${l.dx.toFixed(4)},${l.dy.toFixed(4)}`;
          let r = cacheRotas.get(chave);
          if (!r) {
            const paradasTerra = paradasOrig.map((p) => paraTerra(mapaTerra, p.x, p.y));
            const d = paraTerra(mapaTerra, l.dx, l.dy);
            const pontos = [...paradasTerra, d];
            const pts: { x: number; y: number }[] = [pontos[0]];
            const ac: number[] = [0];
            // distância acumulada em cada parada para embarcar passageiros ao passar
            const paradasAc: number[] = [0];
            for (let j = 0; j < pontos.length - 1; j++) {
              const a = pontos[j];
              const b = pontos[j + 1];
              if (Math.hypot(b.x - a.x, b.y - a.y) > 1e-6) {
                // veículo vai pela estrada; sem estrada que ligue as pontas, contorna os obstáculos pela trilha
                const viaEstrada = rotaPelaEstrada(estradasRedeRef.current, a.x, a.y, b.x, b.y);
                const meio = viaEstrada
                  ? viaEstrada.pts.slice(0, -1)
                  : g && !linhaLivre(g, a.x, a.y, b.x, b.y)
                    ? acharCaminho(g, a.x, a.y, b.x, b.y)
                    : null;
                const trecho = [...(meio ?? []), b];
                for (const p of trecho) {
                  const ant = pts[pts.length - 1];
                  pts.push(p);
                  ac.push(ac[ac.length - 1] + Math.hypot((p.x - ant.x) * width, (p.y - ant.y) * height));
                }
              }
              if (j + 1 < paradasTerra.length) paradasAc.push(ac[ac.length - 1]);
            }
            if (pts.length === 1) {
              pts.push(d);
              ac.push(0);
            }
            r = { pts, ac, paradasAc };
            cacheRotas.set(chave, r);
          }
          const total = r.ac[r.ac.length - 1];
          const periodo = Math.max(8000, total * 80) + (i % 4) * 1500;
          const fase = ((time / Math.max(0.25, velocidadeRef.current) + i * 2477) % periodo) / periodo;
          // espera no ponto (0-0.08), vai (0.08-0.48), desembarque (0.48-0.56), volta (0.56-1)
          const u = fase < 0.08 ? 0 : fase < 0.48 ? (fase - 0.08) / 0.4 : fase < 0.56 ? 1 : 1 - (fase - 0.56) / 0.44;
          const alvo = total * u;
          let k = 1;
          while (k < r.ac.length - 1 && r.ac[k] < alvo) k++;
          const seg = r.ac[k] - r.ac[k - 1];
          const f = seg > 0 ? (alvo - r.ac[k - 1]) / seg : 0;
          const x = (r.pts[k - 1].x + (r.pts[k].x - r.pts[k - 1].x) * f) * width;
          const y = (r.pts[k - 1].y + (r.pts[k].y - r.pts[k - 1].y) * f) * height;
          const dir = r.pts[k].x - r.pts[k - 1].x;
          const indo = fase < 0.52;
          let aBordo = 0;
          if (indo && l.passageiros > 0) {
            const marcas = r.paradasAc;
            if (marcas && marcas.length > 0) {
              let embarques = 0;
              for (let m = 0; m < marcas.length; m++) {
                if (alvo >= marcas[m] - 1e-3) embarques++;
              }
              const teto = Math.min(10, l.passageiros);
              aBordo = Math.max(1, Math.round((embarques / marcas.length) * teto));
            } else {
              aBordo = Math.min(10, l.passageiros);
            }
          }
          drawPixelVan(ctx, x, y, indo ? dir >= 0 : dir < 0, aBordo, selectedIdRef.current === l.motoristaId);
        });
      }

      // Frete: caminhões indo do vendedor ao comprador e voltando; o motorista vai dentro
      {
        const viagens = viagensRef.current;
        const cacheRotas = rotasCaminhaoRef.current;
        if (cacheRotas.size > 300) cacheRotas.clear();
        const g = gradeRef.current;
        viagens.forEach((v, i) => {
          escondidos.add(v.motoristaId);
          const chave = `${estradasRedeRef.current?.chave ?? ''}${v.ox.toFixed(4)},${v.oy.toFixed(4)}>${v.dx.toFixed(4)},${v.dy.toFixed(4)}`;
          let r = cacheRotas.get(chave);
          if (!r) {
            const o = paraTerra(mapaTerra, v.ox, v.oy);
            const d = paraTerra(mapaTerra, v.dx, v.dy);
            // veículo vai pela estrada; sem estrada que ligue as pontas, contorna os obstáculos pela trilha
            const viaEstrada = rotaPelaEstrada(estradasRedeRef.current, o.x, o.y, d.x, d.y);
            const meio = viaEstrada
              ? viaEstrada.pts.slice(0, -1)
              : g && !linhaLivre(g, o.x, o.y, d.x, d.y)
                ? acharCaminho(g, o.x, o.y, d.x, d.y)
                : null;
            const pts = [o, ...(meio ?? []), d];
            const ac: number[] = [0];
            for (let k = 1; k < pts.length; k++) ac.push(ac[k - 1] + Math.hypot((pts[k].x - pts[k - 1].x) * width, (pts[k].y - pts[k - 1].y) * height));
            r = { pts, ac };
            cacheRotas.set(chave, r);
          }
          const total = r.ac[r.ac.length - 1];
          const periodo = Math.max(9000, total * 90) + (i % 5) * 1700;
          const fase = ((time / Math.max(0.25, velocidadeRef.current) + i * 3331) % periodo) / periodo;
          // vai (0-0.45), descarrega (0.45-0.55), volta (0.55-1)
          const u = fase < 0.45 ? fase / 0.45 : fase < 0.55 ? 1 : 1 - (fase - 0.55) / 0.45;
          const alvo = total * u;
          let k = 1;
          while (k < r.ac.length - 1 && r.ac[k] < alvo) k++;
          const seg = r.ac[k] - r.ac[k - 1];
          const f = seg > 0 ? (alvo - r.ac[k - 1]) / seg : 0;
          const x = (r.pts[k - 1].x + (r.pts[k].x - r.pts[k - 1].x) * f) * width;
          const y = (r.pts[k - 1].y + (r.pts[k].y - r.pts[k - 1].y) * f) * height;
          const dir = r.pts[k].x - r.pts[k - 1].x;
          const indo = fase < 0.5;
          drawPixelCaminhao(ctx, x, y, indo ? dir >= 0 : dir < 0, indo || fase < 0.55 ? v.bem : null, selectedIdRef.current === v.motoristaId, v.propria ? '#2563EB' : '#DC2626');
        });
      }

      for (const item of renderList) {
        const isHighlighted =
          selectedIdRef.current === item.c.id || hoveredIdRef.current === item.c.id;
        if (escondidos.has(item.c.id)) {
          // Dentro do prédio: só o selecionado ganha um pontinho pulsante na porta
          if (selectedIdRef.current === item.c.id) {
            ctx.fillStyle = Math.floor(time / 400) % 2 === 0 ? 'rgba(125,211,252,0.95)' : 'rgba(125,211,252,0.45)';
            ctx.fillRect(Math.floor(item.px) - 2, Math.floor(item.py) - 2, 5, 5);
          }
          continue;
        }

        if (isHighlighted) {
          ctx.save();
          ctx.beginPath();
          ctx.setLineDash([3, 3]);
          const casa = casaEmTerra(item.c);
          ctx.moveTo(casa.x * width, casa.y * height);
          ctx.lineTo(item.px, item.py);
          ctx.strokeStyle = 'rgba(248, 250, 252, 0.65)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }

        if (item.carro) {
          drawPixelCarro(ctx, item.px, item.py, item.facingRight, corDoCarro(item.c.id), isHighlighted, {
            pele: item.c.aparencia.pele,
            cabelo: item.c.aparencia.cabeloCor,
          });
          continue;
        }
        if (item.barco) drawPixelBarco(ctx, item.px, item.py, time, item.facingRight, item.phase);
        const walkStep = Math.floor(time / item.cadencia + item.phase) % 2;
        if (item.barco) {
          // No mar só o barco aparece; o selecionado ganha um anel na água
          if (isHighlighted) {
            ctx.save();
            ctx.strokeStyle = 'rgba(125,211,252,0.9)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([3, 2]);
            ctx.strokeRect(Math.floor(item.px) - 13, Math.floor(item.py) - 19, 26, 30);
            ctx.restore();
          }
          continue;
        }
        drawPixelCitizen(
          ctx,
          item.px,
          item.py,
          item.c,
          2,
          walkStep,
          item.facingRight,
          item.isMoving,
          isHighlighted,
          time
        );
        // Dinâmica social: faixa laranja em quem protesta, vermelha em quem está em greve
        const diaAgora = diaRef.current;
        const emGreve = (item.c.greveAteDia ?? -1) > diaAgora;
        const emProtesto = (item.c.protestoAteDia ?? -1) > diaAgora;
        const emPrisao = (item.c.presoAteDia ?? -1) > diaAgora;
        const emDoenca = !!item.c.doenca && item.c.doenca.ate >= diaAgora;
        if (emGreve || emProtesto || emPrisao || emDoenca) {
          ctx.fillStyle = emPrisao ? '#94a3b8' : emGreve ? '#f43f5e' : emProtesto ? '#fb923c' : '#a3e635';
          ctx.fillRect(item.px - 4, item.py - 22, 8, 3);
          ctx.fillRect(item.px - 1, item.py - 19, 2, 4);
        }
      }

      // Nomes: no selecionado e no que está sob o cursor (sempre), em todos com o botão "Nomes" ou com zoom alto.
      // O texto tem tamanho fixo na tela, qualquer que seja o zoom.
      {
        const zRel = visao.z / tamanhoRef.current.escala100;
        const todos = mostrarNomesRef.current || zRel >= 3;
        const z = visao.z;
        ctx.font = `600 ${11 / z}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const desenhar = (item: RenderAgent, destaque: boolean) => {
          const nome = item.c.nome;
          const texto = destaque ? `${nome} · ${item.c.cargo}` : nome;
          const larg = ctx.measureText(texto).width + 8 / z;
          const alt = 15 / z;
          const x = item.px;
          const y = item.py - 34;
          ctx.fillStyle = destaque ? 'rgba(15, 23, 42, 0.95)' : 'rgba(11, 15, 23, 0.72)';
          ctx.fillRect(x - larg / 2, y - alt / 2, larg, alt);
          if (destaque) {
            ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
            ctx.lineWidth = 1 / z;
            ctx.strokeRect(x - larg / 2, y - alt / 2, larg, alt);
          }
          ctx.fillStyle = destaque ? '#FDE68A' : '#E2E8F0';
          ctx.fillText(texto, x, y + 0.5 / z);
        };
        for (const item of renderList) {
          const destaque = selectedIdRef.current === item.c.id || hoveredIdRef.current === item.c.id;
          if (todos && !destaque) desenhar(item, false);
        }
        for (const item of renderList) {
          if (selectedIdRef.current === item.c.id || hoveredIdRef.current === item.c.id) desenhar(item, true);
        }
        for (const emp of empresasRef.current) {
          if (!emp.ativa) continue;
          const destaque = empresaSelRef.current === emp.id || empresaHoverRef.current === emp.id;
          if (!destaque && !(mostrarNomesRef.current && zRel >= 1.6)) continue;
          const sede = sedeEmpresa(cacheTerreno, emp);
          const texto = emp.nome;
          const larg = ctx.measureText(texto).width + 8 / z;
          const alt = 15 / z;
          const x = sede.x * width;
          const y = sede.y * height - 30;
          ctx.fillStyle = destaque ? 'rgba(15, 23, 42, 0.95)' : 'rgba(11, 15, 23, 0.72)';
          ctx.fillRect(x - larg / 2, y - alt / 2, larg, alt);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
          ctx.lineWidth = 1 / z;
          ctx.strokeRect(x - larg / 2, y - alt / 2, larg, alt);
          ctx.fillStyle = '#BAE6FD';
          ctx.fillText(texto, x, y + 0.5 / z);
        }
        ctx.textBaseline = 'alphabetic';
      }

      for (const id of posMap.keys()) {
        if (!activeIds.has(id)) {
          posMap.delete(id);
        }
      }

      animFrame = requestAnimationFrame(draw);
    };

    animFrame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animFrame);
      ro.disconnect();
    };
  }, []);

  const findAgentAt = (clientX: number, clientY: number): { id: number | null; relX: number; relY: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { id: null, relX: 0, relY: 0 };
    const rect = canvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;

    let closestId: number | null = null;
    let closestDist = 20;

    for (const c of cidadaos) {
      if (!c.vivo) continue;
      if (escondidosRef.current.has(c.id) && c.id !== selectedIdRef.current) continue;
      const p = posMapRef.current.get(c.id);
      const v = viewRef.current;
      const px = (p ? p.x : c.x) * mundoRef.current.w * v.z + v.x;
      const py = (p ? p.y : c.y) * mundoRef.current.h * v.z + v.y;
      const dist = Math.hypot(mx - px, my - py);
      if (dist < closestDist) {
        closestDist = dist;
        closestId = c.id;
      }
    }

    return { id: closestId, relX: mx, relY: my };
  };

  /** Empresa cujo prédio está sob o ponto da tela (coordenadas do mundo = tela desfeita do zoom) */
  const findEmpresaAt = (clientX: number, clientY: number): number | null => {
    const canvas = canvasRef.current;
    const cacheT = terrainCacheRef.current;
    if (!canvas || !cacheT) return null;
    const rect = canvas.getBoundingClientRect();
    const v = viewRef.current;
    const wx = (clientX - rect.left - v.x) / v.z;
    const wy = (clientY - rect.top - v.y) / v.z;
    let melhor: number | null = null;
    let melhorD = Infinity;
    for (const emp of empresas) {
      if (!emp.ativa) continue;
      const sede = sedeEmpresa(cacheT, emp);
      const dx = wx - sede.x * mundoRef.current.w;
      const dy = wy - sede.y * mundoRef.current.h;
      const meia = emp.porto ? 26 : 18;
      const maxX = emp.setor === 'banco' ? 26 : emp.setor === 'seguradora' ? 20 : meia;
      if (dx >= -meia && dx <= maxX && dy >= (emp.porto ? -meia : -22) && dy <= (emp.porto ? meia : 15)) {
        const d = Math.hypot(dx, dy + 4);
        if (d < melhorD) {
          melhorD = d;
          melhor = emp.id;
        }
      }
    }
    return melhor;
  };

  /** Casa ou prédio sob o ponto da tela */
  const findCasaAt = (clientX: number, clientY: number): number | null => {
    const canvas = canvasRef.current;
    const cacheT = terrainCacheRef.current;
    if (!canvas || !cacheT) return null;
    const rect = canvas.getBoundingClientRect();
    const v = viewRef.current;
    const wx = (clientX - rect.left - v.x) / v.z;
    const wy = (clientY - rect.top - v.y) / v.z;
    let melhor: number | null = null;
    let melhorD = Infinity;
    for (const h of casas ?? []) {
      const pos = paraTerra(cacheT.mapaTerra, h.x, h.y);
      const dx = wx - pos.x * mundoRef.current.w;
      const dy = wy - pos.y * mundoRef.current.h;
      const mx = h.publica ? 18 : h.predio ? 13 : 11;
      const minY = h.publica ? -22 : h.predio ? -27 : -15;
      const maxY = h.publica ? 10 : 8;
      if (dx >= -mx && dx <= mx && dy >= minY && dy <= maxY) {
        const d = Math.hypot(dx, dy + 6);
        if (d < melhorD) {
          melhorD = d;
          melhor = h.id;
        }
      }
    }
    return melhor;
  };

  const ehAgua = (x: number, y: number): boolean => {
    const g = gradeRef.current;
    return ehAguaEm(g, x / (g.cols * g.tile), y / (g.rows * g.tile));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ps = ponteirosRef.current;
    ps.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const a = arrasteRef.current;
    if (ps.size === 1) {
      a.moveu = false;
      a.iniX = e.clientX;
      a.iniY = e.clientY;
    } else if (ps.size === 2) {
      const [p1, p2] = [...ps.values()];
      a.distPinca = Math.hypot(p1.x - p2.x, p1.y - p2.y);
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLCanvasElement>) => {
    ponteirosRef.current.delete(e.pointerId);
    if (ponteirosRef.current.size < 2) arrasteRef.current.distPinca = 0;
  };

  const handleMouseMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ps = ponteirosRef.current;
    const anterior = ps.get(e.pointerId);
    if (anterior) {
      const a = arrasteRef.current;
      const rect = e.currentTarget.getBoundingClientRect();
      ps.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ps.size === 2 && a.distPinca > 0) {
        // Pinça com dois dedos: zoom
        const [p1, p2] = [...ps.values()];
        const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
        zoomEm(dist / a.distPinca, (p1.x + p2.x) / 2 - rect.left, (p1.y + p2.y) / 2 - rect.top);
        a.distPinca = dist;
        a.moveu = true;
        return;
      }
      if (ps.size === 1 && (a.moveu || Math.hypot(e.clientX - a.iniX, e.clientY - a.iniY) > 5)) {
        // Arrastar: navega pelo mapa
        a.moveu = true;
        if (seguirRef.current) setSeguir(false);
        const v = viewRef.current;
        v.x += e.clientX - anterior.x;
        v.y += e.clientY - anterior.y;
        limitarVisao();
        setHoveredId(null);
        setTooltipPos(null);
        return;
      }
    }
    if (modoAdicionar) {
      const rect = e.currentTarget.getBoundingClientRect();
      setCursorPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      return;
    }
    const hit = findAgentAt(e.clientX, e.clientY);
    setHoveredId(hit.id);
    const empHover = hit.id === null ? findEmpresaAt(e.clientX, e.clientY) : null;
    if (empHover !== hoveredEmpresaId) setHoveredEmpresaId(empHover);
    const casaHover = hit.id === null && empHover === null ? findCasaAt(e.clientX, e.clientY) : null;
    if (casaHover !== hoveredCasaId) setHoveredCasaId(casaHover);
    if (hit.id !== null) {
      setTooltipPos({ x: hit.relX, y: hit.relY });
    } else {
      setTooltipPos(null);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    // Fim de um arrasto não conta como clique
    if (arrasteRef.current.moveu) {
      arrasteRef.current.moveu = false;
      return;
    }
    if (modoAdicionar) {
      const rect = e.currentTarget.getBoundingClientRect();
      const v = viewRef.current;
      const mx = (e.clientX - rect.left - v.x) / v.z;
      const my = (e.clientY - rect.top - v.y) / v.z;
      if (ehAgua(mx, my)) {
        setAviso('Só dá para colocar mobs em terra firme.');
        window.setTimeout(() => setAviso(null), 1800);
        return;
      }
      onAdicionarMob(mx / mundoRef.current.w, my / mundoRef.current.h);
      return;
    }
    const hit = findAgentAt(e.clientX, e.clientY);
    if (hit.id !== null) {
      // Selecionar alguém não fecha as fichas de casa e empresa abertas
      onSelectCidadao(hit.id);
      return;
    }
    // Sem cidadão no ponto: abre o prédio clicado; clicar no vazio não fecha nada (fecha-se no X da ficha)
    const emp = findEmpresaAt(e.clientX, e.clientY);
    const casaClicada = emp === null ? findCasaAt(e.clientX, e.clientY) : null;
    if (emp !== null) onSelectEmpresa?.(emp);
    else if (casaClicada !== null) onSelectCasa?.(casaClicada);
  };

  const vivos = cidadaos.filter((c) => c.vivo);
  const hoveredAgent = hoveredId !== null ? vivos.find((c) => c.id === hoveredId) : null;
  const larguraMapa = containerRef.current?.clientWidth ?? 800;
  const alturaMapa = containerRef.current?.clientHeight ?? 500;

  return (
    <div ref={containerRef} className="relative h-full w-full select-none overflow-hidden bg-[#163D5C]">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handleMouseMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={() => {
          setHoveredId(null);
          setHoveredEmpresaId(null);
          setHoveredCasaId(null);
          setTooltipPos(null);
          setCursorPos(null);
        }}
        onClick={handleClick}
        className={`absolute inset-0 block ${modoAdicionar ? 'cursor-crosshair' : (hoveredEmpresaId !== null || hoveredCasaId !== null) ? 'cursor-pointer' : 'cursor-grab'}`}
        style={{ imageRendering: 'pixelated', touchAction: 'none' }}
      />

      {!ocultarControles && (
        <div className="absolute right-3 top-1/2 z-10 flex -translate-y-1/2 flex-col items-center gap-1 rounded-xl border border-slate-800/80 bg-[#0B0F17]/85 p-1 backdrop-blur">
          <button
            type="button"
            onClick={() => zoomCentro(1.4)}
            title="Aproximar (roda do mouse)"
            className="h-8 w-8 rounded-lg text-lg leading-none text-slate-200 hover:bg-slate-800/80"
          >
            +
          </button>
          <button
            type="button"
            onClick={resetarVisao}
            title="Voltar ao mapa inteiro"
            className="w-8 rounded-lg py-1 text-[10px] font-mono-tabular text-slate-400 hover:bg-slate-800/80 hover:text-slate-100"
          >
            {Math.round(zoomUi * 100)}%
          </button>
          <button
            type="button"
            onClick={() => zoomCentro(1 / 1.4)}
            title="Afastar (roda do mouse)"
            className="h-8 w-8 rounded-lg text-lg leading-none text-slate-200 hover:bg-slate-800/80"
          >
            −
          </button>
          <div className="my-0.5 h-px w-6 bg-slate-800" />
          <button
            type="button"
            onClick={() => setMostrarNomes((v) => !v)}
            title="Mostrar o nome de todos os cidadãos"
            className={`h-8 w-8 rounded-lg text-[11px] font-semibold hover:bg-slate-800/80 ${
              mostrarNomes ? 'bg-sky-400/20 text-sky-300' : 'text-slate-300'
            }`}
          >
            Aa
          </button>
          <button
            type="button"
            disabled={selectedId === null}
            onClick={() => setSeguir((v) => !v)}
            title={selectedId === null ? 'Clique em um cidadão para acompanhá-lo' : 'Seguir o cidadão selecionado'}
            className={`h-8 w-8 rounded-lg text-base leading-none hover:bg-slate-800/80 disabled:opacity-30 ${
              seguir ? 'bg-amber-400/20 text-amber-300' : 'text-slate-300'
            }`}
          >
            ◎
          </button>
        </div>
      )}

      <div className={`pointer-events-none absolute bottom-3 left-3 flex-col items-start gap-1.5 ${ocultarControles ? 'hidden' : 'flex'}`}>
        {congelamentoAtivo && (
          <div className="px-3 py-1.5 rounded-md bg-[#0B0F17]/90 border border-sky-500/50 text-xs text-sky-200 font-medium">
            Congelamento ativo · Teto da comida:{' '}
            <span className="font-mono-tabular">${precoTeto.toFixed(2)}</span>
          </div>
        )}
        <div className="px-3 py-1.5 rounded-md bg-[#0B0F17]/90 border border-slate-800 text-xs text-slate-200 font-mono-tabular">
          Dia {dia} ({Math.floor(dia / 365)}a {dia % 365}d) · {vivos.length} vivos · Terreno #{mapaSeed}
        </div>
      </div>

      {hoveredAgent && tooltipPos && !modoAdicionar && (
        <div
          className="pointer-events-none absolute z-10 w-64 rounded-lg bg-[#0B0F17]/95 border border-slate-700/90 p-2.5 shadow-xl text-xs"
          style={{
            left: Math.max(12, Math.min(tooltipPos.x + 14, larguraMapa - 270)),
            top: Math.max(12, Math.min(tooltipPos.y - 20, alturaMapa - 130)),
          }}
        >
          <div className="font-semibold text-slate-100">{hoveredAgent.nome}</div>
          <div className={`${TIER_STYLES[hoveredAgent.tier].text} font-medium`}>
            {hoveredAgent.tier} · {hoveredAgent.cargo}
          </div>
          <div className="mt-1 flex items-center justify-between font-mono-tabular">
            <span className="text-amber-300">${hoveredAgent.patrimonioTotal.toFixed(0)} patr.</span>
            <span className="text-slate-400">{Math.floor(hoveredAgent.idadeDias / 365)}a</span>
          </div>
          {hoveredAgent.rota && (
            <div className="mt-1 text-[11px] leading-snug text-sky-200">
              Agora: {hoveredAgent.rota[relogioRef.current.fase].txt}
            </div>
          )}
        </div>
      )}

      {modoAdicionar && cursorPos && (
        <div
          className="pointer-events-none absolute z-10 rounded-md border border-emerald-400/60 bg-[#0B0F17]/90 px-2 py-1 text-[11px] font-medium text-emerald-300"
          style={{ left: cursorPos.x + 14, top: cursorPos.y + 14 }}
        >
          + {NOMES_PROFISSAO[modoAdicionar]}
        </div>
      )}

      {aviso && (
        <div className="pointer-events-none absolute left-1/2 top-1/3 z-10 -translate-x-1/2 rounded-md bg-rose-500/90 px-3 py-1.5 text-xs font-medium text-white shadow-lg">
          {aviso}
        </div>
      )}
    </div>
  );
};

export const CitizenPanel: React.FC<CitizenPanelProps> = ({
  cidadaos,
  empresas,
  aliquotaImposto,
  selectedId,
  onSelectCidadao,
  casas = [],
  onSelectCasa,
  faseDia = 'tarde',
  detalheSatisfacao,
  diaHoje = 0,
}) => {
  const vivos = cidadaos.filter((c) => c.vivo);

  const selectedAgent = selectedId !== null ? cidadaos.find((c) => c.id === selectedId) : null;
  const empresaDoSelecionado =
    selectedAgent?.empresaId !== null && selectedAgent?.empresaId !== undefined
      ? empresas.find((e) => e.id === selectedAgent.empresaId)
      : null;

  const mediaDinheiro =
    vivos.length > 0 ? vivos.reduce((acc, c) => acc + c.dinheiro, 0) / vivos.length : 0;

  const selecionarMagnata = () => {
    if (vivos.length === 0) return;
    const rico = [...vivos].sort((a, b) => b.patrimonioTotal - a.patrimonioTotal)[0];
    onSelectCidadao(rico.id);
  };

  const selecionarMaisEsforcado = () => {
    if (vivos.length === 0) return;
    const esf = [...vivos].sort((a, b) => b.esforco - a.esforco)[0];
    onSelectCidadao(esf.id);
  };

  const selecionarMaisSortudo = () => {
    if (vivos.length === 0) return;
    const sortudo = [...vivos].sort((a, b) => b.sorte - a.sorte)[0];
    onSelectCidadao(sortudo.id);
  };

  const selecionarAleatorio = () => {
    if (vivos.length === 0) return;
    const rand = vivos[Math.floor(Math.random() * vivos.length)];
    onSelectCidadao(rand.id);
  };

  const idadeAnos = selectedAgent ? Math.floor(selectedAgent.idadeDias / 365) : 0;
  const progressoVidaPct = selectedAgent
    ? Math.min(100, Math.round((selectedAgent.idadeDias / 365 / selectedAgent.expectativaVidaAnos) * 100))
    : 0;

  const paiSelecionado =
    selectedAgent?.paiId !== null && selectedAgent?.paiId !== undefined
      ? cidadaos.find((c) => c.id === selectedAgent.paiId) ?? null
      : null;
  const maeSelecionada =
    selectedAgent?.maeId !== null && selectedAgent?.maeId !== undefined
      ? cidadaos.find((c) => c.id === selectedAgent.maeId) ?? null
      : null;
  const filhosSelecionado = selectedAgent
    ? selectedAgent.filhosIds
        .map((fid) => cidadaos.find((c) => c.id === fid))
        .filter((f): f is Cidadao => Boolean(f))
    : [];

  const profLabel = (p: Profissao) =>
    p === 'fazendeiro'
      ? 'Fazendeiro (Elo 1)'
      : p === 'pescador'
        ? 'Pescador (Elo 1)'
        : p === 'garimpeiro'
          ? 'Garimpeiro (Elo 1)'
          : p === 'comerciante'
            ? 'Comerciante / Lojista (Elo 3)'
            : 'Artesão (Elo 2)';

  const selectedChainInfo = (() => {
    if (!selectedAgent) return null;
    if (empresaDoSelecionado) {
      const preco = calcularPrecoComImposto(
        empresaDoSelecionado.custoUnitario,
        empresaDoSelecionado.margemLucro,
        aliquotaImposto
      ).precoVenda;
      return {
        elo:
          empresaDoSelecionado.setor === 'fazenda_avancada' ||
          empresaDoSelecionado.setor === 'mina' ||
          empresaDoSelecionado.setor === 'madeireira'
            ? 'Elo 1 · Produção Primária'
            : empresaDoSelecionado.setor === 'mercado'
              ? 'Elo 3 · Varejo'
              : empresaDoSelecionado.setor === 'bar' ||
                  empresaDoSelecionado.setor === 'teatro' ||
                  empresaDoSelecionado.setor === 'jornal' ||
                  empresaDoSelecionado.setor === 'radio'
                ? 'Entretenimento'
                : 'Elo 2 · Transformação',
        custo: empresaDoSelecionado.custoUnitario,
        margemPct: Math.round(empresaDoSelecionado.margemLucro * 100),
        preco,
        estoque: Math.floor(empresaDoSelecionado.estoqueProduto),
      };
    }
    if (selectedAgent.profissao === 'comerciante') {
      const preco = calcularPrecoComImposto(
        selectedAgent.custoLojaComida,
        selectedAgent.margemLucro,
        aliquotaImposto
      ).precoVenda;
      return {
        elo: 'Elo 3 · Varejo',
        custo: selectedAgent.custoLojaComida,
        margemPct: Math.round(selectedAgent.margemLucro * 100),
        preco,
        estoque: Math.floor(selectedAgent.estoqueLojaComida),
      };
    }
    if (
      selectedAgent.profissao === 'fazendeiro' ||
      selectedAgent.profissao === 'garimpeiro' ||
      selectedAgent.profissao === 'pescador'
    ) {
      const preco = calcularPrecoComImposto(
        selectedAgent.custoUnitario,
        selectedAgent.margemLucro,
        aliquotaImposto
      ).precoVenda;
      return {
        elo: 'Elo 1 · Matéria-Prima',
        custo: selectedAgent.custoUnitario,
        margemPct: Math.round(selectedAgent.margemLucro * 100),
        preco,
        estoque:
          selectedAgent.profissao === 'fazendeiro'
            ? Math.floor(selectedAgent.graos)
            : selectedAgent.profissao === 'pescador'
              ? Math.floor(selectedAgent.peixe ?? 0)
              : Math.floor(selectedAgent.minerio),
      };
    }
    return null;
  })();

  return (
      <div className="bg-[#121824] border border-slate-800/80 rounded-xl p-5">
        {selectedAgent ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800/80">
              <div className="flex items-center gap-3.5">
                <PixelPortrait cidadao={selectedAgent} size={60} />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-100">
                      {selectedAgent.nome}
                    </h3>
                    <span className={`text-xs font-semibold ${TIER_STYLES[selectedAgent.tier].text}`}>
                      · {selectedAgent.tier}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      · {selectedAgent.sexo === 'F' ? 'Mulher' : 'Homem'} ({selectedAgent.filhosGerados}{' '}
                      {selectedAgent.filhosGerados === 1 ? 'filho' : 'filhos'})
                    </span>
                    {selectedAgent.tierNascimento === 'Base da Pirâmide' &&
                      (selectedAgent.tier === 'Elite' || selectedAgent.tier === 'Magnatas') && (
                        <span className="text-[11px] font-semibold text-emerald-400">
                          · Self-Made (Origem: Base)
                        </span>
                      )}
                    {!selectedAgent.vivo && (
                      <span className="text-xs font-medium text-rose-400">
                        · Falecido ({selectedAgent.causaMorte === 'velhice' ? 'Velhice' : selectedAgent.causaMorte === 'doenca' ? 'Doença' : 'Fome'})
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {selectedAgent.cargo === 'Político' ? (
                      <span className="text-rose-300 font-medium">
                        Político Eleito · Palácio
                      </span>
                    ) : selectedAgent.cargo === 'Servidor Público' ? (
                      <span className="text-sky-300 font-medium">
                        Servidor Público (Concursado · Estável)
                      </span>
                    ) : selectedAgent.cargo === 'Desempregado' ? (
                      <span className="text-rose-300 font-medium">Desempregado · Procurando vaga</span>
                    ) : selectedAgent.cargo === 'Dono / CEO' && empresaDoSelecionado ? (
                      <>
                        <span className="text-amber-300 font-medium">Empresário (Dono / CEO)</span>
                        {` · ${empresaDoSelecionado.nome} (${NOMES_SETOR_EMPRESA[empresaDoSelecionado.setor]})`}
                      </>
                    ) : selectedAgent.empresaId !== null && empresaDoSelecionado ? (
                      <>
                        <span className="text-sky-300 font-medium">
                          Empregado ({selectedAgent.cargo})
                        </span>
                        {` · ${empresaDoSelecionado.nome} (${NOMES_SETOR_EMPRESA[empresaDoSelecionado.setor]})`}
                      </>
                    ) : (
                      <span className="text-emerald-300 font-medium">
                        {profLabel(selectedAgent.profissao)}
                      </span>
                    )}{' '}
                    ·{' '}
                    {(() => {
                      const casaDele = casas.find((h) => h.id === selectedAgent.casaId);
                      if (!casaDele) return NOMES_NIVEL_CASA[selectedAgent.nivelCasa];
                      const rel =
                        casaDele.donoId === selectedAgent.id
                          ? 'própria'
                          : casaDele.predio
                            ? 'alugada'
                            : 'dos pais/família';
                      return (
                        <button
                          type="button"
                          onClick={() => onSelectCasa?.(casaDele.id)}
                          title="Ver a casa no mapa"
                          className="underline decoration-dotted underline-offset-2 hover:text-sky-300"
                        >
                          {nomeDaCasa(casaDele)} ({rel})
                        </button>
                      );
                    })()}
                    {(selectedAgent.tier === 'Elite' || selectedAgent.tier === 'Magnatas') && (
                      <span className="text-amber-300 font-medium">
                        {' '}· Perfil Familiar: {selectedAgent.perfilFamiliar} (
                        {selectedAgent.perfilFamiliar === 'Dinastia' ? '4–7 filhos/mulher' : '0–1 filho/mulher'})
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-300 mt-1">{selectedAgent.ultimaAcao}</div>
                  {selectedAgent.rota && (
                    <div className="mt-2 flex flex-col gap-1 text-[11px] leading-snug">
                      {selectedAgent.rotinaOntem && (
                        <div className="text-slate-500">
                          <div><span className="text-slate-400">Ontem à tarde:</span> {selectedAgent.rotinaOntem.tarde}</div>
                          <div><span className="text-slate-400">Ontem à noite:</span> {selectedAgent.rotinaOntem.noite}</div>
                        </div>
                      )}
                      {(['manha', 'tarde', 'noite'] as PeriodoDia[]).map((per, i) => {
                        const idxAtual = ['manha', 'tarde', 'noite'].indexOf(faseDia);
                        if (i > idxAtual) return null;
                        const agora = i === idxAtual;
                        return (
                          <div key={per} className={agora ? 'text-sky-200' : 'text-slate-300'}>
                            <span className="font-medium">{per === 'manha' ? 'Hoje de manhã' : per === 'tarde' ? 'Hoje à tarde' : 'Hoje à noite'}{agora ? ' (agora)' : ''}:</span>{' '}
                            {selectedAgent.rota![per].txt}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={selecionarAleatorio}
                  className="px-3 py-1.5 rounded-md bg-[#0B0F17] border border-slate-700/80 text-xs text-slate-300 hover:text-slate-100 transition-colors"
                >
                  Outro aleatório
                </button>
                <button
                  type="button"
                  onClick={() => onSelectCidadao(null)}
                  className="px-3 py-1.5 rounded-md bg-[#0B0F17] border border-slate-700/80 text-xs text-slate-400 hover:text-slate-100 transition-colors"
                >
                  Fechar
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <div className="text-xs text-slate-400">Dinheiro em Conta</div>
                <div className="mt-1 text-xl font-semibold font-mono-tabular text-amber-400">
                  ${selectedAgent.dinheiro.toFixed(2)}
                </div>
                <div className="text-[11px] text-slate-400 font-mono-tabular">
                  Patrimônio: ${selectedAgent.patrimonioTotal.toFixed(0)} (Média: ${mediaDinheiro.toFixed(0)})
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-400">Vínculo & Salário</div>
                {selectedAgent.cargo === 'Político' || selectedAgent.cargo === 'Servidor Público' ? (
                  <>
                    <div
                      className={`mt-1 text-xl font-semibold font-mono-tabular ${
                        selectedAgent.cargo === 'Político' ? 'text-rose-300' : 'text-sky-300'
                      }`}
                    >
                      ${selectedAgent.salarioMensal}/mês
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono-tabular">
                      {selectedAgent.cargo} · Pago pelo Tesouro Público
                    </div>
                    {(selectedAgent.beneficioSocialMes > 0 || selectedAgent.beneficioPrevidenciaMes > 0) && (
                      <div className="text-[11px] text-amber-300 font-mono-tabular">
                        Benefícios mês: +${(selectedAgent.beneficioSocialMes + selectedAgent.beneficioPrevidenciaMes).toFixed(0)}
                      </div>
                    )}
                  </>
                ) : selectedAgent.cargo === 'Desempregado' ? (
                  <>
                    <div className="mt-1 text-xl font-semibold font-mono-tabular text-rose-400">
                      Desempregado
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono-tabular">
                      Há {selectedAgent.diasDesempregado}d sem vaga · Comida: {selectedAgent.comida.toFixed(1)} un.
                    </div>
                    {(selectedAgent.beneficioSocialMes > 0 || selectedAgent.beneficioPrevidenciaMes > 0) && (
                      <div className="text-[11px] text-amber-300 font-mono-tabular">
                        Auxílio/Pensão mês: +${(selectedAgent.beneficioSocialMes + selectedAgent.beneficioPrevidenciaMes).toFixed(0)}
                      </div>
                    )}
                  </>
                ) : selectedAgent.empresaId !== null && empresaDoSelecionado ? (
                  <>
                    <div className="mt-1 text-xl font-semibold font-mono-tabular text-sky-400">
                      ${selectedAgent.salarioMensal}/mês
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono-tabular">
                      {selectedAgent.cargo === 'Dono / CEO' ? 'Pró-labore' : `Empregado (${selectedAgent.cargo})`} · {empresaDoSelecionado.nome}
                    </div>
                    {selectedChainInfo && (
                      <div className="text-[11px] text-emerald-300/90 font-mono-tabular">
                        Custo: ${selectedChainInfo.custo.toFixed(2)} · Margem {selectedChainInfo.margemPct}% · Preço c/ imp: ${selectedChainInfo.preco.toFixed(2)} (Est: {selectedChainInfo.estoque})
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="mt-1 text-xl font-semibold font-mono-tabular text-emerald-400">
                      {selectedAgent.profissao === 'comerciante'
                        ? 'Empresário · Lojista'
                        : selectedAgent.profissao === 'fazendeiro'
                          ? 'Empresário · Fazendeiro'
                          : selectedAgent.profissao === 'pescador'
                            ? 'Empresário · Pescador'
                            : selectedAgent.profissao === 'garimpeiro'
                              ? 'Autônomo · Garimpeiro'
                              : 'Autônomo · Artesão'}
                    </div>
                    <div className="text-[11px] text-emerald-300/80 font-mono-tabular">
                      {selectedAgent.profissao === 'comerciante' || selectedAgent.profissao === 'fazendeiro' || selectedAgent.profissao === 'pescador'
                        ? 'Negócio próprio, ainda sem funcionários'
                        : 'Vende o próprio serviço'}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono-tabular">
                      Renda mês ant.: ${selectedAgent.rendaAutonomaUltimoMes.toFixed(0)} · Comida: {selectedAgent.comida.toFixed(1)} un.
                    </div>
                    {selectedChainInfo && (
                      <div className="text-[11px] text-sky-300/90 font-mono-tabular">
                        Custo: ${selectedChainInfo.custo.toFixed(2)} · Margem {selectedChainInfo.margemPct}% · Preço: ${selectedChainInfo.preco.toFixed(2)} (Est: {selectedChainInfo.estoque})
                      </div>
                    )}
                    {(selectedAgent.profissao === 'fazendeiro' || selectedAgent.profissao === 'pescador') && (
                      <div className="text-[11px] text-lime-300/90 font-mono-tabular">
                        {selectedAgent.profissao === 'fazendeiro' ? 'Lavoura familiar' : 'Pesca'}: +{(selectedAgent.producaoDia ?? 0).toFixed(0)}/dia · total {(selectedAgent.producaoTotal ?? 0).toFixed(0)} · vendas {selectedAgent.vendasRealizadas}
                      </div>
                    )}
                    {(selectedAgent.beneficioSocialMes > 0 || selectedAgent.beneficioPrevidenciaMes > 0) && (
                      <div className="text-[11px] text-amber-300 font-mono-tabular">
                        Benefícios mês: +${(selectedAgent.beneficioSocialMes + selectedAgent.beneficioPrevidenciaMes).toFixed(0)}
                      </div>
                    )}
                  </>
                )}
              </div>

              <div>
                <div className="text-xs text-slate-400">Expectativa de Vida</div>
                <div className="mt-1 text-xl font-semibold font-mono-tabular text-emerald-400">
                  {idadeAnos} / {selectedAgent.expectativaVidaAnos.toFixed(1)}a
                </div>
                <div className="mt-1.5 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all"
                    style={{ width: `${progressoVidaPct}%` }}
                  />
                </div>
                <div className="text-[10px] text-slate-400 mt-1 font-mono-tabular">
                  {selectedAgent.desvioExpectativaPct >= 0
                    ? `+${selectedAgent.desvioExpectativaPct}% da média (${R.populacao.expectativaMediaVida}a)`
                    : `${selectedAgent.desvioExpectativaPct}% da média (${R.populacao.expectativaMediaVida}a)`}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-400">Atributos (0–100)</div>
                <div className="mt-1.5 flex flex-col gap-1.5 text-[11px] font-mono-tabular">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-300">Esforço</span>
                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-400" style={{ width: `${selectedAgent.esforco}%` }} />
                    </div>
                    <span className="text-slate-200 w-6 text-right">{selectedAgent.esforco}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-300">Habilidade</span>
                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-sky-400" style={{ width: `${selectedAgent.habilidade}%` }} />
                    </div>
                    <span className="text-slate-200 w-6 text-right">{selectedAgent.habilidade}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-300">Altruísmo</span>
                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-violet-400" style={{ width: `${selectedAgent.altruismo}%` }} />
                    </div>
                    <span className="text-slate-200 w-6 text-right">{selectedAgent.altruismo}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-300">Ambição / Sorte</span>
                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-400" style={{ width: `${selectedAgent.ambicao}%` }} />
                    </div>
                    <span className="text-slate-200 w-10 text-right">{selectedAgent.ambicao}/{selectedAgent.sorte}</span>
                  </div>
                  <div
                    className="flex items-center justify-between gap-2"
                    title={`Impaciência ${impaciencia(selectedAgent)}/100: exige ${anualizarMes(taxaDescontoMes(selectedAgent)).toFixed(0)}% ao ano para adiar consumo. Quem é paciente poupa mais e topa juro menor.`}
                  >
                    <span className="text-slate-300">Impaciência</span>
                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-violet-400" style={{ width: `${impaciencia(selectedAgent)}%` }} />
                    </div>
                    <span className="text-slate-200 w-10 text-right">{impaciencia(selectedAgent)}</span>
                  </div>
                  <div
                    className="flex items-center justify-between gap-2"
                    title={`Ânimo ${Math.round(selectedAgent.lazer ?? 0)}/100. Cai todo dia; bar e teatro devolvem ânimo, mas cada visita rende menos quanto mais animado. Gasto total com lazer: $${(selectedAgent.gastoLazerTotal ?? 0).toFixed(0)}.`}
                  >
                    <span className="text-slate-300">Ânimo (lazer)</span>
                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${(selectedAgent.lazer ?? 0) < 25 ? 'bg-rose-400' : 'bg-pink-400'}`}
                        style={{ width: `${Math.round(selectedAgent.lazer ?? 0)}%` }}
                      />
                    </div>
                    <span className="text-slate-200 w-10 text-right">{Math.round(selectedAgent.lazer ?? 0)}</span>
                  </div>
                  {selectedAgent.saude !== undefined && (
                    <div
                      className="flex items-center justify-between gap-2"
                      title={`Saúde ${Math.round(selectedAgent.saude)}/100. Cai com fome, falta de moradia e idade; doenças pioram o quadro.${selectedAgent.doenca && selectedAgent.doenca.ate >= diaHoje ? ` Doente: ${selectedAgent.doenca.nome} (${['', 'leve', 'moderada', 'grave'][selectedAgent.doenca.gravidade]}), ${selectedAgent.doenca.tratado ? 'em tratamento' : 'sem tratamento'}.` : ''}`}
                    >
                      <span className="text-slate-300">Saúde{selectedAgent.doenca && selectedAgent.doenca.ate >= diaHoje ? ` · ${selectedAgent.doenca.nome}` : ''}</span>
                      <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div className={`h-full ${selectedAgent.saude < 35 ? 'bg-rose-400' : selectedAgent.saude < 65 ? 'bg-amber-400' : 'bg-lime-400'}`} style={{ width: `${Math.round(selectedAgent.saude)}%` }} />
                      </div>
                      <span className="text-slate-200 w-10 text-right">{Math.round(selectedAgent.saude)}</span>
                    </div>
                  )}
                  {((selectedAgent.crimesTotal ?? 0) > 0 || (selectedAgent.presoAteDia ?? 0) > 0) && (
                    <div className="flex items-center justify-between gap-2 text-slate-300" title="Ficha criminal: roubos cometidos e dias de prisão em curso.">
                      <span>Ficha criminal</span>
                      <span className="text-slate-200">
                        {selectedAgent.crimesTotal ?? 0} {(selectedAgent.crimesTotal ?? 0) === 1 ? 'roubo' : 'roubos'}
                        {(selectedAgent.presoAteDia ?? 0) > diaHoje ? ` · preso até o dia ${selectedAgent.presoAteDia}` : ''}
                      </span>
                    </div>
                  )}
                  {selectedAgent.satisfacao !== undefined && (() => {
                    const det = detalheSatisfacao?.(selectedAgent) ?? null;
                    const sat = Math.round(selectedAgent.satisfacao ?? 0);
                    const dica = det
                      ? `Satisfação ${sat}/100 (alvo ${Math.round(det.alvo)}). Base ${det.base}; ` +
                        det.itens.filter((i) => Math.abs(i.valor) >= 0.5).map((i) => `${i.nome} ${i.valor > 0 ? '+' : ''}${i.valor.toFixed(1)}`).join('; ')
                      : `Satisfação ${sat}/100.`;
                    return (
                      <div className="flex items-center justify-between gap-2" title={dica}>
                        <span className="text-slate-300">Satisfação</span>
                        <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className={`h-full ${sat < 32 ? 'bg-rose-400' : sat < 55 ? 'bg-amber-400' : 'bg-emerald-400'}`} style={{ width: `${sat}%` }} />
                        </div>
                        <span className="text-slate-200 w-10 text-right">{sat}</span>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Árvore Familiar & Lista de Filhos */}
            <div className="pt-3 border-t border-slate-800/80 flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-300">
                  Árvore Familiar & Herdeiros ({filhosSelecionado.length} {filhosSelecionado.length === 1 ? 'filho' : 'filhos'})
                </span>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  {selectedAgent.conjugeId != null && (() => {
                    const conj = cidadaos.find((x) => x.id === selectedAgent.conjugeId);
                    return conj ? (
                      <>
                        <span>Cônjuge:</span>
                        <button
                          type="button"
                          onClick={() => onSelectCidadao(conj.id)}
                          className="text-fuchsia-300 hover:text-fuchsia-200 underline-offset-2 hover:underline"
                        >
                          {conj.nome}
                        </button>
                        <span>·</span>
                      </>
                    ) : null;
                  })()}
                  <span>Pais:</span>
                  {paiSelecionado || maeSelecionada ? (
                    <>
                      {paiSelecionado && (
                        <button
                          type="button"
                          onClick={() => onSelectCidadao(paiSelecionado.id)}
                          className="text-sky-400 hover:text-sky-300 underline-offset-2 hover:underline"
                        >
                          {paiSelecionado.nome}{!paiSelecionado.vivo ? ' (falecido)' : ''}
                        </button>
                      )}
                      {paiSelecionado && maeSelecionada && <span>·</span>}
                      {maeSelecionada && (
                        <button
                          type="button"
                          onClick={() => onSelectCidadao(maeSelecionada.id)}
                          className="text-sky-400 hover:text-sky-300 underline-offset-2 hover:underline"
                        >
                          {maeSelecionada.nome}{!maeSelecionada.vivo ? ' (falecido)' : ''}
                        </button>
                      )}
                    </>
                  ) : (
                    <span>Geração Fundadora</span>
                  )}
                </div>
              </div>

              {filhosSelecionado.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {filhosSelecionado.map((filho) => (
                    <button
                      key={filho.id}
                      type="button"
                      onClick={() => onSelectCidadao(filho.id)}
                      className="px-2.5 py-1 rounded-md bg-[#0B0F17] border border-slate-800 hover:border-sky-500/50 text-xs text-slate-200 transition-colors font-mono-tabular"
                    >
                      {filho.nome} ({Math.floor(filho.idadeDias / 365)}a · ${filho.patrimonioTotal.toFixed(0)}
                      {!filho.vivo ? ' · falecido' : ''})
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-slate-500">
                  Nenhum descendente direto registrado até o momento (sem herdeiros: espólio vai a leilão / governo).
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-200">
                Ficha Individual do Cidadão & Atributos
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Clique em qualquer personagem no mapa para inspecionar Tier, Cargo, Salário, Esforço, Sorte, Patrimônio e Expectativa de Vida.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={selecionarAleatorio}
                className="px-3 py-1.5 rounded-lg bg-[#0B0F17] border border-slate-700/80 text-xs font-medium text-slate-200 hover:border-sky-500/50 transition-colors"
              >
                Aleatório
              </button>
              <button
                type="button"
                onClick={selecionarMagnata}
                className="px-3 py-1.5 rounded-lg bg-[#0B0F17] border border-slate-700/80 text-xs font-medium text-amber-300 hover:border-amber-500/50 transition-colors"
              >
                Mais Rico (Magnata)
              </button>
              <button
                type="button"
                onClick={selecionarMaisEsforcado}
                className="px-3 py-1.5 rounded-lg bg-[#0B0F17] border border-slate-700/80 text-xs font-medium text-emerald-300 hover:border-emerald-500/50 transition-colors"
              >
                Maior Esforço
              </button>
              <button
                type="button"
                onClick={selecionarMaisSortudo}
                className="px-3 py-1.5 rounded-lg bg-[#0B0F17] border border-slate-700/80 text-xs font-medium text-sky-300 hover:border-sky-500/50 transition-colors"
              >
                Maior Sorte
              </button>
            </div>
          </div>
        )}
      </div>
  );
};
