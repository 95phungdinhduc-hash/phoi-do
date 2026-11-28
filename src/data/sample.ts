import type { Gender, WardrobeItem } from '../engine'

type Seed = Omit<WardrobeItem, 'id' | 'createdAt'>

/** Tủ đồ mẫu nữ (id "mau-xx" giữ nguyên như bản trước để nạp lại không bị trùng). */
const FEMALE: Seed[] = [
  { name: 'Áo sơ mi trắng', category: 'top', kind: 'shirt', color: 'white', styles: ['basic', 'office', 'elegant'], season: 'all' },
  { name: 'Áo thun đen', category: 'top', kind: 'tshirt', color: 'black', styles: ['basic', 'street'], season: 'all' },
  { name: 'Áo thun trắng', category: 'top', kind: 'tshirt', color: 'white', styles: ['basic', 'street', 'sport'], season: 'hot' },
  { name: 'Áo len hồng', category: 'top', kind: 'sweater', color: 'pink', styles: ['cute', 'elegant'], season: 'cool' },
  { name: 'Áo khoác jean', category: 'outerwear', kind: 'jacket', color: 'denim', styles: ['street', 'basic'], season: 'cool' },
  { name: 'Áo blazer be', category: 'outerwear', kind: 'blazer', color: 'beige', styles: ['office', 'elegant'], season: 'cool' },
  { name: 'Quần jean xanh', category: 'bottom', kind: 'jeans', color: 'denim', styles: ['basic', 'street'], season: 'all' },
  { name: 'Quần tây xanh navy', category: 'bottom', kind: 'trousers', color: 'navy', styles: ['office', 'elegant'], season: 'all' },
  { name: 'Quần jogger xám', category: 'bottom', kind: 'jogger', color: 'gray', styles: ['sport', 'street'], season: 'all' },
  { name: 'Chân váy xếp ly be', category: 'bottom', kind: 'skirt-pleated', color: 'beige', styles: ['cute', 'office'], season: 'all' },
  { name: 'Đầm đen dáng dài', category: 'dress', kind: 'dress-maxi', color: 'black', styles: ['elegant'], season: 'all' },
  { name: 'Váy hoa vàng', category: 'dress', kind: 'dress-a', color: 'yellow', pattern: 'floral', styles: ['cute'], season: 'hot' },
  { name: 'Giày sneaker trắng', category: 'shoes', kind: 'sneaker', color: 'white', styles: ['basic', 'street', 'sport'], season: 'all' },
  { name: 'Giày cao gót đen', category: 'shoes', kind: 'heel', color: 'black', styles: ['elegant', 'office'], season: 'all' },
  { name: 'Giày lười nâu', category: 'shoes', kind: 'loafer', color: 'brown', styles: ['office', 'elegant', 'basic'], season: 'all' },
  { name: 'Túi tote be', category: 'bag', kind: 'tote', color: 'beige', styles: ['basic', 'office'], season: 'all' },
  { name: 'Kính mát đen', category: 'accessory', kind: 'sunglasses', color: 'black', styles: ['street', 'basic'], season: 'hot' },
  // Thêm ở bản 1.4 (đặt cuối để id các món cũ không đổi)
  { name: 'Dây chuyền ngọc trai', category: 'jewelry', kind: 'pearl-necklace', color: 'white', styles: ['elegant', 'office'], season: 'all' },
  { name: 'Bông tai tròn vàng gold', category: 'jewelry', kind: 'hoop', color: 'gold', styles: ['street', 'elegant'], season: 'all' },
  { name: 'Lắc tay vàng hồng', category: 'jewelry', kind: 'chain-bracelet', color: 'rosegold', styles: ['elegant', 'cute'], season: 'all' },
]

/** Tủ đồ mẫu nam. */
const MALE: Seed[] = [
  { name: 'Áo sơ mi trắng', category: 'top', kind: 'shirt', color: 'white', styles: ['office', 'elegant', 'basic'], season: 'all' },
  { name: 'Áo thun đen', category: 'top', kind: 'tshirt', color: 'black', styles: ['basic', 'street'], season: 'all' },
  { name: 'Áo polo xanh navy', category: 'top', kind: 'polo', color: 'navy', styles: ['basic', 'office', 'sport'], season: 'hot' },
  { name: 'Áo sơ mi caro xanh dương', category: 'top', kind: 'shirt', color: 'blue', pattern: 'check', styles: ['street', 'basic'], season: 'all' },
  { name: 'Áo len cổ lọ xám', category: 'top', kind: 'turtleneck', color: 'gray', styles: ['elegant', 'basic'], season: 'cool' },
  { name: 'Áo thun thể thao trắng', category: 'top', kind: 'sporttop', color: 'white', styles: ['sport'], season: 'hot' },
  { name: 'Áo blazer xanh navy', category: 'outerwear', kind: 'blazer', color: 'navy', styles: ['office', 'elegant'], season: 'cool' },
  { name: 'Áo khoác bomber xanh rêu', category: 'outerwear', kind: 'bomber', color: 'olive', styles: ['street'], season: 'cool' },
  { name: 'Hoodie xám', category: 'outerwear', kind: 'hoodie', color: 'gray', styles: ['street', 'sport'], season: 'cool' },
  { name: 'Quần jean xanh', category: 'bottom', kind: 'jeans', color: 'denim', styles: ['basic', 'street'], season: 'all' },
  { name: 'Quần tây be', category: 'bottom', kind: 'trousers', color: 'beige', styles: ['office', 'elegant'], season: 'all' },
  { name: 'Quần short kaki be', category: 'bottom', kind: 'shorts', color: 'beige', styles: ['basic', 'street'], season: 'hot' },
  { name: 'Quần jogger đen', category: 'bottom', kind: 'jogger', color: 'black', styles: ['sport', 'street'], season: 'all' },
  { name: 'Giày sneaker trắng', category: 'shoes', kind: 'sneaker', color: 'white', styles: ['basic', 'street', 'sport'], season: 'all' },
  { name: 'Giày tây nâu', category: 'shoes', kind: 'oxford', color: 'brown', styles: ['office', 'elegant'], season: 'all' },
  { name: 'Dép quai ngang đen', category: 'shoes', kind: 'slides', color: 'black', styles: ['basic'], season: 'hot' },
  { name: 'Balo đen', category: 'bag', kind: 'backpack', color: 'black', styles: ['street', 'basic'], season: 'all' },
  { name: 'Đồng hồ bạc', category: 'accessory', kind: 'watch', color: 'gray', styles: ['office', 'elegant', 'basic'], season: 'all' },
  { name: 'Mũ lưỡi trai đen', category: 'accessory', kind: 'cap', color: 'black', styles: ['street', 'sport'], season: 'hot' },
  // Thêm ở bản 1.4
  { name: 'Vòng tay trầm hương', category: 'jewelry', kind: 'agarwood', color: 'brown', styles: ['basic', 'elegant'], season: 'all' },
  { name: 'Nhẫn bạc mặt vuông', category: 'jewelry', kind: 'signet', color: 'silver', styles: ['elegant', 'street'], season: 'all' },
]

const build = (seeds: Seed[], prefix: string, now: number): WardrobeItem[] =>
  seeds.map((s, i) => ({ ...s, id: `${prefix}-${String(i + 1).padStart(2, '0')}`, createdAt: now + i }))

/** Tủ đồ mẫu nữ (~20 món). */
export function sampleWardrobe(now = Date.now()): WardrobeItem[] {
  return build(FEMALE, 'mau', now)
}

/** Tủ đồ mẫu nam (~21 món). */
export function maleSampleWardrobe(now = Date.now()): WardrobeItem[] {
  return build(MALE, 'nam', now)
}

/** Tủ đồ mẫu theo giới tính đang chọn ("Tất cả" = cả hai). */
export function sampleFor(gender: Gender | null, now = Date.now()): WardrobeItem[] {
  if (gender === 'male') return maleSampleWardrobe(now)
  if (gender === 'female') return sampleWardrobe(now)
  return [...sampleWardrobe(now), ...maleSampleWardrobe(now + 100)]
}
