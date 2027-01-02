import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Search, Globe2, Star } from 'lucide-react';
import {
  EXTERNAL_REFERENCES,
  REFERENCE_CATEGORIES,
  type ExternalReferenceItem,
} from '../../data/referencesData';

export type CategoryFilter = 'semua' | ExternalReferenceItem['category'];

export interface ReferencesViewProps {
  initialCategory?: CategoryFilter;
}

export const ReferencesView: React.FC<ReferencesViewProps> = ({
  initialCategory = 'semua',
}) => {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(initialCategory);
  const [query, setQuery] = useState<string>('');

  useEffect(() => {
    setCategoryFilter(initialCategory);
  }, [initialCategory]);

  const categoryMap = useMemo(
    () => new Map(REFERENCE_CATEGORIES.map((cat) => [cat.id, cat])),
    []
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXTERNAL_REFERENCES.filter((item) => {
      if (categoryFilter !== 'semua' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return `${item.title} ${item.sourceOrg} ${item.summary} ${item.region} ${item.type}`
        .toLowerCase()
        .includes(q);
    });
  }, [categoryFilter, query]);

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mx-auto max-w-[1200px] space-y-5 pb-8">
        {/* Header & Search */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-[#E4E7EC] pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111827]">
              Referensi Web Terkurasi ({EXTERNAL_REFERENCES.length} Tautan)
            </h2>
            <p className="mt-1 text-sm text-[#4B5563] max-w-2xl">
              Masing-masing kategori berisi 9 tautan web aktif (tanpa PDF) dari sumber internasional &amp; Indonesia termasuk Cambridge Deep Earth, Kármán Line 3D, IWMI Hydrological Cycle, dan Earth Nullschool.
            </p>
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              id="reference-search"
              name="reference-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari Cambridge, NASA, BMKG..."
              className="h-10 w-full rounded-xl border border-[#E4E7EC] bg-white pl-9 pr-3 text-sm text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30"
            />
          </div>
        </div>

        {/* Sub-category filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('semua')}
              className={`min-h-[36px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                categoryFilter === 'semua'
                  ? 'border-[#111827] bg-[#111827] text-[#F7F8FA]'
                  : 'border-[#E4E7EC] bg-white text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              Semua ({EXTERNAL_REFERENCES.length})
            </button>
            {REFERENCE_CATEGORIES.map((cat) => {
              const isActive = categoryFilter === cat.id;
              const count = EXTERNAL_REFERENCES.filter((i) => i.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  style={
                    isActive
                      ? { backgroundColor: cat.accentColor, borderColor: cat.accentColor, color: '#FFFFFF' }
                      : undefined
                  }
                  className={`inline-flex min-h-[36px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'shadow-xs'
                      : 'border-[#E4E7EC] bg-white text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  <span
                    style={{ backgroundColor: isActive ? '#FFFFFF' : cat.accentColor }}
                    className="h-2 w-2 rounded-full"
                  />
                  <span>
                    {cat.label} ({count})
                  </span>
                </button>
              );
            })}
          </div>
          <span className="font-mono-data text-xs text-[#6B7280]">
            Menampilkan {filteredItems.length} / {EXTERNAL_REFERENCES.length} tautan
          </span>
        </div>

        {/* Pola 4: Tabel Berkategori (md+) & Compact Stacked Cards (mobile) */}
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-8 text-center space-y-2">
            <Globe2 className="mx-auto h-6 w-6 text-[#6B7280]" />
            <p className="text-sm font-medium text-[#111827]">
              Tidak ada tautan yang cocok dengan pencarian
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategoryFilter('semua');
              }}
              className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              Reset filter &amp; pencarian
            </button>
          </div>
        ) : (
          <>
            {/* Desktop / Tablet Categorized Table (md+) */}
            <div className="hidden md:block overflow-x-auto rounded-2xl border border-[#E4E7EC] bg-white">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E4E7EC] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                    <th scope="col" className="py-3 pl-4 pr-3">Referensi</th>
                    <th scope="col" className="py-3 px-3 w-[160px]">Kategori</th>
                    <th scope="col" className="py-3 px-3 w-[200px]">Penerbit</th>
                    <th scope="col" className="py-3 pl-3 pr-4 w-[110px] text-right">Tautan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC]">
                  {filteredItems.map((ref) => {
                    const cat = categoryMap.get(ref.category);
                    const catColor = cat?.accentColor ?? '#0F766E';
                    return (
                      <tr
                        key={ref.id}
                        className="align-top transition-colors hover:bg-[#F7F8FA]"
                      >
                        <td className="py-3.5 pl-4 pr-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <a
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm font-semibold text-[#111827] hover:underline"
                            >
                              {ref.title}
                            </a>
                            {ref.featured && (
                              <span
                                style={{ color: catColor, backgroundColor: `${catColor}14` }}
                                className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                              >
                                <Star className="h-2.5 w-2.5 fill-current" />
                                Unggulan
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                            {ref.summary}
                          </p>
                          <span className="mt-1 inline-block font-mono-data text-[11px] text-[#6B7280]">
                            Tipe: {ref.type}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            style={{ color: catColor, backgroundColor: `${catColor}14` }}
                            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-semibold"
                          >
                            <span
                              style={{ backgroundColor: catColor }}
                              className="h-1.5 w-1.5 rounded-full shrink-0"
                            />
                            {cat?.label ?? ref.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <p className="text-xs font-semibold text-[#111827]">{ref.sourceOrg}</p>
                          <p className="mt-0.5 text-[11px] text-[#6B7280]">{ref.region}</p>
                        </td>
                        <td className="py-3.5 pl-3 pr-4 text-right">
                          <a
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-2.5 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#F1F3F6] transition-colors"
                          >
                            <span>Buka</span>
                            <ExternalLink className="h-3 w-3 shrink-0 text-[#6B7280]" />
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Compact Stacked Cards (<md) */}
            <div className="md:hidden space-y-2.5">
              {filteredItems.map((ref) => {
                const cat = categoryMap.get(ref.category);
                const catColor = cat?.accentColor ?? '#0F766E';
                return (
                  <a
                    key={ref.id}
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-xl border border-[#E4E7EC] bg-white p-3.5 space-y-2 active:bg-[#F7F8FA]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          style={{ color: catColor, backgroundColor: `${catColor}14` }}
                          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold"
                        >
                          <span
                            style={{ backgroundColor: catColor }}
                            className="h-1.5 w-1.5 rounded-full"
                          />
                          {cat?.label ?? ref.category}
                        </span>
                        {ref.featured && (
                          <span
                            style={{ color: catColor, backgroundColor: `${catColor}14` }}
                            className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                          >
                            <Star className="h-2.5 w-2.5 fill-current" />
                            Unggulan
                          </span>
                        )}
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#6B7280] mt-0.5" />
                    </div>
                    <h4 className="text-sm font-semibold text-[#111827] leading-snug">
                      {ref.title}
                    </h4>
                    <p className="text-xs leading-relaxed text-[#4B5563]">{ref.summary}</p>
                    <div className="flex flex-wrap items-center justify-between gap-1 pt-1 border-t border-[#E4E7EC] text-[11px] text-[#6B7280]">
                      <span className="font-medium text-[#111827]">
                        {ref.sourceOrg} · {ref.region}
                      </span>
                      <span className="font-mono-data">{ref.type}</span>
                    </div>
                  </a>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
