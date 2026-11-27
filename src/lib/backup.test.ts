import { describe, expect, it } from 'vitest'
import { sampleWardrobe } from '../data/sample'
import { parseBackup } from './backup'

describe('nhập file sao lưu JSON', () => {
  it('đọc lại đúng file đã xuất', () => {
    const items = sampleWardrobe(0)
    const file = JSON.stringify({ app: 'phoi-do', version: 1, items, favorites: [] })
    const result = parseBackup(file)
    expect('error' in result).toBe(false)
    if (!('error' in result)) expect(result.items).toEqual(items)
  })

  it('chấp nhận file chỉ là một mảng món đồ', () => {
    const result = parseBackup(JSON.stringify(sampleWardrobe(0).slice(0, 3)))
    expect('error' in result ? 0 : result.items.length).toBe(3)
  })

  it('bỏ qua món không hợp lệ, sửa trường thiếu', () => {
    const result = parseBackup(
      JSON.stringify({
        items: [
          { id: 'a', name: 'Áo trắng', category: 'top', color: 'white' },
          { id: 'b', name: 'Lạ', category: 'spaceship', color: 'white' },
          { id: 'c', name: '', category: 'top', color: 'white' },
          { id: 'd', name: 'Quần', category: 'bottom', color: 'tím-xanh' },
          'rác',
        ],
      }),
    )
    if ('error' in result) throw new Error(result.error)
    expect(result.items).toHaveLength(1)
    expect(result.items[0]).toMatchObject({ id: 'a', styles: ['basic'], season: 'all' })
  })

  it('báo lỗi rõ ràng khi file hỏng', () => {
    expect(parseBackup('{không phải json')).toEqual({ error: 'File không đúng định dạng JSON.' })
    expect(parseBackup('{"x":1}')).toHaveProperty('error')
    expect(parseBackup('{"items":[]}')).toHaveProperty('error')
  })
})
