export type Board = 'Cambridge' | 'Edexcel' | 'Other';
export type Session = 'AM' | 'PM';

/** One exam paper. Dates are local calendar dates written as YYYY-MM-DD. */
export interface Exam {
  id: string;
  /** e.g. "Computer Science" */
  subject: string;
  /** Filter group shown as a pill, e.g. "CS" */
  category: string;
  /** e.g. "Paper 1 Computer Systems" */
  paperTitle: string;
  /** Short label on the card, e.g. "P1" */
  pill: string;
  date: string;
  board: Board;
  /** Board syllabus code, e.g. "0478/11" */
  code: string;
  session: Session;
  /** Free text, e.g. "1h 45m" */
  duration: string;
}
