import React from 'react';
import { EventoLog, LogTipo } from '../engine/simulation';

interface EventLogProps {
  logs: EventoLog[];
}

const TIPO_LABEL: Record<LogTipo, { texto: string; cor: string }> = {
  politica: { texto: 'Política Pública', cor: 'text-sky-400' },
  inflacao: { texto: 'Inflação & Moeda', cor: 'text-amber-400' },
  crise: { texto: 'Crise Social', cor: 'text-rose-400' },
  social: { texto: 'Povo', cor: 'text-orange-400' },
  mercado: { texto: 'Mercado', cor: 'text-cyan-300' },
  demografia: { texto: 'Demografia', cor: 'text-emerald-400' },
  construcao: { texto: 'Arquitetura & Casas', cor: 'text-violet-300' },
  empresa: { texto: 'Empresas & Crédito', cor: 'text-amber-300' },
  mobilidade: { texto: 'Mobilidade Social', cor: 'text-sky-300' },
};

export const EventLog: React.FC<EventLogProps> = ({ logs }) => {
  return (
    <section
      id="noticias"
      className="flex flex-col bg-[#121824] border border-slate-800/80 rounded-xl overflow-hidden"
    >
      <div className="px-5 py-3.5 border-b border-slate-800/80 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-slate-100">
            Log de Eventos e Crônicas Econômicas
          </h3>
          <p className="text-xs text-slate-400">
            Registro automático de choques inflacionários, escassez e transições demográficas
          </p>
        </div>
        <span className="font-mono-tabular text-xs text-slate-400 whitespace-nowrap">
          {logs.length} registros
        </span>
      </div>

      <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/70">
        {logs.map((item) => {
          const meta = TIPO_LABEL[item.tipo];
          return (
            <div
              key={item.id}
              className="px-5 py-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 hover:bg-slate-800/25 transition-colors"
            >
              <div className="flex items-center gap-2 text-xs shrink-0">
                <span className="font-mono-tabular text-slate-400">Dia {item.dia}</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className={`font-medium ${meta.cor}`}>{meta.texto}</span>
              </div>
              <p className="text-sm text-slate-200 leading-snug">{item.mensagem}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
