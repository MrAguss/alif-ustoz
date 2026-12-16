import React, { useState } from 'react';
import { Volume2, CheckCircle2, ArrowLeft } from 'lucide-react';
import { playAudio } from '../utils/ramSearch';
import { HarakatlarLab } from './HarakatlarLab';

interface SymbolsLessonProps {
  isCompleted: boolean;
  onCompleteDay: () => void;
  onBack: () => void;
}

interface ExamplePair {
  latinChar: string;
  latinMark: 'top-slash' | 'bottom-slash' | 'top-comma' | 'top-circle' | 'top-w' | 'double-slash' | 'mad';
  latinRead: string;
  latinCaption: string;
  arabicGlyph: string;
  arabicName: string;
  arabicRead: string;
}

interface SymbolCard {
  id: string;
  name: string;
  simpleDesc: string;
  pairs: ExamplePair[];
  audio: string;
}

const SYMBOL_CARDS: SymbolCard[] = [
  {
    id: 'fatha',
    name: '1. Fatha — Harf tepasidagi qiya tayoqcha',
    simpleDesc:
      "Harfning tepasiga qo'yiladi. Oddiy (ingichka) harflarni 'a' bilan, yo'g'on va 'r' harflarini esa 'o' ga moyil qilib o'qitadi.",
    audio: 'media/audio/rules/fatha-ex.mp3',
    pairs: [
      {
        latinChar: 'd',
        latinMark: 'top-slash',
        latinRead: 'da',
        latinCaption: 'd harfi tepasida tayoqcha',
        arabicGlyph: 'دَ',
        arabicName: 'Dal (d)',
        arabicRead: 'da',
      },
      {
        latinChar: 'r',
        latinMark: 'top-slash',
        latinRead: 'ro',
        latinCaption: 'r harfi tepasida tayoqcha',
        arabicGlyph: 'رَ',
        arabicName: 'Ra (r)',
        arabicRead: 'ro',
      },
    ],
  },
  {
    id: 'kasra',
    name: '2. Kasra — Harf ostidagi qiya tayoqcha',
    simpleDesc:
      "Harfning tagiga qo'yiladi va 'i' tovushini beradi. Diqqat: 'r' harfi ostida kelsa, yumshoq 'ri' deb o'qiladi.",
    audio: 'media/audio/rules/kasra-ex.mp3',
    pairs: [
      {
        latinChar: 'd',
        latinMark: 'bottom-slash',
        latinRead: 'di',
        latinCaption: 'd harfi ostida tayoqcha',
        arabicGlyph: 'دِ',
        arabicName: 'Dal (d)',
        arabicRead: 'di',
      },
      {
        latinChar: 'r',
        latinMark: 'bottom-slash',
        latinRead: 'ri',
        latinCaption: 'r harfi ostida tayoqcha',
        arabicGlyph: 'رِ',
        arabicName: 'Ra (r)',
        arabicRead: 'ri',
      },
    ],
  },
  {
    id: 'zamma',
    name: '3. Zamma — Harf tepasidagi kichik vergul',
    simpleDesc: "Harfning tepasiga qo'yiladi va labni cho'zib 'u' tovushini beradi.",
    audio: 'media/audio/rules/zamma-ex.mp3',
    pairs: [
      {
        latinChar: 'd',
        latinMark: 'top-comma',
        latinRead: 'du',
        latinCaption: 'd harfi tepasida zamma',
        arabicGlyph: 'دُ',
        arabicName: 'Dal (d)',
        arabicRead: 'du',
      },
      {
        latinChar: 'r',
        latinMark: 'top-comma',
        latinRead: 'ru',
        latinCaption: 'r harfi tepasida zamma',
        arabicGlyph: 'رُ',
        arabicName: 'Ra (r)',
        arabicRead: 'ru',
      },
    ],
  },
  {
    id: 'sukun',
    name: '4. Sukun — Harf tepasidagi kichik doira',
    simpleDesc:
      "Harfning hech qanday unlisi yo'qligini bildiradi — harf o'zidan oldingi tovushga qo'shilib to'xtaydi.",
    audio: 'media/audio/rules/sukun-ex.mp3',
    pairs: [
      {
        latinChar: 'ab',
        latinMark: 'top-circle',
        latinRead: 'ab',
        latinCaption: 'b harfi ustida sukun (to‘xtaydi)',
        arabicGlyph: 'أَبْ',
        arabicName: 'Alif + Ba',
        arabicRead: 'ab',
      },
      {
        latinChar: 'mar',
        latinMark: 'top-circle',
        latinRead: 'mar',
        latinCaption: 'r harfi ustida sukun',
        arabicGlyph: 'مَرْ',
        arabicName: 'Mim + Ra',
        arabicRead: 'mar',
      },
    ],
  },
  {
    id: 'tashdid',
    name: '5. Tashdid — Harfni ikkilantirib (bosib) o‘qish belgisi',
    simpleDesc:
      "Qaysi harfning ustida tursa, o'sha harfni ikki marta bosib talaffuz qilasiz (masalan: 'bb' yoki 'mm').",
    audio: 'media/audio/rules/tashdid-ex.mp3',
    pairs: [
      {
        latinChar: 'robb',
        latinMark: 'top-w',
        latinRead: 'robba',
        latinCaption: 'b harfi ikkilanadi',
        arabicGlyph: 'رَبَّ',
        arabicName: 'Ra + Ba (tashdid)',
        arabicRead: 'robba',
      },
      {
        latinChar: 'muhammad',
        latinMark: 'top-w',
        latinRead: 'muhammad',
        latinCaption: 'm harfi ikkilanadi',
        arabicGlyph: 'مُحَمَّد',
        arabicName: 'Mim (tashdid)',
        arabicRead: 'muhammad',
      },
    ],
  },
  {
    id: 'tanvin',
    name: '6. Tanvin — So‘z oxiridagi qo‘shaloq belgi',
    simpleDesc:
      "So'z oxiridagi harfga ikkita belgi qo'yilsa, talaffuz oxiriga '-n' tovushi qo'shiladi (-an, -in, -un).",
    audio: 'media/audio/rules/tanvin-ex.mp3',
    pairs: [
      {
        latinChar: 'kitāb',
        latinMark: 'double-slash',
        latinRead: 'kitāban',
        latinCaption: 'oxiriga "-an" qo‘shiladi',
        arabicGlyph: 'كِتَابًا',
        arabicName: 'Alif + qo‘sh fatha',
        arabicRead: 'kitāban',
      },
      {
        latinChar: 'kitāb',
        latinMark: 'top-comma',
        latinRead: 'kitābun',
        latinCaption: 'oxiriga "-un" qo‘shiladi',
        arabicGlyph: 'كِتَابٌ',
        arabicName: 'Qo‘sh zamma',
        arabicRead: 'kitābun',
      },
    ],
  },
  {
    id: 'mad',
    name: '7. Mad — Tovushni 2 barobar cho‘zib o‘qish',
    simpleDesc:
      "Harfdan keyin Alif (ا), Ya (ي) yoki Vov (و) harakatsiz kelsa, unli tovush cho'zib o'qiladi.",
    audio: 'media/audio/rules/mad-ex.mp3',
    pairs: [
      {
        latinChar: 'bā',
        latinMark: 'mad',
        latinRead: 'bā (cho‘ziq)',
        latinCaption: 'Ba + Alif',
        arabicGlyph: 'بَا',
        arabicName: 'Ba + Alif',
        arabicRead: 'bā',
      },
      {
        latinChar: 'bī / bū',
        latinMark: 'mad',
        latinRead: 'bī / bū',
        latinCaption: 'Ba + Ya / Ba + Vov',
        arabicGlyph: 'بِي • بُو',
        arabicName: 'Ba + Ya / Vov',
        arabicRead: 'bī / bū',
      },
    ],
  },
];

function renderMarkBadge(mark: ExamplePair['latinMark']) {
  switch (mark) {
    case 'top-slash':
      return <span style={{ fontSize: 18, color: 'var(--text-accent)', fontWeight: 800 }}>/</span>;
    case 'bottom-slash':
      return <span style={{ fontSize: 18, color: 'var(--text-accent)', fontWeight: 800 }}>/</span>;
    case 'top-comma':
      return <span style={{ fontSize: 18, color: 'var(--text-accent)', fontWeight: 800 }}>و</span>;
    case 'top-circle':
      return <span style={{ fontSize: 15, color: 'var(--text-accent)', fontWeight: 800 }}>○</span>;
    case 'top-w':
      return <span style={{ fontSize: 15, color: 'var(--text-accent)', fontWeight: 800 }}>w</span>;
    case 'double-slash':
      return <span style={{ fontSize: 16, color: 'var(--text-accent)', fontWeight: 800 }}>//</span>;
    case 'mad':
      return <span style={{ fontSize: 14, color: 'var(--text-accent)', fontWeight: 800 }}>—</span>;
  }
}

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
                Arab Belgilari: Harf usti va ostidagi belgilar nima qiladi?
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

        <p style={{ margin: '0 0 16px', fontSize: 14.5, color: 'var(--text-secondary)' }}>
          Arab tilida harfning tepasiga yoki tagiga qo‘yiladigan kichik belgilar so‘zning qanday o‘qilishini belgilaydi.
          Avval o‘zimizning <strong>o‘zbekcha (lotin) harflarda</strong> qanday ko‘rinishini, yonida esa <strong>arabchasini</strong> ko‘rib chiqing:
        </p>

        <div style={{ display: 'grid', gap: 14 }}>
          {SYMBOL_CARDS.map((c) => (
            <div
              key={c.id}
              style={{
                border: '1px solid var(--border-subtle)',
                borderRadius: 14,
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
                  marginBottom: 8,
                }}
              >
                <strong style={{ fontSize: 16, color: 'var(--bg-emerald)' }}>{c.name}</strong>
                <button
                  className="btn btn-primary"
                  style={{ padding: '6px 12px', fontSize: 12.5 }}
                  onClick={() => playAudio(c.audio, speed)}
                >
                  <Volume2 size={14} /> Eshitish ({speed}x)
                </button>
              </div>

              <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
                {c.simpleDesc}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
                {c.pairs.map((p, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 8,
                      background: '#ffffff',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 10,
                      padding: 10,
                    }}
                  >
                    {/* Lotin ko'rinishi */}
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '8px 6px',
                        borderRadius: 8,
                        background: '#fdf6ee',
                      }}
                    >
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-accent)' }}>
                        O‘zbekcha tasavvur
                      </div>
                      <div
                        style={{
                          display: 'inline-flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          margin: '4px 0',
                          lineHeight: 1,
                        }}
                      >
                        {p.latinMark !== 'bottom-slash' && renderMarkBadge(p.latinMark)}
                        <span style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)' }}>
                          {p.latinChar}
                        </span>
                        {p.latinMark === 'bottom-slash' && renderMarkBadge(p.latinMark)}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                        O‘qilishi: “{p.latinRead}”
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                        {p.latinCaption}
                      </div>
                    </div>

                    {/* Arab ko'rinishi */}
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '8px 6px',
                        borderRadius: 8,
                        background: 'var(--bg-emerald-soft)',
                      }}
                    >
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--bg-emerald)' }}>
                        Arabcha ko‘rinishi
                      </div>
                      <div
                        className="arabic"
                        style={{
                          fontSize: 42,
                          lineHeight: 1.25,
                          color: 'var(--bg-emerald)',
                          margin: '2px 0',
                        }}
                      >
                        {p.arabicGlyph}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                        O‘qilishi: “{p.arabicRead}”
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                        {p.arabicName}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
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
