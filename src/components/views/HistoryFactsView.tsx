import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  Waves,
  Wind,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { EARTH_HISTORY_TIMELINE, SCIENTIFIC_FACTS } from '../../data/historyAndFactsData';

export type HistorySubMode = 'timeline' | 'litosfer' | 'atmosfer' | 'hidrosfer';

export interface HistoryFactsViewProps {
  subMode?: HistorySubMode;
}

const SPHERE_STYLE: Record<
  'litosfer' | 'atmosfer' | 'hidrosfer',
  { label: string; color: string; bg: string; desc: string }
> = {
  litosfer: {
    label: 'Litosfer',
    color: '#C84B31',
    bg: '#FDF1EE',
    desc: 'Fakta ilmiah kerak bumi, lempeng tektonik, gunung api, batuan, dan tanah.',
  },
  atmosfer: {
    label: 'Atmosfer',
    color: '#0B6FA4',
    bg: '#EAF5FC',
    desc: 'Fakta ilmiah komposisi udara, troposfer, ozon, meteor, aurora, dan iklim.',
  },
  hidrosfer: {
    label: 'Hidrosfer',
    color: '#0D7A6F',
    bg: '#E9F7F5',
    desc: 'Fakta ilmiah siklus air, akuifer, arus laut, Arlindo, dan palung samudra.',
  },
};

export const HistoryFactsView: React.FC<HistoryFactsViewProps> = ({
  subMode = 'timeline',
}) => {
  const [selectedEraIndex, setSelectedEraIndex] = useState<number>(3);
  const [expandedFactId, setExpandedFactId] = useState<string | null>(null);
  const [factSearch, setFactSearch] = useState<string>('');
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const activeEra = EARTH_HISTORY_TIMELINE[selectedEraIndex] ?? EARTH_HISTORY_TIMELINE[0];

  // Reset zoom, pan & accordion whenever user switches sub-menu or era
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [selectedEraIndex]);

  useEffect(() => {
    setExpandedFactId(null);
    setFactSearch('');
  }, [subMode]);

  const clampPan = (nx: number, ny: number, z: number) => {
    const el = viewportRef.current;
    if (!el || z <= 1) return { x: 0, y: 0 };
    const maxX = ((z - 1) * el.clientWidth) / 2;
    const maxY = ((z - 1) * el.clientHeight) / 2;
    return { x: Math.max(-maxX, Math.min(maxX, nx)), y: Math.max(-maxY, Math.min(maxY, ny)) };
  };

  const handleZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Number(Math.max(1, Math.min(2.6, prev + delta)).toFixed(2));
      setPan((curr) => clampPan(curr.x, curr.y, next));
      return next;
    });
  };

  // STRICT SUB-MENU SEPARATION: Facts views ONLY render collapsible accordion titles!
  if (subMode === 'litosfer' || subMode === 'atmosfer' || subMode === 'hidrosfer') {
    const style = SPHERE_STYLE[subMode];
    const allFacts = SCIENTIFIC_FACTS.filter((f) => f.sphere === subMode);
    const query = factSearch.trim().toLowerCase();
    const facts = query
      ? allFacts.filter(
          (f) =>
            f.title.toLowerCase().includes(query) ||
            f.fact.toLowerCase().includes(query) ||
            f.metric.toLowerCase().includes(query)
        )
      : allFacts;

    return (
      <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
        <div key={subMode} className="animate-panel-in mx-auto max-w-[1000px] space-y-5 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-[#111827]/10 pb-4">
            <div>
              <span
                style={{ color: style.color, backgroundColor: style.bg }}
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Fakta {style.label}
              </span>
              <h2 className="mt-2 text-xl sm:text-2xl font-semibold tracking-tight text-[#111827]">
                {facts.length} Fakta Ilmiah {style.label}
              </h2>
              <p className="mt-1 text-sm text-[#4B5563]">
                Klik salah satu judul fakta di bawah untuk membuka penjelasan lengkap, keterkaitannya di Indonesia, dan tautan sumber resmi.
              </p>
            </div>
            <div className="relative w-full sm:w-64 shrink-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
              <input
                type="search"
                value={factSearch}
                onChange={(e) => setFactSearch(e.target.value)}
                placeholder="Cari fakta (mis. ozon, Arlindo)"
                className="w-full rounded-lg border border-[#111827]/15 bg-[#FFFFFF] py-2 pl-9 pr-3 text-xs text-[#111827] focus:border-[#111827] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            {facts.length === 0 && (
              <div className="rounded-xl border border-[#111827]/10 bg-[#FFFFFF] p-6 text-center text-sm text-[#6B7280]">
                Tidak ada fakta yang cocok dengan kata kunci &ldquo;{factSearch}&rdquo;.
              </div>
            )}
            {facts.map((item, idx) => {
              const isOpen = expandedFactId === item.id;
              return (
                <div
                  key={item.id}
                  style={isOpen ? { borderColor: `${style.color}55` } : undefined}
                  className="rounded-2xl border border-[#111827]/10 bg-[#FFFFFF] overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFactId((prev) => (prev === item.id ? null : item.id))}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[#F7F8FA]/80 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        style={{
                          backgroundColor: isOpen ? style.color : style.bg,
                          color: isOpen ? '#FFFFFF' : style.color,
                        }}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-data text-xs font-semibold transition-colors"
                      >
                        {idx + 1}
                      </span>
                      <span className="text-sm sm:text-[15px] font-semibold text-[#111827] leading-snug">
                        {item.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        style={{ color: style.color }}
                        className="hidden sm:inline font-mono-data text-xs font-semibold"
                      >
                        {item.metric}
                      </span>
                      <ChevronRight
                        className={`h-4 w-4 text-[#6B7280] transition-transform duration-200 ${
                          isOpen ? 'rotate-90 text-[#111827]' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="animate-panel-in border-t border-[#111827]/10 bg-[#F7F8FA]/60 px-4 sm:px-5 py-4 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          style={{ color: style.color, backgroundColor: style.bg }}
                          className="rounded-md px-2 py-0.5 font-mono-data text-xs font-semibold"
                        >
                          Angka kunci: {item.metric}
                        </span>
                        <span className="text-xs text-[#6B7280]">
                          Kategori: {style.label} · Geografi Kelas 10 (Fase E)
                        </span>
                      </div>

                      <p className="text-sm leading-relaxed text-[#111827]">
                        {item.fact}
                      </p>

                      <p className="text-xs leading-relaxed text-[#4B5563] rounded-xl border border-[#111827]/8 bg-[#FFFFFF] p-3">
                        <strong>Mengapa penting dipelajari?</strong> Data ini membantu siswa memahami bagaimana skala fisis {style.label.toLowerCase()} memengaruhi cuaca harian, mitigasi bencana, dan kelestarian ruang hidup di Indonesia.
                      </p>

                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: style.color }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#111827]/12 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold hover:bg-[#F1F3F6] transition-colors"
                      >
                        <span>Baca sumber lengkap: {item.source}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // TIMELINE MODE: ONLY renders the Earth History Timeline & Rich Era Card (NO facts dump below!)
  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-5">
      <div key="timeline" className="animate-panel-in mx-auto max-w-[1220px] space-y-5 pb-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111827]">
              Timeline Sejarah Perkembangan Bumi &amp; Pecahnya Benua
            </h2>
            <p className="mt-1 text-sm text-[#4B5563] max-w-2xl">
              Klik titik era pada linimasa di bawah tanpa perlu menggeser layar; perbesar gambar untuk mengamati posisi benua lebih dekat.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSelectedEraIndex((prev) => Math.max(0, prev - 1))}
              disabled={selectedEraIndex === 0}
              aria-label="Era sebelumnya"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#111827]/12 bg-[#FFFFFF] text-[#111827] hover:bg-[#FDF5E6] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-mono-data text-xs font-medium text-[#4B5563] min-w-[44px] text-center">
              {selectedEraIndex + 1}/{EARTH_HISTORY_TIMELINE.length}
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
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#111827]/12 bg-[#FFFFFF] text-[#111827] hover:bg-[#FDF5E6] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer active:scale-95"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Connected 7-Node Responsive Timeline Grid — ZERO horizontal scrolling on desktop! */}
        <div className="relative rounded-2xl border border-[#111827]/10 bg-[#FFFFFF] px-3 py-4">
          {/* Desktop horizontal track line */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute left-10 right-10 top-[30px] h-[2px] bg-[#111827]/12"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {EARTH_HISTORY_TIMELINE.map((era, idx) => {
              const isSelected = idx === selectedEraIndex;
              return (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => setSelectedEraIndex(idx)}
                  className="group relative flex flex-col items-center rounded-xl px-2 py-1.5 text-center transition-all cursor-pointer active:scale-95"
                >
                  <span
                    style={
                      isSelected
                        ? {
                            backgroundColor: era.accentColor,
                            borderColor: era.accentColor,
                            boxShadow: `0 0 0 4px ${era.accentColor}26`,
                          }
                        : { borderColor: 'rgba(31,27,22,0.22)' }
                    }
                    className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-mono-data font-semibold transition-all ${
                      isSelected
                        ? 'text-white scale-110'
                        : 'bg-[#FFFFFF] text-[#4B5563] group-hover:scale-105 group-hover:text-[#111827]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span
                    style={isSelected ? { color: era.accentColor } : undefined}
                    className="mt-2 font-mono-data text-xs font-semibold text-[#111827]"
                  >
                    {era.shortAge}
                  </span>
                  <span
                    className={`mt-0.5 text-xs leading-tight ${
                      isSelected ? 'font-semibold text-[#111827]' : 'text-[#6B7280]'
                    }`}
                  >
                    {era.eonOrPeriod}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dense, Full, Interactive Active Era Card */}
        <div
          key={activeEra.id}
          className="animate-panel-in grid grid-cols-1 lg:grid-cols-12 gap-5 rounded-2xl border border-[#111827]/10 bg-[#FFFFFF] p-4 sm:p-5 shadow-sm"
        >
          {/* Left: Zoomable & Pannable Real Image */}
          <div className="lg:col-span-5 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-[#111827]/10 bg-[#F1F3F6]/75 px-3 py-1.5">
              <span className="text-xs font-medium text-[#4B5563]">
                Citra ilmiah · <span className="font-mono-data">{zoom.toFixed(1)}×</span>
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleZoom(-0.35)}
                  disabled={zoom <= 1}
                  aria-label="Perkecil gambar"
                  className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-md border border-[#111827]/12 bg-[#FFFFFF] text-[#111827] hover:bg-[#EAE6DC] disabled:opacity-35 cursor-pointer"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleZoom(0.35)}
                  disabled={zoom >= 2.6}
                  aria-label="Perbesar gambar"
                  className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-md border border-[#111827]/12 bg-[#FFFFFF] text-[#111827] hover:bg-[#EAE6DC] disabled:opacity-35 cursor-pointer"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  aria-label="Reset zoom"
                  className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-md border border-[#111827]/12 bg-[#FFFFFF] text-[#111827] hover:bg-[#EAE6DC] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div
              ref={viewportRef}
              onPointerDown={(e) => {
                if (zoom <= 1) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                setIsDragging(true);
                dragStartRef.current = { x: e.clientX, y: e.clientY, ox: pan.x, oy: pan.y };
              }}
              onPointerMove={(e) => {
                if (!isDragging || !dragStartRef.current) return;
                setPan(
                  clampPan(
                    dragStartRef.current.ox + (e.clientX - dragStartRef.current.x),
                    dragStartRef.current.oy + (e.clientY - dragStartRef.current.y),
                    zoom
                  )
                );
              }}
              onPointerUp={() => {
                setIsDragging(false);
                dragStartRef.current = null;
              }}
              onPointerCancel={() => {
                setIsDragging(false);
                dragStartRef.current = null;
              }}
              className={`relative overflow-hidden rounded-xl border border-[#111827]/10 bg-[#CEE4F0] aspect-[16/10] w-full select-none ${
                zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
              }`}
              onDoubleClick={() => handleZoom(zoom > 1 ? -2 : 0.7)}
            >
              <img
                src={activeEra.imageUrl}
                alt={activeEra.imageCaption}
                width={960}
                height={600}
                decoding="async"
                loading="eager"
                draggable={false}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transformOrigin: '50% 50%',
                }}
                className={`h-full w-full object-cover ${
                  isDragging ? '' : 'transition-transform duration-150 ease-out'
                }`}
              />
            </div>

            <div className="flex items-start justify-between gap-2 text-xs leading-relaxed text-[#6B7280]">
              <p>{activeEra.imageCaption}</p>
            </div>
            <a
              href={activeEra.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: activeEra.accentColor }}
              className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-[#111827]/10 bg-[#F7F8FA] px-3 py-1.5 text-xs font-semibold hover:bg-[#F1F3F6] transition-colors"
            >
              <span>Buka sumber: {activeEra.imageCredit}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Right: Rich Dense Scientific Breakdown */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  style={{ color: activeEra.accentColor }}
                  className="inline-flex items-center gap-1.5 text-xs font-mono-data font-semibold"
                >
                  <Clock className="h-3.5 w-3.5" />
                  {activeEra.ageLabel} · {activeEra.eonOrPeriod}
                </span>
                <span className="rounded-md bg-[#F1F3F6] px-2.5 py-1 font-mono-data text-xs text-[#111827]">
                  {activeEra.environmentMetric}
                </span>
              </div>

              <h3 className="text-xl font-semibold text-[#111827]">{activeEra.title}</h3>
              <p className="text-sm text-[#4B5563] leading-relaxed">{activeEra.summary}</p>

              <div className="rounded-xl border border-[#111827]/8 bg-[#F7F8FA] p-3.5 space-y-2">
                <p className="text-xs font-semibold text-[#111827]">
                  Peristiwa utama &amp; bukti geologi:
                </p>
                <ul className="space-y-1.5">
                  {activeEra.keyEvents.map((ev, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-[#4B5563] leading-relaxed">
                      <span
                        style={{ backgroundColor: activeEra.accentColor }}
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      />
                      <span>{ev}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-xs text-[#111827] rounded-lg border border-[#111827]/8 bg-[#FFFFFF] px-3 py-2">
                <strong>Posisi benua:</strong> {activeEra.continentState}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#111827]/10">
              <div className="rounded-xl bg-[#FDF1EE] p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C84B31]">
                  <Layers className="h-3.5 w-3.5" />
                  <span>Litosfer</span>
                </div>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  {activeEra.sphereHighlights.litosfer}
                </p>
              </div>
              <div className="rounded-xl bg-[#EAF5FC] p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B6FA4]">
                  <Wind className="h-3.5 w-3.5" />
                  <span>Atmosfer</span>
                </div>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  {activeEra.sphereHighlights.atmosfer}
                </p>
              </div>
              <div className="rounded-xl bg-[#E9F7F5] p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0D7A6F]">
                  <Waves className="h-3.5 w-3.5" />
                  <span>Hidrosfer</span>
                </div>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  {activeEra.sphereHighlights.hidrosfer}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
