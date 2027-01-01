import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Search,
} from 'lucide-react';
import {
  ANTROPOLOGI_DIFF_FORMS,
  ANTROPOLOGI_FACTS,
  ANTROPOLOGI_HISTORY_TIMELINE,
  ANTROPOLOGI_IKUB_2025,
  ANTROPOLOGI_INSTITUTIONS,
  ANTROPOLOGI_KINSHIP_TABLE,
  ANTROPOLOGI_REFERENCES,
  ANTROPOLOGI_STRATIFICATION_SYSTEMS,
} from '../../data/antropologiData';
import {
  PKN_CITIZENSHIP_ENVIRONMENTS,
  PKN_CITIZENSHIP_PRINCIPLES,
  PKN_FACTS,
  PKN_GOTONG_ROYONG_PIN,
  PKN_HISTORY_TIMELINE,
  PKN_INSTITUTIONS,
  PKN_KOENTJARANINGRAT_4_TYPES,
  PKN_REFERENCES,
} from '../../data/pknData';
import type { SubjectId } from '../../types/portal';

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
  const accent = isAntro ? '#9A6B16' : '#B91C1C';

  // Interactive states
  const [antroTab, setAntroTab] = useState<'bab2' | 'bab3'>('bab2');
  const [stratSystem, setStratSystem] = useState<'tertutup' | 'terbuka' | 'campuran'>('terbuka');
  const [selectedLayerId, setSelectedLayerId] = useState<string>('o1');
  const [pknTab, setPknTab] = useState<'bab3' | 'bab4'>('bab3');
  const [selectedPinId, setSelectedPinId] = useState<string>(PKN_GOTONG_ROYONG_PIN[0].id);
  const [selectedEnv, setSelectedEnv] = useState<'Sekolah' | 'Masyarakat' | 'Negara'>('Sekolah');
  const [searchTerm, setSearchTerm] = useState('');
  const [openFactIds, setOpenFactIds] = useState<Record<string, boolean>>({});
  const [refFilter, setRefFilter] = useState<'all' | 'c1' | 'c2' | 'lintas'>('all');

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
    if (refFilter === 'all') return references;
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
    return references.filter((r) => r.category === targetCat);
  }, [references, refFilter, isAntro]);

  const toggleFact = (id: string) => {
    setOpenFactIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // ── SECTION 1: EKSPLORASI VISUAL INTERAKTIF ────────────────────────────────
  if (section === 'eksplorasi') {
    if (isAntro) {
      const sys = ANTROPOLOGI_STRATIFICATION_SYSTEMS[stratSystem];
      const activeLayer = sys.layers.find((l) => l.id === selectedLayerId) ?? sys.layers[0];

      return (
        <div className="h-full overflow-y-auto bg-[#F6F7F2] px-4 sm:px-6 lg:px-8 py-6 pb-24">
          <div className="mx-auto max-w-[1220px] space-y-6">
            <header className="flex flex-wrap items-end justify-between gap-3 border-b border-[#1F1B16]/10 pb-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-semibold text-[#1F1B16]">
                  Eksplorasi Visual Antropologi X
                </h2>
                <p className="mt-1 text-sm text-[#5A5248]">
                  Khusus Bab 2 (Diferensiasi Sosial) dan Bab 3 (Stratifikasi Sosial) konteks Indonesia &amp; Kota Sorong.
                </p>
              </div>
              <div className="flex rounded-xl bg-[#ECEEE8] p-1">
                <button
                  type="button"
                  onClick={() => setAntroTab('bab2')}
                  className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold cursor-pointer ${
                    antroTab === 'bab2' ? 'bg-white text-[#1F1B16] shadow-xs' : 'text-[#5A5248]'
                  }`}
                >
                  Bab 2 · Diferensiasi
                </button>
                <button
                  type="button"
                  onClick={() => setAntroTab('bab3')}
                  className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold cursor-pointer ${
                    antroTab === 'bab3' ? 'bg-white text-[#1F1B16] shadow-xs' : 'text-[#5A5248]'
                  }`}
                >
                  Bab 3 · Stratifikasi
                </button>
              </div>
            </header>

            {antroTab === 'bab2' ? (
              <div className="space-y-6">
                {/* 6 Forms of Differentiation */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {ANTROPOLOGI_DIFF_FORMS.map((f) => (
                    <article
                      key={f.id}
                      className="rounded-2xl border border-[#1F1B16]/10 bg-white p-5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: f.accent }}
                        />
                        <span className="text-[11px] font-medium text-[#6E655A]">{f.basis}</span>
                      </div>
                      <h3 className="text-base font-semibold text-[#1F1B16]">{f.title}</h3>
                      <p className="text-xs sm:text-sm text-[#4F473E] leading-relaxed">{f.summary}</p>
                      <p className="rounded-lg bg-[#F6F7F2] px-3 py-2 text-xs text-[#5A5248]">
                        <strong>Indonesia:</strong> {f.indonesiaExample}
                      </p>
                      <p className="text-xs text-[#5A5248]">
                        <strong>Konteks Sorong:</strong> {f.localSorongContext}
                      </p>
                    </article>
                  ))}
                </div>

                {/* Kinship Matrix + IKUB 2025 Chart */}
                <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5">
                  <section className="rounded-2xl border border-[#1F1B16]/10 bg-white p-5 space-y-3 overflow-x-auto">
                    <h3 className="text-sm font-semibold text-[#1F1B16]">
                      Perbandingan 3 Sistem Kekerabatan Setara
                    </h3>
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#1F1B16]/10 text-[#6E655A]">
                          <th className="py-2 pr-3 font-medium">Sistem</th>
                          <th className="py-2 pr-3 font-medium">Garis</th>
                          <th className="py-2 font-medium">Contoh di Indonesia</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1F1B16]/8">
                        {ANTROPOLOGI_KINSHIP_TABLE.map((row) => (
                          <tr key={row.system}>
                            <td className="py-3 pr-3 font-semibold text-[#1F1B16] align-top">
                              {row.system}
                            </td>
                            <td className="py-3 pr-3 text-[#4F473E] align-top">
                              <p>{row.lineage}</p>
                              <p className="mt-1 text-[11px] text-[#6E655A]">{row.rules}</p>
                            </td>
                            <td className="py-3 text-[#4F473E] align-top">{row.examples}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>

                  <section className="rounded-2xl border border-[#1F1B16]/10 bg-white p-5 space-y-4">
                    <div>
                      <h3 className="text-sm font-semibold text-[#1F1B16]">
                        Indeks Kerukunan Umat Beragama (IKUB) 2025
                      </h3>
                      <p className="text-xs text-[#6E655A] mt-0.5">
                        Sumber: Kementerian Agama RI — selisih Toleransi vs Kebersamaan mencapai &gt;23 poin.
                      </p>
                    </div>
                    <div className="space-y-3">
                      {ANTROPOLOGI_IKUB_2025.map((bar) => (
                        <div key={bar.label} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#1F1B16]">{bar.label}</span>
                            <span className="font-semibold tabular-nums" style={{ color: bar.color }}>
                              {bar.score}
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-[#ECEEE8] overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${bar.score}%`, backgroundColor: bar.color }}
                            />
                          </div>
                          <p className="text-[11px] text-[#6E655A]">{bar.note}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Interactive Pyramid Simulator */}
                <div className="rounded-2xl border border-[#1F1B16]/10 bg-white p-5 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-[#1F1B16]">{sys.title}</h3>
                      <p className="text-xs text-[#5A5248] mt-0.5">{sys.mobilityLabel}</p>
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
                              ? 'border-[#1F1B16] bg-[#1F1B16] text-white'
                              : 'border-[#1F1B16]/14 bg-[#F9F9F6] text-[#5A5248]'
                          }`}
                        >
                          {k}
                        </button>
                      ))}
                    </div>
                  </div>

                  <p className="text-sm text-[#4F473E] leading-relaxed">{sys.summary}</p>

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
                              isSel ? 'ring-2 ring-offset-2 ring-[#1F1B16]' : 'opacity-90 hover:opacity-100'
                            }`}
                            style={{ width: `${widthPct}%`, backgroundColor: layer.color }}
                          >
                            <span className="block text-xs sm:text-sm font-semibold">
                              {layer.label}
                            </span>
                            <span className="block text-[11px] opacity-85 mt-0.5">
                              Akses: {layer.accessLevel}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Selected Tier Inspector */}
                    <div className="rounded-xl border border-[#1F1B16]/12 bg-[#F6F7F2] p-4 space-y-2.5">
                      <span className="text-[11px] font-semibold text-[#6E655A]">
                        Detail lapisan terpilih
                      </span>
                      <h4 className="text-base font-semibold text-[#1F1B16]">{activeLayer.label}</h4>
                      <p className="text-xs sm:text-sm text-[#4F473E]">
                        <strong>Contoh:</strong> {activeLayer.examples}
                      </p>
                      <p className="text-xs sm:text-sm text-[#4F473E]">
                        <strong>Ciri utama:</strong> {activeLayer.characteristics}
                      </p>
                      <p className="text-xs text-[#6E655A] border-t border-[#1F1B16]/10 pt-2">
                        Contoh sistem: {sys.example}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    // PKN EKSPLORASI
    const activePin =
      PKN_GOTONG_ROYONG_PIN.find((p) => p.id === selectedPinId) ?? PKN_GOTONG_ROYONG_PIN[0];
    const activeEnv =
      PKN_CITIZENSHIP_ENVIRONMENTS.find((e) => e.environment === selectedEnv) ??
      PKN_CITIZENSHIP_ENVIRONMENTS[0];

    return (
      <div className="h-full overflow-y-auto bg-[#F6F7F2] px-4 sm:px-6 lg:px-8 py-6 pb-24">
        <div className="mx-auto max-w-[1220px] space-y-6">
          <header className="flex flex-wrap items-end justify-between gap-3 border-b border-[#1F1B16]/10 pb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#1F1B16]">
                Eksplorasi Visual Pendidikan Pancasila X
              </h2>
              <p className="mt-1 text-sm text-[#5A5248]">
                Khusus Bab 3 (Bhinneka Tunggal Ika) dan Bab 4 (NKRI &amp; Bela Negara).
              </p>
            </div>
            <div className="flex rounded-xl bg-[#ECEEE8] p-1">
              <button
                type="button"
                onClick={() => setPknTab('bab3')}
                className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold cursor-pointer ${
                  pknTab === 'bab3' ? 'bg-white text-[#1F1B16] shadow-xs' : 'text-[#5A5248]'
                }`}
              >
                Bab 3 · Bhinneka
              </button>
              <button
                type="button"
                onClick={() => setPknTab('bab4')}
                className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold cursor-pointer ${
                  pknTab === 'bab4' ? 'bg-white text-[#1F1B16] shadow-xs' : 'text-[#5A5248]'
                }`}
              >
                Bab 4 · NKRI
              </button>
            </div>
          </header>

          {pknTab === 'bab3' ? (
            <div className="space-y-6">
              {/* Interactive Nusantara Gotong Royong Map */}
              <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-5 items-start">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#1F1B16]/12 bg-[#EAF2F6] p-2">
                  <svg viewBox="0 0 800 450" className="w-full h-full block" role="img" aria-label="Peta tradisi gotong royong Nusantara">
                    <rect width="800" height="450" fill="#E6F1F5" />
                    {/* Stylized islands */}
                    <g fill="#B7CEB9" stroke="#5C7A4A" strokeWidth="2">
                      <polygon points="72,110 175,180 198,255 155,268 58,155" />
                      <polygon points="205,280 398,292 405,332 208,320" />
                      <polygon points="260,108 380,102 402,208 282,216" />
                      <polygon points="462,122 528,128 538,242 472,250" />
                      <polygon points="410,305 560,312 560,342 410,335" />
                      <polygon points="622,185 758,215 765,305 660,295 612,240" />
                    </g>
                    <text x="20" y="34" fontSize="15" fontWeight="600" fill="#1F1B16">
                      Ketuk pin untuk melihat tradisi gotong royong Nusantara
                    </text>
                  </svg>
                  {PKN_GOTONG_ROYONG_PIN.map((pin) => {
                    const isSel = pin.id === activePin.id;
                    return (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={() => setSelectedPinId(pin.id)}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white px-2.5 py-1 text-[11px] font-semibold text-white shadow cursor-pointer transition-transform ${
                          isSel ? 'scale-110 ring-2 ring-[#1F1B16]' : 'hover:scale-105'
                        }`}
                        style={{
                          left: `${pin.xPercent}%`,
                          top: `${pin.yPercent}%`,
                          backgroundColor: pin.color,
                        }}
                      >
                        {pin.name}
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-2xl border border-[#1F1B16]/10 bg-white p-5 space-y-3">
                  <span
                    className="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold text-white"
                    style={{ backgroundColor: activePin.color }}
                  >
                    {activePin.region}
                  </span>
                  <h3 className="text-lg font-semibold text-[#1F1B16]">{activePin.name}</h3>
                  <p className="text-sm text-[#4F473E] leading-relaxed">{activePin.meaning}</p>
                  <p className="rounded-lg bg-[#F6F7F2] px-3 py-2 text-xs text-[#5A5248]">
                    <strong>Contoh nyata:</strong> {activePin.example}
                  </p>
                </div>
              </div>

              {/* 4 Types Koentjaraningrat */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {PKN_KOENTJARANINGRAT_4_TYPES.map((t) => (
                  <div key={t.num} className="rounded-xl border border-[#1F1B16]/10 bg-white p-4 space-y-1.5">
                    <span className="text-xs font-semibold text-[#B91C1C] tabular-nums">
                      Jenis #{t.num}
                    </span>
                    <h4 className="text-sm font-semibold text-[#1F1B16]">{t.title}</h4>
                    <p className="text-xs text-[#5A5248] leading-relaxed">{t.desc}</p>
                  </div>
                ))}
              </section>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Interactive Environment Switcher */}
              <section className="rounded-2xl border border-[#1F1B16]/10 bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-[#1F1B16]">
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
                            ? 'border-[#1F1B16] bg-[#1F1B16] text-white'
                            : 'border-[#1F1B16]/14 bg-[#F9F9F6] text-[#5A5248]'
                        }`}
                      >
                        {env}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                    <h4 className="text-xs font-semibold text-emerald-900">Hak Warga</h4>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-[#1F1B16]">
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
                    <ul className="space-y-1.5 text-xs sm:text-sm text-[#1F1B16]">
                      {activeEnv.obligations.map((o, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                          <span>{o}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F6F7F2] px-4 py-3 text-xs sm:text-sm text-[#4F473E] flex flex-wrap justify-between gap-2">
                  <span>
                    <strong>Wujud bela negara:</strong> {activeEnv.belaNegaraExample}
                  </span>
                  <span className="font-medium text-[#334155]">{activeEnv.constitutionRef}</span>
                </div>
              </section>

              {/* Citizenship Principles */}
              <section className="rounded-2xl border border-[#1F1B16]/10 bg-white p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#1F1B16]">
                  Asas &amp; Status Kewarganegaraan (UU No. 12 Tahun 2006)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {PKN_CITIZENSHIP_PRINCIPLES.map((c) => (
                    <div key={c.term} className="rounded-xl border border-[#1F1B16]/10 bg-[#F9F9F6] p-3 space-y-1">
                      <p className="text-xs font-semibold text-[#1F1B16]">{c.term}</p>
                      <p className="text-[11px] text-[#5A5248] leading-relaxed">{c.meaning}</p>
                    </div>
                  ))}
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
      <div className="h-full overflow-y-auto bg-[#F6F7F2] px-4 sm:px-6 lg:px-8 py-6 pb-24">
        <div className="mx-auto max-w-[1160px] space-y-6">
          <header className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#1F1B16]">
              Sejarah &amp; Fakta {isAntro ? 'Antropologi X' : 'Pendidikan Pancasila X'}
            </h2>
            <p className="text-sm text-[#5A5248]">
              Klik setiap judul fakta untuk membuka penjelasan lengkap dan tautan sumber resmi.
            </p>
          </header>

          {/* Compact Timeline Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {timeline.map((tl) => (
              <div key={tl.id} className="rounded-xl border border-[#1F1B16]/10 bg-white p-4 space-y-1.5">
                <span className="text-[11px] font-semibold" style={{ color: accent }}>
                  {tl.period}
                </span>
                <h3 className="text-xs sm:text-sm font-semibold text-[#1F1B16] leading-snug">
                  {tl.title}
                </h3>
                <p className="text-[11px] text-[#5A5248] leading-relaxed">{tl.summary}</p>
              </div>
            ))}
          </div>

          {/* Search Filter */}
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E655A]" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari kata kunci fakta..."
              className="w-full min-h-[42px] rounded-xl border border-[#1F1B16]/14 bg-white pl-9 pr-3 text-sm text-[#1F1B16]"
            />
          </div>

          {/* Accordion Facts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredFacts.map((f) => {
              const isOpen = Boolean(openFactIds[f.id]);
              return (
                <div
                  key={f.id}
                  className="rounded-xl border border-[#1F1B16]/10 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleFact(f.id)}
                    className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F9F9F6] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-medium text-[#6E655A]">{f.category}</span>
                      <p className="text-sm font-semibold text-[#1F1B16]">{f.title}</p>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#5A5248]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#5A5248]" />
                    )}
                  </button>
                  {isOpen ? (
                    <div className="border-t border-[#1F1B16]/8 px-4 py-3 space-y-2 text-xs sm:text-sm text-[#4F473E] bg-[#FCFBF8]">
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
            })}
          </div>
        </div>
      </div>
    );
  }

  // ── SECTION 3: LEMBAGA & REGULASI RI ───────────────────────────────────────
  if (section === 'regulasi') {
    return (
      <div className="h-full overflow-y-auto bg-[#F6F7F2] px-4 sm:px-6 lg:px-8 py-6 pb-24">
        <div className="mx-auto max-w-[1160px] space-y-6">
          <header>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#1F1B16]">
              Lembaga &amp; Regulasi RI — {isAntro ? 'Antropologi X' : 'Pendidikan Pancasila X'}
            </h2>
            <p className="mt-1 text-sm text-[#5A5248]">
              Kementerian, lembaga negara, dan dasar hukum terkait materi kelas X.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {institutions.map((inst) => (
              <article
                key={inst.id}
                className="rounded-2xl border border-[#1F1B16]/10 bg-white p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span
                    className="inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold text-white"
                    style={{ backgroundColor: accent }}
                  >
                    {inst.shortName}
                  </span>
                  <h3 className="text-base font-semibold text-[#1F1B16]">{inst.name}</h3>
                  <p className="text-xs sm:text-sm text-[#4F473E] leading-relaxed">{inst.role}</p>
                  <p className="rounded-lg bg-[#F6F7F2] px-3 py-2 text-[11px] text-[#5A5248]">
                    Dasar hukum: {inst.regulation}
                  </p>
                </div>
                <a
                  href={inst.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[#1F1B16]/14 bg-white px-3 text-xs font-semibold text-[#1F1B16] hover:bg-[#F6F7F2]"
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

  // ── SECTION 4: REFERENSI WEB (27 tautan resmi, tanpa PDF) ─────────────────
  const c1Label = isAntro ? 'Bab 2 · Diferensiasi (9)' : 'Bab 3 · Bhinneka (9)';
  const c2Label = isAntro ? 'Bab 3 · Stratifikasi (9)' : 'Bab 4 · NKRI (9)';

  return (
    <div className="h-full overflow-y-auto bg-[#F6F7F2] px-4 sm:px-6 lg:px-8 py-6 pb-24">
      <div className="mx-auto max-w-[1160px] space-y-5">
        <header>
          <h2 className="text-xl sm:text-2xl font-semibold text-[#1F1B16]">
            Referensi Web — {isAntro ? 'Antropologi X' : 'Pendidikan Pancasila X'}
          </h2>
          <p className="mt-1 text-sm text-[#5A5248]">
            27 tautan sumber belajar resmi dan terverifikasi (tanpa file PDF unduhan).
          </p>
        </header>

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
              className={`min-h-[38px] rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                refFilter === tab.id
                  ? 'border-[#1F1B16] bg-[#1F1B16] text-white'
                  : 'border-[#1F1B16]/12 bg-white text-[#5A5248]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredRefs.map((ref) => (
            <a
              key={ref.id}
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-xl border border-[#1F1B16]/10 bg-white p-4 flex flex-col justify-between gap-2 hover:border-[#1F1B16]/25 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#6E655A]">{ref.publisher}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#8A8175] group-hover:text-[#1F1B16]" />
                </div>
                <h3 className="text-sm font-semibold text-[#1F1B16]">{ref.title}</h3>
                <p className="text-xs text-[#5A5248] leading-relaxed">{ref.description}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};
