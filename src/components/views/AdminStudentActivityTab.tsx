import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Film, Printer, RefreshCw, Search, User, X } from 'lucide-react';
import {
  adminGetStudentActivity,
  type AdminActivitySnapshot,
} from '../../services/portalService';
import { SUBJECT_META, type StudentActivityRow } from '../../types/portal';

function fmtDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${String(rem).padStart(2, '0')}d`;
}

export const AdminStudentActivityTab: React.FC = () => {
  const [snapshot, setSnapshot] = useState<AdminActivitySnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [selectedNisn, setSelectedNisn] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await adminGetStudentActivity();
      if (!data) {
        setLoadError('Gagal memuat data aktivitas siswa. Coba muat ulang.');
      }
      setSnapshot(data);
    } catch {
      setLoadError('Tidak dapat terhubung ke server untuk memuat aktivitas siswa.');
      setSnapshot(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const rows = useMemo(() => {
    if (!snapshot) return [];
    const actByNisn = new Map<string, StudentActivityRow[]>();
    for (const a of snapshot.activities) {
      if (!a.student_nisn) continue;
      const list = actByNisn.get(a.student_nisn) ?? [];
      list.push(a);
      actByNisn.set(a.student_nisn, list);
    }
    const quizMap = new Map(snapshot.quizStats.map((q) => [q.student_nisn, q]));
    const examMap = new Map(snapshot.examStats.map((e) => [e.student_nisn, e]));

    return snapshot.students.map((s) => {
      const acts = actByNisn.get(s.nisn) ?? [];
      const videos = acts.filter((a) => a.activity_type === 'video');
      const mats = acts.filter((a) => a.activity_type === 'material');
      const totalWatchSec = videos.reduce((sum, v) => sum + (v.watched_seconds || 0), 0);
      const avgMatPct = mats.length
        ? Math.round(mats.reduce((sum, m) => sum + (m.progress_pct || 0), 0) / mats.length)
        : 0;
      const lastSeen = acts[0]?.last_seen_at ?? s.updated_at;
      const qStat = quizMap.get(s.nisn);
      const eStat = examMap.get(s.nisn);

      return {
        ...s,
        acts,
        videoCount: videos.length,
        totalWatchSec,
        materialCount: mats.length,
        avgMatPct,
        quizCount: qStat?.quiz_count ?? 0,
        avgQuiz: qStat?.avg_quiz ?? null,
        examCount: eStat?.exam_count ?? 0,
        lastSeen,
      };
    });
  }, [snapshot]);

  const classOptions = useMemo(() => {
    const set = new Set(rows.map((r) => r.class_name));
    return Array.from(set).sort();
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (classFilter !== 'all' && r.class_name !== classFilter) return false;
      if (!q) return true;
      return (
        r.full_name.toLowerCase().includes(q) ||
        r.nisn.toLowerCase().includes(q) ||
        r.class_name.toLowerCase().includes(q)
      );
    });
  }, [rows, search, classFilter]);

  const selectedStudent = useMemo(
    () => rows.find((r) => r.nisn === selectedNisn) ?? null,
    [rows, selectedNisn]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#111827]">Aktivitas Belajar Siswa</h2>
          <p className="text-xs text-[#6B7280]">
            Durasi tonton video, progres baca materi, kuis, dan Blok Tes per siswa.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs font-medium text-[#111827] hover:bg-[#F7F8FA] cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Cetak / PDF</span>
          </button>
          <button
            type="button"
            onClick={() => void loadData()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs font-medium text-[#111827] hover:bg-[#F7F8FA] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Muat ulang</span>
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {loadError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 flex items-center justify-between gap-2"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => void loadData()}
            className="shrink-0 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-800 cursor-pointer"
          >
            Coba lagi
          </button>
        </div>
      ) : null}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5 no-print">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="h-3.5 w-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            aria-label="Cari nama atau NISN siswa"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau NISN"
            className="w-full min-h-[44px] rounded-lg border border-[#E4E7EC] bg-white pl-9 pr-3 text-xs focus:border-[#111827] focus:outline-none"
          />
        </div>
        <select
          aria-label="Filter berdasarkan kelas"
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="min-h-[44px] rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs"
        >
          <option value="all">Semua kelas</option>
          {classOptions.map((c) => (
            <option key={c} value={c}>
              Kelas {c}
            </option>
          ))}
        </select>
      </div>

      {/* Mobile Stacked Cards (< md) */}
      <div className="md:hidden space-y-2.5">
        {loading ? (
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 text-center text-xs text-[#6B7280]">
            Memuat data aktivitas...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 text-center text-xs text-[#6B7280]">
            Belum ada data siswa yang cocok.
          </div>
        ) : (
          filtered.map((r) => (
            <div key={r.nisn} className="rounded-xl border border-[#E4E7EC] bg-white p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  {r.photo_data_url ? (
                    <img
                      src={r.photo_data_url}
                      alt={r.full_name}
                      width={32}
                      height={32}
                      className="h-8 w-8 rounded-md object-cover border border-[#E4E7EC] shrink-0"
                    />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#F1F3F6] text-[#6B7280] shrink-0">
                      <User className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-[#111827] truncate">{r.full_name}</p>
                    <p className="text-xs text-[#6B7280] tabular-nums">
                      {r.class_name} · {r.nisn}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNisn(r.nisn)}
                  className="shrink-0 min-h-[36px] rounded-md border border-[#E4E7EC] bg-white px-3 text-xs font-medium text-[#111827] hover:bg-[#F7F8FA] cursor-pointer"
                >
                  Lihat
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#F1F3F6] text-xs tabular-nums">
                <div>
                  <span className="text-[#6B7280]">Video: </span>
                  <span className="font-medium text-[#111827]">{r.videoCount} ({fmtDuration(r.totalWatchSec)})</span>
                </div>
                <div>
                  <span className="text-[#6B7280]">Materi: </span>
                  <span className="font-medium text-[#111827]">{r.materialCount} ({r.avgMatPct}%)</span>
                </div>
                <div>
                  <span className="text-[#6B7280]">Kuis: </span>
                  <span className="font-medium text-[#111827]">
                    {r.quizCount}{r.avgQuiz !== null ? ` (${r.avgQuiz}%)` : ''}
                  </span>
                </div>
                <div>
                  <span className="text-[#6B7280]">Blok Tes: </span>
                  <span className="font-medium text-[#111827]">{r.examCount}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Summary Table (>= md) */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-[#E4E7EC] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E4E7EC] bg-[#F7F8FA] text-[#6B7280]">
            <tr>
              <th className="px-4 py-3 font-medium">Siswa</th>
              <th className="px-3 py-3 font-medium">Kelas</th>
              <th className="px-3 py-3 font-medium text-right">Video</th>
              <th className="px-3 py-3 font-medium text-right">Durasi tonton</th>
              <th className="px-3 py-3 font-medium text-right">Materi dibaca</th>
              <th className="px-3 py-3 font-medium text-right">Kuis</th>
              <th className="px-3 py-3 font-medium text-right">Blok Tes</th>
              <th className="px-4 py-3 font-medium text-right">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F3F6]">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-[#6B7280]">
                  Memuat data aktivitas...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-[#6B7280]">
                  Belum ada data siswa yang cocok.
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.nisn} className="hover:bg-[#FAFBFD]">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      {r.photo_data_url ? (
                        <img
                          src={r.photo_data_url}
                          alt={r.full_name}
                          width={28}
                          height={28}
                          className="h-7 w-7 rounded-md object-cover border border-[#E4E7EC]"
                        />
                      ) : (
                        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#F1F3F6] text-[#6B7280]">
                          <User className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      )}
                      <div>
                        <p className="font-medium text-[#111827]">{r.full_name}</p>
                        <p className="text-xs text-[#6B7280] tabular-nums">{r.nisn}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-[#4B5563]">{r.class_name}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{r.videoCount}</td>
                  <td className="px-3 py-2.5 text-right font-medium tabular-nums">
                    {fmtDuration(r.totalWatchSec)}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">
                    {r.materialCount} ({r.avgMatPct}%)
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">
                    {r.quizCount}
                    {r.avgQuiz !== null ? ` (${r.avgQuiz}%)` : ''}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{r.examCount}</td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedNisn(r.nisn)}
                      className="rounded-md border border-[#E4E7EC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#F7F8FA] cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Selected Student Activity Detail Panel */}
      {selectedStudent ? (
        <section className="rounded-2xl border border-[#CBD5E1] bg-white p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#111827]">
                {selectedStudent.full_name} · Kelas {selectedStudent.class_name}
              </h3>
              <p className="text-xs text-[#6B7280] tabular-nums">
                NISN {selectedStudent.nisn} ·{' '}
                {selectedStudent.must_change_pin ? 'Belum ganti PIN awal' : 'PIN sudah diganti'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedNisn(null)}
              aria-label="Tutup detail"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E7EC] text-[#6B7280] hover:text-[#111827] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {selectedStudent.acts.length === 0 ? (
            <p className="text-xs text-[#6B7280]">Siswa belum membuka video atau materi apa pun.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {selectedStudent.acts.map((act) => {
                const meta = SUBJECT_META[act.subject_id] ?? SUBJECT_META.geografi;
                return (
                  <div
                    key={act.id}
                    className="rounded-lg border p-3 flex items-center justify-between gap-3"
                    style={{ borderColor: meta.border, backgroundColor: meta.softBg }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span style={{ color: meta.ink }}>
                        {act.activity_type === 'video' ? (
                          <Film className="h-4 w-4 shrink-0" />
                        ) : (
                          <BookOpen className="h-4 w-4 shrink-0" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[#111827]">
                          {act.item_title}
                        </p>
                        <p className="text-xs tabular-nums" style={{ color: meta.ink }}>
                          {meta.shortName} ·{' '}
                          {act.activity_type === 'video'
                            ? `${fmtDuration(act.watched_seconds)} / ${fmtDuration(act.duration_seconds)}`
                            : `Baca ${act.progress_pct}%`}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-semibold tabular-nums" style={{ color: meta.ink }}>
                      {act.progress_pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
};
