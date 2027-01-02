import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  ListTree,
  Minus,
  Network,
  Plus,
  RotateCcw,
  Scale,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  SOCIAL_INSTITUTION_DATASETS,
  flattenSocialOrgNodes,
  type SocialDomainId,
  type SocialDomainMeta,
  type SocialOrgNode,
  type SocialSubjectId,
} from '../../data/socialInstitutionsData';

export type SocialInstitutionSubTab = 'struktur' | 'regulasi' | 'lembaga';

export interface SocialInstitutionsViewProps {
  subjectId: SocialSubjectId;
  initialTab?: SocialInstitutionSubTab;
}

const SVG_WIDTH = 1320;
const ANT_SVG_HEIGHT = 790;
const PKN_SVG_HEIGHT = 908;
const ZOOM_MIN = 0.6;
const ZOOM_MAX = 1.6;
const ZOOM_STEP = 0.15;

/** Cleanly wraps text for pure SVG <tspan> rendering (zero foreignObject so Canvas PNG export never taints). */
function wrapSvgText(text: string, maxChars: number, maxLines = 2): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  const consumedWords = lines.join(' ').split(/\s+/).filter(Boolean).length;
  if (consumedWords < words.length && lines.length > 0) {
    const lastIdx = lines.length - 1;
    const base = lines[lastIdx].replace(/[.,;:]+$/, '');
    lines[lastIdx] =
      base.length > maxChars - 1
        ? `${base.slice(0, maxChars - 2).trimEnd()}…`
        : `${base}…`;
  }

  return lines;
}

function nodeMatchesFilter(
  node: SocialOrgNode,
  filter: 'semua' | SocialDomainId
): boolean {
  if (filter === 'semua') return true;
  return node.domains.includes(filter);
}

interface SvgOrgBoxProps {
  node: SocialOrgNode;
  domainMeta: SocialDomainMeta;
  x: number;
  y: number;
  width: number;
  height: number;
  active: boolean;
  dashed?: boolean;
  highlighted?: boolean;
  accentLabel?: string;
}

const SvgOrgBox: React.FC<SvgOrgBoxProps> = ({
  node,
  domainMeta,
  x,
  y,
  width,
  height,
  active,
  dashed = false,
  highlighted = false,
  accentLabel,
}) => {
  const maxTitleChars = Math.max(22, Math.floor((width - 28) / 7.5));
  const maxLeaderChars = Math.max(26, Math.floor((width - 28) / 6.2));
  const titleLines = wrapSvgText(node.shortName, maxTitleChars, 2);
  const leaderText = node.leaderName ?? node.leaderTitle;
  const leaderLines = wrapSvgText(leaderText, maxLeaderChars, height >= 114 ? 2 : 1);
  const badgeText = accentLabel ?? node.roleTitle;
  const pillW = 66;
  const badgeWidth = Math.min(width - pillW - 26, Math.max(58, badgeText.length * 5.6 + 14));
  const titleY = y + 40;
  const leaderY = titleY + titleLines.length * 14 + 5;
  const showRoleSubline = Boolean(node.leaderName) && height >= 112;
  const maxRoleChars = Math.max(28, Math.floor((width - 28) / 5.4));

  return (
    <a
      href={node.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${node.agencyName} — buka portal resmi ${node.portalLabel}`}
      className="cursor-pointer focus:outline-none"
    >
      <g
        style={{
          opacity: active ? 1 : 0.2,
          transition: 'opacity 180ms ease, filter 180ms ease',
        }}
      >
        {/* Subtle drop shadow layer */}
        <rect
          x={x}
          y={y + 2}
          width={width}
          height={height}
          rx={10}
          fill="#111827"
          fillOpacity={0.04}
        />
        {/* Card body */}
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={10}
          fill={highlighted ? '#FFF8F9' : '#FFFFFF'}
          stroke={active ? (highlighted ? domainMeta.color : domainMeta.border) : '#D5D2C8'}
          strokeWidth={active ? (highlighted ? 2.2 : 1.6) : 1}
          strokeDasharray={dashed ? '6 4' : undefined}
        />
        {/* Left color indicator bar */}
        <rect
          x={x + 1}
          y={y + 10}
          width={4}
          height={height - 20}
          rx={2}
          fill={domainMeta.color}
        />

        {/* Role badge */}
        <rect
          x={x + 13}
          y={y + 10}
          width={badgeWidth}
          height={16}
          rx={4}
          fill={dashed ? '#F3EEFE' : '#F1F3F6'}
        />
        <text
          x={x + 19}
          y={y + 21}
          fill={dashed ? '#5B21B6' : '#524B42'}
          fontSize={8.4}
          fontWeight={600}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
        >
          {badgeText.length > 24 ? `${badgeText.slice(0, 23)}…` : badgeText}
        </text>

        {/* Domain pill on right */}
        <rect
          x={x + width - pillW - 10}
          y={y + 10}
          width={pillW}
          height={16}
          rx={4}
          fill={domainMeta.bg}
        />
        <text
          x={x + width - pillW / 2 - 10}
          y={y + 21}
          textAnchor="middle"
          fill={domainMeta.color}
          fontSize={8.2}
          fontWeight={700}
          fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        >
          {domainMeta.shortLabel}
        </text>

        {/* Agency short name */}
        <text
          x={x + 14}
          y={titleY}
          fill="#111827"
          fontSize={12.4}
          fontWeight={700}
          fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        >
          {titleLines.map((line, idx) => (
            <tspan key={`${node.id}-t-${idx}`} x={x + 14} dy={idx === 0 ? 0 : 14}>
              {line}
            </tspan>
          ))}
        </text>

        {/* Leader name (or office title when leaderName is null) */}
        <text
          x={x + 14}
          y={leaderY}
          fill={node.leaderName ? '#3D3730' : '#6B7280'}
          fontSize={9.6}
          fontWeight={node.leaderName ? 600 : 500}
          fontStyle={node.leaderName ? 'normal' : 'italic'}
          fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        >
          {leaderLines.map((line, idx) => (
            <tspan key={`${node.id}-l-${idx}`} x={x + 14} dy={idx === 0 ? 0 : 12}>
              {line}
            </tspan>
          ))}
        </text>

        {showRoleSubline && (
          <text
            x={x + 14}
            y={leaderY + leaderLines.length * 12 + 2}
            fill="#736B60"
            fontSize={8.8}
            fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
          >
            {node.leaderTitle.length > maxRoleChars
              ? `${node.leaderTitle.slice(0, maxRoleChars - 1)}…`
              : node.leaderTitle}
          </text>
        )}

        {/* Portal link footer */}
        <line
          x1={x + 14}
          y1={y + height - 20}
          x2={x + width - 14}
          y2={y + height - 20}
          stroke="#111827"
          strokeOpacity={0.07}
          strokeWidth={1}
        />
        <text
          x={x + 14}
          y={y + height - 8}
          fill={domainMeta.color}
          fontSize={8.5}
          fontWeight={600}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
        >
          {node.portalLabel}
        </text>
        <text
          x={x + width - 14}
          y={y + height - 8}
          textAnchor="end"
          fill={domainMeta.color}
          fontSize={9.5}
          fontWeight={700}
          fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        >
          ↗
        </text>
      </g>
    </a>
  );
};

interface InstitutionCardProps {
  node: SocialOrgNode;
  domainMeta: SocialDomainMeta;
  accentColor: string;
}

const InstitutionCard: React.FC<InstitutionCardProps> = ({
  node,
  domainMeta,
  accentColor,
}) => {
  const isIndependent = node.group === 'lembaga-independen';

  return (
    <article
      className={`interactive-card flex flex-col justify-between gap-3 rounded-2xl border bg-[#FFFFFF] p-4 sm:p-5 ${
        isIndependent ? 'border-dashed border-[#7C3AED]/40' : 'border-[#111827]/12'
      }`}
    >
      <div className="space-y-2.5">
        {/* Badges row */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`font-mono-data rounded px-2 py-0.5 text-xs font-semibold ${
              isIndependent
                ? 'bg-[#F3EEFE] text-[#5B21B6]'
                : 'bg-[#F1F3F6] text-[#524B42]'
            }`}
          >
            {node.roleTitle}
          </span>
          <span
            style={{ color: domainMeta.color, backgroundColor: domainMeta.bg }}
            className="rounded px-2 py-0.5 text-xs font-semibold"
          >
            {domainMeta.label}
          </span>
        </div>

        {/* Full agency name */}
        <div>
          <h4 className="text-sm sm:text-[15px] font-semibold text-[#111827] leading-snug">
            {node.agencyName}
          </h4>
          <p className="mt-0.5 text-xs text-[#6B7280]">{node.parentBody}</p>
        </div>

        {/* Leader name & title — NEVER truncated */}
        <div className="flex items-start gap-2 text-xs text-[#111827] border-t border-[#111827]/8 pt-2.5">
          <UserCheck
            className="h-3.5 w-3.5 shrink-0 mt-0.5"
            style={{ color: accentColor }}
          />
          <div className="leading-snug">
            {node.leaderName ? (
              <>
                <span className="font-semibold text-[#111827]">{node.leaderName}</span>
                <span className="block text-xs text-[#6B7280]">{node.leaderTitle}</span>
              </>
            ) : (
              <>
                <span className="font-medium text-[#4B5563]">{node.leaderTitle}</span>
                <span className="block text-xs text-[#6B7280] italic">
                  Unit struktural di bawah kementerian
                </span>
              </>
            )}
          </div>
        </div>

        {/* Unit description */}
        <p className="text-xs leading-relaxed text-[#4B5563]">{node.unitDescription}</p>
      </div>

      {/* Footer official link */}
      <div className="flex items-center justify-between gap-2 border-t border-[#111827]/8 pt-2.5 text-xs">
        <span className="font-mono-data text-xs text-[#6B7280] break-all">
          {node.portalLabel}
        </span>
        <a
          href={node.url}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: accentColor }}
          className="inline-flex shrink-0 items-center gap-1 font-semibold hover:underline"
        >
          <span>Situs resmi</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
};

export const SocialInstitutionsView: React.FC<SocialInstitutionsViewProps> = ({
  subjectId,
  initialTab = 'struktur',
}) => {
  const dataset = SOCIAL_INSTITUTION_DATASETS[subjectId];
  const [subTab, setSubTab] = useState<SocialInstitutionSubTab>(initialTab);
  const [domainFilter, setDomainFilter] = useState<'semua' | SocialDomainId>('semua');
  const [openGroup, setOpenGroup] = useState<'state' | 'ministry' | 'independent' | null>(null);
  const [chartViewMode, setChartViewMode] = useState<'bagan' | 'daftar'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? 'daftar' : 'bagan'
  );
  const [zoom, setZoom] = useState<number>(1);
  const [exportState, setExportState] = useState<'idle' | 'saving' | 'done'>('idle');
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    setSubTab(initialTab);
  }, [initialTab]);

  // Reset filter, zoom & open dropdown when switching between Antropologi and PKN
  useEffect(() => {
    setDomainFilter('semua');
    setOpenGroup(null);
    setZoom(1);
    setExportState('idle');
  }, [subjectId]);

  const domainMap = useMemo(() => {
    const map: Partial<Record<SocialDomainId, SocialDomainMeta>> = {};
    for (const d of dataset.domains) {
      map[d.id] = d;
    }
    return map;
  }, [dataset.domains]);

  const getDomainMeta = (id: SocialDomainId): SocialDomainMeta =>
    domainMap[id] ?? dataset.domains[0];

  const allStateNodes = useMemo(() => dataset.stateBodies ?? [], [dataset.stateBodies]);
  const allMinistryNodes = useMemo(
    () => flattenSocialOrgNodes(dataset.ministerialTree),
    [dataset.ministerialTree]
  );

  const visibleStateNodes = useMemo(
    () => allStateNodes.filter((n) => nodeMatchesFilter(n, domainFilter)),
    [allStateNodes, domainFilter]
  );

  const visibleMinistryNodes = useMemo(
    () => allMinistryNodes.filter((n) => nodeMatchesFilter(n, domainFilter)),
    [allMinistryNodes, domainFilter]
  );

  const visibleIndependentNodes = useMemo(
    () => dataset.independentAgencies.filter((n) => nodeMatchesFilter(n, domainFilter)),
    [dataset.independentAgencies, domainFilter]
  );

  const allDirectoryNodes = useMemo(
    () => [...allStateNodes, ...allMinistryNodes, ...dataset.independentAgencies],
    [allStateNodes, allMinistryNodes, dataset.independentAgencies]
  );

  const filteredDirectoryNodes = useMemo(
    () => allDirectoryNodes.filter((n) => nodeMatchesFilter(n, domainFilter)),
    [allDirectoryNodes, domainFilter]
  );

  const filteredRegulations = useMemo(
    () =>
      domainFilter === 'semua'
        ? dataset.regulations
        : dataset.regulations.filter((r) => r.domains.includes(domainFilter)),
    [dataset.regulations, domainFilter]
  );

  const svgHeight = subjectId === 'antropologi' ? ANT_SVG_HEIGHT : PKN_SVG_HEIGHT;

  const handleZoomOut = () =>
    setZoom((z) => Math.max(ZOOM_MIN, Number((z - ZOOM_STEP).toFixed(2))));
  const handleZoomIn = () =>
    setZoom((z) => Math.min(ZOOM_MAX, Number((z + ZOOM_STEP).toFixed(2))));
  const handleZoomReset = () => setZoom(1);

  /** Exports the interactive SVG diagram at crisp 2× resolution as a downloadable PNG. */
  const handleExportPng = () => {
    const svgEl = svgRef.current;
    if (!svgEl || exportState === 'saving') return;

    setExportState('saving');
    try {
      const clone = svgEl.cloneNode(true) as SVGSVGElement;
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', String(SVG_WIDTH));
      clone.setAttribute('height', String(svgHeight));

      const serialized = new XMLSerializer().serializeToString(clone);
      const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);

      const img = new Image();
      img.onload = () => {
        const scale = 2;
        const canvas = document.createElement('canvas');
        canvas.width = SVG_WIDTH * scale;
        canvas.height = svgHeight * scale;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#FBFCF8';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          const pngUrl = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.href = pngUrl;
          link.download = dataset.exportFilename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
        URL.revokeObjectURL(blobUrl);
        setExportState('done');
        window.setTimeout(() => setExportState('idle'), 2000);
      };
      img.onerror = () => {
        URL.revokeObjectURL(blobUrl);
        setExportState('idle');
      };
      img.src = blobUrl;
    } catch {
      setExportState('idle');
    }
  };

  // ── Geometry for Antropologi SVG ───────────────────────────────────────────
  const antMinW = 228;
  const antMinGap = 20;
  const antMinStartX = 50;
  const antMinCenters = dataset.ministerialTree.map(
    (_, idx) => antMinStartX + idx * (antMinW + antMinGap) + antMinW / 2
  );

  // ── Geometry for PKN SVG ───────────────────────────────────────────────────
  const pknColW = 286;
  const pknColGap = 25;
  const pknColStartX = 50;
  const pknColCenters = [0, 1, 2, 3].map(
    (idx) => pknColStartX + idx * (pknColW + pknColGap) + pknColW / 2
  );

  // ── Shared 3-column bottom band geometry (LPNK + Independent) ─────────────
  const indW = 386;
  const indGap = 31;
  const indStartX = 50;
  const indCenters = [0, 1, 2].map(
    (idx) => indStartX + idx * (indW + indGap) + indW / 2
  );

  const anyMinistryActive = dataset.ministerialTree.some(
    (m) =>
      nodeMatchesFilter(m, domainFilter) ||
      (m.children?.some((c) => nodeMatchesFilter(c, domainFilter)) ?? false)
  );
  const firstIndActive = dataset.independentAgencies[0]
    ? nodeMatchesFilter(dataset.independentAgencies[0], domainFilter)
    : false;
  const otherIndActive = dataset.independentAgencies
    .slice(1)
    .some((n) => nodeMatchesFilter(n, domainFilter));

  const filterOptions: ReadonlyArray<{
    id: 'semua' | SocialDomainId;
    label: string;
    color: string;
  }> = [
    { id: 'semua', label: 'Semua', color: '#111827' },
    ...dataset.domains.map((d) => ({ id: d.id, label: d.label, color: d.color })),
  ];

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden px-4 sm:px-6 lg:px-8 py-6">
      <div
        key={`${subjectId}-${subTab}`}
        className="animate-panel-in mx-auto max-w-[1260px] space-y-6 pb-10"
      >
        {/* Header & Sub-tab Switcher */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-[#111827]/10 pb-4">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111827]">
              {dataset.pageTitle}
            </h2>
            <p className="mt-1 text-sm text-[#4B5563] max-w-2xl">
              {subTab === 'struktur' &&
                (subjectId === 'antropologi'
                  ? 'Bagan struktur organisasi interaktif (Hibrida) dari Presiden RI, Kementerian Teknis (5), LPNK Statistik (BPS), hingga Lembaga Independen (Komnas HAM & MKRI) — lengkap dengan kartu ringkas di bawah.'
                  : 'Bagan struktur ketatanegaraan interaktif (Hibrida) berdasarkan UUD NRI 1945: Lembaga Negara Sejajar (Trias Politika), Jalur Eksekutif & Sishankamrata Presiden RI, serta BPIP dan Lembaga Pengawasan Independen.')}
              {subTab === 'regulasi' &&
                (subjectId === 'antropologi'
                  ? 'Daftar UUD NRI 1945, Undang-Undang, Inpres, dan Putusan MK RI pengatur kebudayaan, bahasa daerah, kerukunan, gender, dan anti-diskriminasi.'
                  : 'Daftar pasal kunci UUD NRI 1945, Undang-Undang, dan Perpres RI pengatur kewarganegaraan, lambang negara, pertahanan semesta, dan pembinaan Pancasila.')}
              {subTab === 'lembaga' &&
                'Direktori tautan resmi kementerian, lembaga negara, dan badan independen beserta nama pejabat pimpinannya.'}
            </p>
          </div>

          <div className="inline-flex w-fit max-w-full flex-wrap rounded-xl border border-[#111827]/10 bg-[#F1F3F6] p-1 shrink-0">
            {(
              [
                { id: 'struktur', label: 'Struktur Organisasi', Icon: ShieldCheck },
                { id: 'regulasi', label: 'Regulasi & UU', Icon: Scale },
                { id: 'lembaga', label: 'Daftar Lembaga', Icon: Building2 },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = subTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSubTab(id)}
                  style={active ? { color: dataset.accentColor } : undefined}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-all cursor-pointer active:scale-95 ${
                    active
                      ? 'bg-[#FFFFFF] shadow-sm font-semibold'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {filterOptions.map((f) => {
            const active = domainFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setDomainFilter(f.id)}
                style={
                  active
                    ? { backgroundColor: f.color, color: '#FFFFFF', borderColor: f.color }
                    : undefined
                }
                className={`min-h-[36px] rounded-lg border px-3 text-xs font-medium transition-all cursor-pointer active:scale-95 ${
                  active
                    ? 'shadow-sm'
                    : 'border-[#111827]/12 bg-[#FFFFFF] text-[#4B5563] hover:-translate-y-0.5 hover:border-[#111827]/30 hover:text-[#111827]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: HYBRID INTERACTIVE SVG ORG CHART + COMPACT RESPONSIVE CARDS */}
        {subTab === 'struktur' && (
          <div className="space-y-8">
            <section className="space-y-3">
              {/* Toolbar: Mode Bagan/Daftar Toggle + Zoom Controls + Download PNG */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm sm:text-base font-semibold text-[#111827]">
                    Bagan Struktur Organisasi Interaktif
                  </h3>
                  <p className="text-xs text-[#6B7280]">
                    {chartViewMode === 'bagan'
                      ? 'Klik kotak lembaga langsung di bagan untuk membuka situs resminya.'
                      : 'Tampilan daftar hierarki ramah layar kecil — tap lembaga untuk membuka portal resminya.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Mode Bagan vs Mode Daftar Toggle */}
                  <div
                    role="group"
                    aria-label="Pilih mode tampilan struktur"
                    className="inline-flex items-center rounded-lg border border-[#111827]/12 bg-[#F1F3F6] p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setChartViewMode('bagan')}
                      aria-pressed={chartViewMode === 'bagan'}
                      style={chartViewMode === 'bagan' ? { color: dataset.accentColor } : undefined}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors cursor-pointer ${
                        chartViewMode === 'bagan'
                          ? 'bg-[#FFFFFF] shadow-xs'
                          : 'text-[#4B5563] hover:text-[#111827]'
                      }`}
                    >
                      <Network className="h-3.5 w-3.5" />
                      <span>Mode Bagan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartViewMode('daftar')}
                      aria-pressed={chartViewMode === 'daftar'}
                      style={chartViewMode === 'daftar' ? { color: dataset.accentColor } : undefined}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors cursor-pointer ${
                        chartViewMode === 'daftar'
                          ? 'bg-[#FFFFFF] shadow-xs'
                          : 'text-[#4B5563] hover:text-[#111827]'
                      }`}
                    >
                      <ListTree className="h-3.5 w-3.5" />
                      <span>Mode Daftar</span>
                    </button>
                  </div>

                  {chartViewMode === 'bagan' && (
                    <>
                      {/* Zoom controls */}
                      <div
                        role="group"
                        aria-label="Kontrol perbesaran bagan"
                        className="inline-flex items-center rounded-lg border border-[#111827]/12 bg-[#FFFFFF] p-0.5"
                      >
                        <button
                          type="button"
                          onClick={handleZoomOut}
                          disabled={zoom <= ZOOM_MIN}
                          aria-label="Perkecil bagan"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#111827] hover:bg-[#F1F3F6] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="font-mono-data min-w-[48px] text-center text-xs font-semibold text-[#111827]">
                          {Math.round(zoom * 100)}%
                        </span>
                        <button
                          type="button"
                          onClick={handleZoomIn}
                          disabled={zoom >= ZOOM_MAX}
                          aria-label="Perbesar bagan"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#111827] hover:bg-[#F1F3F6] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleZoomReset}
                          title="Reset ukuran ke 100%"
                          className="ml-0.5 inline-flex h-10 items-center gap-1 rounded-md border-l border-[#111827]/10 px-2.5 text-xs font-medium text-[#4B5563] hover:bg-[#F1F3F6] hover:text-[#111827] cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Reset</span>
                        </button>
                      </div>

                      {/* Export PNG button */}
                      <button
                        type="button"
                        onClick={handleExportPng}
                        disabled={exportState === 'saving'}
                        style={{ backgroundColor: dataset.accentColor }}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold text-[#FFFFFF] shadow-sm transition-opacity hover:opacity-90 active:scale-95 cursor-pointer disabled:opacity-60"
                      >
                        {exportState === 'done' ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>PNG tersimpan</span>
                          </>
                        ) : (
                          <>
                            <Download className="h-3.5 w-3.5" />
                            <span>
                              {exportState === 'saving' ? 'Membuat PNG…' : 'Unduh Bagan PNG'}
                            </span>
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {chartViewMode === 'daftar' ? (
                <div className="rounded-2xl border border-[#111827]/12 bg-[#FBFCF8] p-4 sm:p-5 space-y-5">
                  {visibleStateNodes.length > 0 && (
                    <div className="space-y-2.5">
                      <h4
                        style={{ color: dataset.accentColor }}
                        className="font-mono-data text-xs font-bold uppercase tracking-wide"
                      >
                        Lembaga Negara Sejajar (Trias Politika · UUD NRI 1945)
                      </h4>
                      <ul className="space-y-2 border-l-2 border-[#111827]/20 pl-3.5">
                        {visibleStateNodes.map((node) => {
                          const dm = getDomainMeta(node.domain);
                          return (
                            <li
                              key={`outline-state-${node.id}`}
                              className="rounded-xl border border-[#111827]/10 bg-white p-3.5 flex items-start justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <span
                                  style={{ color: dm.color, backgroundColor: dm.bg }}
                                  className="inline-block rounded px-2 py-0.5 text-xs font-semibold mb-1"
                                >
                                  {node.roleTitle} · {dm.shortLabel}
                                </span>
                                <p className="text-sm font-semibold text-[#111827]">{node.agencyName}</p>
                                <p className="text-xs text-[#4B5563]">
                                  {node.leaderName ? `${node.leaderName} (${node.leaderTitle})` : node.leaderTitle}
                                </p>
                              </div>
                              <a
                                href={node.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: dataset.accentColor }}
                                className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-lg border border-[#E4E7EC] px-2.5 text-xs font-semibold hover:bg-[#F7F8FA]"
                              >
                                <span>Portal</span>
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}

                  {/* Ministerial / Executive Outline */}
                  <div className="space-y-2.5">
                    <h4
                      style={{ color: dataset.accentColor }}
                      className="font-mono-data text-xs font-bold uppercase tracking-wide"
                    >
                      {subjectId === 'pkn'
                        ? 'Jalur Eksekutif & Sishankamrata (Di Bawah Presiden RI)'
                        : 'Jalur Kementerian Teknis & Unit Eselon I (Di Bawah Presiden RI)'}
                    </h4>
                    <ol className="space-y-2.5 border-l-2 border-[#111827]/20 pl-3.5">
                      {dataset.ministerialTree.map((min) => {
                        const child = min.children?.[0];
                        const matches =
                          nodeMatchesFilter(min, domainFilter) ||
                          (child ? nodeMatchesFilter(child, domainFilter) : false);
                        if (!matches) return null;
                        const dm = getDomainMeta(min.domain);
                        return (
                          <li
                            key={`outline-min-${min.id}`}
                            className="rounded-xl border border-[#111827]/10 bg-white p-3.5 space-y-2.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <span
                                  style={{ color: dm.color, backgroundColor: dm.bg }}
                                  className="inline-block rounded px-2 py-0.5 text-xs font-semibold mb-1"
                                >
                                  {min.roleTitle} · {dm.shortLabel}
                                </span>
                                <p className="text-sm font-semibold text-[#111827]">{min.agencyName}</p>
                                <p className="text-xs text-[#4B5563]">
                                  {min.leaderName ? `${min.leaderName} (${min.leaderTitle})` : min.leaderTitle}
                                </p>
                              </div>
                              <a
                                href={min.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: dataset.accentColor }}
                                className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-lg border border-[#E4E7EC] px-2.5 text-xs font-semibold hover:bg-[#F7F8FA]"
                              >
                                <span>Portal</span>
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </div>
                            {child && (
                              <div className="border-l-2 border-[#111827]/15 pl-3 flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[#111827]">
                                    ↳ {child.agencyName}
                                  </p>
                                  <p className="text-xs text-[#6B7280]">
                                    {child.leaderName || child.leaderTitle}
                                  </p>
                                </div>
                                <a
                                  href={child.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{ color: dataset.accentColor }}
                                  className="shrink-0 text-xs font-semibold hover:underline"
                                >
                                  Situs ↗
                                </a>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {/* Independent / LPNK Outline */}
                  {visibleIndependentNodes.length > 0 && (
                    <div className="space-y-2.5">
                      <h4
                        style={{ color: dataset.accentColor }}
                        className="font-mono-data text-xs font-bold uppercase tracking-wide"
                      >
                        {subjectId === 'pkn'
                          ? 'Pembinaan Ideologi & Pengawasan Independen'
                          : 'LPNK & Lembaga Independen / Yudikatif'}
                      </h4>
                      <ul className="space-y-2 border-l-2 border-dashed border-[#7C3AED]/45 pl-3.5">
                        {visibleIndependentNodes.map((node) => {
                          const dm = getDomainMeta(node.domain);
                          return (
                            <li
                              key={`outline-ind-${node.id}`}
                              className="rounded-xl border border-dashed border-[#111827]/20 bg-white p-3.5 flex items-start justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <span
                                  style={{ color: dm.color, backgroundColor: dm.bg }}
                                  className="inline-block rounded px-2 py-0.5 text-xs font-semibold mb-1"
                                >
                                  {node.roleTitle} · {dm.shortLabel}
                                </span>
                                <p className="text-sm font-semibold text-[#111827]">{node.agencyName}</p>
                                <p className="text-xs text-[#4B5563]">
                                  {node.leaderName ? `${node.leaderName} (${node.leaderTitle})` : node.leaderTitle}
                                </p>
                              </div>
                              <a
                                href={node.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: dataset.accentColor }}
                                className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-lg border border-[#E4E7EC] px-2.5 text-xs font-semibold hover:bg-[#F7F8FA]"
                              >
                                <span>Portal</span>
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* Mobile-only swipe/zoom hint */}
                  <p className="sm:hidden text-xs text-[#6B7280] leading-snug">
                    Geser bagan ke kanan/kiri, gunakan tombol + / −, atau beralih ke Mode Daftar.
                  </p>

                  {/* Scrollable Bordered Viewer */}
                  <div className="w-full overflow-x-auto rounded-2xl border border-[#111827]/12 bg-[#FBFCF8] p-2 sm:p-4 shadow-sm">
                <div
                  style={{
                    width: zoom === 1 ? '100%' : `${Math.round(zoom * 100)}%`,
                    minWidth: zoom === 1 ? undefined : `${Math.round(760 * zoom)}px`,
                    transition: 'width 180ms ease',
                  }}
                  className={
                    zoom === 1 ? 'mx-auto w-full min-w-[780px] lg:min-w-0' : 'mx-auto'
                  }
                >
                  <svg
                    ref={svgRef}
                    viewBox={`0 0 ${SVG_WIDTH} ${svgHeight}`}
                    className="block h-auto w-full select-none"
                    role="img"
                    aria-label={dataset.svgTitle}
                  >
                    {/* Canvas background */}
                    <rect x={0} y={0} width={SVG_WIDTH} height={svgHeight} fill="#FBFCF8" />

                    {/* Subtle dot grid pattern */}
                    <defs>
                      <pattern
                        id={`org-social-grid-${subjectId}`}
                        width="28"
                        height="28"
                        patternUnits="userSpaceOnUse"
                      >
                        <circle cx="1.5" cy="1.5" r="1" fill="#111827" fillOpacity="0.06" />
                      </pattern>
                    </defs>
                    <rect
                      x={0}
                      y={0}
                      width={SVG_WIDTH}
                      height={svgHeight}
                      fill={`url(#org-social-grid-${subjectId})`}
                    />

                    {/* Header Title inside SVG (included in PNG export) */}
                    <text
                      x={50}
                      y={34}
                      fill="#111827"
                      fontSize={17.5}
                      fontWeight={700}
                      fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                    >
                      {dataset.svgTitle}
                    </text>
                    <text
                      x={50}
                      y={52}
                      fill="#4B5563"
                      fontSize={10.8}
                      fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                    >
                      {dataset.svgSubtitle}
                    </text>

                    {/* Domain Legend inside SVG top-right */}
                    <g transform="translate(856, 22)">
                      {dataset.domains.map((dom, i) => {
                        const lx = i * 105;
                        return (
                          <g key={dom.id} transform={`translate(${lx}, 0)`}>
                            <rect
                              x={0}
                              y={0}
                              width={98}
                              height={22}
                              rx={6}
                              fill={dom.bg}
                              stroke={dom.border}
                              strokeWidth={1}
                            />
                            <circle cx={11} cy={11} r={3.5} fill={dom.color} />
                            <text
                              x={20}
                              y={14.5}
                              fill={dom.color}
                              fontSize={9}
                              fontWeight={700}
                              fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                            >
                              {dom.shortLabel}
                            </text>
                          </g>
                        );
                      })}
                    </g>

                    {/* ================= ANTROPOLOGI CHART ================= */}
                    {subjectId === 'antropologi' && (
                      <>
                        {/* Thick command spine: Presiden -> 5 Ministries */}
                        <line x1={660} y1={142} x2={660} y2={170} stroke="#111827" strokeWidth={3} />
                        <line
                          x1={antMinCenters[0]}
                          y1={170}
                          x2={antMinCenters[antMinCenters.length - 1]}
                          y2={170}
                          stroke={anyMinistryActive ? '#111827' : '#B9B5AC'}
                          strokeWidth={3}
                        />
                        {/* Left bypass spine down to BPS (LPNK directly under Presiden RI) */}
                        <path
                          d={`M ${antMinCenters[0]} 170 L 22 170 L 22 486 L ${indCenters[0]} 486 L ${indCenters[0]} 522`}
                          fill="none"
                          stroke={firstIndActive ? '#111827' : '#B9B5AC'}
                          strokeWidth={3}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle cx={22} cy={170} r={4} fill="#111827" />
                        <circle cx={22} cy={486} r={4} fill="#111827" />

                        {/* Ministry drops (thick 3px) + Eselon I drops (thin 1.5px) */}
                        {dataset.ministerialTree.map((min, idx) => {
                          const cx = antMinCenters[idx];
                          const minActive =
                            nodeMatchesFilter(min, domainFilter) ||
                            (min.children?.some((c) => nodeMatchesFilter(c, domainFilter)) ?? false);
                          const eselonActive = min.children?.[0]
                            ? nodeMatchesFilter(min.children[0], domainFilter)
                            : false;
                          return (
                            <g key={`ant-conn-${min.id}`}>
                              <line
                                x1={cx}
                                y1={170}
                                x2={cx}
                                y2={200}
                                stroke={minActive ? '#111827' : '#CCC8BE'}
                                strokeWidth={3}
                              />
                              {min.children?.[0] && (
                                <line
                                  x1={cx}
                                  y1={304}
                                  x2={cx}
                                  y2={332}
                                  stroke={eselonActive ? '#6B7280' : '#CCC8BE'}
                                  strokeWidth={1.5}
                                />
                              )}
                            </g>
                          );
                        })}

                        {/* Dashed vertical divider between BPS (LPNK) and Independent bodies */}
                        <line
                          x1={451.5}
                          y1={476}
                          x2={451.5}
                          y2={656}
                          stroke="#7C3AED"
                          strokeOpacity={0.35}
                          strokeWidth={1.75}
                          strokeDasharray="6 4"
                        />

                        {/* Dashed coordination/oversight line linking Komnas HAM & MKRI */}
                        <line
                          x1={451.5}
                          y1={486}
                          x2={indCenters[2]}
                          y2={486}
                          stroke={otherIndActive ? '#7C3AED' : '#CCC8BE'}
                          strokeWidth={1.75}
                          strokeDasharray="6 4"
                        />
                        {[1, 2].map((idx) => {
                          const cx = indCenters[idx];
                          const active = dataset.independentAgencies[idx]
                            ? nodeMatchesFilter(dataset.independentAgencies[idx], domainFilter)
                            : false;
                          return (
                            <g key={`ant-ind-conn-${idx}`}>
                              <line
                                x1={cx}
                                y1={486}
                                x2={cx}
                                y2={522}
                                stroke={active ? '#7C3AED' : '#CCC8BE'}
                                strokeWidth={1.75}
                                strokeDasharray="6 4"
                              />
                              <circle
                                cx={cx}
                                cy={486}
                                r={3.5}
                                fill={active ? '#7C3AED' : '#CCC8BE'}
                              />
                            </g>
                          );
                        })}

                        {/* Section Labels */}
                        <g>
                          <rect
                            x={46}
                            y={179}
                            width={420}
                            height={17}
                            rx={4}
                            fill="#FBFCF8"
                            stroke="#B45309"
                            strokeOpacity={0.28}
                            strokeWidth={1}
                          />
                          <text
                            x={54}
                            y={191}
                            fill="#92400E"
                            fontSize={9}
                            fontWeight={700}
                            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                          >
                            JALUR KEMENTERIAN TEKNIS (5) · MENTERI → ESELON I / PUSAT
                          </text>
                        </g>

                        <g>
                          <rect
                            x={50}
                            y={498}
                            width={298}
                            height={17}
                            rx={4}
                            fill="#FBFCF8"
                            stroke="#B45309"
                            strokeOpacity={0.28}
                            strokeWidth={1}
                          />
                          <text
                            x={58}
                            y={510}
                            fill="#92400E"
                            fontSize={9}
                            fontWeight={700}
                            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                          >
                            LPNK STATISTIK (1) · DI BAWAH PRESIDEN RI
                          </text>
                        </g>

                        <g>
                          <rect
                            x={467}
                            y={498}
                            width={436}
                            height={17}
                            rx={4}
                            fill="#F3EEFE"
                            stroke="#7C3AED"
                            strokeOpacity={0.35}
                            strokeWidth={1}
                          />
                          <text
                            x={475}
                            y={510}
                            fill="#5B21B6"
                            fontSize={9}
                            fontWeight={700}
                            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                          >
                            LEMBAGA INDEPENDEN &amp; YUDIKATIF (2) · PENGAWASAN &amp; KONSTITUSI
                          </text>
                        </g>

                        {/* Root Node: Presiden RI */}
                        <g>
                          <rect
                            x={455}
                            y={74}
                            width={410}
                            height={70}
                            rx={14}
                            fill="#111827"
                            fillOpacity={0.05}
                          />
                          <rect
                            x={455}
                            y={72}
                            width={410}
                            height={70}
                            rx={14}
                            fill="#FEF3C7"
                            stroke="#B45309"
                            strokeWidth={2.2}
                          />
                          <text
                            x={660}
                            y={93}
                            textAnchor="middle"
                            fill="#92400E"
                            fontSize={9.5}
                            fontWeight={700}
                            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                          >
                            PIMPINAN PEMERINTAHAN REPUBLIK INDONESIA
                          </text>
                          <text
                            x={660}
                            y={114}
                            textAnchor="middle"
                            fill="#111827"
                            fontSize={16}
                            fontWeight={700}
                            fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                          >
                            Presiden RI · Kabinet Merah Putih
                          </text>
                          <text
                            x={660}
                            y={131}
                            textAnchor="middle"
                            fill="#4B5563"
                            fontSize={10}
                            fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                          >
                            Prabowo Subianto · Membawahi Kementerian Teknis &amp; LPNK (BPS)
                          </text>
                        </g>

                        {/* Band A: 5 Ministries + Eselon I */}
                        {dataset.ministerialTree.map((min, idx) => {
                          const bx = antMinStartX + idx * (antMinW + antMinGap);
                          const eselon1 = min.children?.[0];
                          return (
                            <g key={`svg-ant-col-${min.id}`}>
                              <SvgOrgBox
                                node={min}
                                domainMeta={getDomainMeta(min.domain)}
                                x={bx}
                                y={200}
                                width={antMinW}
                                height={104}
                                active={nodeMatchesFilter(min, domainFilter)}
                              />
                              {eselon1 && (
                                <SvgOrgBox
                                  node={eselon1}
                                  domainMeta={getDomainMeta(eselon1.domain)}
                                  x={bx}
                                  y={332}
                                  width={antMinW}
                                  height={104}
                                  active={nodeMatchesFilter(eselon1, domainFilter)}
                                />
                              )}
                            </g>
                          );
                        })}

                        {/* Band B: BPS (LPNK) + Komnas HAM & MKRI (Independent dashed) */}
                        {dataset.independentAgencies.map((ag, idx) => {
                          const bx = indStartX + idx * (indW + indGap);
                          const isIndep = ag.group === 'lembaga-independen';
                          return (
                            <SvgOrgBox
                              key={`svg-ant-ind-${ag.id}`}
                              node={ag}
                              domainMeta={getDomainMeta(ag.domain)}
                              x={bx}
                              y={522}
                              width={indW}
                              height={126}
                              active={nodeMatchesFilter(ag, domainFilter)}
                              dashed={isIndep}
                            />
                          );
                        })}

                        <text
                          x={868}
                          y={666}
                          textAnchor="middle"
                          fill="#5B21B6"
                          fontSize={8.8}
                          fontStyle="italic"
                          fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                        >
                          Lembaga negara independen &amp; yudikatif — bukan bawahan struktural Presiden RI
                        </text>

                        {/* Legend inside SVG (Antropologi) */}
                        <g transform="translate(50, 686)">
                          <rect
                            x={0}
                            y={0}
                            width={1220}
                            height={64}
                            rx={10}
                            fill="#FFFFFF"
                            stroke="#111827"
                            strokeOpacity={0.14}
                            strokeWidth={1}
                          />
                          <text
                            x={16}
                            y={18}
                            fill="#111827"
                            fontSize={9}
                            fontWeight={700}
                            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                          >
                            LEGENDA JENIS GARIS (STANDAR TATA NASKAH DINAS RI)
                          </text>

                          {/* Thick solid */}
                          <line x1={16} y1={38} x2={60} y2={38} stroke="#111827" strokeWidth={3} strokeLinecap="round" />
                          <text x={70} y={36} fill="#111827" fontSize={9.6} fontWeight={700} fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif">
                            Garis Lurus Tebal — Komando Langsung
                          </text>
                          <text x={70} y={49} fill="#6B7280" fontSize={8.8} fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif">
                            Hierarki langsung Presiden RI → Kementerian Teknis &amp; LPNK (BPS)
                          </text>

                          {/* Thin solid */}
                          <line x1={424} y1={38} x2={468} y2={38} stroke="#6B7280" strokeWidth={1.5} strokeLinecap="round" />
                          <text x={478} y={36} fill="#111827" fontSize={9.6} fontWeight={700} fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif">
                            Garis Lurus Tipis — Subordinasi Struktural
                          </text>
                          <text x={478} y={49} fill="#6B7280" fontSize={8.8} fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif">
                            Teknis internal Menteri → Ditjen / Badan / Pusat (mis. Badan Bahasa)
                          </text>

                          {/* Dashed */}
                          <line x1={832} y1={38} x2={876} y2={38} stroke="#7C3AED" strokeWidth={1.75} strokeDasharray="6 4" />
                          <text x={886} y={36} fill="#5B21B6" fontSize={9.6} fontWeight={700} fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif">
                            Garis Putus-Putus — Koordinasi / Pengawasan Independen
                          </text>
                          <text x={886} y={49} fill="#6B7280" fontSize={8.8} fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif">
                            Kemandirian pengawasan HAM &amp; konstitusi (Komnas HAM, MKRI)
                          </text>
                        </g>

                        {/* Footer caption */}
                        <text
                          x={50}
                          y={772}
                          fill="#6B7280"
                          fontSize={9.5}
                          fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                        >
                          Klik kotak lembaga untuk membuka situs resmi pemerintah · Filter bidang Antropologi tersedia pada tampilan web interaktif.
                        </text>
                      </>
                    )}

                    {/* ================= PKN (TRIAS POLITIKA) CHART ================= */}
                    {subjectId === 'pkn' && (
                      <>
                        {/* UUD 1945 Root Banner */}
                        <g>
                          <rect x={380} y={74} width={560} height={58} rx={13} fill="#111827" fillOpacity={0.05} />
                          <rect x={380} y={72} width={560} height={58} rx={13} fill="#FFF1F2" stroke="#BE123C" strokeWidth={2.2} />
                          <text
                            x={660}
                            y={93}
                            textAnchor="middle"
                            fill="#9F1239"
                            fontSize={9.4}
                            fontWeight={700}
                            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                          >
                            KONSTITUSI TERTINGGI NEGARA KESATUAN REPUBLIK INDONESIA
                          </text>
                          <text
                            x={660}
                            y={114}
                            textAnchor="middle"
                            fill="#111827"
                            fontSize={15.5}
                            fontWeight={700}
                            fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                          >
                            UUD NRI Tahun 1945 · Kedaulatan Rakyat &amp; Trias Politika
                          </text>
                        </g>

                        {/* Band A Connectors: Thin solid coordination / checks-and-balances bus */}
                        <line x1={660} y1={130} x2={660} y2={174} stroke="#6B7280" strokeWidth={1.75} />
                        <line
                          x1={pknColCenters[0]}
                          y1={174}
                          x2={pknColCenters[3]}
                          y2={174}
                          stroke="#6B7280"
                          strokeWidth={1.75}
                        />
                        {pknColCenters.map((cx, idx) => (
                          <g key={`pkn-state-conn-${idx}`}>
                            <line x1={cx} y1={174} x2={cx} y2={190} stroke="#6B7280" strokeWidth={1.75} />
                            <circle cx={cx} cy={174} r={3.5} fill="#BE123C" />
                          </g>
                        ))}

                        {/* Section Label Band A */}
                        <g>
                          <rect
                            x={50}
                            y={148}
                            width={524}
                            height={17}
                            rx={4}
                            fill="#FBFCF8"
                            stroke="#BE123C"
                            strokeOpacity={0.28}
                            strokeWidth={1}
                          />
                          <text
                            x={58}
                            y={160}
                            fill="#9F1239"
                            fontSize={9}
                            fontWeight={700}
                            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                          >
                            LEMBAGA NEGARA SEJAJAR (4) · CHECKS AND BALANCES (UUD NRI 1945)
                          </text>
                        </g>

                        {/* Band A Boxes: MPR, DPR, Presiden RI, MKRI */}
                        {(dataset.stateBodies ?? []).map((body, idx) => {
                          const bx = pknColStartX + idx * (pknColW + pknColGap);
                          return (
                            <SvgOrgBox
                              key={`svg-pkn-state-${body.id}`}
                              node={body}
                              domainMeta={getDomainMeta(body.domain)}
                              x={bx}
                              y={190}
                              width={pknColW}
                              height={104}
                              active={nodeMatchesFilter(body, domainFilter)}
                              highlighted={body.id === 'presiden-ri'}
                            />
                          );
                        })}

                        {/* Band B Connectors: Thick command spine dropping directly from Presiden RI (index 2, cx = 815) */}
                        <line
                          x1={pknColCenters[2]}
                          y1={294}
                          x2={pknColCenters[2]}
                          y2={326}
                          stroke="#111827"
                          strokeWidth={3}
                        />
                        <line
                          x1={pknColCenters[0]}
                          y1={326}
                          x2={pknColCenters[3]}
                          y2={326}
                          stroke={anyMinistryActive ? '#111827' : '#B9B5AC'}
                          strokeWidth={3}
                        />

                        {/* Left bypass spine from Presiden bus down to BPIP (Perpres 7/2018) */}
                        <path
                          d={`M ${pknColCenters[0]} 326 L 22 326 L 22 624 L ${indCenters[0]} 624 L ${indCenters[0]} 660`}
                          fill="none"
                          stroke={firstIndActive ? '#111827' : '#B9B5AC'}
                          strokeWidth={3}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle cx={22} cy={326} r={4} fill="#111827" />
                        <circle cx={22} cy={624} r={4} fill="#111827" />

                        {/* 4 Executive Column drops */}
                        {dataset.ministerialTree.map((min, idx) => {
                          const cx = pknColCenters[idx];
                          const minActive =
                            nodeMatchesFilter(min, domainFilter) ||
                            (min.children?.some((c) => nodeMatchesFilter(c, domainFilter)) ?? false);
                          const childActive = min.children?.[0]
                            ? nodeMatchesFilter(min.children[0], domainFilter)
                            : false;
                          const isSishankamrata = min.id === 'tni-ri';
                          return (
                            <g key={`pkn-exec-conn-${min.id}`}>
                              <line
                                x1={cx}
                                y1={326}
                                x2={cx}
                                y2={360}
                                stroke={minActive ? '#111827' : '#CCC8BE'}
                                strokeWidth={3}
                              />
                              {min.children?.[0] && (
                                <line
                                  x1={cx}
                                  y1={464}
                                  x2={cx}
                                  y2={490}
                                  stroke={
                                    childActive
                                      ? isSishankamrata
                                        ? '#1E3A8A'
                                        : '#6B7280'
                                      : '#CCC8BE'
                                  }
                                  strokeWidth={isSishankamrata ? 1.75 : 1.5}
                                  strokeDasharray={isSishankamrata ? '5 3' : undefined}
                                />
                              )}
                            </g>
                          );
                        })}

                        {/* Section Label Band B */}
                        <g>
                          <rect
                            x={50}
                            y={336}
                            width={524}
                            height={17}
                            rx={4}
                            fill="#FBFCF8"
                            stroke="#111827"
                            strokeOpacity={0.22}
                            strokeWidth={1}
                          />
                          <text
                            x={58}
                            y={348}
                            fill="#111827"
                            fontSize={9}
                            fontWeight={700}
                            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                          >
                            EKSEKUTIF &amp; SISHANKAMRATA (4) · KOMANDO LANGSUNG PRESIDEN RI
                          </text>
                        </g>

                        {/* Band B Boxes: Kemhan, Kemenkum, Kemenkop, TNI + Children */}
                        {dataset.ministerialTree.map((min, idx) => {
                          const bx = pknColStartX + idx * (pknColW + pknColGap);
                          const child = min.children?.[0];
                          return (
                            <g key={`svg-pkn-exec-${min.id}`}>
                              <SvgOrgBox
                                node={min}
                                domainMeta={getDomainMeta(min.domain)}
                                x={bx}
                                y={360}
                                width={pknColW}
                                height={104}
                                active={nodeMatchesFilter(min, domainFilter)}
                              />
                              {child && (
                                <SvgOrgBox
                                  node={child}
                                  domainMeta={getDomainMeta(child.domain)}
                                  x={bx}
                                  y={490}
                                  width={pknColW}
                                  height={102}
                                  active={nodeMatchesFilter(child, domainFilter)}
                                />
                              )}
                            </g>
                          );
                        })}

                        {/* Band C Connectors: Dashed divider + independent oversight bus */}
                        <line
                          x1={451.5}
                          y1={614}
                          x2={451.5}
                          y2={786}
                          stroke="#BE123C"
                          strokeOpacity={0.35}
                          strokeWidth={1.75}
                          strokeDasharray="6 4"
                        />
                        <line
                          x1={451.5}
                          y1={624}
                          x2={indCenters[2]}
                          y2={624}
                          stroke={otherIndActive ? '#BE123C' : '#CCC8BE'}
                          strokeWidth={1.75}
                          strokeDasharray="6 4"
                        />
                        {[1, 2].map((idx) => {
                          const cx = indCenters[idx];
                          const active = dataset.independentAgencies[idx]
                            ? nodeMatchesFilter(dataset.independentAgencies[idx], domainFilter)
                            : false;
                          return (
                            <g key={`pkn-ind-conn-${idx}`}>
                              <line
                                x1={cx}
                                y1={624}
                                x2={cx}
                                y2={660}
                                stroke={active ? '#BE123C' : '#CCC8BE'}
                                strokeWidth={1.75}
                                strokeDasharray="6 4"
                              />
                              <circle
                                cx={cx}
                                cy={624}
                                r={3.5}
                                fill={active ? '#BE123C' : '#CCC8BE'}
                              />
                            </g>
                          );
                        })}

                        {/* Section Labels Band C */}
                        <g>
                          <rect
                            x={50}
                            y={636}
                            width={344}
                            height={17}
                            rx={4}
                            fill="#FBFCF8"
                            stroke="#B45309"
                            strokeOpacity={0.28}
                            strokeWidth={1}
                          />
                          <text
                            x={58}
                            y={648}
                            fill="#92400E"
                            fontSize={9}
                            fontWeight={700}
                            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                          >
                            PEMBINAAN IDEOLOGI (1) · PERPRES 7/2018 (BPIP)
                          </text>
                        </g>

                        <g>
                          <rect
                            x={467}
                            y={636}
                            width={436}
                            height={17}
                            rx={4}
                            fill="#FFF1F2"
                            stroke="#BE123C"
                            strokeOpacity={0.35}
                            strokeWidth={1}
                          />
                          <text
                            x={475}
                            y={648}
                            fill="#9F1239"
                            fontSize={9}
                            fontWeight={700}
                            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                          >
                            LEMBAGA PENGAWASAN INDEPENDEN (2) · HAM &amp; PELAYANAN PUBLIK
                          </text>
                        </g>

                        {/* Band C Boxes: BPIP, Komnas HAM, Ombudsman RI */}
                        {dataset.independentAgencies.map((ag, idx) => {
                          const bx = indStartX + idx * (indW + indGap);
                          const isIndep = ag.group === 'lembaga-independen';
                          return (
                            <SvgOrgBox
                              key={`svg-pkn-ind-${ag.id}`}
                              node={ag}
                              domainMeta={getDomainMeta(ag.domain)}
                              x={bx}
                              y={660}
                              width={indW}
                              height={120}
                              active={nodeMatchesFilter(ag, domainFilter)}
                              dashed={isIndep}
                            />
                          );
                        })}

                        {/* Legend inside SVG (PKN) */}
                        <g transform="translate(50, 804)">
                          <rect
                            x={0}
                            y={0}
                            width={1220}
                            height={64}
                            rx={10}
                            fill="#FFFFFF"
                            stroke="#111827"
                            strokeOpacity={0.14}
                            strokeWidth={1}
                          />
                          <text
                            x={16}
                            y={18}
                            fill="#111827"
                            fontSize={9}
                            fontWeight={700}
                            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                          >
                            LEGENDA JENIS GARIS (KETATANEGARAAN &amp; TATA NASKAH DINAS RI)
                          </text>

                          {/* Thick solid */}
                          <line x1={16} y1={38} x2={60} y2={38} stroke="#111827" strokeWidth={3} strokeLinecap="round" />
                          <text x={70} y={36} fill="#111827" fontSize={9.6} fontWeight={700} fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif">
                            Garis Lurus Tebal — Komando Langsung
                          </text>
                          <text x={70} y={49} fill="#6B7280" fontSize={8.8} fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif">
                            Hierarki langsung Presiden RI → Kementerian, TNI/Polri &amp; BPIP
                          </text>

                          {/* Thin solid */}
                          <line x1={424} y1={38} x2={468} y2={38} stroke="#6B7280" strokeWidth={1.5} strokeLinecap="round" />
                          <text x={478} y={36} fill="#111827" fontSize={9.6} fontWeight={700} fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif">
                            Garis Lurus Tipis — Sejajar / Subordinasi Internal
                          </text>
                          <text x={478} y={49} fill="#6B7280" fontSize={8.8} fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif">
                            Checks &amp; balances MPR–DPR–Presiden–MKRI &amp; Menteri → Eselon I
                          </text>

                          {/* Dashed */}
                          <line x1={832} y1={38} x2={876} y2={38} stroke="#BE123C" strokeWidth={1.75} strokeDasharray="6 4" />
                          <text x={886} y={36} fill="#9F1239" fontSize={9.6} fontWeight={700} fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif">
                            Garis Putus-Putus — Koordinasi / Pengawasan Independen
                          </text>
                          <text x={886} y={49} fill="#6B7280" fontSize={8.8} fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif">
                            Sinergi TNI–Polri &amp; kemandirian Komnas HAM serta Ombudsman RI
                          </text>
                        </g>

                        {/* Footer caption */}
                        <text
                          x={50}
                          y={890}
                          fill="#6B7280"
                          fontSize={9.5}
                          fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                        >
                          Klik kotak lembaga untuk membuka situs resmi negara · Filter bidang Pendidikan Pancasila tersedia pada tampilan web interaktif.
                        </text>
                      </>
                    )}
                  </svg>
                </div>
              </div>

              {/* Compact readable HTML legend below SVG (helpful on mobile screens) */}
              <div
                aria-label="Legenda jenis garis bagan struktur organisasi"
                className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-x-5 sm:gap-y-2 rounded-xl border border-[#111827]/10 bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#4B5563]"
              >
                <span className="font-mono-data text-xs font-semibold uppercase tracking-wide text-[#111827]">
                  Jenis garis:
                </span>
                <div className="flex items-center gap-2">
                  <svg width="28" height="8" aria-hidden="true" className="shrink-0">
                    <line x1="0" y1="4" x2="28" y2="4" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                  <span>
                    <strong className="text-[#111827]">Tebal solid</strong> — Komando langsung (Presiden → Kementerian / LPNK)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <svg width="28" height="8" aria-hidden="true" className="shrink-0">
                    <line x1="0" y1="4" x2="28" y2="4" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  <span>
                    <strong className="text-[#111827]">Tipis solid</strong> —{' '}
                    {subjectId === 'pkn'
                      ? 'Hubungan sejajar Trias Politika & subordinasi Eselon I'
                      : 'Subordinasi internal (Menteri → Eselon I / Pusat)'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <svg width="28" height="8" aria-hidden="true" className="shrink-0">
                    <line
                      x1="0"
                      y1="4"
                      x2="28"
                      y2="4"
                      stroke={subjectId === 'pkn' ? '#BE123C' : '#7C3AED'}
                      strokeWidth="1.75"
                      strokeDasharray="5 3"
                    />
                  </svg>
                  <span>
                    <strong style={{ color: subjectId === 'pkn' ? '#BE123C' : '#7C3AED' }}>
                      Putus-putus
                    </strong>{' '}
                    — Koordinasi, pengawasan fungsional &amp; lembaga independen
                  </span>
                </div>
              </div>
                </>
              )}
            </section>

            {/* BOTTOM SECTION: Horizontal Collapsible Dropdown Bar + Detail Cards */}
            <section className="space-y-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#111827]">
                    Detail Lembaga &amp; Pimpinan per Kelompok
                  </h3>
                  <span className="text-xs text-[#6B7280]">
                    Pilih salah satu kelompok untuk membuka kartu rincian
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      {
                        id: 'state',
                        label: 'Lembaga Negara Sejajar',
                        nodes: visibleStateNodes,
                      },
                      {
                        id: 'ministry',
                        label:
                          subjectId === 'pkn'
                            ? 'Eksekutif & Sishankamrata'
                            : 'Kementerian Teknis & Unit',
                        nodes: visibleMinistryNodes,
                      },
                      {
                        id: 'independent',
                        label:
                          subjectId === 'pkn'
                            ? 'Pembinaan & Pengawasan'
                            : 'LPNK & Lembaga Independen',
                        nodes: visibleIndependentNodes,
                      },
                    ] as const
                  )
                    .filter((g) => g.nodes.length > 0)
                    .map((group) => {
                      const isOpen = openGroup === group.id;
                      return (
                        <button
                          key={group.id}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`social-inst-panel-${subjectId}-${group.id}`}
                          onClick={() =>
                            setOpenGroup((prev) => (prev === group.id ? null : group.id))
                          }
                          style={
                            isOpen
                              ? {
                                  borderColor: dataset.accentColor,
                                  backgroundColor: dataset.accentSoftBg,
                                  color: dataset.accentInk,
                                }
                              : undefined
                          }
                          className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
                            isOpen
                              ? 'shadow-sm'
                              : 'border-[#111827]/12 bg-[#FFFFFF] text-[#111827] hover:border-[#111827]/30 hover:bg-[#F7F8FA]'
                          }`}
                        >
                          <span>{group.label}</span>
                          <span
                            style={
                              isOpen
                                ? { backgroundColor: dataset.accentColor, color: '#FFFFFF' }
                                : undefined
                            }
                            className={`font-mono-data rounded-md px-1.5 py-0.5 text-xs font-semibold ${
                              isOpen ? '' : 'bg-[#F1F3F6] text-[#4B5563]'
                            }`}
                          >
                            {group.nodes.length}
                          </span>
                          {isOpen ? (
                            <ChevronUp className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
                          )}
                        </button>
                      );
                    })}
                </div>
              </div>

              {openGroup === 'state' && visibleStateNodes.length > 0 && (
                <div
                  id={`social-inst-panel-${subjectId}-state`}
                  className="animate-panel-in space-y-3 rounded-2xl border border-[#111827]/10 bg-[#F7F8FA] p-4"
                >
                  <div className="flex items-baseline justify-between gap-2 border-b border-[#111827]/10 pb-2">
                    <h4 className="text-sm font-semibold text-[#111827]">
                      Lembaga Negara Sejajar (Trias Politika · UUD NRI 1945)
                    </h4>
                    <span className="font-mono-data text-xs text-[#6B7280]">
                      {visibleStateNodes.length} lembaga
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {visibleStateNodes.map((node) => (
                      <InstitutionCard
                        key={node.id}
                        node={node}
                        domainMeta={getDomainMeta(node.domain)}
                        accentColor={dataset.accentColor}
                      />
                    ))}
                  </div>
                </div>
              )}

              {openGroup === 'ministry' && visibleMinistryNodes.length > 0 && (
                <div
                  id={`social-inst-panel-${subjectId}-ministry`}
                  className="animate-panel-in space-y-3 rounded-2xl border border-[#111827]/10 bg-[#F7F8FA] p-4"
                >
                  <div className="flex items-baseline justify-between gap-2 border-b border-[#111827]/10 pb-2">
                    <h4 className="text-sm font-semibold text-[#111827]">
                      {subjectId === 'pkn'
                        ? 'Kementerian, Eselon I & Pertahanan-Keamanan (Di Bawah Presiden RI)'
                        : 'Kementerian Teknis & Unit Eselon I / Pusat'}
                    </h4>
                    <span className="font-mono-data text-xs text-[#6B7280]">
                      {visibleMinistryNodes.length} instansi
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {visibleMinistryNodes.map((node) => (
                      <InstitutionCard
                        key={node.id}
                        node={node}
                        domainMeta={getDomainMeta(node.domain)}
                        accentColor={dataset.accentColor}
                      />
                    ))}
                  </div>
                </div>
              )}

              {openGroup === 'independent' && visibleIndependentNodes.length > 0 && (
                <div
                  id={`social-inst-panel-${subjectId}-independent`}
                  className="animate-panel-in space-y-3 rounded-2xl border border-[#111827]/10 bg-[#F7F8FA] p-4"
                >
                  <div className="flex items-baseline justify-between gap-2 border-b border-[#111827]/10 pb-2">
                    <h4 className="text-sm font-semibold text-[#111827]">
                      {subjectId === 'pkn'
                        ? 'Lembaga Pembinaan Ideologi & Pengawasan Independen'
                        : 'LPNK & Lembaga Independen / Yudikatif'}
                    </h4>
                    <span className="font-mono-data text-xs text-[#6B7280]">
                      {visibleIndependentNodes.length} lembaga
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {visibleIndependentNodes.map((node) => (
                      <InstitutionCard
                        key={node.id}
                        node={node}
                        domainMeta={getDomainMeta(node.domain)}
                        accentColor={dataset.accentColor}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>

            <p className="text-xs text-[#6B7280] border-t border-[#111827]/10 pt-3">
              {dataset.footnote}
            </p>
          </div>
        )}

        {/* TAB 2: REGULASI & UU */}
        {subTab === 'regulasi' && (
          <div
            key={`reg-${subjectId}-${domainFilter}`}
            className="animate-panel-in grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {filteredRegulations.map((reg) => (
              <article
                key={reg.id}
                className="interactive-card flex flex-col justify-between gap-3 rounded-2xl border border-[#111827]/10 bg-[#FFFFFF] p-5"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      style={{
                        color: dataset.accentInk,
                        backgroundColor: dataset.accentSoftBg,
                      }}
                      className="font-mono-data text-xs font-semibold rounded-md px-2.5 py-0.5"
                    >
                      {reg.code}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {reg.domains.map((domId) => {
                        const dm = getDomainMeta(domId);
                        return (
                          <span
                            key={domId}
                            style={{ color: dm.color, backgroundColor: dm.bg }}
                            className="rounded px-2 py-0.5 text-xs font-medium"
                          >
                            {dm.shortLabel}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  <h3 className="text-base font-semibold text-[#111827] leading-snug">
                    {reg.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#4B5563]">{reg.summary}</p>
                  <p className="rounded-lg bg-[#F7F8FA] px-3 py-2 text-xs text-[#111827] border border-[#111827]/8">
                    <strong>Relevansi Kelas 10:</strong> {reg.studentRelevance}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#111827]/8 pt-3 text-xs">
                  <span className="text-[#6B7280]">Lembaga utama: {reg.leadAgency}</span>
                  <a
                    href={reg.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: dataset.accentColor }}
                    className="inline-flex items-center gap-1 font-medium hover:underline shrink-0"
                  >
                    <span>Baca aturan</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* TAB 3: DAFTAR LEMBAGA */}
        {subTab === 'lembaga' && (
          <div
            key={`lem-${subjectId}-${domainFilter}`}
            className="animate-panel-in grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {filteredDirectoryNodes.map((ag) => (
              <a
                key={ag.id}
                href={ag.url}
                target="_blank"
                rel="noopener noreferrer"
                className="interactive-card group flex flex-col justify-between gap-3 rounded-2xl border border-[#111827]/10 bg-[#FFFFFF] p-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono-data text-xs font-semibold text-[#111827] bg-[#F1F3F6] rounded-md px-2 py-0.5">
                        {ag.acronym}
                      </span>
                      <span className="text-xs text-[#6B7280]">{ag.parentBody}</span>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[#6B7280] group-hover:text-[#111827]" />
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-[#111827] group-hover:underline leading-snug">
                    {ag.agencyName}
                  </h3>
                  <div className="flex items-start gap-1.5 text-xs text-[#111827]">
                    <UserCheck
                      className="h-3.5 w-3.5 shrink-0 mt-0.5"
                      style={{ color: dataset.accentColor }}
                    />
                    <div className="leading-snug">
                      {ag.leaderName ? (
                        <>
                          <strong className="font-semibold">{ag.leaderName}</strong>
                          <span className="block text-xs text-[#6B7280]">
                            {ag.leaderTitle}
                          </span>
                        </>
                      ) : (
                        <span className="text-[#4B5563]">{ag.leaderTitle}</span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-[#4B5563]">
                    {ag.unitDescription}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {ag.keyOutputs.map((out) => (
                      <span
                        key={out}
                        className="rounded-md bg-[#F7F8FA] px-2 py-0.5 text-xs text-[#4B5563]"
                      >
                        {out}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#111827]/8 pt-2.5 text-xs">
                  <div className="flex flex-wrap gap-1">
                    {ag.domains.map((domId) => {
                      const dm = getDomainMeta(domId);
                      return (
                        <span
                          key={domId}
                          style={{ color: dm.color, backgroundColor: dm.bg }}
                          className="rounded px-1.5 py-0.5 text-xs font-medium"
                        >
                          {dm.shortLabel}
                        </span>
                      );
                    })}
                  </div>
                  <span
                    style={{ color: dataset.accentColor }}
                    className="font-mono-data text-xs font-medium"
                  >
                    {ag.portalLabel}
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
