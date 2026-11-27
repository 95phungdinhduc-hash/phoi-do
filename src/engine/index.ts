/**
 * Bộ máy phối đồ — module độc lập với giao diện.
 *
 * Giao diện chỉ gọi qua `OutfitEngine`. Hiện có `ruleEngine` (phối theo luật màu,
 * chạy hoàn toàn trên máy người dùng). Sau này có thể thêm `aiEngine` gọi tới
 * Vercel Serverless Function `/api/ai-outfits` (xem README, mục "Thêm AI sau này")
 * mà không phải sửa phần giao diện.
 */
import { generateOutfits } from './generate'
import type { MixRequest, Outfit, WardrobeItem } from './types'

export interface OutfitEngine {
  id: string
  label: string
  mix(items: WardrobeItem[], request: MixRequest): Promise<Outfit[]>
}

export const ruleEngine: OutfitEngine = {
  id: 'rules',
  label: 'Phối theo luật màu',
  mix: async (items, request) => generateOutfits(items, request),
}

export * from './catalog'
export * from './colors'
export * from './types'
export * from './kinds'
export { checkWardrobe, filterByGender, generateOutfits, outfitSignature } from './generate'
export { parseItem, parseList, guessCategory, guessColor, guessSeason, guessStyles } from './parse'
export type { ParsedItem } from './parse'
export { stripDiacritics } from './parse'
