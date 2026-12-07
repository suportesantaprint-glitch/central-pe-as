import { Bookmark, Check, Copy } from 'lucide-react';
import { useState } from 'react';
import type { PartItem } from '../data/partsCatalog';

interface PartCardProps {
  part: PartItem;
  isSaved: boolean;
  onCopyCode: (part: PartItem) => void;
  onToggleSave: (part: PartItem) => void;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function PartCard({
  part,
  isSaved,
  onCopyCode,
  onToggleSave,
}: PartCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await copyTextToClipboard(part.code);
    setCopied(true);
    onCopyCode(part);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <article className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 transition-colors duration-150 hover:border-slate-300">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-bold tracking-[0.1em] text-slate-400 uppercase">
          {part.categoryLabel} · {part.brand}
        </span>
      </div>

      <h2 className="mt-2 text-[17px] font-bold text-[#0B1221] leading-snug">
        {part.title}
      </h2>
      <p className="mt-0.5 text-sm text-slate-500">{part.models}</p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5 bg-sky-50/70 border border-sky-200/80 rounded-lg px-3.5 py-2">
          <span className="text-[10px] font-bold tracking-[0.1em] text-slate-400 uppercase select-none">
            CÓDIGO
          </span>
          <span className="font-mono text-sm font-bold text-[#0B1221] tracking-wide">
            {part.code}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleSave(part)}
            aria-label={
              isSaved ? 'Remover dos salvos' : 'Salvar peça nas consultas'
            }
            title={isSaved ? 'Salvo nas consultas' : 'Salvar consulta'}
            className={`inline-flex items-center justify-center h-10 w-10 rounded-lg border transition-colors duration-150 cursor-pointer ${
              isSaved
                ? 'bg-sky-50 border-sky-200 text-sky-600'
                : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600 hover:border-slate-300'
            }`}
          >
            <Bookmark
              className="w-4 h-4"
              fill={isSaved ? 'currentColor' : 'none'}
            />
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center justify-center gap-2 min-w-[144px] h-10 px-4 rounded-lg text-sm font-semibold transition-colors duration-150 cursor-pointer ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-[#0B1221] hover:bg-slate-800 text-white'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 shrink-0" />
                <span>Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 shrink-0" />
                <span>Copiar código</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
