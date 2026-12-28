import React, { useEffect, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Eye,
  EyeOff,
  Compass,
  Move,
  Camera,
} from 'lucide-react';
import type { RealPhotoCallout, RealVisualEvidence } from '../../types/geosfer';

export interface RealPhotoAnnotatedViewerProps {
  visual: RealVisualEvidence;
  accentColor?: string;
  layerName?: string;
  /** Set true only if rendered immediately above the fold */
  priority?: boolean;
}

const MIN_ZOOM = 1.0;
const MAX_ZOOM = 2.2;
const ZOOM_STEP = 0.3;

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export const RealPhotoAnnotatedViewer: React.FC<RealPhotoAnnotatedViewerProps> = ({
  visual,
  accentColor = '#38BDF8',
  layerName,
  priority = false,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originPanX: number;
    originPanY: number;
  } | null>(null);

  const [zoom, setZoom] = useState<number>(MIN_ZOOM);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [showPins, setShowPins] = useState<boolean>(true);
  const [activeCalloutId, setActiveCalloutId] = useState<string | null>(
    visual.callouts[0]?.id ?? null
  );
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);
  const [imageError, setImageError] = useState<boolean>(false);

  // Reset transform & selection cleanly whenever the displayed photo changes
  useEffect(() => {
    setZoom(MIN_ZOOM);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
    setImageLoaded(false);
    setImageError(false);
    setActiveCalloutId(visual.callouts[0]?.id ?? null);
  }, [visual.imageUrl, visual.callouts]);

  const clampPanToViewport = (
    candidateX: number,
    candidateY: number,
    targetZoom: number
  ): { x: number; y: number } => {
    if (targetZoom <= MIN_ZOOM || !viewportRef.current) {
      return { x: 0, y: 0 };
    }
    const rect = viewportRef.current.getBoundingClientRect();
    const maxOffsetX = ((targetZoom - 1) * rect.width) / 2;
    const maxOffsetY = ((targetZoom - 1) * rect.height) / 2;
    return {
      x: clampNumber(candidateX, -maxOffsetX, maxOffsetX),
      y: clampNumber(candidateY, -maxOffsetY, maxOffsetY),
    };
  };

  const applyZoom = (nextZoomRaw: number) => {
    const nextZoom = Number(clampNumber(nextZoomRaw, MIN_ZOOM, MAX_ZOOM).toFixed(2));
    setZoom(nextZoom);
    setPan((prev) => clampPanToViewport(prev.x, prev.y, nextZoom));
  };

  const handleResetView = () => {
    setZoom(MIN_ZOOM);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= MIN_ZOOM) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originPanX: pan.x,
      originPanY: pan.y,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStartRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    setPan(
      clampPanToViewport(drag.originPanX + deltaX, drag.originPanY + deltaY, zoom)
    );
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current && dragStartRef.current.pointerId === event.pointerId) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      dragStartRef.current = null;
      setIsDragging(false);
    }
  };

  const activeCallout: RealPhotoCallout | null =
    visual.callouts.find((item) => item.id === activeCalloutId) ??
    visual.callouts[0] ??
    null;

  const fallbackBackground =
    visual.fallbackGradient ??
    'linear-gradient(135deg, #0E1A26 0%, #162B3E 52%, #071018 100%)';

  // Counter-scale pin UI around its exact (xPercent%, yPercent%) anchor point
  // so the pin stays 100% locked to the pixel feature on the image while keeping crisp text size
  const inversePinScale = 1 / zoom;

  return (
    <div className="overflow-hidden rounded-xl border border-[#1D334A] bg-[#071018]">
      {/* Baris Kontrol Instrumen Optik */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1D334A] bg-[#0E1A26] px-3 py-2">
        <div className="flex items-center gap-2 text-xs text-[#9EB5C9]">
          <Camera className="h-4 w-4 shrink-0" style={{ color: accentColor }} aria-hidden="true" />
          <span className="font-medium text-[#EEF5FA]">
            Bukti Kasat Mata{layerName ? ` · ${layerName}` : ''}
          </span>
          <span className="hidden rounded border border-[#1D334A] bg-[#071018] px-2 py-0.5 font-display tabular-nums text-[#9EB5C9] sm:inline-block">
            {zoom.toFixed(1)}×
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => applyZoom(zoom - ZOOM_STEP)}
            disabled={zoom <= MIN_ZOOM}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#1D334A] bg-[#132334] px-2.5 text-[#EEF5FA] transition-colors hover:border-[#2C4C6E] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
            aria-label="Perkecil tampilan foto"
            title="Perkecil foto"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => applyZoom(zoom + ZOOM_STEP)}
            disabled={zoom >= MAX_ZOOM}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#1D334A] bg-[#132334] px-2.5 text-[#EEF5FA] transition-colors hover:border-[#2C4C6E] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
            aria-label="Perbesar tampilan foto hingga 2.2 kali"
            title="Perbesar foto"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleResetView}
            disabled={zoom === MIN_ZOOM && pan.x === 0 && pan.y === 0}
            className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1D334A] bg-[#132334] px-3 text-xs font-medium text-[#EEF5FA] transition-colors hover:border-[#2C4C6E] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
            aria-label="Kembalikan posisi dan perbesaran foto ke skala 1 banding 1"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-display tabular-nums">1:1</span>
          </button>

          {visual.callouts.length > 0 && (
            <button
              type="button"
              onClick={() => setShowPins((prev) => !prev)}
              aria-pressed={showPins}
              className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1D334A] bg-[#132334] px-3 text-xs font-medium text-[#EEF5FA] transition-colors hover:border-[#2C4C6E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
            >
              {showPins ? (
                <Eye className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
              ) : (
                <EyeOff className="h-3.5 w-3.5 text-[#9EB5C9]" aria-hidden="true" />
              )}
              <span>{showPins ? 'Pin Aktif' : 'Pin Tersembunyi'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Viewport Rasio Tetap 16:10 (Zero CLS) */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={{
          background: fallbackBackground,
          touchAction: zoom > MIN_ZOOM ? 'none' : 'pan-y',
        }}
        className={`relative aspect-[16/10] w-full overflow-hidden select-none ${
          zoom > MIN_ZOOM
            ? isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : 'cursor-default'
        }`}
      >
        {/* Wrapper Transform Tunggal: Gambar DAN seluruh Pin Keterangan bergerak 100% menyatu */}
        <div
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            transformOrigin: '50% 50%',
          }}
          className={`relative h-full w-full ${
            isDragging ? '' : 'transition-transform duration-150 ease-out'
          }`}
        >
          {!imageError ? (
            <img
              src={visual.imageUrl}
              alt={visual.caption}
              width={960}
              height={600}
              decoding="async"
              loading={priority ? 'eager' : 'lazy'}
              ref={(el) => {
                if (el) {
                  el.setAttribute('fetchpriority', priority ? 'high' : 'low');
                }
              }}
              draggable={false}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              className={`h-full w-full object-cover transition-opacity duration-300 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
              <p className="font-display text-sm font-semibold text-[#EEF5FA]">
                Visualisasi Referensi Lapisan Geosfer
              </p>
              <p className="mt-1 max-w-md text-xs text-[#9EB5C9]">
                {visual.caption}
              </p>
            </div>
          )}

          {/* Pin Keterangan Terkunci Langsung pada Koordinat Persentase Gambar */}
          {showPins &&
            visual.callouts.map((callout, index) => {
              const isSelected = activeCallout?.id === callout.id;
              const openLeft = callout.xPercent > 58;
              const openUp = callout.yPercent > 62;

              return (
                <div
                  key={callout.id}
                  style={{
                    left: `${callout.xPercent}%`,
                    top: `${callout.yPercent}%`,
                    transform: `translate(-50%, -50%) scale(${inversePinScale})`,
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  className={`absolute ${isSelected ? 'z-30' : 'z-20'}`}
                >
                  {/* Tombol Pin + Label Ringkas yang menempel langsung pada fitur gambar */}
                  <button
                    type="button"
                    onClick={() => setActiveCalloutId(callout.id)}
                    aria-expanded={isSelected}
                    aria-label={`Titik pengamatan ${index + 1}: ${callout.label}`}
                    style={
                      isSelected
                        ? { borderColor: accentColor }
                        : undefined
                    }
                    className={`group flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-left shadow-lg backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] ${
                      isSelected
                        ? 'bg-[#071018]/95 text-[#EEF5FA]'
                        : 'border-[#EEF5FA]/40 bg-[#071018]/85 text-[#EEF5FA] hover:border-[#EEF5FA]'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: accentColor }}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-display text-xs font-bold text-[#071018]"
                    >
                      {index + 1}
                    </span>
                    <span className="max-w-[138px] truncate pr-1 text-xs font-semibold text-[#EEF5FA] sm:max-w-[170px]">
                      {callout.label}
                    </span>
                  </button>

                  {/* Kartu Rincian Tersemat yang ikut bergerak bersama titik pada gambar (Desktop/Tablet) */}
                  {isSelected && (
                    <div
                      style={{ borderColor: accentColor }}
                      className={`pointer-events-auto absolute hidden w-60 rounded-lg border bg-[#071018]/95 p-2.5 text-left shadow-xl backdrop-blur-md sm:block ${
                        openLeft ? 'right-0' : 'left-0'
                      } ${openUp ? 'bottom-full mb-1.5' : 'top-full mt-1.5'}`}
                    >
                      <p className="font-display text-xs font-semibold text-[#EEF5FA]">
                        {index + 1}. {callout.label}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#9EB5C9]">
                        {callout.detail}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
        </div>

        {/* Petunjuk Geser saat Diperbesar */}
        {zoom > MIN_ZOOM && (
          <div className="pointer-events-none absolute bottom-2.5 right-2.5 z-30 flex items-center gap-1.5 rounded-md border border-[#1D334A] bg-[#071018]/90 px-2.5 py-1 text-xs text-[#EEF5FA]">
            <Move className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            <span>Geser foto — pin keterangan ikut bergerak terkunci</span>
          </div>
        )}
      </div>

      {/* Panel Keterangan & Panduan Observasi di Bawah Foto */}
      <div className="space-y-3 bg-[#0E1A26] p-3.5 sm:p-4">
        {/* Pemilih Cepat Titik Keterangan & Detail Lengkap (Ramah Layar HP & Desktop) */}
        {visual.callouts.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Titik keterangan pada foto">
              {visual.callouts.map((callout, index) => {
                const isSelected = activeCallout?.id === callout.id;
                return (
                  <button
                    key={callout.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setShowPins(true);
                      setActiveCalloutId(callout.id);
                    }}
                    style={
                      isSelected
                        ? { borderColor: accentColor }
                        : undefined
                    }
                    className={`flex min-h-[44px] items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] ${
                      isSelected
                        ? 'bg-[#132334] text-[#EEF5FA]'
                        : 'border-[#1D334A] bg-[#071018]/70 text-[#9EB5C9] hover:border-[#2C4C6E] hover:text-[#EEF5FA]'
                    }`}
                  >
                    <span
                      style={{
                        backgroundColor: isSelected ? accentColor : '#1D334A',
                        color: isSelected ? '#071018' : '#EEF5FA',
                      }}
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-display text-[11px] font-bold"
                    >
                      {index + 1}
                    </span>
                    <span>{callout.label}</span>
                  </button>
                );
              })}
            </div>

            {activeCallout && (
              <div
                style={{ borderLeftColor: accentColor }}
                className="rounded-r-lg border border-[#1D334A] border-l-4 bg-[#132334]/85 p-3"
              >
                <p className="font-display text-sm font-semibold text-[#EEF5FA]">
                  {activeCallout.label}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#9EB5C9]">
                  {activeCallout.detail}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Takarir & Kredit Sumber Ilmiah */}
        <div className="flex flex-col justify-between gap-1 border-t border-[#1D334A] pt-2.5 text-xs sm:flex-row sm:items-baseline">
          <p className="font-medium text-[#EEF5FA]">{visual.caption}</p>
          <p className="shrink-0 text-[#9EB5C9]">Sumber: {visual.credit}</p>
        </div>

        {/* Panduan Observasi Kasat Mata */}
        <div className="flex items-start gap-2.5 rounded-lg border border-[#1D334A] bg-[#071018]/80 p-3">
          <Compass
            className="mt-0.5 h-4 w-4 shrink-0"
            style={{ color: accentColor }}
            aria-hidden="true"
          />
          <div className="space-y-0.5 text-xs leading-relaxed">
            <p className="font-semibold text-[#EEF5FA]">
              Panduan Pengamatan Kasat Mata
            </p>
            <p className="text-[#9EB5C9]">{visual.observationGuide}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealPhotoAnnotatedViewer;
