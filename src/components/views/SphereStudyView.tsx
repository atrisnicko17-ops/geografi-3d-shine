import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  XCircle,
} from 'lucide-react';
import type { SphereCurriculumModule } from '../../types/geosfer';
import { RealPhotoAnnotatedViewer } from '../ui/RealPhotoAnnotatedViewer';
import { TeachingFilesStrip } from '../ui/TeachingFilesStrip';

const ExplorePapuaMap = lazy(() => import('./ExplorePapuaMap'));
const SorongClimateChart = lazy(() => import('../ui/SorongClimateChart'));

export interface SphereStudyViewProps {
  module: SphereCurriculumModule;
  mode: 'teori' | 'data' | 'topik';
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const SphereStudyView: React.FC<SphereStudyViewProps> = ({ module, mode }) => {
  const [quizChoices, setQuizChoices] = useState<Record<string, number>>({});
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [activeTopicId, setActiveTopicId] = useState<string>(module.deepTopics[0]?.id ?? '');

  useEffect(() => {
    setActiveTopicId(module.deepTopics[0]?.id ?? '');
    setSelectedLetter(null);
    setGlossaryQuery('');
  }, [module.id, module.deepTopics]);

  const accent = '#0D6E6E';

  const activeTopicIndex = useMemo(() => {
    const idx = module.deepTopics.findIndex((t) => t.id === activeTopicId);
    return idx >= 0 ? idx : 0;
  }, [module.deepTopics, activeTopicId]);

  const activeTopic = module.deepTopics[activeTopicIndex] ?? null;

  const letterCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const g of module.glossary) {
      const ch = g.term.trim().charAt(0).toUpperCase();
      if (ch) counts[ch] = (counts[ch] ?? 0) + 1;
    }
    return counts;
  }, [module.glossary]);

  const groupedGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    const filtered = module.glossary
      .filter((g) => {
        if (selectedLetter) {
          const ch = g.term.trim().charAt(0).toUpperCase();
          if (ch !== selectedLetter) return false;
        }
        if (!q) return true;
        return g.term.toLowerCase().includes(q) || g.definition.toLowerCase().includes(q);
      })
      .sort((a, b) => a.term.localeCompare(b.term, 'id'));

    const groups: { letter: string; items: typeof filtered }[] = [];
    for (const item of filtered) {
      const letter = item.term.trim().charAt(0).toUpperCase() || '#';
      const last = groups[groups.length - 1];
      if (last && last.letter === letter) {
        last.items.push(item);
      } else {
        groups.push({ letter, items: [item] });
      }
    }
    return groups;
  }, [module.glossary, glossaryQuery, selectedLetter]);

  const totalFilteredGlossary = useMemo(
    () => groupedGlossary.reduce((sum, g) => sum + g.items.length, 0),
    [groupedGlossary]
  );

  if (mode === 'teori') {
    return (
      <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
        <div key={`${module.id}-teori`} className="animate-panel-in mx-auto max-w-[1160px] space-y-6 pb-8">
          {/* Cartographic Observatory Banner */}
          <header className="relative overflow-hidden rounded-2xl border border-[#E4E7EC] border-l-4 border-l-[#0D6E6E] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  style={{ color: accent, backgroundColor: `${accent}16` }}
                  className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  {module.babLabel} · Teori &amp; Proses
                </span>
                <span className="font-mono-data rounded-md border border-[#E4E7EC] bg-[#F7F8FA] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#4B5563]">
                  FASE E · KELAS H-X · GEOGRAFI
                </span>
              </div>
              <span className="font-mono-data text-[10px] tracking-wider text-[#6B7280]">
                0°52&apos;S 131°15&apos;E · OBSERVATORIUM GEOSFER
              </span>
            </div>
            <h2 className="mt-3 text-xl sm:text-2xl font-semibold tracking-tight text-[#111827]">
              {module.title}
            </h2>
            <p className="mt-1.5 text-sm text-[#4B5563] max-w-3xl leading-relaxed">
              {module.heroTagline}
            </p>
          </header>

          <TeachingFilesStrip chapterKey={module.id} />

          <div className="space-y-4">
            {module.layers.map((layer, idx) => (
              <article
                key={layer.id}
                className="editorial-card rounded-2xl border border-[#E4E7EC] bg-white p-5"
              >
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_380px] gap-5 items-start">
                  {/* Left column: theory explanation */}
                  <div className="min-w-0 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          style={{ backgroundColor: accent }}
                          className="flex h-7 w-8 shrink-0 items-center justify-center rounded-lg font-mono-data text-xs font-bold text-white shadow-xs"
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h3 className="text-base sm:text-lg font-semibold text-[#111827]">
                          {layer.name}
                        </h3>
                      </div>
                      <span className="font-mono-data text-xs text-[#6B7280] bg-[#F1F3F6] rounded-md px-2.5 py-1 border border-[#E4E7EC]">
                        {layer.rangeLabel}
                      </span>
                    </div>

                    <p className="text-sm font-medium text-[#111827]">{layer.summary}</p>
                    <div className="space-y-2">
                      {layer.theoryDetail.map((p, i) => (
                        <p key={i} className="text-sm leading-relaxed text-[#4B5563]">
                          {p}
                        </p>
                      ))}
                    </div>
                    <div className="pt-2 border-t border-[#E4E7EC] flex flex-wrap gap-1.5">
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
                  </div>

                  {/* Right column: real photograph & field appearance caption */}
                  <div className="min-w-0 space-y-2.5">
                    <RealPhotoAnnotatedViewer
                      visual={layer.realVisual}
                      accentColor={accent}
                      layerName={layer.name}
                      priority={idx < 2}
                    />
                    {layer.realWorldAppearance && (
                      <div className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] px-3 py-2.5">
                        <p className="text-[11px] font-semibold text-[#111827] mb-0.5">
                          Kenampakan Nyata di Lapangan
                        </p>
                        <p className="text-xs leading-relaxed text-[#4B5563]">
                          {layer.realWorldAppearance}
                        </p>
                      </div>
                    )}
                  </div>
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
          {/* Cartographic Observatory Banner */}
          <header className="relative overflow-hidden rounded-2xl border border-[#E4E7EC] border-l-4 border-l-[#0D6E6E] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  style={{ color: accent, backgroundColor: `${accent}16` }}
                  className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  {module.babLabel} · Data Fisis &amp; Observasi
                </span>
                <span className="font-mono-data rounded-md border border-[#E4E7EC] bg-[#F7F8FA] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#4B5563]">
                  FASE E · KELAS H-X · GEOGRAFI
                </span>
              </div>
              <span className="font-mono-data text-[10px] tracking-wider text-[#6B7280]">
                PAPUA BARAT DAYA · NUSANTARA
              </span>
            </div>
            <h2 className="mt-3 text-xl sm:text-2xl font-semibold tracking-tight text-[#111827]">
              Data Fisis, Foto Nyata &amp; Contoh Indonesia — {module.babLabel}
            </h2>
            <p className="mt-1.5 text-sm text-[#4B5563] max-w-3xl leading-relaxed">
              Seluruh metrik fisis, foto bukti kasat mata, dan studi kasus nyata termasuk Kota Sorong &amp; Papua Barat Daya.
            </p>
          </header>

          <section className="rounded-2xl border border-[#99F6E4] bg-[#F0FDFA] p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#115E59]">
              <MapPin className="h-4 w-4 shrink-0" />
              <span>Fokus Studi Kasus Lokal: Kota Sorong &amp; Papua Barat Daya</span>
            </div>
            <p className="text-xs sm:text-sm text-[#134E4A] leading-relaxed">
              {module.id === 'litosfer'
                ? 'Sesar Sorong merupakan sesar geser mengiri aktif (>1.000 km) yang memicu potensi gempa dangkal di Papua Barat Daya. Perhatikan juga contoh batuan karst Wayag/Piaynemo (Raja Ampat) dan sedimentasi lereng perbukitan Kota Sorong.'
                : module.id === 'atmosfer'
                  ? 'Kota Sorong beriklim hutan hujan tropis basah (Köppen Af) dengan kelembapan tinggi dan hujan sepanjang tahun akibat pasokan uap air Laut Banda & Pasifik. Prakiraan gelombang dan angin jalur Sorong–Waisai dipantau oleh BMKG Stasiun Meteorologi DEO Sorong.'
                  : 'DAS Sungai Remu di Kota Sorong memperlihatkan hubungan langsung hulu–hilir antara tutupan vegetasi perbukitan, drainase kota, dan genangan banjir. Di wilayah pesisir, Selat Sele–Raja Ampat menjadi kawasan mangrove dan zona neritik strategis ALKI III.'}
            </p>
          </section>

          <Suspense
            fallback={
              <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 text-center text-xs text-[#6B7280]">
                Memuat peta interaktif Papua Barat Daya...
              </div>
            }
          >
            <ExplorePapuaMap />
          </Suspense>

          {module.id === 'atmosfer' && (
            <Suspense
              fallback={
                <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 text-center text-xs text-[#6B7280]">
                  Memuat klimogram iklim Kota Sorong...
                </div>
              }
            >
              <SorongClimateChart />
            </Suspense>
          )}

          <TeachingFilesStrip chapterKey={module.id} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {module.layers.map((layer, idx) => (
              <article
                key={layer.id}
                className="editorial-card rounded-2xl border border-[#111827]/10 bg-[#FFFFFF] p-4 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      style={{ color: accent, backgroundColor: `${accent}14`, borderColor: `${accent}35` }}
                      className="flex h-7 w-8 shrink-0 items-center justify-center rounded-lg border font-mono-data text-xs font-bold"
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-[#111827]">{layer.name}</h3>
                      <p className="font-mono-data text-xs text-[#6B7280]">{layer.rangeLabel}</p>
                    </div>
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
                    <div key={i} className="rounded-lg border border-[#111827]/8 bg-[#F7F8FA] p-2.5">
                      <p className="text-[11px] text-[#6B7280]">{m.label}</p>
                      <p className="font-mono-data text-xs font-semibold text-[#111827] mt-0.5">
                        {m.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-[#F7F8FA] border border-[#111827]/8 p-3 text-xs text-[#4B5563]">
                  <div className="flex items-center gap-1.5 font-semibold text-[#111827] mb-1">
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
  const prevTopic = activeTopicIndex > 0 ? module.deepTopics[activeTopicIndex - 1] : null;
  const nextTopic =
    activeTopicIndex < module.deepTopics.length - 1
      ? module.deepTopics[activeTopicIndex + 1]
      : null;

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
      <div key={`${module.id}-topik`} className="animate-panel-in mx-auto max-w-[1160px] space-y-8 pb-8">
        {/* Cartographic Observatory Banner */}
        <header className="relative overflow-hidden rounded-2xl border border-[#E4E7EC] border-l-4 border-l-[#0D6E6E] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                style={{ color: accent, backgroundColor: `${accent}16` }}
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold"
              >
                <BookOpen className="h-3.5 w-3.5" />
                {module.babLabel} · Pendalaman &amp; Glosarium
              </span>
              <span className="font-mono-data rounded-md border border-[#E4E7EC] bg-[#F7F8FA] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#4B5563]">
                FASE E · KELAS H-X · GEOGRAFI
              </span>
            </div>
            <span className="font-mono-data text-[10px] tracking-wider text-[#6B7280]">
              MODE BACAAN PENUH · KURIKULUM MERDEKA
            </span>
          </div>
          <h2 className="mt-3 text-xl sm:text-2xl font-semibold tracking-tight text-[#111827]">
            Topik Pendalaman, Kuis Mandiri &amp; Glosarium — {module.babLabel}
          </h2>
          <p className="mt-1.5 text-sm text-[#4B5563] max-w-3xl leading-relaxed">
            Halaman fokus bacaan penuh (3D disembunyikan) agar siswa lebih nyaman mendalami materi Kelas H-X Fase E.
          </p>
        </header>

        <TeachingFilesStrip chapterKey={module.id} />

        {/* Pola 3: Panel Terbagi (Split-Pane Master–Detail) for Deep Topics */}
        {module.deepTopics.length > 0 && activeTopic && (
          <section className="space-y-3" aria-label="Topik Pendalaman">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-semibold text-[#111827]">
                Topik Pendalaman ({module.deepTopics.length})
              </h3>
              <span className="font-mono-data text-xs text-[#6B7280]">
                Topik {activeTopicIndex + 1} / {module.deepTopics.length}
              </span>
            </div>

            {/* Mobile/tablet compact pill switcher */}
            <div className="flex lg:hidden flex-wrap gap-1.5">
              {module.deepTopics.map((topic, idx) => {
                const isActive = topic.id === activeTopic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setActiveTopicId(topic.id)}
                    aria-pressed={isActive}
                    style={
                      isActive
                        ? { backgroundColor: accent, borderColor: accent, color: '#FFFFFF' }
                        : undefined
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'shadow-xs'
                        : 'border-[#E4E7EC] bg-white text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    <span className="font-mono-data opacity-80">{idx + 1}.</span>
                    <span className="truncate max-w-[220px]">{topic.title}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4 items-start">
              {/* Left master list (lg+) */}
              <nav
                aria-label="Daftar Topik Pendalaman"
                className="hidden lg:flex lg:flex-col rounded-2xl border border-[#E4E7EC] bg-white p-2 space-y-1"
              >
                {module.deepTopics.map((topic, idx) => {
                  const isActive = topic.id === activeTopic.id;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => setActiveTopicId(topic.id)}
                      aria-current={isActive ? 'true' : undefined}
                      style={
                        isActive
                          ? { backgroundColor: `${accent}14`, borderColor: accent }
                          : undefined
                      }
                      className={`w-full text-left rounded-xl border px-3 py-2.5 transition-colors cursor-pointer ${
                        isActive
                          ? ''
                          : 'border-transparent bg-transparent hover:bg-[#F7F8FA]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          style={isActive ? { color: accent } : undefined}
                          className={`text-[11px] font-semibold ${
                            isActive ? '' : 'text-[#6B7280]'
                          }`}
                        >
                          {idx + 1}. {topic.badge}
                        </span>
                        {isActive && (
                          <ChevronRight className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
                        )}
                      </div>
                      <p
                        className={`mt-0.5 text-xs leading-snug ${
                          isActive ? 'font-semibold text-[#111827]' : 'font-medium text-[#4B5563]'
                        }`}
                      >
                        {topic.title}
                      </p>
                    </button>
                  );
                })}
              </nav>

              {/* Right detail reading pane */}
              <article
                key={activeTopic.id}
                className="editorial-card min-w-0 rounded-2xl border border-[#E4E7EC] bg-white p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    style={{ color: accent, backgroundColor: `${accent}14` }}
                    className="inline-block rounded-md px-2.5 py-0.5 text-xs font-semibold"
                  >
                    {activeTopic.badge}
                  </span>
                  <span className="font-mono-data text-xs text-[#6B7280]">
                    {module.babLabel} · Topik {activeTopicIndex + 1}/{module.deepTopics.length}
                  </span>
                </div>

                <div>
                  <h4 className="text-lg sm:text-xl font-semibold text-[#111827]">
                    {activeTopic.title}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
                    {activeTopic.summary}
                  </p>
                </div>

                <div className="space-y-2 border-t border-[#E4E7EC] pt-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                    Poin Utama Materi
                  </p>
                  <ul className="space-y-2 text-sm text-[#4B5563]">
                    {activeTopic.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2 leading-relaxed">
                        <span
                          style={{ backgroundColor: accent }}
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-[#F7F8FA] px-4 py-3 text-xs sm:text-sm text-[#111827] border border-[#E4E7EC]">
                  <div className="flex items-center gap-1.5 font-semibold text-[#111827] mb-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
                    <span>Konteks Nyata Indonesia &amp; Papua Barat Daya</span>
                  </div>
                  <p className="leading-relaxed text-[#4B5563]">{activeTopic.indonesiaExample}</p>
                </div>

                {/* Next / Prev topic navigation */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E7EC] pt-3.5">
                  <button
                    type="button"
                    onClick={() => prevTopic && setActiveTopicId(prevTopic.id)}
                    disabled={!prevTopic}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-3 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#F1F3F6] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>{prevTopic ? prevTopic.title : 'Topik Pertama'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => nextTopic && setActiveTopicId(nextTopic.id)}
                    disabled={!nextTopic}
                    style={
                      nextTopic
                        ? { backgroundColor: accent, borderColor: accent, color: '#FFFFFF' }
                        : undefined
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E7EC] px-3 py-1.5 text-xs font-medium text-[#111827] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span>{nextTopic ? `Berikutnya: ${nextTopic.title}` : 'Topik Terakhir'}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            </div>
          </section>
        )}

        {/* Interactive Self-Check Quiz */}
        <section className="space-y-3">
          <h3 className="text-lg font-semibold text-[#111827]">Latihan Uji Pemahaman Mandiri</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {module.quickChecks.map((q, qIdx) => {
              const chosen = quizChoices[q.id];
              const answered = typeof chosen === 'number';
              const correct = chosen === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[#E4E7EC] bg-white p-4 space-y-3"
                >
                  <p className="text-sm font-semibold text-[#111827] leading-snug">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      const isPick = chosen === optIdx;
                      const isRight = optIdx === q.correctIndex;
                      let cls = 'border-[#E4E7EC] bg-[#F7F8FA] text-[#111827] hover:bg-[#F1F3F6]';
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
                    <div className="flex items-start gap-2 rounded-lg bg-[#F7F8FA] p-2.5 text-xs text-[#4B5563]">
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

        {/* Pola 1: Daftar A–Z + Pencarian for Glossary */}
        <section className="space-y-3" aria-label="Glosarium A sampai Z">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h3 className="text-lg font-semibold text-[#111827]">
                Glosarium {module.babLabel}
              </h3>
              <p className="text-xs text-[#6B7280]">
                Menampilkan {totalFilteredGlossary} dari {module.glossary.length} istilah · urut A–Z
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
              <input
                type="search"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder="Cari istilah atau definisi..."
                className="h-9 w-full rounded-lg border border-[#E4E7EC] bg-white pl-8 pr-3 text-xs text-[#111827] placeholder:text-[#6B7280]"
              />
            </div>
          </div>

          {/* Clickable A–Z Alphabet Index Bar */}
          <div
            role="group"
            aria-label="Indeks alfabet glosarium"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E4E7EC] bg-white p-2"
          >
            <button
              type="button"
              onClick={() => setSelectedLetter(null)}
              aria-pressed={selectedLetter === null}
              style={
                selectedLetter === null
                  ? { backgroundColor: accent, borderColor: accent, color: '#FFFFFF' }
                  : undefined
              }
              className={`h-7 rounded-md border px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedLetter === null
                  ? ''
                  : 'border-[#E4E7EC] bg-[#F7F8FA] text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              Semua
            </button>
            {ALPHABET.map((letter) => {
              const count = letterCounts[letter] ?? 0;
              const isSelected = selectedLetter === letter;
              const disabled = count === 0;
              return (
                <button
                  key={letter}
                  type="button"
                  disabled={disabled}
                  onClick={() => setSelectedLetter(isSelected ? null : letter)}
                  aria-pressed={isSelected}
                  title={count > 0 ? `${count} istilah berawalan ${letter}` : `Tidak ada istilah berawalan ${letter}`}
                  style={
                    isSelected
                      ? { backgroundColor: accent, borderColor: accent, color: '#FFFFFF' }
                      : undefined
                  }
                  className={`flex h-7 w-7 items-center justify-center rounded-md border font-mono-data text-xs font-semibold transition-colors ${
                    disabled
                      ? 'border-transparent bg-transparent text-[#6B7280] opacity-30 cursor-not-allowed'
                      : isSelected
                        ? 'cursor-pointer'
                        : 'border-transparent bg-[#F7F8FA] text-[#111827] hover:border-[#E4E7EC] cursor-pointer'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>

          {/* Alphabetically Grouped Scannable Rows */}
          {groupedGlossary.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 text-center space-y-2">
              <p className="text-sm font-medium text-[#111827]">
                Tidak ada istilah yang cocok.
              </p>
              <button
                type="button"
                onClick={() => {
                  setGlossaryQuery('');
                  setSelectedLetter(null);
                }}
                style={{ color: accent }}
                className="text-xs font-semibold hover:underline cursor-pointer"
              >
                Tampilkan semua istilah
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E4E7EC] bg-white divide-y divide-[#E4E7EC] overflow-hidden">
              {groupedGlossary.map((group) => (
                <div key={group.letter}>
                  <div className="flex items-center justify-between bg-[#F7F8FA] px-4 py-1.5 border-b border-[#E4E7EC]">
                    <span
                      style={{ color: accent }}
                      className="font-mono-data text-xs font-bold"
                    >
                      {group.letter}
                    </span>
                    <span className="font-mono-data text-[11px] text-[#6B7280]">
                      {group.items.length} istilah
                    </span>
                  </div>
                  <dl className="divide-y divide-[#E4E7EC]">
                    {group.items.map((g) => (
                      <div
                        key={g.term}
                        className="px-4 py-2.5 text-xs sm:text-sm leading-relaxed"
                      >
                        <dt className="inline font-semibold text-[#111827]">{g.term}</dt>
                        <span className="mx-1.5 text-[#6B7280]">—</span>
                        <dd className="inline text-[#4B5563]">{g.definition}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
