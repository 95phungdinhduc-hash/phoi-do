/// <reference types="vitest/config" />
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Liệt kê mọi file trong thư mục public/ để service worker lưu sẵn (precache). */
function listPublicFiles(dir: string, base = dir): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) return listPublicFiles(full, base)
    return ['/' + relative(base, full).split('\\').join('/')]
  })
}

/**
 * Plugin nhỏ: sau khi build, sinh ra dist/sw.js từ pwa/sw-template.js,
 * kèm danh sách file cần lưu sẵn để app mở được khi mạng yếu/mất mạng.
 */
function serviceWorker(): Plugin {
  return {
    name: 'phoi-do-service-worker',
    apply: 'build',
    generateBundle(_options, bundle) {
      const built = Object.keys(bundle)
        // Font được lưu dần khi dùng (đỡ tải cả bộ chữ Cyrillic… không cần thiết lúc cài).
        .filter((f) => !f.endsWith('.map') && f !== 'sw.js' && !/\.woff2?$/.test(f))
        .map((f) => '/' + f)
      // og.png chỉ dùng cho ảnh xem trước khi chia sẻ link → không cần lưu sẵn trong máy người dùng.
      const publicFiles = listPublicFiles('public').filter((f) => !f.startsWith('/.') && f !== '/og.png')
      const precache = Array.from(new Set(['/', ...built, ...publicFiles])).filter(
        (f) => f !== '/index.html',
      )
      const version = createHash('sha256').update(precache.join('|')).digest('hex').slice(0, 10)
      const source = readFileSync('pwa/sw-template.js', 'utf8')
        .replace('__PRECACHE__', JSON.stringify(precache))
        .replace('__VERSION__', version)
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serviceWorker()],
  test: {
    include: ['src/**/*.test.ts'],
  },
})
