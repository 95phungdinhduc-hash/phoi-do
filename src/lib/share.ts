import {
  CATEGORY_LABEL,
  COLORS,
  OCCASION_LABEL,
  WEATHER_LABEL,
  type Occasion,
  type Weather,
} from '../engine'
import type { SavedItem } from './types'

export interface ShareableOutfit {
  items: SavedItem[]
  score: number
  explanation: string
  occasion?: Occasion
  weather?: Weather
}

export function outfitShareText(o: ShareableOutfit): string {
  const context =
    o.occasion && o.weather ? ` (${OCCASION_LABEL[o.occasion]} · trời ${WEATHER_LABEL[o.weather].toLowerCase()})` : ''
  const lines = [
    `👗 Bộ phối của mình${context} — ${o.score} điểm`,
    ...o.items.map((i) => `• ${CATEGORY_LABEL[i.category]}: ${i.name} (${COLORS[i.color].label})`),
    `💡 ${o.explanation}`,
    '',
    `Phối đồ miễn phí tại: ${window.location.origin}`,
  ]
  return lines.join('\n')
}

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed'

/** Chia sẻ bằng Web Share API; nếu máy không hỗ trợ thì sao chép vào bộ nhớ tạm. */
export async function shareText(title: string, text: string): Promise<ShareResult> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text })
      return 'shared'
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled'
      // lỗi khác → thử sao chép
    }
  }
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    // Dự phòng cho trình duyệt cũ
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      return ok ? 'copied' : 'failed'
    } catch {
      return 'failed'
    }
  }
}
