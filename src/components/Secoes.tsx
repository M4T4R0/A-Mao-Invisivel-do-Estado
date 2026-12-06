import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Building2,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Contact,
  Eye,
  EyeOff,
  Home,
  Landmark,
  LineChart,
  Maximize2,
  Receipt,
  ScrollText,
  Ship,
  ShieldPlus,
  UserRound,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';

/**
 * Seções da parte de baixo da tela (abaixo do mapa). Cada uma tem uma faixa de
 * título e pode ser recolhida, aberta ou "maximizada" (só ela aberta) pelo
 * trilho fixo no lado direito da tela. O estado fica salvo no navegador.
 */
export type IdSecao =
  | 'indicadores'
  | 'cidadao'
  | 'mobs'
  | 'empresas'
  | 'construcoes'
  | 'fiscal'
  | 'estado'
  | 'social'
  | 'mercado'
  | 'infra'
  | 'sociedade'
  | 'financas'
  | 'graficos'
  | 'eventos';

interface InfoSecao {
  id: IdSecao;
  titulo: string;
  descricao: string;
  icone: React.ComponentType<{ className?: string }>;
  /** Cor da faixa (classes Tailwind de borda/texto/fundo). */
  cor: { faixa: string; texto: string; fundo: string };
  /** Pertence aos controles do Estado (agrupado no trilho). */
  controle?: boolean;
}

export const SECOES: InfoSecao[] = [
  {
    id: 'indicadores',
    titulo: 'Indicadores',
    descricao: 'Preços, emprego, renda e ocupação da população',
    icone: Activity,
    cor: { faixa: 'border-l-sky-400', texto: 'text-sky-300', fundo: 'bg-sky-500/10' },
  },
  {
    id: 'cidadao',
    titulo: 'Cidadãos',
    descricao: 'Ficha de quem você clicou no mapa',
    icone: UserRound,
    cor: { faixa: 'border-l-slate-400', texto: 'text-slate-200', fundo: 'bg-slate-500/10' },
  },
  {
    id: 'mobs',
    titulo: 'Mobs',
    descricao: 'Todos os mobs do jogo: atributos, dinheiro, moradia e situação. Clique no cabeçalho para ordenar',
    icone: Contact,
    cor: { faixa: 'border-l-pink-400', texto: 'text-pink-300', fundo: 'bg-pink-500/10' },
  },
  {
    id: 'empresas',
    titulo: 'Empresas',
    descricao: 'Todas as empresas do mapa: setor, dono, equipe, caixa, receita e lucro',
    icone: Building2,
    cor: { faixa: 'border-l-teal-400', texto: 'text-teal-300', fundo: 'bg-teal-500/10' },
  },
  {
    id: 'construcoes',
    titulo: 'Construções',
    descricao: 'Todas as moradias do mapa: casas, prédios, donos e quem mora em cada uma',
    icone: Home,
    cor: { faixa: 'border-l-lime-400', texto: 'text-lime-300', fundo: 'bg-lime-500/10' },
  },
  {
    id: 'fiscal',
    titulo: 'Impostos e moeda',
    descricao: 'Tributação, impressão de dinheiro, Banco Central e dívida pública',
    icone: Receipt,
    cor: { faixa: 'border-l-amber-400', texto: 'text-amber-300', fundo: 'bg-amber-500/10' },
    controle: true,
  },
  {
    id: 'estado',
    titulo: 'Máquina pública',
    descricao: 'Classe política, funcionalismo e investimento em serviços públicos',
    icone: Landmark,
    cor: { faixa: 'border-l-rose-400', texto: 'text-rose-300', fundo: 'bg-rose-500/10' },
    controle: true,
  },
  {
    id: 'social',
    titulo: 'Proteção social',
    descricao: 'Programas sociais, previdência e saúde',
    icone: ShieldPlus,
    cor: { faixa: 'border-l-emerald-400', texto: 'text-emerald-300', fundo: 'bg-emerald-500/10' },
    controle: true,
  },
  {
    id: 'mercado',
    titulo: 'Mercado e comércio exterior',
    descricao: 'Bancos, câmbio, exportação, importação, lazer e livro caixa',
    icone: Ship,
    cor: { faixa: 'border-l-cyan-400', texto: 'text-cyan-300', fundo: 'bg-cyan-500/10' },
    controle: true,
  },
  {
    id: 'infra',
    titulo: 'Infraestrutura e energia',
    descricao: 'Frete, transportadoras, lotação, rede elétrica e carros',
    icone: Zap,
    cor: { faixa: 'border-l-yellow-400', texto: 'text-yellow-300', fundo: 'bg-yellow-500/10' },
    controle: true,
  },
  {
    id: 'sociedade',
    titulo: 'Sociedade',
    descricao: 'Dinâmica social, crime e segurança, casais',
    icone: Users,
    cor: { faixa: 'border-l-violet-400', texto: 'text-violet-300', fundo: 'bg-violet-500/10' },
    controle: true,
  },
  {
    id: 'financas',
    titulo: 'Contas públicas',
    descricao: 'Orçamento do governo: para onde vai cada real',
    icone: Wallet,
    cor: { faixa: 'border-l-orange-400', texto: 'text-orange-300', fundo: 'bg-orange-500/10' },
  },
  {
    id: 'graficos',
    titulo: 'Gráficos',
    descricao: 'Histórico da economia',
    icone: LineChart,
    cor: { faixa: 'border-l-indigo-400', texto: 'text-indigo-300', fundo: 'bg-indigo-500/10' },
  },
  {
    id: 'eventos',
    titulo: 'Eventos',
    descricao: 'O que aconteceu no mundo',
    icone: ScrollText,
    cor: { faixa: 'border-l-slate-500', texto: 'text-slate-300', fundo: 'bg-slate-500/10' },
  },
];

const CHAVE_LS = 'brasil-sim:secoes-abertas';

type Abertas = Record<IdSecao, boolean>;

const TODAS_ABERTAS = Object.fromEntries(SECOES.map((s) => [s.id, true])) as Abertas;

interface Ctx {
  abertas: Abertas;
  alternar: (id: IdSecao) => void;
  definirTodas: (aberto: boolean) => void;
  focar: (id: IdSecao) => void;
}

const SecoesCtx = createContext<Ctx | null>(null);

function lerSalvo(): Abertas {
  try {
    const bruto = localStorage.getItem(CHAVE_LS);
    if (bruto) return { ...TODAS_ABERTAS, ...JSON.parse(bruto) };
  } catch {
    /* sem localStorage */
  }
  return TODAS_ABERTAS;
}

function rolarAte(id: IdSecao) {
  // espera o React abrir a seção antes de rolar
  requestAnimationFrame(() =>
    document.getElementById(`secao-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
  );
}

export const SecoesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [abertas, setAbertas] = useState<Abertas>(lerSalvo);

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE_LS, JSON.stringify(abertas));
    } catch {
      /* ignora */
    }
  }, [abertas]);

  const alternar = useCallback((id: IdSecao) => setAbertas((a) => ({ ...a, [id]: !a[id] })), []);
  const definirTodas = useCallback(
    (aberto: boolean) => setAbertas(Object.fromEntries(SECOES.map((s) => [s.id, aberto])) as Abertas),
    [],
  );
  const focar = useCallback((id: IdSecao) => {
    setAbertas(Object.fromEntries(SECOES.map((s) => [s.id, s.id === id])) as Abertas);
    rolarAte(id);
  }, []);

  const valor = useMemo(() => ({ abertas, alternar, definirTodas, focar }), [abertas, alternar, definirTodas, focar]);
  return <SecoesCtx.Provider value={valor}>{children}</SecoesCtx.Provider>;
};

function useSecoes(): Ctx {
  const c = useContext(SecoesCtx);
  if (!c) {
    // fora do provider: tudo aberto, botões sem efeito
    return { abertas: TODAS_ABERTAS, alternar: () => {}, definirTodas: () => {}, focar: () => {} };
  }
  return c;
}

/**
 * Uma seção com faixa de título. `grade` organiza os cartões filhos em colunas
 * (para os controles do Estado); sem ela, os filhos ocupam a largura toda.
 */
export const Secao: React.FC<{ id: IdSecao; grade?: boolean; children: React.ReactNode }> = ({
  id,
  grade = false,
  children,
}) => {
  const { abertas, alternar, focar } = useSecoes();
  const info = SECOES.find((s) => s.id === id)!;
  const aberto = abertas[id];
  const Icone = info.icone;

  return (
    <section id={`secao-${id}`} className="scroll-mt-4 flex flex-col gap-3">
      <div
        className={`flex items-center gap-3 rounded-lg border border-slate-800/80 border-l-4 ${info.cor.faixa} ${info.cor.fundo} px-4 py-2.5`}
      >
        <button
          type="button"
          onClick={() => alternar(id)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
          aria-expanded={aberto}
        >
          <Icone className={`h-4 w-4 shrink-0 ${info.cor.texto}`} />
          <div className="min-w-0">
            <h2 className={`text-sm font-semibold uppercase tracking-wide ${info.cor.texto}`}>{info.titulo}</h2>
            <p className="truncate text-xs text-slate-400">{info.descricao}</p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => focar(id)}
          title="Maximizar: deixa só esta seção aberta"
          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800/80 hover:text-slate-100"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => alternar(id)}
          title={aberto ? 'Esconder seção' : 'Mostrar seção'}
          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800/80 hover:text-slate-100"
        >
          <ChevronDown className={`h-4 w-4 transition-transform ${aberto ? '' : '-rotate-90'}`} />
        </button>
      </div>
      {aberto &&
        (grade ? (
          <div className="columns-1 gap-4 lg:columns-2 xl:columns-3 [&>*]:mb-4 [&>*]:break-inside-avoid">{children}</div>
        ) : (
          <div className="flex flex-col gap-4">{children}</div>
        ))}
    </section>
  );
};

/** Trilho fixo no lado direito: mostra/esconde e maximiza cada seção. */
export const TrilhoSecoes: React.FC = () => {
  const { abertas, alternar, definirTodas, focar } = useSecoes();
  const [expandido, setExpandido] = useState(true);
  const todasAbertas = SECOES.every((s) => abertas[s.id]);

  const item = (s: InfoSecao) => {
    const Icone = s.icone;
    const aberto = abertas[s.id];
    return (
      <div key={s.id} className="group flex items-center gap-0.5">
        <button
          type="button"
          onClick={() => {
            if (!aberto) alternar(s.id);
            rolarAte(s.id);
          }}
          onDoubleClick={() => focar(s.id)}
          title={`${s.titulo}: clique para ir até a seção, duplo clique para maximizar`}
          className={`flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-slate-800/80 ${
            aberto ? 'text-slate-100' : 'text-slate-500'
          }`}
        >
          <Icone className={`h-3.5 w-3.5 shrink-0 ${aberto ? s.cor.texto : 'text-slate-600'}`} />
          {expandido && <span className="truncate">{s.titulo}</span>}
        </button>
        {expandido && (
          <button
            type="button"
            onClick={() => alternar(s.id)}
            title={aberto ? 'Esconder' : 'Mostrar'}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-800/80 hover:text-slate-100"
          >
            {aberto ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>
    );
  };

  return (
    <nav
      className={`sticky top-4 hidden max-h-[calc(100vh-2rem)] shrink-0 flex-col gap-1 self-start overflow-y-auto rounded-xl border border-slate-800/80 bg-[#0B0F17]/90 p-1.5 backdrop-blur md:flex ${
        expandido ? 'w-52' : 'w-11'
      }`}
    >
      <div className="flex items-center gap-0.5 pb-1">
        <button
          type="button"
          onClick={() => setExpandido((e) => !e)}
          title={expandido ? 'Encolher o trilho' : 'Expandir o trilho'}
          className="flex flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-[10px] font-medium uppercase tracking-wide text-slate-400 hover:bg-slate-800/80"
        >
          <BarChart3 className="h-3.5 w-3.5 shrink-0" />
          {expandido && <span>Seções</span>}
        </button>
        {expandido && (
          <button
            type="button"
            onClick={() => definirTodas(!todasAbertas)}
            title={todasAbertas ? 'Fechar todas' : 'Abrir todas'}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800/80 hover:text-slate-100"
          >
            {todasAbertas ? <ChevronsDownUp className="h-3.5 w-3.5" /> : <ChevronsUpDown className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>
      {SECOES.filter((s) => !s.controle && ['indicadores', 'cidadao'].includes(s.id)).map(item)}
      <div className="my-1 border-t border-slate-800/80" />
      {expandido && (
        <div className="px-2 text-[10px] font-medium uppercase tracking-wide text-slate-500">Controles do Estado</div>
      )}
      {SECOES.filter((s) => s.controle).map(item)}
      <div className="my-1 border-t border-slate-800/80" />
      {SECOES.filter((s) => !s.controle && !['indicadores', 'cidadao'].includes(s.id)).map(item)}
    </nav>
  );
};
