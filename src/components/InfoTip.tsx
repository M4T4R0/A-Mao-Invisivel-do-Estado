import React, { useEffect, useRef, useState } from 'react';
import { CircleHelp } from 'lucide-react';
import { AJUDA } from '../utils/ajuda';

interface InfoTipProps {
  ajuda: string;
  children?: React.ReactNode;
  className?: string;
  /** Só o ícone "?" (para botões que já têm ação própria) */
  soIcone?: boolean;
  alinhar?: 'esquerda' | 'direita';
  /** Abre o balão para cima (útil perto da borda inferior da tela) */
  paraCima?: boolean;
}

/** Nome clicável que abre um pop-up curto explicando o que o controle faz. */
export const InfoTip: React.FC<InfoTipProps> = ({
  ajuda,
  children,
  className = '',
  soIcone = false,
  alinhar = 'esquerda',
  paraCima = false,
}) => {
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLSpanElement | null>(null);
  const info = AJUDA[ajuda];

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAberto(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAberto(false);
    };
    document.addEventListener('mousedown', fora);
    document.addEventListener('touchstart', fora);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', fora);
      document.removeEventListener('touchstart', fora);
      document.removeEventListener('keydown', esc);
    };
  }, [aberto]);

  if (!info) return <span className={className}>{children}</span>;

  return (
    <span ref={ref} className={`relative inline-flex items-center ${className}`}>
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        aria-label={`O que faz: ${info.titulo}`}
        className={`inline-flex items-center gap-1 text-left cursor-help transition-colors ${
          soIcone
            ? 'text-slate-500 hover:text-sky-300 px-1'
            : 'underline decoration-dotted decoration-slate-600 underline-offset-4 hover:decoration-sky-400'
        }`}
      >
        {children}
        <CircleHelp className="w-3 h-3 shrink-0 opacity-60" aria-hidden />
      </button>
      {aberto && (
        <span
          role="dialog"
          className={`absolute z-50 w-64 rounded-lg border border-slate-700 bg-[#0B0F17] p-3 text-left shadow-xl ${
            paraCima ? 'bottom-full mb-2' : 'top-full mt-2'
          } ${alinhar === 'direita' ? 'right-0' : 'left-0'}`}
        >
          <span className="block text-xs font-semibold text-slate-100">{info.titulo}</span>
          <span className="mt-1 block text-[11px] leading-relaxed font-normal text-slate-300 whitespace-normal">
            {info.texto}
          </span>
        </span>
      )}
    </span>
  );
};
