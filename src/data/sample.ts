import type { WardrobeItem } from '../engine'

type Seed = Omit<WardrobeItem, 'id' | 'createdAt'>

const SEEDS: Seed[] = [
  { name: 'Áo sơ mi trắng', category: 'top', color: 'white', styles: ['basic', 'office', 'elegant'], season: 'all' },
  { name: 'Áo thun đen', category: 'top', color: 'black', styles: ['basic', 'street'], season: 'all' },
  { name: 'Áo thun trắng', category: 'top', color: 'white', styles: ['basic', 'street', 'sport'], season: 'hot' },
  { name: 'Áo len hồng', category: 'top', color: 'pink', styles: ['cute', 'elegant'], season: 'cool' },
  { name: 'Áo khoác jean', category: 'outerwear', color: 'denim', styles: ['street', 'basic'], season: 'cool' },
  { name: 'Áo blazer be', category: 'outerwear', color: 'beige', styles: ['office', 'elegant'], season: 'cool' },
  { name: 'Quần jean xanh', category: 'bottom', color: 'denim', styles: ['basic', 'street'], season: 'all' },
  { name: 'Quần tây xanh navy', category: 'bottom', color: 'navy', styles: ['office', 'elegant'], season: 'all' },
  { name: 'Quần jogger xám', category: 'bottom', color: 'gray', styles: ['sport', 'street'], season: 'all' },
  { name: 'Chân váy xếp ly be', category: 'bottom', color: 'beige', styles: ['cute', 'office'], season: 'all' },
  { name: 'Đầm đen dáng dài', category: 'dress', color: 'black', styles: ['elegant'], season: 'all' },
  { name: 'Váy hoa vàng', category: 'dress', color: 'yellow', styles: ['cute'], season: 'hot' },
  { name: 'Giày sneaker trắng', category: 'shoes', color: 'white', styles: ['basic', 'street', 'sport'], season: 'all' },
  { name: 'Giày cao gót đen', category: 'shoes', color: 'black', styles: ['elegant', 'office'], season: 'all' },
  { name: 'Giày lười nâu', category: 'shoes', color: 'brown', styles: ['office', 'elegant', 'basic'], season: 'all' },
  { name: 'Túi tote be', category: 'bag', color: 'beige', styles: ['basic', 'office'], season: 'all' },
  { name: 'Kính mát đen', category: 'accessory', color: 'black', styles: ['street', 'basic'], season: 'hot' },
]

/** Tủ đồ mẫu (~17 món) để người mới bấm thử. Id cố định để nạp lại không bị trùng. */
export function sampleWardrobe(now = Date.now()): WardrobeItem[] {
  return SEEDS.map((s, i) => ({
    ...s,
    id: `mau-${String(i + 1).padStart(2, '0')}`,
    createdAt: now + i,
  }))
}
