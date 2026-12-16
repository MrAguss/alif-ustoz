import React, { useState, useMemo } from 'react';
import { Volume2, CheckCircle2, XCircle, Award, ArrowLeft } from 'lucide-react';
import type { CurriculumDay, LetterData } from '../types';
import { LETTERS, playAudio } from '../utils/ramSearch';

interface TestRunnerProps {
  dayItem: CurriculumDay;
  onComplete: (day: number, scorePct: number, weakSlugs: string[]) => void;
  onBack: () => void;
}

interface Question {
  id: string;
  letter: LetterData;
  kind: 'audio' | 'form' | 'type' | 'notebook';
  prompt: string;
  options: { label: string; value: string }[];
  correctValue: string;
}

export const TestRunner: React.FC<TestRunnerProps> = ({ dayItem, onComplete, onBack }) => {
  const pool = useMemo(() => {
    if (dayItem.day === 14) return LETTERS;
    return LETTERS.filter((l) => dayItem.letterSlugs.includes(l.slug));
  }, [dayItem]);

  const questions: Question[] = useMemo(() => {
    const qs: Question[] = [];
    const targetLetters = pool.slice(0, 6);

    targetLetters.forEach((letter, idx) => {
      const distractors = LETTERS.filter((l) => l.slug !== letter.slug)
        .slice(idx * 2, idx * 2 + 3);

      if (idx % 3 === 0) {
        const opts = [letter, ...distractors]
          .sort((a, b) => a.nameUz.localeCompare(b.nameUz))
          .map((l) => ({ label: `${l.nameUz} (${l.isolated})`, value: l.slug }));
        qs.push({
          id: `audio-${letter.slug}`,
          letter,
          kind: 'audio',
          prompt: 'Audioni tinglang va qaysi harf aytilganini toping:',
          options: opts,
          correctValue: letter.slug,
        });
      } else if (idx % 3 === 1) {
        const opts = [letter, ...distractors]
          .sort((a, b) => a.nameUz.localeCompare(b.nameUz))
          .map((l) => ({ label: l.nameUz, value: l.slug }));
        qs.push({
          id: `form-${letter.slug}`,
          letter,
          kind: 'form',
          prompt: `So‘z o‘rtasidagi "${letter.medial}" shakli qaysi harfga tegishli?`,
          options: opts,
          correctValue: letter.slug,
        });
      } else {
        const isRightOnly = letter.joining === 'right-only';
        qs.push({
          id: `type-${letter.slug}`,
          letter,
          kind: 'type',
          prompt: `${letter.nameUz} (${letter.isolated}) harfining ulanish turi qanday?`,
          options: [
            { label: "Qaysar (faqat o'ngdan ulanadi, chapga ulanmaydi)", value: 'right-only' },
            { label: "Ikki tomondan (ham o'ngdan, ham chapdan ulanadi)", value: 'both' },
          ],
          correctValue: isRightOnly ? 'right-only' : 'both',
        });
      }
    });

    // Add notebook self-check step at the end
    const nbLetter = targetLetters[0];
    qs.push({
      id: `notebook-${nbLetter.slug}`,
      letter: nbLetter,
      kind: 'notebook',
      prompt: `Daftar nazorati: "${nbLetter.nameUz}" harfining 4 ta shaklini (${nbLetter.isolated}, ${nbLetter.initial}, ${nbLetter.medial}, ${nbLetter.final}) daftaringizga qaramasdan yozing va tekshiring:`,
      options: [
        { label: "Ha, to'g'ri va chiroyli yozdim ✓", value: 'pass' },
        { label: 'Adashdim, yana mashq qilishim kerak', value: 'retry' },
      ],
      correctValue: 'pass',
    });

    return qs;
  }, [pool]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [weakSlugs, setWeakSlugs] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const q = questions[currentIdx];

  const handleSelect = (val: string) => {
    if (selected !== null) return;
    setSelected(val);
    if (val === q.correctValue) {
      setCorrectCount((c) => c + 1);
    } else {
      setWeakSlugs((prev) =>
        prev.includes(q.letter.slug) ? prev : [...prev, q.letter.slug]
      );
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelected(null);
    } else {
      const scorePct = Math.round((correctCount / questions.length) * 100);
      setFinished(true);
      onComplete(dayItem.day, scorePct, weakSlugs);
    }
  };

  if (finished) {
    const scorePct = Math.round((correctCount / questions.length) * 100);
    return (
      <div className="card" style={{ textAlign: 'center', padding: 32 }}>
        <Award size={48} color="var(--bg-emerald)" style={{ marginBottom: 12 }} />
        <h2 style={{ margin: '0 0 8px' }}>Nazorat Testi Yakunlandi!</h2>
        <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 18 }}>
          Natijangiz: <strong style={{ color: 'var(--bg-emerald)', fontSize: 22 }}>{scorePct}%</strong> ({correctCount} / {questions.length})
        </p>
        {weakSlugs.length > 0 && (
          <p style={{ fontSize: 13.5, color: 'var(--text-accent)', marginBottom: 18 }}>
            Takrorlash tavsiya etiladi: {weakSlugs.join(', ')}
          </p>
        )}
        <button className="btn btn-primary" onClick={onBack}>
          Kunlik rejaga qaytish
        </button>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="btn" onClick={onBack}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <h2 className="card-title">{dayItem.title}</h2>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
              Savol {currentIdx + 1} / {questions.length}
            </div>
          </div>
        </div>
        <span className="badge badge-amber">Nazorat Testi</span>
      </div>

      <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>{q.prompt}</p>

      {q.kind === 'audio' && (
        <div style={{ marginBottom: 16 }}>
          <button
            className="btn btn-primary"
            onClick={() => playAudio(`/media/audio/${q.letter.slug}.mp3`)}
          >
            <Volume2 size={17} /> Audioni tinglash
          </button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {q.options.map((opt) => {
          const isPicked = selected === opt.value;
          const isRight = opt.value === q.correctValue;
          let cls = 'quiz-option';
          if (selected !== null) {
            if (isRight) cls += ' correct';
            else if (isPicked) cls += ' wrong';
          }
          return (
            <button
              key={opt.value}
              className={cls}
              onClick={() => handleSelect(opt.value)}
            >
              <span>{opt.label}</span>
              {selected !== null && isRight && <CheckCircle2 size={18} />}
              {selected !== null && isPicked && !isRight && <XCircle size={18} />}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={handleNext}>
            {currentIdx + 1 < questions.length ? 'Keyingi savol →' : 'Natijani ko‘rish ✓'}
          </button>
        </div>
      )}
    </div>
  );
};
