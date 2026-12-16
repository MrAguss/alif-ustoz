import React, { useState } from 'react';
import { Volume2, CheckCircle2, ArrowLeft } from 'lucide-react';
import { playAudio } from '../utils/ramSearch';
import { HarakatlarLab } from './HarakatlarLab';

interface SymbolsLessonProps {
  isCompleted: boolean;
  onCompleteDay: () => void;
  onBack: () => void;
}

const SYMBOL_CARDS = [
  {
    id: 'fatha',
    name: '1. Fatha (ـَ) — Tepasidagi qiya tayoqcha',
    latinFormula: 'd + َ = "da"   |   r + َ = "ro" (yo\'g\'on!)',
    arabicFormula: 'دَ (د = d → da)   |   رَ (ر = r → ro)',
    explanation:
      "Harfning tepasiga qo'yiladi. Ingichka harflarda 'a' (masalan: d ustida َ bo'lsa 'da'), yo'g'on va Ra (ر) harflarida esa 'o' ga moyil (masalan: r ustida َ bo'lsa 'ro') talaffuz qilinadi.",
    audio: 'media/audio/rules/fatha-ex.mp3',
  },
  {
    id: 'kasra',
    name: '2. Kasra (ـِ) — Ostidagi qiya tayoqcha',
    latinFormula: 'd + ِ = "di"   |   r + ِ = "ri"',
    arabicFormula: 'دِ (د = d → di)   |   رِ (ر = r → ri)',
    explanation:
      "Harfning ostiga qo'yiladi va 'i' tovushini beradi. Muhim: r (ر) harfi ostida kasra kelsa, yo'g'on emas, ingichka 'ri' deb o'qiladi!",
    audio: 'media/audio/rules/kasra-ex.mp3',
  },
  {
    id: 'zamma',
    name: '3. Zamma (ـُ) — Tepasidagi vergulsimon belgi',
    latinFormula: 'd + ُ = "du"   |   r + ُ = "ru"',
    arabicFormula: 'دُ (د = d → du)   |   رُ (ر = r → ru)',
    explanation:
      "Harfning tepasiga qo'yiladi va lablarni oldinga cho'zib 'u' tovushini beradi.",
    audio: 'media/audio/rules/zamma-ex.mp3',
  },
  {
    id: 'sukun',
    name: '4. Sukun (ـْ) — Tepasidagi kichik doira',
    latinFormula: 'a + bْ = "ab"   |   ma + rْ = "mar"',
    arabicFormula: 'أَبْ (ب = b → ab)   |   مَرْ (ر = r → mar)',
    explanation:
      "Harfda unli tovush yo'qligini bildiradi — harf o'zidan oldingi harfga qo'shilib to'xtaydi.",
    audio: 'media/audio/rules/sukun-ex.mp3',
  },
  {
    id: 'tashdid',
    name: '5. Tashdid / Shadda (ـّ) — Ikkilantirish belgisi',
    latinFormula: 'ro + bَّ = "rob-ba" (ikki marta b)',
    arabicFormula: 'رَبَّ (ب = b → robba)   |   مُحَمَّد',
    explanation:
      "Qaysi harfning tepasida tursa, o'sha harfni bosib, ikkilantirib (2 marta) o'qish kerakligini bildiradi.",
    audio: 'media/audio/rules/tashdid-ex.mp3',
  },
  {
    id: 'tanvin',
    name: '6. Tanvin (ـً ـٍ ـٌ) — Qo‘shaloq belgilar',
    latinFormula: 'kitāb + ًا = "kitāban"   |   kitāb + ٌ = "kitābun"',
    arabicFormula: 'كِتَابًا (an)   |   كِتَابٌ (un)',
    explanation:
      "So'z oxiridagi harfga ikkita belgi qo'yilsa, oxiriga '-n' tovushi qo'shiladi: -an, -in, -un.",
    audio: 'media/audio/rules/tanvin-ex.mp3',
  },
  {
    id: 'mad',
    name: '7. Mad (ـَا ـِي ـُو) — Cho‘zish harflari',
    latinFormula: 'b + َا = "bā"  |  b + ِي = "bī"  |  b + ُو = "bū"',
    arabicFormula: 'بَا (a cho\'ziq)  |  بِي (i cho\'ziq)  |  بُو (u cho\'ziq)',
    explanation:
      "Unlidan keyin Alif (ا), Ya (ي) yoki Vov (و) harakatsiz kelsa, tovush 2 barobar cho'zib o'qiladi.",
    audio: 'media/audio/rules/mad-ex.mp3',
  },
];

export const SymbolsLesson: React.FC<SymbolsLessonProps> = ({
  isCompleted,
  onCompleteDay,
  onBack,
}) => {
  const [speed, setSpeed] = useState(1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button className="btn" onClick={onBack}>
              <ArrowLeft size={16} />
            </button>
            <div>
              <span className="badge badge-green">1-kun • Harflardan oldingi eng muhim qadam</span>
              <h2 style={{ margin: '6px 0 2px', fontSize: 21 }}>
                Arab Belgilari (Lotin alifbosi misolida tushunish)
              </h2>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>Tezlik:</span>
            {[0.5, 1, 2].map((s) => (
              <button
                key={s}
                className={`btn ${speed === s ? 'btn-accent' : ''}`}
                style={{ padding: '4px 9px', fontSize: 12 }}
                onClick={() => setSpeed(s)}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--text-secondary)' }}>
          Arab harflarini yodlashdan oldin harf usti va ostidagi <strong>belgilar</strong> qanday ishlashini ko‘ring.
          Avval o‘zimizning <strong>lotin harflari</strong> ustida qanday o‘qilishiga, so‘ng yonidagi <strong>arabcha tengligiga</strong> qarang:
        </p>

        <div style={{ display: 'grid', gap: 12 }}>
          {SYMBOL_CARDS.map((c) => (
            <div
              key={c.id}
              style={{
                border: '1px solid var(--border-subtle)',
                borderRadius: 12,
                padding: 16,
                background: 'var(--bg-page)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                  marginBottom: 10,
                }}
              >
                <strong style={{ fontSize: 15.5, color: 'var(--bg-emerald)' }}>{c.name}</strong>
                <button
                  className="btn btn-primary"
                  style={{ padding: '6px 12px', fontSize: 12.5 }}
                  onClick={() => playAudio(c.audio, speed)}
                >
                  <Volume2 size={14} /> Eshitish ({speed}x)
                </button>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <div
                  style={{
                    background: '#ffffff',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 8,
                    padding: '10px 12px',
                  }}
                >
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-accent)', marginBottom: 3 }}>
                    1) LOTINCHA (o‘zbekcha) MISOLLAR:
                  </div>
                  <div style={{ fontSize: 14.5, fontWeight: 700 }}>{c.latinFormula}</div>
                </div>

                <div
                  style={{
                    background: 'var(--bg-emerald-soft)',
                    border: '1px solid #b7decb',
                    borderRadius: 8,
                    padding: '10px 12px',
                  }}
                >
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--bg-emerald)', marginBottom: 3 }}>
                    2) ARABCHA TENGLIGI VA TALAFFUZI:
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{c.arabicFormula}</div>
                </div>
              </div>

              <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>{c.explanation}</div>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 18,
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <button
            className={`btn ${isCompleted ? 'btn-primary' : 'btn-accent'}`}
            onClick={() => {
              onCompleteDay();
              onBack();
            }}
          >
            <CheckCircle2 size={17} />
            {isCompleted ? '1-kun bajarilgan ✓' : 'Belgilar darsini tugatdim ✓'}
          </button>
        </div>
      </div>

      <HarakatlarLab />
    </div>
  );
};
