import { Pencil } from 'lucide-react';
import type { Exam } from '../lib/types';
import { daysUntil, formatFullDate } from '../lib/dates';

interface ExamCardProps {
  exam: Exam;
  now: Date;
  onEdit: (exam: Exam) => void;
}

/** One exam row: days-left badge on the left, details on the right. Click anywhere to edit. */
export default function ExamCard({ exam, now, onEdit }: ExamCardProps) {
  const days = daysUntil(exam.date, now);
  const past = days < 0;
  const today = days === 0;
  const name = `${exam.subject}${exam.pill ? ` ${exam.pill}` : ''}`;
  const meta = [[exam.board, exam.code].filter(Boolean).join(' '), exam.session, exam.duration]
    .filter(Boolean)
    .join(' · ');

  const badgeTone = past
    ? 'bg-surface-2 text-fg-3'
    : today
      ? 'bg-accent text-accent-ink'
      : 'bg-accent-soft text-accent';

  return (
    <article
      onClick={() => onEdit(exam)}
      className="group flex cursor-pointer items-center gap-4 rounded-2xl border border-line bg-surface p-3.5 transition-colors hover:border-fg-3/70"
    >
      <div className={`flex h-[72px] w-[72px] shrink-0 flex-col items-center justify-center rounded-xl ${badgeTone}`}>
        {past ? (
          <>
            <span className="text-[15px] font-bold leading-none">Done</span>
            <span className="mt-1.5 text-[11px] font-medium leading-none">{-days}d ago</span>
          </>
        ) : today ? (
          <span className="text-[16px] font-bold leading-none">Today</span>
        ) : (
          <>
            <span className="text-[26px] font-bold leading-none tracking-tight tabular-nums">{days}</span>
            <span className="mt-1.5 text-[12px] font-medium leading-none">{days === 1 ? 'day' : 'days'}</span>
          </>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h2 className="truncate text-[15px] font-semibold leading-snug tracking-tight">{exam.subject}</h2>
          {exam.pill && (
            <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-fg-2">
              {exam.pill}
            </span>
          )}
        </div>
        <p className="mt-0.5 truncate text-[13px] text-fg-2">{formatFullDate(exam.date)}</p>
        {meta && <p className="mt-1 truncate text-[12px] text-fg-3">{meta}</p>}
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onEdit(exam);
        }}
        aria-label={`Edit ${name}`}
        title="Edit"
        className="shrink-0 rounded-md p-1.5 text-fg-3 opacity-0 transition-opacity hover:bg-surface-2 hover:text-fg focus-visible:opacity-100 group-hover:opacity-100"
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
      </button>
    </article>
  );
}
