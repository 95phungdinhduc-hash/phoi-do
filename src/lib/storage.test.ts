import { describe, expect, it } from 'vitest'
import { sanitizeItem } from './storage'

const base = { id: 'a1', color: 'gold', styles: ['elegant'], season: 'all', createdAt: 1 }

describe('chuyển món trang sức cũ sang loại Trang sức', () => {
  it('món phụ kiện có kiểu trang sức → Trang sức, giữ nguyên kiểu', () => {
    expect(sanitizeItem({ ...base, name: 'Dây chuyền', category: 'accessory', kind: 'necklace' })).toMatchObject({
      category: 'jewelry',
      kind: 'necklace',
    })
  })

  it('món phụ kiện chưa có kiểu nhưng tên là trang sức → Trang sức', () => {
    expect(sanitizeItem({ ...base, name: 'Bông tai ngọc trai', category: 'accessory' })?.category).toBe('jewelry')
  })

  it('phụ kiện thật (mũ, đồng hồ) giữ nguyên', () => {
    expect(sanitizeItem({ ...base, name: 'Đồng hồ bạc', category: 'accessory', kind: 'watch' })).toMatchObject({
      category: 'accessory',
      kind: 'watch',
    })
    expect(sanitizeItem({ ...base, name: 'Mũ lưỡi trai', category: 'accessory' })?.category).toBe('accessory')
  })
})
