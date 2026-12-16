import type { Exam } from './types';
import { daysUntil, isValidDate } from './dates';

/** Chronological: by date, then morning before afternoon, then subject. */
export function compareExams(a: Exam, b: Exam): number {
  return (
    a.date.localeCompare(b.date) ||
    (a.session === b.session ? 0 : a.session === 'AM' ? -1 : 1) ||
    a.subject.localeCompare(b.subject)
  );
}

export interface SplitExams {
  /** Including today, soonest first. */
  upcoming: Exam[];
  /** Most recent first. */
  past: Exam[];
}

/** Splits a list by `now`, dropping exams with invalid dates. */
export function splitExams(exams: Exam[], now: Date): SplitExams {
  const sorted = exams.filter((e) => isValidDate(e.date)).sort(compareExams);
  return {
    upcoming: sorted.filter((e) => daysUntil(e.date, now) >= 0),
    past: sorted.filter((e) => daysUntil(e.date, now) < 0).reverse(),
  };
}

/** Distinct categories in order of first appearance, chronologically. */
export function categories(exams: Exam[]): string[] {
  const seen: string[] = [];
  for (const exam of [...exams].sort(compareExams)) {
    if (exam.category && !seen.includes(exam.category)) seen.push(exam.category);
  }
  return seen;
}

const CATEGORY_RULES: Array<[RegExp, string]> = [
  [/math/i, 'Maths'],
  [/chem/i, 'Chemistry'],
  [/phys/i, 'Physics'],
  [/bio/i, 'Biology'],
  [/computer|\bcs\b|ict/i, 'CS'],
  [/english|esl|efl/i, 'English'],
  [/business|enterprise/i, 'Business'],
  [/econom/i, 'Economics'],
  [/account/i, 'Accounting'],
  [/history/i, 'History'],
  [/geograph/i, 'Geography'],
  [/arabic|french|spanish|german|urdu|turkish/i, 'Languages'],
  [/relig|islam/i, 'Religion'],
  [/art|drama|music/i, 'Arts'],
];

/** Best-effort filter group for a typed subject ("Maths Modular" → "Maths"). */
export function suggestCategory(subject: string): string {
  for (const [re, name] of CATEGORY_RULES) {
    if (re.test(subject)) return name;
  }
  return subject.trim().split(/\s+/)[0] || 'Other';
}

/** Short card label from a paper title: "Paper 1 Reading" → "P1", "Unit 2" → "U2". */
export function suggestPill(paperTitle: string): string {
  const t = paperTitle.trim();
  const m = /\b(paper|p|unit|u|component|c)\s*(\d+[a-z]?)\b/i.exec(t);
  if (m) return (m[1][0] + m[2]).toUpperCase();
  const words = t.split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  return words[0].slice(0, 3).toUpperCase();
}
