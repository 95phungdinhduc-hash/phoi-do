/**
 * Minh hoạ vector cho từng món đồ, tô đúng màu của món.
 * Dáng được chọn theo loại + từ khoá trong tên (ví dụ "sơ mi" → áo có cổ, "cao gót" → giày cao gót).
 */
import { useId } from 'react'
import { COLORS, stripDiacritics, type Category, type ColorId } from '../engine'

type ShapeName =
  | 'tshirt'
  | 'shirt'
  | 'sweater'
  | 'coat'
  | 'pants'
  | 'shorts'
  | 'skirt'
  | 'dress'
  | 'sneaker'
  | 'heel'
  | 'boot'
  | 'sandal'
  | 'loafer'
  | 'tote'
  | 'backpack'
  | 'glasses'
  | 'hat'
  | 'watch'
  | 'belt'
  | 'scarf'
  | 'jewelry'

interface Shape {
  /** Thân chính, tô màu món đồ. */
  body: string
  /** Mảng tô màu đậm hơn (cổ áo, quai, đế giày da…). */
  dark?: string
  /** Mảng tô màu sáng (đế sneaker, mặt đồng hồ…). */
  light?: string
  /** Đường chi tiết (đường may, nếp gấp, dây giày…). */
  lines?: string
  /** Nét vẽ bằng chính màu món đồ (quai túi, dây chuyền…). */
  strokes?: string
}

const dot = (x: number, y: number, r = 1.7) => `M${x + r} ${y} a${r} ${r} 0 1 1 ${-2 * r} 0 a${r} ${r} 0 1 1 ${2 * r} 0 Z`

const SHAPES: Record<ShapeName, Shape> = {
  tshirt: {
    body: 'M36 13 L45 9 Q50 16 55 9 L64 13 L86 26 L79 41 L69 36 L69 88 Q50 91 31 88 L31 36 L21 41 L14 26 Z',
    lines: 'M45 9 Q50 18 55 9 M33 83 Q50 86 67 83 M24 37 L29 34 M76 37 L71 34',
  },
  shirt: {
    body: 'M37 11 L45 8 L50 16 L55 8 L63 11 L80 21 L90 70 L81 73 L72 41 L72 90 L28 90 L28 41 L19 73 L10 70 L20 21 Z',
    dark: 'M45 8 L50 16 L44 22 L40 11 Z M55 8 L50 16 L56 22 L60 11 Z',
    lines: 'M50 16 V90 M81 73 L83.5 66 M19 73 L16.5 66',
    light: [dot(53.5, 31), dot(53.5, 45), dot(53.5, 59), dot(53.5, 73)].join(' '),
  },
  sweater: {
    body: 'M36 12 Q50 21 64 12 L80 20 L90 72 L80 75 L72 42 L72 88 L28 88 L28 42 L20 75 L10 72 L20 20 Z',
    lines:
      'M39 13 Q50 23 61 13 M28 82 H72 M12 65 L20.5 63 M88 65 L79.5 63 M43 32 Q47 38 43 44 Q39 50 43 56 Q47 62 43 68 M57 32 Q53 38 57 44 Q61 50 57 56 Q53 62 57 68',
  },
  coat: {
    body: 'M35 9 L44 6 L50 30 L56 6 L65 9 L84 19 L93 76 L82 78 L77 44 L77 95 L23 95 L23 44 L18 78 L7 76 L16 19 Z',
    dark: 'M44 6 L50 30 L41 23 L38 11 Z M56 6 L50 30 L59 23 L62 11 Z',
    lines: 'M50 30 V95 M29 70 H41 M59 70 H71',
    light: [dot(54, 45), dot(54, 58)].join(' '),
  },
  pants: {
    body: 'M27 8 H73 L79 93 H56 L50 34 L44 93 H21 Z',
    lines: 'M27 15 H73 M50 15 V33 M35 19 Q36 26 31 28 M65 19 Q64 26 69 28 M37 40 L34 90 M63 40 L66 90',
  },
  shorts: {
    body: 'M25 24 H75 L81 72 H56 L50 46 L44 72 H19 Z',
    lines: 'M25 31 H75 M50 31 V45 M33 35 Q34 41 29 43 M67 35 Q66 41 71 43',
  },
  skirt: {
    body: 'M33 14 H67 L85 82 Q50 91 15 82 Z',
    lines: 'M33 21 H67 M42 22 L35 86 M50 22 V88 M58 22 L65 86',
  },
  dress: {
    body: 'M37 7 Q42 5 45 9 Q50 17 55 9 Q58 5 63 7 Q66 22 60 38 Q76 60 87 88 Q50 97 13 88 Q24 60 40 38 Q34 22 37 7 Z',
    lines: 'M40 38 Q50 42 60 38 M44 44 Q40 66 32 88 M56 44 Q60 66 68 88',
  },
  sneaker: {
    body: 'M7 66 Q7 50 18 47 L33 44 Q39 34 51 36 L62 44 Q82 48 91 58 Q95 64 93 70 V72 H7 Z',
    light: 'M6 67 H94 V73 Q94 79 88 79 H12 Q6 79 6 73 Z',
    lines: 'M39 42 L46 50 M45 39 L52 47 M51 38 L58 45 M17 56 Q28 54 38 59',
  },
  heel: {
    body: 'M8 70 Q10 56 24 56 Q40 58 54 51 Q68 44 80 36 L88 39 Q90 50 85 59 L80 62 L78 89 L72 89 L71 65 Q50 72 32 76 Q12 80 8 70 Z',
    lines: 'M26 58 Q40 62 54 54',
  },
  boot: {
    body: 'M30 9 H58 L60 54 Q83 56 91 69 V80 H26 L28 54 Z',
    dark: 'M25 78 H92 V84 Q92 88 88 88 H29 Q25 88 25 84 Z',
    lines: 'M30 17 H58 M46 21 V52',
  },
  sandal: {
    body: 'M7 72 Q50 64 93 72 L93 78 Q50 73 7 79 Z M27 70 Q39 46 55 68 L51 68 Q40 55 31 70 Z M53 68 Q66 48 81 70 L77 70 Q66 57 57 68 Z',
    dark: 'M7 77 Q50 72 93 77 L93 82 Q50 78 7 83 Z',
  },
  loafer: {
    body: 'M7 68 Q9 54 22 52 L40 50 Q52 40 66 46 Q86 52 92 62 L93 72 H7 Z',
    dark: 'M6 70 H94 V75 Q94 79 90 79 H10 Q6 79 6 75 Z',
    lines: 'M44 51 Q54 44 64 50 M47 53 H60',
  },
  tote: {
    body: 'M17 36 H83 L87 90 Q87 94 83 94 H17 Q13 94 13 90 Z',
    strokes: 'M33 37 Q33 13 50 13 Q67 13 67 37',
    lines: 'M17 45 H83',
  },
  backpack: {
    body: 'M23 27 Q23 12 50 12 Q77 12 77 27 V86 Q77 93 70 93 H30 Q23 93 23 86 Z',
    dark: 'M31 58 H69 V81 Q69 86 64 86 H36 Q31 86 31 81 Z',
    lines: 'M23 36 Q50 47 77 36 M31 66 H69',
    strokes: 'M42 12 Q50 3 58 12',
  },
  glasses: {
    body: 'M9 40 H45 Q46 41 45 45 Q43 63 28 63 Q13 63 11 45 Z M55 40 H91 L89 45 Q87 63 72 63 Q57 63 55 45 Q54 41 55 40 Z',
    lines: 'M45 44 Q50 38 55 44 M9 41 L3 37 M91 41 L97 37',
  },
  hat: {
    body: 'M13 63 Q13 30 46 28 Q77 28 79 59 V63 Z',
    dark: 'M60 58 Q83 55 97 62 Q95 69 85 69 H60 Z',
    lines: 'M46 29 V62 M29 35 Q38 47 36 62',
    light: dot(46, 27.5, 2.3),
  },
  watch: {
    dark: 'M39 6 H61 V32 H39 Z M39 68 H61 V94 H39 Z',
    body: 'M50 27 a23 23 0 1 1 0 46 a23 23 0 1 1 0 -46 Z',
    light: 'M50 34 a16 16 0 1 1 0 32 a16 16 0 1 1 0 -32 Z',
    lines: 'M50 50 V40 M50 50 L57 54',
  },
  belt: {
    body: 'M3 41 H97 V59 H3 Z',
    lines: 'M57 36 H77 V64 H57 Z M67 50 H88 M20 50 h0.1 M30 50 h0.1 M40 50 h0.1',
  },
  scarf: {
    body: 'M18 16 Q50 30 82 16 L77 34 Q60 44 62 60 L71 90 H56 L50 62 Q46 46 29 35 Z',
    lines: 'M57 90 L58 97 M62 90 L63 97 M67 90 L68 97 M24 25 Q50 37 76 25',
  },
  jewelry: {
    strokes: 'M20 14 Q50 74 80 14',
    body: 'M50 60 Q60 72 50 86 Q40 72 50 60 Z',
    lines: 'M50 66 L50 80',
  },
}

export function garmentShape(category: Category, name: string): ShapeName {
  // So khớp theo từ nguyên vẹn: "thắt lưng" không bị nhầm với "hat".
  const n = ` ${stripDiacritics(name.toLowerCase()).replace(/[^a-z0-9]+/g, ' ').trim()} `
  const has = (...keys: string[]) => keys.some((k) => n.includes(` ${k} `))
  switch (category) {
    case 'top':
      if (has('so mi', 'shirt', 'blouse')) return 'shirt'
      if (has('len', 'sweater', 'ni', 'hoodie', 'dai tay')) return 'sweater'
      return 'tshirt'
    case 'outerwear':
      return 'coat'
    case 'bottom':
      if (has('vay', 'skirt')) return 'skirt'
      if (has('short', 'shorts', 'dui')) return 'shorts'
      return 'pants'
    case 'dress':
      return 'dress'
    case 'shoes':
      if (has('cao got', 'heel', 'guoc', 'got nhon')) return 'heel'
      if (has('bot', 'boot', 'boots')) return 'boot'
      if (has('sandal', 'dep', 'tong', 'quai hau')) return 'sandal'
      if (has('luoi', 'loafer', 'oxford', 'tay', 'giay da', 'mule')) return 'loafer'
      return 'sneaker'
    case 'bag':
      if (has('balo', 'ba lo', 'backpack')) return 'backpack'
      return 'tote'
    case 'accessory':
      if (has('that lung', 'day lung', 'belt')) return 'belt'
      if (has('kinh')) return 'glasses'
      if (has('mu', 'non', 'hat', 'cap')) return 'hat'
      if (has('dong ho', 'watch')) return 'watch'
      if (has('khan', 'scarf')) return 'scarf'
      return 'jewelry'
  }
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Độ sáng cảm nhận 0–1. */
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex)
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255
}

/** Trộn màu: t = 0 giữ nguyên, t = 1 thành màu đích. */
export function mix(hex: string, target: string, t: number): string {
  const a = hexToRgb(hex)
  const b = hexToRgb(target)
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * t))
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('')
}

/** Nền nhạt theo màu món đồ (món trắng/kem dùng nền tím xám nhạt cho nổi). */
export function garmentTint(color: ColorId): string {
  const hex = COLORS[color].hex
  const base = luminance(hex) > 0.82 ? '#d9d0e2' : hex
  return `radial-gradient(75% 75% at 50% 40%, ${base}40, ${base}14 70%, transparent)`
}

export function Garment({
  category,
  color,
  name,
  className = 'size-12',
  flip,
}: {
  category: Category
  color: ColorId
  name: string
  className?: string
  /** Lật ngang (dùng cho chiếc giày bên trái của một đôi). */
  flip?: boolean
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const shape = SHAPES[garmentShape(category, name)]
  const hex = COLORS[color].hex
  const lum = luminance(hex)
  const veryLight = lum > 0.85
  const veryDark = lum < 0.16
  const outline = veryLight ? '#c8c0d2' : veryDark ? mix(hex, '#ffffff', 0.4) : mix(hex, '#000000', 0.3)
  const detail = veryDark ? mix(hex, '#ffffff', 0.32) : veryLight ? '#b9b0c4' : mix(hex, '#000000', 0.26)
  const darkFill = veryDark ? mix(hex, '#ffffff', 0.18) : veryLight ? '#e7e1ec' : mix(hex, '#000000', 0.22)
  const lightFill = veryLight ? '#efeaf3' : '#ffffff'

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <defs>
        <linearGradient id={`${uid}s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      {shape.strokes && (
        <path d={shape.strokes} fill="none" stroke={outline} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />
      )}
      {shape.strokes && (
        <path d={shape.strokes} fill="none" stroke={hex} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
      )}
      {shape.dark && <path d={shape.dark} fill={darkFill} stroke={outline} strokeWidth={1.6} strokeLinejoin="round" />}
      <path d={shape.body} fill={hex} stroke={outline} strokeWidth={2.2} strokeLinejoin="round" />
      <path d={shape.body} fill={`url(#${uid}s)`} />
      {shape.light && <path d={shape.light} fill={lightFill} stroke={outline} strokeWidth={1.4} strokeLinejoin="round" />}
      {shape.lines && (
        <path d={shape.lines} fill="none" stroke={detail} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
      )}
    </svg>
  )
}
