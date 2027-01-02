import React, { useEffect, useState } from 'react';
import {
  Camera,
  BookOpen,
  BarChart2,
  GraduationCap,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Layers,
  MapPin,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { GeosferSubLayer, SphereCurriculumModule, SphereId } from '../../types/geosfer';
import { RealPhotoAnnotatedViewer } from './RealPhotoAnnotatedViewer';
import { TeachingFilesStrip } from './TeachingFilesStrip';

export interface LayerInspectorDrawerProps {
  layers: GeosferSubLayer[];
  selectedLayer: GeosferSubLayer | null;
  onSelectLayer: (layer: GeosferSubLayer) => void;
  activeSphere: SphereId;
  module?: SphereCurriculumModule | null;
  externalTab?: 'nyata' | 'teori' | 'data' | 'topik';
  onTabChange?: (tab: 'nyata' | 'teori' | 'data' | 'topik') => void;
  onSelectSphere?: (sphere: Exclude<SphereId, 'overview'>) => void;
}

type InspectorTabId = 'nyata' | 'teori' | 'data' | 'topik';

export const LayerInspectorDrawer: React.FC<LayerInspectorDrawerProps> = ({
  layers,
  selectedLayer,
  onSelectLayer,
  activeSphere,
  module,
  externalTab,
  onTabChange,
  onSelectSphere,
}) => {
  const [internalTab, setInternalTab] = useState<InspectorTabId>('nyata');
  const [quizChoices, setQuizChoices] = useState<Record<string, number>>({});
  const [mobileChipsOpen, setMobileChipsOpen] = useState<boolean>(false);

  const activeTab = externalTab ?? internalTab;
  const setActiveTab = (next: InspectorTabId) => {
    setInternalTab(next);
    onTabChange?.(next);
  };

  useEffect(() => {
    if (!externalTab) {
      setInternalTab('nyata');
    }
  }, [activeSphere, externalTab]);

  if (activeSphere === 'overview' || !selectedLayer) {
    return (
      <div className="flex h-full flex-col justify-between rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 overflow-y-auto">
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-[#1F1B16]">
              Atlas 3D Sistem Bumi
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5A5248]">
              Putar bola Bumi di samping untuk melihat keterpaduan planet. Pilih salah satu geosfer di bawah untuk masuk ke model fokus tiga dimensi beserta foto kasat mata aslinya.
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#1F1B16]/10">
            {(
              [
                {
                  id: 'litosfer' as const,
                  title: 'Litosfer',
                  meta: '7 lapisan · Kerak hingga inti',
                  color: '#B84A27',
                },
                {
                  id: 'atmosfer' as const,
                  title: 'Atmosfer',
                  meta: '6 lapisan · Troposfer hingga eksosfer',
                  color: '#1D6396',
                },
                {
                  id: 'hidrosfer' as const,
                  title: 'Hidrosfer',
                  meta: '7 zona · Siklus air hingga palung laut',
                  color: '#0F766E',
                },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSphere?.(item.id)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#1F1B16]/10 bg-[#F7F4EE]/70 px-4 py-3 text-left hover:bg-[#EFECE5] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    style={{ backgroundColor: item.color }}
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="block text-sm font-semibold text-[#1F1B16]">
                      {item.title}
                    </span>
                    <span className="block text-xs text-[#6E655A] leading-snug">
                      {item.meta}
                    </span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#6E655A]" />
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-xs text-[#6E655A] border-t border-[#1F1B16]/8 pt-3">
          Gunakan panel kiri untuk membuka Sejarah &amp; Fakta Bumi, daftar Referensi web, atau Misi &amp; Tugas.
        </p>
      </div>
    );
  }

  const accent = selectedLayer.accentColor || '#B84A27';
  const currentIndex = layers.findIndex((item) => item.id === selectedLayer.id);

  const handleStep = (dir: -1 | 1) => {
    if (layers.length === 0) return;
    const nextIdx = (currentIndex + dir + layers.length) % layers.length;
    onSelectLayer(layers[nextIdx]);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF]">
      {/* Compact Header + Layer Stepper */}
      <div className="shrink-0 border-b border-[#1F1B16]/10 px-4 py-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              style={{ backgroundColor: accent }}
              className="h-2.5 w-2.5 rounded-full shrink-0"
            />
            <span className="font-mono-data text-xs text-[#6E655A] truncate">
              {currentIndex + 1}/{layers.length} · {selectedLayer.rangeLabel}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setMobileChipsOpen((v) => !v)}
              aria-expanded={mobileChipsOpen}
              className="lg:hidden inline-flex min-h-[44px] items-center gap-1 rounded-md border border-[#1F1B16]/12 bg-[#F7F4EE] px-2.5 text-xs font-medium text-[#1F1B16] hover:bg-[#EAE6DC] cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Lapisan</span>
              {mobileChipsOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Lapisan sebelumnya"
              className="flex h-11 w-11 items-center justify-center rounded-md border border-[#1F1B16]/12 bg-[#F7F4EE] text-[#1F1B16] hover:bg-[#EAE6DC] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Lapisan berikutnya"
              className="flex h-11 w-11 items-center justify-center rounded-md border border-[#1F1B16]/12 bg-[#F7F4EE] text-[#1F1B16] hover:bg-[#EAE6DC] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <h2 className="text-base font-semibold leading-snug text-[#1F1B16]">
          {selectedLayer.name}
        </h2>

        {/* Horizontal compact layer chips — always visible on lg+, collapsible sheet on mobile so title + tabs appear early */}
        <div className={`${mobileChipsOpen ? 'block' : 'hidden'} lg:block relative`}>
          <div className="flex gap-1.5 overflow-x-auto pb-1 pr-8">
            {layers.map((layer, idx) => {
              const active = layer.id === selectedLayer.id;
              const shortName = layer.name.split('—')[0].split('(')[0].trim();
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => {
                    onSelectLayer(layer);
                    setMobileChipsOpen(false);
                  }}
                  aria-pressed={active}
                  style={
                    active
                      ? { backgroundColor: '#1F1B16', borderColor: '#1F1B16', color: '#F7F4EE' }
                      : undefined
                  }
                  className={`shrink-0 whitespace-nowrap min-h-[38px] rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? ''
                      : 'border-[#1F1B16]/10 bg-[#F7F4EE] text-[#5A5248] hover:text-[#1F1B16]'
                  }`}
                >
                  <span className="font-mono-data mr-1 opacity-75">{idx + 1}</span>
                  {shortName}
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#FFFFFF] to-transparent"
          />
        </div>

        {/* Segmented Inspector Tabs */}
        <div role="tablist" aria-label="Tab informasi lapisan" className="grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-lg bg-[#EFECE5] p-1">
          {(
            [
              { id: 'nyata', label: 'Nyata', Icon: Camera },
              { id: 'teori', label: 'Teori', Icon: BookOpen },
              { id: 'data', label: 'Data Indonesia', Icon: BarChart2 },
              { id: 'topik', label: 'Topik', Icon: GraduationCap },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FFFFFF] text-[#1F1B16] shadow-[0_1px_2px_rgba(31,27,22,0.06)]'
                    : 'text-[#5A5248] hover:text-[#1F1B16]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="whitespace-nowrap">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Content Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'nyata' && (
          <>
            <TeachingFilesStrip chapterKey={activeSphere} compact />
            <RealPhotoAnnotatedViewer
              visual={selectedLayer.realVisual}
              accentColor={accent}
              layerName={selectedLayer.name}
              priority
            />
            <div className="rounded-xl border border-[#1F1B16]/10 bg-[#F7F4EE]/70 p-3.5 space-y-1">
              <p className="text-xs font-semibold text-[#1F1B16]">
                Penampakan kasat mata di alam
              </p>
              <p className="text-xs leading-relaxed text-[#5A5248]">
                {selectedLayer.realWorldAppearance}
              </p>
            </div>
          </>
        )}

        {activeTab === 'teori' && (
          <div className="space-y-4">
            <p className="text-sm font-medium leading-relaxed text-[#1F1B16]">
              {selectedLayer.summary}
            </p>
            <div className="space-y-2.5">
              {selectedLayer.theoryDetail.map((para, i) => (
                <p key={i} className="text-[13px] leading-relaxed text-[#5A5248]">
                  {para}
                </p>
              ))}
            </div>
            <div className="border-t border-[#1F1B16]/10 pt-3">
              <p className="text-xs font-semibold text-[#1F1B16] mb-2">
                Proses kunci
              </p>
              <ul className="space-y-1.5">
                {selectedLayer.keyProcesses.map((proc, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-[#5A5248]">
                    <span
                      style={{ backgroundColor: accent }}
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    />
                    <span>{proc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'data' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              {selectedLayer.metrics.map((m, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-[#1F1B16]/10 bg-[#F7F4EE]/70 p-3"
                >
                  <p className="text-xs text-[#6E655A]">{m.label}</p>
                  <p className="mt-1 font-mono-data text-sm font-semibold text-[#1F1B16]">
                    {m.value}
                  </p>
                  {m.note && (
                    <p className="mt-0.5 text-xs text-[#5A5248]">{m.note}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F1B16]">
                <MapPin className="h-3.5 w-3.5" style={{ color: accent }} />
                <span>Contoh nyata di Indonesia</span>
              </div>
              <p className="text-xs leading-relaxed text-[#5A5248]">
                {selectedLayer.indonesiaContext}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'topik' && module && (
          <div className="space-y-5">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#1F1B16]">
                Topik pendalaman {module.babLabel}
              </p>
              {module.deepTopics.map((topic) => (
                <details
                  key={topic.id}
                  className="group rounded-lg border border-[#1F1B16]/10 bg-[#F7F4EE]/55 open:bg-[#FFFFFF]"
                >
                  <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5 text-xs font-semibold text-[#1F1B16]">
                    <span className="truncate">{topic.title}</span>
                    <span className="shrink-0 text-xs font-normal text-[#6E655A]">
                      {topic.badge}
                    </span>
                  </summary>
                  <div className="space-y-2 border-t border-[#1F1B16]/8 px-3 py-2.5 text-xs text-[#5A5248]">
                    <p className="leading-relaxed">{topic.summary}</p>
                    <ul className="space-y-1">
                      {topic.bullets.map((b, idx) => (
                        <li key={idx} className="flex gap-1.5">
                          <span className="text-[#1F1B16]">·</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="rounded-md bg-[#F7F4EE] px-2.5 py-1.5 text-xs text-[#1F1B16]">
                      <strong>Indonesia:</strong> {topic.indonesiaExample}
                    </p>
                  </div>
                </details>
              ))}
            </div>

            {/* Compact Quick Self-Check Quiz */}
            {module.quickChecks.length > 0 && (
              <div className="space-y-2.5 border-t border-[#1F1B16]/10 pt-4">
                <p className="text-xs font-semibold text-[#1F1B16]">
                  Latihan singkat mandiri
                </p>
                {module.quickChecks.slice(0, 3).map((q, qIdx) => {
                  const chosen = quizChoices[q.id];
                  const answered = typeof chosen === 'number';
                  const correct = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="rounded-lg border border-[#1F1B16]/10 bg-[#F7F4EE]/60 p-3 space-y-2"
                    >
                      <p className="text-xs font-medium text-[#1F1B16] leading-snug">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="space-y-1">
                        {q.options.map((opt, optIdx) => {
                          const isPick = chosen === optIdx;
                          const isRight = optIdx === q.correctIndex;
                          let cls =
                            'border-[#1F1B16]/10 bg-[#FFFFFF] text-[#5A5248] hover:text-[#1F1B16]';
                          if (answered && isRight) {
                            cls = 'border-[#16A34A] bg-[#16A34A]/10 text-[#14532D] font-medium';
                          } else if (answered && isPick && !isRight) {
                            cls = 'border-[#DC2626] bg-[#DC2626]/10 text-[#7F1D1D]';
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() =>
                                setQuizChoices((prev) => ({ ...prev, [q.id]: optIdx }))
                              }
                              className={`w-full min-h-[44px] rounded-md border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <div className="flex items-start gap-1.5 text-xs text-[#5A5248] pt-1">
                          {correct ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#16A34A] mt-0.5" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 shrink-0 text-[#DC2626] mt-0.5" />
                          )}
                          <span>{q.explanation}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
