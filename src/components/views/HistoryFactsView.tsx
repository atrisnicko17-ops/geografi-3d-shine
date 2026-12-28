import React, { useMemo, useState } from 'react';
import { Clock, Layers, Waves, Wind, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import {
  EARTH_HISTORY_TIMELINE,
  SCIENTIFIC_FACTS,
  type EarthEraMilestone,
} from '../../data/historyAndFactsData';

type FactFilter = 'semua' | 'litosfer' | 'atmosfer' | 'hidrosfer';

const SPHERE_STYLE: Record<
  'litosfer' | 'atmosfer' | 'hidrosfer',
  { label: string; color: string; bg: string }
> = {
  litosfer: { label: 'Litosfer', color: '#B84A27', bg: 'rgba(184, 74, 39, 0.10)' },
  atmosfer: { label: 'Atmosfer', color: '#1D6396', bg: 'rgba(29, 99, 150, 0.10)' },
  hidrosfer: { label: 'Hidrosfer', color: '#0F766E', bg: 'rgba(15, 118, 110, 0.10)' },
};

/** Clean schematic SVG illustrating supercontinent assembly & breakup across Earth's eras */
const ContinentDriftDiagram: React.FC<{ config: EarthEraMilestone['continentConfig'] }> = ({
  config,
}) => {
  const landColor = config === 'magma' ? '#B84A27' : '#C9B79C';
  const oceanBg = config === 'magma' ? '#2B1610' : '#DCE9F0';

  return (
    <svg
      viewBox="0 0 360 190"
      className="h-full w-full rounded-xl border border-[#1F1B16]/10"
      role="img"
      aria-label={`Skema posisi benua pada tahap ${config}`}
    >
      <rect width="360" height="190" fill={oceanBg} />
      {/* Subtle latitude/longitude grid */}
      <g stroke={config === 'magma' ? 'rgba(255,255,255,0.08)' : 'rgba(31,27,22,0.08)'} strokeWidth="1">
        <line x1="0" y1="95" x2="360" y2="95" strokeDasharray="3 3" />
        <line x1="180" y1="0" x2="180" y2="190" strokeDasharray="3 3" />
        <line x1="0" y1="48" x2="360" y2="48" />
        <line x1="0" y1="142" x2="360" y2="142" />
      </g>

      {config === 'magma' && (
        <g>
          <circle cx="180" cy="95" r="76" fill="#4A1D12" />
          <path d="M122 80 Q160 52 215 70 Q245 95 220 128 Q165 148 128 120 Z" fill="#E06D3B" opacity="0.82" />
          <path d="M148 76 Q178 65 202 88 Q210 112 174 118 Q145 110 148 76 Z" fill="#F59E0B" opacity="0.7" />
          <circle cx="165" cy="92" r="5" fill="#FEF08A" />
          <circle cx="195" cy="106" r="4" fill="#FEF08A" />
          <text x="180" y="172" textAnchor="middle" fill="#F7F4EE" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            Permukaan magma &amp; benturan awal
          </text>
        </g>
      )}

      {config === 'rodinia' && (
        <g fill={landColor} stroke="#6E5A42" strokeWidth="1.2">
          <path d="M118 76 Q155 48 214 58 Q250 78 242 118 Q214 142 152 138 Q106 122 118 76 Z" />
          <circle cx="268" cy="84" r="14" />
          <text x="180" y="172" textAnchor="middle" fill="#1F1B16" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            Kraton awal &amp; Rodinia
          </text>
        </g>
      )}

      {config === 'pangaea' && (
        <g fill={landColor} stroke="#6E5A42" strokeWidth="1.2">
          <path d="M116 40 Q176 28 228 48 Q242 74 202 86 Q238 106 232 140 Q196 164 146 154 Q112 136 128 102 Q104 76 116 40 Z" />
          <text x="176" y="96" textAnchor="middle" fill="#1F1B16" fontSize="11" fontWeight="600">
            Pangea
          </text>
          <text x="296" y="96" textAnchor="middle" fill="#1D6396" fontSize="10" fontFamily="IBM Plex Mono, monospace">
            Tethys
          </text>
          <text x="58" y="96" textAnchor="middle" fill="#1D6396" fontSize="10" fontFamily="IBM Plex Mono, monospace">
            Panthalassa
          </text>
        </g>
      )}

      {config === 'split-laurasia-gondwana' && (
        <g fill={landColor} stroke="#6E5A42" strokeWidth="1.2">
          {/* Laurasia (north) */}
          <path d="M96 42 Q168 24 252 40 Q268 62 232 76 Q160 80 94 68 Z" />
          <text x="176" y="59" textAnchor="middle" fill="#1F1B16" fontSize="11" fontWeight="600">
            Laurasia
          </text>
          {/* Gondwana (south) */}
          <path d="M112 110 Q176 102 246 118 Q256 144 218 160 Q146 164 114 140 Z" />
          <text x="178" y="138" textAnchor="middle" fill="#1F1B16" fontSize="11" fontWeight="600">
            Gondwana
          </text>
          <text x="180" y="98" textAnchor="middle" fill="#1D6396" fontSize="10" fontFamily="IBM Plex Mono, monospace">
            Laut Tethys &amp; Atlantik awal
          </text>
        </g>
      )}

      {config === 'cretaceous' && (
        <g fill={landColor} stroke="#6E5A42" strokeWidth="1.2">
          {/* North America */}
          <path d="M46 42 Q88 32 114 58 Q100 84 62 82 Z" />
          {/* Eurasia */}
          <path d="M168 38 Q242 26 300 50 Q288 82 204 82 Z" />
          {/* South America */}
          <path d="M84 106 Q116 104 122 134 Q102 158 84 144 Z" />
          {/* Africa */}
          <path d="M158 96 Q196 94 206 126 Q186 154 162 142 Z" />
          {/* India moving north */}
          <path d="M234 94 L252 108 L240 120 Z" fill="#B84A27" opacity="0.85" />
          <path d="M242 94 L242 80" stroke="#B84A27" strokeWidth="1.8" />
          {/* Australia */}
          <path d="M276 124 Q306 122 314 144 Q292 156 274 144 Z" />
          <text x="180" y="176" textAnchor="middle" fill="#1F1B16" fontSize="10" fontFamily="IBM Plex Mono, monospace">
            India melaju ke utara menuju Eurasia
          </text>
        </g>
      )}

      {config === 'ice-age' || config === 'modern' ? (
        <g fill={landColor} stroke="#6E5A42" strokeWidth="1.1">
          {/* Americas */}
          <path d="M38 36 Q78 28 96 58 Q84 82 54 80 Z" />
          <path d="M74 92 Q104 94 108 128 Q90 154 74 136 Z" />
          {/* Eurasia */}
          <path d="M152 34 Q228 24 294 46 Q276 80 198 78 Z" />
          {/* Africa */}
          <path d="M152 88 Q192 86 198 122 Q178 148 156 134 Z" />
          {/* Indonesia Archipelago highlight */}
          <path
            d="M236 92 L248 96 M252 96 L264 96 M268 94 L284 98"
            stroke="#B84A27"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Australia */}
          <path d="M258 116 Q296 112 304 136 Q282 152 256 138 Z" />
          <text x="264" y="109" textAnchor="middle" fill="#B84A27" fontSize="10" fontWeight="600">
            Nusantara
          </text>
        </g>
      ) : null}
    </svg>
  );
};

export const HistoryFactsView: React.FC = () => {
  const [selectedEraIndex, setSelectedEraIndex] = useState<number>(3); // Start at Pangaea for visual intrigue!
  const [factFilter, setFactFilter] = useState<FactFilter>('semua');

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
                Pilih era geologi untuk melihat perubahan benua dari samudra magma, penyatuan Pangea, hingga lahirnya Kepulauan Nusantara.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedEraIndex((prev) => Math.max(0, prev - 1))}
                disabled={selectedEraIndex === 0}
                aria-label="Era sebelumnya"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] text-[#1F1B16] hover:bg-[#EAE6DC] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-mono-data text-xs text-[#5A5248] min-w-[52px] text-center">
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
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] text-[#1F1B16] hover:bg-[#EAE6DC] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Horizontal Compact Timeline Scrubber */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {EARTH_HISTORY_TIMELINE.map((era, idx) => {
              const isSelected = idx === selectedEraIndex;
              return (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => setSelectedEraIndex(idx)}
                  className={`shrink-0 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer min-w-[164px] ${
                    isSelected
                      ? 'border-[#1F1B16] bg-[#1F1B16] text-[#F7F4EE]'
                      : 'border-[#1F1B16]/10 bg-[#FFFFFF] text-[#1F1B16] hover:bg-[#EAE6DC]/70'
                  }`}
                >
                  <span
                    className={`block font-mono-data text-[11px] ${
                      isSelected ? 'text-[#F7F4EE]/75' : 'text-[#6E655A]'
                    }`}
                  >
                    {era.ageLabel}
                  </span>
                  <span className="mt-0.5 block text-xs font-medium truncate">
                    {era.eonOrPeriod}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Era Detail Split Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 sm:p-6">
            <div className="lg:col-span-5 flex flex-col justify-between gap-3">
              <div className="aspect-[360/190] w-full">
                <ContinentDriftDiagram config={activeEra.continentConfig} />
              </div>
              <p className="text-xs text-[#6E655A] leading-relaxed">
                {activeEra.continentState}
              </p>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-data text-[#6E655A]">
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#1F1B16]/10">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#B84A27]">
                    <Layers className="h-3.5 w-3.5" />
                    <span>Litosfer</span>
                  </div>
                  <p className="text-xs text-[#5A5248] leading-relaxed">
                    {activeEra.sphereHighlights.litosfer}
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#1D6396]">
                    <Wind className="h-3.5 w-3.5" />
                    <span>Atmosfer</span>
                  </div>
                  <p className="text-xs text-[#5A5248] leading-relaxed">
                    {activeEra.sphereHighlights.atmosfer}
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#0F766E]">
                    <Waves className="h-3.5 w-3.5" />
                    <span>Hidrosfer</span>
                  </div>
                  <p className="text-xs text-[#5A5248] leading-relaxed">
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
              <Sparkles className="h-4 w-4 text-[#7C5A1E]" />
              <h2 className="text-lg font-semibold text-[#1F1B16]">
                Kumpulan Fakta Ilmiah ({filteredFacts.length})
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'semua', label: 'Semua' },
                  { id: 'litosfer', label: 'Litosfer' },
                  { id: 'atmosfer', label: 'Atmosfer' },
                  { id: 'hidrosfer', label: 'Hidrosfer' },
                ] as const
              ).map((tab) => {
                const isActive = factFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFactFilter(tab.id)}
                    className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#1F1B16] text-[#F7F4EE]'
                        : 'bg-[#EFECE5] text-[#5A5248] hover:bg-[#EAE6DC] hover:text-[#1F1B16]'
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
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        style={{ color: style.color, backgroundColor: style.bg }}
                        className="rounded-md px-2 py-0.5 text-[11px] font-medium"
                      >
                        {style.label}
                      </span>
                      <span className="font-mono-data text-xs font-medium text-[#1F1B16]">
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
