import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { RealVisualEvidence } from '../../types/geosfer';

export interface RealPhotoAnnotatedViewerProps {
  visual: RealVisualEvidence;
  accentColor?: string;
  layerName?: string;
  priority?: boolean;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.2;
const ZOOM_STEP = 0.3;

export const RealPhotoAnnotatedViewer: React.FC<RealPhotoAnnotatedViewerProps> = ({
  visual,
  accentColor = '#B84A27',
  priority = false,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; originX: number; originY: number } | null>(
    null
  );

  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [showPins, setShowPins] = useState<boolean>(true);
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);
  const [imageError, setImageError] = useState<boolean>(false);
  const [activeCalloutId, setActiveCalloutId] = useState<string | null>(
    visual.callouts[0]?.id ?? null
  );

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setImageLoaded(false);
    setImageError(false);
    setActiveCalloutId(visual.callouts[0]?.id ?? null);
  }, [visual.imageUrl, visual.callouts]);

  const activeCallout = useMemo(
    () =>
      visual.callouts.find((c) => c.id === activeCalloutId) ??
      visual.callouts[0] ??
      null,
    [activeCalloutId, visual.callouts]
  );

  const clampPan = (nextX: number, nextY: number, currentZoom: number) => {
    const el = viewportRef.current;
    if (!el || currentZoom <= 1) return { x: 0, y: 0 };
    const maxX = ((currentZoom - 1) * el.clientWidth) / 2;
    const maxY = ((currentZoom - 1) * el.clientHeight) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    };
  };

  const handleZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Number(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev + delta)).toFixed(2));
      setPan((curr) => clampPan(curr.x, curr.y, next));
      return next;
    });
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= MIN_ZOOM) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, originX: pan.x, originY: pan.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan(clampPan(dragStartRef.current.originX + dx, dragStartRef.current.originY + dy, zoom));
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const inversePinScale = zoom > 1 ? 1 / Math.sqrt(zoom) : 1;

  return (
    <div className="overflow-hidden rounded-xl border border-[#1F1B16]/12 bg-[#FFFFFF]">
      {/* Compact photo toolbar */}
      <div className="flex items-center justify-between gap-2 border-b border-[#1F1B16]/10 bg-[#EFECE5]/70 px-3 py-1.5">
        <span className="text-[11px] font-medium text-[#5A5248] truncate">
          Foto nyata · <span className="font-mono-data">{zoom.toFixed(1)}×</span>
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleZoom(-ZOOM_STEP)}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Perkecil foto"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#1F1B16]/10 bg-[#FFFFFF] text-[#1F1B16] hover:bg-[#EAE6DC] disabled:opacity-35 cursor-pointer"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(ZOOM_STEP)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Perbesar foto"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#1F1B16]/10 bg-[#FFFFFF] text-[#1F1B16] hover:bg-[#EAE6DC] disabled:opacity-35 cursor-pointer"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset zoom foto"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#1F1B16]/10 bg-[#FFFFFF] text-[#1F1B16] hover:bg-[#EAE6DC] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowPins((prev) => !prev)}
            aria-pressed={showPins}
            aria-label={showPins ? 'Sembunyikan pin' : 'Tampilkan pin'}
            className={`flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium cursor-pointer ${
              showPins
                ? 'border-[#1F1B16] bg-[#1F1B16] text-[#F7F4EE]'
                : 'border-[#1F1B16]/10 bg-[#FFFFFF] text-[#5A5248]'
            }`}
          >
            {showPins ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
            <span>Pin</span>
          </button>
        </div>
      </div>

      {/* Image viewport with single transform wrapper so pins ALWAYS move locked with the photo */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          background:
            visual.fallbackGradient || 'linear-gradient(135deg, #2A2520 0%, #3E362E 100%)',
        }}
        className={`relative aspect-[16/10] w-full overflow-hidden select-none ${
          zoom > MIN_ZOOM ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
        }`}
      >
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
                if (el) el.setAttribute('fetchpriority', priority ? 'high' : 'low');
              }}
              draggable={false}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              className={`h-full w-full object-cover transition-opacity duration-200 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs text-[#F7F4EE]">
              {visual.caption}
            </div>
          )}

          {/* Callout dots anchored directly in percentage coordinates inside image transform */}
          {showPins &&
            visual.callouts.map((callout, index) => {
              const isSelected = activeCallout?.id === callout.id;
              return (
                <button
                  key={callout.id}
                  type="button"
                  onClick={() => setActiveCalloutId(callout.id)}
                  onPointerDown={(e) => e.stopPropagation()}
                  aria-label={`Titik ${index + 1}: ${callout.label}`}
                  aria-pressed={isSelected}
                  style={{
                    left: `${callout.xPercent}%`,
                    top: `${callout.yPercent}%`,
                    transform: `translate(-50%, -50%) scale(${inversePinScale})`,
                    backgroundColor: isSelected ? accentColor : '#1C1A18',
                    borderColor: '#FFFFFF',
                  }}
                  className={`absolute flex h-7 w-7 items-center justify-center rounded-full border-2 text-[11px] font-semibold text-white shadow-md transition-transform cursor-pointer ${
                    isSelected ? 'z-30 scale-110' : 'z-20 opacity-90 hover:opacity-100'
                  }`}
                >
                  {index + 1}
                </button>
              );
            })}
        </div>
      </div>

      {/* Selected callout legend BELOW photo so photo itself is NEVER obscured by big text boxes */}
      <div className="space-y-2.5 p-3">
        {visual.callouts.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {visual.callouts.map((c, idx) => {
              const active = activeCallout?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCalloutId(c.id)}
                  style={
                    active
                      ? { backgroundColor: accentColor, borderColor: accentColor, color: '#FFFFFF' }
                      : undefined
                  }
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? ''
                      : 'border-[#1F1B16]/12 bg-[#F7F4EE] text-[#5A5248] hover:text-[#1F1B16]'
                  }`}
                >
                  <span className="font-mono-data">{idx + 1}.</span>
                  <span>{c.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {activeCallout && (
          <p className="text-xs leading-relaxed text-[#1F1B16] bg-[#F7F4EE] rounded-lg border border-[#1F1B16]/8 px-3 py-2">
            <span className="font-semibold">{activeCallout.label}: </span>
            <span className="text-[#5A5248]">{activeCallout.detail}</span>
          </p>
        )}

        <div className="text-[11px] text-[#6E655A] leading-relaxed">
          <p>{visual.caption}</p>
          <p className="mt-0.5 font-mono-data text-[10px]">Sumber: {visual.credit}</p>
        </div>
      </div>
    </div>
  );
};
