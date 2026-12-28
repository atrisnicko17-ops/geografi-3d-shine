import React, { useEffect, useState } from 'react';
import {
  Building2,
  ExternalLink,
  Layers,
  Scale,
  ShieldCheck,
  Waves,
  Wind,
} from 'lucide-react';
import {
  INDONESIAN_AGENCIES,
  INDONESIAN_REGULATIONS,
  type AgencySphere,
} from '../../data/institutionsData';

export type InstitutionSubTab = 'struktur' | 'regulasi' | 'lembaga';

export interface InstitutionsViewProps {
  initialTab?: InstitutionSubTab;
}

const SPHERE_BADGE: Record<AgencySphere, { label: string; color: string; bg: string }> = {
  litosfer: { label: 'Litosfer', color: '#C84B31', bg: '#FDF1EE' },
  atmosfer: { label: 'Atmosfer', color: '#0B6FA4', bg: '#EAF5FC' },
  hidrosfer: { label: 'Hidrosfer', color: '#0D7A6F', bg: '#E9F7F5' },
  terpadu: { label: 'Lintas sektor', color: '#166534', bg: '#ECF7F0' },
};

const PILLARS = [
  {
    id: 'litosfer' as const,
    title: 'Pilar Litosfer',
    subtitle: 'Batuan, gempa, gunung api & tanah',
    color: '#C84B31',
    bg: '#FDF1EE',
    Icon: Layers,
    law: 'UU 24/2007 · UU 31/2009',
    members: [
      { name: 'PVMBG (MAGMA Indonesia)', url: 'https://magma.esdm.go.id/' },
      { name: 'Badan Geologi ESDM', url: 'https://geologi.esdm.go.id/' },
      { name: 'BMKG (Gempa & Tsunami)', url: 'https://www.bmkg.go.id/' },
      { name: 'BNPB / BPBD Daerah', url: 'https://bnpb.go.id/' },
    ],
  },
  {
    id: 'atmosfer' as const,
    title: 'Pilar Atmosfer',
    subtitle: 'Cuaca, iklim, udara & ozon',
    color: '#0B6FA4',
    bg: '#EAF5FC',
    Icon: Wind,
    law: 'UU 31/2009 · Perpres 98/2021',
    members: [
      { name: 'BMKG (Cuaca & Iklim)', url: 'https://www.bmkg.go.id/' },
      { name: 'KLHK (Kualitas Udara ISPU)', url: 'https://ispu.menlhk.go.id/' },
      { name: 'BRIN (Sains Atmosfer)', url: 'https://www.brin.go.id/' },
      { name: 'InfoBMKG Penerbangan', url: 'https://www.bmkg.go.id/' },
    ],
  },
  {
    id: 'hidrosfer' as const,
    title: 'Pilar Hidrosfer',
    subtitle: 'Sungai, DAS, akuifer & kelautan',
    color: '#0D7A6F',
    bg: '#E9F7F5',
    Icon: Waves,
    law: 'UU 17/2019 · UU 32/2014 · UNCLOS',
    members: [
      { name: 'PUPR (Ditjen Sumber Daya Air)', url: 'https://sda.pu.go.id/' },
      { name: 'KKP (Konservasi & Ekonomi Biru)', url: 'https://kkp.go.id/' },
      { name: 'PUSHIDROSAL (Peta Laut)', url: 'https://www.pushidrosal.id/' },
      { name: 'Badan Geologi (Air Tanah)', url: 'https://geologi.esdm.go.id/' },
    ],
  },
];

const UMBRELLA_AGENCIES = [
  { label: 'BNPB (Mitigasi)', spheres: ['terpadu', 'litosfer', 'atmosfer', 'hidrosfer'] as AgencySphere[], url: 'https://bnpb.go.id/' },
  { label: 'BIG (Peta Dasar)', spheres: ['terpadu', 'litosfer', 'hidrosfer'] as AgencySphere[], url: 'https://tanahair.indonesia.go.id/' },
  { label: 'KLHK (Mutu Lingkungan)', spheres: ['terpadu', 'atmosfer', 'hidrosfer', 'litosfer'] as AgencySphere[], url: 'https://www.menlhk.go.id/' },
  { label: 'BRIN (Riset Nasional)', spheres: ['terpadu', 'atmosfer', 'hidrosfer', 'litosfer'] as AgencySphere[], url: 'https://www.brin.go.id/' },
];

export const InstitutionsView: React.FC<InstitutionsViewProps> = ({
  initialTab = 'struktur',
}) => {
  const [subTab, setSubTab] = useState<InstitutionSubTab>(initialTab);
  const [sphereFilter, setSphereFilter] = useState<'semua' | AgencySphere>('semua');

  useEffect(() => {
    setSubTab(initialTab);
  }, [initialTab]);

  const filteredAgencies =
    sphereFilter === 'semua'
      ? INDONESIAN_AGENCIES
      : INDONESIAN_AGENCIES.filter((a) => a.spheres.includes(sphereFilter));

  const filteredRegulations =
    sphereFilter === 'semua'
      ? INDONESIAN_REGULATIONS
      : INDONESIAN_REGULATIONS.filter((r) => r.spheres.includes(sphereFilter));

  // Filter Struktur pillars & umbrella dynamically so EVERY filter button produces real change!
  const visiblePillars =
    sphereFilter === 'semua'
      ? PILLARS
      : sphereFilter === 'terpadu'
        ? PILLARS
        : PILLARS.filter((p) => p.id === sphereFilter);

  const visibleUmbrella =
    sphereFilter === 'semua'
      ? UMBRELLA_AGENCIES
      : UMBRELLA_AGENCIES.filter((u) => u.spheres.includes(sphereFilter));

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
      <div key={subTab} className="animate-panel-in mx-auto max-w-[1200px] space-y-6 pb-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-[#1F1B16]/10 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#1F1B16]">
              Regulasi &amp; Lembaga Geosfer Indonesia
            </h2>
            <p className="mt-1 text-sm text-[#5A5248] max-w-2xl">
              {subTab === 'struktur' &&
                'Pilih filter geosfer di bawah untuk melihat koordinasi lintas kementerian & pilar lembaga yang terkait.'}
              {subTab === 'regulasi' &&
                'Daftar Undang-Undang, PP, dan Perpres RI yang mengatur perlindungan tanah, udara, air, dan kelautan.'}
              {subTab === 'lembaga' &&
                'Direktori tautan resmi kementerian dan lembaga teknis kebumian Indonesia.'}
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-[#1F1B16]/10 bg-[#ECEEE8] p-1 shrink-0">
            {(
              [
                { id: 'struktur', label: 'Struktur', Icon: ShieldCheck },
                { id: 'regulasi', label: 'UU & Aturan', Icon: Scale },
                { id: 'lembaga', label: 'Tautan Resmi', Icon: Building2 },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = subTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSubTab(id)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-all cursor-pointer active:scale-95 ${
                    active
                      ? 'bg-[#FFFFFF] text-[#166534] shadow-sm'
                      : 'text-[#5A5248] hover:text-[#1F1B16]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Filter Chips — wired to ALL 3 tabs including Struktur! */}
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'semua', label: 'Semua geosfer', color: '#1F1B16' },
              { id: 'litosfer', label: 'Litosfer', color: '#C84B31' },
              { id: 'atmosfer', label: 'Atmosfer', color: '#0B6FA4' },
              { id: 'hidrosfer', label: 'Hidrosfer', color: '#0D7A6F' },
              { id: 'terpadu', label: 'Lintas sektor', color: '#166534' },
            ] as const
          ).map((f) => {
            const active = sphereFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSphereFilter(f.id)}
                style={
                  active
                    ? { backgroundColor: f.color, color: '#FFFFFF', borderColor: f.color }
                    : undefined
                }
                className={`min-h-[34px] rounded-lg border px-3 text-xs font-medium transition-all cursor-pointer active:scale-95 ${
                  active
                    ? 'shadow-sm'
                    : 'border-[#1F1B16]/12 bg-[#FFFFFF] text-[#5A5248] hover:-translate-y-0.5 hover:border-[#1F1B16]/30 hover:text-[#1F1B16]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Filtered Visual Organizational Hierarchy */}
        {subTab === 'struktur' && (
          <div key={`struktur-${sphereFilter}`} className="animate-panel-in space-y-5">
            <div className="rounded-2xl border border-[#166534]/25 bg-[#ECF7F0] p-5 text-center">
              <p className="text-xs font-medium text-[#166534]">
                {sphereFilter === 'terpadu'
                  ? 'Fokus Lintas Sektor & Koordinasi Nasional'
                  : sphereFilter === 'semua'
                    ? 'Koordinasi Lintas Kementerian & LPNK'
                    : `Lembaga Koordinator Terkait ${SPHERE_BADGE[sphereFilter].label}`}
              </p>
              <h3 className="mt-1 text-base sm:text-lg font-semibold text-[#1F1B16]">
                Tata Kelola Kebumian, Lingkungan &amp; Mitigasi Bencana Nasional (UU 24/2007 &amp; UU 32/2009)
              </h3>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {visibleUmbrella.map((u) => (
                  <a
                    key={u.label}
                    href={u.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="interactive-card inline-flex items-center gap-1.5 rounded-lg border border-[#166534]/25 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#1F1B16] hover:text-[#166534]"
                  >
                    <span>{u.label}</span>
                    <ExternalLink className="h-3 w-3 opacity-70" />
                  </a>
                ))}
              </div>
            </div>

            {sphereFilter !== 'terpadu' ? (
              <div
                className={`grid grid-cols-1 gap-4 ${
                  visiblePillars.length === 1 ? 'max-w-xl mx-auto' : 'md:grid-cols-3'
                }`}
              >
                {visiblePillars.map((pillar) => {
                  const PIcon = pillar.Icon;
                  return (
                    <div
                      key={pillar.id}
                      className="interactive-card flex flex-col rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4"
                    >
                      <div
                        style={{ backgroundColor: pillar.bg, color: pillar.color }}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5"
                      >
                        <PIcon className="h-5 w-5 shrink-0" />
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold">{pillar.title}</h4>
                          <p className="text-[11px] opacity-85 truncate">{pillar.subtitle}</p>
                        </div>
                      </div>

                      <p className="mt-3 font-mono-data text-[11px] text-[#6E655A]">
                        Payung hukum: {pillar.law}
                      </p>

                      <div className="mt-3 space-y-2 flex-1">
                        {pillar.members.map((m) => (
                          <a
                            key={m.name}
                            href={m.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-2 rounded-lg border border-[#1F1B16]/8 bg-[#F6F7F2] px-3 py-2 text-xs font-medium text-[#1F1B16] hover:border-[#1F1B16]/25 hover:bg-[#FFFFFF] transition-colors"
                          >
                            <span className="truncate">{m.name}</span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#6E655A]" />
                          </a>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {INDONESIAN_REGULATIONS.filter((r) => r.spheres.includes('terpadu')).map((reg) => (
                  <a
                    key={reg.id}
                    href={reg.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="interactive-card rounded-2xl border border-[#166534]/20 bg-[#FFFFFF] p-5 space-y-2"
                  >
                    <span className="font-mono-data text-xs font-semibold text-[#166534] bg-[#ECF7F0] rounded px-2 py-0.5">
                      {reg.code}
                    </span>
                    <h4 className="text-base font-semibold text-[#1F1B16]">{reg.title}</h4>
                    <p className="text-xs text-[#5A5248] leading-relaxed">{reg.summary}</p>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Laws & Regulations */}
        {subTab === 'regulasi' && (
          <div key={`reg-${sphereFilter}`} className="animate-panel-in grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRegulations.map((reg) => (
              <article
                key={reg.id}
                className="interactive-card flex flex-col justify-between gap-3 rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-data text-xs font-semibold text-[#166534] bg-[#ECF7F0] rounded-md px-2.5 py-0.5">
                      {reg.code}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {reg.spheres.map((sp) => (
                        <span
                          key={sp}
                          style={{ color: SPHERE_BADGE[sp].color, backgroundColor: SPHERE_BADGE[sp].bg }}
                          className="rounded px-2 py-0.5 text-[10px] font-medium"
                        >
                          {SPHERE_BADGE[sp].label}
                        </span>
                      ))}
                    </div>
                  </div>
                  <h3 className="text-base font-semibold text-[#1F1B16] leading-snug">
                    {reg.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#5A5248]">{reg.summary}</p>
                  <p className="rounded-lg bg-[#F6F7F2] px-3 py-2 text-xs text-[#1F1B16] border border-[#1F1B16]/8">
                    <strong>Relevansi Kelas 10:</strong> {reg.studentRelevance}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#1F1B16]/8 pt-3 text-xs">
                  <span className="text-[#6E655A]">Lembaga utama: {reg.leadAgency}</span>
                  <a
                    href={reg.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#166534] hover:underline shrink-0"
                  >
                    <span>Baca aturan</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Tab 3: Direct Agency Directory */}
        {subTab === 'lembaga' && (
          <div key={`lem-${sphereFilter}`} className="animate-panel-in grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAgencies.map((ag) => (
              <a
                key={ag.id}
                href={ag.url}
                target="_blank"
                rel="noopener noreferrer"
                className="interactive-card group flex flex-col justify-between gap-3 rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono-data text-xs font-semibold text-[#1F1B16] bg-[#ECEEE8] rounded-md px-2 py-0.5">
                        {ag.acronym}
                      </span>
                      <span className="ml-2 text-[11px] text-[#6E655A]">{ag.parentBody}</span>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[#6E655A] group-hover:text-[#1F1B16]" />
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-[#1F1B16] group-hover:underline">
                    {ag.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#5A5248]">{ag.role}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {ag.keyOutputs.map((out) => (
                      <span
                        key={out}
                        className="rounded-md border border-[#1F1B16]/10 bg-[#F6F7F2] px-2 py-0.5 text-[11px] text-[#5A5248]"
                      >
                        {out}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-[#1F1B16]/8 pt-2.5 text-[11px]">
                  <div className="flex flex-wrap gap-1">
                    {ag.spheres.map((sp) => (
                      <span
                        key={sp}
                        style={{ color: SPHERE_BADGE[sp].color, backgroundColor: SPHERE_BADGE[sp].bg }}
                        className="rounded px-1.5 py-0.5 font-medium"
                      >
                        {SPHERE_BADGE[sp].label}
                      </span>
                    ))}
                  </div>
                  <span className="font-mono-data text-[#166534] font-medium">{ag.portalLabel}</span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
