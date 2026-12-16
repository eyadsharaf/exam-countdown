interface FilterBarProps {
  categories: string[];
  active: string;
  onChange: (category: string) => void;
}

/** Subject filter pills. Hidden when there is nothing to filter. */
export default function FilterBar({ categories, active, onChange }: FilterBarProps) {
  if (categories.length <= 1) return null;
  return (
    <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label="Filter by subject">
      {['All', ...categories.filter((category) => category !== 'All')].map((category) => (
        <button
          key={category}
          type="button"
          onClick={() => onChange(category)}
          aria-pressed={active === category}
          className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
            active === category ? 'bg-fg text-bg' : 'text-fg-2 hover:bg-surface-2 hover:text-fg'
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
