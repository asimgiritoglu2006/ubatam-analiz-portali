// vite build sonrası dist/assets klasörünü proje köküne kopyalar (Windows, Mac ve Linux'ta çalışır)
import { rmSync, cpSync, existsSync } from 'node:fs';

if (!existsSync('dist/assets')) {
  console.error('[HATA] dist/assets bulunamadi, derleme basarisiz olmus olabilir.');
  process.exit(1);
}
rmSync('assets', { recursive: true, force: true });
cpSync('dist/assets', 'assets', { recursive: true });
console.log('[TAMAM] assets klasoru guncellendi.');
