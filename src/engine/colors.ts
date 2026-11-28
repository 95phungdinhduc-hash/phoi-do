/**
 * Bảng màu và luật phối màu.
 *
 * Ý tưởng chính:
 *  - Màu trung tính (trắng, kem, be, camel, nâu, xám, đen, navy, xanh jean…) và màu ánh kim
 *    (bạc, vàng gold, vàng hồng, đồng) hợp với mọi màu.
 *  - Một bộ đẹp nhất khi có 0–1 màu nổi; 2 màu nổi chỉ ổn nếu chúng hợp nhau
 *    (tương đồng = gần nhau trên bánh xe màu, hoặc tương phản bổ trợ = đối diện nhau),
 *    hoặc cùng một "tông" (cùng pastel, cùng tông đất, cùng màu trầm).
 *  - Từ 3 màu nổi trở lên bị trừ điểm mạnh.
 *  - Một số cặp màu "kinh điển" được cộng thêm điểm và dùng để giải thích.
 */

export const COLOR_IDS = [
  // Trung tính
  'white',
  'cream',
  'beige',
  'khaki',
  'camel',
  'taupe',
  'brown',
  'chocolate',
  'lightgray',
  'gray',
  'charcoal',
  'black',
  'navy',
  'denim',
  'lightdenim',
  // Ánh kim
  'silver',
  'gold',
  'rosegold',
  'bronze',
  // Đỏ & hồng
  'red',
  'burgundy',
  'coral',
  'blush',
  'pink',
  'fuchsia',
  'dustyrose',
  // Cam & vàng
  'orange',
  'rust',
  'peach',
  'yellow',
  'mustard',
  'butter',
  // Xanh lá
  'lime',
  'green',
  'mint',
  'sage',
  'olive',
  'emerald',
  // Xanh dương
  'turquoise',
  'teal',
  'sky',
  'blue',
  'cobalt',
  // Tím
  'lavender',
  'purple',
  'plum',
] as const
export type ColorId = (typeof COLOR_IDS)[number]

/** Tông màu: dùng để khen hai màu nổi "cùng tông" (cùng pastel, cùng tông đất…). */
export type Tone = 'neutral' | 'metallic' | 'pastel' | 'bright' | 'deep' | 'earth'

export const TONE_LABEL: Record<Tone, string> = {
  neutral: 'trung tính',
  metallic: 'ánh kim',
  pastel: 'pastel',
  bright: 'tươi',
  deep: 'trầm',
  earth: 'tông đất',
}

export interface ColorInfo {
  id: ColorId
  /** Tên đầy đủ, viết thường (ví dụ "xanh navy"). */
  label: string
  /** Tên ngắn dùng trong câu giải thích (ví dụ "navy"). */
  short: string
  hex: string
  /** Trung tính hoặc ánh kim: hợp với mọi màu. */
  neutral: boolean
  /** Góc màu trên bánh xe màu (0–360), chỉ có ở màu nổi. */
  hue: number | null
  tone: Tone
}

const n = (id: ColorId, label: string, hex: string, short = label): ColorInfo => ({
  id,
  label,
  short,
  hex,
  neutral: true,
  hue: null,
  tone: 'neutral',
})
const m = (id: ColorId, label: string, hex: string): ColorInfo => ({ ...n(id, label, hex), tone: 'metallic' })
const a = (id: ColorId, label: string, hex: string, hue: number, tone: Tone): ColorInfo => ({
  id,
  label,
  short: label,
  hex,
  neutral: false,
  hue,
  tone,
})

export const COLORS: Record<ColorId, ColorInfo> = {
  white: n('white', 'trắng', '#FFFFFF'),
  cream: n('cream', 'kem', '#F3E9D2'),
  beige: n('beige', 'be', '#D5BE9C'),
  khaki: n('khaki', 'kaki', '#BDB28A'),
  camel: n('camel', 'nâu camel', '#C1915F', 'camel'),
  taupe: n('taupe', 'xám nâu', '#8B7D6B'),
  brown: n('brown', 'nâu', '#7A5236'),
  chocolate: n('chocolate', 'nâu socola', '#4A2C1D', 'socola'),
  lightgray: n('lightgray', 'xám nhạt', '#D4D4D8'),
  gray: n('gray', 'xám', '#9CA3AF'),
  charcoal: n('charcoal', 'xám than', '#3F3F46'),
  black: n('black', 'đen', '#1C1C1E'),
  navy: n('navy', 'xanh navy', '#1E2A4A', 'navy'),
  denim: n('denim', 'xanh jean', '#4C6E9E'),
  lightdenim: n('lightdenim', 'jean nhạt', '#8FAFD6'),
  silver: m('silver', 'bạc', '#C0C4CC'),
  gold: m('gold', 'vàng gold', '#D4AF37'),
  rosegold: m('rosegold', 'vàng hồng', '#D29A8C'),
  bronze: m('bronze', 'đồng', '#B07840'),
  red: a('red', 'đỏ', '#D92D2D', 0, 'bright'),
  burgundy: a('burgundy', 'đỏ đô', '#7A1E30', 348, 'deep'),
  coral: a('coral', 'san hô', '#FF7F6E', 8, 'bright'),
  blush: a('blush', 'hồng phấn', '#F7C6CF', 350, 'pastel'),
  pink: a('pink', 'hồng', '#F28AB8', 330, 'bright'),
  fuchsia: a('fuchsia', 'hồng cánh sen', '#D6338A', 325, 'bright'),
  dustyrose: a('dustyrose', 'hồng đất', '#C98B8F', 355, 'earth'),
  orange: a('orange', 'cam', '#F2792B', 24, 'bright'),
  rust: a('rust', 'cam đất', '#B5532A', 18, 'earth'),
  peach: a('peach', 'cam đào', '#FFC9A3', 25, 'pastel'),
  yellow: a('yellow', 'vàng', '#F5C518', 48, 'bright'),
  mustard: a('mustard', 'vàng mù tạt', '#D4A017', 45, 'earth'),
  butter: a('butter', 'vàng bơ', '#FBE7A1', 48, 'pastel'),
  lime: a('lime', 'xanh chuối', '#A3D139', 80, 'bright'),
  green: a('green', 'xanh lá', '#2E9E5B', 145, 'bright'),
  mint: a('mint', 'xanh mint', '#A8E6CF', 155, 'pastel'),
  sage: a('sage', 'xanh xô thơm', '#A3B18A', 90, 'earth'),
  olive: a('olive', 'xanh rêu', '#6B7536', 70, 'earth'),
  emerald: a('emerald', 'xanh lục bảo', '#0F7A55', 155, 'deep'),
  turquoise: a('turquoise', 'xanh ngọc', '#3CC8C8', 180, 'bright'),
  teal: a('teal', 'xanh cổ vịt', '#138A8A', 182, 'deep'),
  sky: a('sky', 'xanh da trời', '#9CCBF0', 205, 'pastel'),
  blue: a('blue', 'xanh dương', '#2F7DE1', 215, 'bright'),
  cobalt: a('cobalt', 'xanh coban', '#1F48C6', 225, 'bright'),
  lavender: a('lavender', 'tím lavender', '#C8B6E8', 265, 'pastel'),
  purple: a('purple', 'tím', '#8A5CD8', 265, 'bright'),
  plum: a('plum', 'tím mận', '#6B2D5C', 315, 'deep'),
}

/** Nhóm màu để hiển thị bảng chọn màu. */
export const COLOR_GROUPS: Array<{ label: string; ids: ColorId[] }> = [
  { label: 'Trung tính', ids: ['white', 'cream', 'beige', 'khaki', 'camel', 'taupe', 'brown', 'chocolate', 'lightgray', 'gray', 'charcoal', 'black', 'navy', 'denim', 'lightdenim'] },
  { label: 'Ánh kim', ids: ['silver', 'gold', 'rosegold', 'bronze'] },
  { label: 'Đỏ & hồng', ids: ['red', 'burgundy', 'coral', 'blush', 'pink', 'fuchsia', 'dustyrose'] },
  { label: 'Cam & vàng', ids: ['orange', 'rust', 'peach', 'yellow', 'mustard', 'butter'] },
  { label: 'Xanh lá', ids: ['lime', 'green', 'mint', 'sage', 'olive', 'emerald'] },
  { label: 'Xanh dương', ids: ['turquoise', 'teal', 'sky', 'blue', 'cobalt'] },
  { label: 'Tím', ids: ['lavender', 'purple', 'plum'] },
]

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
  [pairKey('camel', 'white')]: 'Camel – trắng sang trọng, ấm áp',
  [pairKey('camel', 'black')]: 'Camel – đen thanh lịch kiểu châu Âu',
  [pairKey('camel', 'navy')]: 'Camel – navy lịch lãm, chuẩn quý ông quý cô',
  [pairKey('camel', 'cream')]: 'Camel – kem tông ấm nhẹ nhàng',
  [pairKey('charcoal', 'white')]: 'Xám than – trắng tối giản, sắc nét',
  [pairKey('charcoal', 'camel')]: 'Xám than – camel trầm ấm, lịch lãm',
  [pairKey('khaki', 'white')]: 'Kaki – trắng khoẻ khoắn, gọn gàng',
  [pairKey('khaki', 'navy')]: 'Kaki – navy kiểu smart casual kinh điển',
  [pairKey('chocolate', 'cream')]: 'Socola – kem ngọt ngào như ly cà phê sữa',
  [pairKey('taupe', 'white')]: 'Xám nâu – trắng dịu mắt, tinh tế',
  [pairKey('lightdenim', 'white')]: 'Jean nhạt – trắng tươi tắn ngày hè',
  [pairKey('blush', 'gray')]: 'Hồng phấn – xám dịu dàng, nữ tính',
  [pairKey('blush', 'white')]: 'Hồng phấn – trắng trong trẻo, ngọt ngào',
  [pairKey('blush', 'camel')]: 'Hồng phấn – camel nhẹ nhàng, sang',
  [pairKey('mint', 'white')]: 'Xanh mint – trắng mát mắt',
  [pairKey('lavender', 'white')]: 'Lavender – trắng mơ mộng',
  [pairKey('lavender', 'gray')]: 'Lavender – xám thanh lịch, nhẹ nhàng',
  [pairKey('sage', 'cream')]: 'Xanh xô thơm – kem mang chất tự nhiên, thư thái',
  [pairKey('sky', 'white')]: 'Xanh da trời – trắng tươi mát như trời hè',
  [pairKey('cobalt', 'white')]: 'Xanh coban – trắng nổi bật, hiện đại',
  [pairKey('rust', 'denim')]: 'Cam đất – xanh jean phong cách vintage',
  [pairKey('rust', 'cream')]: 'Cam đất – kem ấm áp mùa thu',
  [pairKey('mustard', 'navy')]: 'Mù tạt – navy cổ điển mà nổi bật',
  [pairKey('mustard', 'denim')]: 'Mù tạt – xanh jean trẻ trung, retro',
  [pairKey('burgundy', 'camel')]: 'Đỏ đô – camel sang trọng mùa lạnh',
  [pairKey('emerald', 'gold')]: 'Lục bảo – vàng gold quý phái',
  [pairKey('emerald', 'black')]: 'Lục bảo – đen sang trọng, bí ẩn',
  [pairKey('teal', 'cream')]: 'Xanh cổ vịt – kem thanh lịch',
  [pairKey('plum', 'gray')]: 'Tím mận – xám trầm, thanh lịch',
  [pairKey('coral', 'white')]: 'San hô – trắng rực rỡ ngày hè',
  [pairKey('coral', 'navy')]: 'San hô – navy tươi mà vẫn chững',
  [pairKey('fuchsia', 'black')]: 'Hồng cánh sen – đen cá tính, quyến rũ',
  [pairKey('red', 'gold')]: 'Đỏ – vàng gold rực rỡ, hợp ngày lễ',
  [pairKey('black', 'gold')]: 'Đen – vàng gold sang trọng',
  [pairKey('black', 'silver')]: 'Đen – bạc hiện đại, sắc sảo',
  [pairKey('white', 'silver')]: 'Trắng – bạc thanh khiết, tinh tế',
  [pairKey('dustyrose', 'cream')]: 'Hồng đất – kem dịu dàng kiểu vintage',
  [pairKey('peach', 'white')]: 'Cam đào – trắng tươi tắn, ngọt ngào',
  [pairKey('butter', 'white')]: 'Vàng bơ – trắng sáng sủa, nhẹ nhàng',
  [pairKey('blush', 'rosegold')]: 'Hồng phấn – vàng hồng ngọt ngào, nữ tính',
  [pairKey('white', 'rosegold')]: 'Trắng – vàng hồng nhẹ nhàng, tinh tế',
  [pairKey('black', 'rosegold')]: 'Đen – vàng hồng sang mà mềm mại',
  [pairKey('olive', 'bronze')]: 'Xanh rêu – ánh đồng mộc mạc',
  [pairKey('cream', 'bronze')]: 'Kem – ánh đồng ấm áp, cổ điển',
  [pairKey('navy', 'gold')]: 'Navy – vàng gold lịch lãm',
}

/** Cặp trung tính nên tránh đặt cạnh nhau (trừ nhẹ). */
const NEUTRAL_SOFT_CLASH = new Set([
  pairKey('black', 'navy'),
  pairKey('black', 'brown'),
  pairKey('gold', 'silver'),
  pairKey('rosegold', 'silver'),
  pairKey('bronze', 'silver'),
  pairKey('black', 'chocolate'),
])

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
  /** Hai màu nổi cùng tông (cùng pastel, cùng tông đất, cùng màu trầm). */
  sameTone?: Tone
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
  let sameTone: Tone | undefined

  if (accents.length === 0) {
    score += 3 // toàn trung tính: an toàn, dễ mặc
  } else if (accents.length === 1) {
    score += 12 // một điểm nhấn: đẹp nhất
  } else if (accents.length === 2) {
    relation = accentRelation(accents[0], accents[1])
    score += RELATION_BONUS[relation]
    const t0 = COLORS[accents[0]].tone
    if (t0 === COLORS[accents[1]].tone && (t0 === 'pastel' || t0 === 'earth' || t0 === 'deep')) {
      // Cùng tông pastel / đất / trầm thì dịu mắt kể cả khi khác màu.
      sameTone = t0
      score += relation === 'clash' ? 16 : 4
    }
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
    sameTone,
  }
}
