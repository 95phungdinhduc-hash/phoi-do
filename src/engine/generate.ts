/**
 * Sinh các bộ đồ từ tủ đồ theo dịp + thời tiết.
 *
 * 1. Tạo "nền" của bộ: mọi cặp (Áo + Quần) và từng Váy/Đầm.
 * 2. Với mỗi nền: chọn Giày, Áo khoác (khi mát/lạnh), Túi, Trang sức, Phụ kiện — lấy món
 *    điểm cao nhưng có chút ngẫu nhiên để mỗi lần "Phối lại" ra bộ khác.
 * 3. Chấm điểm tất cả, rồi chọn lần lượt từng bộ: ưu tiên điểm cao nhưng trừ điểm
 *    nếu dùng lại món đã có trong các bộ trước → danh sách đa dạng.
 * 4. Sắp xếp kết quả theo điểm từ cao xuống thấp.
 */
import type { Category, Weather } from './catalog'
import { itemKind, kindAllowed, type Gender } from './kinds'
import { explainOutfit } from './explain'
import { evaluateOutfit, partsToItems, seasonFit, type OutfitEvaluation } from './score'
import type { MixRequest, Outfit, OutfitParts, WardrobeItem } from './types'

/** Bộ sinh số ngẫu nhiên có hạt giống (cùng seed → cùng dãy số). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface WardrobeCheck {
  ok: boolean
  /** Những thứ còn thiếu để phối được, viết bằng tiếng Việt. */
  missing: string[]
}

/** Bỏ các món chỉ dành cho giới tính kia (ví dụ phối cho Nam thì bỏ váy, giày cao gót). */
export function filterByGender(items: WardrobeItem[], gender?: Gender | null): WardrobeItem[] {
  if (!gender || gender === 'all') return items
  return items.filter((i) => kindAllowed(itemKind(i), gender))
}

export function checkWardrobe(allItems: WardrobeItem[], gender?: Gender | null): WardrobeCheck {
  const items = filterByGender(allItems, gender)
  const has = (c: Category) => items.some((i) => i.category === c)
  const missing: string[] = []
  if (!((has('top') && has('bottom')) || has('dress'))) {
    if (has('top') && !has('bottom')) missing.push('1 quần hoặc chân váy (hoặc 1 váy/đầm)')
    else if (has('bottom') && !has('top')) missing.push('1 áo (hoặc 1 váy/đầm)')
    else missing.push('1 áo + 1 quần (hoặc 1 váy/đầm)')
  }
  if (!has('shoes')) missing.push('1 đôi giày')
  return { ok: missing.length === 0, missing }
}

export const outfitSignature = (items: WardrobeItem[]) =>
  items
    .map((i) => i.id)
    .sort()
    .join(',')

/** Lấy các món theo loại, bỏ món không hợp thời tiết (nếu bỏ hết thì giữ lại tất cả). */
function candidates(items: WardrobeItem[], category: Category, weather: Weather): WardrobeItem[] {
  const all = items.filter((i) => i.category === category)
  const fit = all.filter((i) => seasonFit(i, weather) > 0)
  return fit.length ? fit : all
}

interface Ranked {
  item: WardrobeItem
  total: number
}

interface Candidate {
  parts: OutfitParts
  evaluation: OutfitEvaluation
  /** Điểm có thêm chút nhiễu, chỉ dùng để chọn (không hiển thị). */
  noisy: number
  signature: string
  baseKey: string
}

const MAX_BASES = 600

export function generateOutfits(allItems: WardrobeItem[], request: MixRequest): Outfit[] {
  const { occasion, weather, count = 6, seed = Date.now(), avoid = [], gender } = request
  const items = filterByGender(allItems, gender)
  if (!checkWardrobe(items).ok) return []
  const rng = mulberry32(seed)

  const total = (p: OutfitParts) => evaluateOutfit(p, occasion, weather).score.total
  const rank = (base: OutfitParts, key: keyof OutfitParts, pool: WardrobeItem[]): Ranked[] =>
    pool.map((item) => ({ item, total: total({ ...base, [key]: item }) })).sort((a, b) => b.total - a.total)
  /**
   * Chọn ngẫu nhiên trong top 3, nhưng chỉ trong các món kém món tốt nhất không quá 4 điểm
   * (hạng 1 khoảng 55%, hạng 2 khoảng 30%, hạng 3 khoảng 15%) — đủ đa dạng mà không chọn bừa.
   */
  const pick = (ranked: Ranked[]): Ranked => {
    const close = ranked.filter((r) => r.total >= ranked[0].total - 4)
    const r = rng()
    const idx = r < 0.55 ? 0 : r < 0.85 ? 1 : 2
    return close[Math.min(idx, close.length - 1)]
  }

  const tops = candidates(items, 'top', weather)
  const bottoms = candidates(items, 'bottom', weather)
  const dresses = candidates(items, 'dress', weather)
  const shoes = candidates(items, 'shoes', weather)
  const bags = candidates(items, 'bag', weather)
  const accessories = candidates(items, 'accessory', weather)
  const jewelry = candidates(items, 'jewelry', weather)
  // Đi tiệc, hẹn hò thì hay đeo trang sức hơn.
  const jewelryChance = occasion === 'party' || occasion === 'date' ? 0.85 : occasion === 'sport' ? 0.25 : 0.55
  const outers =
    weather === 'hot' ? [] : items.filter((i) => i.category === 'outerwear' && seasonFit(i, weather) > 0)

  let bases: OutfitParts[] = []
  for (const top of tops) for (const bottom of bottoms) bases.push({ top, bottom })
  for (const dress of dresses) bases.push({ dress })
  if (bases.length > MAX_BASES) {
    bases = bases
      .map((b) => ({ b, s: total(b) + rng() * 10 }))
      .sort((x, y) => y.s - x.s)
      .slice(0, MAX_BASES)
      .map((x) => x.b)
  }

  const avoidSet = new Set(avoid)
  const pool: Candidate[] = []
  for (const base of bases) {
    const baseKey = [base.top?.id, base.bottom?.id, base.dress?.id].join('+')
    let withShoes: OutfitParts = { ...base, shoes: pick(rank(base, 'shoes', shoes)).item }

    const variants: OutfitParts[] = []
    if (outers.length) {
      const withOuter = { ...withShoes, outerwear: pick(rank(withShoes, 'outerwear', outers)).item }
      if (weather === 'cold') withShoes = withOuter
      else variants.push(withOuter) // trời mát: thử cả có và không có áo khoác
    }
    variants.push(withShoes)

    for (let parts of variants) {
      if (occasion !== 'home') {
        if (bags.length && occasion !== 'sport') {
          const choice = pick(rank(parts, 'bag', bags))
          if (choice.total >= total(parts) - 1) parts = { ...parts, bag: choice.item }
        }
        if (jewelry.length && rng() < jewelryChance) {
          const choice = pick(rank(parts, 'jewelry', jewelry))
          if (choice.total >= total(parts) - 1) parts = { ...parts, jewelry: choice.item }
        }
        if (accessories.length && rng() < 0.6) {
          const choice = pick(rank(parts, 'accessory', accessories))
          if (choice.total >= total(parts) - 1) parts = { ...parts, accessory: choice.item }
        }
      }
      const evaluation = evaluateOutfit(parts, occasion, weather)
      const signature = outfitSignature(partsToItems(parts))
      const penalty = avoidSet.has(signature) ? 15 : 0
      pool.push({
        parts,
        evaluation,
        noisy: evaluation.score.total + rng() * 6 - penalty,
        signature,
        baseKey,
      })
    }
  }

  // Chọn đa dạng: mỗi lần dùng lại một món thì bị trừ điểm khi xét bộ kế tiếp.
  const usage = new Map<string, number>()
  const baseUsage = new Map<string, number>()
  const seen = new Set<string>()
  const chosen: Candidate[] = []
  while (chosen.length < count) {
    let best: Candidate | null = null
    let bestValue = -Infinity
    for (const cand of pool) {
      if (seen.has(cand.signature)) continue
      let value = cand.noisy - (baseUsage.get(cand.baseKey) ?? 0) * 12
      for (const [key, item] of Object.entries(cand.parts) as [keyof OutfitParts, WardrobeItem][]) {
        const used = usage.get(item.id) ?? 0
        value -= used * (key === 'bag' || key === 'accessory' || key === 'jewelry' ? 2 : 7)
      }
      if (value > bestValue) {
        bestValue = value
        best = cand
      }
    }
    if (!best) break
    chosen.push(best)
    seen.add(best.signature)
    baseUsage.set(best.baseKey, (baseUsage.get(best.baseKey) ?? 0) + 1)
    for (const item of Object.values(best.parts) as WardrobeItem[]) {
      usage.set(item.id, (usage.get(item.id) ?? 0) + 1)
    }
  }

  return chosen
    .sort((a, b) => b.evaluation.score.total - a.evaluation.score.total)
    .map((c) => ({
      signature: c.signature,
      items: partsToItems(c.parts),
      score: c.evaluation.score,
      explanation: explainOutfit(c.parts, c.evaluation.colors, weather),
    }))
}
