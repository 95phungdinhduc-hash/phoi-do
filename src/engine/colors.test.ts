import { describe, expect, it } from 'vitest'
import { accentRelation, analyzeColors, COLOR_GROUPS, COLORS, COLOR_IDS, hueDistance, isNeutral } from './colors'

describe('bảng màu', () => {
  it('có đủ màu, mã hex hợp lệ', () => {
    expect(COLOR_IDS.length).toBeGreaterThanOrEqual(13)
    for (const id of COLOR_IDS) expect(COLORS[id].hex).toMatch(/^#[0-9A-F]{6}$/i)
  })

  it('trắng, đen, xám, be, nâu, navy là màu trung tính', () => {
    for (const id of ['white', 'black', 'gray', 'beige', 'brown', 'navy', 'denim'] as const) {
      expect(isNeutral(id)).toBe(true)
    }
    for (const id of ['red', 'pink', 'yellow', 'green', 'blue', 'purple', 'orange'] as const) {
      expect(isNeutral(id)).toBe(false)
    }
  })
})

describe('bảng màu mở rộng', () => {
  it('có ít nhất 40 màu, chia nhóm đủ và không trùng', () => {
    expect(COLOR_IDS.length).toBeGreaterThanOrEqual(40)
    const grouped = COLOR_GROUPS.flatMap((g) => g.ids)
    expect(new Set(grouped).size).toBe(grouped.length)
    expect([...grouped].sort()).toEqual([...COLOR_IDS].sort())
  })

  it('ánh kim (bạc, vàng gold) và camel, xám than là trung tính', () => {
    for (const id of ['silver', 'gold', 'camel', 'charcoal', 'khaki', 'lightdenim'] as const) expect(isNeutral(id)).toBe(true)
  })

  it('hai màu cùng tông pastel / tông đất được khen', () => {
    const pastel = analyzeColors(['blush', 'lavender', 'white'])
    expect(pastel.sameTone).toBe('pastel')
    const earth = analyzeColors(['rust', 'olive', 'cream'])
    expect(earth.sameTone).toBe('earth')
    const mixed = analyzeColors(['fuchsia', 'lime', 'white'])
    expect(mixed.sameTone).toBeUndefined()
    expect(pastel.score).toBeGreaterThan(mixed.score)
  })
})

describe('quan hệ giữa hai màu nổi', () => {
  it('tính khoảng cách góc màu đúng', () => {
    expect(hueDistance(10, 350)).toBe(20)
    expect(hueDistance(0, 180)).toBe(180)
  })

  it('cam – xanh dương là tương phản bổ trợ', () => {
    expect(accentRelation('orange', 'blue')).toBe('complementary')
    expect(accentRelation('purple', 'yellow')).toBe('complementary')
  })

  it('đỏ – cam, đỏ – đỏ đô là tương đồng', () => {
    expect(accentRelation('red', 'orange')).toBe('analogous')
    expect(accentRelation('red', 'burgundy')).toBe('analogous')
  })

  it('tím – xanh lá và đỏ – xanh lá bị coi là chỏi', () => {
    expect(accentRelation('purple', 'green')).toBe('clash')
    expect(accentRelation('red', 'green')).toBe('clash')
  })
})

describe('chấm điểm phối màu', () => {
  it('toàn màu trung tính vẫn được điểm khá', () => {
    const a = analyzeColors(['gray', 'black', 'black'])
    expect(a.accents).toEqual([])
    expect(a.score).toBeGreaterThanOrEqual(75)
  })

  it('một màu nổi trên nền trung tính cao điểm hơn toàn trung tính', () => {
    const neutral = analyzeColors(['gray', 'black', 'gray'])
    const oneAccent = analyzeColors(['red', 'black', 'gray'])
    expect(oneAccent.score).toBeGreaterThan(neutral.score)
  })

  it('3 màu nổi bị trừ điểm mạnh so với 1 màu nổi', () => {
    const one = analyzeColors(['pink', 'gray', 'white'])
    const three = analyzeColors(['pink', 'green', 'orange'])
    expect(three.accents).toHaveLength(3)
    expect(one.score - three.score).toBeGreaterThanOrEqual(20)
  })

  it('2 màu nổi hợp nhau cao điểm hơn 2 màu nổi chỏi nhau', () => {
    const good = analyzeColors(['blue', 'orange', 'white'])
    const bad = analyzeColors(['purple', 'green', 'white'])
    expect(good.relation).toBe('complementary')
    expect(bad.relation).toBe('clash')
    expect(good.score).toBeGreaterThan(bad.score)
  })

  it('nhận ra cặp kinh điển trắng – navy và cộng điểm', () => {
    const classic = analyzeColors(['white', 'navy', 'brown'])
    const plain = analyzeColors(['gray', 'brown'])
    expect(classic.classic?.phrase).toContain('navy')
    expect(classic.score).toBeGreaterThan(plain.score)
  })

  it('lặp lại 1 màu nổi ở đúng 2 món tạo nhịp màu', () => {
    const a = analyzeColors(['pink', 'gray', 'white', 'pink'])
    expect(a.echo).toBe('pink')
  })

  it('điểm luôn nằm trong 0–100', () => {
    const worst = analyzeColors(['red', 'green', 'purple', 'orange', 'yellow', 'blue'])
    expect(worst.score).toBeGreaterThanOrEqual(0)
    const best = analyzeColors(['white', 'navy', 'red', 'red'])
    expect(best.score).toBeLessThanOrEqual(100)
  })
})
