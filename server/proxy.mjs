import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const CACHE_FILE = path.join(__dirname, 'ai-cache.json');
const LETTERS_FILE = path.join(ROOT, 'src', 'data', 'letters.json');

const letters = JSON.parse(fs.readFileSync(LETTERS_FILE, 'utf-8'));
let aiCache = fs.existsSync(CACHE_FILE)
  ? JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8'))
  : [];

function saveCache() {
  fs.writeFileSync(CACHE_FILE, JSON.stringify(aiCache, null, 2), 'utf-8');
}

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/['"`ʻ’.,!?]/g, '')
    .trim();
}

function searchRamKnowledge(query) {
  const q = normalize(query);
  if (!q) return null;

  for (const entry of aiCache) {
    const cq = normalize(entry.question);
    if (cq === q || (q.length > 4 && (cq.includes(q) || q.includes(cq)))) {
      return { source: 'learned-cache', answer: entry.answer };
    }
  }

  const tokens = q.split(/\s+/);
  const matched = letters.find((l) => {
    const shortName = normalize(l.nameUz.split('(')[0]);
    return (
      tokens.includes(shortName) ||
      tokens.includes(normalize(l.slug)) ||
      query.includes(l.isolated)
    );
  });

  if (matched) {
    const joinText =
      matched.joining === 'right-only'
        ? "Bu 'qaysar' harf — faqat o'ng tomondan ulanadi, chap tomonga ulanmaydi."
        : 'Ikki tomondan (ham o‘ngdan, ham chapdan) ulanadi.';
    const thickText =
      matched.thickness === 'tafxim'
        ? "Yo'g'on (tafxim) harf — og'iz ichi to'lib, chuqur aytiladi."
        : 'Ingichka (tarqiq) harf — yengil va yumshoq aytiladi.';

    return {
      source: 'ram-knowledge',
      answer:
        `${matched.nameUz} (${matched.isolated}) — tovushi: ${matched.soundUz}\n\n` +
        `• 4 xil shakli: Alohida ${matched.isolated} | Boshida ${matched.initial} | O'rtasida ${matched.medial} | Oxirida ${matched.final}\n` +
        `• Ulanishi: ${joinText}\n` +
        `• Talaffuz turi: ${thickText} (${matched.sunMoon === 'shamsiyya' ? 'Shamsiyya' : 'Qamariyya'})\n` +
        `• Maxraji: ${matched.makhrajUz}\n` +
        `• Yozilishi: ${matched.writingGuide.linePosition}. ${matched.writingGuide.dots}. ${matched.writingGuide.direction}\n` +
        `• Farqi: ${matched.similarDiff}`,
    };
  }

  if (q.includes('qaysar') || q.includes('ulanmay')) {
    return {
      source: 'ram-knowledge',
      answer:
        "Arab tilida 6 ta 'qaysar' harf bor, ular o'zidan keyingi (chapdagi) harfga ulanmaydi: ا (Alif), د (Dal), ذ (Zal), ر (Ra), ز (Zay), و (Vov).",
    };
  }
  if (q.includes('yog') || q.includes('tafxim') || q.includes('qalin')) {
    return {
      source: 'ram-knowledge',
      answer:
        "Arab tilida doim yo'g'on (tafxim) o'qiladigan 7 ta harf bor: خ, ص, ض, غ, ط, ق, ظ.",
    };
  }
  if (q.includes('shams') || q.includes('qamar')) {
    return {
      source: 'ram-knowledge',
      answer:
        "Shamsiyya harflari oldidan ال artikli kelsa, 'L' o'qilmaydi va harf ikkilanadi (ash-shams). Qamariyya harflarida esa 'L' aniq o'qiladi (al-qamar).",
    };
  }

  return null;
}

async function askGroq(question, apiKey, statsContext) {
  const systemPrompt =
    "Sen arab tilini noldan o'rgatuvchi samimiy va aniq shaxsiy ustozsan (Alif Ustoz). " +
    "Faqat o'zbek tilida, sodda, tizimli va qisqa tushuntir. " +
    "Foydalanuvchining joriy o'qish holati: " +
    (statsContext || 'Boshlangich bosqich');

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: question },
      ],
      temperature: 0.4,
      max_tokens: 500,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq HTTP ${res.status}: ${errText}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.zip': 'application/zip',
};

function serveStatic(req, res, filePath) {
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) return false;
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || 'application/octet-stream';
  const stat = fs.statSync(filePath);

  if (ext === '.mp4' && req.headers.range) {
    const [startStr, endStr] = req.headers.range.replace(/bytes=/, '').split('-');
    const start = parseInt(startStr, 10);
    const end = endStr ? parseInt(endStr, 10) : stat.size - 1;
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': contentType,
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return true;
  }

  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': stat.size,
  });
  fs.createReadStream(filePath).pipe(res);
  return true;
}

const PORT = 5173;
const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'GET' && urlPath === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, lettersInRam: letters.length, cachedAnswersInRam: aiCache.length }));
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/ask') {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', async () => {
      try {
        const { question, apiKey, statsContext } = JSON.parse(body || '{}');
        if (!question) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Savol kiritilmadi' }));
          return;
        }

        if (apiKey && apiKey.trim()) {
          try {
            const answer = await askGroq(question, apiKey.trim(), statsContext);
            if (answer) {
              aiCache.unshift({ question, answer, createdAt: new Date().toISOString() });
              if (aiCache.length > 300) aiCache = aiCache.slice(0, 300);
              saveCache();
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ answer, source: 'groq-api' }));
              return;
            }
          } catch (err) {
            const fallback = searchRamKnowledge(question);
            const fallbackMsg = fallback
              ? fallback.answer + "\n\n(Eslatma: Groq API limiti yoki ulanish xatosi sababli mahalliy RAM ustoz javob berdi)"
              : "Groq API hozir javob bermadi. Harf nomini yozsangiz, mahalliy RAM bazamdan tushuntirib beraman.";
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ answer: fallbackMsg, source: fallback ? fallback.source : 'ram-fallback', groqError: err.message }));
            return;
          }
        }

        const ramMatch = searchRamKnowledge(question);
        if (ramMatch) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(ramMatch));
          return;
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            source: 'ram-fallback',
            answer:
              "Hozir mahalliy RAM Ustoz rejimidasiz. Men 28 ta harf, shakllari, maxraji, qaysar harflar, yo'g'on harflar va shamsiyya/qamariyya qoidalari bo'yicha darhol javob bera olaman.",
          })
        );
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  // Static files: first check dist/, then public/, fallback to dist/index.html
  const safeRel = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  if (serveStatic(req, res, path.join(DIST_DIR, safeRel))) return;
  if (serveStatic(req, res, path.join(PUBLIC_DIR, safeRel))) return;
  if (serveStatic(req, res, path.join(DIST_DIR, 'index.html'))) return;

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Alif Ustoz unified server running at http://127.0.0.1:${PORT}`);
});
