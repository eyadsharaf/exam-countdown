import type { Exam } from '../lib/types';

/** May/June 2027 IGCSE exams. Loaded on first launch; afterwards the app keeps its own saved list. */
export const DEFAULT_EXAMS: Exam[] = [
  { id: 'eng-p1', subject: 'English ESL', category: 'English', paperTitle: 'Paper 1 Reading & Writing', pill: 'P1', date: '2027-04-29', board: 'Cambridge', code: '0510/11', session: 'PM', duration: '2h' },
  { id: 'cs-p1', subject: 'Computer Science', category: 'CS', paperTitle: 'Paper 1 Computer Systems', pill: 'P1', date: '2027-05-10', board: 'Cambridge', code: '0478/11', session: 'PM', duration: '1h 45m' },
  { id: 'math-u1', subject: 'Maths Modular', category: 'Maths', paperTitle: 'Unit 1 Foundation/Higher', pill: 'U1', date: '2027-05-14', board: 'Edexcel', code: '4WM1', session: 'AM', duration: '2h' },
  { id: 'chem-u1', subject: 'Chemistry Modular', category: 'Chemistry', paperTitle: 'Unit 1', pill: 'U1', date: '2027-05-18', board: 'Edexcel', code: '4WCH1', session: 'PM', duration: '1h 40m' },
  { id: 'cs-p2', subject: 'Computer Science', category: 'CS', paperTitle: 'Paper 2 Algorithms & Logic', pill: 'P2', date: '2027-05-19', board: 'Cambridge', code: '0478/21', session: 'PM', duration: '1h 45m' },
  { id: 'eng-p2', subject: 'English ESL', category: 'English', paperTitle: 'Paper 2 Listening', pill: 'P2', date: '2027-05-24', board: 'Cambridge', code: '0510/21', session: 'PM', duration: '50m' },
  { id: 'phys-u1', subject: 'Physics Modular', category: 'Physics', paperTitle: 'Unit 1', pill: 'U1', date: '2027-05-25', board: 'Edexcel', code: '4WPH1', session: 'AM', duration: '1h 40m' },
  { id: 'math-u2', subject: 'Maths Modular', category: 'Maths', paperTitle: 'Unit 2 Foundation/Higher', pill: 'U2', date: '2027-05-27', board: 'Edexcel', code: '4WM2', session: 'AM', duration: '2h' },
  { id: 'chem-u2', subject: 'Chemistry Modular', category: 'Chemistry', paperTitle: 'Unit 2', pill: 'U2', date: '2027-06-15', board: 'Edexcel', code: '4WCH2', session: 'AM', duration: '1h 40m' },
  { id: 'phys-u2', subject: 'Physics Modular', category: 'Physics', paperTitle: 'Unit 2', pill: 'U2', date: '2027-06-18', board: 'Edexcel', code: '4WPH2', session: 'AM', duration: '1h 40m' },
];
