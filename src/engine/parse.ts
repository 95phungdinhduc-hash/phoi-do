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
import { guessKind, guessPattern, kindInfo, type KindId, type Pattern } from './kinds'

import { makeContains, makeMatcher, stripDiacritics, tokenize, type Table } from './text'

export { stripDiacritics, tokenize }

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
      'trench',
      'cardigan len',
      'áo phao',
      'áo dù',
      'áo kimono',
      'áo poncho',
      'áo parka',
      'áo varsity',
      'áo bóng chày',
      'áo lông cừu',
      'áo da',
      'áo peacoat',
      'kimono',
      'poncho',
      'parka',
      'peacoat',
      'coat',
      'trench coat',
    ] as const
  ).map((k): [string, Category] => [k, 'outerwear']),
  // Váy/Đầm liền thân
  ...(['váy', 'đầm', 'dress', 'jumpsuit', 'áo dài', 'váy yếm', 'quần yếm', 'yếm', 'overall', 'đồ bay', 'sườn xám', 'xường xám', 'playsuit', 'romper'] as const).map(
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
      'quần giả váy',
      'skort',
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
      'sục',
      'shoes',
    ] as const
  ).map((k): [string, Category] => [k, 'shoes']),
  // Túi
  ...(['túi', 'giỏ', 'balo', 'ba lô', 'cặp', 'ví', 'clutch', 'tote', 'bag', 'backpack'] as const).map(
    (k): [string, Category] => [k, 'bag'],
  ),
  // Trang sức
  ...(
    [
      'trang sức',
      'nữ trang',
      'jewelry',
      'vòng',
      'vòng cổ',
      'vòng tay',
      'lắc',
      'kiềng',
      'dây chuyền',
      'mặt dây',
      'mặt dây chuyền',
      'chuỗi ngọc trai',
      'chuỗi hạt',
      'ngọc trai',
      'ngọc bội',
      'mặt phật',
      'thẻ bài',
      'bông tai',
      'khuyên tai',
      'hoa tai',
      'khuyên',
      'nhẫn',
      'trâm',
      'trâm cài tóc',
      'cài áo',
      'ghim cài',
      'ghim ve',
      'cài ve',
      'choker',
      'măng sét',
      'khuy măng sét',
      'kẹp cà vạt',
      'ghim cà vạt',
      'vương miện',
      'tiara',
      'dây đeo kính',
      'dây kính',
      'body chain',
      'xích eo',
      'ear cuff',
      'kẹp vành tai',
      'locket',
      'charm',
      'pandora',
      'trầm hương',
      'cẩm thạch',
      'bangle',
      'bracelet',
      'necklace',
      'earring',
      'earrings',
      'anklet',
      'brooch',
    ] as const
  ).map((k): [string, Category] => [k, 'jewelry']),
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
      'đồng hồ',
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
      'khẩu trang',
      'ô',
      'dù che',
      'cây dù',
      'dây đeo quần',
      'bandana',
      'scrunchie',
      'cột tóc',
      'bờm',
      'găng',
      'umbrella',
      'mask',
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

const pairs = (id: ColorId, words: string[]): Table<ColorId> => words.map((w): [string, ColorId] => [w, id])


const COLOR_TABLE: Table<ColorId> = [
  // ----- Trung tính
  ...pairs('white', ['trắng', 'white', 'trắng tinh', 'trắng muốt']),
  ...pairs('cream', ['kem', 'màu kem', 'cream', 'ngà', 'trắng ngà', 'trắng kem', 'trắng sữa', 'off white', 'ivory']),
  ...pairs('beige', ['be', 'màu be', 'beige', 'nude', 'màu cát', 'cát']),
  ...pairs('khaki', ['khaki', 'màu kaki', 'xanh kaki', 'vàng kaki']),
  ...pairs('camel', ['camel', 'nâu camel', 'nâu sữa', 'nâu bò', 'nâu caramel', 'caramel', 'cà phê sữa', 'nâu lạc đà', 'da bò']),
  ...pairs('taupe', ['taupe', 'xám nâu', 'nâu xám', 'xám be', 'greige']),
  ...pairs('brown', ['nâu', 'brown', 'nâu đất', 'nâu tây']),
  ...pairs('chocolate', ['socola', 'sô cô la', 'chocolate', 'nâu đậm', 'nâu sẫm', 'nâu socola', 'cà phê', 'nâu cà phê']),
  ...pairs('lightgray', ['xám nhạt', 'ghi nhạt', 'xám tro', 'tro', 'xám khói', 'light grey', 'light gray', 'melange']),
  ...pairs('gray', ['xám', 'ghi', 'grey', 'gray']),
  ...pairs('charcoal', ['xám than', 'xám đậm', 'ghi đậm', 'than chì', 'charcoal', 'xám chì', 'xám lông chuột', 'lông chuột']),
  ...pairs('black', ['đen', 'black', 'mun', 'đen tuyền']),
  ...pairs('navy', ['navy', 'xanh navy', 'xanh than', 'xanh tím than', 'tím than', 'xanh đen', 'xanh đậm']),
  ...pairs('denim', ['denim', 'xanh jean', 'xanh bò', 'jean đậm', 'bò', 'màu bò']),
  ...pairs('lightdenim', ['jean nhạt', 'xanh jean nhạt', 'jean bạc', 'jean sáng', 'bò nhạt', 'xanh bò nhạt', 'wash nhạt']),
  // ----- Ánh kim
  ...pairs('silver', ['bạc', 'silver', 'ánh bạc', 'nhũ bạc', 'màu bạc', 'bạch kim', 'platinum', 'titan', 'inox', 'thép không gỉ']),
  ...pairs('gold', ['gold', 'vàng gold', 'nhũ vàng', 'vàng kim', 'ánh kim', 'champagne', 'vàng ta', 'vàng tây', 'mạ vàng', 'vàng 18k', '18k', '24k']),
  ...pairs('rosegold', ['vàng hồng', 'rose gold', 'rosegold', 'hồng kim', 'mạ vàng hồng']),
  ...pairs('bronze', ['màu đồng', 'vàng đồng', 'đồng thau', 'đồng đỏ', 'ánh đồng', 'bronze', 'copper']),
  // ----- Đỏ & hồng
  ...pairs('red', ['đỏ', 'red', 'đỏ tươi', 'đỏ cờ', 'đỏ son', 'đỏ ớt']),
  ...pairs('burgundy', ['đỏ đô', 'đô', 'đỏ rượu', 'đỏ rượu vang', 'rượu vang', 'đỏ mận', 'đỏ đậm', 'burgundy', 'maroon', 'đỏ mận chín']),
  ...pairs('coral', ['san hô', 'coral', 'đỏ cam', 'hồng cam', 'cam san hô', 'đỏ san hô']),
  ...pairs('blush', ['hồng phấn', 'hồng pastel', 'hồng nhạt', 'hồng baby', 'baby pink', 'hồng sữa', 'hồng nude', 'blush']),
  ...pairs('pink', ['hồng', 'pink']),
  ...pairs('fuchsia', ['hồng cánh sen', 'cánh sen', 'hồng sen', 'hồng đậm', 'hồng neon', 'fuchsia', 'magenta', 'hồng tím', 'hot pink']),
  ...pairs('dustyrose', ['hồng đất', 'hồng tro', 'hồng ruốc', 'dusty pink', 'dusty rose', 'hồng khói', 'hồng gỗ']),
  // ----- Cam & vàng
  ...pairs('orange', ['cam', 'orange', 'cam tươi']),
  ...pairs('rust', ['cam đất', 'cam gạch', 'gạch', 'đỏ gạch', 'nâu gạch', 'cam cháy', 'rust', 'terracotta']),
  ...pairs('peach', ['cam đào', 'đào', 'peach', 'cam nhạt', 'cam sữa', 'cam pastel', 'hồng đào']),
  ...pairs('yellow', ['vàng', 'yellow', 'vàng tươi']),
  ...pairs('mustard', ['vàng mù tạt', 'mù tạt', 'mustard', 'vàng nghệ', 'nghệ', 'vàng đất', 'vàng bò']),
  ...pairs('butter', ['vàng bơ', 'vàng nhạt', 'vàng kem', 'vàng pastel', 'butter', 'vàng sữa']),
  // ----- Xanh lá
  ...pairs('lime', ['xanh chuối', 'xanh nõn chuối', 'nõn chuối', 'vàng chanh', 'xanh chanh', 'xanh neon', 'lime', 'dạ quang']),
  ...pairs('green', ['xanh lá', 'xanh lá cây', 'xanh lục', 'xanh két', 'green', 'xanh cây']),
  ...pairs('mint', ['xanh mint', 'mint', 'xanh bạc hà', 'bạc hà', 'xanh non', 'xanh lá nhạt', 'xanh pastel']),
  ...pairs('sage', ['xanh xô thơm', 'xô thơm', 'sage', 'xanh xám', 'xanh lá xám', 'xanh matcha', 'matcha']),
  ...pairs('olive', ['xanh rêu', 'rêu', 'olive', 'xanh olive', 'xanh lính', 'xanh quân đội', 'army']),
  ...pairs('emerald', ['xanh lục bảo', 'lục bảo', 'emerald', 'xanh ngọc lục bảo', 'xanh lá đậm', 'xanh rừng']),
  // ----- Xanh dương
  ...pairs('turquoise', ['xanh ngọc', 'turquoise', 'xanh ngọc bích', 'xanh tiffany', 'tiffany', 'xanh aqua', 'aqua']),
  ...pairs('teal', ['xanh cổ vịt', 'cổ vịt', 'teal', 'xanh lam ngọc', 'xanh petrol', 'xanh rêu biển']),
  ...pairs('sky', ['xanh da trời', 'da trời', 'xanh trời', 'xanh baby', 'xanh nhạt', 'xanh dương nhạt', 'sky', 'baby blue', 'xanh biển nhạt']),
  ...pairs('blue', ['xanh', 'xanh dương', 'xanh biển', 'xanh nước biển', 'xanh lam', 'blue']),
  ...pairs('cobalt', ['xanh coban', 'coban', 'cobalt', 'xanh hoàng gia', 'xanh royal', 'royal blue', 'xanh dương đậm', 'xanh bích', 'xanh klein']),
  // ----- Tím
  ...pairs('lavender', ['tím lavender', 'lavender', 'oải hương', 'tím nhạt', 'tím pastel', 'tím khoai môn', 'khoai môn', 'tím lilac', 'lilac', 'tím sữa']),
  ...pairs('purple', ['tím', 'purple', 'tím violet', 'violet']),
  ...pairs('plum', ['tím mận', 'mận', 'plum', 'tím đậm', 'tím than đỏ', 'tím rượu', 'tím nho', 'nho']),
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
  /** Kiểu dáng (chỉ có khi đoán được loại). */
  kind: KindId | null
  pattern: Pattern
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
    // "quần jean xanh" → "xanh" ở đây là màu jean, không phải xanh dương;
    // "quần jean xanh nhạt" → jean nhạt.
    if (isDenim && (m.value === 'blue' || m.value === 'sky')) {
      const light = m.value === 'sky' || tokens.includes('nhạt') || tokens.includes('nhat')
      if (m.value === 'sky' || (m.len === 1 && tokens[m.pos] === 'xanh')) return light ? 'lightdenim' : 'denim'
    }
    return m.value
  }
  if (isDenim) return 'denim'
  if (KAKI_HINT(tokens)) return 'khaki'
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
  const category = guessCategory(name)
  const kind = category ? guessKind(name, category) : null
  let styles = guessStyles(name)
  let season = guessSeason(name)
  // Không có từ khoá phong cách/mùa riêng → dùng gợi ý của kiểu dáng (ví dụ áo phao → Lạnh).
  if (kind) {
    const info = kindInfo(kind)
    if (styles.length === 1 && styles[0] === 'basic') styles = [...info.styles]
    else styles = Array.from(new Set([...styles, ...info.styles])).slice(0, 3)
    if (season === 'all' && 'season' in info && info.season) season = info.season
  }
  return { name, category, color: guessColor(name), styles, season, kind, pattern: guessPattern(name) }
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
