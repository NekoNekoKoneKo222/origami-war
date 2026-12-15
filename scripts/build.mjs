import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const require = createRequire(import.meta.url);

function resolveTscBin() {
  const candidates = [
    path.join(rootDir, 'node_modules', '.bin', process.platform === 'win32' ? 'tsc.cmd' : 'tsc'),
    ...(process.env.NODE_PATH
      ? process.env.NODE_PATH.split(path.delimiter).map((dir) => path.join(dir, '.bin', 'tsc'))
      : []),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return 'tsc';
}

function resolveEsbuild() {
  try {
    return require('esbuild');
  } catch {
    if (process.env.NODE_PATH) {
      for (const dir of process.env.NODE_PATH.split(path.delimiter)) {
        const candidate = path.join(dir, 'esbuild');
        if (fs.existsSync(candidate)) {
          return require(candidate);
        }
      }
    }
    throw new Error('esbuild not found. Run `npm install` first.');
  }
}

async function build() {
  fs.mkdirSync(distDir, { recursive: true });
  // Remove only obsolete generated copies after successful bundle build below.

  // 1. Type-check TypeScript sources
  const tscBin = resolveTscBin();
  console.log('[build] Running TypeScript type-check...');
  execFileSync(tscBin, ['--noEmit', '-p', path.join(rootDir, 'tsconfig.json')], {
    cwd: rootDir,
    stdio: 'inherit',
  });

  // Server simulation (Node-compatible shared code)
  execFileSync(tscBin, ['--target','ES2022','--module','commonjs','--outDir','server/compiled','--skipLibCheck','--esModuleInterop','--lib','ES2022,DOM','server/entry.ts'], {cwd:rootDir,stdio:'inherit'});

  // 2. Bundle src/main.ts -> dist/bundle.js
  console.log('[build] Bundling src/main.ts -> dist/bundle.js...');
  const esbuild = resolveEsbuild();
  const nodePaths = [
    path.join(rootDir, 'node_modules'),
    ...(process.env.NODE_PATH ? process.env.NODE_PATH.split(path.delimiter) : []),
  ].filter(Boolean);

  await esbuild.build({
    entryPoints: [path.join(rootDir, 'src', 'main.ts')],
    bundle: true,
    format: 'esm',
    target: 'es2022',
    sourcemap: false,
    minify: true,
    outfile: path.join(distDir, 'bundle.js'),
    external: [],
    nodePaths,
  });

  fs.rmSync(path.join(distDir,'modules'),{recursive:true,force:true});
  // 3. Assemble standalone static site inside dist/ for Render / static hosts
  console.log('[build] Copying static assets into dist/...');
  fs.copyFileSync(path.join(rootDir, 'styles.css'), path.join(distDir, 'styles.css'));
  fs.copyFileSync(path.join(rootDir, 'touch-zoom.js'), path.join(distDir, 'touch-zoom.js'));

  const assetsSrc = path.join(rootDir, 'assets');
  const assetsDest = path.join(distDir, 'assets');
  if (fs.existsSync(assetsDest)) {
    fs.rmSync(assetsDest, { recursive: true, force: true });
  }
  fs.cpSync(assetsSrc, assetsDest, { recursive: true });

  // Rewrite dist/index.html to load ./bundle.js and use localStorage cleanly on standalone hosts
  const rawHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const standaloneHtml = rawHtml
    .replace(/<script\s+src="https:\/\/www\.gstatic\.com\/pillowfort\/storage\/v1\.js"[^>]*><\/script>/g, '')
    .replace('src="dist/bundle.js"', 'src="bundle.js"');
  fs.writeFileSync(path.join(distDir, 'index.html'), standaloneHtml, 'utf8');

  console.log('[build] Done! Static site ready in ./dist');
}

build().catch((err) => {
  console.error('[build] Failed:', err);
  process.exit(1);
});
