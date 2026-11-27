/** Xuất / nhập tủ đồ dạng file JSON để sao lưu hoặc chuyển sang máy khác. */
import type { WardrobeItem } from '../engine'
import { sanitizeFavorite, sanitizeItem } from './storage'
import type { FavoriteOutfit } from './types'

export interface BackupData {
  items: WardrobeItem[]
  favorites: FavoriteOutfit[]
}

export function downloadBackup(data: BackupData): void {
  const payload = {
    app: 'phoi-do',
    version: 1,
    exportedAt: new Date().toISOString(),
    items: data.items,
    favorites: data.favorites,
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const day = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = `tu-do-phoi-do-${day}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Đọc nội dung file sao lưu. Chấp nhận cả file chỉ là một mảng các món. */
export function parseBackup(text: string): BackupData | { error: string } {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { error: 'File không đúng định dạng JSON.' }
  }
  const itemsRaw = Array.isArray(raw) ? raw : (raw as { items?: unknown })?.items
  const favsRaw = Array.isArray(raw) ? [] : (raw as { favorites?: unknown })?.favorites
  if (!Array.isArray(itemsRaw)) return { error: 'Không tìm thấy danh sách món đồ trong file.' }
  const items = itemsRaw.map(sanitizeItem).filter((x) => x !== null)
  const favorites = Array.isArray(favsRaw) ? favsRaw.map(sanitizeFavorite).filter((x) => x !== null) : []
  if (items.length === 0 && favorites.length === 0) return { error: 'File không có món đồ hợp lệ nào.' }
  return { items, favorites }
}

export async function readFileText(file: File): Promise<string> {
  if (file.size > 5 * 1024 * 1024) throw new Error('File quá lớn (tối đa 5 MB).')
  return file.text()
}
