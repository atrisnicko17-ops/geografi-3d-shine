import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Maximize2,
  Minimize2,
  Presentation,
  X,
} from 'lucide-react';
import {
  getTeachingFilesByChapter,
  type TeachingChapterKey,
  type TeachingFileItem,
} from '../../data/teachingFilesData';
import { SUBJECT_META } from '../../types/portal';

export interface TeachingFilesStripProps {
  chapterKey: TeachingChapterKey;
  compact?: boolean;
}

function getSlideSrc(folder: string, idx: number): string {
  return `${folder}/slide-${String(idx + 1).padStart(2, '0')}.webp`;
}

export const TeachingFilesStrip: React.FC<TeachingFilesStripProps> = ({
  chapterKey,
  compact = false,
}) => {
  const files = getTeachingFilesByChapter(chapterKey);
  const [activeFile, setActiveFile] = useState<TeachingFileItem | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Reset previewer whenever the chapter changes
  useEffect(() => {
    setActiveFile(null);
    setSlideIdx(0);
    setIsFullscreen(false);
  }, [chapterKey]);

  const totalSlides = activeFile?.slideCount ?? 0;

  const goPrev = useCallback(() => {
    setSlideIdx((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

  const goNext = useCallback(() => {
    setSlideIdx((prev) => (totalSlides > 0 && prev < totalSlides - 1 ? prev + 1 : prev));
  }, [totalSlides]);

  const closePreview = useCallback(() => {
    setActiveFile(null);
    setIsFullscreen(false);
    setSlideIdx(0);
  }, []);

  const openPreview = useCallback(
    (file: TeachingFileItem) => {
      if (activeFile?.id === file.id && !compact) {
        closePreview();
        return;
      }
      setActiveFile(file);
      setSlideIdx(0);
      setIsFullscreen(false);
    },
    [activeFile?.id, closePreview, compact],
  );

  // Keyboard navigation for PPTX slides & Escape for modal/fullscreen
  useEffect(() => {
    if (!activeFile) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (activeFile.format === 'PPTX' && totalSlides > 0) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goPrev();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goNext();
        }
      }

      if (e.key === 'Escape') {
        if (isFullscreen) {
          e.preventDefault();
          setIsFullscreen(false);
        } else if (compact) {
          e.preventDefault();
          closePreview();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeFile, compact, closePreview, goNext, goPrev, isFullscreen, totalSlides]);

  // Keep active thumbnail visible in horizontal strip
  useEffect(() => {
    if (activeFile?.format !== 'PPTX') return;
    const btn = thumbRefs.current[slideIdx];
    if (btn) {
      btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [activeFile, slideIdx]);

  if (files.length === 0) return null;

  const subjectId = files[0].subjectId;
  const meta = SUBJECT_META[subjectId];
  const accentVar = `var(--subject-${subjectId}, ${meta.accent})`;
  const softBgVar = `var(--subject-${subjectId}-soft, ${meta.softBg})`;

  const renderPreviewBody = (file: TeachingFileItem, inModal: boolean) => {
    if (file.format === 'PDF') {
      return (
        <div className="rounded-2xl border border-[#E4E7EC] bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E7EC] bg-[#F7F8FA] px-3.5 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="h-4 w-4 shrink-0" style={{ color: accentVar }} />
              <p className="truncate text-xs sm:text-sm font-semibold text-[#111827]">
                {file.title}
              </p>
              <span className="hidden sm:inline text-xs text-[#6B7280] tabular-nums">
                ({file.countLabel} · {file.sizeLabel})
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-[#111827] hover:bg-[#ECEFF3] transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" style={{ color: accentVar }} />
                <span>Buka Tab Baru</span>
              </a>
              <a
                href={file.url}
                download
                className="inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-[#111827] hover:bg-[#ECEFF3] transition-colors"
              >
                <Download className="h-3.5 w-3.5" style={{ color: accentVar }} />
                <span>Unduh PDF</span>
              </a>
              <button
                type="button"
                onClick={closePreview}
                className="inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-[#4B5563] hover:bg-[#ECEFF3] hover:text-[#111827] transition-colors"
                aria-label="Tutup Pratinjau"
              >
                <X className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Tutup Pratinjau</span>
              </button>
            </div>
          </div>
          <div className="p-2.5 sm:p-3 bg-[#F7F8FA]">
            <iframe
              src={file.url}
              title={file.title}
              className={`w-full rounded-xl border border-[#E4E7EC] bg-white ${
                inModal ? 'h-[72vh]' : 'h-[540px]'
              }`}
            />
          </div>
        </div>
      );
    }

    // PPTX Slide Deck Viewer
    const count = file.slideCount ?? 0;
    const folder = file.slideFolder;
    if (!folder || count <= 0) return null;

    const currentSrc = getSlideSrc(folder, slideIdx);

    return (
      <div
        className={`rounded-2xl border border-[#E4E7EC] bg-white overflow-hidden flex flex-col ${
          isFullscreen ? 'h-full' : ''
        }`}
      >
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E7EC] bg-[#F7F8FA] px-3.5 py-2.5 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Presentation className="h-4 w-4 shrink-0" style={{ color: accentVar }} />
            <p className="truncate text-xs sm:text-sm font-semibold text-[#111827]">
              {file.title}
            </p>
            <span
              className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums shrink-0"
              style={{ backgroundColor: softBgVar, color: accentVar }}
            >
              Slide {slideIdx + 1} / {count}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-[#111827] hover:bg-[#ECEFF3] transition-colors"
              aria-label={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
              title={isFullscreen ? 'Keluar Layar Penuh (Esc)' : 'Layar Penuh'}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" style={{ color: accentVar }} />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" style={{ color: accentVar }} />
              )}
              <span className="hidden sm:inline">
                {isFullscreen ? 'Kecilkan' : 'Layar Penuh'}
              </span>
            </button>
            <a
              href={file.url}
              target={file.isExternal ? '_blank' : undefined}
              rel={file.isExternal ? 'noopener noreferrer' : undefined}
              download={file.isExternal ? undefined : true}
              className="inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-[#111827] hover:bg-[#ECEFF3] transition-colors"
            >
              <Download className="h-3.5 w-3.5" style={{ color: accentVar }} />
              <span>Unduh PPTX Asli</span>
            </a>
            <button
              type="button"
              onClick={closePreview}
              className="inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-[#4B5563] hover:bg-[#ECEFF3] hover:text-[#111827] transition-colors"
              aria-label="Tutup Pratinjau"
            >
              <X className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tutup</span>
            </button>
          </div>
        </div>

        {/* Main Slide Stage */}
        <div
          className={`relative bg-[#F7F8FA] p-2.5 sm:p-4 flex flex-col items-center justify-center ${
            isFullscreen ? 'flex-1 min-h-0' : ''
          }`}
        >
          <div
            className={`relative w-full overflow-hidden rounded-xl border border-[#E4E7EC] bg-[#181B20] flex items-center justify-center ${
              isFullscreen ? 'h-full max-w-6xl mx-auto' : 'aspect-video max-w-4xl mx-auto'
            }`}
          >
            <img
              key={currentSrc}
              src={currentSrc}
              alt={`${file.title} — Slide ${slideIdx + 1} dari ${count}`}
              className="h-full w-full object-contain select-none"
              decoding="async"
            />

            {/* Previous Slide Button */}
            <button
              type="button"
              onClick={goPrev}
              disabled={slideIdx === 0}
              aria-label="Slide sebelumnya"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E4E7EC] bg-white/95 text-[#111827] shadow-sm disabled:opacity-35 disabled:cursor-not-allowed hover:bg-white transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            {/* Next Slide Button */}
            <button
              type="button"
              onClick={goNext}
              disabled={slideIdx >= count - 1}
              aria-label="Slide berikutnya"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E4E7EC] bg-white/95 text-[#111827] shadow-sm disabled:opacity-35 disabled:cursor-not-allowed hover:bg-white transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Controls Bar below stage */}
          <div className="mt-2.5 flex w-full max-w-4xl items-center justify-between gap-2 text-xs text-[#6B7280]">
            <button
              type="button"
              onClick={goPrev}
              disabled={slideIdx === 0}
              className="inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1 rounded-lg border border-[#E4E7EC] bg-white px-3 font-medium text-[#111827] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#ECEFF3] transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Sebelumnya</span>
            </button>
            <span className="text-xs text-[#6B7280] tabular-nums text-center">
              Slide {slideIdx + 1} / {count} <span className="hidden sm:inline">· Gunakan tombol ← / →</span>
            </span>
            <button
              type="button"
              onClick={goNext}
              disabled={slideIdx >= count - 1}
              className="inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1 rounded-lg border border-[#E4E7EC] bg-white px-3 font-medium text-[#111827] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#ECEFF3] transition-colors"
            >
              <span>Berikutnya</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Clickable Horizontal Thumbnail / Number Strip */}
        <div className="border-t border-[#E4E7EC] bg-white px-3 py-2.5 shrink-0">
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1"
            role="tablist"
            aria-label="Daftar slide"
          >
            {Array.from({ length: count }, (_, idx) => {
              const isActive = idx === slideIdx;
              return (
                <button
                  key={idx}
                  ref={(el) => {
                    thumbRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setSlideIdx(idx)}
                  style={
                    isActive
                      ? { borderColor: accentVar, boxShadow: `0 0 0 1px ${accentVar}` }
                      : undefined
                  }
                  className={`group relative shrink-0 w-20 sm:w-24 rounded-lg border overflow-hidden bg-[#F7F8FA] transition-all ${
                    isActive
                      ? 'opacity-100'
                      : 'border-[#E4E7EC] opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="aspect-video w-full bg-[#181B20] overflow-hidden">
                    <img
                      src={getSlideSrc(folder, idx)}
                      alt={`Thumbnail Slide ${idx + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <span
                    className="block py-0.5 text-center text-xs font-semibold tabular-nums"
                    style={
                      isActive
                        ? { backgroundColor: softBgVar, color: accentVar }
                        : undefined
                    }
                  >
                    {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Modal wrapper used for `compact` mode OR `isFullscreen` in standard mode
  const showModalOverlay = Boolean(activeFile && (compact || isFullscreen));

  if (compact) {
    return (
      <>
        <div className="rounded-xl border border-[#E4E7EC] bg-white p-3 space-y-2">
          <p className="text-xs font-semibold text-[#4B5563]">
            Materi Resmi ({files[0].chapterLabel})
          </p>
          <div className="space-y-1.5">
            {files.map((f) => {
              const isOpen = activeFile?.id === f.id;
              return (
                <div
                  key={f.id}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-2.5 py-2"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    {f.format === 'PDF' ? (
                      <FileText
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: accentVar }}
                      />
                    ) : (
                      <Presentation
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: accentVar }}
                      />
                    )}
                    <span className="text-xs font-medium text-[#111827]">{f.format}</span>
                    <span className="truncate text-xs text-[#6B7280] tabular-nums">
                      {f.countLabel} · {f.sizeLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openPreview(f)}
                      style={
                        isOpen
                          ? { backgroundColor: softBgVar, color: accentVar, borderColor: accentVar }
                          : undefined
                      }
                      className="inline-flex min-h-[40px] sm:min-h-[32px] items-center gap-1 rounded-md border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-[#111827] hover:bg-[#ECEFF3] transition-colors"
                      title={`Pratinjau ${f.format}`}
                    >
                      <Eye className="h-3.5 w-3.5" style={{ color: accentVar }} />
                      <span>Pratinjau</span>
                    </button>
                    <a
                      href={f.url}
                      download={f.isExternal ? undefined : true}
                      target={f.isExternal ? '_blank' : undefined}
                      rel={f.isExternal ? 'noopener noreferrer' : undefined}
                      className="inline-flex min-h-[40px] sm:min-h-[32px] items-center gap-1 rounded-md border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-[#111827] hover:bg-[#ECEFF3] transition-colors"
                      title={`Unduh ${f.format}`}
                    >
                      <Download className="h-3.5 w-3.5" style={{ color: accentVar }} />
                      <span className="sr-only sm:not-sr-only">Unduh</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {showModalOverlay && activeFile && (
          <div
            className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 p-3 sm:p-5 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-label={`Pratinjau ${activeFile.title}`}
            onClick={(e) => {
              if (e.target === e.currentTarget) closePreview();
            }}
          >
            <div
              className={
                isFullscreen
                  ? 'w-full h-full'
                  : 'w-full max-w-5xl max-h-[92vh] overflow-y-auto'
              }
            >
              {renderPreviewBody(activeFile, true)}
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <section
      className="rounded-2xl border border-[#E4E7EC] bg-white p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#111827]">
          Materi Resmi Guru · {files[0].chapterLabel}
        </p>
        <span className="text-xs text-[#6B7280]">
          Pratinjau Langsung atau Unduh (PDF &amp; PPTX)
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {files.map((f) => {
          const isOpen = activeFile?.id === f.id;
          return (
            <div
              key={f.id}
              style={isOpen ? { borderColor: accentVar } : undefined}
              className="flex flex-col justify-between gap-2.5 rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] px-3.5 py-2.5 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: softBgVar, color: accentVar }}
                >
                  {f.format === 'PDF' ? (
                    <FileText className="h-4 w-4" />
                  ) : (
                    <Presentation className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs sm:text-sm font-medium text-[#111827]">
                    {f.title}
                  </p>
                  <p className="text-xs text-[#6B7280] tabular-nums">
                    {f.format} · {f.countLabel} · {f.sizeLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openPreview(f)}
                  style={
                    isOpen
                      ? {
                          backgroundColor: softBgVar,
                          color: accentVar,
                          borderColor: accentVar,
                        }
                      : undefined
                  }
                  className="inline-flex flex-1 min-h-[42px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs font-medium text-[#111827] hover:bg-[#ECEFF3] transition-colors"
                >
                  <Eye className="h-3.5 w-3.5 shrink-0" style={{ color: accentVar }} />
                  <span>{isOpen ? 'Tutup Pratinjau' : 'Pratinjau'}</span>
                </button>
                <a
                  href={f.url}
                  download={f.isExternal ? undefined : true}
                  target={f.isExternal ? '_blank' : undefined}
                  rel={f.isExternal ? 'noopener noreferrer' : undefined}
                  className="inline-flex min-h-[42px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs font-medium text-[#111827] hover:bg-[#ECEFF3] transition-colors"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" style={{ color: accentVar }} />
                  <span>Unduh</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inline Previewer (Standard Mode, non-fullscreen) */}
      {activeFile && !isFullscreen && (
        <div className="pt-1">{renderPreviewBody(activeFile, false)}</div>
      )}

      {/* Fullscreen Overlay (Standard Mode) */}
      {showModalOverlay && activeFile && (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center bg-black/70 p-3 sm:p-5 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Layar Penuh ${activeFile.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsFullscreen(false);
          }}
        >
          <div className="w-full h-full">{renderPreviewBody(activeFile, true)}</div>
        </div>
      )}
    </section>
  );
};
