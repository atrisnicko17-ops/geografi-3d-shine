import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Layers, Waves, Wind, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { EARTH_HISTORY_TIMELINE, SCIENTIFIC_FACTS } from '../../data/historyAndFactsData';

export type FactFilter = 'semua' | 'litosfer' | 'atmosfer' | 'hidrosfer';

export interface HistoryFactsViewProps {
  initialFilter?: FactFilter;
}

const SPHERE_STYLE: Record<
  'litosfer' | 'atmosfer' | 'hidrosfer',
  { label: string; color: string; bg: string }
> = {
  litosfer: { label: 'Litosfer', color: '#C84B31', bg: '#FDF1EE' },
  atmosfer: { label: 'Atmosfer', color: '#0B6FA4', bg: '#EAF5FC' },
  hidrosfer: { label: 'Hidrosfer', color: '#0D7A6F', bg: '#E9F7F5' },
};

export const HistoryFactsView: React.FC<HistoryFactsViewProps> = ({
  initialFilter = 'semua',
}) => {
  const [selectedEraIndex, setSelectedEraIndex] = useState<number>(3);
  const [factFilter, setFactFilter] = useState<FactFilter>(initialFilter);

  useEffect(() => {
    setFactFilter(initialFilter);
  }, [initialFilter]);

  const activeEra = EARTH_HISTORY_TIMELINE[selectedEraIndex] ?? EARTH_HISTORY_TIMELINE[0];

  const filteredFacts = useMemo(() => {
    if (factFilter === 'semua') return SCIENTIFIC_FACTS;
    return SCIENTIFIC_FACTS.filter((f) => f.sphere === factFilter);
  }, [factFilter]);

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mx-auto max-w-[1200px] space-y-8 pb-8">
        {/* Timeline Header */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#1F1B16]">
                Sejarah Perkembangan Bumi &amp; Pecahnya Benua
              </h2>
              <p className="mt-1 text-sm text-[#5A5248] max-w-2xl">
                Pilih era geologi untuk melihat citra ilmiah &amp; rekonstruksi nyata dari samudra magma hingga lahirnya Kepulauan Nusantara.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedEraIndex((prev) => Math.max(0, prev - 1))}
                disabled={selectedEraIndex === 0}
                aria-label="Era sebelumnya"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#1F1B16]/12 bg-[#FFFFFF] text-[#1F1B16] hover:bg-[#FDF5E6] hover:border-[#B06B00]/40 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-mono-data text-xs font-medium text-[#5A5248] min-w-[52px] text-center">
                {selectedEraIndex + 1} / {EARTH_HISTORY_TIMELINE.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setSelectedEraIndex((prev) =>
                    Math.min(EARTH_HISTORY_TIMELINE.length - 1, prev + 1)
                  )
                }
                disabled={selectedEraIndex === EARTH_HISTORY_TIMELINE.length - 1}
                aria-label="Era berikutnya"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#1F1B16]/12 bg-[#FFFFFF] text-[#1F1B16] hover:bg-[#FDF5E6] hover:border-[#B06B00]/40 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Interactive Timeline Scrubber */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {EARTH_HISTORY_TIMELINE.map((era, idx) => {
              const isSelected = idx === selectedEraIndex;
              return (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => setSelectedEraIndex(idx)}
                  style={
                    isSelected
                      ? { backgroundColor: era.accentColor, borderColor: era.accentColor }
                      : undefined
                  }
                  className={`shrink-0 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer min-w-[168px] ${
                    isSelected
                      ? 'text-white shadow-sm -translate-y-0.5'
                      : 'border-[#1F1B16]/10 bg-[#FFFFFF] text-[#1F1B16] hover:-translate-y-0.5 hover:border-[#B06B00]/35 hover:bg-[#FDF5E6]/50'
                  }`}
                >
                  <span
                    className={`block font-mono-data text-[11px] ${
                      isSelected ? 'text-white/85' : 'text-[#6E655A]'
                    }`}
                  >
                    {era.ageLabel}
                  </span>
                  <span className="mt-0.5 block text-xs font-semibold truncate">
                    {era.eonOrPeriod}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Era Detail Split Panel with REAL NASA / Wikimedia Image */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4 sm:p-5 shadow-sm">
            <div className="lg:col-span-5 flex flex-col gap-2.5">
              <div className="overflow-hidden rounded-xl border border-[#1F1B16]/10 bg-[#1C1A18] aspect-[16/10] w-full">
                <img
                  key={activeEra.imageUrl}
                  src={activeEra.imageUrl}
                  alt={activeEra.imageCaption}
                  width={960}
                  height={600}
                  decoding="async"
                  loading="eager"
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                />
              </div>
              <div className="text-[11px] leading-relaxed text-[#6E655A]">
                <p>{activeEra.imageCaption}</p>
                <p className="mt-0.5 font-mono-data text-[10px]">
                  Sumber: {activeEra.imageCredit}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              <div>
                <div
                  style={{ color: activeEra.accentColor }}
                  className="flex flex-wrap items-center gap-2 text-xs font-mono-data font-medium"
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span>{activeEra.ageLabel}</span>
                  <span>·</span>
                  <span>{activeEra.eonOrPeriod}</span>
                </div>
                <h3 className="mt-1.5 text-xl font-semibold text-[#1F1B16]">
                  {activeEra.title}
                </h3>
                <p className="mt-2 text-sm text-[#5A5248] leading-relaxed">
                  {activeEra.summary}
                </p>
                <p className="mt-3 rounded-lg bg-[#F6F7F2] border border-[#1F1B16]/8 px-3 py-2 text-xs text-[#1F1B16]">
                  <strong>Kondisi benua:</strong> {activeEra.continentState}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#1F1B16]/10">
                <div className="rounded-xl bg-[#FDF1EE]/75 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C84B31]">
                    <Layers className="h-3.5 w-3.5" />
                    <span>Litosfer</span>
                  </div>
                  <p className="text-[11px] text-[#5A5248] leading-relaxed">
                    {activeEra.sphereHighlights.litosfer}
                  </p>
                </div>
                <div className="rounded-xl bg-[#EAF5FC]/75 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B6FA4]">
                    <Wind className="h-3.5 w-3.5" />
                    <span>Atmosfer</span>
                  </div>
                  <p className="text-[11px] text-[#5A5248] leading-relaxed">
                    {activeEra.sphereHighlights.atmosfer}
                  </p>
                </div>
                <div className="rounded-xl bg-[#E9F7F5]/75 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0D7A6F]">
                    <Waves className="h-3.5 w-3.5" />
                    <span>Hidrosfer</span>
                  </div>
                  <p className="text-[11px] text-[#5A5248] leading-relaxed">
                    {activeEra.sphereHighlights.hidrosfer}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Verified Scientific Facts Deck */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#1F1B16]/10 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#B06B00]" />
              <h2 className="text-lg font-semibold text-[#1F1B16]">
                Kumpulan Fakta Ilmiah ({filteredFacts.length})
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'semua', label: 'Semua', color: '#1F1B16' },
                  { id: 'litosfer', label: 'Litosfer', color: '#C84B31' },
                  { id: 'atmosfer', label: 'Atmosfer', color: '#0B6FA4' },
                  { id: 'hidrosfer', label: 'Hidrosfer', color: '#0D7A6F' },
                ] as const
              ).map((tab) => {
                const isActive = factFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFactFilter(tab.id)}
                    style={
                      isActive
                        ? { backgroundColor: tab.color, borderColor: tab.color, color: '#FFFFFF' }
                        : undefined
                    }
                    className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                      isActive
                        ? 'shadow-sm'
                        : 'border-[#1F1B16]/12 bg-[#FFFFFF] text-[#5A5248] hover:-translate-y-0.5 hover:text-[#1F1B16]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredFacts.map((item) => {
              const style = SPHERE_STYLE[item.sphere];
              return (
                <article
                  key={item.id}
                  className="group flex flex-col justify-between gap-3 rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:border-[#1F1B16]/25"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        style={{ color: style.color, backgroundColor: style.bg }}
                        className="rounded-md px-2 py-0.5 text-[11px] font-semibold"
                      >
                        {style.label}
                      </span>
                      <span
                        style={{ color: style.color }}
                        className="font-mono-data text-xs font-semibold"
                      >
                        {item.metric}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-[14px] font-semibold leading-snug text-[#1F1B16]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[#5A5248]">
                      {item.fact}
                    </p>
                  </div>
                  <p className="text-[11px] text-[#6E655A] border-t border-[#1F1B16]/8 pt-2">
                    Sumber: {item.source}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
