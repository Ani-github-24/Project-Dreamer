import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const apiDir = path.join(rootDir, 'src', 'app', 'api');
const backupApiDir = path.join(rootDir, '.tmp-api-backup');
const outDir = path.join(rootDir, 'out');
const nextCacheDir = path.join(rootDir, '.next');

function moveDirSafe(src, dest) {
  if (!fs.existsSync(src)) return false;
  if (fs.existsSync(dest)) {
    fs.rmSync(dest, { recursive: true, force: true });
  }
  fs.renameSync(src, dest);
  return true;
}

let movedApi = false;
let exitCode = 0;

try {
  // Static export (`output: 'export'`) cannot include Next.js Route Handlers.
  movedApi = moveDirSafe(apiDir, backupApiDir);

  const nextTypesDir = path.join(nextCacheDir, 'types');
  if (fs.existsSync(nextTypesDir)) {
    fs.rmSync(nextTypesDir, { recursive: true, force: true });
  }

  const env = {
    ...process.env,
    GITHUB_PAGES: 'true',
    GITHUB_PAGES_BASE_PATH:
      process.env.GITHUB_PAGES_BASE_PATH ?? '/Project-Dreamer',
  };

  const nextBin = path.join(rootDir, 'node_modules', 'next', 'dist', 'bin', 'next');
  const result = spawnSync(process.execPath, [nextBin, 'build'], {
    cwd: rootDir,
    env,
    stdio: 'inherit',
    shell: false,
  });

  if (result.status !== 0) {
    exitCode = result.status ?? 1;
  } else if (fs.existsSync(outDir)) {
    // Prevent GitHub Pages Jekyll from skipping _next/ assets
    fs.writeFileSync(path.join(outDir, '.nojekyll'), '');
    console.log('Static GitHub Pages build ready in ./out');
  }
} finally {
  if (movedApi) {
    moveDirSafe(backupApiDir, apiDir);
  }
}

if (exitCode !== 0) {
  process.exit(exitCode);
}
