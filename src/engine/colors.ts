/**
 * Bảng màu và luật phối màu.
 *
 * Ý tưởng chính:
 *  - Màu trung tính (trắng, kem, be, nâu, xám, đen, navy, xanh jean) hợp với mọi màu.
 *  - Một bộ đẹp nhất khi có 0–1 màu nổi; 2 màu nổi chỉ ổn nếu chúng hợp nhau
 *    (tương đồng = gần nhau trên bánh xe màu, hoặc tương phản bổ trợ = đối diện nhau).
 *  - Từ 3 màu nổi trở lên bị trừ điểm mạnh.
 *  - Một số cặp màu "kinh điển" được cộng thêm điểm và dùng để giải thích.
 */

export const COLOR_IDS = [
  'white',
  'cream',
  'beige',
  'brown',
  'gray',
  'black',
  'navy',
  'denim',
  'blue',
  'green',
  'olive',
  'red',
  'burgundy',
  'pink',
  'yellow',
  'orange',
  'purple',
] as const
export type ColorId = (typeof COLOR_IDS)[number]

export interface ColorInfo {
  id: ColorId
  /** Tên đầy đủ, viết thường (ví dụ "xanh navy"). */
  label: string
  /** Tên ngắn dùng trong câu giải thích (ví dụ "navy"). */
  short: string
  hex: string
  neutral: boolean
  /** Góc màu trên bánh xe màu (0–360), chỉ có ở màu nổi. */
  hue: number | null
}

const c = (id: ColorId, label: string, hex: string, hue: number | null, short = label): ColorInfo => ({
  id,
  label,
  short,
  hex,
  neutral: hue === null,
  hue,
})

export const COLORS: Record<ColorId, ColorInfo> = {
  white: c('white', 'trắng', '#FFFFFF', null),
  cream: c('cream', 'kem', '#F3E9D2', null),
  beige: c('beige', 'be', '#D5BE9C', null),
  brown: c('brown', 'nâu', '#7A5236', null),
  gray: c('gray', 'xám', '#9CA3AF', null),
  black: c('black', 'đen', '#1C1C1E', null),
  navy: c('navy', 'xanh navy', '#1E2A4A', null, 'navy'),
  denim: c('denim', 'xanh jean', '#4C6E9E', null),
  blue: c('blue', 'xanh dương', '#2F7DE1', 215),
  green: c('green', 'xanh lá', '#2E9E5B', 145),
  olive: c('olive', 'xanh rêu', '#6B7536', 70),
  red: c('red', 'đỏ', '#D92D2D', 0),
  burgundy: c('burgundy', 'đỏ đô', '#7A1E30', 348),
  pink: c('pink', 'hồng', '#F28AB8', 330),
  yellow: c('yellow', 'vàng', '#F5C518', 48),
  orange: c('orange', 'cam', '#F2792B', 24),
  purple: c('purple', 'tím', '#8A5CD8', 265),
}

export const isColorId = (v: unknown): v is ColorId => COLOR_IDS.includes(v as ColorId)
export const isNeutral = (id: ColorId): boolean => COLORS[id].neutral

/** Khoảng cách góc giữa hai màu trên bánh xe màu (0–180). */
export function hueDistance(a: number, b: number): number {
  const d = Math.abs(a - b) % 360
  return d > 180 ? 360 - d : d
}

/** Quan hệ giữa hai màu nổi. */
export type AccentRelation = 'same' | 'analogous' | 'complementary' | 'clash'

const pairKey = (a: ColorId, b: ColorId) => (a < b ? `${a}|${b}` : `${b}|${a}`)

/** Các cặp màu nổi tuy đối diện nhau nhưng thường bị coi là "chỏi". */
const CLASH_OVERRIDES = new Set([pairKey('red', 'green')])

export function accentRelation(a: ColorId, b: ColorId): AccentRelation {
  if (a === b) return 'same'
  if (CLASH_OVERRIDES.has(pairKey(a, b))) return 'clash'
  const ha = COLORS[a].hue
  const hb = COLORS[b].hue
  if (ha === null || hb === null) return 'analogous' // có màu trung tính → luôn hợp
  const d = hueDistance(ha, hb)
  if (d <= 75) return 'analogous'
  if (d >= 140) return 'complementary'
  return 'clash'
}

/** Cặp màu kinh điển → câu mô tả ngắn (dùng cho giải thích). */
const CLASSIC_PAIRS: Record<string, string> = {
  [pairKey('white', 'navy')]: 'Trắng – navy là cặp cổ điển',
  [pairKey('white', 'black')]: 'Trắng – đen tương phản rõ, không bao giờ lỗi mốt',
  [pairKey('white', 'denim')]: 'Trắng – xanh jean là công thức kinh điển, trẻ trung',
  [pairKey('white', 'beige')]: 'Trắng – be nhẹ nhàng, sáng sủa',
  [pairKey('white', 'gray')]: 'Trắng – xám sạch sẽ, nhẹ mắt',
  [pairKey('white', 'brown')]: 'Trắng – nâu mộc mạc mà thanh lịch',
  [pairKey('white', 'blue')]: 'Xanh dương – trắng tươi mát',
  [pairKey('white', 'pink')]: 'Hồng – trắng ngọt ngào, trong trẻo',
  [pairKey('beige', 'brown')]: 'Be – nâu cùng tông đất, ấm áp',
  [pairKey('cream', 'brown')]: 'Kem – nâu ấm áp, nhẹ nhàng',
  [pairKey('beige', 'navy')]: 'Navy – be thanh lịch, chuẩn công sở',
  [pairKey('beige', 'black')]: 'Đen – be hiện đại, dễ phối',
  [pairKey('gray', 'black')]: 'Đen – xám tối giản, hiện đại',
  [pairKey('gray', 'navy')]: 'Navy – xám điềm đạm, lịch sự',
  [pairKey('gray', 'pink')]: 'Xám – hồng dịu dàng, nữ tính',
  [pairKey('black', 'pink')]: 'Đen – hồng cá tính pha chút ngọt ngào',
  [pairKey('black', 'red')]: 'Đen – đỏ cá tính, nổi bật',
  [pairKey('black', 'denim')]: 'Đen – xanh jean bụi bặm, dễ mặc',
  [pairKey('navy', 'red')]: 'Navy – đỏ khoẻ khoắn kiểu thuỷ thủ',
  [pairKey('navy', 'yellow')]: 'Vàng – navy tươi mà vẫn chững chạc',
  [pairKey('olive', 'beige')]: 'Xanh rêu – be mang chất tự nhiên',
  [pairKey('olive', 'brown')]: 'Xanh rêu – nâu tông đất mộc mạc',
  [pairKey('olive', 'white')]: 'Xanh rêu – trắng khoẻ khoắn, gọn gàng',
  [pairKey('burgundy', 'beige')]: 'Đỏ đô – be sang trọng',
  [pairKey('burgundy', 'gray')]: 'Đỏ đô – xám trầm ấm',
  [pairKey('burgundy', 'black')]: 'Đỏ đô – đen quyến rũ, bí ẩn',
}

/** Cặp trung tính nên tránh đặt cạnh nhau (trừ nhẹ). */
const NEUTRAL_SOFT_CLASH = new Set([pairKey('black', 'navy'), pairKey('black', 'brown')])

export function classicPhrase(a: ColorId, b: ColorId): string | undefined {
  return a === b ? undefined : CLASSIC_PAIRS[pairKey(a, b)]
}

export interface ColorAnalysis {
  /** Điểm phối màu 0–100. */
  score: number
  /** Các màu nổi khác nhau, theo thứ tự xuất hiện. */
  accents: ColorId[]
  /** Các màu trung tính khác nhau, theo thứ tự xuất hiện. */
  neutrals: ColorId[]
  /** Cặp kinh điển đầu tiên tìm thấy (theo thứ tự món). */
  classic?: { a: ColorId; b: ColorId; phrase: string }
  /** Quan hệ giữa 2 màu nổi (khi có đúng 2 màu nổi). */
  relation?: AccentRelation
  /** Màu nổi được lặp lại ở đúng 2 món (tạo "nhịp màu"). */
  echo?: ColorId
}

const RELATION_BONUS: Record<AccentRelation, number> = {
  same: 6,
  analogous: 8,
  complementary: 10,
  clash: -18,
}

/**
 * Chấm điểm phối màu cho danh sách màu của các món trong bộ
 * (truyền theo thứ tự quan trọng: áo khoác, áo, quần/váy, giày, túi, phụ kiện).
 */
export interface AnalyzeOptions {
  /**
   * Màu của các món chính (áo, quần, váy, áo khoác, giày) để tìm cặp kinh điển —
   * túi và phụ kiện không tính. Mặc định: toàn bộ `colors`.
   */
  pool?: ColorId[]
  /** Số món "nền" (áo/quần/váy) ở đầu `pool`: cặp kinh điển phải có ít nhất 1 món nền. */
  baseCount?: number
}

export function analyzeColors(colors: ColorId[], options: AnalyzeOptions = {}): ColorAnalysis {
  const pool = options.pool ?? colors
  const baseCount = options.baseCount ?? pool.length
  const accents: ColorId[] = []
  const neutrals: ColorId[] = []
  const accentCount = new Map<ColorId, number>()
  for (const id of colors) {
    if (isNeutral(id)) {
      if (!neutrals.includes(id)) neutrals.push(id)
    } else {
      if (!accents.includes(id)) accents.push(id)
      accentCount.set(id, (accentCount.get(id) ?? 0) + 1)
    }
  }

  let score = 75
  let relation: AccentRelation | undefined

  if (accents.length === 0) {
    score += 3 // toàn trung tính: an toàn, dễ mặc
  } else if (accents.length === 1) {
    score += 12 // một điểm nhấn: đẹp nhất
  } else if (accents.length === 2) {
    relation = accentRelation(accents[0], accents[1])
    score += RELATION_BONUS[relation]
  } else {
    // 3+ màu nổi: rối mắt
    score -= 15 * (accents.length - 2)
    for (let i = 0; i < accents.length; i++)
      for (let j = i + 1; j < accents.length; j++)
        if (accentRelation(accents[i], accents[j]) === 'clash') score -= 4
  }

  // Lặp lại màu nổi ở 2 món = có chủ đích; ở 3+ món = quá nhiều.
  let echo: ColorId | undefined
  for (const [id, n] of accentCount) {
    if (n === 2 && !echo) {
      echo = id
      score += 4
    } else if (n >= 3) {
      score -= 6
    }
  }

  // Cặp kinh điển giữa các món chính (ít nhất 1 món là áo/quần/váy).
  // Nếu món chính có màu nổi thì cặp kinh điển phải chứa màu nổi đó — nếu không,
  // câu giải thích nên nói về màu nổi chứ không phải về hai màu trung tính.
  const pairs: Array<{ a: ColorId; b: ColorId; phrase: string }> = []
  for (let i = 0; i < Math.min(baseCount, pool.length); i++) {
    for (let j = i + 1; j < pool.length; j++) {
      const phrase = classicPhrase(pool[i], pool[j])
      if (phrase) pairs.push({ a: pool[i], b: pool[j], phrase })
    }
  }
  const poolHasAccent = pool.some((id) => !isNeutral(id))
  const classic = poolHasAccent
    ? pairs.find((p) => !isNeutral(p.a) || !isNeutral(p.b))
    : pairs[0]
  if (classic) score += 5

  for (let i = 0; i < neutrals.length; i++)
    for (let j = i + 1; j < neutrals.length; j++)
      if (NEUTRAL_SOFT_CLASH.has(pairKey(neutrals[i], neutrals[j]))) score -= 3

  return {
    score: Math.max(0, Math.min(100, score)),
    accents,
    neutrals,
    classic,
    relation,
    echo,
  }
}
