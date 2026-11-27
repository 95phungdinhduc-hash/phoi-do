/**
 * Kiểu dáng chi tiết của từng loại đồ (áo thun, croptop, quần ống rộng, bốt cao cổ…),
 * hoạ tiết (kẻ sọc, caro, hoa…) và lựa chọn giới tính.
 *
 * Mỗi kiểu có: nhãn tiếng Việt, giới tính hay mặc (f = nữ, m = nam, u = ai cũng mặc),
 * từ khoá để tự đoán từ tên, và phong cách/mùa gợi ý.
 */
import type { Category, Season, Style } from './catalog'
import { makeContains, tokenize } from './text'

// ---------------------------------------------------------------- Giới tính

export const GENDERS = ['female', 'male', 'all'] as const
export type Gender = (typeof GENDERS)[number]
export const GENDER_LABEL: Record<Gender, string> = { female: 'Nữ', male: 'Nam', all: 'Tất cả' }
/** Biểu tượng cạnh nhãn giới tính ("Tất cả" không dùng biểu tượng). */
export const GENDER_EMOJI: Record<Gender, string> = { female: '👩', male: '👨', all: '' }
export const isGender = (v: unknown): v is Gender => GENDERS.includes(v as Gender)

/** Giới tính hay mặc một kiểu đồ: f = nữ, m = nam, u = ai cũng mặc. */
export type KindGender = 'f' | 'm' | 'u'

// ---------------------------------------------------------------- Kiểu dáng

interface KindDef {
  id: string
  category: Category
  label: string
  gender: KindGender
  /** Từ khoá trong tên (có dấu; gõ không dấu vẫn khớp). Kiểu đứng trước được ưu tiên. */
  keys: readonly string[]
  /** Chỉ khớp khi tên cũng chứa một trong các từ này (ví dụ các kiểu chân váy cần chữ "váy"). */
  requires?: readonly string[]
  styles: readonly Style[]
  season?: Season
}

const SKIRT = ['váy', 'skirt'] as const

export const KINDS = [
  // ----- Áo (thứ tự = độ ưu tiên khi đoán; kiểu cuối là mặc định)
  { id: 'crop', category: 'top', label: 'Croptop', gender: 'f', keys: ['croptop', 'crop top', 'crop', 'áo lửng'], styles: ['cute', 'street'], season: 'hot' },
  { id: 'camisole', category: 'top', label: 'Áo hai dây', gender: 'f', keys: ['hai dây', '2 dây', 'camisole', 'áo dây'], styles: ['cute', 'elegant'], season: 'hot' },
  { id: 'offshoulder', category: 'top', label: 'Áo trễ vai', gender: 'f', keys: ['trễ vai', 'lệch vai', 'hở vai', 'off shoulder'], styles: ['cute', 'elegant'], season: 'hot' },
  { id: 'tank', category: 'top', label: 'Áo ba lỗ', gender: 'u', keys: ['ba lỗ', 'tank top', 'tanktop', 'sát nách'], styles: ['sport', 'basic'], season: 'hot' },
  { id: 'turtleneck', category: 'top', label: 'Áo cổ lọ', gender: 'u', keys: ['cổ lọ', 'cổ cao', 'turtleneck'], styles: ['elegant', 'basic'], season: 'cool' },
  { id: 'polo', category: 'top', label: 'Áo polo', gender: 'u', keys: ['polo'], styles: ['basic', 'office', 'sport'] },
  { id: 'blouse', category: 'top', label: 'Áo kiểu / blouse', gender: 'f', keys: ['blouse', 'áo kiểu', 'bèo', 'tay phồng', 'tay bồng', 'voan'], styles: ['elegant', 'office', 'cute'] },
  { id: 'shirt-short', category: 'top', label: 'Sơ mi ngắn tay', gender: 'u', keys: ['sơ mi ngắn tay', 'sơ mi cộc tay', 'sơ mi tay ngắn', 'sơ mi tay cộc', 'sơ mi cộc'], styles: ['basic', 'office'], season: 'hot' },
  { id: 'shirt', category: 'top', label: 'Sơ mi dài tay', gender: 'u', keys: ['sơ mi', 'sơmi', 'shirt'], styles: ['office', 'basic'] },
  { id: 'sporttop', category: 'top', label: 'Áo thể thao', gender: 'u', keys: ['thể thao', 'bóng đá', 'jersey', 'gym', 'tập', 'chạy bộ'], styles: ['sport'] },
  { id: 'sweatshirt', category: 'top', label: 'Áo nỉ', gender: 'u', keys: ['nỉ', 'sweatshirt'], styles: ['street', 'basic'], season: 'cool' },
  { id: 'sweater', category: 'top', label: 'Áo len', gender: 'u', keys: ['len', 'sweater', 'dệt kim'], styles: ['basic', 'cute'], season: 'cool' },
  { id: 'tshirt', category: 'top', label: 'Áo thun', gender: 'u', keys: ['thun', 'phông', 'tee', 't shirt', 'tshirt'], styles: ['basic'] },

  // ----- Áo khoác
  { id: 'puffer', category: 'outerwear', label: 'Áo phao', gender: 'u', keys: ['phao', 'puffer', 'lông vũ'], styles: ['basic', 'street'], season: 'cold' },
  { id: 'trench', category: 'outerwear', label: 'Trench coat', gender: 'u', keys: ['trench', 'măng tô thắt đai'], styles: ['elegant', 'office'], season: 'cool' },
  // "da" đứng trước "dạ": "áo khoác da" là áo da; "áo dạ" (có dấu) vẫn ra măng tô.
  { id: 'leather', category: 'outerwear', label: 'Áo khoác da', gender: 'u', keys: ['da', 'biker', 'leather'], styles: ['street', 'elegant'], season: 'cool' },
  { id: 'coat', category: 'outerwear', label: 'Măng tô / áo dạ', gender: 'u', keys: ['măng tô', 'dạ', 'coat', 'khoác dài', 'manteau'], styles: ['elegant', 'office'], season: 'cold' },
  { id: 'bomber', category: 'outerwear', label: 'Bomber', gender: 'u', keys: ['bomber'], styles: ['street'], season: 'cool' },
  { id: 'hoodie', category: 'outerwear', label: 'Hoodie', gender: 'u', keys: ['hoodie', 'có mũ', 'trùm đầu'], styles: ['street', 'sport'], season: 'cool' },
  { id: 'windbreaker', category: 'outerwear', label: 'Áo gió / áo dù', gender: 'u', keys: ['gió', 'dù', 'windbreaker'], styles: ['sport', 'street'], season: 'cool' },
  { id: 'cardigan', category: 'outerwear', label: 'Cardigan', gender: 'u', keys: ['cardigan', 'len'], styles: ['cute', 'basic'], season: 'cool' },
  { id: 'gilet', category: 'outerwear', label: 'Áo gile', gender: 'u', keys: ['gile', 'gilet', 'ghi lê', 'ghile'], styles: ['office', 'basic'], season: 'cool' },
  { id: 'blazer', category: 'outerwear', label: 'Blazer / vest', gender: 'u', keys: ['blazer', 'vest', 'com lê', 'comple', 'suit'], styles: ['office', 'elegant'], season: 'cool' },
  { id: 'jacket', category: 'outerwear', label: 'Áo khoác ngắn', gender: 'u', keys: ['jean', 'jeans', 'bò', 'denim', 'kaki', 'jacket'], styles: ['street', 'basic'], season: 'cool' },

  // ----- Quần & chân váy
  { id: 'skirt-pleated', category: 'bottom', label: 'Chân váy xếp ly', gender: 'f', keys: ['xếp ly', 'xếp li', 'tennis'], requires: SKIRT, styles: ['cute', 'office'] },
  { id: 'skirt-pencil', category: 'bottom', label: 'Chân váy bút chì', gender: 'f', keys: ['bút chì', 'pencil', 'ôm'], requires: SKIRT, styles: ['office', 'elegant'] },
  { id: 'skirt-mini', category: 'bottom', label: 'Chân váy ngắn', gender: 'f', keys: ['ngắn', 'mini'], requires: SKIRT, styles: ['cute', 'street'], season: 'hot' },
  { id: 'skirt-maxi', category: 'bottom', label: 'Chân váy dài', gender: 'f', keys: ['dài', 'maxi', 'midi'], requires: SKIRT, styles: ['elegant', 'cute'] },
  { id: 'skirt-a', category: 'bottom', label: 'Chân váy chữ A', gender: 'f', keys: ['váy', 'skirt'], styles: ['cute', 'basic'] },
  { id: 'culottes', category: 'bottom', label: 'Quần culottes', gender: 'f', keys: ['culottes', 'culotte', 'lửng ống rộng'], styles: ['office', 'elegant'] },
  { id: 'leggings', category: 'bottom', label: 'Quần legging', gender: 'f', keys: ['legging', 'leggings', 'tregging'], styles: ['sport', 'basic'] },
  { id: 'jogger', category: 'bottom', label: 'Jogger / quần thể thao', gender: 'u', keys: ['jogger', 'thể thao', 'nỉ', 'bo gấu', 'bo ống'], styles: ['sport', 'street'] },
  { id: 'cargo', category: 'bottom', label: 'Quần túi hộp', gender: 'u', keys: ['cargo', 'túi hộp'], styles: ['street'] },
  { id: 'shorts', category: 'bottom', label: 'Quần short', gender: 'u', keys: ['short', 'shorts', 'đùi', 'sooc', 'soóc', 'ngố'], styles: ['basic', 'street'], season: 'hot' },
  { id: 'wide', category: 'bottom', label: 'Quần ống rộng', gender: 'u', keys: ['ống rộng', 'ống suông', 'suông', 'baggy', 'wide leg'], styles: ['street', 'elegant'] },
  { id: 'jeans', category: 'bottom', label: 'Quần jean', gender: 'u', keys: ['jean', 'jeans', 'bò', 'denim'], styles: ['basic', 'street'] },
  { id: 'chinos', category: 'bottom', label: 'Quần kaki', gender: 'u', keys: ['kaki', 'khaki', 'chino', 'chinos'], styles: ['basic', 'office'] },
  { id: 'trousers', category: 'bottom', label: 'Quần tây / âu', gender: 'u', keys: ['tây', 'âu', 'trouser', 'trousers', 'vải'], styles: ['office', 'elegant'] },

  // ----- Váy/đầm & đồ liền thân
  { id: 'overall', category: 'dress', label: 'Yếm', gender: 'u', keys: ['yếm', 'overall', 'overalls'], styles: ['cute', 'street'] },
  { id: 'jumpsuit', category: 'dress', label: 'Jumpsuit', gender: 'f', keys: ['jumpsuit', 'đồ bay'], styles: ['elegant', 'street'] },
  { id: 'aodai', category: 'dress', label: 'Áo dài', gender: 'f', keys: ['áo dài'], styles: ['elegant'] },
  { id: 'dress-slip', category: 'dress', label: 'Đầm hai dây', gender: 'f', keys: ['hai dây', '2 dây', 'slip'], styles: ['elegant', 'cute'], season: 'hot' },
  { id: 'babydoll', category: 'dress', label: 'Váy babydoll', gender: 'f', keys: ['babydoll', 'baby doll', 'búp bê'], styles: ['cute'], season: 'hot' },
  { id: 'dress-shirt', category: 'dress', label: 'Đầm sơ mi', gender: 'f', keys: ['sơ mi', 'shirt dress'], styles: ['office', 'basic'] },
  { id: 'dress-bodycon', category: 'dress', label: 'Đầm ôm', gender: 'f', keys: ['ôm', 'body', 'bodycon', 'bút chì'], styles: ['elegant'] },
  { id: 'dress-maxi', category: 'dress', label: 'Đầm maxi / dài', gender: 'f', keys: ['maxi', 'dài', 'midi'], styles: ['elegant', 'cute'] },
  { id: 'dress-a', category: 'dress', label: 'Đầm xoè', gender: 'f', keys: ['xoè', 'xòe', 'chữ a'], styles: ['cute', 'elegant'] },

  // ----- Giày dép
  { id: 'heel', category: 'shoes', label: 'Giày cao gót', gender: 'f', keys: ['cao gót', 'gót nhọn', 'heel', 'heels', 'guốc'], styles: ['elegant', 'office'] },
  { id: 'flats', category: 'shoes', label: 'Giày búp bê', gender: 'f', keys: ['búp bê', 'bệt', 'flat', 'flats', 'mary jane'], styles: ['cute', 'office'] },
  { id: 'tall-boot', category: 'shoes', label: 'Bốt cao cổ', gender: 'f', keys: ['bốt cao', 'boot cao', 'bốt đùi', 'đầu gối'], styles: ['elegant', 'street'], season: 'cold' },
  { id: 'ankle-boot', category: 'shoes', label: 'Bốt cổ ngắn', gender: 'u', keys: ['bốt', 'boot', 'boots', 'chelsea'], styles: ['street', 'elegant'], season: 'cool' },
  { id: 'hightop', category: 'shoes', label: 'Sneaker cổ cao', gender: 'u', keys: ['cổ cao', 'high top', 'hightop'], styles: ['street'] },
  { id: 'running', category: 'shoes', label: 'Giày chạy bộ', gender: 'u', keys: ['chạy bộ', 'running', 'thể thao', 'training'], styles: ['sport'] },
  { id: 'sandal', category: 'shoes', label: 'Sandal', gender: 'u', keys: ['sandal', 'sandals', 'quai hậu', 'xăng đan'], styles: ['basic', 'cute'], season: 'hot' },
  { id: 'slides', category: 'shoes', label: 'Dép lê / quai ngang', gender: 'u', keys: ['dép', 'quai ngang', 'slides', 'tổ ong'], styles: ['basic'], season: 'hot' },
  { id: 'mule', category: 'shoes', label: 'Giày mule / sục', gender: 'u', keys: ['mule', 'sục', 'clog', 'crocs'], styles: ['elegant', 'basic'] },
  { id: 'oxford', category: 'shoes', label: 'Giày tây', gender: 'u', keys: ['tây', 'oxford', 'derby', 'giày da'], styles: ['office', 'elegant'] },
  { id: 'loafer', category: 'shoes', label: 'Giày lười', gender: 'u', keys: ['lười', 'loafer', 'loafers', 'moccasin'], styles: ['office', 'elegant', 'basic'] },
  { id: 'sneaker', category: 'shoes', label: 'Sneaker', gender: 'u', keys: ['sneaker', 'sneakers'], styles: ['basic', 'street', 'sport'] },

  // ----- Túi
  { id: 'backpack', category: 'bag', label: 'Balo', gender: 'u', keys: ['balo', 'ba lô', 'backpack'], styles: ['street', 'basic'] },
  { id: 'beltbag', category: 'bag', label: 'Túi bao tử', gender: 'u', keys: ['bao tử', 'belt bag', 'đeo hông'], styles: ['street', 'sport'] },
  { id: 'briefcase', category: 'bag', label: 'Cặp công sở', gender: 'u', keys: ['cặp', 'công sở', 'briefcase', 'laptop'], styles: ['office'] },
  { id: 'clutch', category: 'bag', label: 'Clutch / ví cầm tay', gender: 'f', keys: ['clutch', 'cầm tay', 'ví'], styles: ['elegant'] },
  { id: 'crossbody', category: 'bag', label: 'Túi đeo chéo', gender: 'u', keys: ['đeo chéo', 'crossbody'], styles: ['street', 'basic'] },
  { id: 'shoulder', category: 'bag', label: 'Túi kẹp nách', gender: 'f', keys: ['kẹp nách', 'baguette', 'hobo', 'đeo vai'], styles: ['elegant', 'cute'] },
  { id: 'handbag', category: 'bag', label: 'Túi xách tay', gender: 'f', keys: ['xách tay', 'handbag', 'túi xách'], styles: ['elegant', 'office'] },
  { id: 'tote', category: 'bag', label: 'Túi tote', gender: 'u', keys: ['tote', 'vải', 'canvas'], styles: ['basic', 'office'] },

  // ----- Phụ kiện
  { id: 'tie', category: 'accessory', label: 'Cà vạt', gender: 'm', keys: ['cà vạt', 'caravat', 'tie'], styles: ['office', 'elegant'] },
  { id: 'belt', category: 'accessory', label: 'Thắt lưng', gender: 'u', keys: ['thắt lưng', 'dây lưng', 'dây nịt', 'belt'], styles: ['office', 'basic'] },
  { id: 'earrings', category: 'accessory', label: 'Bông tai', gender: 'f', keys: ['bông tai', 'khuyên tai', 'hoa tai'], styles: ['elegant', 'cute'] },
  { id: 'necklace', category: 'accessory', label: 'Dây chuyền', gender: 'u', keys: ['dây chuyền', 'vòng cổ', 'chuỗi', 'mặt dây'], styles: ['elegant'] },
  { id: 'bracelet', category: 'accessory', label: 'Vòng tay', gender: 'u', keys: ['vòng tay', 'lắc tay', 'lắc', 'vòng'], styles: ['elegant', 'cute'] },
  { id: 'hairclip', category: 'accessory', label: 'Kẹp tóc / nơ', gender: 'f', keys: ['kẹp tóc', 'nơ', 'cài tóc', 'băng đô', 'scrunchie', 'buộc tóc'], styles: ['cute'] },
  { id: 'socks', category: 'accessory', label: 'Tất / vớ', gender: 'u', keys: ['tất', 'vớ', 'socks'], styles: ['basic', 'sport'] },
  { id: 'watch', category: 'accessory', label: 'Đồng hồ', gender: 'u', keys: ['đồng hồ', 'watch'], styles: ['office', 'elegant', 'basic'] },
  { id: 'scarf', category: 'accessory', label: 'Khăn', gender: 'u', keys: ['khăn', 'scarf'], styles: ['elegant'], season: 'cold' },
  { id: 'sunglasses', category: 'accessory', label: 'Kính mát', gender: 'u', keys: ['kính mát', 'kính râm', 'sunglasses'], styles: ['street', 'basic'], season: 'hot' },
  { id: 'glasses', category: 'accessory', label: 'Kính gọng', gender: 'u', keys: ['kính', 'gọng', 'glasses'], styles: ['basic', 'office'] },
  { id: 'beanie', category: 'accessory', label: 'Mũ len', gender: 'u', keys: ['mũ len', 'nón len', 'beanie'], styles: ['street'], season: 'cold' },
  { id: 'bucket', category: 'accessory', label: 'Mũ bucket', gender: 'u', keys: ['bucket', 'tai bèo'], styles: ['street', 'cute'], season: 'hot' },
  { id: 'widebrim', category: 'accessory', label: 'Mũ rộng vành', gender: 'u', keys: ['rộng vành', 'vành', 'cói', 'fedora', 'phớt'], styles: ['elegant', 'cute'], season: 'hot' },
  { id: 'cap', category: 'accessory', label: 'Mũ lưỡi trai', gender: 'u', keys: ['lưỡi trai', 'cap', 'mũ', 'nón'], styles: ['street', 'sport'], season: 'hot' },
] as const satisfies readonly KindDef[]

export type KindId = (typeof KINDS)[number]['id']
export type KindInfo = (typeof KINDS)[number]

const KIND_MAP = new Map<string, KindInfo>(KINDS.map((k) => [k.id, k]))

/** Kiểu mặc định khi không đoán được. */
export const DEFAULT_KIND: Record<Category, KindId> = {
  top: 'tshirt',
  outerwear: 'jacket',
  bottom: 'trousers',
  dress: 'dress-a',
  shoes: 'sneaker',
  bag: 'tote',
  accessory: 'necklace',
}

export const isKindId = (v: unknown): v is KindId => typeof v === 'string' && KIND_MAP.has(v)
export const kindInfo = (id: KindId): KindInfo => KIND_MAP.get(id)!

/** Danh sách kiểu của một loại. Với giới tính Nam/Nữ, kiểu hợp giới tính đó đứng trước. */
export function kindsFor(category: Category, gender: Gender = 'all', includeOther = true): KindInfo[] {
  const list = KINDS.filter((k) => k.category === category)
  if (gender === 'all') return list
  const fits = list.filter((k) => kindAllowed(k.id, gender))
  return includeOther ? [...fits, ...list.filter((k) => !kindAllowed(k.id, gender))] : fits
}

/** Kiểu đồ này có hợp với giới tính đang chọn không. */
export function kindAllowed(kind: KindId, gender: Gender | undefined | null): boolean {
  if (!gender || gender === 'all') return true
  const g = kindInfo(kind).gender
  return g === 'u' || (g === 'f' && gender === 'female') || (g === 'm' && gender === 'male')
}

const compiled = KINDS.map((k) => ({
  kind: k,
  test: makeContains([...k.keys]),
  requires: 'requires' in k && k.requires ? makeContains([...k.requires]) : null,
}))

/** Đoán kiểu dáng từ tên (đã biết loại). */
export function guessKind(name: string, category: Category): KindId {
  const tokens = tokenize(name)
  for (const c of compiled) {
    if (c.kind.category !== category) continue
    if (c.requires && !c.requires(tokens)) continue
    if (c.test(tokens)) return c.kind.id
  }
  return DEFAULT_KIND[category]
}

/** Kiểu của một món: lấy kiểu đã lưu, nếu chưa có thì đoán từ tên. */
export function itemKind(item: { kind?: KindId; name: string; category: Category }): KindId {
  if (item.kind && kindInfo(item.kind).category === item.category) return item.kind
  return guessKind(item.name, item.category)
}

// ---------------------------------------------------------------- Hoạ tiết

export const PATTERNS = ['solid', 'stripe', 'check', 'dots', 'floral', 'animal', 'camo', 'graphic'] as const
export type Pattern = (typeof PATTERNS)[number]
export const PATTERN_LABEL: Record<Pattern, string> = {
  solid: 'Trơn',
  stripe: 'Kẻ sọc',
  check: 'Caro',
  dots: 'Chấm bi',
  floral: 'Hoa',
  animal: 'Da báo',
  camo: 'Rằn ri',
  graphic: 'In hình/chữ',
}
export const isPattern = (v: unknown): v is Pattern => PATTERNS.includes(v as Pattern)

const PATTERN_KEYS: Array<[Pattern, ReturnType<typeof makeContains>]> = [
  ['stripe', makeContains(['kẻ sọc', 'sọc', 'kẻ ngang', 'kẻ dọc', 'stripe', 'striped'])],
  ['check', makeContains(['caro', 'ca rô', 'kẻ ô', 'kẻ caro', 'plaid', 'tartan', 'check'])],
  ['dots', makeContains(['chấm bi', 'bi', 'polka', 'dot', 'dots'])],
  ['floral', makeContains(['hoa', 'hoa nhí', 'floral', 'thổ cẩm'])],
  ['animal', makeContains(['da báo', 'báo', 'leopard', 'da rắn', 'ngựa vằn', 'bò sữa'])],
  ['camo', makeContains(['rằn ri', 'camo', 'camouflage'])],
  ['graphic', makeContains(['in hình', 'in chữ', 'hình in', 'graphic', 'logo', 'họa tiết in', 'hoạ tiết in'])],
]

/** Đoán hoạ tiết từ tên ("áo sơ mi kẻ sọc" → kẻ sọc). Mặc định: trơn. */
export function guessPattern(name: string): Pattern {
  // "hoa tai" là bông tai, không phải hoạ tiết hoa.
  const tokens = tokenize(name.normalize('NFC').toLowerCase().replace(/hoa tai/g, ' '))
  for (const [p, test] of PATTERN_KEYS) if (test(tokens)) return p
  return 'solid'
}
