/**
 * Hình vẽ vector (khung 100×100) cho từng kiểu đồ.
 *  - body: thân chính, tô màu món đồ (và hoạ tiết nếu có)
 *  - under: vẽ trước thân, màu trắng ngà (ví dụ quần trắng dưới áo dài)
 *  - dark: mảng màu đậm hơn (cổ áo, đế giày, quai…)
 *  - light: mảng màu sáng (đế sneaker, cúc áo, mặt đồng hồ…)
 *  - lines: đường chi tiết (đường may, nếp gấp, dây giày…)
 *  - strokes: nét vẽ bằng chính màu món đồ (quai túi, dây chuyền…)
 *  - gem: viên đá lấp lánh (trong suốt, hoặc ánh theo màu món đồ nếu là màu nổi)
 *  - shine: chấm/vệt sáng trắng không viền (ánh ngọc trai, ánh kim loại)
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
  gem?: string
  shine?: string
  /** Dùng quy tắc tô even-odd (vòng tay rỗng ở giữa). */
  evenOdd?: boolean
}

const dot = (x: number, y: number, r = 1.7) => `M${x + r} ${y} a${r} ${r} 0 1 1 ${-2 * r} 0 a${r} ${r} 0 1 1 ${2 * r} 0 Z`
const dots = (pts: Array<[number, number]>, r?: number) => pts.map(([x, y]) => dot(x, y, r)).join(' ')

// ----- Hình học cho trang sức
const f1 = (n: number) => Math.round(n * 10) / 10
/** Vòng tròn rỗng (dùng với evenOdd). */
const hoop = (x: number, y: number, R: number, r: number) => `${dot(x, y, R)} ${dot(x, y, r)}`
const ell = (x: number, y: number, rx: number, ry: number) =>
  `M${x + rx} ${y} a${rx} ${ry} 0 1 1 ${-2 * rx} 0 a${rx} ${ry} 0 1 1 ${2 * rx} 0 Z`
/** Hình thoi (viên đá). */
const diamond = (x: number, y: number, w: number, h = w) => `M${x} ${y - h} L${x + w} ${y} L${x} ${y + h} L${x - w} ${y} Z`
/** n điểm trên đường cong bậc hai (x0,y0) → (x2,y2), điểm điều khiển (x1,y1). */
function qpts(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, n: number): Array<[number, number]> {
  return Array.from({ length: n }, (_, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1)
    const u = 1 - t
    return [f1(u * u * x0 + 2 * u * t * x1 + t * t * x2), f1(u * u * y0 + 2 * u * t * y1 + t * t * y2)] as [number, number]
  })
}
/** n điểm đều trên đường tròn; góc 0° ở đỉnh, tăng theo chiều kim đồng hồ. */
function cpts(cx: number, cy: number, R: number, n: number, from = 0, to = 360): Array<[number, number]> {
  const full = to - from >= 360
  return Array.from({ length: n }, (_, i) => {
    const a = ((from + ((to - from) * i) / (full ? n : Math.max(1, n - 1))) * Math.PI) / 180
    return [f1(cx + R * Math.sin(a)), f1(cy - R * Math.cos(a))] as [number, number]
  })
}
/** Vành cung hở (nhẫn hở, vòng hở, ear cuff) từ góc a0 đến a1 theo chiều kim đồng hồ. */
function arcBand(cx: number, cy: number, R: number, r: number, a0: number, a1: number): string {
  const pt = (rad: number, deg: number) => {
    const a = (deg * Math.PI) / 180
    return `${f1(cx + rad * Math.sin(a))} ${f1(cy - rad * Math.cos(a))}`
  }
  const large = a1 - a0 > 180 ? 1 : 0
  return `M${pt(R, a0)} A${R} ${R} 0 ${large} 1 ${pt(R, a1)} L${pt(r, a1)} A${r} ${r} 0 ${large} 0 ${pt(r, a0)} Z`
}
const heart = (x: number, y: number, s: number) =>
  `M${x} ${f1(y + 1.1 * s)} C${f1(x - s)} ${f1(y + 0.6 * s)} ${f1(x - 0.8 * s)} ${f1(y - 0.25 * s)} ${x} ${f1(y + 0.15 * s)} C${f1(x + 0.8 * s)} ${f1(y - 0.25 * s)} ${f1(x + s)} ${f1(y + 0.6 * s)} ${x} ${f1(y + 1.1 * s)} Z`
/** Chấm sáng lệch lên trên-trái của mỗi hạt (ngọc trai, hạt gỗ). */
const glints = (pts: Array<[number, number]>, r: number) => dots(pts.map(([x, y]) => [f1(x - r * 0.35), f1(y - r * 0.35)]), f1(r * 0.3))
const even = <T,>(a: T[]) => a.filter((_, i) => i % 2 === 0)
const odd = <T,>(a: T[]) => a.filter((_, i) => i % 2 === 1)

const PEARLS = qpts(16, 12, 50, 96, 84, 12, 13)
const CUBAN = qpts(14, 10, 50, 96, 86, 10, 11)
const BEADS_NECK = qpts(16, 12, 50, 92, 84, 12, 15)
const AGAR = cpts(50, 50, 27, 12)
const STONES = cpts(50, 50, 27, 14)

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
  tie: { body: 'M44 8 H56 L58 18 L52 22 L60 78 L50 92 L40 78 L48 22 L42 18 Z', dark: 'M43 8 H57 L58.5 18 L50 24 L41.5 18 Z', lines: 'M47 34 L57 44 M45 50 L58 62 M44 66 L56 78' },
  hairclip: { body: 'M50 50 L14 28 Q6 50 14 72 Z M50 50 L86 28 Q94 50 86 72 Z', dark: 'M43 41 H57 V59 H43 Z', lines: 'M20 38 L40 48 M20 62 L40 52 M80 38 L60 48 M80 62 L60 52' },
  socks: {
    body: 'M36 6 H60 V52 Q60 60 70 66 L84 74 Q93 80 87 89 Q81 95 70 90 L44 76 Q36 72 36 62 Z',
    dark: 'M35 6 H61 V17 H35 Z',
    lines: 'M36 26 H60 M36 32 H60 M78 74 Q72 84 82 92',
  },
  // =========================================================== Kiểu bổ sung
  // ----- Áo
  'tee-oversize': { body: 'M30 14 L44 10 Q50 16 56 10 L70 14 L92 30 L84 46 L74 42 L74 92 Q50 95 26 92 L26 42 L16 46 L8 30 Z', lines: 'M44 10 Q50 18 56 10 M28 88 Q50 91 72 88 M26 30 V42 M74 30 V42' },
  babytee: { body: 'M38 20 L46 17 Q50 22 54 17 L62 20 L78 30 L73 40 L66 37 L66 70 Q50 73 34 70 L34 37 L27 40 L22 30 Z', lines: 'M46 17 Q50 24 54 17 M36 66 Q50 69 64 66' },
  longsleeve: { body: LONGSLEEVE, lines: 'M39 13 Q50 23 61 13 M12 65 L20.5 63 M88 65 L79.5 63 M30 84 Q50 87 70 84' },
  vneck: { body: 'M36 12 L50 30 L64 12 L80 20 L90 72 L80 75 L72 42 L72 88 L28 88 L28 42 L20 75 L10 72 L20 20 Z', lines: 'M38 13 L50 34 L62 13 M28 82 H72 M12 65 L20.5 63 M88 65 L79.5 63' },
  henley: { body: LONGSLEEVE, lines: 'M39 13 Q50 23 61 13 M50 18 V36 M12 65 L20.5 63 M88 65 L79.5 63', light: dots([[52.5, 23], [52.5, 29], [52.5, 35]], 1.4) },
  halter: { body: 'M42 6 Q50 14 58 6 L62 8 Q60 24 70 36 L72 88 Q50 92 28 88 L30 36 Q40 24 38 8 Z', lines: 'M42 7 Q50 16 58 7 M31 84 Q50 88 69 84', strokes: 'M42 6 Q50 -2 58 6' },
  tube: { body: 'M27 28 Q50 22 73 28 L73 68 Q50 74 27 68 Z', lines: 'M27 33 Q50 27 73 33 M27 40 Q50 34 73 40 M27 62 Q50 68 73 62' },
  peplum: { body: 'M38 10 Q50 18 62 10 L74 14 L84 30 L76 36 L70 32 L68 54 Q82 66 86 76 Q50 84 14 76 Q18 66 32 54 L30 32 L24 36 L16 30 L26 14 Z', lines: 'M32 54 Q50 58 68 54 M40 12 Q50 20 60 12 M40 58 Q36 68 30 78 M60 58 Q64 68 70 78' },
  bodysuit: { body: 'M36 10 Q50 18 64 10 L80 18 L90 68 L80 71 L70 38 L68 70 L60 92 H40 L32 70 L30 38 L20 71 L10 68 L20 18 Z', lines: 'M40 12 Q50 20 60 12 M32 70 Q50 78 68 70' },
  'shirt-oversize': {
    body: 'M33 12 L44 8 L50 17 L56 8 L67 12 L86 24 L94 74 L84 77 L76 44 L76 94 L24 94 L24 44 L16 77 L6 74 L14 24 Z',
    dark: 'M44 8 L50 17 L43 23 L39 12 Z M56 8 L50 17 L57 23 L61 12 Z',
    lines: 'M50 17 V94 M24 30 V44 M76 30 V44',
    light: dots([[53.5, 32], [53.5, 48], [53.5, 64], [53.5, 80]]),
  },
  cuban: {
    body: 'M37 11 L45 8 L50 16 L55 8 L63 11 L84 24 L78 40 L72 37 L72 90 L28 90 L28 37 L22 40 L16 24 Z',
    dark: 'M42 8 L50 28 L37 22 L35 10 Z M58 8 L50 28 L63 22 L65 10 Z',
    lines: 'M50 28 V90',
    light: dots([[53.5, 42], [53.5, 58], [53.5, 74]]),
  },
  'sweater-vest': { body: 'M34 10 L50 34 L66 10 L72 12 Q70 26 76 34 L76 88 L24 88 L24 34 Q30 26 28 12 Z', lines: 'M36 11 L50 37 L64 11 M24 82 H76 M30 46 L40 56 L30 66 M70 46 L60 56 L70 66 M40 56 L50 46 L60 56 L50 66 Z' },
  corset: {
    strokes: 'M36 8 L34 22 M64 8 L66 22',
    body: 'M32 20 Q50 30 68 20 L72 40 Q68 56 72 74 Q50 80 28 74 Q32 56 28 40 Z',
    lines: 'M50 25 V77 M44 34 L56 40 M56 34 L44 40 M44 48 L56 54 M56 48 L44 54 M44 62 L56 68 M56 62 L44 68 M36 28 Q34 52 36 76 M64 28 Q66 52 64 76',
  },

  // ----- Áo khoác
  overshirt: { body: SHIRT, dark: COLLAR, lines: 'M50 16 V90 M30 32 H44 V41 H30 Z M56 32 H70 V41 H56 Z M81 73 L83.5 66 M19 73 L16.5 66', light: dots([[53.5, 50], [53.5, 64], [53.5, 78]]) },
  varsity: {
    body: 'M36 12 Q50 18 64 12 L82 20 L92 66 Q90 72 84 70 L76 42 L76 72 Q50 78 24 72 L24 42 L16 70 Q10 72 8 66 L18 20 Z',
    dark: 'M64 12 L82 20 L92 66 Q90 72 84 70 L76 42 Z M36 12 L18 20 L8 66 Q10 72 16 70 L24 42 Z M37 9 Q50 17 63 9 L63 14 Q50 22 37 14 Z M24 68 Q50 74 76 68 L76 75 Q50 81 24 75 Z',
    lines: 'M50 17 V72',
    light: `M29 30 H41 V42 H29 Z ${dots([[53.5, 30], [53.5, 44], [53.5, 58]], 1.5)}`,
  },
  parka: {
    body: 'M34 16 Q34 4 50 4 Q66 4 66 16 L84 22 L93 80 L82 82 L77 44 L78 96 L22 96 L23 44 L18 82 L7 80 L16 22 Z',
    dark: 'M36 18 Q36 6 50 6 Q64 6 64 18 Q57 27 50 27 Q43 27 36 18 Z',
    lines: 'M50 27 V96 M28 58 H42 V70 H28 Z M58 58 H72 V70 H58 Z M23 50 Q50 54 77 50',
    light: 'M38 18 q3 -3 6 0 q3 -3 6 0 q3 -3 6 0 q3 -3 6 0 V20 Q50 26 38 20 Z',
  },
  fleece: {
    body: LONGSLEEVE,
    dark: 'M38 6 H62 V15 Q50 20 38 15 Z',
    lines: 'M50 15 V88 M28 82 H72 M34 30 q2 -2 4 0 M44 40 q2 -2 4 0 M58 32 q2 -2 4 0 M36 56 q2 -2 4 0 M60 52 q2 -2 4 0 M46 66 q2 -2 4 0 M62 70 q2 -2 4 0',
  },
  kimono: { body: 'M36 8 L50 34 L64 8 L92 22 L88 50 L72 46 L72 96 L28 96 L28 46 L12 50 L8 22 Z', lines: 'M36 8 L44 96 M64 8 L56 96 M8 32 H28 M92 32 H72 M28 60 Q50 64 72 60' },
  poncho: { body: 'M40 8 Q50 14 60 8 L94 64 Q50 78 6 64 Z', lines: 'M41 9 Q50 16 59 9 M12 67 L10 74 M22 70 L20 77 M32 72 L31 79 M42 73 L42 80 M58 73 L58 80 M68 72 L69 79 M78 70 L80 77 M88 67 L90 74' },
  tweed: {
    body: 'M36 10 Q50 16 64 10 L82 20 L90 66 L80 68 L74 40 L74 76 L26 76 L26 40 L20 68 L10 66 L18 20 Z',
    dark: 'M36 10 Q50 16 64 10 L64 14 Q50 20 36 14 Z M49 15 H51 V76 H49 Z M26 72 H74 V76 H26 Z',
    lines: 'M30 32 H42 M58 32 H70 M30 54 H42 V62 H30 M58 54 H70 V62 H58',
    light: dots([[54, 28], [54, 42], [54, 56]], 1.8),
  },
  peacoat: {
    body: BLAZER,
    dark: 'M44 6 L50 30 L36 26 L34 10 Z M56 6 L50 30 L64 26 L66 10 Z',
    lines: 'M50 30 V92 M29 70 H41 M59 70 H71',
    light: dots([[42, 40], [58, 40], [42, 52], [58, 52], [42, 64], [58, 64]], 1.8),
  },
  shearling: {
    body: JACKET,
    dark: 'M34 8 H66 L68 22 L50 32 L32 22 Z M8 62 L18 63 L19 70 L8 69 Z M92 62 L82 63 L81 70 L92 69 Z M24 70 H76 V78 H24 Z',
    lines: 'M50 32 V70 M38 12 q3 -2 6 0 M50 14 q3 -2 6 0 M40 20 q3 -2 6 0',
  },

  // ----- Quần & chân váy
  flare: { body: 'M28 8 H72 L70 50 L85 93 H57 L50 36 L43 93 H15 L30 50 Z', lines: PANTS_POCKETS },
  skinny: { body: 'M30 8 H70 L66 94 H55 L50 34 L45 94 H34 Z', lines: PANTS_POCKETS },
  bermuda: { body: 'M26 14 H74 L79 80 H56 L50 42 L44 80 H21 Z', lines: 'M26 21 H74 M50 21 V41 M34 25 Q35 32 30 34 M66 25 Q65 32 70 34 M22 74 H43 M57 74 H78' },
  biker: { body: 'M31 22 H69 L71 72 H54 L50 46 L46 72 H29 Z', lines: 'M31 28 H69' },
  'pleated-trousers': { body: PANTS, lines: 'M27 15 H73 M50 15 V33 M40 15 L41 32 M60 15 L59 32 M37 40 L34 90 M63 40 L66 90' },
  paperbag: {
    body: 'M25 12 H75 L82 93 H56 L50 38 L44 93 H18 Z',
    dark: 'M24 6 Q30 2 36 6 Q42 2 48 6 Q54 2 60 6 Q66 2 72 6 Q78 2 78 8 V18 H22 V8 Q22 2 24 6 Z',
    strokes: 'M44 18 Q40 28 36 30 M56 18 Q60 28 64 30',
  },
  linen: { body: 'M26 8 H74 L84 93 H56 L50 36 L44 93 H16 Z', lines: 'M26 15 H74 M46 15 L44 25 M54 15 L56 25 M38 40 L31 90 M62 40 L69 90' },
  boardshorts: { body: 'M25 22 H75 L81 72 H56 L50 46 L44 72 H19 Z', dark: 'M73 30 L78 30 L82 70 L77 70 Z M27 30 L22 30 L18 70 L23 70 Z', lines: 'M25 28 H75 M46 28 L44 38 M54 28 L56 38' },
  skort: { body: 'M32 22 H68 L80 62 Q50 68 20 62 Z', lines: 'M32 29 H68 M60 30 L52 64 M38 30 L36 62' },
  'skirt-wrap': { body: 'M34 14 H66 L81 84 Q50 90 19 84 Z', lines: 'M34 21 H66 M66 21 L40 87', strokes: 'M66 22 L74 34 M66 22 L76 28' },
  'skirt-denim': { body: 'M32 18 H68 L76 80 Q50 85 24 80 Z', lines: 'M32 25 H68 M50 25 V82 M38 30 Q39 38 34 40 M62 30 Q61 38 66 40 M25 74 Q50 79 75 74' },
  'skirt-mermaid': { body: 'M36 10 H64 L66 52 Q64 66 62 70 Q76 84 84 94 Q50 99 16 94 Q24 84 38 70 Q36 66 34 52 Z', lines: 'M36 17 H64 M38 70 Q50 74 62 70' },
  'skirt-tutu': { body: 'M34 16 H66 Q86 40 92 70 Q50 82 8 70 Q14 40 34 16 Z', lines: 'M34 23 H66 M22 46 Q50 54 78 46 M14 60 Q50 70 86 60 M40 24 L28 72 M60 24 L72 72' },

  // ----- Váy/đầm
  'dress-wrap': {
    body: 'M37 7 Q42 5 45 9 Q50 17 55 9 Q58 5 63 7 Q66 22 60 38 Q76 60 87 88 Q50 97 13 88 Q24 60 40 38 Q34 22 37 7 Z',
    lines: 'M45 9 L60 38 M55 9 L46 28 M40 38 Q50 42 60 38 M60 38 L70 88',
    strokes: 'M60 39 L68 50 M60 39 L70 44',
  },
  'dress-mermaid': { body: 'M38 6 Q43 3 46 7 Q50 13 54 7 Q57 3 62 6 Q66 20 61 36 Q65 56 62 70 Q78 84 86 97 Q50 100 14 97 Q22 84 38 70 Q35 56 39 36 Q34 20 38 6 Z', lines: 'M39 36 Q50 39 61 36 M38 70 Q50 74 62 70' },
  'dress-mini': { body: 'M38 14 Q43 12 46 16 Q50 22 54 16 Q57 12 62 14 Q65 28 60 42 Q72 58 80 74 Q50 80 20 74 Q28 58 40 42 Q35 28 38 14 Z', lines: 'M40 42 Q50 45 60 42' },
  'dress-tiered': {
    body: 'M38 6 Q50 14 62 6 L64 24 Q70 32 70 40 L74 40 Q80 54 82 62 L86 62 Q90 80 92 92 Q50 99 8 92 Q10 80 14 62 L18 62 Q20 54 26 40 L30 40 Q30 32 36 24 Z',
    lines: 'M26 40 Q50 44 74 40 M14 62 Q50 68 86 62 M40 8 Q50 16 60 8',
  },
  'dress-sweater': { body: 'M36 8 Q50 16 64 8 L80 16 L90 66 L80 69 L72 38 L74 92 Q50 95 26 92 L28 38 L20 69 L10 66 L20 16 Z', lines: 'M40 9 Q50 18 60 9 M27 86 Q50 89 73 86 M12 60 L20.5 58 M88 60 L79.5 58' },
  'dress-offshoulder': { body: 'M14 22 Q50 32 86 22 L88 34 L70 38 Q66 44 62 46 Q76 66 86 92 Q50 98 14 92 Q24 66 38 46 Q34 44 30 38 L12 34 Z', lines: 'M15 25 Q50 35 85 25 M38 46 Q50 49 62 46' },
  'dress-ballgown': { body: 'M40 6 Q50 12 60 6 L62 34 Q90 60 96 92 Q50 100 4 92 Q10 60 38 34 Z', lines: 'M38 34 Q50 38 62 34 M30 46 Q22 70 18 94 M70 46 Q78 70 82 94 M50 38 V98', light: dots([[50, 34]], 2.4) },
  'dress-tshirt': { body: 'M36 8 L45 5 Q50 11 55 5 L64 8 L84 20 L78 33 L69 29 L71 92 Q50 95 29 92 L31 29 L22 33 L16 20 Z', lines: 'M45 5 Q50 13 55 5 M30 88 Q50 91 70 88' },
  cheongsam: {
    body: 'M40 6 H60 L62 12 Q72 16 70 28 L66 30 Q63 42 64 56 L66 94 Q50 97 34 94 L36 56 Q37 42 34 30 L30 28 Q28 16 38 12 Z',
    lines: 'M40 11 H60 M50 11 Q57 14 63 22 M64 72 L62 94',
    light: dots([[58, 16], [62, 21]], 1.5),
  },
  playsuit: {
    body: 'M38 8 L46 6 Q50 12 54 6 L62 8 L76 16 L72 34 L68 32 L70 46 L78 74 H56 L50 58 L44 74 H22 L30 46 L32 32 L28 34 L24 16 Z',
    dark: 'M31 43 H69 V49 H31 Z',
    lines: 'M46 6 L50 18 L54 6',
  },

  // ----- Giày
  platform: { body: 'M7 56 Q7 40 18 37 L33 34 Q39 24 51 26 L62 34 Q82 38 91 48 Q95 54 93 60 V62 H7 Z', light: 'M6 57 H94 V74 Q94 80 88 80 H12 Q6 80 6 74 Z', lines: 'M39 32 L46 40 M45 29 L52 37 M51 28 L58 35 M8 68 H92' },
  slipon: { body: 'M7 66 Q8 52 20 50 L40 48 Q54 44 70 48 Q88 54 93 64 V72 H7 Z', light: SNEAKER_SOLE, lines: 'M36 49 V57 M42 48 V56 M20 50 Q30 58 40 49' },
  chelsea: { body: 'M30 9 H58 L60 54 Q83 56 91 69 V80 H26 L28 54 Z', dark: 'M25 78 H92 V84 Q92 88 88 88 H29 Q25 88 25 84 Z M40 22 Q46 38 44 54 L52 54 Q50 38 54 22 Z', lines: 'M30 15 H38 M50 9 V3 H56 V9' },
  combat: {
    body: 'M28 8 H56 L58 52 Q82 54 91 66 V78 H24 L26 52 Z',
    dark: 'M23 76 H92 V85 Q92 89 88 89 H27 Q23 89 23 85 Z',
    lines: 'M31 16 L53 18 M31 24 L53 26 M31 32 L53 34 M31 40 L53 42 M24 82 H92',
    light: dots([[30, 16], [54, 18], [30, 24], [54, 26], [30, 32], [54, 34]], 1.2),
  },
  wedge: { dark: 'M8 68 L86 60 L86 88 L62 88 Q30 82 8 76 Z', body: 'M8 68 Q12 56 26 56 Q44 56 56 48 Q70 40 82 36 L90 40 Q90 52 84 60 Z', lines: 'M26 57 Q42 60 56 50' },
  'strappy-heel': {
    body: 'M10 72 Q34 66 54 58 Q70 50 84 40 L88 43 Q86 54 82 60 L80 62 L78 89 L73 89 L72 65 Q52 72 32 78 Q14 82 10 76 Z',
    strokes: 'M22 71 Q28 56 38 67 M42 63 Q50 48 60 56 M74 46 Q80 34 90 40',
  },
  flipflop: { body: 'M6 74 Q50 68 94 74 L94 79 Q50 75 6 80 Z', dark: 'M6 78 Q50 74 94 78 L94 83 Q50 80 6 84 Z', strokes: 'M30 72 Q40 54 50 58 Q62 54 72 70' },
  espadrille: {
    body: 'M8 66 Q10 54 22 52 L42 50 Q56 44 70 48 Q88 54 92 64 V70 H8 Z',
    light: 'M7 68 H93 V77 Q93 80 89 80 H11 Q7 80 7 77 Z',
    lines: 'M12 72 H88 M14 76 H86 M44 50 Q50 56 58 47',
  },
  cleats: {
    body: SNEAKER,
    dark: 'M6 67 H94 V73 Q94 76 90 76 H10 Q6 76 6 73 Z',
    light: 'M14 76 h6 v6 h-6 Z M32 76 h6 v6 h-6 Z M60 76 h6 v6 h-6 Z M80 76 h6 v6 h-6 Z',
    lines: 'M39 42 L46 50 M45 39 L52 47 M54 52 L62 62 M61 51 L69 61',
  },
  slipper: {
    body: 'M8 72 Q8 54 30 52 Q56 50 80 54 Q94 58 94 70 V76 H8 Z',
    dark: 'M7 74 H95 V79 Q95 82 91 82 H11 Q7 82 7 79 Z',
    lines: 'M12 60 q3 -4 6 0 q3 -4 6 0 q3 -4 6 0 q3 -4 6 0 q3 -4 6 0 q3 -4 6 0 q3 -4 6 0',
  },
  maryjane: {
    body: 'M8 66 Q10 58 22 58 Q40 60 60 54 Q80 50 92 58 Q96 66 90 70 H8 Z',
    dark: 'M7 68 H92 Q92 74 86 74 H12 Q7 74 7 68 Z',
    strokes: 'M34 60 Q40 46 54 50',
    light: dot(53, 50, 2),
  },

  // ----- Túi
  'bucket-bag': {
    strokes: 'M32 32 Q50 2 68 32',
    body: 'M24 34 Q24 30 28 30 H72 Q76 30 76 34 L72 88 Q72 92 68 92 H32 Q28 92 28 88 Z',
    lines: 'M26 38 Q50 46 74 38',
    light: dots([[34, 40], [66, 40]], 1.8),
  },
  hobo: { strokes: 'M18 42 Q50 0 82 42', body: 'M14 40 Q50 30 86 40 Q90 70 70 86 Q50 94 30 86 Q10 70 14 40 Z', lines: 'M18 46 Q50 38 82 46' },
  duffel: {
    strokes: 'M32 36 Q36 18 50 18 Q64 18 68 36',
    dark: 'M8 46 Q8 34 18 34 V84 Q8 84 8 74 Z M92 46 Q92 34 82 34 V84 Q92 84 92 74 Z',
    body: 'M18 34 H82 V84 H18 Z',
    lines: 'M18 42 H82',
  },
  messenger: {
    strokes: 'M14 46 L30 6 H70 L86 46',
    body: 'M12 44 H88 V86 H12 Z',
    dark: 'M12 44 H88 V68 Q50 72 12 68 Z',
    light: 'M30 64 h8 v8 h-8 Z M62 64 h8 v8 h-8 Z',
  },
  saddle: {
    strokes: 'M18 40 Q40 6 70 40',
    body: 'M18 38 H62 Q86 38 86 64 Q86 88 60 88 H22 Q14 88 14 80 V42 Q14 38 18 38 Z',
    dark: 'M14 42 Q14 38 18 38 H62 Q86 38 86 60 Q60 70 14 58 Z',
    light: dot(58, 62, 2.6),
  },
  basket: {
    strokes: 'M30 40 Q30 14 50 14 Q70 14 70 40',
    body: 'M12 40 H88 L82 88 Q82 92 78 92 H22 Q18 92 18 88 Z',
    lines: 'M14 52 H86 M15 64 H85 M16 76 H84 M30 40 L32 92 M50 40 V92 M70 40 L68 92',
  },
  mini: {
    strokes: 'M36 40 L44 6 M64 40 L56 6',
    body: 'M38 36 H62 Q68 36 68 42 V84 Q68 90 62 90 H38 Q32 90 32 84 V42 Q32 36 38 36 Z',
    dark: 'M32 42 Q32 36 38 36 H62 Q68 36 68 42 V54 Q50 60 32 54 Z',
    light: dot(50, 56, 2.2),
  },
  wallet: {
    body: 'M10 40 H90 Q94 40 94 44 V68 Q94 72 90 72 H10 Q6 72 6 68 V44 Q6 40 10 40 Z',
    dark: 'M6 44 Q6 40 10 40 H90 Q94 40 94 44 V54 H6 Z',
    light: dot(76, 54, 2.6),
  },
  drawstring: { body: 'M24 30 H76 L80 90 H20 Z', strokes: 'M24 31 L14 92 M76 31 L86 92', lines: 'M24 37 H76' },

  // ----- Phụ kiện
  hairband: { body: 'M12 76 Q12 20 50 20 Q88 20 88 76 L79 76 Q79 30 50 30 Q21 30 21 76 Z', lines: 'M16 58 Q18 28 50 25 Q82 28 84 58' },
  scrunchie: {
    body: 'M50 20 Q62 16 68 26 Q80 24 80 36 Q90 44 84 54 Q90 64 80 70 Q80 82 68 80 Q62 90 50 86 Q38 90 32 80 Q20 82 20 70 Q10 64 16 54 Q10 44 20 36 Q20 24 32 26 Q38 16 50 20 Z M50 40 a13 13 0 1 0 0 26 a13 13 0 1 0 0 -26 Z',
    evenOdd: true,
    lines: 'M34 28 Q40 36 36 44 M66 28 Q60 36 64 44 M30 64 Q38 66 40 76 M70 64 Q62 66 60 76',
  },
  bowtie: { body: 'M50 50 L20 34 Q14 50 20 66 Z M50 50 L80 34 Q86 50 80 66 Z', dark: 'M44 43 H56 V57 H44 Z', lines: 'M26 42 L42 48 M26 58 L42 52 M74 42 L58 48 M74 58 L58 52' },
  pocketsquare: { dark: 'M16 52 H84 V88 H16 Z', body: 'M24 54 L34 26 L44 50 L54 22 L64 50 L72 30 L80 54 Z', lines: 'M16 58 H84' },
  suspenders: {
    strokes: 'M30 6 L44 50 L40 94 M70 6 L56 50 L60 94 M44 50 H56',
    body: 'M35 86 h10 v10 h-10 Z M55 86 h10 v10 h-10 Z M25 2 h10 v8 h-10 Z M65 2 h10 v8 h-10 Z',
  },
  gloves: {
    body: 'M34 92 V56 L26 42 Q24 34 31 35 L38 46 V20 Q38 14 43 14 Q48 14 48 20 V40 V15 Q48 9 53 9 Q58 9 58 15 V40 V19 Q58 13 63 13 Q68 13 68 19 V42 V30 Q68 24 72 24 Q76 24 76 30 V62 Q76 76 66 80 V92 Z',
    dark: 'M33 82 H67 V94 H33 Z',
  },
  umbrella: {
    strokes: 'M50 50 V86 Q50 94 42 94 Q36 94 36 88',
    body: 'M6 50 Q10 14 50 12 Q90 14 94 50 Q86 44 78 50 Q70 44 62 50 Q56 44 50 50 Q44 44 38 50 Q30 44 22 50 Q14 44 6 50 Z',
    lines: 'M50 12 Q30 30 22 50 M50 12 V50 M50 12 Q70 30 78 50',
  },
  mask: {
    strokes: 'M22 40 Q6 50 22 60 M78 40 Q94 50 78 60',
    body: 'M22 36 Q50 28 78 36 L78 64 Q50 76 22 64 Z',
    lines: 'M24 44 Q50 38 76 44 M24 52 Q50 46 76 52 M24 60 Q50 56 76 60',
  },
  beret: { body: 'M12 60 Q6 36 40 28 Q70 22 88 40 Q96 54 80 60 Z', dark: 'M24 58 Q50 64 76 58 L76 67 Q50 73 24 67 Z', light: dot(56, 25, 3) },
  fedora: { dark: 'M4 64 Q50 50 96 64 Q50 76 4 64 Z', body: 'M28 62 Q26 36 36 28 Q44 33 50 28 Q56 33 64 28 Q74 36 72 62 Z', lines: 'M28 53 Q50 57 72 53 M50 30 V40' },
  visor: { dark: 'M50 52 Q80 46 96 58 Q90 67 76 65 H50 Z', body: 'M12 48 Q50 36 78 48 V58 Q50 50 12 58 Z', lines: 'M14 53 Q50 43 76 53' },
  nonla: { body: 'M50 12 L95 70 Q50 82 5 70 Z', lines: 'M40 26 Q50 30 60 26 M30 40 Q50 46 70 40 M20 54 Q50 62 80 54 M50 12 V76', strokes: 'M28 76 Q50 96 72 76' },
  helmet: {
    body: 'M12 66 Q12 24 52 22 Q90 24 90 62 V66 Z',
    dark: 'M58 38 Q84 36 94 50 L94 58 Q80 52 60 54 Z',
    strokes: 'M22 66 Q28 84 44 84',
    lines: 'M12 66 H90 M30 32 Q40 28 48 30 M28 44 Q36 40 46 42',
  },
  bandana: { strokes: 'M12 30 L3 22 M88 30 L97 22', body: 'M12 30 H88 L50 84 Z', lines: 'M20 36 H80 M30 46 Q36 40 40 48 M58 46 Q64 40 68 48 M44 62 Q50 56 54 64' },
  smartwatch: {
    dark: 'M38 4 H62 V30 H38 Z M38 70 H62 V96 H38 Z',
    body: 'M34 26 H66 Q72 26 72 32 V68 Q72 74 66 74 H34 Q28 74 28 68 V32 Q28 26 34 26 Z',
    light: 'M36 33 H64 V67 H36 Z',
    lines: 'M42 50 H48 L51 42 L54 58 L57 50 H60',
  },

  // ===== Trang sức
  // Dây chuyền
  necklace: { strokes: 'M18 12 Q50 92 82 12', body: 'M50 52 Q57 61 50 73 Q43 61 50 52 Z', light: dot(50, 52, 2.6) },
  pendant: { strokes: 'M18 10 Q50 84 82 10', light: dot(50, 47, 2.6), body: dot(50, 62, 12), gem: diamond(50, 62, 7, 9), shine: dot(46, 58, 1.6) },
  'pearl-necklace': { body: dots(PEARLS, 4.6), shine: glints(PEARLS, 4.6) },
  cross: { strokes: 'M24 10 Q50 66 76 10', light: dot(50, 38, 2.4), body: 'M46 41 h8 v11 h11 v8 h-11 v24 h-8 v-24 h-11 v-8 h11 Z' },
  dogtag: {
    strokes: 'M24 8 Q50 60 76 8',
    body: 'M38 38 H62 Q68 38 68 44 V78 Q68 84 62 84 H38 Q32 84 32 78 V44 Q32 38 38 38 Z',
    lines: 'M47 44 H53 M39 58 H61 M39 65 H56 M39 72 H59',
  },
  locket: { strokes: 'M22 8 Q50 66 78 8', light: dot(50, 40, 2.6), body: ell(50, 60, 14, 17), lines: `${ell(50, 60, 8.5, 11)} M64 60 h-3`, shine: dot(44, 52, 1.8) },
  lariat: {
    strokes: 'M18 10 Q34 42 50 46 Q66 42 82 10 M50 46 V76',
    light: dot(50, 46, 3.2),
    body: 'M50 74 Q58 83 50 95 Q42 83 50 74 Z',
    shine: dot(47.5, 82, 1.4),
  },
  'name-necklace': {
    strokes: 'M14 12 Q20 44 29 53 M86 12 Q80 44 71 48',
    body: 'M28 50 Q39 43 50 48 Q61 53 72 46 L73 55 Q61 62 50 57 Q39 52 27 59 Z',
    lines: 'M33 54 q2.5 -4 5 0 q2.5 4 5 0 M46 53 l2 -4 l2 4 M55 55 q2.5 -4 5 0 q2 3 4 0',
  },
  layered: {
    strokes: 'M20 10 Q50 36 80 10 M17 12 Q50 66 83 12 M14 14 Q50 100 86 14',
    light: dots([[50, 23], [50, 39]], 2.8),
    body: 'M50 57 Q57 65 50 76 Q43 65 50 57 Z',
  },
  'cuban-chain': { body: CUBAN.map(([x, y]) => hoop(x, y, 5.6, 2.3)).join(' '), evenOdd: true },
  kieng: {
    body: 'M10 22 Q50 104 90 22 L82 20 Q50 84 18 20 Z',
    light: dots([[14, 21], [86, 21]], 4.6),
    gem: diamond(50, 60, 6, 8),
  },
  'statement-necklace': {
    strokes: 'M18 8 Q22 28 30 36 M82 8 Q78 28 70 36',
    body: 'M28 34 Q50 46 72 34 Q74 54 62 66 Q50 76 38 66 Q26 54 28 34 Z',
    lines: 'M31 41 Q50 52 69 41',
    gem: `${diamond(50, 56, 6, 8)} ${diamond(38, 49, 3.6, 4.6)} ${diamond(62, 49, 3.6, 4.6)}`,
    light: dots([[42, 66], [58, 66]], 2.4),
  },
  'beaded-necklace': { dark: dots(odd(BEADS_NECK), 3.9), body: dots(even(BEADS_NECK), 3.9), shine: glints(BEADS_NECK, 3.9) },
  choker: { strokes: 'M14 26 Q50 62 86 26', body: 'M50 44 a6 6 0 1 1 0 12 a6 6 0 1 1 0 -12 Z', light: dot(50, 50, 2.4) },
  'jade-pendant': {
    strokes: 'M24 8 Q50 56 76 8',
    dark: 'M45 31 h10 v10 h-10 Z',
    body: hoop(50, 64, 22, 7),
    evenOdd: true,
    lines: dot(50, 64, 15),
    shine: 'M33 56 Q36 47 44 44 L45 47 Q38 50 36 57 Z',
  },
  buddha: {
    strokes: 'M24 8 Q50 56 76 8',
    light: dot(50, 35, 3),
    body: 'M50 38 Q68 38 68 58 V78 Q68 86 60 86 H40 Q32 86 32 78 V58 Q32 38 50 38 Z',
    lines: 'M54 51 a4 4 0 1 1 -8 0 a4 4 0 1 1 8 0 Z M40 79 Q40 62 50 60 Q60 62 60 79 Z M43 74 H57 M50 43 Q63 43 63 58 V77 Q63 81 59 81 H41 Q37 81 37 77 V58 Q37 43 50 43 Z',
  },
  'jewelry-set': {
    strokes: 'M26 14 Q50 70 74 14',
    body: 'M50 42 Q58 52 50 64 Q42 52 50 42 Z M12 62 Q18 70 12 80 Q6 70 12 62 Z M88 62 Q94 70 88 80 Q82 70 88 62 Z',
    light: dots([[12, 56], [88, 56]], 3),
    gem: diamond(50, 53, 3.5, 5),
  },

  // Bông tai
  earrings: {
    strokes: 'M32 12 Q25 12 27 22 M68 12 Q61 12 63 22',
    body: 'M27 22 L35 40 Q27 54 19 40 Z M63 22 L71 40 Q63 54 55 40 Z',
    light: dots([[27, 22], [63, 22]], 2.4),
  },
  stud: { body: dots([[30, 50], [70, 50]], 10), gem: dots([[30, 50], [70, 50]], 6.4), shine: dots([[27.5, 47.5], [67.5, 47.5]], 1.7) },
  hoop: { body: `${hoop(30, 54, 18, 14)} ${hoop(70, 54, 18, 14)}`, evenOdd: true, shine: 'M15 50 Q16 42 22 39 L23 41 Q18 44 17 50 Z M55 50 Q56 42 62 39 L63 41 Q58 44 57 50 Z' },
  huggie: {
    body: `${hoop(32, 52, 12, 7)} ${hoop(68, 52, 12, 7)}`,
    evenOdd: true,
    gem: dots([...cpts(32, 52, 9.5, 4, 120, 240), ...cpts(68, 52, 9.5, 4, 120, 240)], 1.9),
  },
  drop: {
    strokes: 'M30 12 V56 M70 12 V56',
    light: dots([[30, 12], [70, 12]], 3.2),
    body: 'M30 54 Q39 70 30 90 Q21 70 30 54 Z M70 54 Q79 70 70 90 Q61 70 70 54 Z',
    shine: dots([[27.5, 70], [67.5, 70]], 1.5),
  },
  'pearl-earrings': {
    strokes: 'M30 18 V34 M70 18 V34',
    light: dots([[30, 18], [70, 18]], 3),
    body: dots([[30, 46], [70, 46]], 11),
    shine: dots([[26, 42], [66, 42]], 2.8),
  },
  chandelier: {
    strokes: 'M30 6 V16 M70 6 V16',
    body: 'M30 16 L45 44 Q30 52 15 44 Z M70 16 L85 44 Q70 52 55 44 Z',
    lines: 'M30 16 L24 46 M30 16 L36 46 M70 16 L64 46 M70 16 L76 46',
    light: dots([[17, 52], [23, 57], [30, 59], [37, 57], [43, 52], [57, 52], [63, 57], [70, 59], [77, 57], [83, 52]], 2.4),
    gem: `${diamond(30, 30, 4, 5)} ${diamond(70, 30, 4, 5)}`,
  },
  tassel: {
    strokes: 'M30 8 V20 M70 8 V20',
    light: dots([[30, 8], [70, 8]], 2.6),
    dark: 'M25 20 h10 v10 h-10 Z M65 20 h10 v10 h-10 Z',
    body: 'M25 30 H35 L40 88 H20 Z M65 30 H75 L80 88 H60 Z',
    lines: 'M27 36 L24 84 M30 36 V84 M33 36 L36 84 M67 36 L64 84 M70 36 V84 M73 36 L76 84',
  },
  'clip-earrings': {
    dark: 'M22 30 Q30 24 38 30 V42 H22 Z M62 30 Q70 24 78 30 V42 H62 Z',
    body: dots([[30, 56], [70, 56]], 14),
    lines: `${dot(30, 56, 9)} ${dot(70, 56, 9)}`,
    light: dots([[30, 56], [70, 56]], 4),
  },
  'ear-cuff': { body: arcBand(54, 50, 34, 25, 140, 400), gem: dots(cpts(54, 50, 29.5, 4, 200, 350), 3) },
  'nose-ring': {
    body: arcBand(50, 52, 22, 16, 25, 335),
    light: dots([[58.0, 34.8], [42.0, 34.8]], 4.6),
    gem: diamond(50, 71, 3.6),
  },

  // Vòng tay
  bracelet: {
    body: 'M50 22 a28 28 0 1 1 0 56 a28 28 0 1 1 0 -56 Z M50 32 a18 18 0 1 0 0 36 a18 18 0 1 0 0 -36 Z',
    evenOdd: true,
    light: dots([[50, 27], [73, 42], [68, 68], [32, 68], [27, 42]], 2.4),
  },
  'chain-bracelet': { strokes: dot(50, 50, 26), light: dots(cpts(50, 50, 26, 10, 18), 2.2), body: heart(50, 77, 8) },
  bangle: { body: `${ell(50, 50, 36, 24)} ${ell(50, 50, 29, 16)}`, evenOdd: true, lines: 'M24 63 Q50 80 76 63', shine: 'M20 44 Q26 32 42 28 L42 31 Q29 35 23 45 Z' },
  jade: {
    body: hoop(50, 50, 32, 21),
    evenOdd: true,
    lines: 'M26 34 Q31 30 35 35 M66 72 Q71 68 76 71 M72 30 Q76 34 74 38',
    shine: 'M24 44 Q27 32 38 26 L40 29 Q30 35 27 45 Z',
  },
  agarwood: { body: dots(AGAR, 6.6), shine: glints(AGAR, 6.6), lines: AGAR.map(([x, y]) => `M${x - 3} ${y + 1} q3 -2 6 0`).join(' ') },
  'beaded-bracelet': { dark: dots(odd(STONES), 5.6), body: dots(even(STONES), 5.6), shine: glints(STONES, 5.6) },
  'charm-bracelet': {
    strokes: dot(50, 44, 24),
    light: dots(cpts(50, 44, 24, 8, 22.5), 2),
    body: `${heart(50, 72, 9)} ${dot(31, 70, 5.4)} ${dot(69, 70, 5.4)}`,
    gem: diamond(50, 78, 2.6, 3.2),
  },
  tennis: { strokes: dot(50, 50, 27), gem: STONES.map(([x, y]) => diamond(x, y, 4)).join(' '), body: 'M45 19 h10 v7 h-10 Z' },
  'leather-bracelet': {
    body: `${ell(50, 50, 36, 22)} ${ell(50, 50, 29, 15)}`,
    evenOdd: true,
    lines: [30, 50, 70, 110, 130, 150]
      .map((t) => {
        const a = (t * Math.PI) / 180
        const x = f1(50 + 32.5 * Math.cos(a))
        const y = f1(50 + 18.5 * Math.sin(a))
        return `M${x - 2.2} ${y + 2} L${x + 2.2} ${y - 2}`
      })
      .join(' '),
    light: 'M43 65 h14 v9 h-14 Z',
  },
  'string-bracelet': { strokes: `${dot(50, 46, 22)} M46 70 L40 88 M54 70 L60 88`, body: dot(50, 68, 5.6), light: dots([[40, 88], [60, 88]], 2.6) },
  cuff: {
    body: arcBand(50, 50, 32, 23, 35, 325),
    light: dots(cpts(50, 50, 27.5, 2, 35, 325), 5.6),
    shine: 'M22 56 Q22 38 34 28 L36 31 Q26 40 25 56 Z',
  },
  anklet: { strokes: 'M12 38 Q50 82 88 38', body: 'M50 60 Q58 68 50 80 Q42 68 50 60 Z', light: dots([[24, 52], [36, 60], [64, 60], [76, 52]], 2.2) },

  // Nhẫn
  ring: { body: hoop(50, 56, 27, 20), evenOdd: true, shine: 'M27 52 Q29 39 41 32 L42 35 Q32 41 30 52 Z' },
  solitaire: {
    dark: 'M42 38 L46 28 H54 L58 38 Z',
    body: hoop(50, 62, 24, 18),
    evenOdd: true,
    gem: 'M36 28 L43 16 H57 L64 28 L50 44 Z',
    lines: 'M36 28 H64 M43 16 L47 28 L50 44 M57 16 L53 28 L50 44',
  },
  'ring-stack': {
    body: [30, 50, 70].map((y) => `${ell(50, y, 30, 9)} ${ell(50, y, 25, 5.5)}`).join(' '),
    evenOdd: true,
    gem: [40, 50, 60].map((x) => diamond(x, 57.4, 2.4)).join(' '),
  },
  signet: {
    strokes: dot(50, 60, 21),
    dark: 'M36 48 L40 56 H60 L64 48 Z',
    body: 'M34 22 H66 Q70 22 70 26 V46 Q70 50 66 50 H34 Q30 50 30 46 V26 Q30 22 34 22 Z',
    lines: 'M42 30 L50 42 L58 30',
  },
  'couple-ring': { dark: hoop(62, 58, 22, 16.5), body: hoop(38, 52, 22, 16.5), evenOdd: true, gem: diamond(38, 30, 3.6) },
  'statement-ring': {
    dark: 'M40 43 L44 55 H56 L60 43 Z',
    body: `${ell(50, 31, 19, 15)} ${hoop(50, 70, 19, 14)}`,
    evenOdd: true,
    gem: ell(50, 31, 13, 10),
    shine: dot(45, 27, 2.4),
  },
  'open-ring': { body: arcBand(50, 58, 24, 18, 30, 330), light: dots(cpts(50, 58, 21, 2, 30, 330), 6) },
  'midi-ring': { strokes: dot(50, 62, 21), body: dots(cpts(50, 38, 6.5, 5), 4.6), light: dot(50, 38, 3) },

  // Khác
  tiara: {
    body: 'M10 78 Q50 60 90 78 L86 52 L72 62 L62 40 L56 54 L50 24 L44 54 L38 40 L28 62 L14 52 Z',
    lines: 'M16 71 Q50 55 84 71',
    light: dots([[14, 52], [38, 40], [50, 24], [62, 40], [86, 52]], 3.2),
    gem: diamond(50, 46, 5, 7),
  },
  hairpin: {
    strokes: 'M34 34 L86 88 M22 44 L16 64 M30 46 L28 70',
    body: dots(cpts(32, 32, 10, 5), 7.5),
    light: `${dot(32, 32, 4.5)} ${dots([[16, 66], [28, 72]], 2.6)}`,
  },
  tieclip: { dark: 'M14 56 H80 V62 H14 Z', body: 'M12 44 H84 Q90 44 90 50 Q90 56 84 56 H12 Z', lines: 'M18 50 H80', shine: 'M16 46.5 H60 V48 H16 Z' },
  cufflinks: { body: 'M20 38 h24 v24 h-24 Z M56 38 h24 v24 h-24 Z', light: dots([[32, 50], [68, 50]], 5) },
  lapelpin: { strokes: 'M50 60 V88', dark: 'M44 84 h12 v8 h-12 Z', body: dots(cpts(50, 42, 11, 6), 8), light: dot(50, 42, 6) },
  brooch: { body: 'M50 18 L58 40 L80 40 L62 54 L70 76 L50 62 L30 76 L38 54 L20 40 L42 40 Z', light: dot(50, 48, 6) },
  'glasses-chain': { strokes: 'M14 22 Q50 104 86 22', body: dots([[14, 22], [86, 22]], 5), light: dots(qpts(14, 22, 50, 104, 86, 22, 11).slice(1, -1), 2.6) },
  'body-chain': {
    strokes: 'M6 28 Q50 56 94 28 M12 34 Q50 76 88 34 M50 42 V80',
    body: 'M50 78 Q57 86 50 96 Q43 86 50 78 Z',
    light: dots(qpts(6, 28, 50, 56, 94, 28, 9).slice(1, -1), 2.2),
  },
}
