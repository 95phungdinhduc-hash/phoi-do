/**
 * Lưu dữ liệu vào localStorage của trình duyệt — dữ liệu chỉ nằm trên máy người dùng.
 * Mọi thao tác đều bọc try/catch: chế độ ẩn danh, bộ nhớ đầy hoặc trình duyệt chặn
 * localStorage sẽ không làm app bị lỗi.
 */
import {
  guessCategory,
  isCategory,
  isColorId,
  isGender,
  isKindId,
  isOccasion,
  isPattern,
  kindInfo,
  isSeason,
  isStyle,
  isWeather,
  type Category,
  type WardrobeItem,
} from '../engine'
import type { FavoriteOutfit, Prefs, SavedItem } from './types'

const KEYS = {
  items: 'phoido.wardrobe.v1',
  favorites: 'phoido.favorites.v1',
  prefs: 'phoido.prefs.v1',
} as const

function read(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function write(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null
const str = (x: unknown, max = 120) => (typeof x === 'string' ? x.trim().slice(0, max) : '')

/**
 * Bản 1.4 tách "Trang sức" khỏi "Phụ kiện". Món cũ lưu là phụ kiện nhưng thật ra là trang sức
 * (dây chuyền, bông tai, nhẫn…) được chuyển sang loại Trang sức.
 */
function migrateCategory(category: Category, kind: unknown, name: string): Category {
  if (category !== 'accessory') return category
  if (isKindId(kind)) return kindInfo(kind).category === 'jewelry' ? 'jewelry' : category
  return guessCategory(name) === 'jewelry' ? 'jewelry' : category
}

/** Kiểm tra & làm sạch một món đọc từ bộ nhớ hoặc file sao lưu. Trả về null nếu không hợp lệ. */
export function sanitizeItem(x: unknown): WardrobeItem | null {
  if (!isObj(x)) return null
  const id = str(x.id, 80)
  const name = str(x.name)
  if (!id || !name || !isCategory(x.category) || !isColorId(x.color)) return null
  const styles = Array.isArray(x.styles) ? x.styles.filter(isStyle) : []
  const category = migrateCategory(x.category, x.kind, name)
  return {
    id,
    name,
    category,
    color: x.color,
    styles: styles.length ? Array.from(new Set(styles)) : ['basic'],
    season: isSeason(x.season) ? x.season : 'all',
    createdAt: typeof x.createdAt === 'number' && Number.isFinite(x.createdAt) ? x.createdAt : Date.now(),
    ...(isKindId(x.kind) && kindInfo(x.kind).category === category ? { kind: x.kind } : {}),
    ...(isPattern(x.pattern) && x.pattern !== 'solid' ? { pattern: x.pattern } : {}),
  }
}

function sanitizeSavedItem(x: unknown): SavedItem | null {
  if (!isObj(x)) return null
  const id = str(x.id, 80)
  const name = str(x.name)
  if (!id || !name || !isCategory(x.category) || !isColorId(x.color)) return null
  const category = migrateCategory(x.category, x.kind, name)
  return {
    id,
    name,
    category,
    color: x.color,
    ...(isKindId(x.kind) && kindInfo(x.kind).category === category ? { kind: x.kind } : {}),
    ...(isPattern(x.pattern) && x.pattern !== 'solid' ? { pattern: x.pattern } : {}),
  }
}

export function sanitizeFavorite(x: unknown): FavoriteOutfit | null {
  if (!isObj(x)) return null
  const id = str(x.id, 80)
  const items = Array.isArray(x.items) ? x.items.map(sanitizeSavedItem).filter((i) => i !== null) : []
  if (!id || items.length === 0 || !isOccasion(x.occasion) || !isWeather(x.weather)) return null
  return {
    id,
    signature: str(x.signature, 2000) || items.map((i) => i.id).sort().join(','),
    savedAt: typeof x.savedAt === 'number' ? x.savedAt : Date.now(),
    occasion: x.occasion,
    weather: x.weather,
    score: typeof x.score === 'number' ? Math.max(0, Math.min(100, Math.round(x.score))) : 0,
    explanation: str(x.explanation, 400),
    items,
  }
}

function list<T>(raw: unknown, clean: (x: unknown) => T | null): T[] {
  return Array.isArray(raw) ? raw.map(clean).filter((x): x is T => x !== null) : []
}

export const loadItems = (): WardrobeItem[] => list(read(KEYS.items), sanitizeItem)
export const saveItems = (items: WardrobeItem[]) => write(KEYS.items, items)

export const loadFavorites = (): FavoriteOutfit[] => list(read(KEYS.favorites), sanitizeFavorite)
export const saveFavorites = (favs: FavoriteOutfit[]) => write(KEYS.favorites, favs)

export function loadPrefs(): Prefs {
  const raw = read(KEYS.prefs)
  return {
    occasion: isObj(raw) && isOccasion(raw.occasion) ? raw.occasion : 'casual',
    weather: isObj(raw) && isWeather(raw.weather) ? raw.weather : 'hot',
    gender: isObj(raw) && isGender(raw.gender) ? raw.gender : null,
  }
}
export const savePrefs = (prefs: Prefs) => write(KEYS.prefs, prefs)

export function newId(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  } catch {
    // bỏ qua, dùng cách dự phòng bên dưới
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
}
