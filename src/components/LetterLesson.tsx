import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  Eye,
  EyeOff,
  RotateCcw,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Sparkles,
  ArrowLeft,
  PenTool,
  Trash2,
} from 'lucide-react';
import type { LetterData } from '../types';
import { playAudio } from '../utils/ramSearch';

interface LetterLessonProps {
  letter: LetterData;
  isMastered: boolean;
  onToggleMastered: (slug: string) => void;
  onBack?: () => void;
}

type VisualMode = 'animation' | 'canvas' | 'video' | 'image';

export const LetterLesson: React.FC<LetterLessonProps> = ({
  letter,
  isMastered,
  onToggleMastered,
  onBack,
}) => {
  const [visualMode, setVisualMode] = useState<VisualMode>('animation');
  const [selectedFormIdx, setSelectedFormIdx] = useState<number>(0);
  const [hideGlyph, setHideGlyph] = useState<boolean>(false);
  const [animStep, setAnimStep] = useState<number>(0);
  const [isSlow, setIsSlow] = useState<boolean>(true);
  const [audioSpeed, setAudioSpeed] = useState<number>(1);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef<boolean>(false);

  const forms = [
    { key: 'isolated', label: 'Alohida', glyph: letter.isolated },
    { key: 'initial', label: 'So‘z boshida', glyph: letter.initial },
    { key: 'medial', label: 'So‘z o‘rtasida', glyph: letter.medial },
    { key: 'final', label: 'So‘z oxirida', glyph: letter.final },
  ];

  useEffect(() => {
    setAnimStep(0);
    const interval = setInterval(
      () => {
        setAnimStep((prev) => (prev + 1) % 4);
      },
      isSlow ? 1600 : 850
    );
    return () => clearInterval(interval);
  }, [letter.slug, isSlow]);

  const activeForm = forms[selectedFormIdx];

  const clearCanvas = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, c.width, c.height);
  };

  useEffect(() => {
    clearCanvas();
  }, [letter.slug, selectedFormIdx, visualMode]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current!;
    const rect = c.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * c.width,
      y: ((e.clientY - rect.top) / rect.height) * c.height,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#143e34';
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const onPointerUp = () => {
    drawingRef.current = false;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header */}
      <div className="card">
        <div className="card-header" style={{ marginBottom: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {onBack && (
              <button className="btn" onClick={onBack} title="Orqaga">
                <ArrowLeft size={16} />
              </button>
            )}
            <div>
              <h2 style={{ margin: 0, fontSize: 22 }}>
                {letter.nameUz}{' '}
                <span className="arabic" style={{ fontSize: 28, marginLeft: 8, color: 'var(--bg-emerald)' }}>
                  {letter.isolated}
                </span>
              </h2>
              <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                Tovushi: <strong>{letter.soundUz}</strong> • Arabcha nomi:{' '}
                <span className="arabic">{letter.nameAr}</span>
              </div>
            </div>
          </div>

          {/* Audio Speed Selector (0.5x / 1x / 2x) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
              Audio tezligi:
            </span>
            {[0.5, 1, 2].map((spd) => (
              <button
                key={spd}
                className={`btn ${audioSpeed === spd ? 'btn-accent' : ''}`}
                style={{ padding: '5px 10px', fontSize: 12.5 }}
                onClick={() => setAudioSpeed(spd)}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        {/* Pronunciation buttons: Letter Name + Fatha + Kasra + Zamma */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <button
            className="btn btn-primary"
            onClick={() => playAudio(`media/audio/${letter.slug}.mp3`, audioSpeed)}
          >
            <Volume2 size={16} /> Harf nomi ({audioSpeed}x)
          </button>
          <button
            className="btn"
            onClick={() => playAudio(`media/audio/${letter.slug}-fatha.mp3`, audioSpeed)}
          >
            <Volume2 size={15} /> Fatha: <span className="arabic" style={{ fontSize: 18 }}>{letter.vowels.fatha}</span> ({letter.vowelReadings.fatha})
          </button>
          <button
            className="btn"
            onClick={() => playAudio(`media/audio/${letter.slug}-kasra.mp3`, audioSpeed)}
          >
            <Volume2 size={15} /> Kasra: <span className="arabic" style={{ fontSize: 18 }}>{letter.vowels.kasra}</span> ({letter.vowelReadings.kasra})
          </button>
          <button
            className="btn"
            onClick={() => playAudio(`media/audio/${letter.slug}-zamma.mp3`, audioSpeed)}
          >
            <Volume2 size={15} /> Zamma: <span className="arabic" style={{ fontSize: 18 }}>{letter.vowels.zamma}</span> ({letter.vowelReadings.zamma})
          </button>
        </div>

        {/* Harf turlari / Badges */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className={`badge ${letter.joining === 'right-only' ? 'badge-amber' : 'badge-green'}`}>
            {letter.joining === 'right-only'
              ? "Qaysar harf (chapga ulanmaydi)"
              : 'Ikki tomondan ulanadi'}
          </span>
          <span className={`badge ${letter.thickness === 'tafxim' ? 'badge-amber' : 'badge-muted'}`}>
            {letter.thickness === 'tafxim' ? "Yo'g'on (Tafxim)" : 'Ingichka (Tarqiq)'}
          </span>
          <span className="badge badge-muted">
            {letter.sunMoon === 'shamsiyya' ? 'Shamsiyya (Quyosh)' : 'Qamariyya (Oy)'}
          </span>
          <span className="badge badge-muted">Maxraj: {letter.makhrajGroup}</span>
        </div>

        {letter.specialRulesUz && (
          <div
            style={{
              marginTop: 12,
              background: '#fdf0e6',
              borderLeft: '3px solid var(--text-accent)',
              padding: '10px 14px',
              borderRadius: 6,
              fontSize: 13.5,
            }}
          >
            <strong>Holatga qarab o‘qilish qoidasi:</strong> {letter.specialRulesUz}
          </div>
        )}
      </div>

      {/* 4 xil shakl */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">1. Harfning 4 xil yozilish shakli (O‘ngdan chapga)</h3>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Daftarga ko‘chirish uchun shaklni bosing
          </span>
        </div>

        <div className="forms-grid">
          {forms.map((f, idx) => (
            <button
              key={f.key}
              type="button"
              className="form-box"
              onClick={() => setSelectedFormIdx(idx)}
              style={{
                cursor: 'pointer',
                borderColor: selectedFormIdx === idx ? 'var(--bg-emerald)' : undefined,
                borderWidth: selectedFormIdx === idx ? 2 : 1,
                background: selectedFormIdx === idx ? 'var(--bg-emerald-soft)' : undefined,
              }}
            >
              <div className="form-box-glyph arabic">{f.glyph}</div>
              <div className="form-box-label">{f.label}</div>
            </button>
          ))}
        </div>

        {/* Jonli Yozish Namoyishi */}
        <div className="writing-stage">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
              marginBottom: 12,
            }}
          >
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                className={`btn ${visualMode === 'animation' ? 'btn-primary' : ''}`}
                onClick={() => setVisualMode('animation')}
              >
                <Sparkles size={15} /> Jonli namoyish
              </button>
              <button
                className={`btn ${visualMode === 'canvas' ? 'btn-primary' : ''}`}
                onClick={() => setVisualMode('canvas')}
              >
                <PenTool size={15} /> Ekranda chizish
              </button>
              <button
                className={`btn ${visualMode === 'video' ? 'btn-primary' : ''}`}
                onClick={() => setVisualMode('video')}
              >
                <Film size={15} /> Video (MP4)
              </button>
              <button
                className={`btn ${visualMode === 'image' ? 'btn-primary' : ''}`}
                onClick={() => setVisualMode('image')}
              >
                <ImageIcon size={15} /> Chizma (WebP)
              </button>
            </div>

            {visualMode === 'animation' && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button className="btn" onClick={() => setIsSlow((s) => !s)}>
                  Tezlik: {isSlow ? 'Sekin' : 'Tez'}
                </button>
                <button className="btn" onClick={() => setHideGlyph((h) => !h)}>
                  {hideGlyph ? <Eye size={15} /> : <EyeOff size={15} />}
                  {hideGlyph ? "Ko'rsatish" : 'Yashirish'}
                </button>
                <button className="btn" onClick={() => setAnimStep(0)}>
                  <RotateCcw size={15} /> Qayta
                </button>
              </div>
            )}

            {visualMode === 'canvas' && (
              <button className="btn" onClick={clearCanvas}>
                <Trash2 size={15} /> Tozalash
              </button>
            )}
          </div>

          {visualMode === 'animation' && (
            <div>
              <div className="baseline-canvas">
                <div className="rtl-sweep">
                  <span>Yozish: O‘ngdan chapga ⟵</span>
                </div>
                <div className="baseline-guide" title="Satr chizig'i" />
                <div
                  className={`arabic animated-glyph ${hideGlyph ? 'hidden-glyph' : ''}`}
                  style={{
                    transform:
                      animStep === 0
                        ? 'scale(0.92) translateX(12px)'
                        : animStep === 1
                        ? 'scale(1.04) translateX(0px)'
                        : 'scale(1) translateX(-8px)',
                  }}
                >
                  {activeForm.glyph}
                </div>
              </div>

              <div
                style={{
                  marginTop: 12,
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 10,
                  fontSize: 13.5,
                }}
              >
                <div style={{ background: 'var(--bg-muted)', padding: 10, borderRadius: 8 }}>
                  <strong>Satr holati:</strong> {letter.writingGuide.linePosition}
                </div>
                <div style={{ background: 'var(--bg-muted)', padding: 10, borderRadius: 8 }}>
                  <strong>Nuqtalar:</strong> {letter.writingGuide.dots}
                </div>
              </div>

              <ol style={{ margin: '12px 0 0', paddingLeft: 20, fontSize: 13.5, color: 'var(--text-secondary)' }}>
                {letter.writingGuide.steps.map((step, i) => (
                  <li
                    key={i}
                    style={{
                      marginBottom: 4,
                      fontWeight: animStep % letter.writingGuide.steps.length === i ? 700 : 400,
                      color:
                        animStep % letter.writingGuide.steps.length === i
                          ? 'var(--bg-emerald)'
                          : undefined,
                    }}
                  >
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {visualMode === 'canvas' && (
            <div className="baseline-canvas" style={{ height: 210, cursor: 'crosshair' }}>
              <div className="rtl-sweep">
                <span>Ustidan chizib ko‘ring (O‘ngdan chapga) ⟵</span>
              </div>
              <div className="baseline-guide" />
              <div
                className="arabic"
                style={{
                  fontSize: 112,
                  opacity: 0.14,
                  userSelect: 'none',
                  pointerEvents: 'none',
                }}
              >
                {activeForm.glyph}
              </div>
              <canvas
                ref={canvasRef}
                width={560}
                height={210}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerLeave={onPointerUp}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  touchAction: 'none',
                }}
              />
            </div>
          )}

          {visualMode === 'video' && (
            <div style={{ textAlign: 'center' }}>
              <video
                key={letter.slug}
                src={`media/video/${letter.slug}.mp4`}
                controls
                autoPlay
                loop
                style={{ maxWidth: '100%', borderRadius: 10, border: '1px solid var(--border-subtle)' }}
              />
            </div>
          )}

          {visualMode === 'image' && (
            <div style={{ textAlign: 'center' }}>
              <img
                src={`media/writing/${letter.slug}.webp`}
                alt={`${letter.nameUz} yozilishi`}
                style={{ maxWidth: '100%', borderRadius: 10, border: '1px solid var(--border-subtle)' }}
              />
            </div>
          )}
        </div>
      </div>

      {/* 2. Shu harfda belgilar qanday ishlaydi */}
      <div className="card">
        <div className="card-header" style={{ marginBottom: 10 }}>
          <h3 className="card-title">2. {letter.nameUz} ({letter.isolated}) harfida belgilar qanday o‘qiladi?</h3>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Belgi qo‘yilganda talaffuzi va sababi
          </span>
        </div>

        {(() => {
          const base = letter.isolated;
          const fR = letter.vowelReadings.fatha;
          const kR = letter.vowelReadings.kasra;
          const zR = letter.vowelReadings.zamma;
          const cons = fR.slice(0, -1) || fR;
          const isThick = letter.thickness === 'tafxim' || letter.slug === 'ra';
          const items = [
            {
              label: 'Fatha (ustidagi tayoqcha)',
              ar: letter.vowels.fatha,
              read: fR,
              why: isThick
                ? `Bu harf yo'g'on bo'lgani uchun ustida tayoqcha (fatha) kelsa, “a” emas, yo'g'on “${fR}” deb talaffuz qilinadi.`
                : `Ingichka harf bo'lgani uchun ustida tayoqcha (fatha) kelsa, yengil “${fR}” deb o'qiladi.`,
              audio: `media/audio/${letter.slug}-fatha.mp3`,
            },
            {
              label: 'Kasra (ostidagi tayoqcha)',
              ar: letter.vowels.kasra,
              read: kR,
              why:
                letter.slug === 'ra'
                  ? "Muhim qoida: Ra harfi ostida tayoqcha (kasra) kelsa, yo'g'on emas, yumshoq “ri” deb o'qiladi."
                  : `Harf ostida tayoqcha (kasra) kelsa, “${kR}” deb o'qiladi.`,
              audio: `media/audio/${letter.slug}-kasra.mp3`,
            },
            {
              label: 'Zamma (ustidagi vergul)',
              ar: letter.vowels.zamma,
              read: zR,
              why: `Harf ustida zamma kelsa, lablarni cho'zib “${zR}” deb aytiladi.`,
              audio: `media/audio/${letter.slug}-zamma.mp3`,
            },
            {
              label: 'Sukun (ustidagi doiracha)',
              ar: `أَ${base}ْ`,
              read: `a${cons}`,
              why: `Harfning unlisi yo'qligini bildiradi — oldingi tovushga qo'shilib “${cons}” da to'xtaydi.`,
              audio: `media/audio/${letter.slug}.mp3`,
            },
            {
              label: 'Tashdid (ustidagi bosish belgisi)',
              ar: `أَ${base}َّ`,
              read: `a${cons}-${fR}`,
              why: `Harfni ikkilantirib (bosib) o'qish kerak: “a${cons}-${fR}”.`,
              audio: `media/audio/${letter.slug}-fatha.mp3`,
            },
            {
              label: 'Tanvin (qo‘shaloq belgi)',
              ar: `${base}ًا`,
              read: `${fR}n`,
              why: `So'z oxirida kelib, oxiriga “-n” tovushini qo'shadi: “${fR}n”.`,
              audio: `media/audio/${letter.slug}-fatha.mp3`,
            },
            {
              label: 'Cho‘zish (Mad harflari bilan)',
              ar: `${base}َا • ${base}ِي • ${base}ُو`,
              read: `${fR}ā / ${kR}ī / ${zR}ū`,
              why: `Ortidan Alif, Ya yoki Vov kelsa, unli tovush 2 barobar cho'zib o'qiladi.`,
              audio: `media/audio/${letter.slug}-fatha.mp3`,
            },
          ];

          return (
            <div style={{ display: 'grid', gap: 8 }}>
              {items.map((it, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 14,
                    flexWrap: 'wrap',
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: 'var(--bg-page)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 240 }}>
                    <div
                      className="arabic"
                      style={{
                        fontSize: 34,
                        minWidth: 64,
                        textAlign: 'center',
                        color: 'var(--bg-emerald)',
                        background: 'var(--bg-emerald-soft)',
                        borderRadius: 8,
                        padding: '4px 8px',
                      }}
                    >
                      {it.ar}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>
                        {it.label} — O‘qilishi: <span style={{ color: 'var(--text-accent)' }}>“{it.read}”</span>
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                        {it.why}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn"
                    style={{ padding: '5px 10px', fontSize: 12 }}
                    onClick={() => playAudio(it.audio, audioSpeed)}
                  >
                    <Volume2 size={13} /> Eshitish ({audioSpeed}x)
                  </button>
                </div>
              ))}
            </div>
          );
        })()}
      </div>

      {/* 3. Talaffuz, Maxraj va Misollar */}
      <div className="card">
        <div className="card-header" style={{ marginBottom: 10 }}>
          <h3 className="card-title">3. Talaffuz (Maxraj) va So‘zlarda Qo‘llanilishi</h3>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            So‘zning audio talaffuzini tinglash uchun tugmani bosing
          </span>
        </div>
        <p style={{ margin: '0 0 10px', fontSize: 14.5 }}>{letter.makhrajUz}</p>
        <div
          style={{
            background: '#fdf6ee',
            borderLeft: '3px solid var(--text-accent)',
            padding: '10px 14px',
            borderRadius: 6,
            fontSize: 13.5,
            marginBottom: 14,
          }}
        >
          <strong>Adashtirmang:</strong> {letter.similarDiff}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {letter.examples.map((ex, i) => (
            <div
              key={i}
              style={{
                border: '1px solid var(--border-subtle)',
                borderRadius: 10,
                padding: 12,
                textAlign: 'center',
                background: 'var(--bg-page)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', fontWeight: 600 }}>
                {ex.form}
              </div>
              <div className="arabic" style={{ fontSize: 32, margin: '2px 0', color: 'var(--bg-emerald)' }}>
                {ex.word}
              </div>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{ex.reading}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>
                {ex.meaningUz}
              </div>
              <button
                type="button"
                className="btn"
                style={{ padding: '5px 10px', fontSize: 12 }}
                onClick={() => playAudio(`media/audio/words/${letter.slug}-${i}.mp3`, audioSpeed)}
              >
                <Volume2 size={13} /> Eshitish ({audioSpeed}x)
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Daftarda yozdim / Epladim tugmasi */}
      <div
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          background: isMastered ? 'var(--bg-emerald-soft)' : 'var(--bg-surface)',
        }}
      >
        <div>
          <strong style={{ fontSize: 15 }}>Daftaringizga yozib mashq qildingizmi?</strong>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Har bir shakldan 2 qatordan yozib, talaffuzini takrorlagach belgilang.
          </div>
        </div>
        <button
          className={`btn ${isMastered ? 'btn-primary' : 'btn-accent'}`}
          onClick={() => onToggleMastered(letter.slug)}
        >
          <CheckCircle2 size={17} />
          {isMastered ? 'O‘zlashtirildi ✓ (Bekor qilish)' : 'Daftarda yozdim / Epladim ✓'}
        </button>
      </div>
    </div>
  );
};
