import { CalendarDays, LayoutGrid, LayoutList, Plus } from 'lucide-react';
import type { ReactNode } from 'react';

export type Layout = 'list' | 'grid';

interface HeaderProps {
  series: string;
  layout: Layout;
  onLayoutChange: (layout: Layout) => void;
  onAdd: () => void;
}

export default function Header({ series, layout, onLayoutChange, onAdd }: HeaderProps) {
  return (
    <header className="mb-5 flex items-start justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <CalendarDays className="h-[22px] w-[22px] text-accent" strokeWidth={2} aria-hidden="true" />
        <div>
          <h1 className="text-[17px] font-semibold leading-tight tracking-tight">Exam Countdown</h1>
          {series && (
            <p className="text-[12px] text-fg-3">{series} series</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex rounded-lg border border-line bg-surface p-0.5" role="group" aria-label="Layout">
          <LayoutButton active={layout === 'list'} label="List" onClick={() => onLayoutChange('list')}>
            <LayoutList className="h-4 w-4" />
          </LayoutButton>
          <LayoutButton active={layout === 'grid'} label="Grid" onClick={() => onLayoutChange('grid')}>
            <LayoutGrid className="h-4 w-4" />
          </LayoutButton>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-[13px] font-semibold text-accent-ink transition-opacity hover:opacity-90 active:opacity-80"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          Add exam
        </button>
      </div>
    </header>
  );
}

function LayoutButton({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={`rounded-md p-1.5 transition-colors ${active ? 'bg-surface-2 text-fg' : 'text-fg-3 hover:text-fg-2'}`}
    >
      {children}
    </button>
  );
}
