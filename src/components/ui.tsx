import type { ReactNode } from 'react'
import { COLOR_IDS, COLORS, type ColorId } from '../engine'
import { IconCheck } from './Icons'

/** Lớp CSS cho các kiểu nút. Mọi nút cao tối thiểu 44px để dễ bấm trên điện thoại. */
export const btn = {
  base: 'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-4 text-[15px] font-semibold transition active:scale-[.98] disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600',
  primary:
    'bg-violet-600 text-white shadow-sm shadow-violet-600/25 hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-400 dark:shadow-none',
  secondary:
    'border border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800',
  ghost: 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  dangerSoft: 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10',
}

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

export const field =
  'min-h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500'

export const card = 'rounded-3xl border border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900'

/** Màu sáng thì dùng chữ/dấu tối bên trên. */
export function isLightHex(hex: string): boolean {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return 0.299 * r + 0.587 * g + 0.114 * b > 150
}

export function Swatch({ color, className = 'size-5' }: { color: ColorId; className?: string }) {
  return (
    <span
      className={cx('inline-block shrink-0 rounded-full ring-1 ring-black/15 dark:ring-white/25', className)}
      style={{ background: COLORS[color].hex }}
      aria-hidden="true"
    />
  )
}

export function Chip({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean
  onClick: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cx(
        'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border px-4 text-[15px] font-medium transition active:scale-[.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600',
        selected
          ? 'border-violet-600 bg-violet-600 text-white dark:border-violet-500 dark:bg-violet-500'
          : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function ColorPicker({ value, onChange }: { value: ColorId | null; onChange: (c: ColorId) => void }) {
  return (
    <div role="radiogroup" aria-label="Màu chính" className="grid grid-cols-5 gap-1.5 min-[420px]:grid-cols-6">
      {COLOR_IDS.map((id) => {
        const c = COLORS[id]
        const selected = value === id
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={c.label}
            onClick={() => onChange(id)}
            className={cx(
              'flex min-h-11 flex-col items-center gap-1 rounded-2xl px-0.5 py-1.5 transition',
              selected ? 'bg-violet-50 ring-2 ring-violet-600 dark:bg-violet-500/15 dark:ring-violet-400' : 'hover:bg-zinc-100 dark:hover:bg-zinc-800',
            )}
          >
            <span
              className="flex size-8 items-center justify-center rounded-full ring-1 ring-black/15 dark:ring-white/25"
              style={{ background: c.hex }}
            >
              {selected && <IconCheck className={cx('size-4', isLightHex(c.hex) ? 'text-zinc-900' : 'text-white')} />}
            </span>
            <span className="text-center text-[11px] leading-tight text-zinc-700 dark:text-zinc-300">{c.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export function SectionTitle({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-2">
      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{children}</h3>
      {hint && <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{hint}</p>}
    </div>
  )
}
