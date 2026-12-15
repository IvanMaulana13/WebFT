const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const standaloneDir = path.join(rootDir, '.next', 'standalone');

if (fs.existsSync(standaloneDir)) {
  console.log('[postbuild] Menyiapkan asset untuk Next.js standalone build...');

  // 1. Salin folder public ke .next/standalone/public
  const sourcePublic = path.join(rootDir, 'public');
  const targetPublic = path.join(standaloneDir, 'public');
  if (fs.existsSync(sourcePublic)) {
    fs.cpSync(sourcePublic, targetPublic, { recursive: true });
    console.log('[postbuild] ✓ public -> .next/standalone/public');
  }

  // 2. Salin folder .next/static ke .next/standalone/.next/static
  const sourceStatic = path.join(rootDir, '.next', 'static');
  const targetStatic = path.join(standaloneDir, '.next', 'static');
  if (fs.existsSync(sourceStatic)) {
    fs.mkdirSync(path.dirname(targetStatic), { recursive: true });
    fs.cpSync(sourceStatic, targetStatic, { recursive: true });
    console.log('[postbuild] ✓ .next/static -> .next/standalone/.next/static');
  }

  console.log('[postbuild] Asset standalone siap untuk deployment aaPanel / Docker!');
} else {
  console.log('[postbuild] Folder .next/standalone tidak ditemukan, lewati penyalinan asset.');
}
