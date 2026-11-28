import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { ToastProvider } from './components/Toast.tsx'
// Font tự lưu trữ (không gọi Google Fonts) — trình duyệt chỉ tải phần chữ Việt + Latin cần dùng.
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import '@fontsource-variable/playfair-display/wght.css'
import '@fontsource-variable/playfair-display/wght-italic.css'
import './index.css'
import { loadPrefs } from './lib/storage.ts'
import { applyTheme } from './lib/theme.ts'

// Đặt màu giao diện (hồng / xanh dương / tím) trước khi vẽ để không bị nháy màu.
applyTheme(loadPrefs().gender)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </StrictMode>,
)

// PWA: đăng ký service worker (chỉ ở bản build) để app mở được khi mạng yếu.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Không đăng ký được (trình duyệt chặn) thì app vẫn chạy bình thường khi có mạng.
    })
  })
}
