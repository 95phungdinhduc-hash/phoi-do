/**
 * Minh hoạ vector cho từng món đồ: dáng theo kiểu (áo polo, chân váy bút chì, bốt cao cổ…),
 * tô đúng màu và phủ hoạ tiết (kẻ sọc, caro, chấm bi, hoa, da báo, rằn ri, in hình).
 */
import { useId, type ReactNode } from 'react'
import { COLORS, itemKind, type Category, type ColorId, type KindId, type Pattern } from '../engine'
import { SHAPES } from './garmentShapes'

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

const STAR = 'M0 -5.5 L1.6 -1.6 L5.5 -1.6 L2.4 0.9 L3.5 5 L0 2.6 L-3.5 5 L-2.4 0.9 L-5.5 -1.6 L-1.6 -1.6 Z'

/** Màu vẽ hoạ tiết: tối trên nền sáng, sáng trên nền tối. */
function patternInk(hex: string): string {
  return luminance(hex) > 0.55 ? mix(hex, '#000000', 0.5) : mix(hex, '#ffffff', 0.62)
}

/** Định nghĩa <pattern> cho từng hoạ tiết. */
function PatternDef({ id, pattern, hex, scale }: { id: string; pattern: Pattern; hex: string; scale?: number }): ReactNode {
  const ink = patternInk(hex)
  const tile = (w: number, h: number, children: ReactNode) => (
    <pattern id={id} width={w} height={h} patternUnits="userSpaceOnUse" patternTransform={scale ? `scale(${scale})` : undefined}>
      {children}
    </pattern>
  )
  switch (pattern) {
    case 'stripe':
      return tile(100, 9, <rect width="100" height="3.4" fill={ink} opacity="0.6" />)
    case 'check':
      return tile(
        14,
        14,
        <>
          <rect width="5" height="14" fill={ink} opacity="0.3" />
          <rect width="14" height="5" fill={ink} opacity="0.3" />
          <rect x="9" width="1.2" height="14" fill={ink} opacity="0.5" />
          <rect y="9" width="14" height="1.2" fill={ink} opacity="0.5" />
        </>,
      )
    case 'dots':
      return tile(
        11,
        11,
        <>
          <circle cx="3" cy="3" r="2" fill={ink} opacity="0.75" />
          <circle cx="8.5" cy="8.5" r="2" fill={ink} opacity="0.75" />
        </>,
      )
    case 'floral': {
      const petal = luminance(hex) > 0.55 ? '#e8507a' : '#ffffff'
      const flower = (cx: number, cy: number, r: number) => (
        <g key={`${cx}-${cy}`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle
              key={a}
              cx={cx + r * 1.35 * Math.cos((a * Math.PI) / 180)}
              cy={cy + r * 1.35 * Math.sin((a * Math.PI) / 180)}
              r={r}
              fill={petal}
              opacity="0.88"
            />
          ))}
          <circle cx={cx} cy={cy} r={r * 0.7} fill="#ffc145" />
        </g>
      )
      return tile(
        22,
        22,
        <>
          {flower(7, 7, 2.2)}
          {flower(18, 17, 1.6)}
          <ellipse cx="17" cy="5" rx="2.4" ry="1.1" fill="#5fb878" opacity="0.85" transform="rotate(-30 17 5)" />
          <ellipse cx="5" cy="17" rx="2.2" ry="1" fill="#5fb878" opacity="0.85" transform="rotate(25 5 17)" />
        </>,
      )
    }
    case 'animal':
      return tile(
        24,
        24,
        <>
          <path d="M3 5 q3 -4 7 -1 q2 4 -2 6 q-5 1 -5 -5 z" fill="none" stroke={ink} strokeWidth="1.6" opacity="0.8" />
          <circle cx="6" cy="5.5" r="1.3" fill={ink} opacity="0.55" />
          <path d="M14 14 q4 -3 7 0 q1 5 -3 6 q-5 0 -4 -6 z" fill="none" stroke={ink} strokeWidth="1.6" opacity="0.8" />
          <circle cx="17.5" cy="16.5" r="1.4" fill={ink} opacity="0.55" />
          <circle cx="19" cy="4" r="1.3" fill={ink} opacity="0.75" />
          <circle cx="6" cy="19" r="1.2" fill={ink} opacity="0.75" />
        </>,
      )
    case 'camo':
      return tile(
        40,
        40,
        <>
          <path d="M0 6 Q8 0 16 6 Q20 14 10 16 Q2 18 0 10 Z" fill={mix(hex, '#000000', 0.32)} opacity="0.85" />
          <path d="M22 2 Q34 0 38 8 Q36 18 26 16 Q18 12 22 2 Z" fill={mix(hex, '#ffffff', 0.28)} opacity="0.85" />
          <path d="M6 24 Q16 20 22 28 Q20 38 10 36 Q2 32 6 24 Z" fill={mix(hex, '#ffffff', 0.28)} opacity="0.85" />
          <path d="M26 22 Q36 20 40 28 Q38 38 30 38 Q22 34 26 22 Z" fill={mix(hex, '#3a3a10', 0.5)} opacity="0.8" />
        </>,
      )
    case 'pinstripe':
      return tile(6, 100, <rect width="0.9" height="100" fill={ink} opacity="0.6" />)
    case 'houndstooth':
      return tile(8, 8, <path d="M0 0 H4 V4 H0 Z M4 4 L8 4 L4 8 Z M0 4 L2 6 L0 8 Z M4 0 L6 2 L4 4 Z" fill={ink} opacity="0.7" />)
    case 'geometric':
      return tile(
        14,
        14,
        <>
          <path d="M7 0.8 L13.2 7 L7 13.2 L0.8 7 Z" fill="none" stroke={ink} strokeWidth="0.9" opacity="0.7" />
          <path d="M7 4.5 L9.5 7 L7 9.5 L4.5 7 Z" fill={ink} opacity="0.45" />
        </>,
      )
    case 'heart': {
      const c = luminance(hex) > 0.55 ? '#e8507a' : '#ffffff'
      return tile(
        16,
        16,
        <path d="M8 12.5 L3.4 7.8 Q1.8 5.2 4.4 3.9 Q6.8 3 8 5.2 Q9.2 3 11.6 3.9 Q14.2 5.2 12.6 7.8 Z" fill={c} opacity="0.85" />,
      )
    }
    case 'star': {
      const c = luminance(hex) > 0.55 ? '#e8a317' : '#ffe08a'
      return tile(16, 16, <path transform="translate(8 8) scale(0.85)" d={STAR} fill={c} opacity="0.9" />)
    }
    case 'leaf': {
      const c = luminance(hex) > 0.55 ? '#3f9e5f' : '#8fd19e'
      return tile(
        26,
        26,
        <>
          <ellipse cx="8" cy="9" rx="6" ry="2.6" fill={c} opacity="0.85" transform="rotate(-35 8 9)" />
          <path d="M3.5 12 L12.5 6" stroke={mix(c, '#000000', 0.3)} strokeWidth="0.6" />
          <ellipse cx="19" cy="19" rx="5.5" ry="2.4" fill={c} opacity="0.75" transform="rotate(30 19 19)" />
        </>,
      )
    }
    case 'ethnic':
      return tile(
        20,
        12,
        <>
          <path d="M0 5 L5 1 L10 5 L15 1 L20 5" fill="none" stroke="#e0533d" strokeWidth="1.3" opacity="0.9" />
          <path d="M5 6.5 L7 8.5 L5 10.5 L3 8.5 Z M15 6.5 L17 8.5 L15 10.5 L13 8.5 Z" fill="#f2c14e" opacity="0.95" />
          <rect y="11.2" width="20" height="0.8" fill={ink} opacity="0.6" />
        </>,
      )
    case 'zebra':
      return tile(
        20,
        20,
        <>
          <path d="M0 2 Q5 5 10 2 T20 2 V5 Q15 8 10 5 T0 5 Z" fill={ink} opacity="0.85" />
          <path d="M0 12 Q5 9 10 12 T20 12 V15 Q15 12 10 15 T0 15 Z" fill={ink} opacity="0.85" />
        </>,
      )
    case 'cow':
      return tile(
        30,
        30,
        <>
          <path d="M3 4 Q9 1 12 6 Q13 11 7 12 Q1 11 3 4 Z" fill={ink} opacity="0.85" />
          <path d="M18 15 Q25 12 28 18 Q28 25 21 25 Q15 23 18 15 Z" fill={ink} opacity="0.85" />
          <path d="M4 22 Q7 20 9 23 Q8 27 5 26 Z" fill={ink} opacity="0.85" />
        </>,
      )
    case 'tiedye':
      return tile(
        40,
        40,
        <>
          <circle cx="20" cy="20" r="6" fill="none" stroke="#ff7aa2" strokeWidth="4" opacity="0.5" />
          <circle cx="20" cy="20" r="12" fill="none" stroke="#7cc7ff" strokeWidth="4" opacity="0.5" />
          <circle cx="20" cy="20" r="18" fill="none" stroke="#ffd36e" strokeWidth="4" opacity="0.5" />
        </>,
      )
    case 'lace': {
      const c = luminance(hex) > 0.55 ? mix(hex, '#000000', 0.3) : mix(hex, '#ffffff', 0.55)
      return tile(
        12,
        12,
        <>
          <circle cx="6" cy="6" r="4" fill="none" stroke={c} strokeWidth="0.8" opacity="0.8" />
          <circle cx="6" cy="6" r="1.3" fill={c} opacity="0.7" />
          <circle cx="0" cy="0" r="1.6" fill="none" stroke={c} strokeWidth="0.6" opacity="0.7" />
          <circle cx="12" cy="12" r="1.6" fill="none" stroke={c} strokeWidth="0.6" opacity="0.7" />
        </>,
      )
    }
    case 'sequin':
      return tile(
        6,
        6,
        <>
          <circle cx="1.5" cy="1.5" r="1.3" fill="#ffffff" opacity="0.6" />
          <circle cx="4.5" cy="4.5" r="1.2" fill={ink} opacity="0.35" />
          <circle cx="4.5" cy="1.5" r="0.5" fill="#ffffff" opacity="0.9" />
        </>,
      )
    default:
      return null
  }
}

/** Vị trí hình in (hoạ tiết "in hình/chữ") theo loại đồ. */
const GRAPHIC_Y: Partial<Record<Category, number>> = { top: 46, outerwear: 50, dress: 28, bottom: 30 }

export function Garment({
  category,
  color,
  name,
  kind,
  pattern = 'solid',
  className = 'size-12',
  flip,
}: {
  category: Category
  color: ColorId
  name: string
  kind?: KindId
  pattern?: Pattern
  className?: string
  /** Lật ngang (dùng cho chiếc giày bên trái của một đôi). */
  flip?: boolean
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const shape = SHAPES[itemKind({ kind, name, category })]
  const hex = COLORS[color].hex
  const metallic = COLORS[color].tone === 'metallic'
  const lum = luminance(hex)
  const veryLight = lum > 0.85
  const veryDark = lum < 0.16
  const outline = veryLight ? '#c8c0d2' : veryDark ? mix(hex, '#ffffff', 0.4) : mix(hex, '#000000', 0.3)
  const detail = veryDark ? mix(hex, '#ffffff', 0.32) : veryLight ? '#b9b0c4' : mix(hex, '#000000', 0.26)
  const darkFill = veryDark ? mix(hex, '#ffffff', 0.18) : veryLight ? '#e7e1ec' : mix(hex, '#000000', 0.22)
  const lightFill = veryLight ? '#efeaf3' : '#ffffff'
  const fillRule = shape.evenOdd ? 'evenodd' : undefined
  const hasPattern = pattern !== 'solid' && pattern !== 'graphic'
  const gy = GRAPHIC_Y[category] ?? 55
  // Đá quý: trong suốt khi món đồ màu trung tính/ánh kim; ánh theo màu món đồ khi là màu nổi (đá đỏ, đá xanh…).
  const tinted = COLORS[color].tone !== 'neutral' && !metallic
  const gemBase = tinted ? mix(hex, '#ffffff', 0.25) : '#dcefff'

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <defs>
        {metallic ? (
          <linearGradient id={`${uid}s`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.7" />
            <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="0.45" />
            <stop offset="0.75" stopColor="#000" stopOpacity="0.15" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.3" />
          </linearGradient>
        ) : (
          <linearGradient id={`${uid}s`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.12" />
          </linearGradient>
        )}
        {shape.gem && (
          <linearGradient id={`${uid}g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.45" stopColor={gemBase} />
            <stop offset="0.7" stopColor={mix(gemBase, '#000000', tinted ? 0.25 : 0.12)} />
            <stop offset="1" stopColor="#ffffff" />
          </linearGradient>
        )}
        {hasPattern && <PatternDef id={`${uid}p`} pattern={pattern} hex={hex} />}
        {pattern === 'graphic' && (
          <clipPath id={`${uid}c`}>
            <path d={shape.body} />
          </clipPath>
        )}
      </defs>
      {shape.under && <path d={shape.under} fill="#f4f0f6" stroke="#c8c0d2" strokeWidth={1.6} strokeLinejoin="round" />}
      {shape.strokes && (
        <path d={shape.strokes} fill="none" stroke={outline} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />
      )}
      {shape.strokes && (
        <path d={shape.strokes} fill="none" stroke={hex} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
      )}
      {shape.dark && <path d={shape.dark} fill={darkFill} fillRule={fillRule} stroke={outline} strokeWidth={1.6} strokeLinejoin="round" />}
      <path
        d={shape.body}
        fill={hex}
        fillOpacity={shape.bodyOpacity}
        fillRule={fillRule}
        stroke={outline}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      {hasPattern && <path d={shape.body} fill={`url(#${uid}p)`} fillRule={fillRule} />}
      {pattern === 'graphic' && (
        <g clipPath={`url(#${uid}c)`}>
          <circle cx="50" cy={gy} r="9" fill={patternInk(hex)} opacity="0.9" />
          <path transform={`translate(50 ${gy})`} d={STAR} fill={hex} />
        </g>
      )}
      {!shape.bodyOpacity && <path d={shape.body} fill={`url(#${uid}s)`} fillRule={fillRule} />}
      {shape.light && <path d={shape.light} fill={lightFill} stroke={outline} strokeWidth={1.4} strokeLinejoin="round" />}
      {shape.gem && (
        <path d={shape.gem} fill={`url(#${uid}g)`} stroke={tinted ? mix(hex, '#000000', 0.35) : '#7d9fbd'} strokeWidth={1.3} strokeLinejoin="round" />
      )}
      {shape.shine && <path d={shape.shine} fill="#ffffff" opacity={0.85} />}
      {shape.lines && (
        <path d={shape.lines} fill="none" stroke={detail} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
      )}
    </svg>
  )
}

/** Ô tròn nhỏ xem trước một hoạ tiết trên một màu. */
export function PatternSwatch({ pattern, color, className = 'size-7' }: { pattern: Pattern; color: ColorId; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const hex = COLORS[color].hex
  const circle = 'M50 4 a46 46 0 1 1 0 92 a46 46 0 1 1 0 -92 Z'
  const repeating = pattern !== 'solid' && pattern !== 'graphic'
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>{repeating && <PatternDef id={`${uid}p`} pattern={pattern} hex={hex} scale={3.2} />}</defs>
      <path d={circle} fill={hex} stroke={luminance(hex) > 0.85 ? '#c8c0d2' : mix(hex, '#000000', 0.25)} strokeWidth="4" />
      {repeating && <path d={circle} fill={`url(#${uid}p)`} />}
      {pattern === 'graphic' && (
        <>
          <circle cx="50" cy="50" r="22" fill={patternInk(hex)} />
          <path transform="translate(50 50) scale(2.4)" d={STAR} fill={hex} />
        </>
      )}
    </svg>
  )
}
