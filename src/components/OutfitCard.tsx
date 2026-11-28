import { useId, useState, type CSSProperties } from 'react'
import { COLORS, itemKind, kindInfo, PATTERN_LABEL, type Category } from '../engine'
import type { SavedItem } from '../lib/types'
import { Garment } from './Garment'
import { IconHeart, IconShare, IconSparkles } from './Icons'
import { btn, card, cx } from './ui'

function scoreLabel(score: number) {
  if (score >= 85) return 'Rất hợp'
  if (score >= 70) return 'Hợp'
  return 'Tạm được'
}

/** Vòng điểm số có viền gradient. */
function ScoreRing({ score }: { score: number }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const r = 21
  const c = 2 * Math.PI * r
  return (
    <div className="flex flex-col items-center" aria-label={`${score} điểm, ${scoreLabel(score)}`}>
      <div className="relative size-[60px] rounded-full bg-white/85 shadow-md shadow-accent-900/10 backdrop-blur dark:bg-black/45">
        <svg viewBox="0 0 50 50" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <defs>
            <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--brand-1)' }} />
              <stop offset="0.55" style={{ stopColor: 'var(--brand-2)' }} />
              <stop offset="1" style={{ stopColor: 'var(--brand-3)' }} />
            </linearGradient>
          </defs>
          <circle cx="25" cy="25" r={r} fill="none" stroke="currentColor" strokeWidth="4" className="text-ink/8 dark:text-white/12" />
          <circle
            cx="25"
            cy="25"
            r={r}
            fill="none"
            stroke={`url(#${id}r)`}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={`${(c * score) / 100} ${c}`}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-lg font-bold tabular-nums">{score}</span>
      </div>
      <span className="mt-1 rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-ink/75 backdrop-blur dark:bg-black/40 dark:text-zinc-200">
        {scoreLabel(score)}
      </span>
    </div>
  )
}

/** Phối cảnh bộ đồ: áo (và áo khoác phía sau), quần hoặc váy, một đôi giày; túi, trang sức và phụ kiện hai bên. */
function OutfitFigure({ items }: { items: SavedItem[] }) {
  const by = (c: Category) => items.find((i) => i.category === c)
  const top = by('top')
  const outer = by('outerwear')
  const bottom = by('bottom')
  const dress = by('dress')
  const shoes = by('shoes')
  const bag = by('bag')
  const acc = by('accessory')
  const jewel = by('jewelry')
  const g = (it: SavedItem, className: string, flip?: boolean) => (
    <Garment category={it.category} color={it.color} name={it.name} kind={it.kind} pattern={it.pattern} className={className} flip={flip} />
  )

  return (
    <div className="relative mx-auto flex h-[236px] w-full max-w-[320px] items-end justify-center pb-3">
      {acc && (
        <div className="animate-float absolute top-8 left-3" style={{ '--tilt': '-10deg' } as CSSProperties}>
          {g(acc, 'size-[58px] drop-shadow-md')}
        </div>
      )}
      {jewel && (
        <div className="animate-float absolute bottom-[68px] left-5" style={{ '--tilt': '8deg', animationDelay: '-1.2s' } as CSSProperties}>
          {g(jewel, 'size-[50px] drop-shadow-md')}
        </div>
      )}
      {bag && (
        <div className="animate-float absolute right-2 bottom-16" style={{ '--tilt': '7deg', animationDelay: '-2.5s' } as CSSProperties}>
          {g(bag, 'size-[78px] drop-shadow-md')}
        </div>
      )}
      <div className="relative flex w-[150px] flex-col items-center">
        <div className="relative z-10 flex justify-center">
          {outer && (
            <div className="absolute -top-1 -left-9 -z-10 -rotate-[10deg] opacity-95">{g(outer, 'size-[104px] drop-shadow-sm')}</div>
          )}
          {dress ? g(dress, 'size-[150px] drop-shadow-lg') : top && g(top, 'size-[98px] drop-shadow-lg')}
        </div>
        {!dress && bottom && <div className="-mt-4">{g(bottom, 'size-[98px] drop-shadow-lg')}</div>}
        {shoes && (
          <div className="-mt-3 flex items-end">
            {g(shoes, 'size-[46px] drop-shadow-md', true)}
            {g(shoes, '-ml-2 size-[46px] drop-shadow-md')}
          </div>
        )}
      </div>
    </div>
  )
}

/** Nền "studio" ánh màu của chính bộ đồ. */
function backdrop(items: SavedItem[]): CSSProperties {
  const hexes = items.map((i) => COLORS[i.color].hex)
  const pick = (i: number) => hexes[i % hexes.length]
  return {
    backgroundImage: [
      `radial-gradient(60% 55% at 18% 18%, ${pick(0)}55, transparent 70%)`,
      `radial-gradient(55% 50% at 85% 25%, ${pick(1)}4d, transparent 70%)`,
      `radial-gradient(70% 55% at 50% 100%, ${pick(2)}44, transparent 70%)`,
    ].join(','),
  }
}

export function OutfitCard({
  items,
  score,
  explanation,
  tag,
  favorite,
  onToggleFavorite,
  onShare,
  index = 0,
}: {
  items: SavedItem[]
  score: number
  explanation: string
  /** Nhãn nhỏ góc trên, ví dụ "Bộ 1" hoặc "Đi làm · Mát". */
  tag?: string
  favorite: boolean
  onToggleFavorite: () => void
  onShare: () => void
  /** Thứ tự để chạy hiệu ứng xuất hiện lần lượt. */
  index?: number
}) {
  const [popKey, setPopKey] = useState(0)

  return (
    <article className={cx(card, 'animate-rise overflow-hidden')} style={{ animationDelay: `${Math.min(index, 6) * 70}ms` }}>
      <div className="relative bg-mist dark:bg-dusk" style={backdrop(items)}>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(transparent_55%,rgb(255_255_255/0.5))] dark:bg-[radial-gradient(transparent_50%,rgb(13_10_18/0.55))]" />
        {tag && (
          <span className="absolute top-3.5 left-3.5 z-10 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-ink/80 shadow-sm backdrop-blur dark:bg-black/40 dark:text-zinc-200">
            {tag}
          </span>
        )}
        <div className="absolute top-3 right-3 z-10">
          <ScoreRing score={score} />
        </div>
        <OutfitFigure items={items} />
      </div>

      <div className="p-4 pt-3.5">
        <ul className="space-y-2">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-ink/[0.04] dark:bg-white/6">
                <Garment category={i.category} color={i.color} name={i.name} kind={i.kind} pattern={i.pattern} className="size-7" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] leading-tight font-medium">{i.name}</span>
                <span className="block text-xs text-ink/50 dark:text-zinc-500">
                  {kindInfo(itemKind(i)).label} · {COLORS[i.color].label}
                  {i.pattern && i.pattern !== 'solid' && ` · ${PATTERN_LABEL[i.pattern].toLowerCase()}`}
                </span>
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-3.5 flex gap-2.5 rounded-2xl bg-linear-to-br from-accent-500/[0.08] via-accent-400/[0.05] to-accent-300/[0.1] px-3.5 py-3 text-[14.5px] leading-relaxed text-ink/80 dark:from-accent-400/10 dark:via-accent-400/6 dark:to-accent-300/10 dark:text-zinc-300">
          <IconSparkles className="mt-0.5 size-4 shrink-0 text-accent-600 dark:text-accent-300" />
          <span>{explanation}</span>
        </p>

        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              if (!favorite) setPopKey((k) => k + 1)
              onToggleFavorite()
            }}
            aria-pressed={favorite}
            className={cx(
              btn.base,
              favorite
                ? 'bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/25 dark:bg-rose-400/12 dark:text-rose-300 dark:ring-rose-400/30'
                : btn.secondary,
            )}
          >
            <span key={popKey} className={popKey ? 'animate-pop inline-flex' : 'inline-flex'}>
              <IconHeart className="size-5" filled={favorite} />
            </span>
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
