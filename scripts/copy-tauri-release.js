const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
const targetBase = process.env.CARGO_TARGET_DIR || path.join(ROOT_DIR, 'src-tauri', 'target');
const nsisDir = path.join(targetBase, 'release', 'bundle', 'nsis');
const releaseDir = path.join(ROOT_DIR, 'release');

fs.mkdirSync(releaseDir, { recursive: true });

// Bersihkan installer versi lama & file artefak sementara (pertahankan file referensi user)
for (const entry of fs.readdirSync(releaseDir)) {
  const isOldSetup =
    (entry.startsWith('Vexora-Stream-Setup-') &&
      entry.endsWith('.exe') &&
      entry !== `Vexora-Stream-Setup-${pkg.version}.exe`) ||
    (entry.startsWith('Vexora Stream (Native Rust) Versi 1.1.') &&
      entry.endsWith('.exe') &&
      entry !== `Vexora Stream (Native Rust) Versi ${pkg.version}.exe`);
  const isTempMeta =
    entry === 'builder-debug.yml' ||
    entry === 'latest.yml' ||
    entry.endsWith('.blockmap');

  if (isOldSetup || isTempMeta) {
    try {
      fs.unlinkSync(path.join(releaseDir, entry));
    } catch (_) {}
  }
}

if (fs.existsSync(nsisDir)) {
  const files = fs
    .readdirSync(nsisDir)
    .filter((f) => f.endsWith('.exe'))
    .map((f) => ({ name: f, full: path.join(nsisDir, f), mtime: fs.statSync(path.join(nsisDir, f)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime);

  if (files.length > 0) {
    const dest = path.join(releaseDir, `Vexora-Stream-Setup-${pkg.version}.exe`);
    fs.copyFileSync(files[0].full, dest);
    console.log(`[Release] Installer Mandiri Native Rust tersalin: ${dest}`);
  }
}

const rawExe = path.join(targetBase, 'release', 'app.exe');
if (fs.existsSync(rawExe)) {
  const versionedExe = path.join(releaseDir, `Vexora Stream (Native Rust) Versi ${pkg.version}.exe`);
  fs.copyFileSync(rawExe, versionedExe);
  console.log(`[Release] Binary Native Rust tersalin: ${versionedExe}`);
  try {
    const plainExe = path.join(releaseDir, 'Vexora Stream (Native Rust).exe');
    fs.copyFileSync(rawExe, plainExe);
    console.log(`[Release] Binary utama tersalin: ${plainExe}`);
  } catch (err) {
    console.warn(`[Release] Peringatan gagal menyalin Vexora Stream (Native Rust).exe (mungkin sedang dibuka): ${err.message}`);
  }
}
