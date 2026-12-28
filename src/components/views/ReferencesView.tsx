import React, { useMemo, useState } from 'react';
import { ExternalLink, Search, Globe2 } from 'lucide-react';
import {
  EXTERNAL_REFERENCES,
  REFERENCE_CATEGORIES,
  type ExternalReferenceItem,
} from '../../data/referencesData';

type CategoryFilter = 'semua' | ExternalReferenceItem['category'];

export const ReferencesView: React.FC = () => {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('semua');
  const [query, setQuery] = useState<string>('');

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
      <div className="mx-auto max-w-[1160px] space-y-6 pb-8">
        {/* Header & Search */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-[#1F1B16]/10 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#1F1B16]">
              Referensi Web Litosfer, Atmosfer &amp; Hidrosfer
            </h2>
            <p className="mt-1 text-sm text-[#5A5248] max-w-2xl">
              Seluruh rujukan berbentuk tautan web aktif (tanpa PDF) dari lembaga ilmiah internasional dan nasional untuk pendalaman mandiri.
            </p>
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E655A]" />
            <input
              id="reference-search"
              name="reference-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari NASA, USGS, BMKG..."
              className="h-10 w-full rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] pl-9 pr-3 text-sm text-[#1F1B16] placeholder:text-[#6E655A] focus:outline-none focus:ring-2 focus:ring-[#1F1B16]/25"
            />
          </div>
        </div>

        {/* Sub-category filter bar */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('semua')}
            className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              categoryFilter === 'semua'
                ? 'bg-[#1F1B16] text-[#F7F4EE]'
                : 'bg-[#EFECE5] text-[#5A5248] hover:bg-[#EAE6DC] hover:text-[#1F1B16]'
            }`}
          >
            Semua kategori
          </button>
          {REFERENCE_CATEGORIES.map((cat) => {
            const isActive = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`inline-flex min-h-[36px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1F1B16] text-[#F7F4EE]'
                    : 'bg-[#EFECE5] text-[#5A5248] hover:bg-[#EAE6DC] hover:text-[#1F1B16]'
                }`}
              >
                <span
                  style={{ backgroundColor: cat.accentColor }}
                  className="h-2 w-2 rounded-full"
                />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Grouped Link Lists */}
        {filteredByCategory.length === 0 ? (
          <div className="rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-8 text-center">
            <Globe2 className="mx-auto h-6 w-6 text-[#6E655A]" />
            <p className="mt-2 text-sm font-medium text-[#1F1B16]">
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
                    <h3 className="text-base font-semibold text-[#1F1B16]">
                      {group.label}
                    </h3>
                  </div>
                  <p className="text-xs text-[#6E655A]">{group.subtitle}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {group.items.map((ref) => (
                    <a
                      key={ref.id}
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col justify-between gap-2.5 rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4 hover:border-[#1F1B16]/30 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6E655A]">
                            <span className="font-medium text-[#1F1B16]">
                              {ref.sourceOrg}
                            </span>
                            <span>·</span>
                            <span>{ref.region}</span>
                            <span>·</span>
                            <span>{ref.type}</span>
                          </div>
                          <h4 className="mt-1 text-sm font-semibold text-[#1F1B16] group-hover:underline">
                            {ref.title}
                          </h4>
                        </div>
                        <ExternalLink className="h-4 w-4 shrink-0 text-[#6E655A] group-hover:text-[#1F1B16] mt-0.5" />
                      </div>
                      <p className="text-xs leading-relaxed text-[#5A5248]">
                        {ref.summary}
                      </p>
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
