/** Công cụ xử lý chữ tiếng Việt dùng chung: bỏ dấu, tách từ, so khớp từ khoá. */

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

export type Table<V> = Array<[string, V]>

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
export function makeMatcher<V>(table: Table<V>) {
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

export function makeContains(keywords: string[]) {
  const kws = keywords.map(toKeyword)
  return (tokens: string[]): boolean =>
    kws.some((kw) => tokens.some((_, i) => matchesAt(tokens, i, kw)))
}
