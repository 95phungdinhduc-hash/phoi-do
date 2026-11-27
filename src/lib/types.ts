import type { Category, ColorId, Gender, KindId, Occasion, Pattern, Weather } from '../engine'

/** Bản chụp gọn của một món khi lưu vào Yêu thích (vẫn hiển thị được dù món đã bị xoá khỏi tủ). */
export interface SavedItem {
  id: string
  name: string
  category: Category
  color: ColorId
  kind?: KindId
  pattern?: Pattern
}

export interface FavoriteOutfit {
  id: string
  signature: string
  savedAt: number
  occasion: Occasion
  weather: Weather
  score: number
  explanation: string
  items: SavedItem[]
}

export interface Prefs {
  occasion: Occasion
  weather: Weather
  /** Phối đồ cho Nữ / Nam / Tất cả. null = chưa chọn (sẽ hỏi ở màn chào). */
  gender: Gender | null
}
