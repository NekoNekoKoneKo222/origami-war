import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const stagingDir = path.join(rootDir, '.dist_staging');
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
  // Clean any leftover staging directory first
  if (fs.existsSync(stagingDir)) {
    fs.rmSync(stagingDir, { recursive: true, force: true });
  }
  fs.mkdirSync(stagingDir, { recursive: true });

  try {
    // 1. Type-check TypeScript sources (if this fails, dist/ is never touched)
    const tscBin = resolveTscBin();
    console.log('[build] Running TypeScript type-check...');
    execFileSync(tscBin, ['--noEmit', '-p', path.join(rootDir, 'tsconfig.json')], {
      cwd: rootDir,
      stdio: 'inherit',
    });

    execFileSync(tscBin, ['--target','ES2022','--module','commonjs','--outDir','server/compiled','--skipLibCheck','--esModuleInterop','--lib','ES2022,DOM','server/entry.ts'], {cwd:rootDir,stdio:'inherit'});

    // 2. Bundle src/main.ts -> staging/bundle.js
    console.log('[build] Bundling src/main.ts -> bundle.js...');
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
      outfile: path.join(stagingDir, 'bundle.js'),
      external: [],
      nodePaths,
    });

    // 3. Assemble standalone static site inside stagingDir
    console.log('[build] Copying static assets into staging...');
    fs.copyFileSync(path.join(rootDir, 'styles.css'), path.join(stagingDir, 'styles.css'));
    fs.copyFileSync(path.join(rootDir, 'touch-zoom.js'), path.join(stagingDir, 'touch-zoom.js'));

    const assetsSrc = path.join(rootDir, 'assets');
    const assetsDest = path.join(stagingDir, 'assets');
    fs.cpSync(assetsSrc, assetsDest, { recursive: true });

    // Rewrite standalone index.html to load ./bundle.js cleanly outside Pillowfort
    const rawHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
    const standaloneHtml = rawHtml
      .replace(/<script\s+src="https:\/\/www\.gstatic\.com\/pillowfort\/storage\/v1\.js"[^>]*><\/script>\s*/g, '')
      .replace('src="dist/bundle.js', 'src="bundle.js');
    fs.writeFileSync(path.join(stagingDir, 'index.html'), standaloneHtml, 'utf8');

    // 4. Atomically replace dist/ so stale legacy files are never left behind
    if (fs.existsSync(distDir)) {
      fs.rmSync(distDir, { recursive: true, force: true });
    }
    fs.renameSync(stagingDir, distDir);

    console.log('[build] Done! Clean MYTHIC ARMS v1.3.0 build ready in ./dist');
  } catch (err) {
    // Clean staging on failure and never publish incomplete artifacts
    if (fs.existsSync(stagingDir)) {
      fs.rmSync(stagingDir, { recursive: true, force: true });
    }
    throw err;
  }
}

build().catch((err) => {
  console.error('[build] Failed:', err);
  process.exit(1);
});
