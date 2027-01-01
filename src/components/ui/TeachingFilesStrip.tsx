import React from 'react';
import { Download, FileText, Presentation } from 'lucide-react';
import {
  getTeachingFilesByChapter,
  type TeachingChapterKey,
} from '../../data/teachingFilesData';
import { SUBJECT_META } from '../../types/portal';

export interface TeachingFilesStripProps {
  chapterKey: TeachingChapterKey;
  compact?: boolean;
}

export const TeachingFilesStrip: React.FC<TeachingFilesStripProps> = ({
  chapterKey,
  compact = false,
}) => {
  const files = getTeachingFilesByChapter(chapterKey);
  if (files.length === 0) return null;

  const meta = SUBJECT_META[files[0].subjectId];

  if (compact) {
    return (
      <div className="rounded-xl border border-[#E4E7EC] bg-white p-3 space-y-2">
        <p className="text-[11px] font-semibold text-[#4B5563]">
          Unduh Materi Resmi ({files[0].chapterLabel})
        </p>
        <div className="grid grid-cols-2 gap-2">
          {files.map((f) => (
            <a
              key={f.id}
              href={f.url}
              download={f.isExternal ? undefined : true}
              target={f.isExternal ? '_blank' : undefined}
              rel={f.isExternal ? 'noopener noreferrer' : undefined}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-2.5 text-xs font-medium text-[#111827] hover:bg-[#ECEFF3] transition-colors"
            >
              {f.format === 'PDF' ? (
                <FileText className="h-3.5 w-3.5 shrink-0" style={{ color: meta.accent }} />
              ) : (
                <Presentation className="h-3.5 w-3.5 shrink-0" style={{ color: meta.accent }} />
              )}
              <span>{f.format}</span>
              <span className="text-[10px] text-[#6B7280] tabular-nums">({f.sizeLabel})</span>
            </a>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section
      style={{ borderColor: meta.border }}
      className="rounded-2xl border bg-white p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#111827]">
          Unduh Materi Resmi Guru · {files[0].chapterLabel}
        </p>
        <span className="text-[11px] text-[#6B7280]">PDF &amp; Slide Presentasi (PPTX)</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {files.map((f) => (
          <a
            key={f.id}
            href={f.url}
            download={f.isExternal ? undefined : true}
            target={f.isExternal ? '_blank' : undefined}
            rel={f.isExternal ? 'noopener noreferrer' : undefined}
            className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] px-3.5 py-2.5 hover:border-[#B6C0B5] transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                style={{ backgroundColor: meta.softBg, color: meta.ink }}
              >
                {f.format === 'PDF' ? (
                  <FileText className="h-4 w-4" />
                ) : (
                  <Presentation className="h-4 w-4" />
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs sm:text-sm font-medium text-[#111827]">
                  {f.title}
                </p>
                <p className="text-[11px] text-[#6B7280] tabular-nums">
                  {f.format} · {f.countLabel} · {f.sizeLabel}
                </p>
              </div>
            </div>
            <span
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E4E7EC] bg-white"
              style={{ color: meta.accent }}
              aria-hidden="true"
            >
              <Download className="h-3.5 w-3.5" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
};
