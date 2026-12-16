import lettersData from '../data/letters.json';
import curriculumData from '../data/curriculum.json';
import type { CurriculumDay, LetterData, UserProgress } from '../types';

export const LETTERS: LetterData[] = lettersData as LetterData[];
export const DEFAULT_CURRICULUM: CurriculumDay[] = curriculumData as CurriculumDay[];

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
const CURRICULUM_KEY = 'alif_ustoz_custom_curriculum_v2';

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

export function loadCurriculum(): CurriculumDay[] {
  try {
    const raw = localStorage.getItem(CURRICULUM_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CurriculumDay[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_CURRICULUM;
}

export function saveCurriculum(days: CurriculumDay[]): void {
  localStorage.setItem(CURRICULUM_KEY, JSON.stringify(days));
}

export function resetCurriculum(): CurriculumDay[] {
  localStorage.removeItem(CURRICULUM_KEY);
  return DEFAULT_CURRICULUM;
}

export function generateCustomCurriculum(
  lettersPerDay: number,
  testEveryDays: number
): CurriculumDay[] {
  const days: CurriculumDay[] = [
    {
      day: 1,
      type: 'symbols',
      title: "1-kun: Arab Belgilari (Harakatlar) — Lotincha va Arabcha",
      subtitle: "Harflardan oldin belgilar (َ ِ ُ ْ ّ ً) talaffuzni qanday o'zgartirishini o'rganing",
      letterSlugs: [],
      tasks: [
        "Lotin harflari ustida Fatha, Kasra, Zamma, Sukun, Tashdid qanday ishlashini ko'ring",
        "Ingichka (da) va Yo'g'on (ro) farqini eshiting",
        "Daftaringizga belgilarni yozib oling",
      ],
    },
  ];
  let dayNum = 2;
  let lessonCount = 0;
  let blockSlugs: string[] = [];

  for (let i = 0; i < LETTERS.length; i += lettersPerDay) {
    const chunk = LETTERS.slice(i, i + lettersPerDay);
    const slugs = chunk.map((l) => l.slug);
    const names = chunk.map((l) => l.nameUz).join(', ');
    lessonCount++;
    blockSlugs = [...blockSlugs, ...slugs];

    days.push({
      day: dayNum++,
      type: 'lesson',
      title: `${lessonCount}-dars: ${names}`,
      subtitle: `${chunk.length} ta harf — 4 shakl, maxraj, misol so'zlar va daftarda yozish`,
      letterSlugs: slugs,
      tasks: [
        `${names} harflarini 0.5x va 1x tezlikda tinglang`,
        `4 xil shakli va misol so'zlarni eshiting`,
        `Daftaringizga har bir shakldan 2 qatordan yozing`,
      ],
    });

    if (lessonCount % testEveryDays === 0 && i + lettersPerDay < LETTERS.length) {
      days.push({
        day: dayNum++,
        type: 'test',
        title: `Nazorat Testi (${blockSlugs.length} ta harf)`,
        subtitle: `Oxirgi ${testEveryDays} kunlik harflar bo'yicha ovoz, shakl va daftar sinovi`,
        letterSlugs: blockSlugs,
        tasks: [
          `Audio testdan o'ting`,
          `Shakllar va harf turlarini ajrating`,
          `Daftaringizga qaramasdan yozib tekshiring`,
        ],
      });
      blockSlugs = [];
    }
  }

  days.push({
    day: dayNum,
    type: 'test',
    title: 'Yakuniy Katta Imtihon (Barcha 28 Harf)',
    subtitle: "Butun arab alifbosi bo'yicha to'liq sinov",
    letterSlugs: blockSlugs.length ? blockSlugs : LETTERS.slice(-4).map((l) => l.slug),
    tasks: [
      `28 ta harf bo'yicha yakuniy testni topshiring`,
      `Zaif harflarni qayta mashq qiling`,
    ],
  });

  return days;
}

let currentAudio: HTMLAudioElement | null = null;

export function playAudio(src: string, speed: number = 1): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  const audio = new Audio(src);
  audio.playbackRate = speed;
  audio.preservesPitch = true;
  currentAudio = audio;
  audio.play().catch(() => {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(src);
      u.lang = 'ar-SA';
      u.rate = Math.max(0.5, Math.min(2, speed * 0.75));
      window.speechSynthesis.speak(u);
    }
  });
}
