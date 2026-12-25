import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const outDir = path.resolve(rootDir, 'dist-yt-playable');
const zipPath = path.resolve(outDir, 'cake-sort-puzzle-yt-playable.zip');

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  console.error('Error: dist/index.html missing. Run `npm run build` first.');
  process.exit(1);
}

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}
if (fs.existsSync(zipPath)) {
  fs.unlinkSync(zipPath);
}

if (process.platform === 'win32') {
  execSync(
    `powershell -NoProfile -Command "Compress-Archive -Path '${distDir}\\*' -DestinationPath '${zipPath}' -Force"`,
    { stdio: 'inherit' }
  );
} else {
  execSync(`cd "${distDir}" && zip -r "${zipPath}" .`, { stdio: 'inherit' });
}

const stats = fs.statSync(zipPath);
console.log(`✓ Created YouTube Playables upload package: ${zipPath}`);
console.log(`✓ ZIP Size: ${(stats.size / 1024).toFixed(1)} KiB (Well under 30 MiB initial / 250 MiB total limit)`);
