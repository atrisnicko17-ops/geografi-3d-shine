import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Film,
  Gamepad2,
  Library,
  Search,
  X,
} from 'lucide-react';
import type { AppViewId } from '../layout/ObservatorySidebar';
import { SUBJECT_META, type SubjectId } from '../../types/portal';
import { ALL_SPHERE_MODULES, EXTERNAL_REFERENCES } from '../../data';
import {
  ANTROPOLOGI_DIFF_FORMS,
  ANTROPOLOGI_GLOSSARY,
  ANTROPOLOGI_REFERENCES,
} from '../../data/antropologiData';
import {
  PKN_CITIZENSHIP_ENVIRONMENTS,
  PKN_GOTONG_ROYONG_PIN,
  PKN_REFERENCES,
} from '../../data/pknData';
import { LEARNING_VIDEOS } from '../../data/videosData';
import { getAllQuizGames, getSubjectFromSphereCategory } from '../../data/quizGamesData';

type SearchCategory = 'semua' | 'materi' | 'glosarium' | 'kuis' | 'video' | 'referensi';

interface SearchEntry {
  id: string;
  category: Exclude<SearchCategory, 'semua'>;
  subjectId: SubjectId;
  title: string;
  subtitle: string;
  keywords: string;
  view: AppViewId;
  subId?: string;
}

export interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectRoute: (view: AppViewId, subId?: string, subject?: SubjectId) => void;
}

const CATEGORY_TABS: Array<{ id: SearchCategory; label: string }> = [
  { id: 'semua', label: 'Semua' },
  { id: 'materi', label: 'Materi' },
  { id: 'glosarium', label: 'Glosarium' },
  { id: 'kuis', label: 'Kuis' },
  { id: 'video', label: 'Video' },
  { id: 'referensi', label: 'Referensi' },
];

function getCategoryIcon(category: SearchEntry['category']) {
  switch (category) {
    case 'materi':
      return Compass;
    case 'glosarium':
      return Library;
    case 'kuis':
      return Gamepad2;
    case 'video':
      return Film;
    case 'referensi':
      return BookOpen;
  }
}

function getCategoryLabel(category: SearchEntry['category']): string {
  switch (category) {
    case 'materi':
      return 'Materi';
    case 'glosarium':
      return 'Glosarium';
    case 'kuis':
      return 'Kuis';
    case 'video':
      return 'Video';
    case 'referensi':
      return 'Referensi';
  }
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  onSelectRoute,
}) => {
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory>('semua');
  const [activeIndex, setActiveIndex] = useState(0);

  const entries = useMemo<SearchEntry[]>(() => {
    const list: SearchEntry[] = [
      {
        id: 'mat-geo-overview',
        category: 'materi',
        subjectId: 'geografi',
        title: 'Bumi Utuh 3D · Observatorium Geosfer',
        subtitle: 'Eksplorasi bola Bumi 3D lintas Litosfer, Atmosfer, dan Hidrosfer',
        keywords: 'bumi 3d globe geosfer overview peta',
        view: 'overview',
      },
      {
        id: 'mat-ant-bab',
        category: 'materi',
        subjectId: 'antropologi',
        title: 'Antropologi Bab 2 & 3 · Diferensiasi & Stratifikasi Sosial',
        subtitle: 'Keberagaman ras, etnis, klan, agama, profesi, dan pelapisan sosial',
        keywords: 'antropologi diferensiasi stratifikasi mobilitas sosial papua sorong',
        view: 'ant-eksplorasi',
      },
      {
        id: 'mat-pkn-bab',
        category: 'materi',
        subjectId: 'pkn',
        title: 'Pendidikan Pancasila Bab 3 & 4 · Bhinneka Tunggal Ika & NKRI',
        subtitle: 'Gotong royong Nusantara, konstitusi, hak-kewajiban, dan bela negara',
        keywords: 'pkn pancasila bhinneka tunggal ika nkri gotong royong bela negara',
        view: 'pkn-eksplorasi',
      },
    ];

    // Geografi modules: chapters, layers, deepTopics, glossary
    for (const mod of ALL_SPHERE_MODULES) {
      list.push({
        id: `mat-geo-${mod.id}`,
        category: 'materi',
        subjectId: 'geografi',
        title: `${mod.babLabel} · ${mod.title}`,
        subtitle: mod.heroTagline,
        keywords: `${mod.babLabel} ${mod.title} ${mod.heroTagline}`,
        view: mod.id,
        subId: 'nyata',
      });

      for (const layer of mod.layers) {
        list.push({
          id: `mat-geo-layer-${mod.id}-${layer.id}`,
          category: 'materi',
          subjectId: 'geografi',
          title: `${layer.name} (${mod.babLabel})`,
          subtitle: layer.summary,
          keywords: `${layer.name} ${layer.subtitle} ${layer.indonesiaContext} ${layer.keyProcesses.join(' ')}`,
          view: mod.id,
          subId: 'teori',
        });
      }

      for (const topic of mod.deepTopics) {
        list.push({
          id: `mat-geo-topic-${mod.id}-${topic.id}`,
          category: 'materi',
          subjectId: 'geografi',
          title: topic.title,
          subtitle: `${mod.babLabel} · ${topic.summary}`,
          keywords: `${topic.title} ${topic.badge} ${topic.indonesiaExample}`,
          view: mod.id,
          subId: 'topik',
        });
      }

      for (const term of mod.glossary) {
        list.push({
          id: `glos-geo-${mod.id}-${term.term}`,
          category: 'glosarium',
          subjectId: 'geografi',
          title: term.term,
          subtitle: term.definition,
          keywords: `${term.term} ${term.definition} ${mod.title}`,
          view: mod.id,
          subId: 'teori',
        });
      }
    }

    // Antropologi forms & glossary
    for (const form of ANTROPOLOGI_DIFF_FORMS) {
      list.push({
        id: `mat-ant-${form.id}`,
        category: 'materi',
        subjectId: 'antropologi',
        title: form.title,
        subtitle: form.summary,
        keywords: `${form.title} ${form.basis} ${form.indonesiaExample} ${form.localSorongContext}`,
        view: 'ant-eksplorasi',
      });
    }

    for (const item of ANTROPOLOGI_GLOSSARY) {
      list.push({
        id: `glos-ant-${item.term}`,
        category: 'glosarium',
        subjectId: 'antropologi',
        title: item.term,
        subtitle: `${item.chapter} · ${item.definition}`,
        keywords: `${item.term} ${item.definition} ${item.example}`,
        view: 'ant-eksplorasi',
      });
    }

    // PKN traditions & citizenship
    for (const pin of PKN_GOTONG_ROYONG_PIN) {
      list.push({
        id: `mat-pkn-${pin.id}`,
        category: 'materi',
        subjectId: 'pkn',
        title: `${pin.name} (${pin.region})`,
        subtitle: pin.meaning,
        keywords: `${pin.name} ${pin.region} ${pin.meaning} ${pin.example} gotong royong`,
        view: 'pkn-eksplorasi',
      });
    }

    for (const env of PKN_CITIZENSHIP_ENVIRONMENTS) {
      list.push({
        id: `mat-pkn-env-${env.id}`,
        category: 'materi',
        subjectId: 'pkn',
        title: `Hak, Kewajiban & Bela Negara di ${env.environment}`,
        subtitle: env.belaNegaraExample,
        keywords: `${env.environment} ${env.constitutionRef} ${env.rights.join(' ')} ${env.obligations.join(' ')}`,
        view: 'pkn-eksplorasi',
      });
    }

    // Videos across all 3 subjects
    for (const vid of LEARNING_VIDEOS) {
      list.push({
        id: `vid-${vid.id}`,
        category: 'video',
        subjectId: vid.subjectId,
        title: `${vid.babLabel} · ${vid.title}`,
        subtitle: `${vid.duration} · ${vid.summary}`,
        keywords: `${vid.title} ${vid.babLabel} ${vid.keyTopics.join(' ')}`,
        view: 'video',
        subId: vid.id,
      });
    }

    // Quizzes across all 3 subjects
    for (const game of getAllQuizGames()) {
      const subjectId = getSubjectFromSphereCategory(game.sphere);
      list.push({
        id: `quiz-${game.id}`,
        category: 'kuis',
        subjectId,
        title: game.title,
        subtitle: `${game.difficulty} · ${game.questionCount} soal · ${game.subtitle}`,
        keywords: `${game.title} ${game.shortTitle} ${game.subtitle} ${game.description} ${game.sphere}`,
        view: 'kuis',
        subId: game.sphere,
      });
    }

    // References across all 3 subjects
    for (const ref of EXTERNAL_REFERENCES) {
      list.push({
        id: `ref-geo-${ref.id}`,
        category: 'referensi',
        subjectId: 'geografi',
        title: ref.title,
        subtitle: `${ref.sourceOrg} · ${ref.summary}`,
        keywords: `${ref.title} ${ref.sourceOrg} ${ref.type} ${ref.category} ${ref.summary}`,
        view: 'referensi',
        subId: ref.category,
      });
    }

    for (const ref of ANTROPOLOGI_REFERENCES) {
      list.push({
        id: `ref-ant-${ref.id}`,
        category: 'referensi',
        subjectId: 'antropologi',
        title: ref.title,
        subtitle: `${ref.publisher} · ${ref.description}`,
        keywords: `${ref.title} ${ref.publisher} ${ref.description}`,
        view: 'ant-referensi',
      });
    }

    for (const ref of PKN_REFERENCES) {
      list.push({
        id: `ref-pkn-${ref.id}`,
        category: 'referensi',
        subjectId: 'pkn',
        title: ref.title,
        subtitle: `${ref.publisher} · ${ref.description}`,
        keywords: `${ref.title} ${ref.publisher} ${ref.description}`,
        view: 'pkn-referensi',
      });
    }

    return list;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const pool = category === 'semua' ? entries : entries.filter((e) => e.category === category);

    if (tokens.length === 0) {
      return pool.slice(0, 24);
    }

    const scored: Array<{ entry: SearchEntry; score: number }> = [];
    for (const entry of pool) {
      const titleLower = entry.title.toLowerCase();
      const hay = `${titleLower} ${entry.subtitle.toLowerCase()} ${entry.keywords.toLowerCase()}`;
      if (!tokens.every((t) => hay.includes(t))) continue;

      let score = 1;
      if (titleLower.startsWith(q)) score += 6;
      else if (titleLower.includes(q)) score += 4;
      scored.push({ entry, score });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 30).map((s) => s.entry);
  }, [category, entries, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, category, open]);

  useEffect(() => {
    if (!open) return;
    const activeEl = itemRefs.current[activeIndex];
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 0);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;

  const selectEntry = (entry: SearchEntry) => {
    onSelectRoute(entry.view, entry.subId, entry.subjectId);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length === 0 ? 0 : (prev + 1) % filtered.length));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length === 0 ? 0 : (prev - 1 + filtered.length) % filtered.length
      );
      return;
    }
    if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      selectEntry(filtered[activeIndex]);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-[75] flex items-start justify-center p-3 pt-12 sm:p-6 sm:pt-16"
      onKeyDown={handleKeyDown}
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-panel-in relative z-10 flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--ui-border)] bg-[var(--ui-surface)] shadow-2xl"
      >
        <h2 id={titleId} className="sr-only">
          Pencarian cepat materi, glosarium, kuis, video, dan referensi
        </h2>

        {/* Search Input Row */}
        <div className="flex items-center gap-2 border-b border-[var(--ui-border)] px-3.5 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--ui-text-muted)]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari bab, istilah glosarium, kuis, video, atau referensi..."
            aria-label="Kata kunci pencarian"
            aria-activedescendant={filtered[activeIndex] ? `search-opt-${filtered[activeIndex].id}` : undefined}
            className="search-modal-input min-h-[44px] flex-1 bg-transparent text-sm text-[var(--ui-text)] placeholder:text-[var(--ui-text-muted)] focus:outline-none border-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Hapus kata kunci"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[var(--ui-text-muted)] hover:bg-[var(--ui-surface-muted)] hover:text-[var(--ui-text)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="flex min-h-[44px] sm:min-h-[36px] shrink-0 items-center justify-center rounded-lg border border-[var(--ui-border)] px-3 sm:px-2.5 text-xs font-medium text-[var(--ui-text-muted)] hover:bg-[var(--ui-surface-muted)] hover:text-[var(--ui-text)] cursor-pointer"
          >
            Esc
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter kategori pencarian"
          className="flex items-center gap-1.5 overflow-x-auto border-b border-[var(--ui-border)] px-3.5 py-2"
        >
          {CATEGORY_TABS.map((tab) => {
            const selected = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setCategory(tab.id)}
                className={`min-h-[44px] sm:min-h-[36px] shrink-0 rounded-lg px-3 text-xs font-medium transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#111827] text-white'
                    : 'border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] text-[var(--ui-text)] hover:opacity-90'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-[var(--ui-text)]">
                Tidak ada hasil untuk &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-[var(--ui-text-muted)]">
                Coba kata kunci lain seperti Litosfer, Sesar Sorong, Diferensiasi, Subak, atau Bela Negara.
              </p>
            </div>
          ) : (
            <ul role="listbox" aria-label="Hasil pencarian" className="space-y-1">
              {filtered.map((entry, idx) => {
                const Icon = getCategoryIcon(entry.category);
                const subjectMeta = SUBJECT_META[entry.subjectId];
                const isSelected = idx === activeIndex;
                return (
                  <li key={entry.id} id={`search-opt-${entry.id}`} role="option" aria-selected={isSelected}>
                    <button
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => selectEntry(entry)}
                      className={`flex w-full min-h-[48px] items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--ui-surface-muted)]'
                          : 'hover:bg-[var(--ui-surface-muted)]/70'
                      }`}
                    >
                      <span
                        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--ui-border)] bg-[var(--ui-surface)] text-[var(--ui-text)]"
                        aria-hidden="true"
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-sm font-medium text-[var(--ui-text)]">
                            {entry.title}
                          </span>
                          <span
                            className="inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium"
                            style={{
                              backgroundColor: `var(--subject-${entry.subjectId}-soft)`,
                              color: `var(--subject-${entry.subjectId})`,
                            }}
                          >
                            {subjectMeta.shortName}
                          </span>
                          <span className="rounded border border-[var(--ui-border)] px-1.5 py-0.5 text-xs text-[var(--ui-text-muted)]">
                            {getCategoryLabel(entry.category)}
                          </span>
                        </span>
                        <span className="mt-0.5 block line-clamp-1 text-xs text-[var(--ui-text-muted)]">
                          {entry.subtitle}
                        </span>
                      </span>
                      <ArrowRight
                        className="mt-2 h-4 w-4 shrink-0 text-[var(--ui-text-muted)]"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--ui-border)] px-3.5 py-2 text-xs text-[var(--ui-text-muted)]">
          <span>Gunakan panah atas/bawah &amp; Enter untuk langsung membuka</span>
          <span className="tabular-nums">{filtered.length} hasil</span>
        </div>
      </div>
    </div>
  );
};
