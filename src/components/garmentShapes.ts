/**
 * Hình vẽ vector (khung 100×100) cho từng kiểu đồ.
 *  - body: thân chính, tô màu món đồ (và hoạ tiết nếu có)
 *  - under: vẽ trước thân, màu trắng ngà (ví dụ quần trắng dưới áo dài)
 *  - dark: mảng màu đậm hơn (cổ áo, đế giày, quai…)
 *  - light: mảng màu sáng (đế sneaker, cúc áo, mặt đồng hồ…)
 *  - lines: đường chi tiết (đường may, nếp gấp, dây giày…)
 *  - strokes: nét vẽ bằng chính màu món đồ (quai túi, dây chuyền…)
 */
import type { KindId } from '../engine'

export interface Shape {
  body: string
  under?: string
  dark?: string
  light?: string
  lines?: string
  strokes?: string
  /** Độ đậm của thân (kính gọng: tròng trong suốt). */
  bodyOpacity?: number
  /** Dùng quy tắc tô even-odd (vòng tay rỗng ở giữa). */
  evenOdd?: boolean
}

const dot = (x: number, y: number, r = 1.7) => `M${x + r} ${y} a${r} ${r} 0 1 1 ${-2 * r} 0 a${r} ${r} 0 1 1 ${2 * r} 0 Z`
const dots = (pts: Array<[number, number]>, r?: number) => pts.map(([x, y]) => dot(x, y, r)).join(' ')

// ---------------------------------------------------------------- Áo
const TSHIRT = 'M36 13 L45 9 Q50 16 55 9 L64 13 L86 26 L79 41 L69 36 L69 88 Q50 91 31 88 L31 36 L21 41 L14 26 Z'
const LONGSLEEVE = 'M36 12 Q50 21 64 12 L80 20 L90 72 L80 75 L72 42 L72 88 L28 88 L28 42 L20 75 L10 72 L20 20 Z'
const SHIRT = 'M37 11 L45 8 L50 16 L55 8 L63 11 L80 21 L90 70 L81 73 L72 41 L72 90 L28 90 L28 41 L19 73 L10 70 L20 21 Z'
const COLLAR = 'M45 8 L50 16 L44 22 L40 11 Z M55 8 L50 16 L56 22 L60 11 Z'

// ---------------------------------------------------------------- Áo khoác
const BLAZER = 'M35 9 L44 6 L50 30 L56 6 L65 9 L84 19 L93 76 L82 78 L77 44 L77 92 L23 92 L23 44 L18 78 L7 76 L16 19 Z'
const LONGCOAT = 'M35 7 L44 4 L50 26 L56 4 L65 7 L84 17 L93 80 L82 82 L77 42 L78 98 L22 98 L23 42 L18 82 L7 80 L16 17 Z'
const JACKET = 'M34 10 L44 7 L50 18 L56 7 L66 10 L84 20 L92 66 L82 68 L76 40 L76 76 L24 76 L24 40 L18 68 L8 66 L16 20 Z'

// ---------------------------------------------------------------- Quần
const PANTS = 'M27 8 H73 L79 93 H56 L50 34 L44 93 H21 Z'
const PANTS_POCKETS = 'M27 15 H73 M50 15 V33 M35 19 Q36 26 31 28 M65 19 Q64 26 69 28'

// ---------------------------------------------------------------- Giày
const SNEAKER = 'M7 66 Q7 50 18 47 L33 44 Q39 34 51 36 L62 44 Q82 48 91 58 Q95 64 93 70 V72 H7 Z'
const SNEAKER_SOLE = 'M6 67 H94 V73 Q94 79 88 79 H12 Q6 79 6 73 Z'

export const SHAPES: Record<KindId, Shape> = {
  // ===== Áo
  tshirt: { body: TSHIRT, lines: 'M45 9 Q50 18 55 9 M33 83 Q50 86 67 83 M24 37 L29 34 M76 37 L71 34' },
  polo: {
    body: TSHIRT,
    dark: 'M43 9 L50 14 L45 20 L40 12 Z M57 9 L50 14 L55 20 L60 12 Z',
    lines: 'M50 14 V32 M33 83 Q50 86 67 83',
    light: dots([[52.5, 22], [52.5, 28]], 1.4),
  },
  shirt: { body: SHIRT, dark: COLLAR, lines: 'M50 16 V90 M81 73 L83.5 66 M19 73 L16.5 66', light: dots([[53.5, 31], [53.5, 45], [53.5, 59], [53.5, 73]]) },
  'shirt-short': {
    body: 'M37 11 L45 8 L50 16 L55 8 L63 11 L84 24 L78 40 L72 37 L72 90 L28 90 L28 37 L22 40 L16 24 Z',
    dark: COLLAR,
    lines: 'M50 16 V90 M58 30 H67 V39 H58 Z',
    light: dots([[53.5, 31], [53.5, 45], [53.5, 59], [53.5, 73]]),
  },
  blouse: {
    body: 'M38 12 Q50 20 62 12 L72 14 Q88 18 86 34 Q84 42 76 40 L72 38 L70 60 Q76 76 78 88 Q50 92 22 88 Q24 76 30 60 L28 38 L24 40 Q16 42 14 34 Q12 18 28 14 Z',
    lines: 'M41 14 Q50 22 59 14 M47 19 L44 28 M53 19 L56 28 M30 60 Q50 64 70 60 M24 40 Q20 30 26 18 M76 40 Q80 30 74 18',
  },
  tank: { body: 'M38 8 Q40 22 50 22 Q60 22 62 8 L68 9 Q66 24 72 32 L72 90 Q50 93 28 90 L28 32 Q34 24 32 9 Z', lines: 'M33 86 Q50 89 67 86' },
  camisole: {
    strokes: 'M37 6 L35 28 M63 6 L65 28',
    body: 'M33 28 Q50 37 67 28 Q72 40 70 52 L74 88 Q50 92 26 88 L30 52 Q28 40 33 28 Z',
    lines: 'M34 31 Q50 40 66 31',
  },
  crop: { body: 'M36 22 L45 18 Q50 25 55 18 L64 22 L84 34 L78 47 L69 43 L69 66 Q50 69 31 66 L31 43 L22 47 L16 34 Z', lines: 'M45 18 Q50 27 55 18 M33 62 Q50 65 67 62' },
  sweater: {
    body: LONGSLEEVE,
    lines: 'M39 13 Q50 23 61 13 M28 82 H72 M12 65 L20.5 63 M88 65 L79.5 63 M43 32 Q47 38 43 44 Q39 50 43 56 Q47 62 43 68 M57 32 Q53 38 57 44 Q61 50 57 56 Q53 62 57 68',
  },
  sweatshirt: { body: LONGSLEEVE, lines: 'M39 13 Q50 23 61 13 M28 82 H72 M12 65 L20.5 63 M88 65 L79.5 63 M36 14 L28 42 M64 14 L72 42' },
  turtleneck: {
    dark: 'M40 3 H60 V17 Q50 20 40 17 Z',
    body: 'M36 14 Q50 19 64 14 L80 20 L90 72 L80 75 L72 42 L72 88 L28 88 L28 42 L20 75 L10 72 L20 20 Z',
    lines: 'M43 7 H57 M43 11 H57 M28 82 H72 M12 65 L20.5 63 M88 65 L79.5 63',
  },
  offshoulder: {
    body: 'M12 26 Q50 37 88 26 L91 41 L77 47 L72 42 L72 88 Q50 91 28 88 L28 42 L23 47 L9 41 Z',
    lines: 'M13 29 Q50 40 87 29 M14 34 Q50 45 86 34 M30 84 Q50 87 70 84',
  },
  sporttop: {
    body: 'M36 13 L44 9 L50 20 L56 9 L64 13 L86 26 L79 41 L69 36 L69 88 Q50 91 31 88 L31 36 L21 41 L14 26 Z',
    dark: 'M31 46 H69 V54 H31 Z M80 28 L84 30 L80 39 L76 37 Z M20 28 L16 30 L20 39 L24 37 Z',
    lines: 'M44 9 L50 20 L56 9',
  },

  // ===== Áo khoác
  blazer: { body: BLAZER, dark: 'M44 6 L50 30 L41 23 L38 11 Z M56 6 L50 30 L59 23 L62 11 Z', lines: 'M50 30 V92 M29 68 H41 M59 68 H71', light: dots([[54, 45], [54, 58]]) },
  coat: {
    body: LONGCOAT,
    dark: 'M44 4 L50 26 L37 24 L35 9 Z M56 4 L50 26 L63 24 L65 9 Z',
    lines: 'M50 26 V98 M28 74 H40 M60 74 H72',
    light: dots([[44, 40], [56, 40], [44, 54], [56, 54]]),
  },
  trench: {
    body: LONGCOAT,
    dark: 'M44 4 L50 26 L37 24 L35 9 Z M56 4 L50 26 L63 24 L65 9 Z M23 54 H77 V61 H23 Z',
    lines: 'M50 26 V98 M46 53 H54 V62 H46 Z M50 61 L42 76',
    light: dots([[44, 36], [56, 36], [44, 46], [56, 46]]),
  },
  jacket: {
    body: JACKET,
    dark: 'M44 7 L50 18 L42 22 L38 11 Z M56 7 L50 18 L58 22 L62 11 Z',
    lines: 'M50 18 V76 M24 69 H76 M30 32 H44 V41 H30 Z M56 32 H70 V41 H56 Z M8 61 L18 62 M92 61 L82 62',
    light: dots([[53.5, 30], [53.5, 46], [53.5, 60]], 1.5),
  },
  bomber: {
    body: 'M36 12 Q50 18 64 12 L82 20 L92 66 Q90 72 84 70 L76 42 L76 72 Q50 78 24 72 L24 42 L16 70 Q10 72 8 66 L18 20 Z',
    dark: 'M37 9 Q50 17 63 9 L63 14 Q50 22 37 14 Z M24 68 Q50 74 76 68 L76 75 Q50 81 24 75 Z M83 66 L92 64 L93 70 L85 72 Z M17 66 L8 64 L7 70 L15 72 Z',
    lines: 'M50 17 V72 M58 28 L66 28',
  },
  hoodie: {
    body: 'M34 16 Q34 4 50 4 Q66 4 66 16 L82 22 L92 72 L82 75 L74 44 L74 88 L26 88 L26 44 L18 75 L8 72 L18 22 Z',
    dark: 'M40 16 Q40 8 50 8 Q60 8 60 16 Q55 25 50 25 Q45 25 40 16 Z',
    lines: 'M34 60 H66 L70 80 H30 Z M46 25 V38 M54 25 V38 M26 83 H74',
  },
  windbreaker: {
    body: 'M34 16 Q34 6 50 6 Q66 6 66 16 L84 22 L92 68 L82 70 L76 42 L76 80 L24 80 L24 42 L18 70 L8 68 L16 22 Z',
    dark: 'M24 38 H76 V50 H24 Z M16 38 L84 38 L86 48 L14 48 Z',
    lines: 'M50 16 V80 M40 16 Q50 10 60 16 M24 76 H76',
  },
  cardigan: { body: 'M36 10 L50 36 L64 10 L80 18 L90 72 L80 75 L72 42 L72 90 L28 90 L28 42 L20 75 L10 72 L20 18 Z', lines: 'M50 36 V90 M28 84 H72 M12 66 L20.5 64 M88 66 L79.5 64', light: dots([[54, 46], [54, 58], [54, 70]]) },
  puffer: {
    body: 'M34 12 Q50 18 66 12 L84 20 Q94 44 92 70 L80 72 L76 46 L76 86 Q50 92 24 86 L24 46 L20 72 L8 70 Q6 44 16 20 Z',
    dark: 'M36 5 H64 V14 Q50 20 36 14 Z',
    lines: 'M24 34 Q50 38 76 34 M24 50 Q50 54 76 50 M24 66 Q50 70 76 66 M50 15 V88 M10 40 L20 42 M90 40 L80 42 M9 56 L20 58 M91 56 L80 58',
  },
  leather: {
    body: JACKET,
    dark: 'M42 7 L58 7 L64 22 L52 30 L38 18 Z',
    lines: 'M46 30 L58 76 M24 69 H76 M28 46 L38 44 M64 46 L72 52 M8 61 L18 62 M92 61 L82 62',
    light: dots([[38, 20], [62, 22]], 1.4),
  },
  gilet: {
    body: 'M36 8 L50 30 L64 8 L72 10 Q70 24 76 32 L76 86 L54 90 L50 82 L46 90 L24 86 L24 32 Q30 24 28 10 Z',
    lines: 'M50 30 V82 M30 62 H42 M58 62 H70',
    light: dots([[53.5, 42], [53.5, 54], [53.5, 66]]),
  },

  // ===== Quần & chân váy
  jeans: { body: PANTS, lines: `${PANTS_POCKETS} M22 87 H43 M57 87 H78`, light: dots([[33, 18], [67, 18]], 1.2) },
  trousers: { body: PANTS, lines: 'M27 15 H73 M50 15 V33 M35 19 Q36 26 31 28 M65 19 Q64 26 69 28 M37 40 L34 90 M63 40 L66 90' },
  chinos: { body: 'M28 8 H72 L75 93 H56 L50 34 L44 93 H25 Z', lines: PANTS_POCKETS },
  wide: { body: 'M26 8 H74 L89 94 H56 L50 36 L44 94 H11 Z', lines: 'M26 15 H74 M50 15 V35 M37 40 L28 90 M63 40 L72 90' },
  jogger: {
    body: 'M28 8 H72 L75 50 Q73 72 70 86 H56 L50 36 L44 86 H30 Q27 72 25 50 Z',
    dark: 'M30 84 H44 V93 H30 Z M56 84 H70 V93 H56 Z M28 8 H72 V15 H28 Z',
    lines: 'M46 15 L44 25 M54 15 L56 25',
  },
  shorts: { body: 'M25 24 H75 L81 72 H56 L50 46 L44 72 H19 Z', lines: 'M25 31 H75 M50 31 V45 M33 35 Q34 41 29 43 M67 35 Q66 41 71 43' },
  cargo: {
    body: 'M26 8 H74 L80 94 H56 L50 34 L44 94 H20 Z',
    dark: 'M19 52 H32 V68 H19 Z M68 52 H81 V68 H68 Z',
    lines: 'M26 15 H74 M50 15 V33 M19 56 H32 M68 56 H81',
  },
  leggings: { body: 'M31 8 H69 L67 94 H56 L50 34 L44 94 H33 Z', lines: 'M31 14 H69' },
  culottes: { body: 'M28 16 H72 L87 76 H55 L50 40 L45 76 H13 Z', lines: 'M28 23 H72 M50 23 V39 M38 44 L30 74 M62 44 L70 74' },
  'skirt-a': { body: 'M34 14 H66 L83 84 Q50 90 17 84 Z', lines: 'M34 21 H66 M50 22 V88' },
  'skirt-pleated': { body: 'M33 14 H67 L85 82 Q50 91 15 82 Z', lines: 'M33 21 H67 M42 22 L35 86 M50 22 V88 M58 22 L65 86 M37 22 L25 84 M63 22 L75 84' },
  'skirt-pencil': { body: 'M34 12 H66 L68 50 Q68 72 64 90 H36 Q32 72 32 50 Z', lines: 'M34 19 H66 M50 78 V90' },
  'skirt-mini': { body: 'M32 26 H68 L80 64 Q50 70 20 64 Z', lines: 'M32 33 H68 M50 33 V67' },
  'skirt-maxi': { body: 'M36 6 H64 L86 94 Q50 99 14 94 Z', lines: 'M36 13 H64 M44 14 Q38 60 32 95 M56 14 Q62 60 68 95' },

  // ===== Váy/đầm & đồ liền
  'dress-a': {
    body: 'M37 7 Q42 5 45 9 Q50 17 55 9 Q58 5 63 7 Q66 22 60 38 Q76 60 87 88 Q50 97 13 88 Q24 60 40 38 Q34 22 37 7 Z',
    lines: 'M40 38 Q50 42 60 38 M44 44 Q40 66 32 88 M56 44 Q60 66 68 88',
  },
  'dress-slip': {
    strokes: 'M40 4 L38 22 M60 4 L62 22',
    body: 'M34 22 Q50 30 66 22 Q70 34 66 46 L74 94 Q50 98 26 94 L34 46 Q30 34 34 22 Z',
    lines: 'M35 25 Q50 33 65 25',
  },
  'dress-bodycon': {
    body: 'M36 8 Q42 6 45 10 Q50 16 55 10 Q58 6 64 8 Q68 24 62 40 Q67 64 64 90 Q50 93 36 90 Q33 64 38 40 Q32 24 36 8 Z',
    lines: 'M38 40 Q50 43 62 40',
  },
  'dress-maxi': {
    body: 'M38 4 Q43 2 46 6 Q50 13 54 6 Q57 2 62 4 Q65 18 60 32 Q74 60 84 97 Q50 100 16 97 Q26 60 40 32 Q35 18 38 4 Z',
    lines: 'M40 32 Q50 35 60 32 M45 38 Q40 70 34 97 M55 38 Q60 70 66 97',
  },
  'dress-shirt': {
    body: 'M37 8 L45 5 L50 13 L55 5 L63 8 L80 18 L88 50 L79 53 L72 32 Q74 60 80 94 Q50 98 20 94 Q26 60 28 32 L21 53 L12 50 L20 18 Z',
    dark: 'M45 5 L50 13 L44 19 L40 8 Z M55 5 L50 13 L56 19 L60 8 Z M27 46 H73 V52 H27 Z',
    lines: 'M50 13 V94',
    light: dots([[53.5, 24], [53.5, 36], [53.5, 64], [53.5, 78]]),
  },
  babydoll: {
    body: 'M38 8 Q50 16 62 8 L73 11 L74 30 Q86 56 88 80 Q50 88 12 80 Q14 56 26 30 L27 11 Z',
    lines: 'M27 30 Q50 34 73 30 M12 80 Q20 85 28 80 Q36 85 44 80 Q52 85 60 80 Q68 85 76 80 Q84 85 88 80 M41 9 Q50 17 59 9',
  },
  aodai: {
    under: 'M30 58 H70 L75 99 H25 Z',
    body: 'M40 6 L46 4 Q50 9 54 4 L60 6 L78 16 L88 54 L80 57 L70 30 L66 46 Q60 70 62 98 L38 98 Q40 70 34 46 L30 30 L20 57 L12 54 L22 16 Z',
    lines: 'M45 3 V10 M55 3 V10 M50 9 Q58 12 62 20 M34 46 L31 58 M66 46 L69 58',
  },
  jumpsuit: {
    body: 'M38 6 L46 4 Q50 10 54 4 L62 6 L76 14 L72 32 L68 30 L70 46 L80 97 H56 L50 58 L44 97 H20 L30 46 L32 30 L28 32 L24 14 Z',
    dark: 'M31 43 H69 V49 H31 Z',
    lines: 'M46 4 L50 18 L54 4',
  },
  overall: {
    strokes: 'M37 4 L39 30 M63 4 L61 30',
    body: 'M36 28 H64 V44 H70 L74 96 H56 L50 60 L44 96 H26 L30 44 H36 Z',
    lines: 'M42 32 H58 V41 H42 Z M30 50 H70',
    light: dots([[39, 30], [61, 30]], 2),
  },

  // ===== Giày
  sneaker: { body: SNEAKER, light: SNEAKER_SOLE, lines: 'M39 42 L46 50 M45 39 L52 47 M51 38 L58 45 M17 56 Q28 54 38 59' },
  hightop: {
    body: 'M22 18 H48 L54 44 Q80 48 90 58 Q94 64 92 70 V72 H8 V64 Q8 52 18 48 Z',
    light: `${SNEAKER_SOLE} ${dot(30, 34, 5)}`,
    lines: 'M27 25 L45 28 M29 33 L47 36 M31 41 L49 44',
  },
  running: {
    body: 'M6 64 Q8 50 22 46 L36 42 Q44 32 56 36 L66 44 Q86 48 94 60 V68 H6 Z',
    light: 'M5 64 H95 V70 Q95 78 88 78 H12 Q5 78 5 70 Z',
    lines: 'M20 58 Q44 46 72 56 M40 40 L46 48 M46 37 L52 45 M52 36 L58 43',
  },
  loafer: { body: 'M7 68 Q9 54 22 52 L40 50 Q52 40 66 46 Q86 52 92 62 L93 72 H7 Z', dark: 'M6 70 H94 V75 Q94 79 90 79 H10 Q6 79 6 75 Z', lines: 'M44 51 Q54 44 64 50 M47 53 H60' },
  oxford: {
    body: 'M6 66 Q8 54 20 52 L40 50 Q50 42 64 46 Q86 50 93 62 L94 70 H6 Z',
    dark: 'M5 68 H95 V73 Q95 77 91 77 H9 Q5 77 5 73 Z',
    lines: 'M44 48 L56 52 M46 45 L58 49 M76 49 Q80 60 93 62 M20 52 Q30 60 40 50',
  },
  heel: { body: 'M8 70 Q10 56 24 56 Q40 58 54 51 Q68 44 80 36 L88 39 Q90 50 85 59 L80 62 L78 89 L72 89 L71 65 Q50 72 32 76 Q12 80 8 70 Z', lines: 'M26 58 Q40 62 54 54' },
  flats: {
    body: 'M8 66 Q10 58 22 58 Q40 60 60 54 Q80 50 92 58 Q96 66 90 70 H8 Z',
    dark: 'M7 68 H92 Q92 74 86 74 H12 Q7 74 7 68 Z',
    lines: 'M42 56 Q47 51 50 56 Q53 51 58 56 Q53 60 50 57 Q47 60 42 56 Z M22 58 Q40 64 60 56',
  },
  sandal: {
    body: 'M7 72 Q50 64 93 72 L93 78 Q50 73 7 79 Z M27 70 Q39 46 55 68 L51 68 Q40 55 31 70 Z M53 68 Q66 48 81 70 L77 70 Q66 57 57 68 Z',
    dark: 'M7 77 Q50 72 93 77 L93 82 Q50 78 7 83 Z',
  },
  slides: {
    body: 'M6 72 Q50 66 94 72 L94 78 Q50 74 6 79 Z M30 70 Q34 50 56 50 Q72 50 76 68 L68 68 Q64 58 54 58 Q42 58 38 70 Z',
    dark: 'M6 77 Q50 73 94 77 L94 82 Q50 79 6 83 Z',
  },
  mule: { body: 'M10 70 Q12 56 26 54 L50 52 Q70 48 86 56 Q94 62 92 70 Z', dark: 'M8 69 H94 V74 Q94 78 90 78 H12 Q8 78 8 74 Z', lines: 'M26 54 Q34 64 50 52' },
  'ankle-boot': { body: 'M30 9 H58 L60 54 Q83 56 91 69 V80 H26 L28 54 Z', dark: 'M25 78 H92 V84 Q92 88 88 88 H29 Q25 88 25 84 Z', lines: 'M30 17 H58 M46 21 V52' },
  'tall-boot': { body: 'M34 3 H60 L60 62 Q82 64 90 74 V84 H30 L32 62 Z', dark: 'M29 82 H91 V88 Q91 91 87 91 H33 Q29 91 29 88 Z', lines: 'M34 11 H60 M54 14 V58' },

  // ===== Túi
  tote: { body: 'M17 36 H83 L87 90 Q87 94 83 94 H17 Q13 94 13 90 Z', strokes: 'M33 37 Q33 13 50 13 Q67 13 67 37', lines: 'M17 45 H83' },
  crossbody: {
    strokes: 'M27 52 L40 8 Q50 3 60 8 L73 52',
    body: 'M26 50 H74 Q78 50 78 54 V84 Q78 88 74 88 H26 Q22 88 22 84 V54 Q22 50 26 50 Z',
    dark: 'M22 54 Q22 50 26 50 H74 Q78 50 78 54 V66 Q50 75 22 66 Z',
    light: dot(50, 70, 2.6),
  },
  backpack: {
    body: 'M23 27 Q23 12 50 12 Q77 12 77 27 V86 Q77 93 70 93 H30 Q23 93 23 86 Z',
    dark: 'M31 58 H69 V81 Q69 86 64 86 H36 Q31 86 31 81 Z',
    lines: 'M23 36 Q50 47 77 36 M31 66 H69',
    strokes: 'M42 12 Q50 3 58 12',
  },
  clutch: {
    body: 'M10 38 H90 Q94 38 94 42 V70 Q94 74 90 74 H10 Q6 74 6 70 V42 Q6 38 10 38 Z',
    dark: 'M6 42 Q6 38 10 38 H90 Q94 38 94 42 L50 62 Z',
    light: dot(50, 60, 2.8),
  },
  handbag: {
    strokes: 'M33 42 V30 Q33 18 50 18 Q67 18 67 30 V42',
    body: 'M18 42 H82 L86 88 Q86 92 82 92 H18 Q14 92 14 88 Z',
    lines: 'M16 55 H84',
    light: dot(50, 58, 3),
  },
  shoulder: {
    strokes: 'M22 44 Q50 8 78 44',
    body: 'M14 48 Q14 42 22 42 H78 Q86 42 86 48 V68 Q86 74 78 74 H22 Q14 74 14 68 Z',
    dark: 'M14 48 Q14 42 22 42 H78 Q86 42 86 48 V56 H14 Z',
    light: dot(50, 56, 2.6),
  },
  beltbag: {
    strokes: 'M3 50 H19 M81 50 H97',
    body: 'M18 44 Q18 34 30 34 H70 Q82 34 82 44 V58 Q82 68 70 68 H30 Q18 68 18 58 Z',
    lines: 'M23 45 Q50 40 77 45 M60 50 H72',
  },
  briefcase: {
    strokes: 'M38 34 V26 Q38 22 42 22 H58 Q62 22 62 26 V34',
    body: 'M10 34 H90 Q94 34 94 38 V84 Q94 88 90 88 H10 Q6 88 6 84 V38 Q6 34 10 34 Z',
    lines: 'M6 54 H94',
    light: 'M30 50 H38 V58 H30 Z M62 50 H70 V58 H62 Z',
  },

  // ===== Phụ kiện
  sunglasses: {
    body: 'M9 40 H45 Q46 41 45 45 Q43 63 28 63 Q13 63 11 45 Z M55 40 H91 L89 45 Q87 63 72 63 Q57 63 55 45 Q54 41 55 40 Z',
    lines: 'M45 44 Q50 38 55 44 M9 41 L3 37 M91 41 L97 37',
  },
  glasses: {
    body: 'M11 44 H42 V55 Q42 64 27 64 Q11 64 11 55 Z M58 44 H89 V55 Q89 64 73 64 Q58 64 58 55 Z',
    bodyOpacity: 0.25,
    strokes: 'M11 44 H42 V55 Q42 64 27 64 Q11 64 11 55 Z M58 44 H89 V55 Q89 64 73 64 Q58 64 58 55 Z M42 48 Q50 42 58 48 M11 46 L4 42 M89 46 L96 42',
  },
  cap: {
    body: 'M13 63 Q13 30 46 28 Q77 28 79 59 V63 Z',
    dark: 'M60 58 Q83 55 97 62 Q95 69 85 69 H60 Z',
    lines: 'M46 29 V62 M29 35 Q38 47 36 62',
    light: dot(46, 27.5, 2.3),
  },
  bucket: {
    body: 'M27 30 Q27 16 50 16 Q73 16 73 30 L76 52 H24 Z',
    dark: 'M8 52 Q50 42 92 52 L96 62 Q50 54 4 62 Z',
    lines: 'M25 44 H75 M33 22 Q50 20 67 22',
  },
  widebrim: { dark: 'M3 54 Q50 36 97 54 Q50 70 3 54 Z', body: 'M34 38 Q34 18 50 18 Q66 18 66 38 V50 Q50 54 34 50 Z', lines: 'M34 43 Q50 47 66 43' },
  beanie: {
    body: 'M22 70 Q22 26 50 24 Q78 26 78 70 Z',
    dark: 'M19 64 H81 V82 H19 Z',
    lines: 'M30 64 V82 M40 64 V82 M50 64 V82 M60 64 V82 M70 64 V82 M36 30 Q40 46 38 62 M64 30 Q60 46 62 62',
    light: dot(50, 21, 7),
  },
  watch: {
    dark: 'M39 6 H61 V32 H39 Z M39 68 H61 V94 H39 Z',
    body: 'M50 27 a23 23 0 1 1 0 46 a23 23 0 1 1 0 -46 Z',
    light: 'M50 34 a16 16 0 1 1 0 32 a16 16 0 1 1 0 -32 Z',
    lines: 'M50 50 V40 M50 50 L57 54',
  },
  belt: { body: 'M3 41 H97 V59 H3 Z', lines: 'M57 36 H77 V64 H57 Z M67 50 H88 M20 50 h0.1 M30 50 h0.1 M40 50 h0.1' },
  scarf: { body: 'M18 16 Q50 30 82 16 L77 34 Q60 44 62 60 L71 90 H56 L50 62 Q46 46 29 35 Z', lines: 'M57 90 L58 97 M62 90 L63 97 M67 90 L68 97 M24 25 Q50 37 76 25' },
  necklace: { strokes: 'M20 14 Q50 74 80 14', body: 'M50 60 Q60 72 50 86 Q40 72 50 60 Z', lines: 'M50 66 L50 80' },
  earrings: {
    strokes: 'M32 12 Q25 12 27 22 M68 12 Q61 12 63 22',
    body: 'M27 22 L35 40 Q27 54 19 40 Z M63 22 L71 40 Q63 54 55 40 Z',
    light: dots([[27, 22], [63, 22]], 2.4),
  },
  bracelet: {
    body: 'M50 22 a28 28 0 1 1 0 56 a28 28 0 1 1 0 -56 Z M50 32 a18 18 0 1 0 0 36 a18 18 0 1 0 0 -36 Z',
    evenOdd: true,
    light: dots([[50, 27], [73, 42], [68, 68], [32, 68], [27, 42]], 2.4),
  },
  tie: { body: 'M44 8 H56 L58 18 L52 22 L60 78 L50 92 L40 78 L48 22 L42 18 Z', dark: 'M43 8 H57 L58.5 18 L50 24 L41.5 18 Z', lines: 'M47 34 L57 44 M45 50 L58 62 M44 66 L56 78' },
  hairclip: { body: 'M50 50 L14 28 Q6 50 14 72 Z M50 50 L86 28 Q94 50 86 72 Z', dark: 'M43 41 H57 V59 H43 Z', lines: 'M20 38 L40 48 M20 62 L40 52 M80 38 L60 48 M80 62 L60 52' },
  socks: {
    body: 'M36 6 H60 V52 Q60 60 70 66 L84 74 Q93 80 87 89 Q81 95 70 90 L44 76 Q36 72 36 62 Z',
    dark: 'M35 6 H61 V17 H35 Z',
    lines: 'M36 26 H60 M36 32 H60 M78 74 Q72 84 82 92',
  },
}
