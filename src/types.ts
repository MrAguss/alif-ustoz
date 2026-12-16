export interface LetterExample {
  form: string;
  word: string;
  reading: string;
  meaningUz: string;
}

export interface LetterData {
  id: number;
  slug: string;
  nameUz: string;
  nameAr: string;
  soundUz: string;
  isolated: string;
  initial: string;
  medial: string;
  final: string;
  joining: 'both' | 'right-only';
  thickness: 'tafxim' | 'tarqiq';
  sunMoon: 'shamsiyya' | 'qamariyya';
  makhrajGroup: string;
  makhrajUz: string;
  similarDiff: string;
  writingGuide: {
    linePosition: string;
    direction: string;
    dots: string;
    steps: string[];
  };
  vowels: {
    fatha: string;
    kasra: string;
    zamma: string;
  };
  vowelReadings: {
    fatha: string;
    kasra: string;
    zamma: string;
  };
  specialRulesUz?: string;
  examples: LetterExample[];
}

export interface CurriculumDay {
  day: number;
  type: 'symbols' | 'lesson' | 'test';
  title: string;
  subtitle: string;
  letterSlugs: string[];
  tasks: string[];
}

export interface UserProgress {
  completedDays: number[];
  masteredLetters: string[];
  weakLetters: string[];
  testScores: Record<number, number>;
  streakDays: number;
  lastActiveDate: string;
  dailyHistory: Record<string, number>;
}
