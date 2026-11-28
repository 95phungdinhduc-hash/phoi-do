/**
 * Giao diện màu theo lựa chọn "Phối đồ cho ai": Nữ = hồng, Nam = xanh dương,
 * Cả nam & nữ = tím hồng. Màu cụ thể nằm trong index.css (thuộc tính data-theme).
 */
import type { Gender } from '../engine'

/** Màu nền (sáng, tối) cho thanh trạng thái điện thoại — khớp --color-paper / --color-night. */
const BAR_COLOR: Record<Gender, [light: string, dark: string]> = {
  all: ['#fbf8f6', '#0d0a12'],
  female: ['#fdf7f9', '#110a0e'],
  male: ['#f6f9fc', '#080c14'],
}

export const THEME_NAME: Record<Gender, string> = { female: 'Hồng', male: 'Xanh dương', all: 'Tím hồng' }

export function applyTheme(gender: Gender | null | undefined) {
  const g: Gender = gender ?? 'all'
  try {
    document.documentElement.dataset.theme = g
    const [light, dark] = BAR_COLOR[g]
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
      m.content = m.media.includes('dark') ? dark : light
    })
  } catch {
    // Không có document (ví dụ khi chạy test) thì bỏ qua.
  }
}
