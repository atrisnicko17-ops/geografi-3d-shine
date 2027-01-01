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

  const filteredByCategory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REFERENCE_CATEGORIES.filter(
      (cat) => categoryFilter === 'semua' || cat.id === categoryFilter
    )
      .map((cat) => {
        const items = EXTERNAL_REFERENCES.filter((item) => {
          if (item.category !== cat.id) return false;
          if (!q) return true;
          return `${item.title} ${item.sourceOrg} ${item.summary} ${item.region} ${item.type}`
            .toLowerCase()
            .includes(q);
        });
        return { ...cat, items };
      })
      .filter((group) => group.items.length > 0);
  }, [categoryFilter, query]);

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mx-auto max-w-[1200px] space-y-6 pb-8">
        {/* Header & Search */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-[#111827]/10 pb-4">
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
              className="h-10 w-full rounded-xl border border-[#111827]/12 bg-[#FFFFFF] pl-9 pr-3 text-sm text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#4338CA]/30"
            />
          </div>
        </div>

        {/* Sub-category filter bar */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('semua')}
            className={`min-h-[36px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
              categoryFilter === 'semua'
                ? 'border-[#111827] bg-[#111827] text-[#F7F8FA]'
                : 'border-[#111827]/12 bg-[#FFFFFF] text-[#4B5563] hover:-translate-y-0.5 hover:text-[#111827]'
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
                    ? 'shadow-sm'
                    : 'border-[#111827]/12 bg-[#FFFFFF] text-[#4B5563] hover:-translate-y-0.5 hover:text-[#111827]'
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

        {/* Grouped Link Lists */}
        {filteredByCategory.length === 0 ? (
          <div className="rounded-xl border border-[#111827]/10 bg-[#FFFFFF] p-8 text-center">
            <Globe2 className="mx-auto h-6 w-6 text-[#6B7280]" />
            <p className="mt-2 text-sm font-medium text-[#111827]">
              Tidak ada tautan yang cocok dengan pencarian
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {filteredByCategory.map((group) => (
              <section key={group.id} className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                  <div className="flex items-center gap-2">
                    <span
                      style={{ backgroundColor: group.accentColor }}
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                    />
                    <h3 className="text-base font-semibold text-[#111827]">
                      {group.label}
                    </h3>
                  </div>
                  <p className="text-xs text-[#6B7280]">{group.subtitle}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                  {group.items.map((ref) => (
                    <a
                      key={ref.id}
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col justify-between gap-2.5 rounded-xl border border-[#111827]/10 bg-[#FFFFFF] p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#111827]/30 hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#6B7280]">
                            {ref.featured && (
                              <span
                                style={{ color: group.accentColor, backgroundColor: `${group.accentColor}14` }}
                                className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-semibold"
                              >
                                <Star className="h-2.5 w-2.5 fill-current" />
                                Unggulan
                              </span>
                            )}
                            <span className="font-semibold text-[#111827]">
                              {ref.sourceOrg}
                            </span>
                            <span>·</span>
                            <span>{ref.region}</span>
                          </div>
                          <h4 className="mt-1.5 text-sm font-semibold text-[#111827] leading-snug group-hover:underline">
                            {ref.title}
                          </h4>
                        </div>
                        <ExternalLink className="h-4 w-4 shrink-0 text-[#6B7280] group-hover:text-[#111827] mt-0.5" />
                      </div>
                      <p className="text-xs leading-relaxed text-[#4B5563]">
                        {ref.summary}
                      </p>
                      <span className="text-[11px] font-mono-data text-[#6B7280]">
                        Tipe: {ref.type}
                      </span>
                    </a>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
