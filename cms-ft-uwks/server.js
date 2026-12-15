const path = require('path');
const fs = require('fs');

// 1. Pastikan environment dasar terkonfigurasi
process.env.NODE_ENV = process.env.NODE_ENV || 'production';
process.env.PORT = process.env.PORT || '3000';
process.env.HOSTNAME = process.env.HOSTNAME || '0.0.0.0';

const rootDir = __dirname;
const standaloneDir = path.join(rootDir, '.next', 'standalone');
const standaloneServer = path.join(standaloneDir, 'server.js');

if (fs.existsSync(standaloneServer)) {
  // 2. Self-healing: Pastikan folder static & public tersedia di folder standalone
  const standaloneStatic = path.join(standaloneDir, '.next', 'static');
  const sourceStatic = path.join(rootDir, '.next', 'static');
  if (fs.existsSync(sourceStatic) && !fs.existsSync(standaloneStatic)) {
    try {
      fs.mkdirSync(path.dirname(standaloneStatic), { recursive: true });
      fs.cpSync(sourceStatic, standaloneStatic, { recursive: true });
    } catch (e) {
      console.warn('[server.js] Gagal menyalin .next/static:', e.message);
    }
  }

  const standalonePublic = path.join(standaloneDir, 'public');
  const sourcePublic = path.join(rootDir, 'public');
  if (fs.existsSync(sourcePublic) && !fs.existsSync(standalonePublic)) {
    try {
      fs.cpSync(sourcePublic, standalonePublic, { recursive: true });
    } catch (e) {
      console.warn('[server.js] Gagal menyalin public:', e.message);
    }
  }

  console.log(`[server.js] Memulai Next.js standalone server di port ${process.env.PORT}...`);
  require(standaloneServer);
} else {
  // 3. Fallback jika belum dibuild standalone: jalankan CLI Next.js
  console.log('[server.js] Standalone server tidak ditemukan, menjalankan standard next start...');
  const { spawn } = require('child_process');
  const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const child = spawn(npx, ['next', 'start', '-p', process.env.PORT, '-H', process.env.HOSTNAME], {
    stdio: 'inherit',
    env: process.env,
  });
  child.on('exit', (code) => process.exit(code || 0));
}
