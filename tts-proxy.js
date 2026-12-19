// Local dev only. On Vercel the same routes are served by api/tts.js and api/gemini.js.
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3001;
const ALLOWED_MODELS = ['gemini-3.8-flash', 'gemini-flash-lite-latest'];

function loadEnvKey() {
    if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
    try {
        const line = fs.readFileSync(path.join(__dirname, '.env'), 'utf8')
            .split(/\r?\n/).find(l => l.startsWith('GEMINI_API_KEY='));
        return line ? line.slice('GEMINI_API_KEY='.length).trim() : '';
    } catch (e) {
        return '';
    }
}

function cors(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function handleTts(parsed, res) {
    const text = parsed.query.q;
    const lang = /^[a-z]{2,3}$/.test(parsed.query.lang || '') ? parsed.query.lang : 'kn';
    if (!text) {
        res.writeHead(400);
        res.end('missing q param');
        return;
    }

    const ttsUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=${lang}&client=gtx&q=${encodeURIComponent(text.slice(0, 200))}`;
    https.get(ttsUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0', 'Referer': 'https://translate.google.com/' }
    }, (upstream) => {
        if (upstream.statusCode !== 200) {
            res.writeHead(upstream.statusCode);
            res.end();
            return;
        }
        res.writeHead(200, { 'Content-Type': 'audio/mpeg' });
        upstream.pipe(res);
    }).on('error', () => {
        res.writeHead(502);
        res.end();
    });
}

function handleGemini(req, res) {
    const key = loadEnvKey();
    if (!key) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: { message: 'GEMINI_API_KEY missing. Add it to .env' } }));
        return;
    }

    let raw = '';
    req.on('data', chunk => { raw += chunk; });
    req.on('end', () => {
        let payload;
        try { payload = JSON.parse(raw); } catch (e) { payload = null; }
        if (!payload || !ALLOWED_MODELS.includes(payload.model) || !payload.body) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: { message: 'Invalid request' } }));
            return;
        }

        const data = JSON.stringify(payload.body);
        const upstream = https.request({
            hostname: 'generativelanguage.googleapis.com',
            path: `/v1beta/models/${payload.model}:generateContent`,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(data),
                'x-goog-api-key': key
            }
        }, (up) => {
            res.writeHead(up.statusCode, { 'Content-Type': 'application/json' });
            up.pipe(res);
        });
        upstream.on('error', () => {
            res.writeHead(502, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: { message: 'Upstream request failed' } }));
        });
        upstream.end(data);
    });
}

http.createServer((req, res) => {
    const parsed = url.parse(req.url, true);
    cors(res);

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }
    if (parsed.pathname === '/api/tts' && req.method === 'GET') return handleTts(parsed, res);
    if (parsed.pathname === '/api/gemini' && req.method === 'POST') return handleGemini(req, res);

    res.writeHead(404);
    res.end();
}).listen(PORT, () => {
    console.log(`Local API proxy on http://localhost:${PORT} (/api/tts, /api/gemini)`);
});
