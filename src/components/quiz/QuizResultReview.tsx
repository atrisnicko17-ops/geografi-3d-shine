import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Grid2x2,
  Medal,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  getAvatarById,
  MECHANIC_LABELS,
  QuizGameItem,
  SPHERE_QUIZ_META,
} from '../../data/quizGamesData';
import {
  formatElapsedMs,
  getLeaderboard,
  QuizAttemptRecord,
} from '../../lib/quizStore';

export interface QuizResultReviewProps {
  game: QuizGameItem;
  attempt: QuizAttemptRecord;
  leaderboard?: QuizAttemptRecord[];
  onPlayAgain: () => void;
  onChooseOtherGame: () => void;
  onBackToMenu: () => void;
}

type ReviewFilter = 'all' | 'wrong' | 'correct';

export const QuizResultReview: React.FC<QuizResultReviewProps> = ({
  game,
  attempt,
  leaderboard,
  onPlayAgain,
  onChooseOtherGame,
  onBackToMenu,
}) => {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const board = useMemo<QuizAttemptRecord[]>(() => {
    if (leaderboard && leaderboard.length > 0) {
      return leaderboard;
    }
    const stored = getLeaderboard(game.id);
    if (stored.some((item) => item.id === attempt.id)) {
      return stored;
    }
    return [...stored, attempt].sort((a, b) => {
      if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
      if (a.elapsedMs !== b.elapsedMs) return a.elapsedMs - b.elapsedMs;
      return a.createdAt.localeCompare(b.createdAt);
    });
  }, [leaderboard, game.id, attempt]);

  const rankIndex = board.findIndex((item) => item.id === attempt.id);
  const rankNumber = rankIndex >= 0 ? rankIndex + 1 : board.length;
  const totalAttempts = Math.max(board.length, 1);

  const avatar = getAvatarById(attempt.avatarId);
  const sphereMeta = SPHERE_QUIZ_META[game.sphere];

  const wrongReviews = useMemo(
    () => attempt.answersReview.filter((item) => !item.isCorrect),
    [attempt.answersReview]
  );
  const correctReviews = useMemo(
    () => attempt.answersReview.filter((item) => item.isCorrect),
    [attempt.answersReview]
  );

  const filteredReviews = useMemo(() => {
    if (filter === 'wrong') return wrongReviews;
    if (filter === 'correct') return correctReviews;
    return attempt.answersReview;
  }, [filter, wrongReviews, correctReviews, attempt.answersReview]);

  const scoreVerdict =
    attempt.scorePercent >= 90
      ? 'Luar biasa! Penguasaan sangat matang.'
      : attempt.scorePercent >= 75
      ? 'Bagus sekali! Sedikit lagi menuju sempurna.'
      : attempt.scorePercent >= 50
      ? 'Cukup baik! Pelajari pembahasan di bawah untuk naik peringkat.'
      : 'Terus berlatih! Baca pembahasan soal yang keliru lalu coba lagi.';

  return (
    <div className="space-y-5 animate-panel-in pb-6">
      {/* Hero Summary Card */}
      <section className="rounded-3xl border border-[#111827]/12 bg-white overflow-hidden shadow-sm">
        <div
          className="h-2 w-full"
          style={{ backgroundColor: game.accentColor }}
        />
        <div className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-3xl border-2 shadow-sm"
                style={{
                  backgroundColor: `${avatar.color}1C`,
                  borderColor: `${avatar.color}55`,
                }}
              >
                <span role="img" aria-label={avatar.name}>
                  {avatar.emoji}
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className="clay-badge rounded-full px-2.5 py-0.5 text-xs font-bold"
                    style={{
                      backgroundColor: sphereMeta.softBg,
                      color: sphereMeta.accent,
                      border: `1px solid ${sphereMeta.border}`,
                    }}
                  >
                    {sphereMeta.label} · {MECHANIC_LABELS[game.mechanic]}
                  </span>
                  {attempt.studentClass ? (
                    <span className="clay-badge rounded-full bg-[#F1F3F6] px-2.5 py-0.5 text-xs font-semibold text-[#4B5563]">
                      {attempt.studentClass}
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-[#111827] truncate">
                  {attempt.studentName}
                </h2>
                <p className="text-xs sm:text-sm text-[#4B5563]">
                  {game.title} — {scoreVerdict}
                </p>
              </div>
            </div>

            <div
              className="flex sm:flex-col items-baseline sm:items-end justify-between rounded-2xl px-4 py-3 shrink-0 border"
              style={{
                backgroundColor: `${game.accentColor}10`,
                borderColor: `${game.accentColor}35`,
              }}
            >
              <span className="text-xs font-bold uppercase tracking-wider text-[#4B5563]">
                Skor Akhir
              </span>
              <span
                className="text-4xl sm:text-5xl font-black font-mono-data leading-none mt-0.5"
                style={{ color: game.accentColor }}
              >
                {attempt.scorePercent}%
              </span>
            </div>
          </div>

          {/* 4 Metric Tiles */}
          <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Benar</span>
              </div>
              <p className="mt-1 text-2xl font-black text-emerald-900 font-mono-data">
                {attempt.correctCount}
                <span className="text-sm font-semibold text-emerald-700/80">
                  /{attempt.totalQuestions}
                </span>
              </p>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800">
                <XCircle className="h-4 w-4 text-rose-600" />
                <span>Salah</span>
              </div>
              <p className="mt-1 text-2xl font-black text-rose-900 font-mono-data">
                {attempt.wrongCount}
              </p>
            </div>

            <div className="rounded-2xl border border-[#111827]/12 bg-[#F7F8FA] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4B5563]">
                <Clock className="h-4 w-4 text-[#4B5563]" />
                <span>Waktu Total</span>
              </div>
              <p className="mt-1 text-2xl font-black text-[#111827] font-mono-data">
                {formatElapsedMs(attempt.elapsedMs)}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                <Trophy className="h-4 w-4 text-amber-600" />
                <span>Peringkat Perangkat Ini</span>
              </div>
              <p className="mt-1 text-2xl font-black text-amber-900 font-mono-data">
                #{rankNumber}
                <span className="text-xs font-semibold text-amber-800/80 ml-1">
                  dari {totalAttempts} percobaan
                </span>
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onPlayAgain}
              className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              style={{ backgroundColor: game.accentColor }}
            >
              <RotateCcw className="h-4 w-4" />
              <span>Main Lagi</span>
            </button>
            <button
              type="button"
              onClick={onChooseOtherGame}
              className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#111827]/18 bg-white px-5 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F7F8FA] cursor-pointer"
            >
              <Grid2x2 className="h-4 w-4" />
              <span>Pilih Game Lain</span>
            </button>
            <button
              type="button"
              onClick={onBackToMenu}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-transparent bg-[#F1F3F6] px-4 py-2.5 text-sm font-semibold text-[#4B5563] hover:text-[#111827] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke Kuis</span>
            </button>
          </div>
        </div>
      </section>

      {/* Papan Peringkat Game Ini */}
      <section className="rounded-3xl border border-[#111827]/12 bg-white p-4 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span className="clay-icon inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Trophy className="h-4 w-4" />
            </span>
            <h3 className="text-base sm:text-lg font-bold text-[#111827]">
              Papan Peringkat Perangkat Ini
            </h3>
          </div>
          <span className="text-xs font-medium text-[#6B7280]">
            Benar Terbanyak → Waktu Tercepat · Rekor disimpan di perangkat ini
          </span>
        </div>

        <div className="space-y-2">
          {board.slice(0, 10).map((row, idx) => {
            const isCurrent = row.id === attempt.id;
            const rowAvatar = getAvatarById(row.avatarId);
            return (
              <div
                key={row.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 transition-colors ${
                  isCurrent
                    ? 'border-2 shadow-sm'
                    : 'border-[#111827]/10 bg-[#F9FAF7]'
                }`}
                style={
                  isCurrent
                    ? {
                        borderColor: game.accentColor,
                        backgroundColor: `${game.accentColor}0D`,
                      }
                    : undefined
                }
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black font-mono-data ${
                      idx === 0
                        ? 'bg-amber-400 text-amber-950'
                        : idx === 1
                        ? 'bg-slate-300 text-slate-900'
                        : idx === 2
                        ? 'bg-orange-300 text-orange-950'
                        : 'bg-[#F1F3F6] text-[#4B5563]'
                    }`}
                  >
                    {idx < 3 ? <Medal className="h-4 w-4" /> : `#${idx + 1}`}
                  </div>
                  <span className="text-lg shrink-0" role="img" aria-label={rowAvatar.name}>
                    {rowAvatar.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="truncate text-sm font-bold text-[#111827]">
                        {row.studentName}
                      </span>
                      {isCurrent ? (
                        <span
                          className="clay-badge rounded-full px-2 py-0.5 text-xs font-bold text-white"
                          style={{ backgroundColor: game.accentColor }}
                        >
                          Kamu
                        </span>
                      ) : null}
                      {row.studentClass ? (
                        <span className="text-xs text-[#6B7280]">
                          ({row.studentClass})
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-[#6B7280]">
                      Skor {row.scorePercent}%
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 font-mono-data">
                  <span className="text-xs sm:text-sm font-bold text-emerald-700">
                    {row.correctCount}/{row.totalQuestions}
                  </span>
                  <span className="rounded-lg bg-white border border-[#111827]/12 px-2 py-1 text-xs font-semibold text-[#111827]">
                    {formatElapsedMs(row.elapsedMs)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Review Lengkap Soal per Soal */}
      <section className="rounded-3xl border border-[#111827]/12 bg-white p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" style={{ color: game.accentColor }} />
            <h3 className="text-base sm:text-lg font-bold text-[#111827]">
              Review Lengkap Soal per Soal
            </h3>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'all', label: `Semua (${attempt.answersReview.length})` },
                { id: 'wrong', label: `Yang Salah (${wrongReviews.length})` },
                { id: 'correct', label: `Yang Benar (${correctReviews.length})` },
              ] as const
            ).map((chip) => {
              const active = filter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilter(chip.id)}
                  className={`min-h-[44px] rounded-full px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'text-white shadow-sm'
                      : 'bg-[#F1F3F6] text-[#4B5563] hover:text-[#111827]'
                  }`}
                  style={active ? { backgroundColor: game.accentColor } : undefined}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredReviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#111827]/16 bg-[#F7F8FA] p-6 text-center text-sm text-[#4B5563]">
            {filter === 'wrong'
              ? 'Keren! Tidak ada jawaban salah pada percobaan ini.'
              : 'Belum ada item pada filter ini.'}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredReviews.map((item, idx) => (
              <article
                key={`${item.questionId}-${idx}`}
                className={`rounded-2xl border p-4 ${
                  item.isCorrect
                    ? 'border-emerald-200 bg-emerald-50/45'
                    : 'border-rose-200 bg-rose-50/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm sm:text-[15px] font-bold text-[#111827] leading-snug">
                    {item.prompt}
                  </p>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      item.isCorrect
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {item.isCorrect ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Benar
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" />
                        Salah
                      </>
                    )}
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                  <div className="rounded-xl bg-white/85 border border-black/8 px-3 py-2">
                    <span className="block text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                      Jawaban Kamu
                    </span>
                    <span
                      className={`font-semibold ${
                        item.isCorrect ? 'text-emerald-800' : 'text-rose-800'
                      }`}
                    >
                      {item.userAnswer}
                    </span>
                  </div>
                  <div className="rounded-xl bg-white/85 border border-black/8 px-3 py-2">
                    <span className="block text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                      Kunci Jawaban
                    </span>
                    <span className="font-semibold text-emerald-900">
                      {item.correctAnswer}
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 rounded-xl bg-white/90 border border-black/8 px-3 py-2.5 text-xs sm:text-sm text-[#3F3A34] leading-relaxed">
                  <span className="font-bold text-[#111827]">Pembahasan: </span>
                  {item.explanation}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default QuizResultReview;
