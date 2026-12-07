import { Bookmark, History, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { PartCard } from './components/PartCard';
import {
  partToSavedLookup,
  queryToSavedLookup,
  SavedLookupsDrawer,
  type SavedLookup,
} from './components/SavedLookupsDrawer';
import {
  CATEGORIES,
  PARTS_CATALOG,
  type CategoryFilter,
  type PartItem,
} from './data/partsCatalog';

const STORAGE_KEY = 'peca_certa_saved_lookups_v1';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] =
    useState<CategoryFilter>('Todas as peças');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [savedLookups, setSavedLookups] = useState<SavedLookup[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedLookups));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedLookups]);

  const savedPartIds = useMemo(
    () =>
      new Set(
        savedLookups
          .filter((item) => item.type === 'part')
          .map((item) => item.id.replace(/^part:/, ''))
      ),
    [savedLookups]
  );

  const normalizedQuery = normalizeText(searchQuery);

  const filteredParts = useMemo(() => {
    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

    return PARTS_CATALOG.filter((part) => {
      if (
        activeCategory !== 'Todas as peças' &&
        part.category !== activeCategory
      ) {
        return false;
      }

      if (tokens.length === 0) return true;

      const haystack = normalizeText(
        [
          part.title,
          part.models,
          part.code,
          part.brand,
          part.category,
          part.categoryLabel,
          ...(part.keywords ?? []),
        ].join(' ')
      );

      return tokens.every((token) => haystack.includes(token));
    });
  }, [activeCategory, normalizedQuery]);

  const handleSavePart = (part: PartItem) => {
    const entry = partToSavedLookup(part);
    setSavedLookups((prev) => {
      const filtered = prev.filter((item) => item.id !== entry.id);
      return [entry, ...filtered];
    });
  };

  const handleToggleSavePart = (part: PartItem) => {
    const entry = partToSavedLookup(part);
    setSavedLookups((prev) => {
      const exists = prev.some((item) => item.id === entry.id);
      if (exists) {
        return prev.filter((item) => item.id !== entry.id);
      }
      return [entry, ...prev];
    });
  };

  const handleSaveCurrentQuery = () => {
    if (!searchQuery.trim()) return;
    const entry = queryToSavedLookup(searchQuery);
    setSavedLookups((prev) => {
      const filtered = prev.filter((item) => item.id !== entry.id);
      return [entry, ...filtered];
    });
  };

  const isCurrentQuerySaved =
    normalizedQuery.length > 0 &&
    savedLookups.some((item) => item.id === `query:${normalizedQuery}`);

  const catalogHeading =
    activeCategory === 'Todas as peças'
      ? 'CATÁLOGO COMPLETO'
      : `CATÁLOGO · ${activeCategory.toUpperCase()}`;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B1221]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setSearchQuery('');
              setActiveCategory('Todas as peças');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-[19px] font-extrabold tracking-tight select-none"
          >
            <span className="text-[#0B1221]">Peça </span>
            <span className="text-sky-600">Certa</span>
          </a>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#0B1221] px-2.5 py-1.5 rounded-lg hover:bg-slate-100/80 transition-colors cursor-pointer"
          >
            <History className="w-4 h-4 text-slate-400" />
            <span className="font-mono font-bold text-[#0B1221] tabular-nums">
              {savedLookups.length}
            </span>
            <span>
              {savedLookups.length === 1
                ? 'consulta salva'
                : 'consultas salvas'}
            </span>
          </button>
        </div>
      </header>

      {/* Hero Heading */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 sm:pt-12 pb-6 text-center">
        <p className="text-[11px] font-bold tracking-[0.18em] text-sky-600 uppercase">
          CONSULTA DE PEÇAS
        </p>
        <h1 className="mt-2.5 text-3xl sm:text-[36px] font-extrabold text-[#0B1221] tracking-tight leading-tight">
          Pesquisar Peça ou Impressora
        </h1>
        <p className="mt-3 text-sm sm:text-[15px] text-slate-500 max-w-lg mx-auto leading-relaxed">
          Digite o modelo da impressora, o nome da peça ou o próprio código e
          veja o código de compra válido na hora.
        </p>
      </section>

      {/* Sticky Search Bar */}
      <div className="sticky top-[68px] z-30 pb-4 pt-1">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-2 bg-white border border-slate-200/90 rounded-xl px-4 h-14 shadow-xs focus-within:border-sky-500 focus-within:ring-4 focus-within:ring-sky-500/10 transition-all">
            <Search className="w-5 h-5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ex.: HP LaserJet M404dn, cilindro, CF226A"
              aria-label="Pesquisar peça, modelo da impressora ou código"
              className="w-full bg-transparent text-[15px] text-[#0B1221] placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery.trim().length > 0 && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleSaveCurrentQuery}
                  title="Salvar esta busca"
                  aria-label="Salvar esta busca"
                  className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    isCurrentQuerySaved
                      ? 'bg-sky-50 text-sky-600'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-[#0B1221]'
                  }`}
                >
                  <Bookmark
                    className="w-3.5 h-3.5"
                    fill={isCurrentQuerySaved ? 'currentColor' : 'none'}
                  />
                  <span className="hidden sm:inline">
                    {isCurrentQuerySaved ? 'Salva' : 'Salvar'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpar pesquisa"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Catalog 2-Column Layout */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-3 pb-16">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          {/* Categories Sidebar */}
          <aside className="w-full lg:w-[228px] shrink-0 lg:sticky lg:top-[144px]">
            <h2 className="text-[11px] font-bold tracking-[0.14em] text-slate-500 uppercase mb-3">
              CATEGORIAS
            </h2>
            <nav
              aria-label="Filtrar por categoria"
              className="flex flex-row lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0"
            >
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setActiveCategory(category.id)}
                    className={`whitespace-nowrap shrink-0 px-4 py-2.5 rounded-lg text-sm text-left transition-colors duration-150 border cursor-pointer ${
                      isActive
                        ? 'bg-[#0B1221] text-white border-[#0B1221] font-semibold'
                        : 'bg-white text-slate-700 border-slate-200/90 hover:border-slate-300 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Results Column */}
          <section className="flex-1 w-full min-w-0">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[11px] font-bold tracking-[0.14em] text-slate-500 uppercase">
                {catalogHeading}
              </h2>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {filteredParts.length}{' '}
                {filteredParts.length === 1 ? 'resultado' : 'resultados'}
              </span>
            </div>

            {filteredParts.length === 0 ? (
              <div className="bg-white border border-slate-200/90 rounded-xl p-10 text-center">
                <p className="text-base font-bold text-[#0B1221]">
                  Nenhuma peça encontrada
                </p>
                <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
                  Não encontramos resultados para &ldquo;{searchQuery.trim()}
                  &rdquo; na categoria selecionada. Tente buscar pelo código OEM
                  ou modelo base da impressora.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('Todas as peças');
                  }}
                  className="mt-5 inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#0B1221] hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Limpar filtros
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredParts.map((part) => (
                  <PartCard
                    key={part.id}
                    part={part}
                    isSaved={savedPartIds.has(part.id)}
                    onCopyCode={handleSavePart}
                    onToggleSave={handleToggleSavePart}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <SavedLookupsDrawer
        isOpen={drawerOpen}
        items={savedLookups}
        onClose={() => setDrawerOpen(false)}
        onApplyQuery={(q) => {
          setSearchQuery(q);
          setActiveCategory('Todas as peças');
        }}
        onRemoveItem={(id) =>
          setSavedLookups((prev) => prev.filter((item) => item.id !== id))
        }
        onClearAll={() => setSavedLookups([])}
      />
    </div>
  );
}
