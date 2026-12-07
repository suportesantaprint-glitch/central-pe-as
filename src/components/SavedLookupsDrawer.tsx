import { Check, Copy, History, Search, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PartItem } from '../data/partsCatalog';

export interface SavedLookup {
  id: string;
  type: 'part' | 'query';
  label: string;
  subtitle: string;
  code?: string;
  query?: string;
  savedAt: number;
}

interface SavedLookupsDrawerProps {
  isOpen: boolean;
  items: SavedLookup[];
  onClose: () => void;
  onApplyQuery: (query: string) => void;
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
}

export function partToSavedLookup(part: PartItem): SavedLookup {
  return {
    id: `part:${part.id}`,
    type: 'part',
    label: part.title,
    subtitle: part.models,
    code: part.code,
    savedAt: Date.now(),
  };
}

export function queryToSavedLookup(query: string): SavedLookup {
  const trimmed = query.trim();
  return {
    id: `query:${trimmed.toLowerCase()}`,
    type: 'query',
    label: trimmed,
    subtitle: 'Pesquisa salva',
    query: trimmed,
    savedAt: Date.now(),
  };
}

export function SavedLookupsDrawer({
  isOpen,
  items,
  onClose,
  onApplyQuery,
  onRemoveItem,
  onClearAll,
}: SavedLookupsDrawerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyCode = async (id: string, code: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
      }
    } catch {
      // Ignore clipboard permission edge cases
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/35 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Consultas salvas"
    >
      <div
        className="w-full max-w-md bg-white h-full border-l border-slate-200 shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <History className="w-4 h-4 text-sky-600" />
            <h2 className="text-base font-bold text-[#0B1221]">
              Consultas salvas
            </h2>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              ({items.length})
            </span>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-xs font-semibold text-slate-500 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
              >
                Limpar tudo
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel"
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="text-center py-14 px-4">
              <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <History className="w-5 h-5" />
              </div>
              <p className="mt-4 text-sm font-semibold text-[#0B1221]">
                Nenhuma consulta salva
              </p>
              <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                Ao copiar um código ou salvar uma peça ou busca, ela aparece
                aqui para acesso rápido.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="border border-slate-200 rounded-xl p-4 bg-white hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0B1221] truncate">
                        {item.label}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {item.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label="Remover consulta salva"
                      className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    {item.type === 'part' && item.code ? (
                      <>
                        <span className="font-mono text-xs font-bold text-[#0B1221] bg-sky-50 border border-sky-200/80 rounded-md px-2.5 py-1">
                          {item.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(item.id, item.code!)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#0B1221] text-white hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (item.query) {
                            onApplyQuery(item.query);
                            onClose();
                          }
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-[#0B1221] hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>Aplicar busca</span>
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
