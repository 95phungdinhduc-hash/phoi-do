import { describe, expect, it } from 'vitest'
import { maleSampleWardrobe, sampleFor, sampleWardrobe } from '../data/sample'
import { checkWardrobe, generateOutfits } from './generate'
import { CATEGORIES } from './catalog'
import { guessKind, guessPattern, itemKind, kindAllowed, kindInfo, KINDS, kindsFor, PATTERNS } from './kinds'
import { parseItem } from './parse'
import { patternAdjustment } from './score'
import type { WardrobeItem } from './types'

describe('danh mục kiểu dáng', () => {
  it('có rất nhiều kiểu, mỗi loại đồ có ít nhất 15 kiểu, trang sức ít nhất 50, id không trùng', () => {
    expect(KINDS.length).toBeGreaterThanOrEqual(210)
    expect(new Set(KINDS.map((k) => k.id)).size).toBe(KINDS.length)
    for (const c of CATEGORIES) expect(kindsFor(c).length).toBeGreaterThanOrEqual(15)
    expect(kindsFor('accessory').length).toBeGreaterThanOrEqual(25)
    expect(kindsFor('jewelry').length).toBeGreaterThanOrEqual(50)
  })

  it('lọc theo giới tính: Nam không thấy váy/cao gót, Nữ không thấy cà vạt', () => {
    expect(kindAllowed('heel', 'male')).toBe(false)
    expect(kindAllowed('skirt-pleated', 'male')).toBe(false)
    expect(kindAllowed('tie', 'female')).toBe(false)
    expect(kindAllowed('jeans', 'male')).toBe(true)
    expect(kindAllowed('heel', 'all')).toBe(true)
    expect(kindsFor('dress', 'male', false).every((k) => k.gender !== 'f')).toBe(true)
  })
})

describe('đoán kiểu dáng từ tên', () => {
  const cases: Array<[string, Parameters<typeof guessKind>[1], ReturnType<typeof guessKind>]> = [
    ['áo croptop trắng', 'top', 'crop'],
    ['áo hai dây đen', 'top', 'camisole'],
    ['áo ba lỗ xám', 'top', 'tank'],
    ['áo len cổ lọ', 'top', 'turtleneck'],
    ['áo polo navy', 'top', 'polo'],
    ['áo sơ mi ngắn tay', 'top', 'shirt-short'],
    ['áo sơ mi kẻ sọc', 'top', 'shirt'],
    ['áo nỉ xám', 'top', 'sweatshirt'],
    ['áo thun', 'top', 'tshirt'],
    ['áo khoác da đen', 'outerwear', 'leather'],
    ['áo dạ dài', 'outerwear', 'coat'],
    ['áo phao', 'outerwear', 'puffer'],
    ['áo vest', 'outerwear', 'blazer'],
    ['áo khoác jean', 'outerwear', 'jacket'],
    ['chân váy xếp ly', 'bottom', 'skirt-pleated'],
    ['chân váy bút chì', 'bottom', 'skirt-pencil'],
    ['chân váy', 'bottom', 'skirt-a'],
    ['quần xếp ly', 'bottom', 'pleated-trousers'],
    ['quần short jean', 'bottom', 'shorts'],
    ['quần jean ống rộng', 'bottom', 'wide'],
    ['quần jean', 'bottom', 'jeans'],
    ['quần túi hộp', 'bottom', 'cargo'],
    ['váy hai dây', 'dress', 'dress-slip'],
    ['áo dài trắng', 'dress', 'aodai'],
    ['quần yếm jean', 'dress', 'overall'],
    ['giày cao gót', 'shoes', 'heel'],
    ['giày búp bê', 'shoes', 'flats'],
    ['bốt cao cổ', 'shoes', 'tall-boot'],
    ['giày tây', 'shoes', 'oxford'],
    ['dép sandal', 'shoes', 'sandal'],
    ['dép lê', 'shoes', 'slides'],
    ['túi đeo chéo', 'bag', 'crossbody'],
    ['balo', 'bag', 'backpack'],
    ['ví cầm tay', 'bag', 'clutch'],
    ['cà vạt', 'accessory', 'tie'],
    ['kính mát', 'accessory', 'sunglasses'],
    ['kính cận', 'accessory', 'glasses'],
    ['mũ len', 'accessory', 'beanie'],
    ['mũ lưỡi trai', 'accessory', 'cap'],
    ['vòng cổ ngọc trai', 'jewelry', 'pearl-necklace'],
    ['vòng tay bạc', 'jewelry', 'bracelet'],
    // kiểu bổ sung
    ['áo thun oversize', 'top', 'tee-oversize'],
    ['áo sơ mi oversize', 'top', 'shirt-oversize'],
    ['áo len cổ V', 'top', 'vneck'],
    ['áo quây', 'top', 'tube'],
    ['áo corset', 'top', 'corset'],
    ['áo baby tee', 'top', 'babytee'],
    ['áo sơ mi hawaii', 'top', 'cuban'],
    ['áo len gile', 'top', 'sweater-vest'],
    ['áo khoác varsity', 'outerwear', 'varsity'],
    ['áo parka', 'outerwear', 'parka'],
    ['áo khoác lông cừu', 'outerwear', 'fleece'],
    ['áo khoác tweed', 'outerwear', 'tweed'],
    ['áo kimono', 'outerwear', 'kimono'],
    ['áo phao lông vũ', 'outerwear', 'puffer'],
    ['quần ống loe', 'bottom', 'flare'],
    ['quần skinny', 'bottom', 'skinny'],
    ['quần đũi', 'bottom', 'linen'],
    ['quần ngố', 'bottom', 'bermuda'],
    ['quần giả váy', 'bottom', 'skort'],
    ['chân váy đuôi cá', 'bottom', 'skirt-mermaid'],
    ['chân váy jean', 'bottom', 'skirt-denim'],
    ['chân váy tutu', 'bottom', 'skirt-tutu'],
    ['sườn xám đỏ', 'dress', 'cheongsam'],
    ['đầm dạ hội', 'dress', 'dress-ballgown'],
    ['đầm trễ vai', 'dress', 'dress-offshoulder'],
    ['váy tầng', 'dress', 'dress-tiered'],
    ['đầm len', 'dress', 'dress-sweater'],
    ['giày đế xuồng', 'shoes', 'wedge'],
    ['giày đá bóng', 'shoes', 'cleats'],
    ['bốt chelsea', 'shoes', 'chelsea'],
    ['bốt martin', 'shoes', 'combat'],
    ['dép tông', 'shoes', 'flipflop'],
    ['dép bông', 'shoes', 'slipper'],
    ['giày đế độn', 'shoes', 'platform'],
    ['sandal cao gót', 'shoes', 'strappy-heel'],
    ['túi trống', 'bag', 'duffel'],
    ['ví dài', 'bag', 'wallet'],
    ['giỏ cói', 'bag', 'basket'],
    ['túi hobo', 'bag', 'hobo'],
    ['nón lá', 'accessory', 'nonla'],
    ['mũ bảo hiểm', 'accessory', 'helmet'],
    ['khẩu trang', 'accessory', 'mask'],
    ['mũ nồi', 'accessory', 'beret'],
    ['nhẫn bạc', 'jewelry', 'ring'],
    ['lắc chân', 'jewelry', 'anklet'],
    ['nơ đeo cổ', 'accessory', 'bowtie'],
    ['đồng hồ thông minh', 'accessory', 'smartwatch'],
    ['khăn bandana', 'accessory', 'bandana'],
    ['găng tay len', 'accessory', 'gloves'],
  ]
  it.each(cases)('"%s" (%s) → %s', (name, cat, expected) => {
    expect(guessKind(name, cat)).toBe(expected)
  })

  const jewelry: Array<[string, ReturnType<typeof guessKind>]> = [
    ['dây chuyền bạc', 'necklace'],
    ['dây chuyền mặt đá', 'pendant'],
    ['dây chuyền mặt trái tim', 'pendant'],
    ['chuỗi ngọc trai', 'pearl-necklace'],
    ['dây chuyền thánh giá', 'cross'],
    ['dây chuyền thẻ bài', 'dogtag'],
    ['dây chuyền xích cuban', 'cuban-chain'],
    ['dây chuyền nhiều lớp', 'layered'],
    ['dây chuyền khắc tên', 'name-necklace'],
    ['dây chuyền chữ y', 'lariat'],
    ['vòng cổ bản to', 'statement-necklace'],
    ['vòng cổ hạt cườm', 'beaded-necklace'],
    ['kiềng cổ vàng', 'kieng'],
    ['mặt phật bản mệnh', 'buddha'],
    ['mặt ngọc bội', 'jade-pendant'],
    ['choker đen', 'choker'],
    ['bông tai ngọc trai', 'pearl-earrings'],
    ['khuyên tai tròn', 'hoop'],
    ['bông tai nụ', 'stud'],
    ['khuyên tai nam', 'stud'],
    ['bông tai dài', 'drop'],
    ['bông tai tua rua', 'tassel'],
    ['bông tai chùm', 'chandelier'],
    ['bông tai kẹp', 'clip-earrings'],
    ['khuyên ôm tai', 'huggie'],
    ['ear cuff bạc', 'ear-cuff'],
    ['khuyên mũi', 'nose-ring'],
    ['vòng ngọc cẩm thạch', 'jade'],
    ['vòng trầm hương', 'agarwood'],
    ['vòng tay phong thủy', 'beaded-bracelet'],
    ['vòng tay chuỗi hạt', 'beaded-bracelet'],
    ['vòng charm', 'charm-bracelet'],
    ['lắc tay đính đá', 'tennis'],
    ['vòng tay da', 'leather-bracelet'],
    ['vòng chỉ đỏ', 'string-bracelet'],
    ['vòng kiềng tay', 'bangle'],
    ['lắc tay', 'chain-bracelet'],
    ['lắc chân bạc', 'anklet'],
    ['nhẫn kim cương', 'solitaire'],
    ['nhẫn cưới', 'ring'],
    ['nhẫn đôi', 'couple-ring'],
    ['nhẫn nam mặt vuông', 'signet'],
    ['nhẫn hở', 'open-ring'],
    ['bộ nhẫn xếp chồng', 'ring-stack'],
    ['vương miện', 'tiara'],
    ['trâm cài tóc', 'hairpin'],
    ['kẹp cà vạt', 'tieclip'],
    ['khuy măng sét', 'cufflinks'],
    ['trâm cài áo', 'brooch'],
    ['dây đeo kính', 'glasses-chain'],
    ['body chain', 'body-chain'],
    ['bộ trang sức cưới', 'jewelry-set'],
  ]
  it.each(jewelry)('trang sức: "%s" → %s', (name, expected) => {
    expect(guessKind(name, 'jewelry')).toBe(expected)
  })

  it('tên trang sức tự vào loại Trang sức, kèm kiểu và màu kim loại', () => {
    expect(parseItem('dây chuyền ngọc trai')).toMatchObject({ category: 'jewelry', kind: 'pearl-necklace' })
    expect(parseItem('bông tai vàng hồng')).toMatchObject({ category: 'jewelry', kind: 'earrings', color: 'rosegold' })
    expect(parseItem('lắc tay bạch kim')).toMatchObject({ category: 'jewelry', kind: 'chain-bracelet', color: 'silver' })
    expect(parseItem('vòng tay đồng thau')).toMatchObject({ category: 'jewelry', color: 'bronze' })
    expect(parseItem('nhẫn vàng 18k')).toMatchObject({ category: 'jewelry', kind: 'ring', color: 'gold' })
    expect(parseItem('kẹp cà vạt bạc')).toMatchObject({ category: 'jewelry', kind: 'tieclip' })
    // vẫn là phụ kiện
    expect(parseItem('đồng hồ bạc').category).toBe('accessory')
    expect(parseItem('kẹp tóc ngọc trai').category).toBe('accessory')
  })

  it('gõ không dấu vẫn đoán được kiểu', () => {
    expect(guessKind('chan vay xep ly', 'bottom')).toBe('skirt-pleated')
    expect(guessKind('giay cao got', 'shoes')).toBe('heel')
  })

  it('kiểu đã lưu được ưu tiên hơn đoán từ tên', () => {
    expect(itemKind({ name: 'áo thun', category: 'top', kind: 'polo' })).toBe('polo')
    // kiểu sai loại (dữ liệu cũ) thì bỏ qua
    expect(itemKind({ name: 'áo thun', category: 'top', kind: 'heel' })).toBe('tshirt')
  })

  it('nhập nhanh đoán cả loại, kiểu, hoạ tiết, mùa', () => {
    const p = parseItem('áo phao đen')
    expect(p).toMatchObject({ category: 'outerwear', kind: 'puffer', season: 'cold' })
    expect(parseItem('quần yếm jean')).toMatchObject({ category: 'dress', kind: 'overall' })
    expect(parseItem('áo sơ mi kẻ sọc xanh')).toMatchObject({ kind: 'shirt', pattern: 'stripe', color: 'blue' })
  })
})

describe('hoạ tiết', () => {
  it('đoán hoạ tiết từ tên', () => {
    expect(guessPattern('áo sơ mi kẻ sọc')).toBe('stripe')
    expect(guessPattern('áo caro đỏ')).toBe('check')
    expect(guessPattern('váy chấm bi')).toBe('dots')
    expect(guessPattern('váy hoa nhí')).toBe('floral')
    expect(guessPattern('chân váy da báo')).toBe('animal')
    expect(guessPattern('quần rằn ri')).toBe('camo')
    expect(guessPattern('áo thun in hình')).toBe('graphic')
    expect(guessPattern('áo thun trắng')).toBe('solid')
    expect(guessPattern('hoa tai vàng')).toBe('solid')
    expect(guessPattern('áo xanh lính')).toBe('solid')
    expect(guessPattern('vest sọc chì')).toBe('pinstripe')
    expect(guessPattern('áo khoác răng sói')).toBe('houndstooth')
    expect(guessPattern('áo len kẻ thoi')).toBe('geometric')
    expect(guessPattern('áo hình trái tim')).toBe('heart')
    expect(guessPattern('áo ngôi sao')).toBe('star')
    expect(guessPattern('áo sơ mi hawaii')).toBe('leaf')
    expect(guessPattern('váy thổ cẩm')).toBe('ethnic')
    expect(guessPattern('quần ngựa vằn')).toBe('zebra')
    expect(guessPattern('áo bò sữa')).toBe('cow')
    expect(guessPattern('áo loang màu')).toBe('tiedye')
    expect(guessPattern('áo ren trắng')).toBe('lace')
    expect(guessPattern('váy kim sa')).toBe('sequin')
    expect(PATTERNS.length).toBeGreaterThanOrEqual(20)
  })

  it('một món hoạ tiết được cộng điểm, hai món trở lên bị trừ', () => {
    const it0 = (pattern?: WardrobeItem['pattern']): WardrobeItem => ({
      id: Math.random().toString(),
      name: 'x',
      category: 'top',
      color: 'white',
      styles: ['basic'],
      season: 'all',
      createdAt: 0,
      pattern,
    })
    expect(patternAdjustment([it0(), it0()])).toBe(0)
    expect(patternAdjustment([it0('floral'), it0()])).toBeGreaterThan(0)
    expect(patternAdjustment([it0('floral'), it0('stripe')])).toBeLessThan(0)
    expect(patternAdjustment([it0('floral'), it0('stripe'), it0('dots')])).toBeLessThan(patternAdjustment([it0('floral'), it0('stripe')]))
  })
})

describe('phối theo giới tính', () => {
  const both = sampleFor('all', 0)

  it('tủ mẫu Nam/Nữ/Tất cả khác nhau, id không trùng', () => {
    expect(maleSampleWardrobe(0).length).toBeGreaterThanOrEqual(15)
    expect(new Set(both.map((i) => i.id)).size).toBe(both.length)
    expect(both.length).toBe(sampleWardrobe(0).length + maleSampleWardrobe(0).length)
  })

  it('phối cho Nam không dùng váy, chân váy, giày cao gót', () => {
    for (const occasion of ['work', 'date', 'party', 'casual'] as const) {
      const outfits = generateOutfits(both, { occasion, weather: 'cool', seed: 3, gender: 'male' })
      expect(outfits.length).toBeGreaterThan(0)
      for (const o of outfits) for (const i of o.items) expect(kindInfo(itemKind(i)).gender).not.toBe('f')
    }
  })

  it('phối cho Nữ vẫn dùng được món unisex', () => {
    const outfits = generateOutfits(both, { occasion: 'casual', weather: 'hot', seed: 3, gender: 'female' })
    expect(outfits.length).toBeGreaterThan(0)
    for (const o of outfits) for (const i of o.items) expect(kindInfo(itemKind(i)).gender).not.toBe('m')
  })

  it('tủ chỉ có đồ nữ thì phối cho Nam báo thiếu', () => {
    const femaleOnly = sampleWardrobe(0).filter((i) => ['dress', 'shoes'].includes(i.category) && kindInfo(itemKind(i)).gender === 'f')
    expect(checkWardrobe(femaleOnly).ok).toBe(true)
    expect(checkWardrobe(femaleOnly, 'male').ok).toBe(false)
  })

  it('tủ đồ mẫu nam phối ra bộ hợp lệ cho mọi dịp', () => {
    for (const occasion of ['work', 'casual', 'date', 'party', 'sport', 'home'] as const) {
      const outfits = generateOutfits(maleSampleWardrobe(0), { occasion, weather: 'hot', seed: 9, gender: 'male' })
      expect(outfits.length).toBeGreaterThan(0)
    }
  })
})

describe('phối có trang sức', () => {
  it('đi tiệc với tủ đồ mẫu nữ: nhiều bộ có trang sức, không bộ nào có quá 1 món trang sức', () => {
    const outfits = generateOutfits(sampleWardrobe(), { occasion: 'party', weather: 'cool', seed: 7, gender: 'female' })
    const withJewelry = outfits.filter((o) => o.items.some((i) => i.category === 'jewelry'))
    expect(withJewelry.length).toBeGreaterThanOrEqual(2)
    for (const o of outfits) expect(o.items.filter((i) => i.category === 'jewelry').length).toBeLessThanOrEqual(1)
  })
})
