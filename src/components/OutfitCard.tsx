import { CATEGORY_LABEL, COLORS } from '../engine'
import type { SavedItem } from '../lib/types'
import { IconHeart, IconShare } from './Icons'
import { btn, card, cx, Swatch } from './ui'

function scoreTone(score: number) {
  if (score >= 85) return { label: 'Rất hợp', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300' }
  if (score >= 70) return { label: 'Hợp', cls: 'bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300' }
  return { label: 'Tạm được', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300' }
}

export function OutfitCard({
  items,
  score,
  explanation,
  tag,
  favorite,
  onToggleFavorite,
  onShare,
}: {
  items: SavedItem[]
  score: number
  explanation: string
  /** Dòng nhỏ phía trên, ví dụ "Đi làm · Mát". */
  tag?: string
  favorite: boolean
  onToggleFavorite: () => void
  onShare: () => void
}) {
  const tone = scoreTone(score)
  return (
    <article className={cx(card, 'overflow-hidden')}>
      {/* Dải màu của cả bộ */}
      <div className="flex h-12" aria-hidden="true">
        {items.map((i) => (
          <div key={i.id} className="flex-1" style={{ background: COLORS[i.color].hex }} />
        ))}
      </div>

      <div className="p-4">
        <div className="mb-3 flex items-center gap-2">
          {tag && <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{tag}</span>}
          <span className={cx('ml-auto inline-flex items-baseline gap-1 rounded-full px-3 py-1 text-sm font-semibold', tone.cls)}>
            <span className="text-base tabular-nums">{score}</span>
            <span className="text-xs font-medium">điểm · {tone.label}</span>
          </span>
        </div>

        <ul className="space-y-2">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-3">
              <Swatch color={i.color} className="size-6" />
              <span className="w-[4.75rem] shrink-0 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {CATEGORY_LABEL[i.category]}
              </span>
              <span className="min-w-0 flex-1 text-[15px] leading-snug">{i.name}</span>
            </li>
          ))}
        </ul>

        <p className="mt-3 rounded-2xl bg-zinc-50 px-3 py-2.5 text-sm leading-relaxed text-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300">
          <span aria-hidden="true">💡 </span>
          {explanation}
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-pressed={favorite}
            className={cx(
              btn.base,
              favorite
                ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30'
                : btn.secondary,
            )}
          >
            <IconHeart className="size-5" filled={favorite} />
            {favorite ? 'Đã lưu' : 'Lưu'}
          </button>
          <button type="button" onClick={onShare} className={cx(btn.base, btn.secondary)}>
            <IconShare className="size-5" />
            Chia sẻ
          </button>
        </div>
      </div>
    </article>
  )
}
