/**
 * Viết một câu giải thích ngắn vì sao bộ đồ hợp, ví dụ:
 * "Trắng – navy là cặp cổ điển, giày trắng giữ tổng thể sáng."
 */
import type { Weather } from './catalog'
import { COLORS, type ColorAnalysis, type ColorId } from './colors'
import { PATTERN_LABEL } from './kinds'
import type { OutfitParts, WardrobeItem } from './types'

const name = (id: ColorId) => COLORS[id].label
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

function joinColors(ids: ColorId[]): string {
  return ids.map(name).join(' – ')
}

function colorClause(parts: OutfitParts, a: ColorAnalysis): string {
  if (a.classic) return a.classic.phrase

  const { accents, neutrals } = a
  if (accents.length === 0) {
    if (neutrals.length === 1) return `Cả bộ một tông ${name(neutrals[0])} gọn gàng, sang`
    return `Tông trung tính ${joinColors(neutrals.slice(0, 3))} tối giản, dễ mặc`
  }
  if (accents.length === 1) {
    const accent = accents[0]
    if (a.echo === accent) {
      const pieces = Object.values(parts).filter((p) => p?.color === accent)
      if (pieces.length >= 2) {
        return `Màu ${name(accent)} lặp lại ở ${lower(pieces[0]!.name)} và ${lower(pieces[1]!.name)} tạo nhịp màu có chủ đích`
      }
    }
    const base = neutrals.length ? ` trên nền ${joinColors(neutrals.slice(0, 2))}` : ''
    return `${cap(name(accent))} làm điểm nhấn${base}`
  }
  if (accents.length === 2) {
    const pair = `${cap(name(accents[0]))} – ${name(accents[1])}`
    if (a.sameTone === 'pastel') return `Hai màu pastel ${name(accents[0])} – ${name(accents[1])} nhẹ nhàng, hài hoà`
    if (a.sameTone === 'earth') return `${pair} cùng tông đất mộc mạc, ấm áp`
    if (a.sameTone === 'deep') return `${pair} cùng gam trầm sang trọng`
    switch (a.relation) {
      case 'complementary':
        return `${pair} tương phản bổ trợ, nổi bật mà không chỏi`
      case 'analogous':
        return `${pair} gần nhau trên bánh xe màu nên rất liền mạch`
      case 'clash':
        return `${pair} hơi chỏi nhau, thử đổi một món sang màu trung tính`
      default:
        return `${pair} hài hoà`
    }
  }
  return `Hơi nhiều màu nổi (${joinColors(accents)}), thử bớt một màu cho gọn mắt`
}

function shoeClause(parts: OutfitParts, a: ColorAnalysis): string | null {
  const shoes = parts.shoes
  if (!shoes) return null
  const sc = shoes.color
  const lowerPiece = parts.bottom ?? parts.dress
  // Cặp kinh điển được tạo bởi chính đôi giày (ví dụ đầm đen + giày trắng) thì khỏi nhắc lại.
  const others = [parts.top, parts.bottom, parts.dress, parts.outerwear].map((p) => p?.color)
  if (a.classic && (a.classic.a === sc || a.classic.b === sc) && !others.includes(sc)) return null
  if (sc === 'white') return 'giày trắng giữ tổng thể sáng'
  if (lowerPiece && lowerPiece.color === sc) return `giày ${name(sc)} cùng màu ${parts.dress ? 'váy' : 'quần'} giúp dáng trông cao hơn`
  if (sc === 'black') return 'giày đen chốt lại gọn gàng'
  if (COLORS[sc].tone === 'metallic') return `giày ${name(sc)} ánh kim tạo điểm sáng`
  if (sc === 'brown' || sc === 'chocolate' || sc === 'camel') return `giày ${name(sc)} thêm nét chỉn chu`
  if (sc === 'beige' || sc === 'cream') return `giày ${name(sc)} nhẹ nhàng, dễ đi cùng`
  if (!COLORS[sc].neutral) {
    const echo = [parts.top, parts.bottom, parts.dress, parts.outerwear, parts.bag].find((p) => p?.color === sc)
    if (echo) return `giày ${name(sc)} lặp lại màu của ${lower(echo.name)}`
    return `giày ${name(sc)} là điểm nhấn vui mắt`
  }
  return `giày ${name(sc)} trung tính dễ hoà hợp`
}

function patternClause(parts: OutfitParts): string | null {
  const items: WardrobeItem[] = Object.values(parts).filter((p): p is WardrobeItem => !!p)
  const patterned = items.filter((p) => p.pattern && p.pattern !== 'solid')
  if (patterned.length === 0) return null
  if (patterned.length === 1) {
    const p = patterned[0]
    const label = PATTERN_LABEL[p.pattern ?? 'solid'].toLowerCase()
    // Tên đã có sẵn chữ hoạ tiết ("áo caro…") thì không nhắc lại.
    const named = p.name.toLowerCase().includes(label.split(' ')[0])
    return named ? `chỉ ${lower(p.name)} có hoạ tiết nên tổng thể gọn mắt` : `chỉ ${lower(p.name)} có hoạ tiết ${label} nên tổng thể gọn mắt`
  }
  return `hơi nhiều hoạ tiết (${patterned.map((p) => lower(p.name)).join(', ')}) — nên giữ một món có hoạ tiết thôi`
}

export function explainOutfit(parts: OutfitParts, analysis: ColorAnalysis, weather: Weather): string {
  const clauses = [colorClause(parts, analysis)]
  const pattern = patternClause(parts)
  if (pattern) clauses.push(pattern)
  const shoe = shoeClause(parts, analysis)
  if (shoe && clauses.length < 2) clauses.push(shoe)
  if (parts.outerwear && weather === 'cold') clauses.push(`thêm ${lower(parts.outerwear.name)} cho ấm`)
  return clauses.join(', ') + '.'
}
