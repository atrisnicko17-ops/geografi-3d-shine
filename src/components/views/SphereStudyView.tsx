import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  MapPin,
  Search,
  XCircle,
} from 'lucide-react';
import type { SphereCurriculumModule } from '../../types/geosfer';
import { RealPhotoAnnotatedViewer } from '../ui/RealPhotoAnnotatedViewer';

export interface SphereStudyViewProps {
  module: SphereCurriculumModule;
  mode: 'teori' | 'data' | 'topik';
}

export const SphereStudyView: React.FC<SphereStudyViewProps> = ({ module, mode }) => {
  const [quizChoices, setQuizChoices] = useState<Record<string, number>>({});
  const [glossaryQuery, setGlossaryQuery] = useState('');

  const accent = module.accentHex || '#C84B31';

  const filteredGlossary = module.glossary.filter((g) => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return true;
    return g.term.toLowerCase().includes(q) || g.definition.toLowerCase().includes(q);
  });

  if (mode === 'teori') {
    return (
      <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
        <div key={`${module.id}-teori`} className="animate-panel-in mx-auto max-w-[1160px] space-y-6 pb-8">
          <div className="border-b border-[#1F1B16]/10 pb-4">
            <span
              style={{ color: accent, backgroundColor: `${accent}16` }}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {module.babLabel} · Teori &amp; Proses
            </span>
            <h2 className="mt-2 text-xl sm:text-2xl font-semibold text-[#1F1B16]">
              {module.title}
            </h2>
            <p className="mt-1 text-sm text-[#5A5248] max-w-3xl">{module.heroTagline}</p>
          </div>

          <div className="space-y-4">
            {module.layers.map((layer, idx) => (
              <article
                key={layer.id}
                className="rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      style={{ backgroundColor: accent }}
                      className="flex h-7 w-7 items-center justify-center rounded-lg font-mono-data text-xs font-semibold text-white"
                    >
                      {idx + 1}
                    </span>
                    <h3 className="text-base sm:text-lg font-semibold text-[#1F1B16]">
                      {layer.name}
                    </h3>
                  </div>
                  <span className="font-mono-data text-xs text-[#6E655A] bg-[#ECEEE8] rounded-md px-2.5 py-1">
                    {layer.rangeLabel}
                  </span>
                </div>

                <p className="text-sm font-medium text-[#1F1B16]">{layer.summary}</p>
                <div className="space-y-2">
                  {layer.theoryDetail.map((p, i) => (
                    <p key={i} className="text-sm leading-relaxed text-[#5A5248]">
                      {p}
                    </p>
                  ))}
                </div>
                <div className="pt-2 border-t border-[#1F1B16]/8 flex flex-wrap gap-1.5">
                  {layer.keyProcesses.map((proc, i) => (
                    <span
                      key={i}
                      style={{ color: accent, backgroundColor: `${accent}12` }}
                      className="rounded-md px-2.5 py-1 text-xs font-medium"
                    >
                      {proc}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'data') {
    return (
      <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
        <div key={`${module.id}-data`} className="animate-panel-in mx-auto max-w-[1200px] space-y-6 pb-8">
          <div className="border-b border-[#1F1B16]/10 pb-4">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#1F1B16]">
              Data Fisis, Foto Nyata &amp; Contoh Indonesia — {module.babLabel}
            </h2>
            <p className="mt-1 text-sm text-[#5A5248]">
              Seluruh metrik fisis, foto bukti kasat mata, dan studi kasus nyata di Nusantara tanpa tampilan 3D.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {module.layers.map((layer) => (
              <article
                key={layer.id}
                className="rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[#1F1B16]">{layer.name}</h3>
                    <p className="text-xs text-[#6E655A]">{layer.rangeLabel}</p>
                  </div>
                </div>

                <RealPhotoAnnotatedViewer
                  visual={layer.realVisual}
                  accentColor={accent}
                  layerName={layer.name}
                  priority
                />

                <div className="grid grid-cols-2 gap-2">
                  {layer.metrics.map((m, i) => (
                    <div key={i} className="rounded-lg border border-[#1F1B16]/8 bg-[#F6F7F2] p-2.5">
                      <p className="text-[11px] text-[#6E655A]">{m.label}</p>
                      <p className="font-mono-data text-xs font-semibold text-[#1F1B16] mt-0.5">
                        {m.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-[#F6F7F2] border border-[#1F1B16]/8 p-3 text-xs text-[#5A5248]">
                  <div className="flex items-center gap-1.5 font-semibold text-[#1F1B16] mb-1">
                    <MapPin className="h-3.5 w-3.5" style={{ color: accent }} />
                    <span>Contoh Nyata Indonesia</span>
                  </div>
                  <p className="leading-relaxed">{layer.indonesiaContext}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // mode === 'topik'
  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
      <div key={`${module.id}-topik`} className="animate-panel-in mx-auto max-w-[1160px] space-y-8 pb-8">
        <div className="border-b border-[#1F1B16]/10 pb-4">
          <h2 className="text-xl sm:text-2xl font-semibold text-[#1F1B16]">
            Topik Pendalaman, Kuis Mandiri &amp; Glosarium — {module.babLabel}
          </h2>
          <p className="mt-1 text-sm text-[#5A5248]">
            Halaman fokus bacaan penuh (3D disembunyikan) agar siswa lebih nyaman mendalami materi Kelas 10 Fase E.
          </p>
        </div>

        {/* Deep Topics Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {module.deepTopics.map((topic) => (
            <article
              key={topic.id}
              className="interactive-card rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 space-y-3"
            >
              <span
                style={{ color: accent, backgroundColor: `${accent}14` }}
                className="inline-block rounded-md px-2.5 py-0.5 text-[11px] font-semibold"
              >
                {topic.badge}
              </span>
              <h3 className="text-base font-semibold text-[#1F1B16]">{topic.title}</h3>
              <p className="text-xs leading-relaxed text-[#5A5248]">{topic.summary}</p>
              <ul className="space-y-1 text-xs text-[#5A5248]">
                {topic.bullets.map((b, i) => (
                  <li key={i} className="flex gap-1.5">
                    <span style={{ color: accent }}>•</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <p className="rounded-lg bg-[#F6F7F2] px-3 py-2 text-xs text-[#1F1B16] border border-[#1F1B16]/8">
                <strong>Indonesia:</strong> {topic.indonesiaExample}
              </p>
            </article>
          ))}
        </section>

        {/* Interactive Self-Check Quiz */}
        <section className="space-y-3">
          <h3 className="text-lg font-semibold text-[#1F1B16]">Latihan Uji Pemahaman Mandiri</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {module.quickChecks.map((q, qIdx) => {
              const chosen = quizChoices[q.id];
              const answered = typeof chosen === 'number';
              const correct = chosen === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4 space-y-3"
                >
                  <p className="text-sm font-semibold text-[#1F1B16] leading-snug">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      const isPick = chosen === optIdx;
                      const isRight = optIdx === q.correctIndex;
                      let cls = 'border-[#1F1B16]/12 bg-[#F6F7F2] text-[#1F1B16] hover:bg-[#ECEEE8]';
                      if (answered && isRight) {
                        cls = 'border-[#16A34A] bg-[#16A34A]/12 text-[#14532D] font-semibold';
                      } else if (answered && isPick && !isRight) {
                        cls = 'border-[#DC2626] bg-[#DC2626]/12 text-[#7F1D1D]';
                      }
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => setQuizChoices((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {answered && (
                    <div className="flex items-start gap-2 rounded-lg bg-[#F6F7F2] p-2.5 text-xs text-[#5A5248]">
                      {correct ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A34A]" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                      )}
                      <span>{q.explanation}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Searchable Glossary */}
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h3 className="text-lg font-semibold text-[#1F1B16]">Glosarium {module.babLabel}</h3>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E655A]" />
              <input
                type="search"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder="Cari istilah..."
                className="h-9 w-full rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] pl-8 pr-3 text-xs text-[#1F1B16]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredGlossary.map((g) => (
              <div key={g.term} className="rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-3.5">
                <dt className="text-xs font-semibold text-[#1F1B16]">{g.term}</dt>
                <dd className="mt-1 text-xs leading-relaxed text-[#5A5248]">{g.definition}</dd>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
