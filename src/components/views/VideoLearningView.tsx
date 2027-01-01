import React, { useEffect, useState } from 'react';
import { Clock, ExternalLink, Film, Layers, Play } from 'lucide-react';
import { LEARNING_VIDEOS, type VideoId } from '../../data/videosData';
import type { SubjectId } from '../../types/portal';

export interface VideoLearningViewProps {
  subjectId?: SubjectId;
  initialVideoId?: VideoId;
}

export const VideoLearningView: React.FC<VideoLearningViewProps> = ({
  subjectId = 'geografi',
  initialVideoId,
}) => {
  const subjectVideos = LEARNING_VIDEOS.filter((v) => v.subjectId === subjectId);
  const fallbackId = initialVideoId && subjectVideos.some((v) => v.id === initialVideoId)
    ? initialVideoId
    : subjectVideos[0]?.id ?? 'litosfer';

  const [selectedId, setSelectedId] = useState<VideoId>(fallbackId);

  useEffect(() => {
    setSelectedId(fallbackId);
  }, [fallbackId]);

  const activeVideo =
    subjectVideos.find((v) => v.id === selectedId) ?? subjectVideos[0] ?? LEARNING_VIDEOS[0];

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
      <div
        key={activeVideo.id}
        className="animate-panel-in mx-auto max-w-[1200px] space-y-6 pb-8"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-[#1F1B16]/10 pb-4">
          <div>
            <span
              style={{ color: activeVideo.accentColor, backgroundColor: activeVideo.accentBg }}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold"
            >
              <Film className="h-3.5 w-3.5" />
              Video Pembelajaran HD · Edisi v2
            </span>
            <h2 className="mt-2 text-xl sm:text-2xl font-semibold tracking-tight text-[#1F1B16]">
              {activeVideo.babLabel}: {activeVideo.title}
            </h2>
            <p className="mt-1 text-sm text-[#5A5248] max-w-2xl">
              Video ringkasan 1280×720 tersinkronisasi per konsep dengan diagram ilmiah berlabel bahasa Indonesia dan subtitle per kata.
            </p>
          </div>
          <a
            href={activeVideo.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-3 text-xs font-medium text-[#1F1B16] hover:bg-[#ECEEE8] transition-colors"
          >
            <span>Buka video langsung</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Video Stage + Summary Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 space-y-3">
            <div className="overflow-hidden rounded-2xl border border-[#1F1B16]/12 bg-[#161513] aspect-video shadow-sm">
              <video
                key={activeVideo.videoUrl}
                controls
                playsInline
                preload="metadata"
                poster={activeVideo.coverUrl}
                className="h-full w-full object-contain bg-[#161513]"
              >
                <source src={activeVideo.videoUrl} type="video/mp4" />
                Browser Anda tidak mendukung pemutar video HTML5.
              </video>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#6E655A]">
              <span className="inline-flex items-center gap-1.5 font-mono-data">
                <Clock className="h-3.5 w-3.5" />
                Durasi {activeVideo.duration}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono-data">
                <Layers className="h-3.5 w-3.5" />
                {activeVideo.beats} visual beat tersinkronisasi
              </span>
              <span className="font-mono-data">Ukuran {activeVideo.sizeLabel}</span>
            </div>
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-[#1F1B16]">Ringkasan Materi</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5A5248]">
                {activeVideo.summary}
              </p>
            </div>

            <div className="border-t border-[#1F1B16]/10 pt-3.5 space-y-2">
              <h4 className="text-xs font-semibold text-[#1F1B16]">Poin yang dibahas:</h4>
              <ul className="space-y-1.5">
                {activeVideo.keyTopics.map((topic, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-[#5A5248]">
                    <span
                      style={{ backgroundColor: activeVideo.accentColor }}
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {/* Selector Cards for All 3 Videos */}
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-[#1F1B16]">Pilih Video Bab Lainnya</h3>
          <div className={`grid grid-cols-1 gap-4 ${subjectVideos.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
            {subjectVideos.map((vid) => {
              const isCurrent = vid.id === activeVideo.id;
              return (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => setSelectedId(vid.id)}
                  style={isCurrent ? { borderColor: vid.accentColor } : undefined}
                  className={`interactive-card group flex flex-col overflow-hidden rounded-2xl border text-left cursor-pointer bg-[#FFFFFF] ${
                    isCurrent ? 'ring-2 ring-offset-1 ring-[#1F1B16]/10' : 'border-[#1F1B16]/10'
                  }`}
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-[#161513]">
                    <img
                      src={vid.coverUrl}
                      alt={`Cover ${vid.babLabel} ${vid.title}`}
                      width={640}
                      height={360}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute right-2 bottom-2 rounded-md bg-[#161513]/85 px-2 py-0.5 font-mono-data text-[11px] text-white">
                      {vid.duration}
                    </span>
                    {!isCurrent && (
                      <span className="absolute inset-0 flex items-center justify-center bg-[#161513]/25 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1F1B16] shadow">
                          <Play className="h-4 w-4 fill-current ml-0.5" />
                        </span>
                      </span>
                    )}
                  </div>
                  <div className="p-3.5 space-y-1">
                    <span
                      style={{ color: vid.accentColor }}
                      className="text-[11px] font-semibold"
                    >
                      {vid.babLabel} · {vid.beats} beat
                    </span>
                    <h4 className="text-sm font-semibold text-[#1F1B16]">{vid.title}</h4>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
