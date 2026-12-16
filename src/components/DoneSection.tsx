import { ChevronDown } from 'lucide-react';
import type { Exam } from '../lib/types';
import ExamCard from './ExamCard';

interface DoneSectionProps {
  exams: Exam[];
  now: Date;
  open: boolean;
  grid?: boolean;
  onToggle: () => void;
  onEdit: (exam: Exam) => void;
}

/** Finished exams, collapsed by default so they don't fill the list. */
export default function DoneSection({ exams, now, open, grid, onToggle, onEdit }: DoneSectionProps) {
  if (exams.length === 0) return null;
  return (
    <section className="mt-6">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-lg px-1 py-1 text-[12px] font-medium text-fg-3 transition-colors hover:text-fg-2"
      >
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? '' : '-rotate-90'}`} aria-hidden="true" />
        Done
        <span className="rounded-full bg-surface-2 px-1.5 py-px text-[11px] tabular-nums">{exams.length}</span>
      </button>
      {open && (
        <div className={`mt-3 ${grid ? 'grid grid-cols-1 gap-3 sm:grid-cols-2' : 'flex flex-col gap-3'}`}>
          {exams.map((exam) => (
            <ExamCard key={exam.id} exam={exam} now={now} onEdit={onEdit} />
          ))}
        </div>
      )}
    </section>
  );
}
