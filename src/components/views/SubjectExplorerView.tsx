import React, { Suspense, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import {
  ANTROPOLOGI_CULTURAL_GALLERY,
  ANTROPOLOGI_DIFF_FORMS,
  ANTROPOLOGI_ETHICS_GUIDE,
  ANTROPOLOGI_FACTS,
  ANTROPOLOGI_GLOSSARY,
  ANTROPOLOGI_HISTORY_TIMELINE,
  ANTROPOLOGI_IDENTITY_PATHOLOGY,
  ANTROPOLOGI_INSTITUTIONS,
  ANTROPOLOGI_KINSHIP_TABLE,
  ANTROPOLOGI_PERSPECTIVES,
  ANTROPOLOGI_PROJECT_STEPS,
  ANTROPOLOGI_REFERENCES,
  ANTROPOLOGI_STRAT_CLASSIFICATIONS,
  ANTROPOLOGI_STRAT_ERAS,
  ANTROPOLOGI_STRATIFICATION_SYSTEMS,
  type CulturalGalleryCategory,
} from '../../data/antropologiData';
import {
  PKN_BAB4_VISUALS,
  PKN_CITIZENSHIP_ENVIRONMENTS,
  PKN_CITIZENSHIP_PRINCIPLES,
  PKN_CONSTITUTION_CASES,
  PKN_DEVELOPMENT_2045,
  PKN_ECONOMY_REJECTIONS,
  PKN_FACTS,
  PKN_FOREIGN_POLICY,
  PKN_GOTONG_ROYONG_PIN,
  PKN_HARMONY_WISDOM,
  PKN_HISTORY_TIMELINE,
  PKN_INSTITUTIONS,
  PKN_KOENTJARANINGRAT_4_TYPES,
  PKN_REFERENCES,
  PKN_SISHANKAMRATA,
  PKN_SOCIAL_CAPITAL,
  PKN_SUTASOMA_ETYMOLOGY,
} from '../../data/pknData';
import { TeachingFilesStrip } from '../ui/TeachingFilesStrip';
import type { SubjectId } from '../../types/portal';

const AntropologiCharts = React.lazy(() => import('../ui/AntropologiCharts'));

export type SubjectSubSection = 'eksplorasi' | 'sejarah' | 'regulasi' | 'referensi';

export interface SubjectExplorerViewProps {
  subjectId: Exclude<SubjectId, 'geografi'>;
  section: SubjectSubSection;
}

export const SubjectExplorerView: React.FC<SubjectExplorerViewProps> = ({
  subjectId,
  section,
}) => {
  const isAntro = subjectId === 'antropologi';
  const accent = isAntro ? '#A65310' : '#A81C33';
  const accentGold = '#B07D1E';

  // Interactive states
  const [antroTab, setAntroTab] = useState<'bab2' | 'bab3'>('bab2');
  const [stratSystem, setStratSystem] = useState<'tertutup' | 'terbuka' | 'campuran'>('terbuka');
  const [selectedLayerId, setSelectedLayerId] = useState<string>('o1');
  const [pknTab, setPknTab] = useState<'bab3' | 'bab4'>('bab3');
  const [selectedPinId, setSelectedPinId] = useState<string>(PKN_GOTONG_ROYONG_PIN[0].id);
  const [selectedEnv, setSelectedEnv] = useState<'Sekolah' | 'Masyarakat' | 'Negara'>('Sekolah');
  const [searchTerm, setSearchTerm] = useState('');
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [glossaryLetter, setGlossaryLetter] = useState<string>('ALL');
  const [pknCaseAnswers, setPknCaseAnswers] = useState<Record<string, number>>({});
  const [openFactIds, setOpenFactIds] = useState<Record<string, boolean>>({});
  const [refFilter, setRefFilter] = useState<'all' | 'c1' | 'c2' | 'lintas'>('all');
  const [refSearch, setRefSearch] = useState('');
  const [galleryFilter, setGalleryFilter] = useState<'Semua' | CulturalGalleryCategory>('Semua');
  const [selectedGalleryId, setSelectedGalleryId] = useState<string>(
    ANTROPOLOGI_CULTURAL_GALLERY[0].id
  );

  const facts = isAntro ? ANTROPOLOGI_FACTS : PKN_FACTS;
  const timeline = isAntro ? ANTROPOLOGI_HISTORY_TIMELINE : PKN_HISTORY_TIMELINE;
  const institutions = isAntro ? ANTROPOLOGI_INSTITUTIONS : PKN_INSTITUTIONS;
  const references = isAntro ? ANTROPOLOGI_REFERENCES : PKN_REFERENCES;

  const filteredFacts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return facts;
    return facts.filter(
      (f) =>
        f.title.toLowerCase().includes(q) ||
        f.detail.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [facts, searchTerm]);

  const filteredRefs = useMemo(() => {
    const byCat =
      refFilter === 'all'
        ? references
        : references.filter((r) => {
            const targetCat =
              refFilter === 'lintas'
                ? 'lintas'
                : isAntro
                ? refFilter === 'c1'
                  ? 'bab2'
                  : 'bab3'
                : refFilter === 'c1'
                ? 'bab3'
                : 'bab4';
            return r.category === targetCat;
          });
    const q = refSearch.trim().toLowerCase();
    if (!q) return byCat;
    return byCat.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.publisher.toLowerCase().includes(q)
    );
  }, [references, refFilter, refSearch, isAntro]);

  const glossaryAlphabet = useMemo(() => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), []);

  const glossaryAvailableLetters = useMemo(() => {
    const letters = new Set<string>();
    for (const g of ANTROPOLOGI_GLOSSARY) {
      const ch = g.term.trim().charAt(0).toUpperCase();
      if (ch) letters.add(ch);
    }
    return letters;
  }, []);

  const groupedGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    const matched = ANTROPOLOGI_GLOSSARY.filter((g) => {
      const matchesLetter =
        glossaryLetter === 'ALL' ||
        g.term.trim().charAt(0).toUpperCase() === glossaryLetter;
      if (!matchesLetter) return false;
      if (!q) return true;
      return (
        g.term.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q) ||
        g.example.toLowerCase().includes(q) ||
        g.chapter.toLowerCase().includes(q)
      );
    }).sort((a, b) => a.term.localeCompare(b.term, 'id'));

    const groups = new Map<string, typeof matched>();
    for (const item of matched) {
      const letter = item.term.trim().charAt(0).toUpperCase() || '#';
      const arr = groups.get(letter) ?? [];
      arr.push(item);
      groups.set(letter, arr);
    }
    return {
      totalMatched: matched.length,
      groups: Array.from(groups.entries()).map(([letter, items]) => ({ letter, items })),
    };
  }, [glossaryQuery, glossaryLetter]);

  const filteredGallery = useMemo(() => {
    if (galleryFilter === 'Semua') return ANTROPOLOGI_CULTURAL_GALLERY;
    return ANTROPOLOGI_CULTURAL_GALLERY.filter((item) => item.category.includes(galleryFilter));
  }, [galleryFilter]);

  const activeGalleryItem =
    filteredGallery.find((item) => item.id === selectedGalleryId) ??
    filteredGallery[0] ??
    ANTROPOLOGI_CULTURAL_GALLERY[0];

  const toggleFact = (id: string) => {
    setOpenFactIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // ── SECTION 1: EKSPLORASI VISUAL INTERAKTIF ────────────────────────────────
  if (section === 'eksplorasi') {
    if (isAntro) {
      const sys = ANTROPOLOGI_STRATIFICATION_SYSTEMS[stratSystem];
      const activeLayer = sys.layers.find((l) => l.id === selectedLayerId) ?? sys.layers[0];

      return (
        <div className="h-full overflow-y-auto bg-[#F7F8FA] px-4 sm:px-6 lg:px-8 py-6 pb-24">
          <div className="mx-auto max-w-[1220px] space-y-6">
            {/* Cultural Archive / Woven-Earth Editorial Banner */}
            <header className="relative overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white">
              {/* Woven-earth heritage top stripe */}
              <div className="flex h-1.5 w-full">
                <div className="w-1/2 bg-[#A65310]" />
                <div className="w-1/4 bg-[#D97706]" />
                <div className="w-1/4 bg-[#3D6347]" />
              </div>
              <div className="flex flex-wrap items-end justify-between gap-4 p-5 sm:p-6">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-data rounded-md bg-[#FEF3C7] border border-[#F59E0B]/30 px-2.5 py-0.5 text-xs font-bold tracking-wider text-[#92400E]">
                      ARSIP BUDAYA · FASE E · ANTROPOLOGI X
                    </span>
                    <span className="font-mono-data text-xs tracking-wider text-[#6B7280]">
                      PAPUA BARAT DAYA &amp; NUSANTARA
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111827]">
                    Eksplorasi Visual Antropologi X
                  </h2>
                  <p className="text-sm text-[#4B5563] max-w-2xl leading-relaxed">
                    Khusus Bab 2 (Diferensiasi Sosial) dan Bab 3 (Stratifikasi Sosial) konteks Indonesia &amp; Kota Sorong.
                  </p>
                </div>
                <div className="flex rounded-xl border border-[#E4E7EC] bg-[#F1F3F6] p-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setAntroTab('bab2')}
                    className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold cursor-pointer ${
                      antroTab === 'bab2'
                        ? 'bg-white text-[#A65310] shadow-xs'
                        : 'text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    Bab 2 · Diferensiasi
                  </button>
                  <button
                    type="button"
                    onClick={() => setAntroTab('bab3')}
                    className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold cursor-pointer ${
                      antroTab === 'bab3'
                        ? 'bg-white text-[#A65310] shadow-xs'
                        : 'text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    Bab 3 · Stratifikasi
                  </button>
                </div>
              </div>
            </header>

            {antroTab === 'bab2' ? (
              <div className="space-y-6">
                <TeachingFilesStrip chapterKey="ant-bab2" />
                {/* 6 Forms of Differentiation with warm-tinted highlight strips */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {ANTROPOLOGI_DIFF_FORMS.map((f, idx) => (
                    <article
                      key={f.id}
                      style={{ borderTopColor: f.accent, borderTopWidth: 3 }}
                      className="editorial-card rounded-2xl border border-[#111827]/10 bg-white p-5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="font-mono-data inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold text-white"
                            style={{ backgroundColor: f.accent }}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="text-xs font-medium text-[#6B7280]">{f.basis}</span>
                        </div>
                      </div>
                      <h3 className="text-base font-semibold text-[#111827]">{f.title}</h3>
                      <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">{f.summary}</p>
                      <p className="rounded-lg border-l-2 border-l-[#A65310] bg-[#FFFBEB]/60 px-3 py-2 text-xs text-[#4B5563]">
                        <strong>Indonesia:</strong> {f.indonesiaExample}
                      </p>
                      <p className="text-xs text-[#4B5563]">
                        <strong>Konteks Sorong:</strong> {f.localSorongContext}
                      </p>
                    </article>
                  ))}
                </div>

                {/* Kinship Matrix */}
                <section className="rounded-2xl border border-[#111827]/10 bg-white p-5 space-y-3 overflow-x-auto">
                  <h3 className="text-sm sm:text-base font-semibold text-[#111827]">
                    Perbandingan 3 Sistem Kekerabatan Setara
                  </h3>
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#111827]/10 text-[#6B7280]">
                        <th className="py-2 pr-3 font-medium">Sistem</th>
                        <th className="py-2 pr-3 font-medium">Garis</th>
                        <th className="py-2 font-medium">Contoh di Indonesia</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#111827]/8">
                      {ANTROPOLOGI_KINSHIP_TABLE.map((row) => (
                        <tr key={row.system}>
                          <td className="py-3 pr-3 font-semibold text-[#111827] align-top">
                            {row.system}
                          </td>
                          <td className="py-3 pr-3 text-[#374151] align-top">
                            <p>{row.lineage}</p>
                            <p className="mt-1 text-xs text-[#6B7280]">{row.rules}</p>
                          </td>
                          <td className="py-3 text-[#374151] align-top">{row.examples}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>

                {/* Interactive Recharts: IKUB 2025 & Sakernas BPS 2026 */}
                <Suspense
                  fallback={
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      <div className="h-[320px] rounded-2xl border border-[#E4E7EC] bg-white animate-pulse" />
                      <div className="h-[320px] rounded-2xl border border-[#E4E7EC] bg-white animate-pulse" />
                    </div>
                  }
                >
                  <AntropologiCharts />
                </Suspense>

                {/* Galeri Budaya Digital Papua & Nusantara */}
                <section className="rounded-2xl border border-[#FDE68A] bg-white p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-[#111827]">
                        Galeri Budaya Digital Papua &amp; Nusantara
                      </h3>
                      <p className="text-xs text-[#6B7280] mt-0.5">
                        Eksplorasi foto nyata warisan budaya takbenda, arsitektur adat, dan konteks sosial-kekerabatannya.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(['Semua', 'Papua', 'Nusantara', 'Warisan UNESCO'] as const).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setGalleryFilter(cat)}
                          aria-pressed={galleryFilter === cat}
                          className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                            galleryFilter === cat
                              ? 'border-[#B45309] bg-[#B45309] text-white'
                              : 'border-[#E4E7EC] bg-[#F7F8FA] text-[#4B5563] hover:border-[#B45309]/40'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Active Cultural Showcase */}
                  <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-5 items-start">
                    <figure className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#111827]/12 bg-[#111827]">
                      <img
                        src={activeGalleryItem.imageUrl}
                        alt={activeGalleryItem.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                      <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
                        <span className="inline-flex items-center rounded-full bg-[#B45309] px-3 py-1 text-xs font-semibold text-white shadow-sm">
                          {activeGalleryItem.region}
                        </span>
                        {activeGalleryItem.category.includes('Warisan UNESCO') ? (
                          <span className="inline-flex items-center rounded-full bg-[#111827]/85 px-2.5 py-1 text-xs font-semibold text-amber-200 backdrop-blur-xs">
                            Warisan UNESCO
                          </span>
                        ) : null}
                      </div>
                      <figcaption className="absolute inset-x-0 bottom-0 p-4 text-white space-y-1">
                        <p className="text-base sm:text-lg font-semibold leading-snug">
                          {activeGalleryItem.title}
                        </p>
                        <p className="text-xs text-white/80 leading-snug">
                          {activeGalleryItem.photoCredit}
                        </p>
                      </figcaption>
                    </figure>

                    <div className="rounded-2xl border border-[#E4E7EC] bg-[#F7F8FA] p-5 space-y-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {activeGalleryItem.category.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-xs font-semibold text-[#B45309]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <h4 className="text-lg font-semibold text-[#111827]">
                        {activeGalleryItem.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
                        {activeGalleryItem.summary}
                      </p>
                      <div className="rounded-xl border border-[#E4E7EC] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#374151] leading-relaxed">
                        <strong>Makna &amp; Konteks Sosial:</strong> {activeGalleryItem.socialContext}
                      </div>
                      <p className="text-xs font-medium text-[#6B7280]">
                        Sumber: {activeGalleryItem.sourceLabel}
                      </p>
                    </div>
                  </div>

                  {/* Interactive Real-Photo Selector Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {filteredGallery.map((item) => {
                      const isSel = item.id === activeGalleryItem.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedGalleryId(item.id)}
                          aria-pressed={isSel}
                          className={`group overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${
                            isSel
                              ? 'border-[#B45309] bg-[#111827] text-white shadow-sm ring-2 ring-[#B45309]/25'
                              : 'border-[#E4E7EC] bg-white text-[#111827] hover:border-[#B45309]/45'
                          }`}
                        >
                          <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#E4E7EC]">
                            <img
                              src={item.imageUrl}
                              alt={item.imageAlt}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                          <div className="p-2.5 space-y-0.5">
                            <p className="text-xs font-semibold truncate">{item.title}</p>
                            <p
                              className={`text-xs truncate ${
                                isSel ? 'text-white/75' : 'text-[#6B7280]'
                              }`}
                            >
                              {item.region}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Rantai Patologi Identitas & Perspektif Antropologis (Materi Ajar Bab 2 PDF) */}
                <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-4">
                  <div>
                    <h3 className="text-sm sm:text-base font-semibold text-[#111827]">
                      Rantai Patologi Identitas: Dari Primordialisme hingga Konflik
                    </h3>
                    <p className="text-xs text-[#6B7280] mt-0.5">
                      Pahami tahapan perubahan keragaman netral menjadi konflik agar dapat dicegah sejak dini.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {ANTROPOLOGI_IDENTITY_PATHOLOGY.map((st) => (
                      <div key={st.step} className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-3.5 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#B45309] tabular-nums">
                            Tahap {st.step}
                          </span>
                          <span className="text-xs text-[#6B7280]">{st.level}</span>
                        </div>
                        <p className="text-xs sm:text-sm font-semibold text-[#111827]">{st.title}</p>
                        <p className="text-xs text-[#4B5563] leading-relaxed">{st.desc}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {ANTROPOLOGI_PERSPECTIVES.map((pv) => (
                    <div key={pv.title} className="rounded-2xl border border-[#FDE68A] bg-white p-4 space-y-1.5">
                      <span className="text-xs font-medium text-[#B45309]">{pv.scholar}</span>
                      <h4 className="text-sm font-semibold text-[#111827]">{pv.title}</h4>
                      <p className="text-xs text-[#4B5563] leading-relaxed">{pv.detail}</p>
                    </div>
                  ))}
                </section>
              </div>
            ) : (
              <div className="space-y-6">
                <TeachingFilesStrip chapterKey="ant-bab3" />
                {/* Interactive Pyramid Simulator with warm-ochre highlight header */}
                <div className="editorial-card overflow-hidden rounded-2xl border border-[#111827]/10 bg-white">
                  <div className="h-1 w-full bg-gradient-to-r from-[#A65310] via-[#D97706] to-[#3D6347]" />
                  <div className="p-5 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-mono-data text-xs font-semibold uppercase tracking-wider text-[#A65310]">
                        Simulator Piramida Stratifikasi Sosial
                      </span>
                      <h3 className="text-base font-semibold text-[#111827] mt-0.5">{sys.title}</h3>
                      <p className="text-xs text-[#4B5563] mt-0.5">{sys.mobilityLabel}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(['tertutup', 'terbuka', 'campuran'] as const).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => {
                            setStratSystem(k);
                            setSelectedLayerId(ANTROPOLOGI_STRATIFICATION_SYSTEMS[k].layers[0].id);
                          }}
                          className={`min-h-[38px] rounded-lg border px-3 text-xs font-semibold capitalize cursor-pointer ${
                            stratSystem === k
                              ? 'border-[#111827] bg-[#111827] text-white'
                              : 'border-[#111827]/14 bg-[#F9F9F6] text-[#4B5563]'
                          }`}
                        >
                          {k}
                        </button>
                      ))}
                    </div>
                  </div>

                  <p className="text-sm text-[#374151] leading-relaxed">{sys.summary}</p>

                  <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-5 items-center">
                    {/* Interactive Pyramid Tiers */}
                    <div className="flex flex-col items-center gap-2.5 py-2">
                      {sys.layers.map((layer, idx) => {
                        const widthPct = idx === 0 ? 52 : idx === 1 ? 76 : 98;
                        const isSel = activeLayer.id === layer.id;
                        return (
                          <button
                            key={layer.id}
                            type="button"
                            onClick={() => setSelectedLayerId(layer.id)}
                            className={`min-h-[68px] rounded-xl px-4 py-3 text-center text-white transition-transform cursor-pointer ${
                              isSel ? 'ring-2 ring-offset-2 ring-[#111827]' : 'opacity-90 hover:opacity-100'
                            }`}
                            style={{ width: `${widthPct}%`, backgroundColor: layer.color }}
                          >
                            <span className="block text-xs sm:text-sm font-semibold">
                              {layer.label}
                            </span>
                            <span className="block text-xs opacity-85 mt-0.5">
                              Akses: {layer.accessLevel}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Selected Tier Inspector */}
                    <div className="rounded-xl border border-[#111827]/12 bg-[#F7F8FA] p-4 space-y-2.5">
                      <span className="text-xs font-semibold text-[#6B7280]">
                        Detail lapisan terpilih
                      </span>
                      <h4 className="text-base font-semibold text-[#111827]">{activeLayer.label}</h4>
                      <p className="text-xs sm:text-sm text-[#374151]">
                        <strong>Contoh:</strong> {activeLayer.examples}
                      </p>
                      <p className="text-xs sm:text-sm text-[#374151]">
                        <strong>Ciri utama:</strong> {activeLayer.characteristics}
                      </p>
                      <p className="text-xs text-[#6B7280] border-t border-[#111827]/10 pt-2">
                        Contoh sistem: {sys.example}
                      </p>
                    </div>
                  </div>
                  </div>
                </div>

                {/* Klasifikasi, Sejarah Indonesia & Projek Inklusif (Materi Ajar Bab 3 PDF) */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {ANTROPOLOGI_STRAT_CLASSIFICATIONS.map((cl) => (
                    <div key={cl.criteria} className="rounded-2xl border border-[#E4E7EC] bg-white p-4 space-y-1.5">
                      <span className="text-xs font-semibold text-[#B45309]">
                        Kriteria {cl.criteria}
                      </span>
                      <h4 className="text-sm font-semibold text-[#111827]">{cl.types}</h4>
                      <p className="text-xs text-[#4B5563] leading-relaxed">{cl.detail}</p>
                    </div>
                  ))}
                </section>

                <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-3">
                  <h3 className="text-sm sm:text-base font-semibold text-[#111827]">
                    Stratifikasi Sosial dalam Sejarah Indonesia
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {ANTROPOLOGI_STRAT_ERAS.map((er) => (
                      <div key={er.era} className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-3.5 space-y-1">
                        <p className="text-xs font-semibold text-[#111827]">{er.era}</p>
                        <p className="text-xs font-medium text-[#B45309]">{er.pattern}</p>
                        <p className="text-xs text-[#4B5563] leading-relaxed">{er.note}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-[#FDE68A] bg-white p-5 space-y-3">
                  <h3 className="text-sm sm:text-base font-semibold text-[#111827]">
                    Alur Projek Kajian Struktur Sosial Inklusif (6 Tahap)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {ANTROPOLOGI_PROJECT_STEPS.map((ps) => (
                      <div key={ps.num} className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-3 space-y-1">
                        <span className="text-xs font-semibold text-[#B45309] tabular-nums">
                          Tahap {ps.num}
                        </span>
                        <p className="text-xs font-semibold text-[#111827]">{ps.title}</p>
                        <p className="text-xs text-[#4B5563] leading-relaxed">{ps.output}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* Glosarium Interaktif (Pola 1: Daftar A–Z + Pencarian) */}
            <section className="rounded-2xl border border-[#FDE68A] bg-white p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-[#111827]">
                    Glosarium Antropologi X (Bab 2 &amp; 3)
                  </h3>
                  <p className="text-xs text-[#6B7280]">
                    Daftar A–Z istilah kunci lengkap dengan definisi dan contoh konteks Indonesia &amp; Kota Sorong.
                  </p>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
                    <input
                      type="search"
                      value={glossaryQuery}
                      onChange={(e) => setGlossaryQuery(e.target.value)}
                      placeholder="Cari istilah atau contoh..."
                      aria-label="Cari istilah glosarium Antropologi"
                      className="w-full min-h-[38px] rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] pl-8 pr-3 text-xs text-[#111827]"
                    />
                  </div>
                  <span className="shrink-0 rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-2.5 py-2 text-xs font-semibold text-[#4B5563] tabular-nums">
                    {groupedGlossary.totalMatched} / {ANTROPOLOGI_GLOSSARY.length}
                  </span>
                </div>
              </div>

              {/* A–Z Alphabet Index Bar */}
              <div
                className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-2"
                role="group"
                aria-label="Indeks huruf A sampai Z"
              >
                <button
                  type="button"
                  onClick={() => setGlossaryLetter('ALL')}
                  aria-pressed={glossaryLetter === 'ALL'}
                  className={`min-h-[40px] sm:min-h-[34px] rounded-md px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    glossaryLetter === 'ALL'
                      ? 'bg-[#B45309] text-white shadow-xs'
                      : 'bg-white border border-[#E4E7EC] text-[#374151] hover:border-[#B45309]/40'
                  }`}
                >
                  Semua
                </button>
                {glossaryAlphabet.map((letter) => {
                  const hasTerms = glossaryAvailableLetters.has(letter);
                  const isActive = glossaryLetter === letter;
                  return (
                    <button
                      key={letter}
                      type="button"
                      disabled={!hasTerms}
                      onClick={() => setGlossaryLetter(letter)}
                      aria-pressed={isActive}
                      className={`min-h-[40px] sm:min-h-[34px] min-w-[36px] sm:min-w-[30px] rounded-md px-1.5 text-xs font-semibold tabular-nums transition-colors ${
                        !hasTerms
                          ? 'text-[#9CA3AF] opacity-40 cursor-not-allowed'
                          : isActive
                          ? 'bg-[#B45309] text-white shadow-xs cursor-pointer'
                          : 'bg-white border border-[#E4E7EC] text-[#111827] hover:border-[#B45309]/50 cursor-pointer'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>

              {/* Alphabetically Grouped Glossary List */}
              {groupedGlossary.groups.length === 0 ? (
                <div className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-6 text-center space-y-2">
                  <p className="text-xs sm:text-sm text-[#4B5563]">
                    Tidak ada istilah yang cocok dengan filter pencarian saat ini.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setGlossaryQuery('');
                      setGlossaryLetter('ALL');
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs font-semibold text-[#111827] hover:bg-[#F1F3F6] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Tampilkan Semua Istilah</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {groupedGlossary.groups.map((grp) => (
                    <div key={grp.letter} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#B45309] text-xs font-bold text-white">
                          {grp.letter}
                        </span>
                        <span className="text-xs font-medium text-[#6B7280] tabular-nums">
                          {grp.items.length} istilah
                        </span>
                        <div className="h-px flex-1 bg-[#E4E7EC]" />
                      </div>
                      <div className="divide-y divide-[#E4E7EC] overflow-hidden rounded-xl border border-[#E4E7EC] bg-[#F7F8FA]">
                        {grp.items.map((g) => (
                          <div
                            key={g.term}
                            className="p-3.5 sm:px-4 space-y-1 bg-white/80 hover:bg-[#FFFBEB]/40 transition-colors"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs sm:text-sm font-semibold text-[#111827]">
                                {g.term}
                              </span>
                              <span className="rounded bg-[#FFFBEB] border border-[#FDE68A] px-2 py-0.5 text-xs font-semibold text-[#B45309]">
                                {g.chapter}
                              </span>
                            </div>
                            <p className="text-xs text-[#374151] leading-relaxed">
                              {g.definition}
                            </p>
                            <p className="text-xs text-[#6B7280]">
                              <strong>Contoh:</strong> {g.example}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-[#111827]">
                  Panduan Observasi &amp; Wawancara Etis
                </h3>
                <p className="text-xs text-[#6B7280]">
                  5 prinsip etika lapangan wajib saat mengerjakan tugas pengamatan sosial.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                {ANTROPOLOGI_ETHICS_GUIDE.map((s) => (
                  <div
                    key={s.step}
                    className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-3.5 space-y-2 flex flex-col"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#B45309] text-xs font-semibold text-white tabular-nums">
                        {s.step}
                      </span>
                      <h4 className="text-xs font-semibold text-[#111827] leading-snug">
                        {s.title}
                      </h4>
                    </div>
                    <p className="text-xs text-[#4B5563] leading-relaxed">{s.principle}</p>
                    <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-1.5">
                      <strong>Lakukan:</strong> {s.doAction}
                    </p>
                    <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-2 py-1.5">
                      <strong>Hindari:</strong> {s.avoidAction}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      );
    }

    // PKN EKSPLORASI
    const activePin =
      PKN_GOTONG_ROYONG_PIN.find((p) => p.id === selectedPinId) ?? PKN_GOTONG_ROYONG_PIN[0];
    const activePinIndex = PKN_GOTONG_ROYONG_PIN.findIndex((p) => p.id === activePin.id);
    const activeEnv =
      PKN_CITIZENSHIP_ENVIRONMENTS.find((e) => e.environment === selectedEnv) ??
      PKN_CITIZENSHIP_ENVIRONMENTS[0];
    const activeBab4Visual = PKN_BAB4_VISUALS[selectedEnv];

    return (
      <div className="h-full overflow-y-auto bg-[#F7F8FA] px-4 sm:px-6 lg:px-8 py-6 pb-24">
        <div className="mx-auto max-w-[1220px] space-y-6">
          {/* Constitutional Nusantara Banner */}
          <header className="relative overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white">
            {/* Crimson + Garuda Gold double-rule accent */}
            <div className="h-1.5 w-full bg-[#A81C33]" />
            <div className="h-0.5 w-full" style={{ backgroundColor: accentGold }} />
            <div className="flex flex-wrap items-end justify-between gap-4 p-5 sm:p-6">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-data rounded-md bg-[#FFF1F2] border border-[#FECDD3] px-2.5 py-0.5 text-xs font-bold tracking-wider text-[#9F1239]">
                    KONSTITUSI &amp; NKRI · FASE E · PENDIDIKAN PANCASILA X
                  </span>
                  <span
                    style={{ color: accentGold }}
                    className="font-mono-data text-xs font-semibold tracking-wider"
                  >
                    BHINNEKA TUNGGAL IKA
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111827]">
                  Eksplorasi Visual Pendidikan Pancasila X
                </h2>
                <p className="text-sm text-[#4B5563] max-w-2xl leading-relaxed">
                  Khusus Bab 3 (Bhinneka Tunggal Ika) dan Bab 4 (NKRI &amp; Bela Negara).
                </p>
              </div>
              <div className="flex rounded-xl border border-[#E4E7EC] bg-[#F1F3F6] p-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setPknTab('bab3')}
                  className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold cursor-pointer ${
                    pknTab === 'bab3'
                      ? 'bg-white text-[#A81C33] shadow-xs'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  Bab 3 · Bhinneka
                </button>
                <button
                  type="button"
                  onClick={() => setPknTab('bab4')}
                  className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold cursor-pointer ${
                    pknTab === 'bab4'
                      ? 'bg-white text-[#A81C33] shadow-xs'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  Bab 4 · NKRI
                </button>
              </div>
            </div>
          </header>

          {pknTab === 'bab3' ? (
            <div className="space-y-6">
              <TeachingFilesStrip chapterKey="pkn-bab3" />
              {/* Galeri Foto Nyata Gotong Royong Nusantara */}
              <section className="rounded-2xl border border-[#111827]/10 bg-white p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[#111827]">
                      Galeri Foto Nyata Gotong Royong Nusantara
                    </h3>
                    <p className="text-xs text-[#6B7280] mt-0.5">
                      Pilih salah satu tradisi di bawah untuk melihat foto nyata, makna budaya, dan contoh penerapannya.
                    </p>
                  </div>
                  <span className="rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-2.5 py-1 text-xs font-semibold text-[#374151] tabular-nums">
                    {activePinIndex + 1} / {PKN_GOTONG_ROYONG_PIN.length} Tradisi
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-5 items-start">
                  <figure className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#111827]/12 bg-[#111827]">
                    <img
                      src={activePin.imageUrl}
                      alt={activePin.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <span
                      className="absolute left-3.5 top-3.5 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold text-white shadow-sm"
                      style={{ backgroundColor: activePin.color }}
                    >
                      {activePin.region}
                    </span>
                    <figcaption className="absolute inset-x-0 bottom-0 p-4 text-white space-y-1">
                      <p className="text-base sm:text-lg font-semibold leading-snug">
                        {activePin.name}
                      </p>
                      <p className="text-xs text-white/80 leading-snug">
                        {activePin.photoCredit}
                      </p>
                    </figcaption>
                  </figure>

                  <div className="rounded-2xl border border-[#E4E7EC] bg-[#F7F8FA] p-5 space-y-3">
                    <span
                      className="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold text-white"
                      style={{ backgroundColor: activePin.color }}
                    >
                      {activePin.region}
                    </span>
                    <h4 className="text-lg font-semibold text-[#111827]">{activePin.name}</h4>
                    <p className="text-sm text-[#374151] leading-relaxed">{activePin.meaning}</p>
                    <p className="rounded-xl border border-[#E4E7EC] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#374151] leading-relaxed">
                      <strong>Contoh nyata:</strong> {activePin.example}
                    </p>
                  </div>
                </div>

                {/* 5 Interactive Real-Photo Thumbnail Selector Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {PKN_GOTONG_ROYONG_PIN.map((pin) => {
                    const isSel = pin.id === activePin.id;
                    return (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={() => setSelectedPinId(pin.id)}
                        aria-pressed={isSel}
                        className={`group overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${
                          isSel
                            ? 'border-[#111827] bg-[#111827] text-white shadow-sm ring-2 ring-[#111827]/20'
                            : 'border-[#E4E7EC] bg-white text-[#111827] hover:border-[#111827]/35'
                        }`}
                      >
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#E4E7EC]">
                          <img
                            src={pin.imageUrl}
                            alt={pin.imageAlt}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <span
                            className="absolute left-2 top-2 h-2 w-2 rounded-full ring-2 ring-white"
                            style={{ backgroundColor: pin.color }}
                          />
                        </div>
                        <div className="p-2.5 space-y-0.5">
                          <p className="text-xs font-semibold truncate">{pin.name}</p>
                          <p
                            className={`text-xs truncate ${
                              isSel ? 'text-white/75' : 'text-[#6B7280]'
                            }`}
                          >
                            {pin.region}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 4 Types Koentjaraningrat */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {PKN_KOENTJARANINGRAT_4_TYPES.map((t) => (
                  <div key={t.num} className="editorial-card rounded-xl border border-[#111827]/10 border-t-2 border-t-[#A81C33] bg-white p-4 space-y-1.5">
                    <span className="font-mono-data text-xs font-semibold text-[#A81C33] tabular-nums">
                      Jenis #{t.num}
                    </span>
                    <h4 className="text-sm font-semibold text-[#111827]">{t.title}</h4>
                    <p className="text-xs text-[#4B5563] leading-relaxed">{t.desc}</p>
                  </div>
                ))}
              </section>

              {/* Bedah Sutasoma, Modal Sosial & Ekonomi Pancasila (Materi Ajar PKN Bab 3 PDF) */}
              <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-3">
                <h3 className="text-sm sm:text-base font-semibold text-[#111827]">
                  Bedah Etimologis Kakawin Sutasoma (Pupuh 139 Bait 5)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {PKN_SUTASOMA_ETYMOLOGY.map((et) => (
                    <div key={et.phrase} className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-3.5 space-y-1">
                      <p className="text-xs sm:text-sm font-semibold text-[#BE123C]">{et.phrase}</p>
                      <p className="text-xs font-medium text-[#111827]">Arti: {et.literal}</p>
                      <p className="text-xs text-[#4B5563] leading-relaxed">{et.meaning}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-[#FECDD3] bg-white p-5 space-y-4">
                <div>
                  <h3 className="text-sm sm:text-base font-semibold text-[#111827]">
                    Modal Sosial (Social Capital) — {PKN_SOCIAL_CAPITAL.scholars}
                  </h3>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    Tiga pilar pembentuk modal sosial serta perbandingan Bonding vs Bridging.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {PKN_SOCIAL_CAPITAL.pillars.map((pl) => (
                    <div key={pl.title} className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-3.5 space-y-1">
                      <p className="text-xs font-semibold text-[#111827]">{pl.title}</p>
                      <p className="text-xs text-[#4B5563] leading-relaxed">{pl.desc}</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {PKN_SOCIAL_CAPITAL.comparison.map((cp) => (
                    <div key={cp.kind} className="rounded-xl border border-[#E4E7EC] bg-[#FFF1F2]/60 p-3.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#111827]">{cp.kind}</p>
                        <span className="text-xs font-medium text-[#BE123C]">{cp.direction}</span>
                      </div>
                      <p className="text-xs text-[#374151]"><strong>Contoh:</strong> {cp.example}</p>
                      <p className="text-xs text-[#4B5563]">{cp.benefit}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {PKN_HARMONY_WISDOM.map((hw) => (
                  <div key={hw.title} className="rounded-xl border border-[#E4E7EC] bg-white p-4 space-y-1.5">
                    <h4 className="text-xs sm:text-sm font-semibold text-[#111827]">{hw.title}</h4>
                    <p className="text-xs text-[#4B5563] leading-relaxed">{hw.desc}</p>
                  </div>
                ))}
              </section>

              <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-3">
                <h3 className="text-sm sm:text-base font-semibold text-[#111827]">
                  3 Penyimpangan yang Ditolak Sistem Ekonomi Pancasila (Pasal 33 UUD 1945)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {PKN_ECONOMY_REJECTIONS.map((er) => (
                    <div key={er.term} className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5 space-y-1">
                      <p className="text-xs font-semibold text-rose-900">{er.term}</p>
                      <p className="text-xs text-[#374151] leading-relaxed">{er.desc}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="space-y-6">
              <TeachingFilesStrip chapterKey="pkn-bab4" />
              {/* Interactive Environment Switcher */}
              <section className="rounded-2xl border border-[#111827]/10 bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-[#111827]">
                    Hak, Kewajiban &amp; Bela Negara: Lingkungan {activeEnv.environment}
                  </h3>
                  <div className="flex gap-1.5">
                    {(['Sekolah', 'Masyarakat', 'Negara'] as const).map((env) => (
                      <button
                        key={env}
                        type="button"
                        onClick={() => setSelectedEnv(env)}
                        className={`min-h-[38px] rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                          selectedEnv === env
                            ? 'border-[#111827] bg-[#111827] text-white'
                            : 'border-[#111827]/14 bg-[#F9F9F6] text-[#4B5563]'
                        }`}
                      >
                        {env}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Real Photo Visual Banner for Selected Bab 4 Environment */}
                <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-4 items-stretch">
                  <figure className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#111827]/12 bg-[#111827]">
                    <img
                      src={activeBab4Visual.imageUrl}
                      alt={activeBab4Visual.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-[#BE123C] px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm">
                      Lingkungan {activeBab4Visual.environment}
                    </span>
                    <figcaption className="absolute inset-x-0 bottom-0 p-3.5 text-white space-y-0.5">
                      <p className="text-sm sm:text-base font-semibold leading-snug">
                        {activeBab4Visual.title}
                      </p>
                      <p className="text-xs text-white/80">{activeBab4Visual.photoCredit}</p>
                    </figcaption>
                  </figure>
                  <div className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <span className="text-xs font-semibold text-[#BE123C]">
                        Konteks Nyata · {activeBab4Visual.environment}
                      </span>
                      <h4 className="text-sm sm:text-base font-semibold text-[#111827]">
                        {activeBab4Visual.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
                        {activeBab4Visual.caption}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#E4E7EC] bg-white px-3 py-2 text-xs text-[#374151]">
                      <strong>Dasar konstitusi:</strong> {activeEnv.constitutionRef}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                    <h4 className="text-xs font-semibold text-emerald-900">Hak Warga</h4>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-[#111827]">
                      {activeEnv.rights.map((r, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-2">
                    <h4 className="text-xs font-semibold text-amber-900">Kewajiban Warga</h4>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-[#111827]">
                      {activeEnv.obligations.map((o, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                          <span>{o}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F7F8FA] px-4 py-3 text-xs sm:text-sm text-[#374151] flex flex-wrap justify-between gap-2">
                  <span>
                    <strong>Wujud bela negara:</strong> {activeEnv.belaNegaraExample}
                  </span>
                  <span className="font-medium text-[#334155]">{activeEnv.constitutionRef}</span>
                </div>
              </section>

              {/* Citizenship Principles */}
              <section className="rounded-2xl border border-[#111827]/10 bg-white p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#111827]">
                  Asas &amp; Status Kewarganegaraan (UU No. 12 Tahun 2006)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {PKN_CITIZENSHIP_PRINCIPLES.map((c) => (
                    <div key={c.term} className="rounded-xl border border-[#111827]/10 bg-[#F9F9F6] p-3 space-y-1">
                      <p className="text-xs font-semibold text-[#111827]">{c.term}</p>
                      <p className="text-xs text-[#4B5563] leading-relaxed">{c.meaning}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Simulasi Kasus Konstitusi Pasal 27–30 UUD 1945 Bertingkat */}
              <section className="rounded-2xl border border-[#FECDD3] bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[#111827]">
                      Simulasi Kasus Konstitusi: Pasal 27–30 UUD 1945
                    </h3>
                    <p className="text-xs text-[#6B7280]">
                      Pilih tindakan paling sesuai konstitusi pada 5 skenario bertingkat (Dasar hingga Analisis).
                    </p>
                  </div>
                  {Object.keys(pknCaseAnswers).length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setPknCaseAnswers({})}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-3 text-xs font-medium text-[#111827] hover:bg-[#ECEFF3] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Ulangi Simulasi</span>
                    </button>
                  ) : null}
                </div>

                <div className="space-y-4">
                  {PKN_CONSTITUTION_CASES.map((kc, idx) => {
                    const picked = pknCaseAnswers[kc.id];
                    const answered = picked !== undefined;
                    const isRight = picked === kc.correctIndex;
                    return (
                      <article
                        key={kc.id}
                        className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-[#BE123C] px-2 py-0.5 text-xs font-semibold text-white tabular-nums">
                              Kasus {idx + 1}
                            </span>
                            <span className="rounded-md bg-[#FFF1F2] border border-[#FECDD3] px-2 py-0.5 text-xs font-medium text-[#BE123C]">
                              {kc.level}
                            </span>
                          </div>
                          <span className="text-xs font-medium text-[#6B7280]">
                            {kc.pasalRef}
                          </span>
                        </div>

                        <div>
                          <h4 className="text-sm font-semibold text-[#111827]">{kc.title}</h4>
                          <p className="mt-1 text-xs sm:text-sm text-[#374151] leading-relaxed">
                            {kc.scenario}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 gap-2">
                          {kc.options.map((opt, optIdx) => {
                            const isSelected = picked === optIdx;
                            const isCorrectOpt = optIdx === kc.correctIndex;
                            let btnClass =
                              'border-[#E4E7EC] bg-white text-[#111827] hover:border-[#BE123C]/40';
                            if (answered) {
                              if (isCorrectOpt) {
                                btnClass = 'border-emerald-300 bg-emerald-50 text-emerald-950';
                              } else if (isSelected) {
                                btnClass = 'border-rose-300 bg-rose-50 text-rose-950';
                              } else {
                                btnClass = 'border-[#E4E7EC] bg-white/70 text-[#6B7280]';
                              }
                            }
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={answered}
                                onClick={() =>
                                  setPknCaseAnswers((prev) => ({ ...prev, [kc.id]: optIdx }))
                                }
                                className={`flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left text-xs sm:text-sm transition-colors cursor-pointer disabled:cursor-default ${btnClass}`}
                              >
                                <span className="mt-0.5 shrink-0 font-semibold tabular-nums">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                <span className="flex-1 leading-relaxed">{opt}</span>
                                {answered && isCorrectOpt ? (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                                ) : answered && isSelected ? (
                                  <XCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                                ) : null}
                              </button>
                            );
                          })}
                        </div>

                        {answered ? (
                          <div
                            className={`rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed ${
                              isRight
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                                : 'border-amber-200 bg-amber-50 text-amber-950'
                            }`}
                          >
                            <strong>{isRight ? 'Tepat!' : 'Perlu ditinjau kembali.'}</strong>{' '}
                            {kc.explanation}
                          </div>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              </section>

              {/* Sishankamrata, Politik Luar Negeri & Indonesia Emas 2045 (Materi Ajar PKN Bab 4 PDF) */}
              <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-4">
                <div>
                  <h3 className="text-sm sm:text-base font-semibold text-[#111827]">
                    Sishankamrata, Ancaman Multidimensional &amp; Bela Negara
                  </h3>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    Pasal 30 Ayat (1)–(2) UUD NRI 1945 — 3 ciri utama dan spektrum ancaman abad ke-21.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {PKN_SISHANKAMRATA.traits.map((tr) => (
                    <div key={tr.title} className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-3.5 space-y-1">
                      <p className="text-xs font-semibold text-[#BE123C]">{tr.title}</p>
                      <p className="text-xs text-[#4B5563] leading-relaxed">{tr.desc}</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {PKN_SISHANKAMRATA.threats.map((th) => (
                    <div key={th.kind} className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2]/60 p-3.5 space-y-1">
                      <p className="text-xs font-semibold text-[#111827]">{th.kind}</p>
                      <p className="text-xs text-[#4B5563] leading-relaxed">{th.desc}</p>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {PKN_SISHANKAMRATA.belaNegaraValues.map((v, i) => (
                    <span
                      key={v}
                      className="rounded-md border border-[#E4E7EC] bg-[#F7F8FA] px-2.5 py-1 text-xs font-medium text-[#111827] tabular-nums"
                    >
                      {i + 1}. {v}
                    </span>
                  ))}
                </div>
              </section>

              <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-3">
                  <h3 className="text-sm sm:text-base font-semibold text-[#111827]">
                    Politik Luar Negeri Bebas Aktif
                  </h3>
                  <div className="space-y-2.5">
                    {PKN_FOREIGN_POLICY.map((fp) => (
                      <div key={fp.forum} className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-3">
                        <p className="text-xs font-semibold text-[#111827]">{fp.forum}</p>
                        <p className="text-xs text-[#4B5563] mt-0.5 leading-relaxed">{fp.role}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-3">
                  <h3 className="text-sm sm:text-base font-semibold text-[#111827]">
                    3 Prinsip Pembangunan Menuju Indonesia Emas 2045
                  </h3>
                  <div className="space-y-2.5">
                    {PKN_DEVELOPMENT_2045.map((dv) => (
                      <div key={dv.principle} className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-3">
                        <p className="text-xs font-semibold text-[#BE123C]">{dv.principle}</p>
                        <p className="text-xs text-[#4B5563] mt-0.5 leading-relaxed">{dv.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── SECTION 2: SEJARAH, MATERI & FAKTA (click-expand + search) ─────────────
  if (section === 'sejarah') {
    return (
      <div className="h-full overflow-y-auto bg-[#F7F8FA] px-4 sm:px-6 lg:px-8 py-6 pb-24">
        <div className="mx-auto max-w-[1160px] space-y-6">
          <header className="relative overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white">
            {isAntro ? (
              <div className="flex h-1.5 w-full">
                <div className="w-1/2 bg-[#A65310]" />
                <div className="w-1/4 bg-[#D97706]" />
                <div className="w-1/4 bg-[#3D6347]" />
              </div>
            ) : (
              <>
                <div className="h-1.5 w-full bg-[#A81C33]" />
                <div className="h-0.5 w-full" style={{ backgroundColor: accentGold }} />
              </>
            )}
            <div className="p-5 sm:p-6 space-y-1.5">
              <span
                className={`font-mono-data inline-flex rounded-md border px-2.5 py-0.5 text-xs font-bold tracking-wider ${
                  isAntro
                    ? 'bg-[#FEF3C7] border-[#F59E0B]/30 text-[#92400E]'
                    : 'bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]'
                }`}
              >
                {isAntro
                  ? 'LINIMASA & FAKTA · ANTROPOLOGI X'
                  : 'SEJARAH KONSTITUSI & FAKTA · PKN X'}
              </span>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111827]">
                Sejarah &amp; Fakta {isAntro ? 'Antropologi X' : 'Pendidikan Pancasila X'}
              </h2>
              <p className="text-sm text-[#4B5563]">
                Klik setiap judul fakta untuk membuka penjelasan lengkap dan tautan sumber resmi.
              </p>
            </div>
          </header>

          {/* Compact Timeline Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {timeline.map((tl) => (
              <div key={tl.id} className="rounded-xl border border-[#111827]/10 bg-white p-4 space-y-1.5">
                <span className="text-xs font-semibold" style={{ color: accent }}>
                  {tl.period}
                </span>
                <h3 className="text-xs sm:text-sm font-semibold text-[#111827] leading-snug">
                  {tl.title}
                </h3>
                <p className="text-xs text-[#4B5563] leading-relaxed">{tl.summary}</p>
              </div>
            ))}
          </div>

          {/* Search Filter */}
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari kata kunci fakta..."
              className="w-full min-h-[42px] rounded-xl border border-[#111827]/14 bg-white pl-9 pr-3 text-sm text-[#111827]"
            />
          </div>

          {/* Accordion Facts — independent vertical columns on md+ to prevent sibling stretch */}
          {(() => {
            const renderFactCard = (f: (typeof filteredFacts)[number]) => {
              const isOpen = Boolean(openFactIds[f.id]);
              return (
                <div
                  key={f.id}
                  className="rounded-xl border border-[#111827]/10 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleFact(f.id)}
                    aria-expanded={isOpen}
                    className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F9F9F6] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="text-xs font-medium text-[#6B7280]">{f.category}</span>
                      <p className="text-sm font-semibold text-[#111827]">{f.title}</p>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#4B5563]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#4B5563]" />
                    )}
                  </button>
                  {isOpen ? (
                    <div className="border-t border-[#111827]/8 px-4 py-3 space-y-2 text-xs sm:text-sm text-[#374151] bg-[#F9FAFB]">
                      <p className="leading-relaxed">{f.detail}</p>
                      <a
                        href={f.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                        style={{ color: accent }}
                      >
                        <span>Sumber: {f.sourceLabel}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ) : null}
                </div>
              );
            };

            const leftColumn = filteredFacts.filter((_, idx) => idx % 2 === 0);
            const rightColumn = filteredFacts.filter((_, idx) => idx % 2 === 1);

            return (
              <>
                <div className="flex flex-col gap-3 md:hidden">
                  {filteredFacts.map(renderFactCard)}
                </div>
                <div className="hidden md:grid md:grid-cols-2 gap-3 items-start">
                  <div className="flex flex-col gap-3">
                    {leftColumn.map(renderFactCard)}
                  </div>
                  <div className="flex flex-col gap-3">
                    {rightColumn.map(renderFactCard)}
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      </div>
    );
  }

  // ── SECTION 3: LEMBAGA & REGULASI RI ───────────────────────────────────────
  if (section === 'regulasi') {
    return (
      <div className="h-full overflow-y-auto bg-[#F7F8FA] px-4 sm:px-6 lg:px-8 py-6 pb-24">
        <div className="mx-auto max-w-[1160px] space-y-6">
          <header>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#111827]">
              Lembaga &amp; Regulasi RI — {isAntro ? 'Antropologi X' : 'Pendidikan Pancasila X'}
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              Kementerian, lembaga negara, dan dasar hukum terkait materi kelas X.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {institutions.map((inst) => (
              <article
                key={inst.id}
                className="rounded-2xl border border-[#111827]/10 bg-white p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span
                    className="inline-flex rounded-md px-2 py-0.5 text-xs font-semibold text-white"
                    style={{ backgroundColor: accent }}
                  >
                    {inst.shortName}
                  </span>
                  <h3 className="text-base font-semibold text-[#111827]">{inst.name}</h3>
                  <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">{inst.role}</p>
                  <p className="rounded-lg bg-[#F7F8FA] px-3 py-2 text-xs text-[#4B5563]">
                    Dasar hukum: {inst.regulation}
                  </p>
                </div>
                <a
                  href={inst.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[#111827]/14 bg-white px-3 text-xs font-semibold text-[#111827] hover:bg-[#F7F8FA]"
                >
                  <span>Kunjungi situs resmi</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </article>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── SECTION 4: REFERENSI WEB (Pola 4: Tabel Berkategori) ──────────────────
  const c1Label = isAntro ? 'Bab 2 · Diferensiasi (9)' : 'Bab 3 · Bhinneka (9)';
  const c2Label = isAntro ? 'Bab 3 · Stratifikasi (9)' : 'Bab 4 · NKRI (9)';

  const getRefCategoryLabel = (cat: string) => {
    if (cat === 'lintas') return 'Lintas / Nasional';
    if (isAntro) {
      return cat === 'bab2' ? 'Bab 2 · Diferensiasi' : 'Bab 3 · Stratifikasi';
    }
    return cat === 'bab3' ? 'Bab 3 · Bhinneka' : 'Bab 4 · NKRI';
  };

  return (
    <div className="h-full overflow-y-auto bg-[#F7F8FA] px-4 sm:px-6 lg:px-8 py-6 pb-24">
      <div className="mx-auto max-w-[1160px] space-y-5">
        <header className="relative overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white">
          {isAntro ? (
            <div className="flex h-1.5 w-full">
              <div className="w-1/2 bg-[#A65310]" />
              <div className="w-1/4 bg-[#D97706]" />
              <div className="w-1/4 bg-[#3D6347]" />
            </div>
          ) : (
            <>
              <div className="h-1.5 w-full bg-[#A81C33]" />
              <div className="h-0.5 w-full" style={{ backgroundColor: accentGold }} />
            </>
          )}
          <div className="flex flex-wrap items-end justify-between gap-3 p-5 sm:p-6">
            <div className="space-y-1.5">
              <span
                className={`font-mono-data inline-flex rounded-md border px-2.5 py-0.5 text-xs font-bold tracking-wider ${
                  isAntro
                    ? 'bg-[#FEF3C7] border-[#F59E0B]/30 text-[#92400E]'
                    : 'bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]'
                }`}
              >
                {isAntro
                  ? 'PUSTAKA DIGITAL · ANTROPOLOGI X'
                  : 'PUSTAKA KONSTITUSI · PENDIDIKAN PANCASILA X'}
              </span>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111827]">
                Referensi Web — {isAntro ? 'Antropologi X' : 'Pendidikan Pancasila X'}
              </h2>
              <p className="text-sm text-[#4B5563]">
                27 tautan sumber belajar resmi dan terverifikasi dalam tabel berkategori (tanpa file PDF unduhan).
              </p>
            </div>
            <span className="rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-3 py-1.5 text-xs font-semibold text-[#4B5563] tabular-nums">
              Menampilkan {filteredRefs.length} dari {references.length} referensi
            </span>
          </div>
        </header>

        {/* Filter Tabs + Search Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border border-[#E4E7EC] bg-white p-3.5">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'Semua (27)' },
              { id: 'c1', label: c1Label },
              { id: 'c2', label: c2Label },
              { id: 'lintas', label: 'Lintas / Nasional (9)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRefFilter(tab.id as 'all' | 'c1' | 'c2' | 'lintas')}
                className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  refFilter === tab.id
                    ? 'border-[#111827] bg-[#111827] text-white'
                    : 'border-[#E4E7EC] bg-[#F7F8FA] text-[#4B5563] hover:border-[#111827]/30'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="search"
              value={refSearch}
              onChange={(e) => setRefSearch(e.target.value)}
              placeholder="Cari judul, penerbit, atau topik..."
              aria-label="Cari referensi web"
              className="w-full min-h-[38px] rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] pl-8 pr-3 text-xs text-[#111827]"
            />
          </div>
        </div>

        {filteredRefs.length === 0 ? (
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-8 text-center space-y-2.5">
            <p className="text-sm text-[#4B5563]">
              Tidak ada referensi yang cocok dengan pencarian &ldquo;{refSearch}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setRefFilter('all');
                setRefSearch('');
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-3.5 text-xs font-semibold text-[#111827] hover:bg-[#ECEFF3] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filter Referensi</span>
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Categorized Table (md+) */}
            <div className="hidden md:block overflow-x-auto rounded-2xl border border-[#E4E7EC] bg-white">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E4E7EC] bg-[#F7F8FA] text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                    <th className="py-3 pl-4 pr-3">Judul &amp; Deskripsi</th>
                    <th className="py-3 px-3 whitespace-nowrap">Kategori</th>
                    <th className="py-3 px-3 whitespace-nowrap">Penerbit</th>
                    <th className="py-3 pl-3 pr-4 text-right whitespace-nowrap">Akses</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC] text-xs sm:text-sm">
                  {filteredRefs.map((ref) => (
                    <tr
                      key={ref.id}
                      className="hover:bg-[#F7F8FA]/80 transition-colors"
                    >
                      <td className="py-3.5 pl-4 pr-3 align-top">
                        <p className="font-semibold text-[#111827] leading-snug">{ref.title}</p>
                        <p className="mt-0.5 text-xs text-[#4B5563] leading-relaxed">
                          {ref.description}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 align-top whitespace-nowrap">
                        <span
                          className="inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold"
                          style={{
                            borderColor: `${accent}33`,
                            backgroundColor: `${accent}12`,
                            color: accent,
                          }}
                        >
                          {getRefCategoryLabel(ref.category)}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 align-top whitespace-nowrap text-xs font-medium text-[#374151]">
                        {ref.publisher}
                      </td>
                      <td className="py-3.5 pl-3 pr-4 align-top text-right whitespace-nowrap">
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs font-semibold text-[#111827] hover:border-[#111827]/35 hover:bg-[#F7F8FA] transition-colors"
                        >
                          <span>Buka</span>
                          <ExternalLink className="h-3.5 w-3.5 text-[#6B7280]" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Compact Stacked Rows (< md) */}
            <div className="flex flex-col gap-2.5 md:hidden">
              {filteredRefs.map((ref) => (
                <a
                  key={ref.id}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-xl border border-[#E4E7EC] bg-white p-3.5 space-y-2 hover:border-[#111827]/25 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold"
                      style={{
                        borderColor: `${accent}33`,
                        backgroundColor: `${accent}12`,
                        color: accent,
                      }}
                    >
                      {getRefCategoryLabel(ref.category)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6B7280]">
                      <span>{ref.publisher}</span>
                      <ExternalLink className="h-3 w-3" />
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-semibold text-[#111827] leading-snug">
                      {ref.title}
                    </h3>
                    <p className="text-xs text-[#4B5563] leading-relaxed">{ref.description}</p>
                  </div>
                </a>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
