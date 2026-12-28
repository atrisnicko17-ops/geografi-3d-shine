import React, { useState } from 'react';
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
  terpadu: { label: 'Terpadu', color: '#166534', bg: '#ECF7F0' },
};

export const InstitutionsView: React.FC<InstitutionsViewProps> = ({
  initialTab = 'struktur',
}) => {
  const [subTab, setSubTab] = useState<InstitutionSubTab>(initialTab);
  const [sphereFilter, setSphereFilter] = useState<'semua' | AgencySphere>('semua');

  const filteredAgencies =
    sphereFilter === 'semua'
      ? INDONESIAN_AGENCIES
      : INDONESIAN_AGENCIES.filter((a) => a.spheres.includes(sphereFilter));

  const filteredRegulations =
    sphereFilter === 'semua'
      ? INDONESIAN_REGULATIONS
      : INDONESIAN_REGULATIONS.filter((r) => r.spheres.includes(sphereFilter));

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mx-auto max-w-[1200px] space-y-6 pb-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-[#1F1B16]/10 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#1F1B16]">
              Regulasi &amp; Lembaga Geosfer Indonesia
            </h2>
            <p className="mt-1 text-sm text-[#5A5248] max-w-2xl">
              Struktur kementerian, lembaga teknis, dan dasar hukum pemerintah RI yang mengelola litosfer, atmosfer, serta hidrosfer beserta tautan resminya.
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
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-all cursor-pointer ${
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

        {/* Filter Chips */}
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
                style={active ? { backgroundColor: f.color, color: '#FFFFFF', borderColor: f.color } : undefined}
                className={`min-h-[34px] rounded-lg border px-3 text-xs font-medium transition-all cursor-pointer ${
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

        {/* Tab 1: Visual Organizational Hierarchy */}
        {subTab === 'struktur' && (
          <div className="space-y-5">
            {/* Top Umbrella */}
            <div className="rounded-2xl border border-[#166534]/25 bg-[#ECF7F0] p-5 text-center">
              <p className="text-xs font-medium text-[#166534]">
                Koordinasi Lintas Kementerian &amp; LPNK
              </p>
              <h3 className="mt-1 text-base sm:text-lg font-semibold text-[#1F1B16]">
                Tata Kelola Kebumian, Lingkungan &amp; Mitigasi Bencana Nasional (UU 24/2007 &amp; UU 32/2009)
              </h3>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {['BNPB (Mitigasi)', 'BIG (Peta Dasar)', 'KLHK (Mutu Lingkungan)', 'BRIN (Riset Nasional)'].map(
                  (label) => (
                    <span
                      key={label}
                      className="rounded-lg border border-[#166534]/20 bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#1F1B16]"
                    >
                      {label}
                    </span>
                  )
                )}
              </div>
            </div>

            {/* 3 Domain Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  id: 'litosfer',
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
                  id: 'atmosfer',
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
                    { name: 'Kemenhub / Bandara (Meteo)', url: 'https://www.bmkg.go.id/' },
                  ],
                },
                {
                  id: 'hidrosfer',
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
              ].map((pillar) => {
                const PIcon = pillar.Icon;
                return (
                  <div
                    key={pillar.id}
                    className="flex flex-col rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4 transition-all hover:-translate-y-0.5 hover:shadow-md"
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
          </div>
        )}

        {/* Tab 2: Laws & Regulations */}
        {subTab === 'regulasi' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRegulations.map((reg) => (
              <article
                key={reg.id}
                className="group flex flex-col justify-between gap-3 rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 transition-all hover:-translate-y-0.5 hover:border-[#166534]/35 hover:shadow-md"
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAgencies.map((ag) => (
              <a
                key={ag.id}
                href={ag.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between gap-3 rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 transition-all hover:-translate-y-0.5 hover:border-[#1F1B16]/30 hover:shadow-md"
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
