import type { Category, ColorId, Occasion, Weather } from '../engine'

/** Bản chụp gọn của một món khi lưu vào Yêu thích (vẫn hiển thị được dù món đã bị xoá khỏi tủ). */
export interface SavedItem {
  id: string
  name: string
  category: Category
  color: ColorId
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
}
