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
  INDONESIAN_AGENCIES,
  INDONESIAN_REGULATIONS,
  KOTAMA_DEFENSE_AGENCIES,
  LPNK_DIRECT_AGENCIES,
  MINISTERIAL_ORG_TREE,
  flattenOrgNodes,
  type AgencySphere,
  type OrgNode,
} from '../../data/institutionsData';

export type InstitutionSubTab = 'struktur' | 'regulasi' | 'lembaga';

export interface InstitutionsViewProps {
  initialTab?: InstitutionSubTab;
}

const SPHERE_META: Record<
  AgencySphere,
  { label: string; color: string; bg: string; border: string }
> = {
  litosfer: { label: 'Litosfer', color: '#C84B31', bg: '#FDF1EE', border: '#EAB5AA' },
  atmosfer: { label: 'Atmosfer', color: '#0B6FA4', bg: '#EAF5FC', border: '#A6D4EE' },
  hidrosfer: { label: 'Hidrosfer', color: '#0D7A6F', bg: '#E9F7F5', border: '#A3DBD4' },
  terpadu: { label: 'Lintas Sektor', color: '#166534', bg: '#ECF7F0', border: '#A6D5B8' },
};

const FILTER_OPTIONS: ReadonlyArray<{
  id: 'semua' | AgencySphere;
  label: string;
  color: string;
}> = [
  { id: 'semua', label: 'Semua', color: '#111827' },
  { id: 'litosfer', label: 'Litosfer', color: '#C84B31' },
  { id: 'atmosfer', label: 'Atmosfer', color: '#0B6FA4' },
  { id: 'hidrosfer', label: 'Hidrosfer', color: '#0D7A6F' },
  { id: 'terpadu', label: 'Lintas Sektor', color: '#166534' },
];

const SVG_WIDTH = 1320;
const SVG_HEIGHT = 842;
const ZOOM_MIN = 0.6;
const ZOOM_MAX = 1.6;
const ZOOM_STEP = 0.15;

/** Cleanly wraps text for pure SVG <tspan> rendering (no foreignObject so Canvas PNG export never taints). */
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

  // Append remaining words onto the last line with ellipsis only if genuinely overflowing
  const consumedWords = lines.join(' ').split(/\s+/).filter(Boolean).length;
  if (consumedWords < words.length && lines.length > 0) {
    const lastIdx = lines.length - 1;
    const base = lines[lastIdx].replace(/[.,;:]+$/, '');
    lines[lastIdx] = base.length > maxChars - 1 ? `${base.slice(0, maxChars - 2).trimEnd()}…` : `${base}…`;
  }

  return lines;
}

function nodeMatchesFilter(node: OrgNode, filter: 'semua' | AgencySphere): boolean {
  if (filter === 'semua') return true;
  return node.spheres.includes(filter);
}

interface SvgOrgBoxProps {
  node: OrgNode;
  x: number;
  y: number;
  width: number;
  height: number;
  active: boolean;
  dashed?: boolean;
  accentLabel?: string;
}

const SvgOrgBox: React.FC<SvgOrgBoxProps> = ({
  node,
  x,
  y,
  width,
  height,
  active,
  dashed = false,
  accentLabel,
}) => {
  const meta = SPHERE_META[node.sphere];
  const titleLines = wrapSvgText(node.shortName, 26, 2);
  const leaderText = node.leaderName ?? node.leaderTitle;
  const leaderLines = wrapSvgText(leaderText, 30, height >= 115 ? 2 : 1);
  const badgeText = accentLabel ?? node.roleTitle;
  const badgeWidth = Math.min(width - 78, Math.max(58, badgeText.length * 5.8 + 14));
  const titleY = y + 40;
  const leaderY = titleY + titleLines.length * 14 + 6;
  const showRoleSubline = Boolean(node.leaderName) && height >= 115;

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
          fill="#FFFFFF"
          stroke={active ? meta.border : '#D5D2C8'}
          strokeWidth={active ? 1.6 : 1}
          strokeDasharray={dashed ? '6 4' : undefined}
        />
        {/* Left color indicator bar */}
        <rect
          x={x + 1}
          y={y + 10}
          width={4}
          height={height - 20}
          rx={2}
          fill={meta.color}
        />

        {/* Role badge */}
        <rect
          x={x + 13}
          y={y + 10}
          width={badgeWidth}
          height={16}
          rx={4}
          fill={dashed ? '#E4EFF1' : '#F1F3F6'}
        />
        <text
          x={x + 19}
          y={y + 21}
          fill={dashed ? '#0D5E63' : '#524B42'}
          fontSize={8.5}
          fontWeight={600}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
        >
          {badgeText.length > 21 ? `${badgeText.slice(0, 20)}…` : badgeText}
        </text>

        {/* Sphere pill on right */}
        <rect
          x={x + width - 62}
          y={y + 10}
          width={52}
          height={16}
          rx={4}
          fill={meta.bg}
        />
        <text
          x={x + width - 36}
          y={y + 21}
          textAnchor="middle"
          fill={meta.color}
          fontSize={8.5}
          fontWeight={700}
          fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        >
          {node.sphere === 'terpadu' ? 'Lintas' : meta.label}
        </text>

        {/* Agency short name */}
        <text
          x={x + 14}
          y={titleY}
          fill="#111827"
          fontSize={12.5}
          fontWeight={700}
          fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        >
          {titleLines.map((line, idx) => (
            <tspan key={line} x={x + 14} dy={idx === 0 ? 0 : 14}>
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
            {node.leaderTitle.length > 34
              ? `${node.leaderTitle.slice(0, 33)}…`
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
          fill={meta.color}
          fontSize={8.6}
          fontWeight={600}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
        >
          {node.portalLabel}
        </text>
        <text
          x={x + width - 14}
          y={y + height - 8}
          textAnchor="end"
          fill={meta.color}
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
  node: OrgNode;
}

const InstitutionCard: React.FC<InstitutionCardProps> = ({ node }) => {
  const meta = SPHERE_META[node.sphere];
  const isKotama = node.group === 'kotama-tni-al';

  return (
    <article
      className={`interactive-card flex flex-col justify-between gap-3 rounded-2xl border bg-[#FFFFFF] p-4 sm:p-5 ${
        isKotama ? 'border-dashed border-[#0D7A6F]/45' : 'border-[#111827]/12'
      }`}
    >
      <div className="space-y-2.5">
        {/* Badges row */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`font-mono-data rounded px-2 py-0.5 text-xs font-semibold ${
              isKotama ? 'bg-[#E4EFF1] text-[#0D5E63]' : 'bg-[#F1F3F6] text-[#524B42]'
            }`}
          >
            {node.roleTitle}
          </span>
          <span
            style={{ color: meta.color, backgroundColor: meta.bg }}
            className="rounded px-2 py-0.5 text-xs font-semibold"
          >
            {meta.label}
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
          <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#166534] mt-0.5" />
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
          className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#166534] hover:underline"
        >
          <span>Situs resmi</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
};

export const InstitutionsView: React.FC<InstitutionsViewProps> = ({
  initialTab = 'struktur',
}) => {
  const [subTab, setSubTab] = useState<InstitutionSubTab>(initialTab);
  const [sphereFilter, setSphereFilter] = useState<'semua' | AgencySphere>('semua');
  const [openGroup, setOpenGroup] = useState<'lpnk' | 'kementerian' | 'kotama' | null>(null);
  const [chartViewMode, setChartViewMode] = useState<'bagan' | 'daftar'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? 'daftar' : 'bagan'
  );
  const [zoom, setZoom] = useState<number>(1);
  const [exportState, setExportState] = useState<'idle' | 'saving' | 'done'>('idle');
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    setSubTab(initialTab);
  }, [initialTab]);

  // All canonical nodes for bottom compact cards
  const allMinistryNodes = useMemo(() => flattenOrgNodes(MINISTERIAL_ORG_TREE), []);

  const visibleMinistryNodes = useMemo(
    () => allMinistryNodes.filter((n) => nodeMatchesFilter(n, sphereFilter)),
    [allMinistryNodes, sphereFilter]
  );

  const visibleLpnkNodes = useMemo(
    () => LPNK_DIRECT_AGENCIES.filter((n) => nodeMatchesFilter(n, sphereFilter)),
    [sphereFilter]
  );

  const visibleKotamaNodes = useMemo(
    () => KOTAMA_DEFENSE_AGENCIES.filter((n) => nodeMatchesFilter(n, sphereFilter)),
    [sphereFilter]
  );

  const filteredAgencies = useMemo(
    () =>
      sphereFilter === 'semua'
        ? INDONESIAN_AGENCIES
        : INDONESIAN_AGENCIES.filter((a) => a.spheres.includes(sphereFilter)),
    [sphereFilter]
  );

  const filteredRegulations = useMemo(
    () =>
      sphereFilter === 'semua'
        ? INDONESIAN_REGULATIONS
        : INDONESIAN_REGULATIONS.filter((r) => r.spheres.includes(sphereFilter)),
    [sphereFilter]
  );

  const handleZoomOut = () => setZoom((z) => Math.max(ZOOM_MIN, Number((z - ZOOM_STEP).toFixed(2))));
  const handleZoomIn = () => setZoom((z) => Math.min(ZOOM_MAX, Number((z + ZOOM_STEP).toFixed(2))));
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
      clone.setAttribute('height', String(SVG_HEIGHT));

      const serialized = new XMLSerializer().serializeToString(clone);
      const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);

      const img = new Image();
      img.onload = () => {
        const scale = 2;
        const canvas = document.createElement('canvas');
        canvas.width = SVG_WIDTH * scale;
        canvas.height = SVG_HEIGHT * scale;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#FBFCF8';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          const pngUrl = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.href = pngUrl;
          link.download = 'struktur-lembaga-geosfer-ri.png';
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

  // Precomputed geometry for the 5 Ministerial columns
  const minColW = 228;
  const minGap = 20;
  const minStartX = 50;
  const minCenters = MINISTERIAL_ORG_TREE.map((_, idx) => minStartX + idx * (minColW + minGap) + minColW / 2);

  // Precomputed geometry for 4 LPNK + 1 Kotama TNI AL
  const lpnkW = 228;
  const lpnkGap = 16;
  const lpnkStartX = 50;
  const lpnkCenters = LPNK_DIRECT_AGENCIES.map((_, idx) => lpnkStartX + idx * (lpnkW + lpnkGap) + lpnkW / 2);
  const kotamaX = 1042;
  const kotamaCenter = kotamaX + lpnkW / 2;
  const kotamaNode = KOTAMA_DEFENSE_AGENCIES[0];

  const anyMinistryActive = MINISTERIAL_ORG_TREE.some(
    (m) => nodeMatchesFilter(m, sphereFilter) || (m.children?.some((c) => nodeMatchesFilter(c, sphereFilter)) ?? false)
  );
  const anyLpnkActive = LPNK_DIRECT_AGENCIES.some((n) => nodeMatchesFilter(n, sphereFilter));

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden px-4 sm:px-6 lg:px-8 py-6">
      <div key={subTab} className="animate-panel-in mx-auto max-w-[1260px] space-y-6 pb-10">
        {/* Header & Sub-tab Switcher */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-[#111827]/10 pb-4">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111827]">
              Regulasi &amp; Struktur Lembaga Geosfer RI
            </h2>
            <p className="mt-1 text-sm text-[#4B5563] max-w-2xl">
              {subTab === 'struktur' &&
                'Bagan struktur organisasi interaktif (Hibrida) dari Presiden RI, Kementerian Teknis (5), LPNK Geosfer (4), hingga Kotama TNI AL (PUSHIDROSAL) — lengkap dengan kartu ringkas di bawah.'}
              {subTab === 'regulasi' &&
                'Daftar Undang-Undang, PP, dan Perpres RI pengatur tanah, udara, air, dan kelautan.'}
              {subTab === 'lembaga' &&
                'Direktori tautan resmi kementerian dan lembaga teknis beserta nama pejabat pimpinannya.'}
            </p>
          </div>

          <div className="inline-flex w-fit max-w-full flex-wrap rounded-xl border border-[#111827]/10 bg-[#F1F3F6] p-1 shrink-0">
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

        {/* Dynamic Sphere Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_OPTIONS.map((f) => {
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

        {/* TAB 1: OPSI 3 (HIBRIDA) — Interactive SVG Chart + Compact Responsive Cards */}
        {subTab === 'struktur' && (
          <div className="space-y-8">
            {/* TOP SECTION: Interactive SVG Organizational Chart */}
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
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors cursor-pointer ${
                        chartViewMode === 'bagan'
                          ? 'bg-[#FFFFFF] text-[#166534] shadow-xs'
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
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors cursor-pointer ${
                        chartViewMode === 'daftar'
                          ? 'bg-[#FFFFFF] text-[#166534] shadow-xs'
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
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#166534] px-3.5 text-xs font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#14532D] active:scale-95 cursor-pointer disabled:opacity-60"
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
                              {exportState === 'saving' ? 'Membuat PNG…' : 'Unduh Gambar PNG'}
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
                  <div className="rounded-xl border-2 border-[#166534] bg-[#ECF7F0] p-3.5">
                    <p className="font-mono-data text-xs font-bold text-[#166534]">
                      PIMPINAN PEMERINTAHAN REPUBLIK INDONESIA
                    </p>
                    <p className="mt-0.5 text-base font-bold text-[#111827]">
                      Presiden RI · Kabinet Merah Putih
                    </p>
                    <p className="text-xs text-[#4B5563]">
                      Membawahi Kementerian Teknis (5) &amp; LPNK Geosfer (4)
                    </p>
                  </div>

                  {/* Outline 1: Kementerian Teknis */}
                  <div className="space-y-2.5">
                    <h4 className="font-mono-data text-xs font-bold uppercase tracking-wide text-[#166534]">
                      1. Jalur Kementerian Teknis (Menteri → Eselon I → Unit Teknis)
                    </h4>
                    <ol className="space-y-2.5 border-l-2 border-[#111827]/20 pl-3.5">
                      {MINISTERIAL_ORG_TREE.map((min) => {
                        const eselon1 = min.children?.[0];
                        const unitTeknis = eselon1?.children?.[0];
                        const minMatches =
                          nodeMatchesFilter(min, sphereFilter) ||
                          (eselon1 ? nodeMatchesFilter(eselon1, sphereFilter) : false) ||
                          (unitTeknis ? nodeMatchesFilter(unitTeknis, sphereFilter) : false);
                        if (!minMatches) return null;
                        const minMeta = SPHERE_META[min.sphere];
                        return (
                          <li key={`outline-${min.id}`} className="rounded-xl border border-[#111827]/10 bg-white p-3.5 space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <span
                                  style={{ color: minMeta.color, backgroundColor: minMeta.bg }}
                                  className="inline-block rounded px-2 py-0.5 text-xs font-semibold mb-1"
                                >
                                  {min.roleTitle} · {minMeta.label}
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
                                className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-lg border border-[#E4E7EC] px-2.5 text-xs font-semibold text-[#166534] hover:bg-[#F7F8FA]"
                              >
                                <span>Portal</span>
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </div>
                            {eselon1 && (
                              <div className="border-l-2 border-[#111827]/15 pl-3 space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-[#111827]">
                                      ↳ {eselon1.agencyName}
                                    </p>
                                    <p className="text-xs text-[#6B7280]">
                                      {eselon1.leaderName || eselon1.leaderTitle}
                                    </p>
                                  </div>
                                  <a
                                    href={eselon1.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="shrink-0 text-xs font-semibold text-[#166534] hover:underline"
                                  >
                                    Situs ↗
                                  </a>
                                </div>
                                {unitTeknis && (
                                  <div className="border-l-2 border-[#111827]/12 pl-3 flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold text-[#111827]">
                                        ↳ {unitTeknis.agencyName}
                                      </p>
                                      <p className="text-xs text-[#6B7280]">
                                        {unitTeknis.leaderName || unitTeknis.leaderTitle}
                                      </p>
                                    </div>
                                    <a
                                      href={unitTeknis.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="shrink-0 text-xs font-semibold text-[#166534] hover:underline"
                                    >
                                      Situs ↗
                                    </a>
                                  </div>
                                )}
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {/* Outline 2: LPNK Geosfer */}
                  {visibleLpnkNodes.length > 0 && (
                    <div className="space-y-2.5">
                      <h4 className="font-mono-data text-xs font-bold uppercase tracking-wide text-[#166534]">
                        2. LPNK Geosfer (Langsung di Bawah Presiden RI)
                      </h4>
                      <ul className="space-y-2 border-l-2 border-[#111827]/20 pl-3.5">
                        {visibleLpnkNodes.map((lpnk) => {
                          const m = SPHERE_META[lpnk.sphere];
                          return (
                            <li key={`outline-lpnk-${lpnk.id}`} className="rounded-xl border border-[#111827]/10 bg-white p-3 flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <span
                                  style={{ color: m.color, backgroundColor: m.bg }}
                                  className="inline-block rounded px-2 py-0.5 text-xs font-semibold mb-1"
                                >
                                  {lpnk.roleTitle} · {m.label}
                                </span>
                                <p className="text-sm font-semibold text-[#111827]">{lpnk.agencyName}</p>
                                <p className="text-xs text-[#4B5563]">
                                  {lpnk.leaderName ? `${lpnk.leaderName} (${lpnk.leaderTitle})` : lpnk.leaderTitle}
                                </p>
                              </div>
                              <a
                                href={lpnk.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-lg border border-[#E4E7EC] px-2.5 text-xs font-semibold text-[#166534] hover:bg-[#F7F8FA]"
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

                  {/* Outline 3: Kotama TNI AL */}
                  {visibleKotamaNodes.length > 0 && (
                    <div className="space-y-2.5">
                      <h4 className="font-mono-data text-xs font-bold uppercase tracking-wide text-[#0D5E63]">
                        3. Kotama TNI AL · Jalur Kemenhan RI (Koordinasi Lintas Sektor)
                      </h4>
                      <ul className="space-y-2 border-l-2 border-dashed border-[#0D7A6F]/50 pl-3.5">
                        {visibleKotamaNodes.map((k) => (
                          <li key={`outline-kotama-${k.id}`} className="rounded-xl border border-dashed border-[#0D7A6F]/45 bg-white p-3 flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#111827]">{k.agencyName}</p>
                              <p className="text-xs text-[#4B5563]">
                                {k.leaderName ? `${k.leaderName} (${k.leaderTitle})` : k.leaderTitle}
                              </p>
                            </div>
                            <a
                              href={k.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-lg border border-[#E4E7EC] px-2.5 text-xs font-semibold text-[#0D5E63] hover:bg-[#F7F8FA]"
                            >
                              <span>Portal</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </li>
                        ))}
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

                  {/* Scrollable Bordered Viewer (prevents page-level horizontal overflow on mobile/tablet) */}
                  <div className="w-full overflow-x-auto rounded-2xl border border-[#111827]/12 bg-[#FBFCF8] p-2 sm:p-4 shadow-sm">
                <div
                  style={{
                    width: zoom === 1 ? '100%' : `${Math.round(zoom * 100)}%`,
                    minWidth: zoom === 1 ? undefined : `${Math.round(760 * zoom)}px`,
                    transition: 'width 180ms ease',
                  }}
                  className={
                    zoom === 1
                      ? 'mx-auto w-full min-w-[780px] lg:min-w-0'
                      : 'mx-auto'
                  }
                >
                  <svg
                    ref={svgRef}
                    viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                    className="block h-auto w-full select-none"
                    role="img"
                    aria-label="Bagan struktur organisasi lembaga geosfer Republik Indonesia"
                  >
                    {/* Canvas background */}
                    <rect x={0} y={0} width={SVG_WIDTH} height={SVG_HEIGHT} fill="#FBFCF8" />

                    {/* Subtle dot grid pattern */}
                    <defs>
                      <pattern
                        id="org-atlas-grid"
                        width="28"
                        height="28"
                        patternUnits="userSpaceOnUse"
                      >
                        <circle cx="1.5" cy="1.5" r="1" fill="#111827" fillOpacity="0.06" />
                      </pattern>
                    </defs>
                    <rect x={0} y={0} width={SVG_WIDTH} height={SVG_HEIGHT} fill="url(#org-atlas-grid)" />

                    {/* Header Title inside SVG (also included in PNG export!) */}
                    <text
                      x={50}
                      y={34}
                      fill="#111827"
                      fontSize={18}
                      fontWeight={700}
                      fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                    >
                      Bagan Struktur Lembaga Geosfer Republik Indonesia
                    </text>
                    <text
                      x={50}
                      y={52}
                      fill="#4B5563"
                      fontSize={11}
                      fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                    >
                      Kabinet Merah Putih (2025–2026) · Kementerian Teknis (5), LPNK Geosfer (4) &amp; Kotama TNI AL (1)
                    </text>

                    {/* Legend inside SVG top-right */}
                    <g transform="translate(888, 22)">
                      {(['litosfer', 'atmosfer', 'hidrosfer', 'terpadu'] as const).map((sp, i) => {
                        const lx = i * 96;
                        return (
                          <g key={sp} transform={`translate(${lx}, 0)`}>
                            <rect
                              x={0}
                              y={0}
                              width={88}
                              height={22}
                              rx={6}
                              fill={SPHERE_META[sp].bg}
                              stroke={SPHERE_META[sp].border}
                              strokeWidth={1}
                            />
                            <circle cx={11} cy={11} r={3.5} fill={SPHERE_META[sp].color} />
                            <text
                              x={20}
                              y={14.5}
                              fill={SPHERE_META[sp].color}
                              fontSize={9.5}
                              fontWeight={700}
                              fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                            >
                              {sp === 'terpadu' ? 'Lintas Sektor' : SPHERE_META[sp].label}
                            </text>
                          </g>
                        );
                      })}
                    </g>

                    {/* ================= CONNECTORS (STANDAR TATA NASKAH DINAS RI) ================= */}
                    {/* 1. GARIS LURUS TEBAL (#111827, 3px): Garis Komando / Hierarki Langsung */}
                    {/* Root -> Primary horizontal bus */}
                    <line
                      x1={660}
                      y1={142}
                      x2={660}
                      y2={170}
                      stroke="#111827"
                      strokeWidth={3}
                    />
                    {/* Bus connecting all 5 ministries */}
                    <line
                      x1={minCenters[0]}
                      y1={170}
                      x2={minCenters[minCenters.length - 1]}
                      y2={170}
                      stroke={anyMinistryActive ? '#111827' : '#B9B5AC'}
                      strokeWidth={3}
                    />
                    {/* Left outer spine bypassing straight down to LPNK bus (zero line crossing!) */}
                    <path
                      d={`M ${minCenters[0]} 170 L 22 170 L 22 568 L ${lpnkCenters[lpnkCenters.length - 1]} 568`}
                      fill="none"
                      stroke={anyLpnkActive ? '#111827' : '#B9B5AC'}
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx={22} cy={170} r={4} fill="#111827" />
                    <circle cx={22} cy={568} r={4} fill="#111827" />

                    {/* Ministry drops (TEBAL 3px: komando langsung Presiden -> Menteri)
                        & internal drops (TIPIS 1.5px: subordinasi struktural Menteri -> Eselon I -> Unit Teknis) */}
                    {MINISTERIAL_ORG_TREE.map((min, idx) => {
                      const cx = minCenters[idx];
                      const minActive =
                        nodeMatchesFilter(min, sphereFilter) ||
                        (min.children?.some((c) => nodeMatchesFilter(c, sphereFilter)) ?? false);
                      const eselonActive =
                        (min.children?.[0] ? nodeMatchesFilter(min.children[0], sphereFilter) : false) ||
                        (min.children?.[0]?.children?.[0]
                          ? nodeMatchesFilter(min.children[0].children[0], sphereFilter)
                          : false);
                      return (
                        <g key={`conn-min-${min.id}`}>
                          <line
                            x1={cx}
                            y1={170}
                            x2={cx}
                            y2={200}
                            stroke={minActive ? '#111827' : '#CCC8BE'}
                            strokeWidth={3}
                          />
                          {min.children && min.children.length > 0 && (
                            <line
                              x1={cx}
                              y1={300}
                              x2={cx}
                              y2={324}
                              stroke={eselonActive ? '#6B7280' : '#CCC8BE'}
                              strokeWidth={1.5}
                            />
                          )}
                          {min.children?.[0]?.children?.[0] && (
                            <line
                              x1={cx}
                              y1={422}
                              x2={cx}
                              y2={446}
                              stroke={
                                nodeMatchesFilter(min.children[0].children[0], sphereFilter)
                                  ? '#6B7280'
                                  : '#CCC8BE'
                              }
                              strokeWidth={1.5}
                            />
                          )}
                        </g>
                      );
                    })}

                    {/* LPNK vertical drops from y=568 bus (TEBAL 3px: komando langsung Presiden -> LPNK) */}
                    {LPNK_DIRECT_AGENCIES.map((lpnk, idx) => {
                      const cx = lpnkCenters[idx];
                      const active = nodeMatchesFilter(lpnk, sphereFilter);
                      return (
                        <line
                          key={`conn-lpnk-${lpnk.id}`}
                          x1={cx}
                          y1={568}
                          x2={cx}
                          y2={602}
                          stroke={active ? '#111827' : '#CCC8BE'}
                          strokeWidth={3}
                        />
                      );
                    })}

                    {/* 3. GARIS PUTUS-PUTUS (#0D7A6F, 1.75px, 6 4): Koordinasi Lintas Kementerian / Pembinaan Fungsional */}
                    {/* Vertical dashed divider separating LPNK (Presiden) vs Kotama TNI AL (Kemenhan) */}
                    <line
                      x1={1026}
                      y1={562}
                      x2={1026}
                      y2={728}
                      stroke="#0D7A6F"
                      strokeOpacity={0.35}
                      strokeWidth={1.75}
                      strokeDasharray="6 4"
                    />
                    {/* Dashed functional coordination link between LPNK / KKP ecosystem and PUSHIDROSAL */}
                    <line
                      x1={1010}
                      y1={663}
                      x2={1042}
                      y2={663}
                      stroke={nodeMatchesFilter(kotamaNode, sphereFilter) ? '#0D7A6F' : '#CCC8BE'}
                      strokeWidth={1.75}
                      strokeDasharray="6 4"
                    />
                    {/* Dashed vertical coordination connector above PUSHIDROSAL (data hidrografi lintas sektor) */}
                    <line
                      x1={kotamaCenter}
                      y1={572}
                      x2={kotamaCenter}
                      y2={602}
                      stroke={nodeMatchesFilter(kotamaNode, sphereFilter) ? '#0D7A6F' : '#CCC8BE'}
                      strokeWidth={1.75}
                      strokeDasharray="6 4"
                    />
                    <circle
                      cx={kotamaCenter}
                      cy={570}
                      r={3.5}
                      fill={nodeMatchesFilter(kotamaNode, sphereFilter) ? '#0D7A6F' : '#CCC8BE'}
                    />

                    {/* ================= SECTION LABELS ================= */}
                    <g>
                      <rect x={46} y={179} width={416} height={17} rx={4} fill="#FBFCF8" stroke="#166534" strokeOpacity={0.22} strokeWidth={1} />
                      <text
                        x={54}
                        y={191}
                        fill="#166534"
                        fontSize={9.2}
                        fontWeight={700}
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                      >
                        JALUR KEMENTERIAN TEKNIS (5) · MENTERI → ESELON I → UNIT TEKNIS
                      </text>
                    </g>

                    <g>
                      <rect x={46} y={578} width={352} height={17} rx={4} fill="#FBFCF8" stroke="#166534" strokeOpacity={0.22} strokeWidth={1} />
                      <text
                        x={54}
                        y={590}
                        fill="#166534"
                        fontSize={9.2}
                        fontWeight={700}
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                      >
                        LPNK GEOSFER (4) · LANGSUNG DI BAWAH PRESIDEN RI
                      </text>
                    </g>

                    <g>
                      <rect x={kotamaX} y={578} width={202} height={17} rx={4} fill="#E4EFF1" stroke="#0D5E63" strokeOpacity={0.3} strokeWidth={1} />
                      <text
                        x={kotamaX + 8}
                        y={590}
                        fill="#0D5E63"
                        fontSize={9.2}
                        fontWeight={700}
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                      >
                        KOTAMA TNI AL · KEMENHAN (1)
                      </text>
                    </g>

                    {/* ================= ROOT NODE: PRESIDEN RI ================= */}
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
                        fill="#ECF7F0"
                        stroke="#166534"
                        strokeWidth={2.2}
                      />
                      <text
                        x={660}
                        y={93}
                        textAnchor="middle"
                        fill="#166534"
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
                        fontSize={16.5}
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
                        Membawahi Kementerian Teknis &amp; Lembaga Pemerintah Nonkementerian (LPNK)
                      </text>
                    </g>

                    {/* ================= BAND A: 5 MINISTRIES + ESELON I/II ================= */}
                    {MINISTERIAL_ORG_TREE.map((min, idx) => {
                      const bx = minStartX + idx * (minColW + minGap);
                      const eselon1 = min.children?.[0];
                      const unitTeknis = eselon1?.children?.[0];
                      return (
                        <g key={`svg-col-${min.id}`}>
                          <SvgOrgBox
                            node={min}
                            x={bx}
                            y={200}
                            width={minColW}
                            height={100}
                            active={nodeMatchesFilter(min, sphereFilter)}
                          />
                          {eselon1 && (
                            <SvgOrgBox
                              node={eselon1}
                              x={bx}
                              y={324}
                              width={minColW}
                              height={98}
                              active={nodeMatchesFilter(eselon1, sphereFilter)}
                            />
                          )}
                          {unitTeknis && (
                            <SvgOrgBox
                              node={unitTeknis}
                              x={bx}
                              y={446}
                              width={minColW}
                              height={94}
                              active={nodeMatchesFilter(unitTeknis, sphereFilter)}
                            />
                          )}
                        </g>
                      );
                    })}

                    {/* ================= BAND B: 4 LPNK + 1 KOTAMA TNI AL ================= */}
                    {LPNK_DIRECT_AGENCIES.map((lpnk, idx) => {
                      const bx = lpnkStartX + idx * (lpnkW + lpnkGap);
                      return (
                        <SvgOrgBox
                          key={`svg-lpnk-${lpnk.id}`}
                          node={lpnk}
                          x={bx}
                          y={602}
                          width={lpnkW}
                          height={122}
                          active={nodeMatchesFilter(lpnk, sphereFilter)}
                        />
                      );
                    })}

                    {/* Kotama TNI AL (PUSHIDROSAL) — clearly separated */}
                    <SvgOrgBox
                      node={kotamaNode}
                      x={kotamaX}
                      y={602}
                      width={lpnkW}
                      height={122}
                      active={nodeMatchesFilter(kotamaNode, sphereFilter)}
                      dashed
                      accentLabel="Kotama TNI AL"
                    />

                    {/* Subtle note explaining PUSHIDROSAL defense chain */}
                    <text
                      x={kotamaX + lpnkW / 2}
                      y={742}
                      textAnchor="middle"
                      fill="#0D5E63"
                      fontSize={8.5}
                      fontStyle="italic"
                      fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                    >
                      Struktur TNI AL di bawah Kemenhan RI
                    </text>

                    {/* ================= LEGENDA JENIS GARIS (DI DALAM SVG — IKUT TERUNDUH PNG) ================= */}
                    <g transform="translate(50, 758)">
                      <rect
                        x={0}
                        y={0}
                        width={1220}
                        height={58}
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

                      {/* Column 1: Thick solid */}
                      <line x1={16} y1={36} x2={60} y2={36} stroke="#111827" strokeWidth={3} strokeLinecap="round" />
                      <text
                        x={70}
                        y={34}
                        fill="#111827"
                        fontSize={9.6}
                        fontWeight={700}
                        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                      >
                        Garis Lurus Tebal — Komando Langsung
                      </text>
                      <text
                        x={70}
                        y={47}
                        fill="#6B7280"
                        fontSize={8.8}
                        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                      >
                        Hierarki langsung Presiden RI → Kementerian Teknis &amp; LPNK
                      </text>

                      {/* Column 2: Thin solid */}
                      <line x1={424} y1={36} x2={468} y2={36} stroke="#6B7280" strokeWidth={1.5} strokeLinecap="round" />
                      <text
                        x={478}
                        y={34}
                        fill="#111827"
                        fontSize={9.6}
                        fontWeight={700}
                        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                      >
                        Garis Lurus Tipis — Subordinasi Struktural
                      </text>
                      <text
                        x={478}
                        y={47}
                        fill="#6B7280"
                        fontSize={8.8}
                        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                      >
                        Teknis internal Menteri → Eselon I → Unit Teknis (mis. PVMBG)
                      </text>

                      {/* Column 3: Dashed */}
                      <line x1={832} y1={36} x2={876} y2={36} stroke="#0D7A6F" strokeWidth={1.75} strokeDasharray="6 4" />
                      <text
                        x={886}
                        y={34}
                        fill="#0D7A6F"
                        fontSize={9.6}
                        fontWeight={700}
                        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                      >
                        Garis Putus-Putus — Koordinasi Lintas Sektor
                      </text>
                      <text
                        x={886}
                        y={47}
                        fill="#6B7280"
                        fontSize={8.8}
                        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                      >
                        Pembinaan fungsional &amp; data (PUSHIDROSAL ↔ KKP, BIG, BMKG)
                      </text>
                    </g>

                    {/* Footer caption */}
                    <text
                      x={50}
                      y={829}
                      fill="#6B7280"
                      fontSize={9.5}
                      fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                    >
                      Klik kotak lembaga untuk membuka situs resmi pemerintah · Filter geosfer tersedia pada tampilan web interaktif.
                    </text>
                  </svg>
                </div>
              </div>

              {/* Compact readable HTML legend below SVG (especially helpful on mobile screens) */}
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
                    <strong className="text-[#111827]">Tebal solid</strong> — Komando langsung (Presiden → Menteri / LPNK)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <svg width="28" height="8" aria-hidden="true" className="shrink-0">
                    <line x1="0" y1="4" x2="28" y2="4" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  <span>
                    <strong className="text-[#111827]">Tipis solid</strong> — Subordinasi internal (Menteri → Eselon I → Unit Teknis)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <svg width="28" height="8" aria-hidden="true" className="shrink-0">
                    <line x1="0" y1="4" x2="28" y2="4" stroke="#0D7A6F" strokeWidth="1.75" strokeDasharray="5 3" />
                  </svg>
                  <span>
                    <strong className="text-[#0D7A6F]">Putus-putus</strong> — Koordinasi lintas sektor (PUSHIDROSAL ↔ KKP/BIG/BMKG)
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
                        id: 'lpnk',
                        label: 'LPNK Geosfer',
                        subtitle: 'Langsung di bawah Presiden RI',
                        nodes: visibleLpnkNodes,
                      },
                      {
                        id: 'kementerian',
                        label: 'Kementerian Teknis & Unit',
                        subtitle: 'Kementerian, Eselon I & Unit Teknis',
                        nodes: visibleMinistryNodes,
                      },
                      {
                        id: 'kotama',
                        label: 'Kotama TNI AL',
                        subtitle: 'Jalur Kementerian Pertahanan RI',
                        nodes: visibleKotamaNodes,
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
                          aria-controls={`geo-inst-panel-${group.id}`}
                          onClick={() =>
                            setOpenGroup((prev) => (prev === group.id ? null : group.id))
                          }
                          className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
                            isOpen
                              ? 'border-[#166534] bg-[#ECF7F0] text-[#166534] shadow-sm'
                              : 'border-[#111827]/12 bg-[#FFFFFF] text-[#111827] hover:border-[#111827]/30 hover:bg-[#F7F8FA]'
                          }`}
                        >
                          <span>{group.label}</span>
                          <span
                            className={`font-mono-data rounded-md px-1.5 py-0.5 text-xs font-semibold ${
                              isOpen
                                ? 'bg-[#166534] text-[#FFFFFF]'
                                : 'bg-[#F1F3F6] text-[#4B5563]'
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

              {openGroup === 'lpnk' && visibleLpnkNodes.length > 0 && (
                <div
                  id="geo-inst-panel-lpnk"
                  className="animate-panel-in space-y-3 rounded-2xl border border-[#111827]/10 bg-[#F7F8FA] p-4"
                >
                  <div className="flex items-baseline justify-between gap-2 border-b border-[#111827]/10 pb-2">
                    <h4 className="text-sm font-semibold text-[#111827]">
                      LPNK Geosfer (Langsung di bawah Presiden RI)
                    </h4>
                    <span className="font-mono-data text-xs text-[#6B7280]">
                      {visibleLpnkNodes.length} lembaga
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {visibleLpnkNodes.map((node) => (
                      <InstitutionCard key={node.id} node={node} />
                    ))}
                  </div>
                </div>
              )}

              {openGroup === 'kementerian' && visibleMinistryNodes.length > 0 && (
                <div
                  id="geo-inst-panel-kementerian"
                  className="animate-panel-in space-y-3 rounded-2xl border border-[#111827]/10 bg-[#F7F8FA] p-4"
                >
                  <div className="flex items-baseline justify-between gap-2 border-b border-[#111827]/10 pb-2">
                    <h4 className="text-sm font-semibold text-[#111827]">
                      Kementerian Teknis, Eselon I &amp; Unit Teknis
                    </h4>
                    <span className="font-mono-data text-xs text-[#6B7280]">
                      {visibleMinistryNodes.length} instansi
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {visibleMinistryNodes.map((node) => (
                      <InstitutionCard key={node.id} node={node} />
                    ))}
                  </div>
                </div>
              )}

              {openGroup === 'kotama' && visibleKotamaNodes.length > 0 && (
                <div
                  id="geo-inst-panel-kotama"
                  className="animate-panel-in space-y-3 rounded-2xl border border-[#111827]/10 bg-[#F7F8FA] p-4"
                >
                  <div className="flex items-baseline justify-between gap-2 border-b border-[#111827]/10 pb-2">
                    <h4 className="text-sm font-semibold text-[#111827]">
                      Kotama TNI AL (Jalur Kementerian Pertahanan)
                    </h4>
                    <span className="font-mono-data text-xs text-[#6B7280]">
                      {visibleKotamaNodes.length} satuan
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {visibleKotamaNodes.map((node) => (
                      <InstitutionCard key={node.id} node={node} />
                    ))}
                  </div>
                </div>
              )}
            </section>

            <p className="text-xs text-[#6B7280] border-t border-[#111827]/10 pt-3">
              Catatan: Nama pejabat mencerminkan susunan Kabinet Merah Putih hasil pembaruan resmi hingga tahun 2026. Untuk unit Eselon I yang tidak menampilkan nama individu, jabatan struktural ditampilkan terpisah dari uraian tugas.
            </p>
          </div>
        )}

        {/* TAB 2: Laws & Regulations (preserved intact) */}
        {subTab === 'regulasi' && (
          <div
            key={`reg-${sphereFilter}`}
            className="animate-panel-in grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {filteredRegulations.map((reg) => (
              <article
                key={reg.id}
                className="interactive-card flex flex-col justify-between gap-3 rounded-2xl border border-[#111827]/10 bg-[#FFFFFF] p-5"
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
                          style={{
                            color: SPHERE_META[sp].color,
                            backgroundColor: SPHERE_META[sp].bg,
                          }}
                          className="rounded px-2 py-0.5 text-xs font-medium"
                        >
                          {SPHERE_META[sp].label}
                        </span>
                      ))}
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

        {/* TAB 3: Direct Agency Directory (derived cleanly from single source of truth) */}
        {subTab === 'lembaga' && (
          <div
            key={`lem-${sphereFilter}`}
            className="animate-panel-in grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {filteredAgencies.map((ag) => (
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
                    {ag.name}
                  </h3>
                  <div className="flex items-start gap-1.5 text-xs text-[#111827]">
                    <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#166534] mt-0.5" />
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
                  <p className="text-xs leading-relaxed text-[#4B5563]">{ag.role}</p>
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
                    {ag.spheres.map((sp) => (
                      <span
                        key={sp}
                        style={{
                          color: SPHERE_META[sp].color,
                          backgroundColor: SPHERE_META[sp].bg,
                        }}
                        className="rounded px-1.5 py-0.5 font-medium"
                      >
                        {SPHERE_META[sp].label}
                      </span>
                    ))}
                  </div>
                  <span className="font-mono-data text-[#166534] font-medium">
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
