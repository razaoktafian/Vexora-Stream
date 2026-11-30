/**
 * Prepare Standalone Embedded Runtime for Tauri (Native Rust Installer)
 * Bundles:
 *  - Portable node.exe
 *  - server/ (EXCLUDING server/data/ so zero personal API keys or local session files leak!)
 *  - client/ (Studio UI, OBS Overlays, OBS Custom Dock)
 *  - Lean production-only node_modules (cors, express, socket.io, tiktok-live-connector, ws)
 *  - package.json (synced version)
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const RUNTIME_DIR = path.join(ROOT_DIR, 'src-tauri', 'runtime');
const rootPkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));

console.log(`\n[Tauri Runtime] Menyiapkan embedded runtime mandiri untuk Vexora Stream v${rootPkg.version}...`);

// Pastikan folder runtime bersih untuk file kode (pertahankan node_modules jika sudah ada agar cepat)
fs.mkdirSync(RUNTIME_DIR, { recursive: true });

for (const sub of ['server', 'client']) {
  const targetSub = path.join(RUNTIME_DIR, sub);
  if (fs.existsSync(targetSub)) {
    fs.rmSync(targetSub, { recursive: true, force: true });
  }
}

// 1. Salin binary node.exe dari host ke src-tauri/runtime/node.exe
const nodeBinarySource = process.execPath;
const nodeBinaryDest = path.join(RUNTIME_DIR, 'node.exe');
if (!fs.existsSync(nodeBinaryDest) || fs.statSync(nodeBinaryDest).size !== fs.statSync(nodeBinarySource).size) {
  console.log(`[Tauri Runtime] Menyalin portable Node runtime dari: ${nodeBinarySource}`);
  fs.copyFileSync(nodeBinarySource, nodeBinaryDest);
}

// 2. Salin server/ TANPA server/data/ (aman 100% dari kebocoran EulerStream API Key pribadi)
function copyDirFiltered(src, dest, filterFn) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (filterFn && !filterFn(srcPath, entry)) continue;
    if (entry.isDirectory()) {
      copyDirFiltered(srcPath, destPath, filterFn);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

copyDirFiltered(
  path.join(ROOT_DIR, 'server'),
  path.join(RUNTIME_DIR, 'server'),
  (srcPath, entry) => {
    // Jangan pernah menyalin folder server/data (berisi API key lokal & cache sesi)
    if (entry.isDirectory() && entry.name === 'data') return false;
    return true;
  }
);
// Buat folder server/data kosong sebagai fallback aman
fs.mkdirSync(path.join(RUNTIME_DIR, 'server', 'data'), { recursive: true });

// 3. Salin client/ (index.html, overlay.html, dock.html, dist-assets, src)
copyDirFiltered(
  path.join(ROOT_DIR, 'client'),
  path.join(RUNTIME_DIR, 'client')
);

// 4. Tulis package.json minimal khusus production runtime (5 dependencies ringan)
const runtimePkg = {
  name: rootPkg.name,
  version: rootPkg.version,
  description: rootPkg.description,
  main: 'server/index.js',
  type: 'commonjs',
  dependencies: rootPkg.dependencies
};
fs.writeFileSync(path.join(RUNTIME_DIR, 'package.json'), JSON.stringify(runtimePkg, null, 2), 'utf8');

// 5. Instal khusus production dependencies di src-tauri/runtime/node_modules
console.log('[Tauri Runtime] Memastikan 5 production dependencies terpasang di runtime/node_modules...');
execSync('npm install --omit=dev --no-audit --no-fund', {
  cwd: RUNTIME_DIR,
  stdio: 'inherit'
});

console.log(`[Tauri Runtime] Embedded runtime v${rootPkg.version} siap dipaketkan ke Native Rust Installer!\n`);

