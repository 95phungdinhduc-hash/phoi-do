/**
 * Chấm điểm một bộ đồ: phối màu (45%), hợp dịp (35%), hợp thời tiết (20%).
 */
import type { Occasion, Season, Style, Weather } from './catalog'
import { analyzeColors, type ColorAnalysis } from './colors'
import type { OutfitParts, ScoreBreakdown, WardrobeItem } from './types'

/** Mức độ hợp của từng phong cách với từng dịp (0–1). */
export const STYLE_AFFINITY: Record<Occasion, Record<Style, number>> = {
  work: { office: 1, elegant: 0.8, basic: 0.7, cute: 0.35, street: 0.2, sport: 0 },
  casual: { street: 1, basic: 0.9, cute: 0.9, sport: 0.6, elegant: 0.5, office: 0.4 },
  date: { elegant: 1, cute: 1, basic: 0.7, street: 0.5, office: 0.4, sport: 0.1 },
  party: { elegant: 1, street: 0.6, cute: 0.6, office: 0.4, basic: 0.4, sport: 0 },
  sport: { sport: 1, basic: 0.5, street: 0.4, cute: 0.2, office: 0, elegant: 0 },
  home: { basic: 1, sport: 0.8, cute: 0.8, street: 0.5, office: 0.1, elegant: 0.1 },
}

/** Món mặc theo mùa X có hợp thời tiết Y không (0–1). 0 = không nên mặc. */
export const SEASON_FIT: Record<Season, Record<Weather, number>> = {
  all: { hot: 1, cool: 1, cold: 1 },
  hot: { hot: 1, cool: 0.6, cold: 0.2 },
  cool: { hot: 0.25, cool: 1, cold: 0.7 },
  cold: { hot: 0, cool: 0.5, cold: 1 },
}

export function styleFit(item: WardrobeItem, occasion: Occasion): number {
  if (item.styles.length === 0) return 0.5
  return Math.max(...item.styles.map((s) => STYLE_AFFINITY[occasion][s]))
}

export function seasonFit(item: WardrobeItem, weather: Weather): number {
  return SEASON_FIT[item.season][weather]
}

/** Thứ tự hiển thị các món trong thẻ bộ đồ. */
export const DISPLAY_ORDER = ['outerwear', 'top', 'bottom', 'dress', 'shoes', 'bag', 'jewelry', 'accessory'] as const
/** Thứ tự "quan trọng" khi xét màu: món chính trước, phụ kiện sau. */
export const COLOR_ORDER = ['top', 'bottom', 'dress', 'outerwear', 'shoes', 'bag', 'accessory', 'jewelry'] as const

export function partsToItems(parts: OutfitParts): WardrobeItem[] {
  return DISPLAY_ORDER.map((k) => parts[k]).filter((x): x is WardrobeItem => !!x)
}

const isExtra = (key: keyof OutfitParts) => key === 'bag' || key === 'accessory' || key === 'jewelry'

/**
 * Luật hoạ tiết: một món có hoạ tiết làm điểm nhấn là đẹp; từ hai món trở lên dễ rối mắt.
 * Trả về số điểm cộng/trừ vào điểm màu.
 */
export function patternAdjustment(items: WardrobeItem[]): number {
  const patterned = items.filter((i) => i.pattern && i.pattern !== 'solid')
  if (patterned.length === 0) return 0
  if (patterned.length === 1) return 4
  if (patterned.length === 2) return -10
  return -22
}

export interface OutfitEvaluation {
  score: ScoreBreakdown
  colors: ColorAnalysis
}

export function evaluateOutfit(parts: OutfitParts, occasion: Occasion, weather: Weather): OutfitEvaluation {
  const colorsOf = (keys: readonly (keyof OutfitParts)[]) =>
    keys.map((k) => parts[k]?.color).filter((x) => x !== undefined)
  const base = colorsOf(['top', 'bottom', 'dress'])
  const colors = analyzeColors(colorsOf(COLOR_ORDER), {
    pool: [...base, ...colorsOf(['outerwear', 'shoes'])],
    baseCount: base.length,
  })

  let styleSum = 0
  let weatherSum = 0
  let weightSum = 0
  let minFit = 1
  for (const key of DISPLAY_ORDER) {
    const item = parts[key]
    if (!item) continue
    const w = isExtra(key) ? 0.5 : 1
    let fit = seasonFit(item, weather)
    // Áo mỏng mặc bên trong áo khoác thì vẫn ổn khi trời mát/lạnh.
    if (parts.outerwear && (key === 'top' || key === 'dress') && weather !== 'hot') {
      fit = Math.max(fit, weather === 'cool' ? 0.9 : 0.7)
    }
    styleSum += styleFit(item, occasion) * w
    weatherSum += fit * w
    if (!isExtra(key)) minFit = Math.min(minFit, fit)
    weightSum += w
  }

  const style = weightSum ? (styleSum / weightSum) * 100 : 0
  // Một món sai thời tiết (áo len giữa trời nóng) là hỏng cả bộ → trộn trung bình với món tệ nhất.
  let weatherScore = weightSum ? ((weatherSum / weightSum) * 0.5 + minFit * 0.5) * 100 : 0
  if (weather === 'cold' && !parts.outerwear) weatherScore -= 15
  if (weather === 'cool' && parts.outerwear) weatherScore += 5
  weatherScore = Math.max(0, Math.min(100, weatherScore))

  const colorScore = Math.max(0, Math.min(100, colors.score + patternAdjustment(partsToItems(parts))))
  const total = 0.45 * colorScore + 0.35 * style + 0.2 * weatherScore
  return {
    colors,
    score: {
      total: Math.round(total),
      color: Math.round(colorScore),
      style: Math.round(style),
      weather: Math.round(weatherScore),
    },
  }
}
