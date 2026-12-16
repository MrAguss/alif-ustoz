import { useState, useMemo } from 'react';
import {
  CalendarDays,
  BookOpen,
  BarChart3,
  CheckCircle2,
  Download,
  Search,
  Play,
  ClipboardCheck,
  Volume2,
  SlidersHorizontal,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import type { CurriculumDay, LetterData, UserProgress } from './types';
import {
  LETTERS,
  getLetterBySlug,
  searchLettersInRam,
  loadProgress,
  saveProgress,
  loadCurriculum,
  saveCurriculum,
  resetCurriculum,
  generateCustomCurriculum,
  getTodayStr,
  playAudio,
} from './utils/ramSearch';
import { LetterLesson } from './components/LetterLesson';
import { TestRunner } from './components/TestRunner';
import { AiTutorChat } from './components/AiTutorChat';
import { SymbolsLesson } from './components/SymbolsLesson';

type Tab = 'plan' | 'alphabet' | 'flashcards' | 'stats';

export function App() {
  const [tab, setTab] = useState<Tab>('plan');
  const [curriculum, setCurriculum] = useState<CurriculumDay[]>(() => loadCurriculum());
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeDay, setActiveDay] = useState<CurriculumDay | null>(null);
  const [activeLetter, setActiveLetter] = useState<LetterData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  // Custom plan editor state
  const [showPlanEditor, setShowPlanEditor] = useState(false);
  const [lettersPerDay, setLettersPerDay] = useState(3);
  const [testEveryDays, setTestEveryDays] = useState(3);

  // Flashcards state
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashRevealed, setFlashRevealed] = useState(false);

  const updateProgress = (updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      const today = getTodayStr();
      if (next.lastActiveDate !== today) {
        next.streakDays = prev.streakDays + 1;
        next.lastActiveDate = today;
      }
      saveProgress(next);
      return next;
    });
  };

  const toggleMasteredLetter = (slug: string) => {
    updateProgress((prev) => {
      const exists = prev.masteredLetters.includes(slug);
      const masteredLetters = exists
        ? prev.masteredLetters.filter((s) => s !== slug)
        : [...prev.masteredLetters, slug];
      const today = getTodayStr();
      const dailyHistory = {
        ...prev.dailyHistory,
        [today]: (prev.dailyHistory[today] || 0) + (exists ? 0 : 1),
      };
      return { ...prev, masteredLetters, dailyHistory };
    });
  };

  const markDayCompleted = (dayNum: number) => {
    updateProgress((prev) => {
      if (prev.completedDays.includes(dayNum)) return prev;
      return { ...prev, completedDays: [...prev.completedDays, dayNum] };
    });
  };

  const handleTestComplete = (dayNum: number, scorePct: number, weakSlugs: string[]) => {
    updateProgress((prev) => ({
      ...prev,
      completedDays: prev.completedDays.includes(dayNum)
        ? prev.completedDays
        : [...prev.completedDays, dayNum],
      testScores: { ...prev.testScores, [dayNum]: scorePct },
      weakLetters: Array.from(new Set([...prev.weakLetters, ...weakSlugs])),
    }));
  };

  const applyCustomPlan = () => {
    const nextPlan = generateCustomCurriculum(lettersPerDay, testEveryDays);
    setCurriculum(nextPlan);
    saveCurriculum(nextPlan);
    setShowPlanEditor(false);
  };

  const handleResetPlan = () => {
    const def = resetCurriculum();
    setCurriculum(def);
    setShowPlanEditor(false);
  };

  const filteredLetters = useMemo(() => {
    const base = searchLettersInRam(searchQuery);
    if (filterType === 'right-only') return base.filter((l) => l.joining === 'right-only');
    if (filterType === 'tafxim') return base.filter((l) => l.thickness === 'tafxim');
    if (filterType === 'shamsiyya') return base.filter((l) => l.sunMoon === 'shamsiyya');
    if (filterType === 'qamariyya') return base.filter((l) => l.sunMoon === 'qamariyya');
    return base;
  }, [searchQuery, filterType]);

  const nextPendingDay =
    curriculum.find((d) => !progress.completedDays.includes(d.day)) || curriculum[0];

  const statsContext = `O'zlashtirilgan harflar: ${progress.masteredLetters.length}/28. Tugatilgan kunlar: ${progress.completedDays.length}/${curriculum.length}. Zaif harflar: ${progress.weakLetters.join(', ') || 'yoq'}.`;

  const flashLetter = LETTERS[flashIdx % LETTERS.length];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark arabic">أ</div>
          <div>
            <h1>Alif Ustoz</h1>
            <span>Arab tilini noldan o‘rganish • Yozish, Talaffuz, Reja</span>
          </div>
        </div>

        <nav className="nav-tabs">
          <button
            className={`nav-btn ${tab === 'plan' && !activeLetter && !activeDay ? 'active' : ''}`}
            onClick={() => {
              setTab('plan');
              setActiveDay(null);
              setActiveLetter(null);
            }}
          >
            <CalendarDays size={16} /> Kunlik Reja
          </button>
          <button
            className={`nav-btn ${tab === 'alphabet' && !activeLetter ? 'active' : ''}`}
            onClick={() => {
              setTab('alphabet');
              setActiveDay(null);
              setActiveLetter(null);
            }}
          >
            <BookOpen size={16} /> 28 Harf Bazasi
          </button>
          <button
            className={`nav-btn ${tab === 'flashcards' && !activeLetter ? 'active' : ''}`}
            onClick={() => {
              setTab('flashcards');
              setActiveDay(null);
              setActiveLetter(null);
            }}
          >
            <Shuffle size={16} /> Kartochkalar
          </button>
          <button
            className={`nav-btn ${tab === 'stats' ? 'active' : ''}`}
            onClick={() => {
              setTab('stats');
              setActiveDay(null);
              setActiveLetter(null);
            }}
          >
            <BarChart3 size={16} /> Statistika
          </button>
          <a
            href="media/alif-ustoz-media.zip"
            download
            className="nav-btn"
            style={{ textDecoration: 'none' }}
            title="Barcha audio, rasm va videolarni ZIP qilib yuklash"
          >
            <Download size={16} /> Media ZIP
          </a>
        </nav>
      </header>

      <main className="main-layout">
        <section>
          {/* Active single letter view */}
          {activeLetter && (
            <LetterLesson
              letter={activeLetter}
              isMastered={progress.masteredLetters.includes(activeLetter.slug)}
              onToggleMastered={toggleMasteredLetter}
              onBack={() => setActiveLetter(null)}
            />
          )}

          {/* Active Day Symbols, Lesson or Test view */}
          {!activeLetter && activeDay && activeDay.type === 'symbols' && (
            <SymbolsLesson
              isCompleted={progress.completedDays.includes(activeDay.day)}
              onCompleteDay={() => markDayCompleted(activeDay.day)}
              onBack={() => setActiveDay(null)}
            />
          )}

          {!activeLetter && activeDay && activeDay.type === 'test' && (
            <TestRunner
              dayItem={activeDay}
              onComplete={handleTestComplete}
              onBack={() => setActiveDay(null)}
            />
          )}

          {!activeLetter && activeDay && activeDay.type === 'lesson' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="card">
                <div className="card-header">
                  <div>
                    <span className="badge badge-green">{activeDay.day}-kun darsi</span>
                    <h2 style={{ margin: '8px 0 4px', fontSize: 21 }}>{activeDay.title}</h2>
                    <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                      {activeDay.subtitle}
                    </div>
                  </div>
                  <button className="btn" onClick={() => setActiveDay(null)}>
                    ← Rejaga qaytish
                  </button>
                </div>

                <div
                  style={{
                    background: 'var(--bg-muted)',
                    borderRadius: 10,
                    padding: 14,
                    marginBottom: 14,
                  }}
                >
                  <strong style={{ fontSize: 13.5 }}>Bugungi vazifalar ro‘yxati:</strong>
                  <ul style={{ margin: '8px 0 0', paddingLeft: 20, fontSize: 13.5 }}>
                    {activeDay.tasks.map((t, idx) => (
                      <li key={idx} style={{ marginBottom: 4 }}>
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: 10,
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {activeDay.letterSlugs.map((slug) => {
                      const l = getLetterBySlug(slug);
                      if (!l) return null;
                      const done = progress.masteredLetters.includes(slug);
                      return (
                        <button
                          key={slug}
                          className={`btn ${done ? 'btn-primary' : ''}`}
                          onClick={() => setActiveLetter(l)}
                        >
                          <span className="arabic" style={{ fontSize: 20 }}>
                            {l.isolated}
                          </span>
                          <span>{l.nameUz} darsini ochish</span>
                          {done && <CheckCircle2 size={15} />}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    className="btn btn-accent"
                    onClick={() => {
                      markDayCompleted(activeDay.day);
                      setActiveDay(null);
                    }}
                  >
                    <CheckCircle2 size={16} />
                    {progress.completedDays.includes(activeDay.day)
                      ? 'Kun bajarilgan ✓'
                      : 'Bugungi vazifani tugatdim ✓'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab 1: Kunlik Reja */}
          {!activeLetter && !activeDay && tab === 'plan' && (
            <div>
              <div className="stats-strip">
                <div className="stat-box">
                  <div className="stat-label">O‘rganilgan harflar</div>
                  <div className="stat-value">{progress.masteredLetters.length} / 28</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Tugatilgan kunlar</div>
                  <div className="stat-value">
                    {progress.completedDays.length} / {curriculum.length}
                  </div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Kunlik zanjir (Streak)</div>
                  <div className="stat-value">{progress.streakDays} kun</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Keyingi vazifa</div>
                  <div className="stat-value" style={{ fontSize: 18 }}>
                    {nextPendingDay.day}-kun
                  </div>
                </div>
              </div>

              <div
                className="card"
                style={{
                  marginBottom: 18,
                  background: 'var(--bg-emerald-soft)',
                  borderColor: '#b7decb',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 14,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <span className="badge badge-green">
                      Bugungi tavsiya • {nextPendingDay.day}-kun
                    </span>
                    <h2 style={{ margin: '8px 0 4px', fontSize: 19 }}>{nextPendingDay.title}</h2>
                    <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                      {nextPendingDay.subtitle}
                    </div>
                  </div>
                  <button className="btn btn-primary" onClick={() => setActiveDay(nextPendingDay)}>
                    <Play size={16} /> Boshlash
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                  marginBottom: 12,
                }}
              >
                <h3 style={{ margin: 0, fontSize: 16 }}>
                  Kunlik O‘quv Rejasi ({curriculum.length} kun • Har 3 kunda test)
                </h3>
                <button className="btn" onClick={() => setShowPlanEditor((s) => !s)}>
                  <SlidersHorizontal size={15} /> Rejani o‘zgartirish
                </button>
              </div>

              {showPlanEditor && (
                <div className="card" style={{ marginBottom: 16, background: 'var(--bg-muted)' }}>
                  <h4 style={{ margin: '0 0 10px', fontSize: 15 }}>
                    Shaxsiy Rejani Tuzish (O‘zingizga moslang)
                  </h4>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: 12,
                      marginBottom: 12,
                    }}
                  >
                    <div>
                      <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                        Kuniga nechta harf?
                      </label>
                      <select
                        className="input-field"
                        value={lettersPerDay}
                        onChange={(e) => setLettersPerDay(Number(e.target.value))}
                      >
                        <option value={1}>1 ta harf (juda sekin / chuqur)</option>
                        <option value={2}>2 ta harf (o‘rtacha)</option>
                        <option value={3}>3 ta harf (tavsiya etilgan)</option>
                        <option value={4}>4 ta harf (tezkor)</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                        Necha kunda bir Nazorat Testi?
                      </label>
                      <select
                        className="input-field"
                        value={testEveryDays}
                        onChange={(e) => setTestEveryDays(Number(e.target.value))}
                      >
                        <option value={2}>Har 2 kunda</option>
                        <option value={3}>Har 3 kunda</option>
                        <option value={4}>Har 4 kunda</option>
                      </select>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button className="btn btn-primary" onClick={applyCustomPlan}>
                      <CheckCircle2 size={15} /> Yangi rejani saqlash
                    </button>
                    <button className="btn" onClick={handleResetPlan}>
                      <RotateCcw size={15} /> Standart rejaga qaytarish
                    </button>
                  </div>
                </div>
              )}

              <div className="curriculum-grid">
                {curriculum.map((item) => {
                  const isDone = progress.completedDays.includes(item.day);
                  const score = progress.testScores[item.day];
                  return (
                    <div
                      key={item.day}
                      className={`day-row ${isDone ? 'completed' : ''} ${
                        item.type === 'test' ? 'test-day' : ''
                      }`}
                      onClick={() => setActiveDay(item)}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span
                            className={`badge ${item.type === 'test' ? 'badge-amber' : 'badge-muted'}`}
                          >
                            {item.day}-kun •{' '}
                            {item.type === 'test'
                              ? 'Nazorat Testi'
                              : item.type === 'symbols'
                              ? 'Belgilar'
                              : 'Dars'}
                          </span>
                          {score !== undefined && (
                            <span className="badge badge-green">Natija: {score}%</span>
                          )}
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 15.5 }}>{item.title}</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          {item.subtitle}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="arabic" style={{ fontSize: 22, color: 'var(--bg-emerald)' }}>
                          {item.letterSlugs.map((s) => getLetterBySlug(s)?.isolated).join(' ')}
                        </div>
                        {isDone ? (
                          <CheckCircle2 size={22} color="var(--success)" />
                        ) : item.type === 'test' ? (
                          <ClipboardCheck size={20} color="var(--text-accent)" />
                        ) : (
                          <Play size={18} color="var(--text-secondary)" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 2: 28 Harf Bazasi (RAM qidiruv) */}
          {!activeLetter && !activeDay && tab === 'alphabet' && (
            <div className="card">
              <div className="card-header" style={{ flexWrap: 'wrap' }}>
                <h2 className="card-title">Arab Alifbosi (28 Harf • RAM Tezkor Qidiruv)</h2>
                <div style={{ position: 'relative', minWidth: 220 }}>
                  <Search
                    size={15}
                    style={{
                      position: 'absolute',
                      left: 10,
                      top: 11,
                      color: 'var(--text-secondary)',
                    }}
                  />
                  <input
                    className="input-field"
                    style={{ paddingLeft: 32 }}
                    placeholder="Harf yoki tovush qidirish..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                {[
                  { id: 'all', label: 'Barchasi (28)' },
                  { id: 'right-only', label: 'Qaysar harflar (6)' },
                  { id: 'tafxim', label: "Yo'g'on / Tafxim" },
                  { id: 'shamsiyya', label: 'Shamsiyya (14)' },
                  { id: 'qamariyya', label: 'Qamariyya (14)' },
                ].map((f) => (
                  <button
                    key={f.id}
                    className={`btn ${filterType === f.id ? 'btn-primary' : ''}`}
                    onClick={() => setFilterType(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="alphabet-grid">
                {filteredLetters.map((l) => {
                  const mastered = progress.masteredLetters.includes(l.slug);
                  return (
                    <div
                      key={l.slug}
                      className={`alpha-tile ${mastered ? 'mastered' : ''}`}
                      onClick={() => setActiveLetter(l)}
                    >
                      <div className="arabic" style={{ fontSize: 38, lineHeight: 1.2 }}>
                        {l.isolated}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 13.5, marginTop: 4 }}>
                        {l.nameUz}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                        {l.soundUz}
                      </div>
                      <button
                        type="button"
                        className="btn"
                        style={{ padding: '3px 7px', marginTop: 6, fontSize: 11 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          playAudio(`media/audio/${l.slug}.mp3`, 0.85);
                        }}
                      >
                        <Volume2 size={12} /> Tingla
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 3: Kartochkalar (Flashcards) */}
          {!activeLetter && !activeDay && tab === 'flashcards' && (
            <div className="card" style={{ textAlign: 'center', padding: 28 }}>
              <div className="card-header" style={{ justifyContent: 'center' }}>
                <h2 className="card-title">Tezkor Takrorlash Kartochkasi ({flashIdx + 1} / 28)</h2>
              </div>

              <div
                onClick={() => setFlashRevealed((r) => !r)}
                style={{
                  cursor: 'pointer',
                  background: 'var(--bg-page)',
                  border: '2px dashed var(--border-strong)',
                  borderRadius: 16,
                  padding: '36px 20px',
                  marginBottom: 18,
                }}
              >
                <div className="arabic" style={{ fontSize: 92, color: 'var(--bg-emerald)', lineHeight: 1.1 }}>
                  {flashLetter.isolated}
                </div>
                {flashRevealed ? (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ fontSize: 20, fontWeight: 700 }}>
                      {flashLetter.nameUz} — ({flashLetter.soundUz})
                    </div>
                    <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 6 }}>
                      Shakllari: <span className="arabic" style={{ fontSize: 20 }}>{flashLetter.final} {flashLetter.medial} {flashLetter.initial} {flashLetter.isolated}</span>
                    </div>
                    <div style={{ fontSize: 13, marginTop: 8 }}>{flashLetter.makhrajUz}</div>
                  </div>
                ) : (
                  <div style={{ marginTop: 12, fontSize: 13.5, color: 'var(--text-secondary)' }}>
                    Javobni ko‘rish uchun kartochkani bosing
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  className="btn"
                  onClick={() => playAudio(`media/audio/${flashLetter.slug}.mp3`, 0.75)}
                >
                  <Volume2 size={16} /> Sekin tinglash
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setFlashIdx((i) => (i + 1) % LETTERS.length);
                    setFlashRevealed(false);
                  }}
                >
                  Keyingi harf →
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    setFlashIdx(Math.floor(Math.random() * LETTERS.length));
                    setFlashRevealed(false);
                  }}
                >
                  <Shuffle size={15} /> Tasodifiy
                </button>
              </div>
            </div>
          )}

          {/* Tab 4: Statistika */}
          {!activeLetter && !activeDay && tab === 'stats' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="card">
                <h2 className="card-title" style={{ marginBottom: 14 }}>
                  Kunlik Statistika va O‘zlashtirish
                </h2>
                <div className="stats-strip" style={{ marginBottom: 0 }}>
                  <div className="stat-box">
                    <div className="stat-label">Alifbo foizi</div>
                    <div className="stat-value">
                      {Math.round((progress.masteredLetters.length / 28) * 100)}%
                    </div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-label">O‘zlashtirilgan</div>
                    <div className="stat-value">{progress.masteredLetters.length} ta</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-label">Qolgan harflar</div>
                    <div className="stat-value">{28 - progress.masteredLetters.length} ta</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-label">Streak</div>
                    <div className="stat-value">{progress.streakDays} kun</div>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 className="card-title" style={{ marginBottom: 10 }}>
                  Takrorlash kerak bo‘lgan (zaif) harflar
                </h3>
                {progress.weakLetters.length === 0 ? (
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
                    Hozircha xato qilingan harflar yo‘q. Har 3–4 kundagi nazorat testlarida natijalaringiz shu yerda ko‘rinadi.
                  </p>
                ) : (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {progress.weakLetters.map((slug) => {
                      const l = getLetterBySlug(slug);
                      if (!l) return null;
                      return (
                        <button
                          key={slug}
                          className="btn"
                          onClick={() => setActiveLetter(l)}
                        >
                          <span className="arabic" style={{ fontSize: 20 }}>
                            {l.isolated}
                          </span>
                          {l.nameUz}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="card">
                <h3 className="card-title" style={{ marginBottom: 8 }}>
                  Oflayn Media Paket (Audio + Rasmlar + Videolar)
                </h3>
                <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  Barcha 28 ta harfning MP3 audiolari, harakatlar, misol so'zlar, WebP chizmalar va siqilgan MP4 videolari bitta arxivda.
                </p>
                <a
                  href="media/alif-ustoz-media.zip"
                  download
                  className="btn btn-primary"
                  style={{ textDecoration: 'none' }}
                >
                  <Download size={16} /> alif-ustoz-media.zip yuklab olish
                </a>
              </div>
            </div>
          )}
        </section>

        <AiTutorChat statsContext={statsContext} />
      </main>
    </div>
  );
}

export default App;
