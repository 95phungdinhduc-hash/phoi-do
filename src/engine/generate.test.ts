import { describe, expect, it } from 'vitest'
import { sampleWardrobe } from '../data/sample'
import { checkWardrobe, generateOutfits } from './generate'
import type { WardrobeItem } from './types'

const wardrobe = sampleWardrobe(0)

function isValid(items: WardrobeItem[]) {
  const cats = items.map((i) => i.category)
  const hasBase = (cats.includes('top') && cats.includes('bottom')) || cats.includes('dress')
  const noMix = !(cats.includes('dress') && (cats.includes('top') || cats.includes('bottom')))
  return hasBase && noMix && cats.includes('shoes')
}

describe('kiểm tra tủ đồ', () => {
  it('tủ trống thì báo thiếu', () => {
    const r = checkWardrobe([])
    expect(r.ok).toBe(false)
    expect(r.missing).toHaveLength(2)
  })
  it('tủ đồ mẫu đủ để phối', () => {
    expect(checkWardrobe(wardrobe).ok).toBe(true)
  })
})

describe('sinh bộ đồ', () => {
  it('mỗi bộ hợp lệ và được sắp xếp theo điểm giảm dần', () => {
    const outfits = generateOutfits(wardrobe, { occasion: 'work', weather: 'cool', seed: 1 })
    expect(outfits.length).toBe(6)
    for (const o of outfits) {
      expect(isValid(o.items)).toBe(true)
      expect(o.explanation.length).toBeGreaterThan(10)
      expect(o.score.total).toBeGreaterThanOrEqual(0)
      expect(o.score.total).toBeLessThanOrEqual(100)
    }
    const scores = outfits.map((o) => o.score.total)
    expect(scores).toEqual([...scores].sort((a, b) => b - a))
  })

  it('không có hai bộ trùng nhau', () => {
    const outfits = generateOutfits(wardrobe, { occasion: 'casual', weather: 'hot', seed: 2 })
    const sigs = outfits.map((o) => o.signature)
    expect(new Set(sigs).size).toBe(sigs.length)
  })

  it('cùng seed cho cùng kết quả; "Phối lại" (seed khác + tránh bộ cũ) cho kết quả khác', () => {
    const a = generateOutfits(wardrobe, { occasion: 'date', weather: 'cool', seed: 42 })
    const b = generateOutfits(wardrobe, { occasion: 'date', weather: 'cool', seed: 42 })
    expect(a.map((o) => o.signature)).toEqual(b.map((o) => o.signature))
    const c = generateOutfits(wardrobe, {
      occasion: 'date',
      weather: 'cool',
      seed: 43,
      avoid: a.map((o) => o.signature),
    })
    expect(c.map((o) => o.signature)).not.toEqual(a.map((o) => o.signature))
  })

  it('trời nóng không mặc áo khoác; trời lạnh có áo khoác', () => {
    const hot = generateOutfits(wardrobe, { occasion: 'casual', weather: 'hot', seed: 3 })
    expect(hot.every((o) => !o.items.some((i) => i.category === 'outerwear'))).toBe(true)
    const cold = generateOutfits(wardrobe, { occasion: 'work', weather: 'cold', seed: 3 })
    expect(cold.every((o) => o.items.some((i) => i.category === 'outerwear'))).toBe(true)
  })

  it('ở nhà thì không mang túi', () => {
    const home = generateOutfits(wardrobe, { occasion: 'home', weather: 'hot', seed: 4 })
    expect(home.every((o) => !o.items.some((i) => i.category === 'bag'))).toBe(true)
  })

  it('ưu tiên món hợp dịp: đi làm thì bộ đầu dùng đồ công sở, thể thao thì dùng đồ thể thao', () => {
    const work = generateOutfits(wardrobe, { occasion: 'work', weather: 'cool', seed: 5 })
    expect(work[0].items.some((i) => i.styles.includes('office'))).toBe(true)
    const sport = generateOutfits(wardrobe, { occasion: 'sport', weather: 'hot', seed: 5 })
    expect(sport[0].items.find((i) => i.category === 'bottom')?.name).toBe('Quần jogger xám')
  })

  it('chỉ có váy + giày vẫn phối được', () => {
    const mini: WardrobeItem[] = [
      { id: 'a', name: 'Đầm đen', category: 'dress', color: 'black', styles: ['elegant'], season: 'all', createdAt: 0 },
      { id: 'b', name: 'Giày trắng', category: 'shoes', color: 'white', styles: ['basic'], season: 'all', createdAt: 0 },
    ]
    const outfits = generateOutfits(mini, { occasion: 'party', weather: 'hot', seed: 1 })
    expect(outfits).toHaveLength(1)
    expect(outfits[0].explanation).toContain('Trắng – đen')
  })

  it('tủ đồ thiếu giày thì không sinh bộ nào', () => {
    const noShoes = wardrobe.filter((i) => i.category !== 'shoes')
    expect(generateOutfits(noShoes, { occasion: 'work', weather: 'hot', seed: 1 })).toEqual([])
  })
})
