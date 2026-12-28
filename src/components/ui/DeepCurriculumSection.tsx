import React, { useEffect, useMemo, useState } from 'react';
import {
  Target,
  Search,
  MapPin,
  CheckCircle2,
  XCircle,
  RotateCcw,
  BookMarked,
  HelpCircle,
  Layers,
} from 'lucide-react';
import type { DeepTopicCard, SphereCurriculumModule } from '../../types/geosfer';
import { RealPhotoAnnotatedViewer } from './RealPhotoAnnotatedViewer';

export interface DeepCurriculumSectionProps {
  module: SphereCurriculumModule;
}

export const DeepCurriculumSection: React.FC<DeepCurriculumSectionProps> = ({
  module,
}) => {
  const [topicQuery, setTopicQuery] = useState<string>('');
  const [activeBadge, setActiveBadge] = useState<string>('ALL');
  const [glossaryQuery, setGlossaryQuery] = useState<string>('');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  // Reset filter pencarian saat berpindah Bab (Litosfer <-> Atmosfer <-> Hidrosfer)
  useEffect(() => {
    setTopicQuery('');
    setActiveBadge('ALL');
    setGlossaryQuery('');
  }, [module.id]);

  const badgeCategories = useMemo(() => {
    const unique = Array.from(
      new Set(module.deepTopics.map((item) => item.badge.trim()).filter(Boolean))
    );
    return unique;
  }, [module.deepTopics]);

  const filteredTopics = useMemo(() => {
    const q = topicQuery.trim().toLowerCase();
    return module.deepTopics.filter((topic) => {
      const matchesBadge = activeBadge === 'ALL' || topic.badge === activeBadge;
      if (!matchesBadge) {
        return false;
      }
      if (!q) {
        return true;
      }
      const haystack = [
        topic.title,
        topic.badge,
        topic.summary,
        topic.indonesiaExample,
        ...topic.bullets,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [module.deepTopics, activeBadge, topicQuery]);

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) {
      return module.glossary;
    }
    return module.glossary.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q)
    );
  }, [module.glossary, glossaryQuery]);

  const answeredCount = module.quickChecks.filter(
    (q) => typeof selectedAnswers[q.id] === 'number'
  ).length;

  const correctCount = module.quickChecks.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;

  const handleResetModuleQuiz = () => {
    setSelectedAnswers((prev) => {
      const next = { ...prev };
      for (const q of module.quickChecks) {
        delete next[q.id];
      }
      return next;
    });
  };

  const renderTopicVisual = (topic: DeepTopicCard) => {
    if (!topic.realImageUrl) {
      return null;
    }
    return (
      <div className="mt-4">
        <RealPhotoAnnotatedViewer
          visual={{
            imageUrl: topic.realImageUrl,
            caption: topic.realImageCaption ?? topic.title,
            credit: 'Dokumentasi Referensi Geosfer',
            observationGuide:
              'Perbesar dan geser foto untuk mengamati keterkaitan bentuk nyata di lapangan dengan konsep materi.',
            callouts: topic.imageCallouts ?? [],
          }}
          accentColor={module.accentHex}
          layerName={topic.title}
        />
      </div>
    );
  };

  return (
    <section
      aria-labelledby={`curriculum-heading-${module.id}`}
      className="mx-auto max-w-[1440px] space-y-12 px-4 py-12 sm:px-6"
    >
      {/* 1. Header Bab & Tujuan Pembelajaran Fase E */}
      <div className="overflow-hidden rounded-2xl border border-[#1D334A] bg-[#0E1A26]">
        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12 lg:p-8">
          <div className="space-y-3 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-md border border-[#1D334A] bg-[#071018] px-3 py-1 text-xs font-semibold text-[#EEF5FA]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: module.accentHex }}
                aria-hidden="true"
              />
              <span>{module.babLabel} · Kurikulum Merdeka Fase E</span>
            </div>

            <h2
              id={`curriculum-heading-${module.id}`}
              className="font-display text-2xl font-bold tracking-tight text-[#EEF5FA] sm:text-3xl"
            >
              {module.title}
            </h2>

            <p className="max-w-[65ch] text-sm leading-relaxed text-[#9EB5C9] sm:text-base">
              {module.heroTagline}
            </p>
          </div>

          <div className="rounded-xl border border-[#1D334A] bg-[#071018]/80 p-5 lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <Target
                className="h-5 w-5 shrink-0"
                style={{ color: module.accentHex }}
                aria-hidden="true"
              />
              <h3 className="font-display text-base font-semibold text-[#EEF5FA]">
                Tujuan Pembelajaran Kelas 10
              </h3>
            </div>

            <ol className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {module.learningObjectives.map((objective, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-lg border border-[#1D334A]/80 bg-[#0E1A26]/90 p-3 text-sm leading-relaxed text-[#EEF5FA]/95"
                >
                  <span
                    style={{
                      borderColor: module.accentHex,
                      color: module.accentHex,
                    }}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border bg-[#071018] font-display text-xs font-bold tabular-nums"
                  >
                    {idx + 1}
                  </span>
                  <span>{objective}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* 2. Katalog Topik Mendalam */}
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 border-b border-[#1D334A] pb-4 lg:flex-row lg:items-end">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Layers
                className="h-5 w-5"
                style={{ color: module.accentHex }}
                aria-hidden="true"
              />
              <h3 className="font-display text-xl font-bold text-[#EEF5FA]">
                Eksplorasi Materi Mendalam
              </h3>
            </div>
            <p className="text-sm text-[#9EB5C9]">
              Pelajari konsep inti, mekanisme fisis, dan contoh nyatanya pada
              bentang alam Indonesia.
            </p>
          </div>

          {/* Pencarian Topik Cepat */}
          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9EB5C9]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={topicQuery}
              onChange={(e) => setTopicQuery(e.target.value)}
              placeholder={`Cari konsep di ${module.babLabel}...`}
              aria-label="Cari topik materi mendalam"
              className="min-h-[44px] w-full rounded-xl border border-[#1D334A] bg-[#0E1A26] py-2.5 pr-4 pl-10 text-sm text-[#EEF5FA] placeholder-[#9EB5C9]/75 transition-colors focus:border-[#38BDF8] focus:outline-none"
            />
          </div>
        </div>

        {/* Filter Kategori Badge */}
        {badgeCategories.length > 1 && (
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter kategori topik"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeBadge === 'ALL'}
              onClick={() => setActiveBadge('ALL')}
              style={
                activeBadge === 'ALL'
                  ? { borderColor: module.accentHex }
                  : undefined
              }
              className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] sm:text-sm ${
                activeBadge === 'ALL'
                  ? 'bg-[#132334] text-[#EEF5FA]'
                  : 'border-[#1D334A] bg-[#0E1A26] text-[#9EB5C9] hover:bg-[#132334]/60 hover:text-[#EEF5FA]'
              }`}
            >
              Semua Topik ({module.deepTopics.length})
            </button>

            {badgeCategories.map((badge) => {
              const isSelected = activeBadge === badge;
              return (
                <button
                  key={badge}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveBadge(badge)}
                  style={
                    isSelected ? { borderColor: module.accentHex } : undefined
                  }
                  className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] sm:text-sm ${
                    isSelected
                      ? 'bg-[#132334] text-[#EEF5FA]'
                      : 'border-[#1D334A] bg-[#0E1A26] text-[#9EB5C9] hover:bg-[#132334]/60 hover:text-[#EEF5FA]'
                  }`}
                >
                  {badge}
                </button>
              );
            })}
          </div>
        )}

        {/* Daftar Kartu Topik Mendalam */}
        {filteredTopics.length === 0 ? (
          <div className="rounded-2xl border border-[#1D334A] bg-[#0E1A26] p-8 text-center">
            <p className="font-display text-base font-semibold text-[#EEF5FA]">
              Tidak ada topik yang cocok dengan kata kunci &ldquo;{topicQuery}&rdquo;
            </p>
            <p className="mt-1 text-sm text-[#9EB5C9]">
              Gunakan istilah geografi lain atau tampilkan kembali seluruh topik
              pada bab ini.
            </p>
            <button
              type="button"
              onClick={() => {
                setTopicQuery('');
                setActiveBadge('ALL');
              }}
              className="mt-4 min-h-[44px] rounded-lg border border-[#1D334A] bg-[#132334] px-4 py-2 text-sm font-semibold text-[#EEF5FA] hover:border-[#38BDF8]"
            >
              Tampilkan Semua Topik
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredTopics.map((topic) => (
              <article
                key={topic.id}
                className="flex flex-col justify-between rounded-2xl border border-[#1D334A] bg-[#0E1A26] p-5 sm:p-6"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{
                        borderColor: `${module.accentHex}66`,
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md border bg-[#071018] px-2.5 py-1 text-xs font-medium text-[#EEF5FA]"
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: module.accentHex }}
                        aria-hidden="true"
                      />
                      <span>{topic.badge}</span>
                    </span>
                  </div>

                  <h4 className="font-display text-lg font-bold text-[#EEF5FA] sm:text-xl">
                    {topic.title}
                  </h4>

                  <p className="text-sm leading-relaxed text-[#9EB5C9]">
                    {topic.summary}
                  </p>

                  {/* Poin Konsep Inti */}
                  <ul className="space-y-2 border-t border-[#1D334A]/80 pt-3">
                    {topic.bullets.map((bullet, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#EEF5FA]/95"
                      >
                        <span
                          style={{ backgroundColor: module.accentHex }}
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  {renderTopicVisual(topic)}
                </div>

                {/* Contoh Nyata di Indonesia */}
                <div
                  style={{ borderLeftColor: module.accentHex }}
                  className="mt-5 rounded-r-xl border border-[#1D334A] border-l-4 bg-[#132334]/80 p-3.5"
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#EEF5FA]">
                    <MapPin
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: module.accentHex }}
                      aria-hidden="true"
                    />
                    <span>Studi Kasus Nyata di Indonesia</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#9EB5C9] sm:text-sm">
                    {topic.indonesiaExample}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* 3. Latihan Uji Pemahaman Mandiri (Berbeda dari Portal Tugas Resmi Guru) */}
      {module.quickChecks.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-[#1D334A] bg-[#0E1A26]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1D334A] bg-[#071018]/80 px-5 py-4 sm:px-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <HelpCircle
                  className="h-5 w-5"
                  style={{ color: module.accentHex }}
                  aria-hidden="true"
                />
                <h3 className="font-display text-lg font-bold text-[#EEF5FA] sm:text-xl">
                  Uji Pemahaman Mandiri · {module.babLabel}
                </h3>
              </div>
              <p className="text-xs text-[#9EB5C9] sm:text-sm">
                Latihan pemanasan dengan pembahasan ilmiah instan sebelum Guru
                membuka Portal Misi &amp; Tugas resmi.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="rounded-lg border border-[#1D334A] bg-[#0E1A26] px-3 py-2 font-display text-xs font-semibold tabular-nums text-[#EEF5FA] sm:text-sm">
                Skor Mandiri: {correctCount} / {module.quickChecks.length}
                {answeredCount > 0 ? ` (${answeredCount} dijawab)` : ''}
              </div>

              {answeredCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetModuleQuiz}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1D334A] bg-[#132334] px-3.5 py-2 text-xs font-semibold text-[#EEF5FA] transition-colors hover:border-[#38BDF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ulangi Latihan</span>
                </button>
              )}
            </div>
          </div>

          <div className="divide-y divide-[#1D334A]">
            {module.quickChecks.map((item, qIndex) => {
              const chosenIndex = selectedAnswers[item.id];
              const hasAnswered = typeof chosenIndex === 'number';
              const isCorrect = hasAnswered && chosenIndex === item.correctIndex;

              return (
                <div key={item.id} className="space-y-4 p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    <span
                      style={{
                        borderColor: module.accentHex,
                        color: module.accentHex,
                      }}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border bg-[#071018] font-display text-xs font-bold tabular-nums"
                    >
                      {qIndex + 1}
                    </span>
                    <p className="max-w-[75ch] text-sm font-medium leading-relaxed text-[#EEF5FA] sm:text-base">
                      {item.question}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 pl-0 sm:pl-10">
                    {item.options.map((optionText, optIndex) => {
                      const optionLetter = String.fromCharCode(65 + optIndex);
                      const isThisChosen = chosenIndex === optIndex;
                      const isThisCorrectOption = optIndex === item.correctIndex;

                      let optionStyle =
                        'border-[#1D334A] bg-[#071018]/75 text-[#EEF5FA] hover:border-[#2C4C6E] hover:bg-[#132334]/70';

                      if (hasAnswered) {
                        if (isThisCorrectOption) {
                          optionStyle =
                            'border-[#14B8A6] bg-[#14B8A6]/15 text-[#EEF5FA]';
                        } else if (isThisChosen) {
                          optionStyle =
                            'border-[#E06D3B] bg-[#E06D3B]/15 text-[#EEF5FA]';
                        } else {
                          optionStyle =
                            'border-[#1D334A]/60 bg-[#071018]/40 text-[#9EB5C9]';
                        }
                      }

                      return (
                        <button
                          key={optIndex}
                          type="button"
                          onClick={() =>
                            setSelectedAnswers((prev) => ({
                              ...prev,
                              [item.id]: optIndex,
                            }))
                          }
                          aria-pressed={isThisChosen}
                          className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] ${optionStyle}`}
                        >
                          <span className="flex items-start gap-3">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#1D334A] bg-[#0E1A26] font-display text-xs font-bold text-[#EEF5FA]">
                              {optionLetter}
                            </span>
                            <span className="leading-relaxed">{optionText}</span>
                          </span>

                          {hasAnswered && isThisCorrectOption && (
                            <CheckCircle2
                              className="h-5 w-5 shrink-0 text-[#2DD4BF]"
                              aria-label="Jawaban tepat"
                            />
                          )}
                          {hasAnswered && isThisChosen && !isThisCorrectOption && (
                            <XCircle
                              className="h-5 w-5 shrink-0 text-[#F29A72]"
                              aria-label="Jawaban kurang tepat"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Pembahasan Ilmiah Instan */}
                  {hasAnswered && (
                    <div className="pl-0 sm:pl-10">
                      <div
                        className={`rounded-xl border p-4 text-sm leading-relaxed ${
                          isCorrect
                            ? 'border-[#14B8A6]/60 bg-[#132334] text-[#EEF5FA]'
                            : 'border-[#E06D3B]/60 bg-[#132334] text-[#EEF5FA]'
                        }`}
                      >
                        <p className="font-display text-xs font-bold">
                          {isCorrect
                            ? 'Tepat — Analisis Ilmiah:'
                            : `Belum Tepat — Kunci Jawaban (${String.fromCharCode(
                                65 + item.correctIndex
                              )}):`}
                        </p>
                        <p className="mt-1 text-sm text-[#9EB5C9]">
                          {item.explanation}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Glosarium Istilah Penting Geosfer */}
      <div className="overflow-hidden rounded-2xl border border-[#1D334A] bg-[#0E1A26] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#1D334A] pb-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BookMarked
                className="h-5 w-5"
                style={{ color: module.accentHex }}
                aria-hidden="true"
              />
              <h3 className="font-display text-lg font-bold text-[#EEF5FA] sm:text-xl">
                Glosarium Istilah {module.babLabel}
              </h3>
            </div>
            <p className="text-xs text-[#9EB5C9] sm:text-sm">
              Kamus ringkas terminologi ilmiah Geografi Fase E ({module.glossary.length} istilah).
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9EB5C9]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
              placeholder="Cari istilah glosarium..."
              aria-label="Cari istilah glosarium"
              className="min-h-[44px] w-full rounded-xl border border-[#1D334A] bg-[#071018] py-2.5 pr-4 pl-10 text-sm text-[#EEF5FA] placeholder-[#9EB5C9]/75 transition-colors focus:border-[#38BDF8] focus:outline-none"
            />
          </div>
        </div>

        {filteredGlossary.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm font-medium text-[#EEF5FA]">
              Istilah &ldquo;{glossaryQuery}&rdquo; tidak ditemukan pada glosarium bab ini.
            </p>
            <button
              type="button"
              onClick={() => setGlossaryQuery('')}
              className="mt-3 min-h-[44px] rounded-lg border border-[#1D334A] bg-[#132334] px-4 py-2 text-xs font-semibold text-[#EEF5FA] hover:border-[#38BDF8]"
            >
              Reset Pencarian Istilah
            </button>
          </div>
        ) : (
          <dl className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredGlossary.map((item) => (
              <div
                key={item.term}
                className="rounded-xl border border-[#1D334A] bg-[#071018]/75 p-4"
              >
                <dt className="font-display text-sm font-bold text-[#EEF5FA] sm:text-base">
                  {item.term}
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-[#9EB5C9]">
                  {item.definition}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
};

export default DeepCurriculumSection;
