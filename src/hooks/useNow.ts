import { useEffect, useState } from 'react';

/** Dev-only: `?date=2027-05-09` freezes "today" so any day can be previewed. */
function fixedNow(): Date | null {
  if (!import.meta.env.DEV) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(new URLSearchParams(window.location.search).get('date') ?? '');
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0) : null;
}

/**
 * The current local time, kept fresh every minute and whenever the window
 * regains focus or becomes visible again (e.g. after the Mac wakes), so the
 * countdown always reflects today's date.
 */
export function useNow(): Date {
  const [now, setNow] = useState<Date>(() => fixedNow() ?? new Date());

  useEffect(() => {
    if (fixedNow()) return;
    const update = () => setNow(new Date());
    const onVisibility = () => {
      if (document.visibilityState === 'visible') update();
    };
    const interval = window.setInterval(update, 60_000);
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', update);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return now;
}
