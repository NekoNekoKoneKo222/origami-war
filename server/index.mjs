import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { WebSocketServer } from 'ws';
import { RoomManager } from './roomManager.mjs';
import { parseRuleServerSide, generateRulesServerSide } from './gemini.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 3000);

const app = express();
app.use(express.json({ limit: '64kb' }));

// Health check endpoint for Render & load balancers
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Server-side rule parser & validator (uses GEMINI_API_KEY if set, else local Japanese NLP)
app.post('/api/rules/parse', async (req, res) => {
  try {
    const text = String(req.body?.text ?? '');
    const existing = Array.isArray(req.body?.existing) ? req.body.existing : [];
    const result = await parseRuleServerSide(text, existing);
    res.json(result);
  } catch {
    res.status(500).json({ valid: false, reason: 'サーバー側ルール審査中にエラーが発生しました。' });
  }
});

// Server-side balanced AI rule generator
app.post('/api/rules/generate', async (req, res) => {
  try {
    const authorName = String(req.body?.authorName ?? 'AI マスター').slice(0, 16);
    const rules = await generateRulesServerSide(authorName);
    res.json({ rules });
  } catch {
    res.status(500).json({ rules: [] });
  }
});

// Serve frontend static assets from the same web service
import fs from 'node:fs';
app.use('/dist', express.static(path.join(ROOT_DIR, 'dist')));
app.use('/assets', express.static(path.join(ROOT_DIR, 'assets')));
app.get('/', (_req, res) => {
  const html = fs
    .readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8')
    .replace('</head>', '<script>window.__NR_SERVER__=true;</script></head>');
  res.type('html').send(html);
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
const roomManager = new RoomManager();

wss.on('connection', (ws) => {
  let attachedRoom = null;
  let attachedPlayerId = null;

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(String(data));
      if (msg.type === 'join') {
        const res = roomManager.attachClient(ws, msg);
        attachedRoom = res.room;
        attachedPlayerId = res.playerId;
      } else if (attachedRoom && attachedPlayerId) {
        roomManager.handleMessage(attachedRoom, attachedPlayerId, msg);
      }
    } catch {
      // Ignore malformed client message
    }
  });

  ws.on('close', () => {
    if (attachedRoom && attachedPlayerId) {
      roomManager.detachClient(attachedRoom, attachedPlayerId);
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[NO RULES] Server listening on http://0.0.0.0:${PORT}`);
});
