import React, { useState } from 'react';
import {
  Camera,
  BookOpen,
  Activity,
  MapPin,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Compass,
} from 'lucide-react';
import type { GeosferSubLayer, SphereId } from '../../types/geosfer';
import { RealPhotoAnnotatedViewer } from './RealPhotoAnnotatedViewer';

export interface LayerInspectorDrawerProps {
  layers: GeosferSubLayer[];
  selectedLayer: GeosferSubLayer | null;
  onSelectLayer: (layer: GeosferSubLayer) => void;
  activeSphere?: SphereId;
  babLabel?: string;
  sphereTitle?: string;
  onResetSelection?: () => void;
  onSelectSphere?: (sphere: Exclude<SphereId, 'overview'>) => void;
}

type InspectorTabId = 'visual' | 'konsep' | 'data';

const SPHERE_ACCENT: Record<SphereId, string> = {
  overview: '#38BDF8',
  litosfer: '#E06D3B',
  atmosfer: '#38BDF8',
  hidrosfer: '#14B8A6',
};

const SPHERE_LABEL: Record<Exclude<SphereId, 'overview'>, string> = {
  litosfer: 'Bab 4 · Litosfer',
  atmosfer: 'Bab 5 · Atmosfer',
  hidrosfer: 'Bab 6 · Hidrosfer',
};

export const LayerInspectorDrawer: React.FC<LayerInspectorDrawerProps> = ({
  layers,
  selectedLayer,
  onSelectLayer,
  activeSphere,
  babLabel,
  sphereTitle,
  onSelectSphere,
}) => {
  const [activeTab, setActiveTab] = useState<InspectorTabId>('visual');
  const [isLayerListExpanded, setIsLayerListExpanded] = useState<boolean>(true);

  const inferredSphere: SphereId =
    activeSphere ?? selectedLayer?.sphere ?? layers[0]?.sphere ?? 'overview';
  const accentHex = selectedLayer?.accentColor ?? SPHERE_ACCENT[inferredSphere];

  const selectedIndex = selectedLayer
    ? layers.findIndex((item) => item.id === selectedLayer.id)
    : -1;

  const handleStepLayer = (direction: -1 | 1) => {
    if (layers.length === 0) {
      return;
    }
    if (selectedIndex === -1) {
      onSelectLayer(layers[0]);
      return;
    }
    const nextIndex = (selectedIndex + direction + layers.length) % layers.length;
    onSelectLayer(layers[nextIndex]);
  };

  // Mode Bumi Utuh (ketika belum masuk ke salah satu Bab spesifik)
  if (inferredSphere === 'overview' && layers.length === 0) {
    return (
      <aside
        aria-label="Panel panduan Observatorium Bumi Utuh"
        className="flex h-full flex-col justify-between rounded-2xl border border-[#1D334A] bg-[#0E1A26] p-5"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-[#38BDF8]" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-[#EEF5FA]">
              Instrumen Pengamatan Sistem Bumi
            </h2>
          </div>

          <p className="text-sm leading-relaxed text-[#9EB5C9]">
            Putar bola Bumi 3D di panggung utama atau klik salah satu titik
            geosfer untuk membedah struktur nyata Bumi beserta foto bukti kasat
            matanya.
          </p>

          <div className="space-y-2.5 pt-1">
            {(
              [
                {
                  id: 'litosfer' as const,
                  title: 'Bab 4 · Litosfer',
                  desc: 'Irisan kerak benua, subduksi, gunung api, patahan, hingga inti Bumi.',
                  color: '#E06D3B',
                },
                {
                  id: 'atmosfer' as const,
                  title: 'Bab 5 · Atmosfer',
                  desc: 'Kolom vertikal cuaca troposfer, perisai ozon, meteor mesosfer, dan aurora.',
                  color: '#38BDF8',
                },
                {
                  id: 'hidrosfer' as const,
                  title: 'Bab 6 · Hidrosfer',
                  desc: 'Siklus hidrologi, DAS sungai, akuifer karst, hingga palung laut dalam.',
                  color: '#14B8A6',
                },
              ]
            ).map((item) => (
              <div
                key={item.id}
                style={{ borderLeftColor: item.color }}
                className="rounded-r-xl border border-[#1D334A] border-l-4 bg-[#132334]/75 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-[#EEF5FA]">
                    {item.title}
                  </h3>
                  {onSelectSphere && (
                    <button
                      type="button"
                      onClick={() => onSelectSphere(item.id)}
                      className="min-h-[44px] rounded-lg border border-[#1D334A] bg-[#071018] px-3 py-2 text-xs font-semibold text-[#EEF5FA] transition-colors hover:border-[#38BDF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
                    >
                      Buka Ruang 3D
                    </button>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#9EB5C9]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-[#1D334A] bg-[#071018] p-3.5 text-xs leading-relaxed text-[#9EB5C9]">
          Setiap keterangan pada model 3D maupun foto nyata terkunci langsung
          pada koordinat fiturnya sehingga ikut bergerak saat objek diputar atau
          diperbesar.
        </div>
      </aside>
    );
  }

  const headerBadge =
    babLabel ??
    (inferredSphere !== 'overview' ? SPHERE_LABEL[inferredSphere] : 'Eksplorasi Geosfer');

  return (
    <aside
      aria-label="Inspektur lapisan geosfer"
      className="flex flex-col overflow-hidden rounded-2xl border border-[#1D334A] bg-[#0E1A26]"
    >
      {/* Bagian 1: Daftar Cepat Vertikal Seluruh Lapisan pada Bab Aktif */}
      <div className="border-b border-[#1D334A] bg-[#071018]/75 p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium" style={{ color: accentHex }}>
              {headerBadge}
            </p>
            <h2 className="font-display text-base font-semibold text-[#EEF5FA]">
              {sphereTitle ?? `Daftar Titik Lapisan (${layers.length})`}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setIsLayerListExpanded((prev) => !prev)}
            aria-expanded={isLayerListExpanded}
            className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1D334A] bg-[#0E1A26] px-3 py-2 text-xs font-medium text-[#EEF5FA] transition-colors hover:bg-[#132334] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
          >
            <span>{isLayerListExpanded ? 'Ringkas Daftar' : `Pilih Lapisan (${layers.length})`}</span>
            {isLayerListExpanded ? (
              <ChevronUp className="h-4 w-4 text-[#9EB5C9]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#9EB5C9]" aria-hidden="true" />
            )}
          </button>
        </div>

        {isLayerListExpanded && (
          <div
            role="listbox"
            aria-label="Daftar lapisan 3D, klik untuk memfokuskan kamera"
            className="mt-3 flex max-h-[248px] flex-col gap-2 overflow-y-auto pr-1"
          >
            {layers.map((layer, index) => {
              const isSelected = selectedLayer?.id === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => onSelectLayer(layer)}
                  style={
                    isSelected
                      ? {
                          borderColor: layer.accentColor,
                          boxShadow: `inset 3px 0 0 0 ${layer.accentColor}`,
                        }
                      : undefined
                  }
                  className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] ${
                    isSelected
                      ? 'bg-[#132334] text-[#EEF5FA]'
                      : 'border-[#1D334A] bg-[#0E1A26]/90 text-[#9EB5C9] hover:border-[#2C4C6E] hover:bg-[#132334]/60 hover:text-[#EEF5FA]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      style={{
                        backgroundColor: isSelected ? layer.accentColor : '#132334',
                        color: isSelected ? '#071018' : '#EEF5FA',
                        borderColor: layer.accentColor,
                      }}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-display text-xs font-bold tabular-nums"
                    >
                      {index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-display text-sm font-semibold text-[#EEF5FA]">
                        {layer.name}
                      </span>
                      <span className="block truncate text-xs text-[#9EB5C9]">
                        {layer.subtitle}
                      </span>
                    </span>
                  </span>

                  <span className="shrink-0 rounded-md border border-[#1D334A] bg-[#071018] px-2 py-1 font-display text-xs font-medium tabular-nums text-[#EEF5FA]">
                    {layer.rangeLabel}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Bagian 2: Detail Lengkap Lapisan yang Sedang Diklik di Model 3D */}
      {!selectedLayer ? (
        <div className="flex flex-1 flex-col items-center justify-center space-y-3 p-6 text-center">
          <span
            style={{ borderColor: accentHex, color: accentHex }}
            className="flex h-11 w-11 items-center justify-center rounded-xl border bg-[#132334]"
          >
            <Crosshair className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="max-w-sm space-y-1">
            <h3 className="font-display text-base font-semibold text-[#EEF5FA]">
              Pilih Titik Lapisan pada Model 3D
            </h3>
            <p className="text-sm leading-relaxed text-[#9EB5C9]">
              Klik salah satu pin pada panggung 3D atau pilih nama lapisan di
              atas agar kamera otomatis terbang fokus dan membuka bukti foto
              kasat mata beserta data ilmiahnya.
            </p>
          </div>
          {layers[0] && (
            <button
              type="button"
              onClick={() => onSelectLayer(layers[0])}
              style={{ borderColor: accentHex }}
              className="min-h-[44px] rounded-lg border bg-[#132334] px-4 py-2 text-sm font-semibold text-[#EEF5FA] transition-colors hover:bg-[#192E44] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
            >
              Fokus ke {layers[0].name}
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-1 flex-col">
          {/* Identitas Lapisan Terpilih */}
          <div className="border-b border-[#1D334A] bg-[#0E1A26] px-4 pt-4 pb-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: selectedLayer.accentColor }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-[#9EB5C9]">
                    {selectedLayer.subtitle}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#EEF5FA]">
                  {selectedLayer.name}
                </h3>
              </div>

              <span
                style={{ borderColor: `${selectedLayer.accentColor}80` }}
                className="rounded-lg border bg-[#071018] px-2.5 py-1 font-display text-xs font-semibold tabular-nums text-[#EEF5FA]"
              >
                {selectedLayer.rangeLabel}
              </span>
            </div>

            {/* 3 Tab Terorganisasi Bebas Berantakan */}
            <div
              role="tablist"
              aria-label="Bagian informasi lapisan"
              className="mt-3.5 grid grid-cols-3 gap-2"
            >
              {(
                [
                  {
                    id: 'visual' as const,
                    label: 'Wujud Nyata',
                    Icon: Camera,
                  },
                  {
                    id: 'konsep' as const,
                    label: 'Konsep Ilmiah',
                    Icon: BookOpen,
                  },
                  {
                    id: 'data' as const,
                    label: 'Data & RI',
                    Icon: Activity,
                  },
                ]
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                const TabIcon = tab.Icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    style={
                      isActive
                        ? {
                            borderColor: selectedLayer.accentColor,
                            boxShadow: `inset 0 -2px 0 0 ${selectedLayer.accentColor}`,
                          }
                        : undefined
                    }
                    className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] sm:text-sm ${
                      isActive
                        ? 'bg-[#132334] text-[#EEF5FA]'
                        : 'border-[#1D334A] bg-[#071018]/75 text-[#9EB5C9] hover:bg-[#132334]/60 hover:text-[#EEF5FA]'
                    }`}
                  >
                    <TabIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Konten Tab Aktif */}
          <div className="flex-1 space-y-4 p-4">
            {activeTab === 'visual' && (
              <div className="space-y-4">
                <RealPhotoAnnotatedViewer
                  visual={selectedLayer.realVisual}
                  accentColor={selectedLayer.accentColor}
                  layerName={selectedLayer.name}
                />

                <div
                  style={{ borderLeftColor: selectedLayer.accentColor }}
                  className="rounded-r-xl border border-[#1D334A] border-l-4 bg-[#132334]/70 p-3.5"
                >
                  <h4 className="font-display text-sm font-semibold text-[#EEF5FA]">
                    Penampakan Kasat Mata di Alam &amp; Citra Satelit
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#9EB5C9]">
                    {selectedLayer.realWorldAppearance}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'konsep' && (
              <div className="space-y-4">
                <div
                  style={{ borderLeftColor: selectedLayer.accentColor }}
                  className="rounded-r-xl border border-[#1D334A] border-l-4 bg-[#132334]/70 p-3.5"
                >
                  <h4 className="font-display text-sm font-semibold text-[#EEF5FA]">
                    Intisari Lapisan
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-[#EEF5FA]/95">
                    {selectedLayer.summary}
                  </p>
                </div>

                <div className="space-y-3 rounded-xl border border-[#1D334A] bg-[#071018]/75 p-4">
                  <h4 className="font-display text-sm font-semibold text-[#EEF5FA]">
                    Penjelasan Ilmiah Mendalam
                  </h4>
                  {selectedLayer.theoryDetail.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="text-sm leading-relaxed text-[#9EB5C9]"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>

                {selectedLayer.keyProcesses.length > 0 && (
                  <div className="rounded-xl border border-[#1D334A] bg-[#071018]/75 p-4">
                    <h4 className="font-display text-sm font-semibold text-[#EEF5FA]">
                      Proses Geosfer yang Bekerja
                    </h4>
                    <ul className="mt-2.5 space-y-2">
                      {selectedLayer.keyProcesses.map((proc, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-[#9EB5C9]"
                        >
                          <span
                            style={{ backgroundColor: selectedLayer.accentColor }}
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                            aria-hidden="true"
                          />
                          <span>{proc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'data' && (
              <div className="space-y-4">
                {/* Grid Metrik Parameter Fisis */}
                <div>
                  <h4 className="mb-2.5 font-display text-sm font-semibold text-[#EEF5FA]">
                    Parameter Fisis Terukur
                  </h4>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {selectedLayer.metrics.map((metric, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-[#1D334A] bg-[#071018]/85 p-3.5"
                      >
                        <p className="text-xs text-[#9EB5C9]">{metric.label}</p>
                        <p className="mt-1 font-display text-base font-bold tabular-nums text-[#EEF5FA]">
                          {metric.value}
                        </p>
                        {metric.note && (
                          <p className="mt-1 text-xs leading-snug text-[#9EB5C9]">
                            {metric.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Kartu Khusus Fenomena Nyata di Indonesia */}
                <div
                  style={{ borderColor: `${selectedLayer.accentColor}66` }}
                  className="rounded-xl border bg-[#132334]/90 p-4"
                >
                  <div className="flex items-center gap-2">
                    <MapPin
                      className="h-4 w-4 shrink-0"
                      style={{ color: selectedLayer.accentColor }}
                      aria-hidden="true"
                    />
                    <h4 className="font-display text-sm font-semibold text-[#EEF5FA]">
                      Bukti &amp; Fenomena Nyata di Indonesia
                    </h4>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#EEF5FA]/90">
                    {selectedLayer.indonesiaContext}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Navigasi Berurutan Antar-Lapisan (Memicu Kamera 3D Terbang ke Titik Berikutnya) */}
          {layers.length > 1 && (
            <div className="flex items-center justify-between gap-2 border-t border-[#1D334A] bg-[#071018]/80 px-4 py-3">
              <button
                type="button"
                onClick={() => handleStepLayer(-1)}
                className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1D334A] bg-[#0E1A26] px-3.5 py-2 text-xs font-semibold text-[#EEF5FA] transition-colors hover:bg-[#132334] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Lapisan Sebelumnya</span>
              </button>

              <span className="font-display text-xs tabular-nums text-[#9EB5C9]">
                {selectedIndex + 1} / {layers.length}
              </span>

              <button
                type="button"
                onClick={() => handleStepLayer(1)}
                className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1D334A] bg-[#0E1A26] px-3.5 py-2 text-xs font-semibold text-[#EEF5FA] transition-colors hover:bg-[#132334] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
              >
                <span>Lapisan Berikutnya</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </aside>
  );
};

export default LayerInspectorDrawer;
