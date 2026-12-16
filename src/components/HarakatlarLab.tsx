import React, { useState } from 'react';
import { Volume2, Sparkles, AlertTriangle, BookMarked } from 'lucide-react';
import rulesData from '../data/rules.json';
import { LETTERS, playAudio } from '../utils/ramSearch';

type SignId = 'fatha' | 'kasra' | 'zamma' | 'sukun' | 'tashdid' | 'tanvin' | 'mad-alif' | 'mad-ya' | 'mad-waw';

export const HarakatlarLab: React.FC = () => {
  const [selectedSlug, setSelectedSlug] = useState<string>('ra');
  const [selectedSign, setSelectedSign] = useState<SignId>('fatha');
  const [audioSpeed, setAudioSpeed] = useState<number>(1);

  const letter = LETTERS.find((l) => l.slug === selectedSlug) || LETTERS[0];

  const signs: { id: SignId; label: string; mark: string }[] = [
    { id: 'fatha', label: 'Fatha (َ)', mark: 'َ' },
    { id: 'kasra', label: 'Kasra (ِ)', mark: 'ِ' },
    { id: 'zamma', label: 'Zamma (ُ)', mark: 'ُ' },
    { id: 'sukun', label: 'Sukun (ْ)', mark: 'ْ' },
    { id: 'tashdid', label: 'Tashdid (ّ+َ)', mark: 'َّ' },
    { id: 'tanvin', label: 'Tanvin (ً)', mark: 'ًا' },
    { id: 'mad-alif', label: 'Mad Alif (َا)', mark: 'َا' },
    { id: 'mad-ya', label: 'Mad Ya (ِي)', mark: 'ِي' },
    { id: 'mad-waw', label: 'Mad Vov (ُو)', mark: 'ُو' },
  ];

  const getComboResult = () => {
    const base = letter.isolated;
    const fRead = letter.vowelReadings.fatha;
    const kRead = letter.vowelReadings.kasra;
    const zRead = letter.vowelReadings.zamma;
    const cons = fRead.slice(0, -1) || fRead;

    switch (selectedSign) {
      case 'fatha':
        return {
          ar: letter.vowels.fatha,
          read: fRead,
          audio: `media/audio/${letter.slug}-fatha.mp3`,
          note:
            letter.thickness === 'tafxim' || letter.slug === 'ra'
              ? `Diqqat: ${letter.nameUz} ustida fatha bo'lsa 'a' emas, yo'g'on '${fRead}' deb talaffuz qilinadi!`
              : `Ingichka talaffuz: '${fRead}'.`,
        };
      case 'kasra':
        return {
          ar: letter.vowels.kasra,
          read: kRead,
          audio: `media/audio/${letter.slug}-kasra.mp3`,
          note:
            letter.slug === 'ra'
              ? "Muhim: Ra (رِ) ostida kasra bo'lganda yo'g'on emas, ingichka 'ri' o'qiladi!"
              : `Kasra bilan: '${kRead}'.`,
        };
      case 'zamma':
        return {
          ar: letter.vowels.zamma,
          read: zRead,
          audio: `media/audio/${letter.slug}-zamma.mp3`,
          note: `Zamma bilan lablarni cho'zib: '${zRead}'.`,
        };
      case 'sukun':
        return {
          ar: `أَ${base}ْ`,
          read: `a${cons}`,
          audio: `media/audio/${letter.slug}.mp3`,
          note: `Sukun harfda unli yo'qligini bildiradi — oldingi tovushga ulanib to'xtaydi (masalan: a${cons}).`,
        };
      case 'tashdid':
        return {
          ar: `أَ${base}َّ`,
          read: `a${cons}-${fRead}`,
          audio: `media/audio/${letter.slug}-fatha.mp3`,
          note: `Tashdid harfni ikkilantirib (bosib) o'qiydi: a${cons}-${fRead}.`,
        };
      case 'tanvin':
        return {
          ar: `${base}ًا`,
          read: `${fRead}n`,
          audio: `media/audio/${letter.slug}-fatha.mp3`,
          note: `Fatha tanvin oxiriga '-n' qo'shadi: '${fRead}n'.`,
        };
      case 'mad-alif':
        return {
          ar: `${base}َا`,
          read: `${fRead} (2 barobar cho'ziq)`,
          audio: `media/audio/${letter.slug}-fatha.mp3`,
          note: `Fathadan keyingi Alif unlini 2 barobar cho'zadi.`,
        };
      case 'mad-ya':
        return {
          ar: `${base}ِي`,
          read: `${kRead} (2 barobar cho'ziq)`,
          audio: `media/audio/${letter.slug}-kasra.mp3`,
          note: `Kasradan keyingi Ya unlini 2 barobar cho'zadi.`,
        };
      case 'mad-waw':
        return {
          ar: `${base}ُو`,
          read: `${zRead} (2 barobar cho'ziq)`,
          audio: `media/audio/${letter.slug}-zamma.mp3`,
          note: `Zammadan keyingi Vov unlini 2 barobar cho'zadi.`,
        };
    }
  };

  const combo = getComboResult();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* 1. Interaktiv Bo'g'in Laboratoriyasi */}
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={19} color="var(--bg-emerald)" />
            <h2 className="card-title">Interaktiv Harakat va Bo‘g‘in Laboratoriyasi</h2>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>Tezlik:</span>
            {[0.5, 1, 2].map((spd) => (
              <button
                key={spd}
                className={`btn ${audioSpeed === spd ? 'btn-accent' : ''}`}
                style={{ padding: '4px 9px', fontSize: 12 }}
                onClick={() => setAudioSpeed(spd)}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div>
            <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 5 }}>
              1. Harfni tanlang:
            </label>
            <select
              className="input-field"
              value={selectedSlug}
              onChange={(e) => setSelectedSlug(e.target.value)}
            >
              {LETTERS.map((l) => (
                <option key={l.slug} value={l.slug}>
                  {l.isolated} — {l.nameUz} ({l.thickness === 'tafxim' ? "Yo'g'on" : 'Ingichka'})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 5 }}>
              2. Harakat / Belgini tanlang:
            </label>
            <select
              className="input-field"
              value={selectedSign}
              onChange={(e) => setSelectedSign(e.target.value as SignId)}
            >
              {signs.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          style={{
            background: 'var(--bg-emerald-soft)',
            border: '1px solid #b7decb',
            borderRadius: 14,
            padding: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div className="arabic" style={{ fontSize: 68, lineHeight: 1.1, color: 'var(--bg-emerald)' }}>
              {combo.ar}
            </div>
            <div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>
                Talaffuzi (o‘qilishi):
              </div>
              <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)' }}>
                "{combo.read}"
              </div>
              <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 4, maxWidth: 420 }}>
                {combo.note}
              </div>
            </div>
          </div>

          <button
            className="btn btn-primary"
            onClick={() => playAudio(combo.audio, audioSpeed)}
          >
            <Volume2 size={17} /> Eshitish ({audioSpeed}x)
          </button>
        </div>
      </div>

      {/* 2. Muhim farqlar: da vs ro, sa vs so */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={18} color="var(--text-accent)" />
            <h3 className="card-title">Holatga Qarab Talaffuz O‘zgarishi (Ingichka vs Yo‘g‘on)</h3>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 12 }}>
          {rulesData.pairs.map((p) => (
            <div
              key={p.id}
              style={{
                border: '1px solid var(--border-subtle)',
                borderRadius: 12,
                padding: 14,
                background: 'var(--bg-page)',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 8 }}>{p.titleUz}</div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
                <button
                  className="btn"
                  onClick={() => playAudio(`media/audio/rules/${p.audioLeft}.mp3`, audioSpeed)}
                >
                  <span className="arabic" style={{ fontSize: 24 }}>{p.leftAr}</span>
                  <span>= "{p.leftRead}"</span>
                  <Volume2 size={14} />
                </button>
                <button
                  className="btn btn-accent"
                  onClick={() => playAudio(`media/audio/rules/${p.audioRight}.mp3`, audioSpeed)}
                >
                  <span className="arabic" style={{ fontSize: 24 }}>{p.rightAr}</span>
                  <span>= "{p.rightRead}"</span>
                  <Volume2 size={14} />
                </button>
              </div>
              <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>{p.noteUz}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Barcha 7 ta Harakat va Belgilar */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookMarked size={18} color="var(--bg-emerald)" />
            <h3 className="card-title">Arab Tilidagi Asosiy Belgilar (Tashkil)</h3>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 10 }}>
          {rulesData.diacritics.map((d) => (
            <div
              key={d.id}
              style={{
                border: '1px solid var(--border-subtle)',
                borderRadius: 10,
                padding: 14,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 14,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: 1, minWidth: 240 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>
                  {d.nameUz} — <span className="arabic" style={{ fontSize: 22, color: 'var(--bg-emerald)' }}>{d.example}</span> ({d.reading})
                </div>
                <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 4 }}>
                  {d.ruleUz}
                </div>
              </div>
              <button
                className="btn"
                onClick={() => playAudio(`media/audio/rules/${d.audioId}.mp3`, audioSpeed)}
              >
                <Volume2 size={15} /> Tingla
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Maxsus belgilar (ة, ى, ء, ال) */}
      <div className="card">
        <h3 className="card-title" style={{ marginBottom: 12 }}>
          Maxsus Harf va Belgilar (ة, ى, ء, ال)
        </h3>
        <div style={{ display: 'grid', gap: 10 }}>
          {rulesData.specialSigns.map((s) => (
            <div
              key={s.id}
              style={{
                border: '1px solid var(--border-subtle)',
                borderRadius: 10,
                padding: 14,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 14,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: 1, minWidth: 240 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>
                  {s.nameUz} — <span className="arabic" style={{ fontSize: 22, color: 'var(--bg-emerald)' }}>{s.example}</span> ({s.reading})
                </div>
                <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 4 }}>
                  {s.ruleUz}
                </div>
              </div>
              <button
                className="btn"
                onClick={() => playAudio(`media/audio/rules/${s.audioId}.mp3`, audioSpeed)}
              >
                <Volume2 size={15} /> Tingla
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
