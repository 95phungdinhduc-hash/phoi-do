import { describe, expect, it } from 'vitest'
import { cleanName, guessCategory, guessColor, guessSeason, guessStyles, parseList } from './parse'

describe('đoán Loại từ tên tiếng Việt', () => {
  const cases: Array<[string, ReturnType<typeof guessCategory>]> = [
    ['áo sơ mi trắng', 'top'],
    ['áo thun đen', 'top'],
    ['Áo len cổ lọ kèm khăn', 'top'],
    ['áo khoác jean', 'outerwear'],
    ['áo hoodie xám', 'outerwear'],
    ['blazer be', 'outerwear'],
    ['quần jean xanh', 'bottom'],
    ['quần short kaki', 'bottom'],
    ['chân váy xếp ly đen', 'bottom'],
    ['váy hoa vàng', 'dress'],
    ['đầm maxi đỏ đô', 'dress'],
    ['áo dài trắng', 'dress'],
    ['giày sneaker trắng', 'shoes'],
    ['dép quai hậu nâu', 'shoes'],
    ['bốt cổ cao đen', 'shoes'],
    ['túi tote be', 'bag'],
    ['balo đen', 'bag'],
    ['kính mát đen', 'accessory'],
    ['mũ lưỡi trai trắng', 'accessory'],
    ['đồng hồ bạc', 'accessory'],
  ]
  it.each(cases)('"%s" → %s', (name, expected) => {
    expect(guessCategory(name)).toBe(expected)
  })

  it('gõ không dấu vẫn đoán được', () => {
    expect(guessCategory('ao thun den')).toBe('top')
    expect(guessCategory('quan jean xanh')).toBe('bottom')
    expect(guessCategory('giay sneaker trang')).toBe('shoes')
    expect(guessCategory('chan vay be')).toBe('bottom')
    expect(guessCategory('ao khoac gio')).toBe('outerwear')
  })

  it('"đẹp" không bị nhầm thành "dép"', () => {
    expect(guessCategory('áo thun đẹp')).toBe('top')
  })

  it('không đoán bừa khi không có từ khoá', () => {
    expect(guessCategory('món quà sinh nhật')).toBeNull()
  })
})

describe('đoán Màu từ tên tiếng Việt', () => {
  const cases: Array<[string, ReturnType<typeof guessColor>]> = [
    ['áo sơ mi trắng', 'white'],
    ['áo thun đen', 'black'],
    ['quần jean xanh', 'denim'],
    ['quần jean đen', 'black'],
    ['áo khoác jean', 'denim'],
    ['quần bò', 'denim'],
    ['áo len xanh navy', 'navy'],
    ['quần tây xanh đen', 'navy'],
    ['áo xanh tím than', 'navy'],
    ['áo thun xanh dương', 'blue'],
    ['áo polo xanh', 'blue'],
    ['váy xanh lá', 'green'],
    ['áo xanh bạc hà', 'green'],
    ['áo khoác xanh rêu', 'olive'],
    ['đầm đỏ đô', 'burgundy'],
    ['đầm đỏ', 'red'],
    ['áo len hồng phấn', 'pink'],
    ['váy hoa vàng', 'yellow'],
    ['áo cam đất', 'orange'],
    ['túi tím lavender', 'purple'],
    ['túi tote be', 'beige'],
    ['giày lười nâu', 'brown'],
    ['quần jogger xám', 'gray'],
    ['áo sơ mi trắng kem', 'cream'],
    ['quần kaki', 'beige'],
  ]
  it.each(cases)('"%s" → %s', (name, expected) => {
    expect(guessColor(name)).toBe(expected)
  })

  it('gõ không dấu vẫn đoán được', () => {
    expect(guessColor('ao thun den')).toBe('black')
    expect(guessColor('giay trang')).toBe('white')
    expect(guessColor('vay hong')).toBe('pink')
    expect(guessColor('ao xanh la')).toBe('green')
  })

  it('trả về null khi không có màu', () => {
    expect(guessColor('áo sơ mi')).toBeNull()
  })
})

describe('gợi ý phong cách và mùa', () => {
  it('đoán phong cách', () => {
    expect(guessStyles('áo sơ mi trắng')).toContain('office')
    expect(guessStyles('quần jogger thể thao')).toContain('sport')
    expect(guessStyles('áo hoodie')).toContain('street')
    expect(guessStyles('áo trơn')).toEqual(['basic'])
  })

  it('đoán mùa', () => {
    expect(guessSeason('quần short')).toBe('hot')
    expect(guessSeason('áo khoác phao')).toBe('cold')
    expect(guessSeason('áo cardigan')).toBe('cool')
    expect(guessSeason('quần jean')).toBe('all')
  })
})

describe('nhập nhanh nhiều dòng', () => {
  it('làm sạch gạch đầu dòng và số thứ tự', () => {
    expect(cleanName('- quần jean xanh')).toBe('quần jean xanh')
    expect(cleanName('• giày sneaker trắng,')).toBe('giày sneaker trắng')
    expect(cleanName('1. áo thun đen')).toBe('áo thun đen')
    expect(cleanName('2) túi tote be')).toBe('túi tote be')
  })

  it('mỗi dòng một món, bỏ dòng trống', () => {
    const items = parseList('quần jean xanh\n\n  giày sneaker trắng  \n- áo sơ mi trắng\n')
    expect(items.map((i) => i.name)).toEqual(['quần jean xanh', 'giày sneaker trắng', 'áo sơ mi trắng'])
    expect(items[0]).toMatchObject({ category: 'bottom', color: 'denim' })
    expect(items[1]).toMatchObject({ category: 'shoes', color: 'white' })
    expect(items[2]).toMatchObject({ category: 'top', color: 'white' })
  })

  it('một dòng có dấu phẩy thì tách theo dấu phẩy', () => {
    const items = parseList('quần jean xanh, giày sneaker trắng, túi tote be')
    expect(items).toHaveLength(3)
    expect(items[2]).toMatchObject({ category: 'bag', color: 'beige' })
  })
})
