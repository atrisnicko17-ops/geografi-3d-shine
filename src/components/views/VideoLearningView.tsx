import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Clock, ExternalLink, FileText, Film, Play } from 'lucide-react';
import { LEARNING_VIDEOS, type VideoId } from '../../data/videosData';
import { reportStudentActivity } from '../../services/portalService';
import { SUBJECT_META, type SubjectId } from '../../types/portal';

export interface VideoLearningViewProps {
  subjectId?: SubjectId;
  initialVideoId?: VideoId;
  trackActivity?: boolean;
}

export const VideoLearningView: React.FC<VideoLearningViewProps> = ({
  subjectId = 'geografi',
  initialVideoId,
  trackActivity = false,
}) => {
  const subjectVideos = LEARNING_VIDEOS.filter((v) => v.subjectId === subjectId);
  const fallbackId =
    initialVideoId && subjectVideos.some((v) => v.id === initialVideoId)
      ? initialVideoId
      : subjectVideos[0]?.id ?? 'litosfer';

  const [selectedId, setSelectedId] = useState<VideoId>(fallbackId);
  const [showTextSummary, setShowTextSummary] = useState<boolean>(false);
  const lastReportedAtRef = useRef<number>(0);

  useEffect(() => {
    setSelectedId(fallbackId);
    setShowTextSummary(false);
  }, [fallbackId]);

  const activeVideo =
    subjectVideos.find((v) => v.id === selectedId) ?? subjectVideos[0] ?? LEARNING_VIDEOS[0];
  const meta = SUBJECT_META[activeVideo.subjectId];

  const sendWatchProgress = (el: HTMLVideoElement, force = false) => {
    if (!trackActivity) return;
    const now = Date.now();
    if (!force && now - lastReportedAtRef.current < 15000) return;
    lastReportedAtRef.current = now;
    const duration = Number.isFinite(el.duration) && el.duration > 0 ? Math.round(el.duration) : 0;
    const watched = Math.round(el.currentTime || 0);
    const pct = duration > 0 ? Math.min(100, Math.round((watched / duration) * 100)) : 0;
    if (watched <= 0 && !force) return;
    void reportStudentActivity({
      subjectId: activeVideo.subjectId,
      activityType: 'video',
      itemId: activeVideo.id,
      itemTitle: `${activeVideo.babLabel}: ${activeVideo.title}`,
      progressPct: pct,
      watchedSeconds: watched,
      durationSeconds: duration,
    });
  };

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
      <div
        key={activeVideo.id}
        className="animate-panel-in mx-auto max-w-[1160px] space-y-6 pb-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-[#E4E7EC] pb-4">
          <div>
            <span
              style={{ color: meta.ink, backgroundColor: meta.softBg, borderColor: meta.border }}
              className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium"
            >
              <Film className="h-3.5 w-3.5" />
              {meta.shortName} · {activeVideo.babLabel}
            </span>
            <h2 className="mt-2 text-xl sm:text-2xl font-semibold tracking-tight text-[#111827]">
              {activeVideo.title}
            </h2>
          </div>
          <a
            href={activeVideo.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] sm:min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs font-medium text-[#111827] hover:bg-[#F7F8FA] transition-colors"
          >
            <span>Buka video</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 space-y-3">
            <div className="overflow-hidden rounded-2xl border border-[#E4E7EC] bg-[#111827] aspect-video">
              <video
                key={activeVideo.videoUrl}
                controls
                playsInline
                preload="metadata"
                poster={activeVideo.coverUrl}
                onTimeUpdate={(e) => sendWatchProgress(e.currentTarget, false)}
                onPause={(e) => sendWatchProgress(e.currentTarget, true)}
                onEnded={(e) => sendWatchProgress(e.currentTarget, true)}
                className="h-full w-full object-contain bg-[#111827]"
              >
                <source src={activeVideo.videoUrl} type="video/mp4" />
                Browser tidak mendukung pemutar video.
              </video>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280] tabular-nums">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {activeVideo.duration}
                </span>
                <span>{activeVideo.sizeLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowTextSummary((v) => !v)}
                className="inline-flex min-h-[42px] sm:min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs font-medium text-[#111827] hover:bg-[#F7F8FA] cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" style={{ color: meta.accent }} />
                <span>Rangkuman Teks Hemat Kuota (1 Halaman)</span>
                {showTextSummary ? (
                  <ChevronUp className="h-3.5 w-3.5 text-[#6B7280]" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-[#6B7280]" />
                )}
              </button>
            </div>

            {showTextSummary ? (
              <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-4">
                <div className="border-b border-[#F1F3F6] pb-3">
                  <p className="text-xs font-semibold" style={{ color: `var(--subject-${activeVideo.subjectId}, ${meta.ink})` }}>
                    Mode Hemat Kuota · {activeVideo.babLabel} {activeVideo.title}
                  </p>
                  <p className="mt-1 text-xs text-[#4B5563] leading-relaxed">
                    Baca rangkuman inti seluruh naskah video tanpa memutar file MP4 ({activeVideo.sizeLabel}).
                  </p>
                </div>
                <div className="space-y-4">
                  {activeVideo.textSummarySections.map((sec) => (
                    <div key={sec.heading} className="space-y-1.5">
                      <h4 className="text-xs sm:text-sm font-semibold text-[#111827]">
                        {sec.heading}
                      </h4>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-[#374151] leading-relaxed">
                        {sec.points.map((pt, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                              style={{ backgroundColor: meta.accent }}
                            />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#111827]">Pokok bahasan</h3>
            <p className="text-xs sm:text-sm leading-relaxed text-[#4B5563]">
              {activeVideo.summary}
            </p>
            <ul className="space-y-2 border-t border-[#F1F3F6] pt-3">
              {activeVideo.keyTopics.map((topic, i) => (
                <li key={topic} className="flex items-start gap-2.5 text-xs text-[#374151]">
                  <span
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs font-medium tabular-nums"
                    style={{
                      backgroundColor: `var(--subject-${activeVideo.subjectId}-soft, ${meta.softBg})`,
                      color: `var(--subject-${activeVideo.subjectId}, ${meta.ink})`,
                    }}
                  >
                    {i + 1}
                  </span>
                  <span>{topic}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>

        {/* Video Switcher Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-2">
          {subjectVideos.map((vid) => {
            const isSelected = vid.id === activeVideo.id;
            const vMeta = SUBJECT_META[vid.subjectId];
            return (
              <button
                key={vid.id}
                type="button"
                onClick={() => setSelectedId(vid.id)}
                style={
                  isSelected
                    ? { borderColor: vMeta.accent, backgroundColor: vMeta.softBg }
                    : undefined
                }
                className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-colors cursor-pointer ${
                  isSelected
                    ? ''
                    : 'border-[#E4E7EC] bg-white hover:border-[#CBD5E1]'
                }`}
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#111827]">
                  <img
                    src={vid.coverUrl}
                    alt={`${vid.babLabel} ${vid.title}`}
                    width={640}
                    height={360}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute right-2 bottom-2 rounded bg-[#111827]/80 px-1.5 py-0.5 text-xs font-medium text-white tabular-nums">
                    {vid.duration}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <p
                      className="text-xs font-medium"
                      style={{ color: `var(--subject-${vid.subjectId}, ${vMeta.ink})` }}
                    >
                      {vid.babLabel}
                    </p>
                    <p className="truncate text-xs sm:text-sm font-medium text-[#111827]">
                      {vid.title}
                    </p>
                  </div>
                  <Play className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
