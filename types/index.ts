export interface Category {
  name: string;
  weight: number; // as percentage (e.g., 20 for 20%)
}

export interface Assignment {
  name: string;
  category: string;
  pointsEarned: number;
  pointsPossible: number;
  date?: string; // optional date for trend analysis
}

export interface CategoryAverage {
  category: string;
  average: number;
  weight: number;
  completed: number;
  total: number;
}

export interface TrendDataPoint {
  name: string;
  score: number;
  date?: string;
  category?: string; // Category for grouping trend lines
}

export interface Insight {
  type: 'warning' | 'info' | 'success';
  message: string;
}

export interface GradeData {
  categories: Category[];
  assignments: Assignment[];
}

export type LetterGrade = 'A+' | 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'C-' | 'D+' | 'D' | 'D-' | 'F';

export interface RequiredScore {
  assignmentName: string;
  category: string;
  requiredScore: number;
  pointsPossible: number;
}

