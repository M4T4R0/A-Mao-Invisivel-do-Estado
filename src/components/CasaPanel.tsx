import React from 'react';
import { Home, X } from 'lucide-react';
import { Casa, Cidadao, Empresa, nomeDaCasa } from '../engine/simulation';

interface CasaPanelProps {
  casa: Casa | null;
  cidadaos: Cidadao[];
  empresas?: Empresa[];
  onFechar: () => void;
  onSelectCidadao: (id: number) => void;
}

const dinheiro = (v: number) =>
  `${v < 0 ? '-' : ''}$${Math.abs(v).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;

const Linha: React.FC<{ rotulo: string; valor: React.ReactNode; cor?: string }> = ({ rotulo, valor, cor }) => (
  <div className="flex items-baseline justify-between gap-3 text-xs">
    <span className="text-slate-400">{rotulo}</span>
    <span className={`font-mono-tabular font-medium ${cor ?? 'text-slate-100'}`}>{valor}</span>
  </div>
);

/** Ficha da casa ou prédio clicado no mapa: dono, moradores, valor e situação de venda/aluguel. */
export const CasaPanel: React.FC<CasaPanelProps> = ({ casa, cidadaos, empresas, onFechar, onSelectCidadao }) => {
  if (!casa) return null;
  const porId = new Map(cidadaos.map((c) => [c.id, c]));
  const dono = casa.donoId !== null ? porId.get(casa.donoId) : undefined;
  const construtora = casa.empresaId != null ? empresas?.find((e) => e.id === casa.empresaId && e.ativa) : undefined;
  const moradores = casa.moradoresIds.map((id) => porId.get(id)).filter((c): c is Cidadao => !!c && c.vivo);
  const construtor = casa.construtorId !== null ? porId.get(casa.construtorId) : undefined;
  const idade = (c: Cidadao) => Math.floor(c.idadeDias / 365);

  return (
    <aside className="pointer-events-auto flex max-h-full w-72 flex-col gap-2 overflow-y-auto rounded-xl border border-slate-800/80 bg-[#0B0F17]/92 p-3 shadow-xl backdrop-blur sm:w-80">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2">
          <Home className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-slate-100">{nomeDaCasa(casa)}</div>
            <div className="text-[11px] text-slate-400">
              {casa.publica
                ? 'Prédio público do Estado'
                : casa.predio
                  ? 'Apartamentos para alugar'
                  : casa.autoconstruida
                    ? 'Montada pelo próprio morador'
                    : 'Casa de família'}
              {!casa.publica && casa.aVenda && <span className="ml-1.5 font-medium text-amber-300">· à venda</span>}
              {!casa.publica && !casa.predio && casa.paraAlugar && (
                <span className="ml-1.5 font-medium text-emerald-300">
                  · {casa.moradoresIds.length > 0 ? 'alugada' : 'para alugar'}
                </span>
              )}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onFechar}
          title="Fechar"
          className="rounded-md p-1 text-slate-400 hover:bg-slate-800/80 hover:text-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="text-xs text-slate-300">
        {casa.publica ? 'Dono: ' : casa.predio ? 'Proprietário: ' : 'Dono: '}
        {casa.publica ? (
          <span className="font-medium text-sky-300">Estado</span>
        ) : dono ? (
          <button
            type="button"
            onClick={() => onSelectCidadao(dono.id)}
            className="font-medium text-amber-300 underline decoration-dotted underline-offset-2 hover:text-amber-200"
          >
            {dono.nome}
          </button>
        ) : construtora ? (
          <span className="font-medium text-amber-300">Construtora {construtora.nome}</span>
        ) : (
          <span className="text-slate-500">{casa.donoId === null ? 'Estado (herança vacante)' : 'falecido'}</span>
        )}
      </div>

      {casa.publica ? (
        <div className="flex flex-col gap-1 border-t border-slate-800/80 pt-2">
          <div className="text-xs text-slate-300">
            {casa.publica === 'prefeitura'
              ? 'Sede administrativa do governo: coordena impostos, funcionalismo e serviços públicos.'
              : casa.publica === 'hospital'
                ? 'Atendimento médico gratuito financiado pelo orçamento público da saúde.'
                : 'Delegacia de polícia: patrulhamento e policiamento estatal contra crimes e roubos.'}
          </div>
          <Linha rotulo="Aberto no dia" valor={casa.diaConstrucao < 0 ? 'já existia' : casa.diaConstrucao} />
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-1 border-t border-slate-800/80 pt-2">
            <Linha rotulo="Valor do imóvel" valor={dinheiro(casa.valor)} />
            {casa.aVenda && <Linha rotulo="Preço pedido" valor={dinheiro(casa.preco)} cor="text-amber-300" />}
            {!casa.predio && casa.paraAlugar && <Linha rotulo="Aluguel (mês)" valor={dinheiro(casa.aluguel)} cor="text-emerald-300" />}
            {casa.aVenda && (casa.diasAVenda ?? 0) >= 30 && <Linha rotulo="Sem comprador há" valor={`${casa.diasAVenda} dias`} cor="text-slate-300" />}
            {casa.predio && <Linha rotulo="Aluguel (por adulto/mês)" valor={dinheiro(casa.aluguel)} cor="text-emerald-300" />}
            {casa.predio && (
              <Linha rotulo="Ocupação" valor={`${moradores.length}/${casa.capacidade}`} />
            )}
            {casa.vigilanciaAtiva && (
              <Linha rotulo="Vigilância de rua" valor="Ativa" cor="text-amber-300" />
            )}
            <Linha rotulo="Construído no dia" valor={casa.diaConstrucao < 0 ? 'já existia' : casa.diaConstrucao} />
            {construtor && (
              <div className="text-[11px] text-slate-400">
                Construtor:{' '}
                <button
                  type="button"
                  onClick={() => onSelectCidadao(construtor.id)}
                  className="text-slate-200 underline decoration-dotted underline-offset-2 hover:text-white"
                >
                  {construtor.nome}
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1 border-t border-slate-800/80 pt-2">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              Moradores ({moradores.length})
            </div>
            {moradores.length === 0 ? (
              <div className="text-[11px] text-slate-500">Ninguém mora aqui no momento.</div>
            ) : (
              moradores.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectCidadao(m.id)}
                  className="flex items-center justify-between rounded-md px-1.5 py-1 text-left text-xs text-slate-200 hover:bg-slate-800/80"
                >
                  <span className="truncate">{m.nome}</span>
                  <span className="shrink-0 pl-2 text-[11px] text-slate-500">
                    {idade(m)}a · {idade(m) < 18 ? 'filho(a)' : m.id === casa.donoId ? 'dono(a)' : casa.predio ? 'inquilino' : 'família'}
                  </span>
                </button>
              ))
            )}
          </div>
        </>
      )}
    </aside>
  );
};
