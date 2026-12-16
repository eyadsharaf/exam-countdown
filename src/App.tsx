import { useEffect, useMemo, useRef, useState } from 'react';
import type { Exam } from './lib/types';
import { categories, splitExams } from './lib/exams';
import { seriesLabel } from './lib/dates';
import { loadExams, loadPref, saveExams, savePref } from './lib/storage';
import { useNow } from './hooks/useNow';
import { DEFAULT_EXAMS } from './data/defaultExams';
import Header, { type Layout } from './components/Header';
import NextExamHero from './components/NextExamHero';
import FilterBar from './components/FilterBar';
import ExamCard from './components/ExamCard';
import DoneSection from './components/DoneSection';
import ExamDialog from './components/ExamDialog';

type Editing = { mode: 'add' } | { mode: 'edit'; exam: Exam } | null;

/** Fresh copies of the seed list, so state never shares objects with the module constant. */
function seedExams(): Exam[] {
  return DEFAULT_EXAMS.map((exam) => ({ ...exam }));
}

const alertClass = 'mb-4 rounded-xl border border-danger/40 bg-danger/10 px-3 py-2 text-[13px] text-danger';

export default function App() {
  const now = useNow();
  const [exams, setExams] = useState<Exam[] | null>(null); // null until loaded
  const [loadFailed, setLoadFailed] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [filter, setFilter] = useState<string>(() => loadPref('filter', 'All'));
  const [layout, setLayout] = useState<Layout>(() => (loadPref('layout', 'list') === 'grid' ? 'grid' : 'list'));
  const [showDone, setShowDone] = useState(false);
  const [editing, setEditing] = useState<Editing>(null);
  const listIsFromDisk = useRef(true);

  useEffect(() => {
    let cancelled = false;
    void loadExams().then((result) => {
      if (cancelled) return;
      if (result.status === 'error') {
        console.warn('Could not load exams', result.error);
        setLoadFailed(true);
        setExams(seedExams());
        return;
      }
      setExams(result.status === 'empty' ? seedExams() : result.exams);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Only the user's changes are saved. The list that was just read from disk
  // is never written back, so a damaged file is not silently replaced.
  useEffect(() => {
    if (exams === null) return;
    if (listIsFromDisk.current) {
      listIsFromDisk.current = false;
      return;
    }
    if (loadFailed) return;
    void saveExams(exams).then((ok) => setSaveFailed(!ok));
  }, [exams, loadFailed]);

  useEffect(() => savePref('filter', filter), [filter]);
  useEffect(() => savePref('layout', layout), [layout]);

  // When the last exam of a subject is removed, fall back to All for real (not just on screen).
  useEffect(() => {
    if (exams !== null && filter !== 'All' && !categories(exams).includes(filter)) setFilter('All');
  }, [exams, filter]);

  const { upcoming, past } = useMemo(() => splitExams(exams ?? [], now), [exams, now]);
  const cats = useMemo(() => categories(exams ?? []), [exams]);

  if (!exams) return null;

  const inFilter = (exam: Exam) => filter === 'All' || exam.category === filter;
  const shownUpcoming = upcoming.filter(inFilter);
  const shownPast = past.filter(inFilter);
  const next = shownUpcoming[0];
  const total = exams.length;
  const grid = layout === 'grid';

  const openEdit = (exam: Exam) => setEditing({ mode: 'edit', exam });

  const startFresh = () => {
    setLoadFailed(false);
    setExams(seedExams());
  };

  return (
    <div className="min-h-full">
      <div inert={editing !== null} className={`mx-auto w-full px-5 py-6 ${grid ? 'max-w-[900px]' : 'max-w-[560px]'}`}>
        <Header
          series={seriesLabel(exams)}
          layout={layout}
          onLayoutChange={setLayout}
          onAdd={() => setEditing({ mode: 'add' })}
        />

        {loadFailed && (
          <div role="alert" className={alertClass}>
            <p>Couldn't read your saved exams, so changes won't be saved. The saved file was left untouched.</p>
            <button
              type="button"
              onClick={startFresh}
              className="mt-1.5 rounded-md bg-danger/15 px-2 py-1 font-medium transition-colors hover:bg-danger/25"
            >
              Start fresh with the default list
            </button>
          </div>
        )}
        {saveFailed && !loadFailed && (
          <p role="alert" className={alertClass}>
            Couldn't save your exams. This change will be lost when you quit.
          </p>
        )}

        {next && <NextExamHero exam={next} now={now} />}

        {total > 0 && <FilterBar categories={cats} active={filter} onChange={setFilter} />}

        {total === 0 ? (
          <p className="rounded-2xl border border-dashed border-line p-8 text-center text-[14px] text-fg-3">
            No exams yet. Click <strong className="font-semibold text-fg-2">Add exam</strong> to add your first one.
          </p>
        ) : shownUpcoming.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line p-8 text-center text-[14px] text-fg-3">
            {filter === 'All' ? 'Every exam is done. Nice.' : `Nothing upcoming in ${filter}.`}
          </p>
        ) : (
          <section
            aria-label="Upcoming exams"
            className={grid ? 'grid grid-cols-1 gap-3 sm:grid-cols-2' : 'flex flex-col gap-3'}
          >
            {shownUpcoming.map((exam) => (
              <ExamCard key={exam.id} exam={exam} now={now} onEdit={openEdit} />
            ))}
          </section>
        )}

        <DoneSection
          exams={shownPast}
          now={now}
          open={showDone}
          grid={grid}
          onToggle={() => setShowDone((v) => !v)}
          onEdit={openEdit}
        />

        {total > 0 && (
          <footer className="mt-6 flex items-center justify-between px-1 text-[12px] text-fg-3">
            <span>
              Showing {shownUpcoming.length + shownPast.length} of {total}
            </span>
            <span>Click a card to edit</span>
          </footer>
        )}
      </div>

      {editing && (
        <ExamDialog
          key={editing.mode === 'edit' ? `edit:${editing.exam.id}` : 'add'}
          exam={editing.mode === 'edit' ? editing.exam : undefined}
          onClose={() => setEditing(null)}
          onSave={(exam) => {
            setExams((prev) => {
              const list = prev ?? [];
              return list.some((e) => e.id === exam.id)
                ? list.map((e) => (e.id === exam.id ? exam : e))
                : [...list, exam];
            });
            setEditing(null);
          }}
          onDelete={(id) => {
            setExams((prev) => (prev ?? []).filter((e) => e.id !== id));
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
