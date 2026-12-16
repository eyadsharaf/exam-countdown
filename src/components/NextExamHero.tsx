import type { Exam } from '../lib/types';
import { daysUntil, formatFullDate } from '../lib/dates';

interface NextExamHeroProps {
  exam: Exam;
  now: Date;
}

/** The next exam at a glance: what, how long, when. */
export default function NextExamHero({ exam, now }: NextExamHeroProps) {
  const days = daysUntil(exam.date, now);
  const soon = days <= 1;
  const headline = days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days} days`;
  const when = [formatFullDate(exam.date), exam.session, days === 0 ? 'Good luck!' : '']
    .filter(Boolean)
    .join(' · ');

  return (
    <section aria-label="Next exam" className="mb-5 rounded-2xl border border-line bg-surface p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-3">Next up</p>
      <p className="mt-1.5 truncate text-[15px] font-medium text-fg-2">
        {exam.subject}
        {exam.pill ? ` · ${exam.pill}` : ''}
      </p>
      <p className={`mt-1 text-[44px] font-bold leading-none tracking-tight tabular-nums ${soon ? 'text-accent' : ''}`}>
        {headline}
      </p>
      <p className="mt-2.5 text-[13px] text-fg-2">{when}</p>
    </section>
  );
}
