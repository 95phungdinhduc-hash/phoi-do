/**
 * Đoán Loại, Màu (và gợi ý Phong cách, Mùa) từ tên món đồ tiếng Việt.
 *
 * Cách làm: tách tên thành các từ, tìm từ khoá xuất hiện SỚM NHẤT (ở cùng vị trí thì
 * ưu tiên cụm dài hơn). Tiếng Việt đặt danh từ chính ở đầu ("quần jean xanh",
 * "áo khoác jean") nên từ khoá đầu tiên gần như luôn là loại đồ.
 * Từ gõ không dấu ("ao thun den") vẫn được nhận ra.
 */
import type { Category, Season, Style } from './catalog'
import type { ColorId } from './colors'

/** Bỏ dấu tiếng Việt: "Đầm hồng" → "Dam hong". */
export function stripDiacritics(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
}

export function tokenize(s: string): string[] {
  return s
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
}

const isAscii = (s: string) => stripDiacritics(s) === s

type Table<V> = Array<[string, V]>

interface Match<V> {
  value: V
  pos: number
  len: number
}

/** Một từ khoá đã tách từ: dạng có dấu và dạng bỏ dấu. */
interface Keyword {
  exact: string[]
  plain: string[]
}

const toKeyword = (kw: string): Keyword => ({
  exact: tokenize(kw),
  plain: tokenize(stripDiacritics(kw)),
})

/**
 * Từ trong tên khớp với từ khoá nếu giống hệt, hoặc nếu từ đó được gõ không dấu
 * và giống dạng bỏ dấu của từ khoá ("den" khớp "đen", nhưng "đẹp" không khớp "dép").
 */
function matchesAt(tokens: string[], i: number, kw: Keyword): boolean {
  if (i + kw.exact.length > tokens.length) return false
  for (let k = 0; k < kw.exact.length; k++) {
    const t = tokens[i + k]
    if (t !== kw.exact[k] && !(isAscii(t) && t === kw.plain[k])) return false
  }
  return true
}

/** Tìm từ khoá xuất hiện sớm nhất; cùng vị trí thì lấy cụm dài hơn; hoà thì lấy cái đứng trước trong bảng. */
function makeMatcher<V>(table: Table<V>) {
  const entries = table.map(([kw, v]) => [toKeyword(kw), v] as const)
  return (tokens: string[]): Match<V> | null => {
    let best: Match<V> | null = null
    for (const [kw, value] of entries) {
      const limit = best ? best.pos : tokens.length - 1
      for (let i = 0; i <= limit; i++) {
        if (matchesAt(tokens, i, kw)) {
          if (!best || i < best.pos || kw.exact.length > best.len) {
            best = { value, pos: i, len: kw.exact.length }
          }
          break
        }
      }
    }
    return best
  }
}

function makeContains(keywords: string[]) {
  const kws = keywords.map(toKeyword)
  return (tokens: string[]): boolean =>
    kws.some((kw) => tokens.some((_, i) => matchesAt(tokens, i, kw)))
}

// ---------------------------------------------------------------- Loại đồ

const CATEGORY_TABLE: Table<Category> = [
  // Áo khoác (đặt các cụm "áo ..." cụ thể để thắng chữ "áo" chung chung)
  ...(
    [
      'áo khoác',
      'khoác',
      'áo hoodie',
      'hoodie',
      'áo blazer',
      'blazer',
      'áo vest',
      'vest',
      'áo cardigan',
      'cardigan',
      'áo gió',
      'áo phao',
      'áo dạ',
      'áo măng tô',
      'măng tô',
      'áo bomber',
      'bomber',
      'áo choàng',
      'áo gile',
      'gile',
      'gilet',
      'áo jacket',
      'jacket',
      'coat',
      'trench coat',
    ] as const
  ).map((k): [string, Category] => [k, 'outerwear']),
  // Váy/Đầm liền thân
  ...(['váy', 'đầm', 'dress', 'jumpsuit', 'áo dài', 'váy yếm'] as const).map(
    (k): [string, Category] => [k, 'dress'],
  ),
  // Quần / chân váy
  ...(
    [
      'quần',
      'chân váy',
      'skirt',
      'jean',
      'jeans',
      'short',
      'shorts',
      'legging',
      'jogger',
      'pants',
      'culottes',
    ] as const
  ).map((k): [string, Category] => [k, 'bottom']),
  // Giày dép
  ...(
    [
      'giày',
      'giầy',
      'dép',
      'sandal',
      'sandals',
      'sneaker',
      'sneakers',
      'boot',
      'boots',
      'bốt',
      'guốc',
      'cao gót',
      'loafer',
      'loafers',
      'giày lười',
      'mule',
      'slip on',
      'crocs',
      'shoes',
    ] as const
  ).map((k): [string, Category] => [k, 'shoes']),
  // Túi
  ...(['túi', 'giỏ', 'balo', 'ba lô', 'cặp', 'ví', 'clutch', 'tote', 'bag'] as const).map(
    (k): [string, Category] => [k, 'bag'],
  ),
  // Phụ kiện
  ...(
    [
      'mũ',
      'nón',
      'kính',
      'mắt kính',
      'thắt lưng',
      'dây lưng',
      'belt',
      'khăn',
      'vòng',
      'lắc',
      'dây chuyền',
      'đồng hồ',
      'bông tai',
      'khuyên tai',
      'hoa tai',
      'nhẫn',
      'kẹp tóc',
      'cài tóc',
      'băng đô',
      'cà vạt',
      'nơ',
      'tất',
      'vớ',
      'găng tay',
      'cap',
      'hat',
      'watch',
      'scarf',
    ] as const
  ).map((k): [string, Category] => [k, 'accessory']),
  // Áo (để cuối; "áo" chung chung)
  ...(
    [
      'áo',
      'sơ mi',
      'thun',
      'phông',
      'polo',
      't shirt',
      'tee',
      'croptop',
      'crop top',
      'blouse',
      'tank top',
      'ba lỗ',
      'hai dây',
      'sweater',
      'shirt',
      'top',
    ] as const
  ).map((k): [string, Category] => [k, 'top']),
]

// ---------------------------------------------------------------- Màu

const COLOR_TABLE: Table<ColorId> = [
  ['trắng', 'white'],
  ['white', 'white'],
  ['trắng tinh', 'white'],
  ['kem', 'cream'],
  ['màu kem', 'cream'],
  ['cream', 'cream'],
  ['ngà', 'cream'],
  ['trắng kem', 'cream'],
  ['trắng sữa', 'cream'],
  ['off white', 'cream'],
  ['be', 'beige'],
  ['màu be', 'beige'],
  ['beige', 'beige'],
  ['nude', 'beige'],
  ['màu cát', 'beige'],
  ['khaki', 'beige'],
  ['nâu', 'brown'],
  ['brown', 'brown'],
  ['nâu đất', 'brown'],
  ['cà phê', 'brown'],
  ['camel', 'brown'],
  ['socola', 'brown'],
  ['chocolate', 'brown'],
  ['xám', 'gray'],
  ['ghi', 'gray'],
  ['grey', 'gray'],
  ['gray', 'gray'],
  ['bạc', 'gray'],
  ['silver', 'gray'],
  ['tro', 'gray'],
  ['đen', 'black'],
  ['black', 'black'],
  ['mun', 'black'],
  ['navy', 'navy'],
  ['xanh navy', 'navy'],
  ['xanh than', 'navy'],
  ['xanh tím than', 'navy'],
  ['tím than', 'navy'],
  ['xanh đen', 'navy'],
  ['xanh đậm', 'navy'],
  ['denim', 'denim'],
  ['xanh jean', 'denim'],
  ['xanh bò', 'denim'],
  ['xanh', 'blue'],
  ['xanh dương', 'blue'],
  ['xanh da trời', 'blue'],
  ['xanh biển', 'blue'],
  ['xanh nước biển', 'blue'],
  ['xanh lam', 'blue'],
  ['xanh coban', 'blue'],
  ['xanh baby', 'blue'],
  ['blue', 'blue'],
  ['xanh lá', 'green'],
  ['xanh lá cây', 'green'],
  ['xanh lục', 'green'],
  ['xanh mint', 'green'],
  ['xanh bạc hà', 'green'],
  ['bạc hà', 'green'],
  ['mint', 'green'],
  ['xanh ngọc', 'green'],
  ['xanh non', 'green'],
  ['xanh két', 'green'],
  ['green', 'green'],
  ['xanh rêu', 'olive'],
  ['rêu', 'olive'],
  ['olive', 'olive'],
  ['xanh olive', 'olive'],
  ['xanh lính', 'olive'],
  ['xanh quân đội', 'olive'],
  ['đỏ', 'red'],
  ['red', 'red'],
  ['đỏ tươi', 'red'],
  ['đỏ đô', 'burgundy'],
  ['đô', 'burgundy'],
  ['đỏ rượu', 'burgundy'],
  ['đỏ rượu vang', 'burgundy'],
  ['rượu vang', 'burgundy'],
  ['đỏ mận', 'burgundy'],
  ['mận', 'burgundy'],
  ['đỏ đậm', 'burgundy'],
  ['burgundy', 'burgundy'],
  ['hồng', 'pink'],
  ['pink', 'pink'],
  ['hồng pastel', 'pink'],
  ['hồng phấn', 'pink'],
  ['vàng', 'yellow'],
  ['yellow', 'yellow'],
  ['vàng nhạt', 'yellow'],
  ['vàng chanh', 'yellow'],
  ['mù tạt', 'yellow'],
  ['gold', 'yellow'],
  ['cam', 'orange'],
  ['orange', 'orange'],
  ['cam đất', 'orange'],
  ['cam cháy', 'orange'],
  ['tím', 'purple'],
  ['purple', 'purple'],
  ['lavender', 'purple'],
  ['oải hương', 'purple'],
]

const DENIM_HINT = makeContains(['jean', 'jeans', 'denim', 'quần bò', 'áo bò', 'váy bò', 'khoác bò'])
const KAKI_HINT = makeContains(['kaki', 'khaki'])

// ---------------------------------------------------------------- Phong cách & mùa

const STYLE_HINTS: Array<[Style, ReturnType<typeof makeContains>]> = [
  [
    'office',
    makeContains(['sơ mi', 'công sở', 'quần tây', 'quần âu', 'vest', 'blazer', 'cao gót', 'giày lười', 'loafer', 'bút chì', 'oxford', 'cà vạt']),
  ],
  [
    'elegant',
    makeContains(['đầm', 'lụa', 'satin', 'cao gót', 'clutch', 'dự tiệc', 'dạ hội', 'ren', 'blazer', 'măng tô', 'ngọc trai', 'đồng hồ', 'áo dài']),
  ],
  [
    'street',
    makeContains(['hoodie', 'jean', 'jeans', 'cargo', 'bomber', 'oversize', 'sneaker', 'lưỡi trai', 'đeo chéo', 'balo', 'ba lô', 'graphic', 'in hình', 'rách', 'bò']),
  ],
  [
    'sport',
    makeContains(['thể thao', 'jogger', 'legging', 'chạy bộ', 'gym', 'yoga', 'running', 'tập', 'ba lỗ', 'polo']),
  ],
  [
    'cute',
    makeContains(['babydoll', 'nơ', 'hoa nhí', 'hoa', 'bèo', 'croptop', 'crop top', 'yếm', 'xếp ly', 'kẹp tóc', 'pastel', 'len']),
  ],
]

const COLD_HINT = makeContains(['dạ', 'phao', 'măng tô', 'boot', 'boots', 'bốt', 'khăn', 'nỉ', 'lông', 'giữ nhiệt', 'cổ lọ', 'găng tay', 'coat'])
const COOL_HINT = makeContains(['len', 'cardigan', 'hoodie', 'blazer', 'áo khoác', 'khoác', 'jacket', 'bomber', 'dài tay', 'tay dài', 'áo gió', 'vest', 'sweater'])
const HOT_HINT = makeContains(['short', 'shorts', 'hai dây', 'ba lỗ', 'tank top', 'sandal', 'dép', 'croptop', 'crop top', 'cộc tay', 'ngắn tay', 'tay ngắn', 'linen', 'đũi', 'lanh', 'kính mát', 'mũ cói', 'cói'])

const matchCategory = makeMatcher(CATEGORY_TABLE)
const matchColor = makeMatcher(COLOR_TABLE)

export interface ParsedItem {
  /** Tên đã làm sạch (bỏ gạch đầu dòng, số thứ tự). */
  name: string
  /** null = không đoán được, người dùng cần chọn. */
  category: Category | null
  color: ColorId | null
  styles: Style[]
  season: Season
}

/** Làm sạch một dòng: bỏ "- ", "• ", "1. ", "2) ", "[ ] " ở đầu và dấu câu ở cuối. */
export function cleanName(line: string): string {
  return line
    .normalize('NFC')
    .replace(/^\s*(?:[-*•+·–—✓✔☐☑▪►>]+|\d+[.)\]:-]|\[\s?[xX]?\s?\])\s*/u, '')
    .replace(/[\s,;.]+$/u, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function guessCategory(name: string): Category | null {
  return matchCategory(tokenize(name))?.value ?? null
}

export function guessColor(name: string): ColorId | null {
  const tokens = tokenize(name)
  const m = matchColor(tokens)
  const isDenim = DENIM_HINT(tokens)
  if (m) {
    // "quần jean xanh" → "xanh" ở đây là màu jean, không phải xanh dương.
    const bareXanh = m.value === 'blue' && m.len === 1 && tokens[m.pos] === 'xanh'
    if (bareXanh && isDenim) return 'denim'
    return m.value
  }
  if (isDenim) return 'denim'
  if (KAKI_HINT(tokens)) return 'beige'
  return null
}

export function guessStyles(name: string): Style[] {
  const tokens = tokenize(name)
  const styles = STYLE_HINTS.filter(([, test]) => test(tokens)).map(([s]) => s)
  return styles.length ? styles : ['basic']
}

export function guessSeason(name: string): Season {
  const tokens = tokenize(name)
  if (COLD_HINT(tokens)) return 'cold'
  if (COOL_HINT(tokens)) return 'cool'
  if (HOT_HINT(tokens)) return 'hot'
  return 'all'
}

export function parseItem(line: string): ParsedItem {
  const name = cleanName(line)
  return {
    name,
    category: guessCategory(name),
    color: guessColor(name),
    styles: guessStyles(name),
    season: guessSeason(name),
  }
}

/**
 * Tách văn bản dán vào thành danh sách món. Mỗi dòng một món; nếu chỉ có một dòng
 * mà có dấu phẩy thì tách theo dấu phẩy. Dòng trống bị bỏ qua.
 */
export function parseList(text: string): ParsedItem[] {
  let lines = text.split(/\r?\n|;/)
  const nonEmpty = lines.filter((l) => l.trim())
  if (nonEmpty.length === 1 && nonEmpty[0].includes(',')) lines = nonEmpty[0].split(',')
  return lines
    .map(cleanName)
    .filter((l) => l.length > 0)
    .map(parseItem)
}
