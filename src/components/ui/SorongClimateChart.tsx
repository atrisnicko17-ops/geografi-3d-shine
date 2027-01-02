import React from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CloudRain, Thermometer } from 'lucide-react';

interface SorongMonthClimate {
  month: string;
  fullMonth: string;
  rainfallMm: number;
  tempC: number;
}

const SORONG_CLIMATE_DATA: SorongMonthClimate[] = [
  { month: 'Jan', fullMonth: 'Januari', rainfallMm: 215, tempC: 27.4 },
  { month: 'Feb', fullMonth: 'Februari', rainfallMm: 205, tempC: 27.4 },
  { month: 'Mar', fullMonth: 'Maret', rainfallMm: 225, tempC: 27.5 },
  { month: 'Apr', fullMonth: 'April', rainfallMm: 255, tempC: 27.5 },
  { month: 'Mei', fullMonth: 'Mei', rainfallMm: 315, tempC: 27.3 },
  { month: 'Jun', fullMonth: 'Juni', rainfallMm: 355, tempC: 26.9 },
  { month: 'Jul', fullMonth: 'Juli', rainfallMm: 325, tempC: 26.8 },
  { month: 'Agu', fullMonth: 'Agustus', rainfallMm: 270, tempC: 26.9 },
  { month: 'Sep', fullMonth: 'September', rainfallMm: 245, tempC: 27.1 },
  { month: 'Okt', fullMonth: 'Oktober', rainfallMm: 195, tempC: 27.6 },
  { month: 'Nov', fullMonth: 'November', rainfallMm: 185, tempC: 27.8 },
  { month: 'Des', fullMonth: 'Desember', rainfallMm: 205, tempC: 27.6 },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    dataKey?: string;
    value?: number;
    payload?: SorongMonthClimate;
  }>;
}

const ClimateTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;
  return (
    <div className="rounded-xl border border-[#E4E7EC] bg-white px-3 py-2 shadow-md text-xs space-y-1">
      <p className="font-semibold text-[#111827]">{row.fullMonth} — Kota Sorong</p>
      <div className="flex items-center gap-2 text-[#0F766E]">
        <CloudRain className="h-3.5 w-3.5 shrink-0" />
        <span>
          Curah Hujan: <strong className="font-mono-data">{row.rainfallMm} mm</strong>
        </span>
      </div>
      <div className="flex items-center gap-2 text-[#D97706]">
        <Thermometer className="h-3.5 w-3.5 shrink-0" />
        <span>
          Suhu Rata-rata: <strong className="font-mono-data">{row.tempC.toFixed(1)} °C</strong>
        </span>
      </div>
    </div>
  );
};

export const SorongClimateChart: React.FC = () => {
  const totalRain = SORONG_CLIMATE_DATA.reduce((sum, d) => sum + d.rainfallMm, 0);
  const avgTemp = (
    SORONG_CLIMATE_DATA.reduce((sum, d) => sum + d.tempC, 0) / SORONG_CLIMATE_DATA.length
  ).toFixed(1);

  return (
    <section
      aria-label="Klimogram Iklim Tropis Basah Kota Sorong"
      className="rounded-2xl border border-[#E4E7EC] bg-white p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0F766E]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E]">
            <CloudRain className="h-3.5 w-3.5" />
            Klimogram BMKG DEO Sorong · Köppen Af
          </span>
          <h3 className="mt-1.5 text-base sm:text-lg font-semibold text-[#111827]">
            Iklim Tropis Basah Kota Sorong (Curah Hujan &amp; Suhu Bulanan)
          </h3>
          <p className="mt-0.5 text-xs text-[#4B5563]">
            Semua bulan memiliki curah hujan &gt; 60 mm (ciri khas iklim hutan hujan tropis Af) dengan puncak hujan pada Mei–Juli akibat pasokan uap air Laut Banda &amp; Pasifik.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <div className="rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-3 py-1.5">
            <p className="text-[10px] text-[#6B7280]">Total Hujan / Tahun</p>
            <p className="font-mono-data text-xs font-semibold text-[#0F766E]">
              {totalRain.toLocaleString('id-ID')} mm
            </p>
          </div>
          <div className="rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-3 py-1.5">
            <p className="text-[10px] text-[#6B7280]">Suhu Rata-rata</p>
            <p className="font-mono-data text-xs font-semibold text-[#D97706]">{avgTemp} °C</p>
          </div>
        </div>
      </div>

      {/* Legend strip */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#4B5563]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#0F766E]" />
          Curah Hujan Bulanan (mm)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded-full bg-[#D97706]" />
          Suhu Udara Rata-rata (°C)
        </span>
      </div>

      {/* Interactive Recharts ComposedChart */}
      <div className="h-[270px] sm:h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={SORONG_CLIMATE_DATA}
            margin={{ top: 10, right: 8, left: -12, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: '#6B7280' }}
              axisLine={{ stroke: '#E4E7EC' }}
              tickLine={false}
            />
            <YAxis
              yAxisId="rain"
              orientation="left"
              domain={[0, 400]}
              tick={{ fontSize: 11, fill: '#6B7280' }}
              axisLine={false}
              tickLine={false}
              unit=" mm"
            />
            <YAxis
              yAxisId="temp"
              orientation="right"
              domain={[24, 30]}
              tick={{ fontSize: 11, fill: '#D97706' }}
              axisLine={false}
              tickLine={false}
              unit="°"
            />
            <Tooltip content={<ClimateTooltip />} />
            <Bar
              yAxisId="rain"
              dataKey="rainfallMm"
              name="Curah Hujan (mm)"
              fill="#0F766E"
              radius={[5, 5, 0, 0]}
              maxBarSize={34}
              fillOpacity={0.85}
            />
            <Line
              yAxisId="temp"
              type="monotone"
              dataKey="tempC"
              name="Suhu Rata-rata (°C)"
              stroke="#D97706"
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: '#FFFFFF', stroke: '#D97706', strokeWidth: 2 }}
              activeDot={{ r: 5, fill: '#D97706', stroke: '#FFFFFF', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export default SorongClimateChart;
