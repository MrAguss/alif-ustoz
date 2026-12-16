import lettersData from '../data/letters.json';
import type { LetterData, UserProgress } from '../types';

export const LETTERS: LetterData[] = lettersData as LetterData[];

// Build RAM index once at module load for instant O(1)/ms lookup
const LETTER_BY_SLUG = new Map<string, LetterData>();
for (const l of LETTERS) {
  LETTER_BY_SLUG.set(l.slug, l);
}

export function getLetterBySlug(slug: string): LetterData | undefined {
  return LETTER_BY_SLUG.get(slug);
}

export function searchLettersInRam(query: string): LetterData[] {
  const q = query.trim().toLowerCase();
  if (!q) return LETTERS;
  return LETTERS.filter(
    (l) =>
      l.nameUz.toLowerCase().includes(q) ||
      l.soundUz.toLowerCase().includes(q) ||
      l.isolated.includes(q) ||
      l.makhrajGroup.toLowerCase().includes(q) ||
      l.thickness.toLowerCase().includes(q) ||
      l.sunMoon.toLowerCase().includes(q)
  );
}

export function localRamTutorAnswer(question: string): string {
  const q = question.toLowerCase();
  const tokens = q.replace(/['"`ʻ’.,!?]/g, '').split(/\s+/);
  const matched = LETTERS.find((l) => {
    const shortName = l.nameUz.split('(')[0].trim().toLowerCase();
    return (
      tokens.includes(shortName) ||
      tokens.includes(l.slug.toLowerCase()) ||
      q.includes(l.isolated)
    );
  });

  if (matched) {
    const joinText =
      matched.joining === 'right-only'
        ? "Qaysar harf — faqat o'ngdan ulanadi, chapga ulanmaydi."
        : "Ikki tomondan (o'ng va chap) ulanadi.";
    return (
      `📘 **${matched.nameUz} (${matched.isolated})** — tovushi: \`${matched.soundUz}\`\n\n` +
      `• **4 shakli:** Alohida \`${matched.isolated}\` | Boshida \`${matched.initial}\` | O'rtasida \`${matched.medial}\` | Oxirida \`${matched.final}\`\n` +
      `• **Ulanishi:** ${joinText}\n` +
      `• **Turi:** ${matched.thickness === 'tafxim' ? "Yo'g'on (Tafxim)" : 'Ingichka (Tarqiq)'}, ${matched.sunMoon === 'shamsiyya' ? 'Shamsiyya' : 'Qamariyya'}\n` +
      `• **Maxraji:** ${matched.makhrajUz}\n` +
      `• **Yozish:** ${matched.writingGuide.linePosition}. ${matched.writingGuide.dots}.`
    );
  }

  if (q.includes('qaysar') || q.includes('ulanmay')) {
    return "Arab tilida **6 ta qaysar harf** chap tomondagi harfga ulanmaydi: **ا, د, ذ, ر, ز, و** (Alif, Dal, Zal, Ra, Zay, Vov).";
  }
  if (q.includes('yog') || q.includes('tafxim')) {
    return "Doim yo'g'on (tafxim) o'qiladigan 7 ta harf: **خ, ص, ض, غ, ط, ق, ظ**.";
  }

  return "Mahalliy RAM Ustoz: Istalgan harf nomini (masalan: *'Ba qanday yoziladi?'*, *'Ayn maxraji nima?'*, *'Qaysar harflar'*) so'rang — darhol javob beraman!";
}

const PROGRESS_KEY = 'alif_ustoz_progress_v1';

export function getTodayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      return JSON.parse(raw) as UserProgress;
    }
  } catch {
    // ignore
  }
  return {
    completedDays: [],
    masteredLetters: [],
    weakLetters: [],
    testScores: {},
    streakDays: 1,
    lastActiveDate: getTodayStr(),
    dailyHistory: {},
  };
}

export function saveProgress(progress: UserProgress): void {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export function playAudio(src: string): void {
  const audio = new Audio(src);
  audio.play().catch(() => {
    // Fallback to Web Speech API if local mp3 blocked
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(src);
      u.lang = 'ar-SA';
      window.speechSynthesis.speak(u);
    }
  });
}
