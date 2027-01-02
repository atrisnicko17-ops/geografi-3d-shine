import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ANTROPOLOGI_IKUB_2025,
  ANTROPOLOGI_SAKERNAS_2026,
} from '../../data/antropologiData';

interface CustomTooltipPayload {
  payload?: {
    label?: string;
    score?: number;
    percentage?: number;
    note?: string;
    detail?: string;
  };
}

const IkubTooltip: React.FC<{ active?: boolean; payload?: CustomTooltipPayload[] }> = ({
  active,
  payload,
}) => {
  if (!active || !payload?.length || !payload[0]?.payload) return null;
  const item = payload[0].payload;
  return (
    <div className="max-w-[240px] rounded-xl border border-[#E4E7EC] bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-[#111827]">{item.label}</p>
      <p className="mt-0.5 font-bold text-[#B45309] tabular-nums">Skor: {item.score}</p>
      {item.note ? <p className="mt-1 text-xs text-[#4B5563] leading-snug">{item.note}</p> : null}
    </div>
  );
};

const SakernasTooltip: React.FC<{ active?: boolean; payload?: CustomTooltipPayload[] }> = ({
  active,
  payload,
}) => {
  if (!active || !payload?.length || !payload[0]?.payload) return null;
  const item = payload[0].payload;
  return (
    <div className="max-w-[240px] rounded-xl border border-[#E4E7EC] bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-[#111827]">{item.label}</p>
      <p className="mt-0.5 font-bold text-[#B45309] tabular-nums">
        Proporsi: {item.percentage?.toFixed(2)}%
      </p>
      {item.detail ? (
        <p className="mt-1 text-xs text-[#4B5563] leading-snug">{item.detail}</p>
      ) : null}
    </div>
  );
};

export const AntropologiCharts: React.FC = () => {
  const [sakernasTab, setSakernasTab] = useState<'status' | 'sektor'>('status');
  const sakernasData =
    sakernasTab === 'status'
      ? ANTROPOLOGI_SAKERNAS_2026.statusKerja
      : ANTROPOLOGI_SAKERNAS_2026.lapanganUsaha;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Chart 1: IKUB 2025 */}
      <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-4">
        <div>
          <span className="text-xs font-semibold text-[#B45309]">
            Data Kerukunan Nasional
          </span>
          <h3 className="text-sm sm:text-base font-semibold text-[#111827] mt-0.5">
            Indeks Kerukunan Umat Beragama (IKUB) 2025
          </h3>
          <p className="text-xs text-[#6B7280] mt-0.5">
            Sumber: Kementerian Agama RI — sorot batang grafik untuk membaca catatan tiap dimensi.
          </p>
        </div>

        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={ANTROPOLOGI_IKUB_2025}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" horizontal={false} />
              <XAxis
                type="number"
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: '#6B7280' }}
                axisLine={{ stroke: '#E4E7EC' }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="label"
                width={98}
                tick={{ fontSize: 11, fill: '#374151', fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<IkubTooltip />} cursor={{ fill: 'rgba(180, 83, 9, 0.06)' }} />
              <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={22}>
                {ANTROPOLOGI_IKUB_2025.map((entry) => (
                  <Cell key={entry.label} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] px-3.5 py-2.5 text-xs text-[#4B5563] leading-relaxed">
          <strong>Sorotan kunci:</strong> Selisih antara dimensi <em>Toleransi</em> (88,82) dan{' '}
          <em>Kebersamaan</em> (65,49) melampaui 23 poin — mendorong kolaborasi lintas umat yang
          lebih aktif.
        </div>
      </section>

      {/* Chart 2: Sakernas BPS 2026 */}
      <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="text-xs font-semibold text-[#B45309]">
              Diferensiasi Profesi · {ANTROPOLOGI_SAKERNAS_2026.totalWorkersLabel}
            </span>
            <h3 className="text-sm sm:text-base font-semibold text-[#111827] mt-0.5">
              Struktur Ketenagakerjaan (Sakernas BPS 2026)
            </h3>
            <p className="text-xs text-[#6B7280] mt-0.5">
              {ANTROPOLOGI_SAKERNAS_2026.source}
            </p>
          </div>
          <div className="flex rounded-lg bg-[#F1F3F6] p-0.5">
            <button
              type="button"
              onClick={() => setSakernasTab('status')}
              className={`min-h-[38px] sm:min-h-[34px] rounded-md px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                sakernasTab === 'status'
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4B5563]'
              }`}
            >
              Formal vs Informal
            </button>
            <button
              type="button"
              onClick={() => setSakernasTab('sektor')}
              className={`min-h-[38px] sm:min-h-[34px] rounded-md px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                sakernasTab === 'sektor'
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4B5563]'
              }`}
            >
              Lapangan Usaha
            </button>
          </div>
        </div>

        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={sakernasData}
              margin={{ top: 8, right: 16, left: -8, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#374151', fontWeight: 500 }}
                axisLine={{ stroke: '#E4E7EC' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 70]}
                unit="%"
                tick={{ fontSize: 11, fill: '#6B7280' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<SakernasTooltip />} cursor={{ fill: 'rgba(180, 83, 9, 0.06)' }} />
              <Bar dataKey="percentage" radius={[6, 6, 0, 0]} barSize={42}>
                {sakernasData.map((entry) => (
                  <Cell key={entry.label} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-wrap gap-2">
          {sakernasData.map((seg) => (
            <span
              key={seg.label}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-2.5 py-1 text-xs font-medium text-[#374151] tabular-nums"
            >
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: seg.color }}
              />
              <span>
                {seg.label}: <strong>{seg.percentage.toFixed(2)}%</strong>
              </span>
            </span>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AntropologiCharts;
