import http from 'node:http';
import online from '../server/online.cjs';
import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const port = Number(process.env.PORT || 4180);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
};

// Precompress the large browser bundle once at boot, not during a battle.
const compressed = new Map();
for (const name of ['bundle.js','styles.css','index.html','assets/vendor/three/build/three.module.js','assets/vendor/three/build/three.core.js','assets/vendor/three/examples/jsm/loaders/GLTFLoader.js','assets/vendor/three/examples/jsm/utils/BufferGeometryUtils.js','assets/vendor/three/examples/jsm/utils/SkeletonUtils.js']) {
  const file=path.join(distDir,name);
  if(fs.existsSync(file))compressed.set(file,gzipSync(fs.readFileSync(file),{level:6}));
}

const server = http.createServer((req, res) => {
  if (req.url === '/healthz') { res.writeHead(200); res.end('ok'); return; }
  const reqPath = (req.url || '/').split('?')[0];
  let filePath;
  try { filePath = path.join(distDir, reqPath === '/' ? 'index.html' : decodeURIComponent(reqPath)); } catch { res.writeHead(400); res.end('Bad request'); return; }

  if (!filePath.startsWith(distDir + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const zipped=compressed.get(filePath);
  const acceptGzip=String(req.headers['accept-encoding']||'').split(',').some(v=>/^\s*gzip\s*(?:;\s*q=(?!0(?:\.0*)?\s*$)[0-9.]+)?\s*$/i.test(v));
  const encoded=zipped&&acceptGzip;
  const stat=fs.statSync(filePath);
  const etag='W/"'+stat.size.toString(16)+'-'+Math.floor(stat.mtimeMs).toString(16)+(encoded?'-gz':'')+'"';
  const headers={'Content-Type':MIME_TYPES[ext]||'application/octet-stream','ETag':etag,'Cache-Control':'no-cache'};
  if(zipped)headers.Vary='Accept-Encoding';
  if(req.headers['if-none-match']===etag){res.writeHead(304,headers);res.end();return;}
  if(encoded){headers['Content-Encoding']='gzip';headers['Content-Length']=zipped.length;res.writeHead(200,headers);res.end(req.method==='HEAD'?undefined:zipped);return;}
  headers['Content-Length']=stat.size;res.writeHead(200,headers);
  if(req.method==='HEAD'){res.end();return;}
  fs.createReadStream(filePath).pipe(res);
});

online.attach(server);
server.listen(port, '0.0.0.0', () => {
  console.log(`SOULVERSE BATTLE preview running at http://localhost:${port}`);
});
