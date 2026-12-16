import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import type { Board, Exam, Session } from '../lib/types';
import { isValidDate } from '../lib/dates';
import { suggestCategory, suggestPill } from '../lib/exams';
import { newId } from '../lib/id';

export interface ExamDialogProps {
  /** Omit to add a new exam; pass an exam to edit it. */
  exam?: Exam;
  onSave: (exam: Exam) => void;
  /** Only passed in edit mode; renders the Delete control. */
  onDelete?: (id: string) => void;
  onClose: () => void;
}

interface Draft {
  subject: string;
  category: string;
  paperTitle: string;
  pill: string;
  date: string;
  board: Board;
  code: string;
  session: Session;
  duration: string;
}

const EMPTY_DRAFT: Draft = {
  subject: '',
  category: '',
  paperTitle: '',
  pill: '',
  date: '',
  board: 'Cambridge',
  code: '',
  session: 'AM',
  duration: '',
};

const BOARDS: Board[] = ['Cambridge', 'Edexcel', 'Other'];
const SESSIONS: Session[] = ['AM', 'PM'];

const inputClass =
  'w-full rounded-lg border border-line bg-surface-2 px-3 py-2 text-[14px] text-fg outline-none transition-colors placeholder:text-fg-3 focus:border-accent';
const labelClass = 'mb-1.5 block text-[12px] font-medium text-fg-2';

export default function ExamDialog({ exam, onSave, onDelete, onClose }: ExamDialogProps) {
  const [draft, setDraft] = useState<Draft>(() =>
    exam
      ? {
          subject: exam.subject,
          category: exam.category,
          paperTitle: exam.paperTitle,
          pill: exam.pill,
          date: exam.date,
          board: exam.board,
          code: exam.code,
          session: exam.session,
          duration: exam.duration,
        }
      : EMPTY_DRAFT,
  );
  const [categoryTouched, setCategoryTouched] = useState(false);
  const [pillTouched, setPillTouched] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const firstField = useRef<HTMLInputElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    firstField.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const editing = exam !== undefined;
  const valid = draft.subject.trim().length > 0 && isValidDate(draft.date);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const onSubject = (value: string) =>
    setDraft((d) => ({ ...d, subject: value, category: categoryTouched ? d.category : suggestCategory(value) }));
  const onPaperTitle = (value: string) =>
    setDraft((d) => ({ ...d, paperTitle: value, pill: pillTouched ? d.pill : suggestPill(value) }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    onSave({
      id: exam?.id ?? newId(),
      subject: draft.subject.trim(),
      category: draft.category.trim() || suggestCategory(draft.subject),
      paperTitle: draft.paperTitle.trim(),
      pill: draft.pill.trim() || suggestPill(draft.paperTitle),
      date: draft.date,
      board: draft.board,
      code: draft.code.trim(),
      session: draft.session,
      duration: draft.duration.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget;
      }}
      onPointerUp={(e) => {
        if (pressedBackdrop.current && e.target === e.currentTarget) onClose();
        pressedBackdrop.current = false;
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="exam-dialog-title"
        onSubmit={submit}
        className="max-h-full w-full max-w-[440px] overflow-y-auto rounded-2xl border border-line bg-surface p-5 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="exam-dialog-title" className="text-[16px] font-semibold tracking-tight">
            {editing ? 'Edit exam' : 'Add exam'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1 text-fg-3 transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Subject" className="col-span-2">
            <input
              ref={firstField}
              value={draft.subject}
              onChange={(e) => onSubject(e.target.value)}
              placeholder="Computer Science"
              required
              className={inputClass}
            />
          </Field>
          <Field label="Subject group">
            <input
              value={draft.category}
              onChange={(e) => {
                setCategoryTouched(true);
                set('category', e.target.value);
              }}
              placeholder={suggestCategory(draft.subject)}
              className={inputClass}
            />
          </Field>
          <Field label="Short label">
            <input
              value={draft.pill}
              onChange={(e) => {
                setPillTouched(true);
                set('pill', e.target.value);
              }}
              placeholder={suggestPill(draft.paperTitle)}
              maxLength={6}
              className={inputClass}
            />
          </Field>
          <Field label="Paper title" className="col-span-2">
            <input
              value={draft.paperTitle}
              onChange={(e) => onPaperTitle(e.target.value)}
              placeholder="Paper 1 Computer Systems"
              className={inputClass}
            />
          </Field>
          <Field label="Date">
            <input
              type="date"
              value={draft.date}
              onChange={(e) => set('date', e.target.value)}
              required
              className={inputClass}
            />
          </Field>
          <Field label="Board">
            <select
              value={draft.board}
              onChange={(e) => set('board', e.target.value as Board)}
              className={inputClass}
            >
              {BOARDS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Code">
            <input
              value={draft.code}
              onChange={(e) => set('code', e.target.value)}
              placeholder="0478/11"
              className={inputClass}
            />
          </Field>
          <Field label="Duration">
            <input
              value={draft.duration}
              onChange={(e) => set('duration', e.target.value)}
              placeholder="1h 45m"
              className={inputClass}
            />
          </Field>
          <div className="col-span-2">
            <span className={labelClass}>Session</span>
            <div className="flex gap-1.5" role="group" aria-label="Session">
              {SESSIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={draft.session === s}
                  onClick={() => set('session', s)}
                  className={`rounded-lg px-4 py-1.5 text-[13px] font-medium transition-colors ${
                    draft.session === s ? 'bg-fg text-bg' : 'bg-surface-2 text-fg-2 hover:text-fg'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <div>
            {editing && onDelete ? (
              confirmDelete ? (
                <div className="flex items-center gap-2 text-[12px] text-fg-2">
                  Delete this exam?
                  <button
                    type="button"
                    onClick={() => onDelete(exam.id)}
                    className="rounded-md bg-danger/15 px-2 py-1 font-medium text-danger transition-colors hover:bg-danger/25"
                  >
                    Yes, delete
                  </button>
                  <button
                    type="button"
                    autoFocus
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-md px-2 py-1 font-medium transition-colors hover:bg-surface-2 hover:text-fg"
                  >
                    Keep
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  autoFocus
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[13px] font-medium text-fg-3 transition-colors hover:bg-danger/15 hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </button>
              )
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-2 text-[13px] font-medium text-fg-2 transition-colors hover:bg-surface-2 hover:text-fg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!valid}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-[13px] font-semibold text-accent-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
              Save
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  className = '',
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className={labelClass}>{label}</span>
      {children}
    </label>
  );
}
