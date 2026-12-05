import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, MapPin, Search } from 'lucide-react';
import { Cidadao, Empresa, NOMES_NIVEL_CASA, NOMES_PROFISSAO, TierSocial } from '../engine/simulation';

/**
 * Seção "Mobs": todos os mobs do jogo numa tabela, uma linha por mob (só consulta, não altera nada).
 * - Clique no cabeçalho para ordenar do maior para o menor; clique de novo para inverter.
 * - Mostra 20 linhas por vez, com barra de rolagem. Só as linhas visíveis são desenhadas (rápido mesmo com muita gente).
 * - O nome é um link: leva ao mapa e abre a ficha do mob.
 */

const LINHAS_VISIVEIS = 20;
const ALTURA_LINHA = 28; // px (h-7)
const ALTURA_CAB = 32; // px (h-8)
const SOBRA = 25; // linhas extras desenhadas acima e abaixo da janela

type Valor = number | string | null;

interface Ctx {
  dia: number;
  empresaPorId: Map<number, string>;
  nomePorId: Map<number, string>;
}

interface Coluna {
  id: string;
  rotulo: string;
  dica: string;
  /** Números ficam à direita e o primeiro clique ordena do maior para o menor. */
  num?: boolean;
  /** Valor usado para ordenar (null vai sempre para o fim). */
  valor: (c: Cidadao, x: Ctx) => Valor;
  /** Como mostrar o valor (só chamado quando o valor não é null). */
  exibir?: (v: Valor, c: Cidadao) => React.ReactNode;
  cor?: (v: Valor) => string;
}

const COLATOR = new Intl.Collator('pt-BR');

const dinheiro = (v: number) => `${v < 0 ? '-' : ''}$${Math.abs(Math.round(v)).toLocaleString('pt-BR')}`;

const corEscala = (v: Valor) =>
  typeof v !== 'number' ? 'text-slate-500' : v < 30 ? 'text-rose-300' : v < 60 ? 'text-amber-300' : 'text-emerald-300';

const ORDEM_TIER: Record<TierSocial, number> = {
  'Base da Pirâmide': 0,
  'Classe Trabalhadora': 1,
  'Classe Média Alta': 2,
  Elite: 3,
  Magnatas: 4,
};

const COR_TIER: Record<TierSocial, string> = {
  'Base da Pirâmide': 'text-slate-400',
  'Classe Trabalhadora': 'text-sky-300',
  'Classe Média Alta': 'text-emerald-300',
  Elite: 'text-violet-300',
  Magnatas: 'text-amber-300',
};

function situacao(c: Cidadao, dia: number): string {
  const ate = (v?: number) => v !== undefined && v > 0 && v >= dia;
  if (!c.vivo) return c.causaMorte ? `Morto (${c.causaMorte})` : 'Morto';
  if (ate(c.presoAteDia)) return 'Preso';
  if (c.doenca && c.doenca.ate >= dia) return `Doente (${c.doenca.nome})`;
  if (ate(c.greveAteDia)) return 'Em greve';
  if (ate(c.protestoAteDia)) return 'Protestando';
  if (c.diasSemComer > 0) return 'Com fome';
  return 'Normal';
}

/** Coluna numérica de 0 a 100, com cor (vermelho baixo, verde alto). */
const escala = (id: string, rotulo: string, dica: string, f: (c: Cidadao) => number | null): Coluna => ({
  id,
  rotulo,
  dica,
  num: true,
  valor: (c) => f(c),
  exibir: (v) => String(Math.round(v as number)),
  cor: corEscala,
});

/** Coluna em dinheiro. Com `traco`, o zero aparece como "—". */
const emDinheiro = (id: string, rotulo: string, dica: string, f: (c: Cidadao) => number, traco = false): Coluna => ({
  id,
  rotulo,
  dica,
  num: true,
  valor: (c) => f(c),
  exibir: (v) => (traco && v === 0 ? '—' : dinheiro(v as number)),
});

const COLUNA_NOME: Coluna = {
  id: 'nome',
  rotulo: 'Nome',
  dica: 'Nome do mob (clique para ver no mapa)',
  valor: (c) => c.nome,
};

const COLUNAS: Coluna[] = [
  { id: 'idade', rotulo: 'Idade', dica: 'Idade em anos', num: true, valor: (c) => Math.floor(c.idadeDias / 365) },
  { id: 'sexo', rotulo: 'Sexo', dica: 'F ou M', valor: (c) => c.sexo },
  { id: 'profissao', rotulo: 'Profissão', dica: 'Profissão de origem', valor: (c) => NOMES_PROFISSAO[c.profissao] },
  { id: 'cargo', rotulo: 'Cargo', dica: 'Cargo atual', valor: (c) => c.cargo },
  {
    id: 'empresa',
    rotulo: 'Empresa',
    dica: 'Empresa onde trabalha',
    valor: (c, x) => (c.empresaId !== null ? (x.empresaPorId.get(c.empresaId) ?? null) : null),
  },
  {
    id: 'classe',
    rotulo: 'Classe',
    dica: 'Classe social (ordena da mais rica para a mais pobre)',
    num: true,
    valor: (c) => ORDEM_TIER[c.tier] ?? 0,
    exibir: (_v, c) => c.tier,
  },
  emDinheiro('salario', 'Salário', 'Salário mensal', (c) => c.salarioMensal, true),
  emDinheiro('rendaAut', 'Renda autôn.', 'Renda do último mês de quem trabalha por conta própria', (c) => c.rendaAutonomaUltimoMes, true),
  emDinheiro(
    'beneficios',
    'Benefícios',
    'Benefício social + previdência recebidos no mês',
    (c) => (c.beneficioSocialMes || 0) + (c.beneficioPrevidenciaMes || 0),
    true
  ),
  emDinheiro('dinheiro', 'Dinheiro', 'Dinheiro em mãos', (c) => c.dinheiro),
  emDinheiro('poupanca', 'Poupança', 'Dinheiro guardado no banco', (c) => c.poupanca || 0, true),
  emDinheiro('patrimonio', 'Patrimônio', 'Patrimônio total', (c) => c.patrimonioTotal),
  {
    id: 'comida',
    rotulo: 'Comida',
    dica: 'Comida em casa (unidades)',
    num: true,
    valor: (c) => c.comida,
    exibir: (v) => (v as number).toFixed(1),
  },
  { id: 'semComer', rotulo: 'Sem comer', dica: 'Dias seguidos sem comer', num: true, valor: (c) => c.diasSemComer },
  {
    id: 'moradia',
    rotulo: 'Moradia',
    dica: 'Tipo de moradia (ordena de sem casa até mansão)',
    num: true,
    valor: (c) => (c.casaId == null ? -1 : c.nivelCasa),
    exibir: (v, c) => (v === -1 ? 'Sem casa' : NOMES_NIVEL_CASA[c.nivelCasa]),
    cor: (v) => (v === -1 ? 'text-amber-300' : 'text-slate-300'),
  },
  escala('conforto', 'Conforto', 'Conforto e manutenção da casa (0 a 100)', (c) => c.necMoradia ?? null),
  escala('bens', 'Bens', 'Necessidade de bens atendida: roupas, móveis, ferramentas (0 a 100)', (c) => c.necBens ?? null),
  escala('saude', 'Saúde', 'Saúde individual (0 a 100, só com a saúde individual ligada)', (c) => c.saude ?? null),
  escala('satisfacao', 'Satisfação', 'Satisfação (0 a 100, só adultos, com a dinâmica social ligada)', (c) => c.satisfacao ?? null),
  escala('lazer', 'Lazer', 'Ânimo / lazer (0 a 100)', (c) => c.lazer ?? null),
  { id: 'ambicao', rotulo: 'Ambição', dica: 'Ambição (0 a 100)', num: true, valor: (c) => c.ambicao, exibir: (v) => String(Math.round(v as number)) },
  { id: 'habilidade', rotulo: 'Habilid.', dica: 'Habilidade (0 a 100)', num: true, valor: (c) => c.habilidade, exibir: (v) => String(Math.round(v as number)) },
  { id: 'esforco', rotulo: 'Esforço', dica: 'Esforço (0 a 100)', num: true, valor: (c) => c.esforco, exibir: (v) => String(Math.round(v as number)) },
  { id: 'sorte', rotulo: 'Sorte', dica: 'Sorte (0 a 100)', num: true, valor: (c) => c.sorte, exibir: (v) => String(Math.round(v as number)) },
  { id: 'altruismo', rotulo: 'Altruísmo', dica: 'Altruísmo (0 a 100)', num: true, valor: (c) => c.altruismo, exibir: (v) => String(Math.round(v as number)) },
  {
    id: 'impaciencia',
    rotulo: 'Impaciência',
    dica: 'Impaciência / preferência temporal (0 a 100): quem é paciente poupa mais',
    num: true,
    valor: (c) => c.preferenciaTemporal ?? null,
    exibir: (v) => String(Math.round(v as number)),
  },
  { id: 'filhos', rotulo: 'Filhos', dica: 'Quantidade de filhos', num: true, valor: (c) => (c.filhosIds ?? []).length },
  {
    id: 'conjuge',
    rotulo: 'Cônjuge',
    dica: 'Com quem é casado',
    valor: (c, x) => (c.conjugeId != null ? (x.nomePorId.get(c.conjugeId) ?? null) : null),
  },
  {
    id: 'carro',
    rotulo: 'Carro',
    dica: 'Tem carro próprio',
    num: true,
    valor: (c) => (c.carro ? 1 : 0),
    exibir: (v) => (v === 1 ? 'Sim' : '—'),
  },
  { id: 'crimes', rotulo: 'Crimes', dica: 'Crimes cometidos', num: true, valor: (c) => c.crimesTotal ?? 0 },
  {
    id: 'desemp',
    rotulo: 'Desemp. (dias)',
    dica: 'Dias desempregado (só para quem está sem emprego)',
    num: true,
    valor: (c) => (c.cargo === 'Desempregado' ? c.diasDesempregado : null),
  },
  {
    id: 'situacao',
    rotulo: 'Situação',
    dica: 'Normal, doente, preso, em greve, com fome...',
    valor: (c, x) => situacao(c, x.dia),
    cor: (v) => {
      const t = String(v);
      return t === 'Normal'
        ? 'text-slate-300'
        : t.startsWith('Morto')
          ? 'text-slate-500'
          : t === 'Preso'
            ? 'text-rose-300'
            : 'text-amber-300';
    },
  },
  {
    id: 'acao',
    rotulo: 'Fazendo agora',
    dica: 'Última ação do mob',
    valor: (c) => c.ultimaAcao || null,
    exibir: (v) => (
      <span className="block max-w-[280px] truncate" title={String(v)}>
        {String(v)}
      </span>
    ),
  },
];

const TODAS: Coluna[] = [COLUNA_NOME, ...COLUNAS];

interface Linha {
  c: Cidadao;
  v: Valor[];
  busca: string;
}

interface Props {
  cidadaos: Cidadao[];
  empresas: Empresa[];
  dia: number;
  onAbrirCidadao: (id: number) => void;
}

export const MobsTabela: React.FC<Props> = ({ cidadaos, empresas, dia, onAbrirCidadao }) => {
  const [busca, setBusca] = useState('');
  const [mostrarMortos, setMostrarMortos] = useState(false);
  const [ordem, setOrdem] = useState<{ col: string; desc: boolean }>({ col: 'patrimonio', desc: true });
  const [scrollTop, setScrollTop] = useState(0);
  const rolagemRef = useRef<HTMLDivElement | null>(null);

  const empresaPorId = useMemo(() => new Map(empresas.map((e) => [e.id, e.nome])), [empresas]);
  const nomePorId = useMemo(() => new Map(cidadaos.map((c) => [c.id, c.nome])), [cidadaos]);

  // Valores de cada coluna, calculados uma vez por mob (não a cada comparação da ordenação)
  const base = useMemo<Linha[]>(() => {
    const ctx: Ctx = { dia, empresaPorId, nomePorId };
    return cidadaos
      .filter((c) => mostrarMortos || c.vivo)
      .map((c) => {
        const v = TODAS.map((k) => k.valor(c, ctx));
        const busca = v
          .filter((x): x is string => typeof x === 'string')
          .join(' ')
          .toLowerCase();
        return { c, v, busca };
      });
  }, [cidadaos, mostrarMortos, dia, empresaPorId, nomePorId]);

  const linhas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const idx = Math.max(
      0,
      TODAS.findIndex((k) => k.id === ordem.col)
    );
    const lista = q ? base.filter((l) => l.busca.includes(q)) : [...base];
    lista.sort((a, b) => {
      const va = a.v[idx];
      const vb = b.v[idx];
      if (va === null || vb === null) {
        if (va === vb) return a.c.id - b.c.id;
        return va === null ? 1 : -1; // vazio sempre no fim
      }
      const r = typeof va === 'number' && typeof vb === 'number' ? va - vb : COLATOR.compare(String(va), String(vb));
      if (r === 0) return a.c.id - b.c.id;
      return ordem.desc ? -r : r;
    });
    return lista;
  }, [base, busca, ordem]);

  // Mudou a ordem ou o filtro: volta para o topo da lista
  useEffect(() => {
    rolagemRef.current?.scrollTo({ top: 0 });
    setScrollTop(0);
  }, [ordem, busca, mostrarMortos]);

  const vivos = cidadaos.filter((c) => c.vivo);
  const desempregados = vivos.filter((c) => c.cargo === 'Desempregado').length;
  const semCasa = vivos.filter((c) => c.casaId == null).length;
  const idadeMedia = vivos.length > 0 ? vivos.reduce((s, c) => s + c.idadeDias, 0) / vivos.length / 365 : 0;

  // Janela de linhas desenhadas
  const total = linhas.length;
  const inicio = Math.max(0, Math.floor(scrollTop / ALTURA_LINHA) - SOBRA);
  const fim = Math.min(total, Math.ceil((scrollTop + ALTURA_CAB + LINHAS_VISIVEIS * ALTURA_LINHA) / ALTURA_LINHA) + SOBRA);
  const visiveis = linhas.slice(inicio, fim);

  const alternar = (k: Coluna) =>
    setOrdem((o) => (o.col === k.id ? { col: k.id, desc: !o.desc } : { col: k.id, desc: !!k.num }));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
        <span>
          <strong className="text-slate-200">{vivos.length}</strong> vivos ·{' '}
          <strong className={desempregados > 0 ? 'text-amber-300' : 'text-slate-200'}>{desempregados}</strong> desempregados ·{' '}
          <strong className={semCasa > 0 ? 'text-amber-300' : 'text-slate-200'}>{semCasa}</strong> sem casa · idade média{' '}
          <strong className="text-slate-200">{idadeMedia.toFixed(1)}</strong> anos
        </span>
        <label className="ml-auto flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900/60 px-2 py-1">
          <Search className="h-3.5 w-3.5" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar nome, profissão, cargo, empresa..."
            className="w-64 bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
          />
        </label>
        <label className="flex cursor-pointer items-center gap-1.5">
          <input type="checkbox" checked={mostrarMortos} onChange={(e) => setMostrarMortos(e.target.checked)} />
          Mostrar mortos
        </label>
      </div>

          <div
        ref={rolagemRef}
        onScroll={(e) => {
          const top = e.currentTarget.scrollTop;
          window.requestAnimationFrame(() => setScrollTop(top));
        }}
        className="overflow-auto rounded-lg border border-slate-800"
        style={{
          height: ALTURA_CAB + LINHAS_VISIVEIS * ALTURA_LINHA + 16,
          overflowAnchor: 'none',
        }}
      >
        <table className="w-full text-xs">
          <thead className="text-slate-400">
            <tr>
              {TODAS.map((k, i) => {
                const ativo = ordem.col === k.id;
                return (
                  <th
                    key={k.id}
                    className={`sticky top-0 whitespace-nowrap bg-slate-900 px-2 py-0 font-semibold ${
                      i === 0 ? 'left-0 z-[3] text-left' : `z-[2] ${k.num ? 'text-right' : 'text-left'}`
                    }`}
                    style={{ height: ALTURA_CAB }}
                  >
                    <button
                      type="button"
                      title={k.dica}
                      onClick={() => alternar(k)}
                      className={`inline-flex items-center gap-0.5 hover:text-slate-100 ${ativo ? 'text-slate-100' : ''}`}
                    >
                      {k.rotulo}
                      {ativo && (ordem.desc ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />)}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody style={{ overflowAnchor: 'none' }}>
            {inicio > 0 && (
              <tr aria-hidden="true">
                <td colSpan={TODAS.length} style={{ height: inicio * ALTURA_LINHA, padding: 0 }} />
              </tr>
            )}
            {visiveis.map((l, j) => {
              const i = inicio + j;
              const c = l.c;
              return (
                <tr
                  key={c.id}
                  style={{ height: ALTURA_LINHA }}
                  className={`${i % 2 === 0 ? 'bg-[#0B0F17]' : 'bg-[#111826]'} hover:bg-[#1a2436] ${c.vivo ? '' : 'opacity-60'}`}
                >
                  <td className="sticky left-0 z-[1] whitespace-nowrap bg-inherit px-2 py-0">
                    {c.vivo ? (
                      <button
                        type="button"
                        onClick={() => onAbrirCidadao(c.id)}
                        title="Ver no mapa"
                        className="inline-flex items-center gap-1 font-medium text-sky-300 underline-offset-2 hover:text-sky-200 hover:underline"
                      >
                        <MapPin className="h-3 w-3" />
                        {c.nome}
                      </button>
                    ) : (
                      <span className="text-slate-400">{c.nome}</span>
                    )}
                  </td>
                  {COLUNAS.map((k, n) => {
                    const v = l.v[n + 1];
                    const cor = k.cor ? k.cor(v) : k.id === 'classe' ? COR_TIER[c.tier] : k.num ? 'text-slate-200' : 'text-slate-300';
                    const conteudo =
                      v === null ? '—' : k.exibir ? k.exibir(v, c) : typeof v === 'number' ? String(Math.round(v)) : v;
                    return (
                      <td
                        key={k.id}
                        className={`whitespace-nowrap px-2 py-0 ${k.num ? 'text-right tabular-nums' : 'text-left'} ${cor}`}
                      >
                        {conteudo}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            {fim < total && (
              <tr aria-hidden="true">
                <td colSpan={TODAS.length} style={{ height: (total - fim) * ALTURA_LINHA, padding: 0 }} />
              </tr>
            )}
            {total === 0 && (
              <tr>
                <td colSpan={TODAS.length} className="px-2 py-6 text-center text-slate-500">
                  Nenhum mob encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-slate-500">
        {total} mobs na lista · {LINHAS_VISIVEIS} por vez, role para ver o resto · clique no cabeçalho para ordenar (clique de novo inverte)
      </p>
    </div>
  );
};
