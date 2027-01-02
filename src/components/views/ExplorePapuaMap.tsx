import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Compass, MapPin, RotateCcw } from 'lucide-react';

export type PapuaSubjectCategory = 'geografi' | 'antropologi' | 'pkn';

interface PapuaLocation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  zoom: number;
  subject: PapuaSubjectCategory;
  tag: string;
  summary: string;
  curriculumLink: string;
}

const SUBJECT_STYLE: Record<
  PapuaSubjectCategory,
  { label: string; color: string; inkVar: string; softVar: string }
> = {
  geografi: {
    label: 'Geografi',
    color: '#0F766E',
    inkVar: 'var(--subject-geografi)',
    softVar: 'var(--subject-geografi-soft)',
  },
  antropologi: {
    label: 'Antropologi',
    color: '#B45309',
    inkVar: 'var(--subject-antropologi)',
    softVar: 'var(--subject-antropologi-soft)',
  },
  pkn: {
    label: 'PKN',
    color: '#BE123C',
    inkVar: 'var(--subject-pkn)',
    softVar: 'var(--subject-pkn-soft)',
  },
};

const DEFAULT_CENTER: [number, number] = [-1.05, 131.35];
const DEFAULT_ZOOM = 8;

const PAPUA_LOCATIONS: PapuaLocation[] = [
  {
    id: 'sesar-sorong',
    name: 'Sesar Sorong',
    lat: -0.88,
    lng: 131.26,
    zoom: 11,
    subject: 'geografi',
    tag: 'Litosfer · Tektonik Aktif',
    summary:
      'Sesar geser mengiri aktif sepanjang >1.000 km di utara Semenanjung Kepala Burung yang menjadi pemicu utama potensi gempa dangkal di Kota Sorong dan Papua Barat Daya.',
    curriculumLink: 'Geografi Bab Litosfer — Tenaga Endogen & Mitigasi Gempa',
  },
  {
    id: 'das-sungai-remu',
    name: 'DAS Sungai Remu',
    lat: -0.87,
    lng: 131.28,
    zoom: 12,
    subject: 'geografi',
    tag: 'Hidrosfer · DAS Perkotaan',
    summary:
      'Daerah Aliran Sungai utama yang melintasi pusat Kota Sorong; memperlihatkan keterkaitan langsung antara tutupan vegetasi perbukitan hulu, drainase kota, dan genangan banjir saat hujan intens.',
    curriculumLink: 'Geografi Bab Hidrosfer — Siklus Air & Pengelolaan DAS',
  },
  {
    id: 'bmkg-deo-sorong',
    name: 'Stasiun BMKG DEO Sorong',
    lat: -0.89,
    lng: 131.29,
    zoom: 12,
    subject: 'geografi',
    tag: 'Atmosfer · Meteorologi',
    summary:
      'Stasiun Meteorologi Kelas I Domine Eduard Osok yang memantau curah hujan tropis basah (Köppen Af), suhu, arah angin, serta tinggi gelombang pelayaran Sorong–Waisai.',
    curriculumLink: 'Geografi Bab Atmosfer — Unsur Cuaca & Iklim Tropis Basah',
  },
  {
    id: 'selat-sele',
    name: 'Selat Sele',
    lat: -1.08,
    lng: 131.05,
    zoom: 10,
    subject: 'geografi',
    tag: 'Hidrosfer · Pesisir & Laut',
    summary:
      'Perairan selat antara daratan Sorong dan Pulau Salawati dengan ekosistem mangrove pesisir yang kaya serta menjadi koridor zona neritik strategis di kawasan ALKI III.',
    curriculumLink: 'Geografi Bab Hidrosfer — Perairan Laut & Ekosistem Pesisir',
  },
  {
    id: 'wayag-piaynemo',
    name: 'Kepulauan Wayag & Piaynemo (Raja Ampat)',
    lat: -0.55,
    lng: 130.27,
    zoom: 10,
    subject: 'geografi',
    tag: 'Litosfer · Bentang Karst',
    summary:
      'Bentang alam karst batu gamping tropis (tower karst) hasil pelarutan air hujan dan pengangkatan tektonik, menjadi ikon geopark serta kawasan konservasi laut Papua Barat Daya.',
    curriculumLink: 'Geografi Bab Litosfer — Tenaga Eksogen & Bentuk Muka Bumi',
  },
  {
    id: 'wilayah-adat-moi',
    name: 'Wilayah Adat Suku Moi',
    lat: -0.95,
    lng: 131.42,
    zoom: 10,
    subject: 'antropologi',
    tag: 'Antropologi · Kearifan Lokal',
    summary:
      'Wilayah adat masyarakat Moi sebagai penduduk asli Sorong Raya yang memelihara sistem kekerabatan marga, bahasa Moi, dan tradisi konservasi adat Egek.',
    curriculumLink: 'Antropologi Bab 2 & 3 — Keragaman Budaya & Kearifan Lokal',
  },
  {
    id: 'pasar-remu-mama-papua',
    name: 'Pasar Remu — Mama-Mama Papua',
    lat: -0.885,
    lng: 131.275,
    zoom: 13,
    subject: 'antropologi',
    tag: 'Antropologi · Interaksi Sosial',
    summary:
      'Ruang interaksi sosial-ekonomi multikultural di jantung Kota Sorong tempat Mama-Mama Papua memasarkan hasil bumi lokal (pinang, keladi, sagu, sayuran) lintas kelompok etnis.',
    curriculumLink: 'Antropologi Bab 2 — Stratifikasi, Ekonomi Informal & Interaksi Sosial',
  },
  {
    id: 'fakfak-satu-tungku-tiga-batu',
    name: 'Fakfak — Satu Tungku Tiga Batu',
    lat: -2.93,
    lng: 132.3,
    zoom: 10,
    subject: 'pkn',
    tag: 'PKN · Toleransi & NKRI',
    summary:
      'Filosofi kerukunan dan toleransi antarumat beragama masyarakat Fakfak yang menggambarkan satu keluarga besar lintas iman dalam bingkai Bhinneka Tunggal Ika.',
    curriculumLink: 'PKN Bab 3 & 4 — Gotong Royong, Harmoni Keberagaman & NKRI',
  },
];

function createPinIcon(color: string, index: number, isActive: boolean): L.DivIcon {
  const size = isActive ? 32 : 26;
  const ring = isActive
    ? `box-shadow: 0 0 0 4px ${color}33, 0 4px 12px rgba(17,24,39,0.28);`
    : 'box-shadow: 0 2px 6px rgba(17,24,39,0.25);';
  return L.divIcon({
    className: 'papua-custom-pin',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="
      width:${size}px;
      height:${size}px;
      border-radius:9999px;
      background:${color};
      border:2.5px solid #FFFFFF;
      color:#FFFFFF;
      font-size:12px;
      font-weight:700;
      display:flex;
      align-items:center;
      justify-content:center;
      font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
      transition:transform 150ms ease;
      ${ring}
    ">${index}</div>`,
  });
}

export const ExplorePapuaMap: React.FC = () => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const [filter, setFilter] = useState<'semua' | PapuaSubjectCategory>('semua');
  const [selectedId, setSelectedId] = useState<string>(PAPUA_LOCATIONS[0].id);

  const visibleLocations = useMemo(
    () =>
      filter === 'semua'
        ? PAPUA_LOCATIONS
        : PAPUA_LOCATIONS.filter((loc) => loc.subject === filter),
    [filter]
  );

  const selectedLocation = useMemo(
    () =>
      visibleLocations.find((loc) => loc.id === selectedId) ??
      visibleLocations[0] ??
      PAPUA_LOCATIONS[0],
    [visibleLocations, selectedId]
  );

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Render / update L.divIcon markers whenever filter or selection changes
  useEffect(() => {
    const layerGroup = markersLayerRef.current;
    const map = mapInstanceRef.current;
    if (!layerGroup || !map) return;

    layerGroup.clearLayers();

    visibleLocations.forEach((loc, idx) => {
      const style = SUBJECT_STYLE[loc.subject];
      const isActive = loc.id === selectedLocation.id;
      const marker = L.marker([loc.lat, loc.lng], {
        icon: createPinIcon(style.color, idx + 1, isActive),
        zIndexOffset: isActive ? 500 : 0,
      });

      marker.bindTooltip(`${idx + 1}. ${loc.name}`, {
        direction: 'top',
        offset: [0, -14],
      });

      marker.on('click', () => {
        setSelectedId(loc.id);
        map.flyTo([loc.lat, loc.lng], loc.zoom, { duration: 0.65 });
      });

      marker.addTo(layerGroup);
    });
  }, [visibleLocations, selectedLocation.id]);

  const handleSelectLocation = (loc: PapuaLocation) => {
    setSelectedId(loc.id);
    const map = mapInstanceRef.current;
    if (map) {
      map.flyTo([loc.lat, loc.lng], loc.zoom, { duration: 0.65 });
    }
  };

  const handleResetView = () => {
    const map = mapInstanceRef.current;
    if (map) {
      map.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, { duration: 0.65 });
    }
  };

  const activeStyle = SUBJECT_STYLE[selectedLocation.subject];

  return (
    <section
      aria-label="Peta Interaktif Studi Kasus Papua Barat Daya dan Kota Sorong"
      className="rounded-2xl border border-[#E4E7EC] bg-white p-4 sm:p-5 space-y-4"
    >
      {/* Header & Filter Pills */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
            <Compass className="h-4 w-4 shrink-0" />
            <span>Peta Interaktif OpenStreetMap · 8 Lokasi Nyata Papua Barat Daya</span>
          </div>
          <h3 className="mt-0.5 text-base sm:text-lg font-semibold text-[#111827]">
            Eksplorasi Spasial Kota Sorong, Raja Ampat &amp; Tanah Papua
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilter('semua')}
            aria-pressed={filter === 'semua'}
            className={`min-h-[40px] sm:min-h-[36px] rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              filter === 'semua'
                ? 'border-[#111827] bg-[#111827] text-white'
                : 'border-[#E4E7EC] bg-[#F7F8FA] text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            Semua ({PAPUA_LOCATIONS.length})
          </button>
          {(['geografi', 'antropologi', 'pkn'] as PapuaSubjectCategory[]).map((cat) => {
            const st = SUBJECT_STYLE[cat];
            const count = PAPUA_LOCATIONS.filter((l) => l.subject === cat).length;
            const isActive = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                aria-pressed={isActive}
                style={
                  isActive
                    ? { backgroundColor: st.color, borderColor: st.color, color: '#FFFFFF' }
                    : undefined
                }
                className={`inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? ''
                    : 'border-[#E4E7EC] bg-[#F7F8FA] text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                <span
                  style={{ backgroundColor: isActive ? '#FFFFFF' : st.inkVar }}
                  className="h-2 w-2 rounded-full"
                />
                <span>
                  {st.label} ({count})
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleResetView}
            title="Kembalikan tampilan peta ke Sorong Raya"
            className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1 rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-2.5 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#F1F3F6] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Map + Clickable Location List */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 items-start">
        <div className="space-y-3 min-w-0">
          <div
            ref={mapContainerRef}
            className="relative z-0 h-[320px] sm:h-[360px] w-full overflow-hidden rounded-xl border border-[#E4E7EC]"
          />

          {/* Selected Location Detail Card */}
          <div className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-3.5 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  style={{ color: activeStyle.inkVar, backgroundColor: activeStyle.softVar }}
                  className="rounded-md px-2 py-0.5 text-xs font-semibold"
                >
                  {activeStyle.label} · {selectedLocation.tag}
                </span>
              </div>
              <span className="font-mono-data text-xs text-[#6B7280]">
                {selectedLocation.lat.toFixed(3)}, {selectedLocation.lng.toFixed(3)}
              </span>
            </div>
            <h4 className="text-sm sm:text-base font-semibold text-[#111827]">
              {selectedLocation.name}
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-[#4B5563]">
              {selectedLocation.summary}
            </p>
            <p className="text-xs font-medium text-[#6B7280] pt-1 border-t border-[#E4E7EC]">
              Keterkaitan Materi: <span className="text-[#111827]">{selectedLocation.curriculumLink}</span>
            </p>
          </div>
        </div>

        {/* Clickable Location Cards */}
        <div className="space-y-1.5 max-h-[490px] overflow-y-auto pr-0.5">
          {visibleLocations.map((loc, idx) => {
            const st = SUBJECT_STYLE[loc.subject];
            const isActive = loc.id === selectedLocation.id;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleSelectLocation(loc)}
                aria-current={isActive ? 'true' : undefined}
                style={
                  isActive
                    ? { borderColor: st.inkVar, backgroundColor: st.softVar }
                    : undefined
                }
                className={`w-full min-h-[48px] text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                  isActive
                    ? ''
                    : 'border-[#E4E7EC] bg-white hover:bg-[#F7F8FA]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    style={{ backgroundColor: st.color }}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono-data text-xs font-bold text-white mt-0.5"
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-semibold text-[#111827] truncate">{loc.name}</p>
                      <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: st.inkVar }} />
                    </div>
                    <p className="mt-0.5 text-xs text-[#6B7280] truncate">{loc.tag}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ExplorePapuaMap;
