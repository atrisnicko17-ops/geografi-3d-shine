import React, { useEffect, useState } from 'react';
import {
  Building2,
  ExternalLink,
  Scale,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  INDONESIAN_AGENCIES,
  INDONESIAN_REGULATIONS,
  LPNK_DIRECT_AGENCIES,
  MINISTERIAL_ORG_TREE,
  type AgencySphere,
  type OrgNode,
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

const OrgBranchCard: React.FC<{ node: OrgNode; depth?: number }> = ({ node, depth = 0 }) => {
  const badge = SPHERE_BADGE[node.sphere];
  return (
    <div className={depth > 0 ? 'ml-5 border-l-2 border-[#166534]/20 pl-4 mt-2.5' : ''}>
      <a
        href={node.url}
        target="_blank"
        rel="noopener noreferrer"
        className="interactive-card group block rounded-xl border border-[#1F1B16]/12 bg-[#FFFFFF] p-3.5"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono-data text-[10px] font-medium text-[#6E655A] bg-[#ECEEE8] rounded px-1.5 py-0.5">
                {node.roleTitle}
              </span>
              <span
                style={{ color: badge.color, backgroundColor: badge.bg }}
                className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
              >
                {badge.label}
              </span>
            </div>
            <h4 className="mt-1.5 text-sm font-semibold text-[#1F1B16] leading-snug group-hover:underline">
              {node.agencyName}
            </h4>
          </div>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#6E655A] group-hover:text-[#166534] mt-1" />
        </div>

        <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-[#F6F7F2] px-2.5 py-1.5 text-xs text-[#1F1B16]">
          <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#166534]" />
          <span className="truncate">
            <strong>{node.leaderName}</strong>{' '}
            <span className="text-[#6E655A]">· {node.leaderTitle}</span>
          </span>
        </div>
      </a>

      {node.children && node.children.length > 0 && (
        <div>
          {node.children.map((child) => (
            <OrgBranchCard key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

export const InstitutionsView: React.FC<InstitutionsViewProps> = ({
  initialTab = 'struktur',
}) => {
  const [subTab, setSubTab] = useState<InstitutionSubTab>(initialTab);
  const [sphereFilter, setSphereFilter] = useState<'semua' | AgencySphere>('semua');

  useEffect(() => {
    setSubTab(initialTab);
  }, [initialTab]);

  const filterMatchesNode = (node: OrgNode): boolean => {
    if (sphereFilter === 'semua') return true;
    if (node.sphere === sphereFilter) return true;
    if (node.children) return node.children.some(filterMatchesNode);
    return false;
  };

  const visibleMinistries = MINISTERIAL_ORG_TREE.filter(filterMatchesNode);
  const visibleLpnk = LPNK_DIRECT_AGENCIES.filter(
    (n) => sphereFilter === 'semua' || n.sphere === sphereFilter
  );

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
      <div key={subTab} className="animate-panel-in mx-auto max-w-[1220px] space-y-6 pb-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-[#1F1B16]/10 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#1F1B16]">
              Regulasi &amp; Struktur Lembaga Geosfer RI
            </h2>
            <p className="mt-1 text-sm text-[#5A5248] max-w-2xl">
              {subTab === 'struktur' &&
                'Peta struktur organisasi lengkap dari Presiden RI, Kementerian & nama Menteri, hingga Eselon I/Kepala Badan & unit teknis (Kabinet Merah Putih 2025–2026).'}
              {subTab === 'regulasi' &&
                'Daftar Undang-Undang, PP, dan Perpres RI pengatur tanah, udara, air, dan kelautan.'}
              {subTab === 'lembaga' &&
                'Direktori tautan resmi kementerian dan lembaga teknis beserta nama pejabat pimpinannya.'}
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

        {/* Dynamic Filter Chips */}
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

        {/* Tab 1: Complete Top-Down Ministerial Org Chart Tree */}
        {subTab === 'struktur' && (
          <div key={`tree-${sphereFilter}`} className="animate-panel-in space-y-6">
            {/* Root Node: Presiden RI */}
            <div className="mx-auto max-w-lg rounded-2xl border-2 border-[#166534] bg-[#ECF7F0] p-4 text-center shadow-sm">
              <p className="font-mono-data text-[11px] font-semibold text-[#166534]">
                Pimpinan Pemerintahan Republik Indonesia
              </p>
              <h3 className="mt-1 text-lg font-semibold text-[#1F1B16]">
                Presiden RI · Kabinet Merah Putih
              </h3>
              <p className="mt-0.5 text-xs text-[#5A5248]">
                Membawahi Kementerian Teknis &amp; Lembaga Pemerintah Nonkementerian (LPNK)
              </p>
            </div>

            {/* Branch A: Kementerian Teknis -> Eselon I -> Unit Teknis */}
            {visibleMinistries.length > 0 && (
              <section className="space-y-3">
                <h3 className="text-sm font-semibold text-[#1F1B16] border-b border-[#1F1B16]/10 pb-2">
                  Jalur Kementerian Teknis (Menteri → Eselon I → Unit Teknis)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {visibleMinistries.map((min) => (
                    <OrgBranchCard key={min.id} node={min} />
                  ))}
                </div>
              </section>
            )}

            {/* Branch B: LPNK & Kotama TNI AL */}
            {visibleLpnk.length > 0 && (
              <section className="space-y-3">
                <h3 className="text-sm font-semibold text-[#1F1B16] border-b border-[#1F1B16]/10 pb-2">
                  Lembaga Pemerintah Nonkementerian (LPNK) &amp; Hidrografi TNI AL
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {visibleLpnk.map((lpnk) => (
                    <OrgBranchCard key={lpnk.id} node={lpnk} />
                  ))}
                </div>
              </section>
            )}

            <p className="text-[11px] text-[#6E655A] border-t border-[#1F1B16]/10 pt-3">
              Catatan: Nama pejabat mencerminkan susunan Kabinet Merah Putih hasil pembaruan resmi hingga tahun 2026; klik setiap kartu untuk membuka situs resmi dan memverifikasi struktur terbaru.
            </p>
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
                  <div className="flex items-center gap-1.5 rounded-lg bg-[#ECF7F0] px-2.5 py-1.5 text-xs text-[#1F1B16]">
                    <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#166534]" />
                    <span className="truncate">
                      <strong>{ag.leaderName}</strong> · {ag.leaderTitle}
                    </span>
                  </div>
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
