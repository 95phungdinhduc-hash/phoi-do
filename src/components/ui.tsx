import type { ReactNode } from 'react'
import { COLOR_GROUPS, COLORS, type ColorId } from '../engine'
import { luminance, mix } from './Garment'
import { IconCheck } from './Icons'

/** Lớp CSS cho các kiểu nút. Mọi nút cao tối thiểu 44px để dễ bấm trên điện thoại. */
export const btn = {
  base: 'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-4 text-[15px] font-semibold transition duration-200 active:scale-[.97] disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-500',
  primary: 'bg-brand text-white shadow-lg shadow-fuchsia-600/25 hover:brightness-110 dark:shadow-fuchsia-900/40',
  secondary:
    'border border-ink/10 bg-white/90 text-ink shadow-sm shadow-ink/5 hover:bg-white dark:border-white/12 dark:bg-white/8 dark:text-zinc-100 dark:shadow-none dark:hover:bg-white/12',
  ghost: 'text-ink/80 hover:bg-ink/5 dark:text-zinc-200 dark:hover:bg-white/8',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
  dangerSoft: 'text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10',
}

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

export const field =
  'min-h-12 w-full rounded-2xl border border-ink/12 bg-white/90 px-4 text-base text-ink placeholder:text-ink/35 shadow-inner shadow-ink/[0.02] transition focus:border-fuchsia-400 focus:outline-none focus:ring-4 focus:ring-fuchsia-500/15 dark:border-white/12 dark:bg-white/6 dark:text-zinc-100 dark:placeholder:text-zinc-500'

export const card = 'surface rounded-[28px]'

/** Màu sáng thì dùng chữ/dấu tối bên trên. */
export const isLightHex = (hex: string) => luminance(hex) > 0.6

/** Nền ô màu: màu ánh kim (bạc, vàng gold) có hiệu ứng óng ánh. */
export function swatchBackground(color: ColorId): string {
  const c = COLORS[color]
  if (c.tone !== 'metallic') return c.hex
  return `linear-gradient(135deg, ${mix(c.hex, '#ffffff', 0.6)} 0%, ${c.hex} 45%, ${mix(c.hex, '#000000', 0.25)} 70%, ${mix(c.hex, '#ffffff', 0.35)} 100%)`
}

export function Swatch({ color, className = 'size-5' }: { color: ColorId; className?: string }) {
  return (
    <span
      className={cx('inline-block shrink-0 rounded-full ring-1 ring-ink/15 dark:ring-white/25', className)}
      style={{ background: swatchBackground(color) }}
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
        'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-4 text-[15px] font-medium transition duration-200 active:scale-[.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-500',
        selected
          ? 'bg-brand text-white shadow-md shadow-fuchsia-600/25'
          : 'border border-ink/10 bg-white/80 text-ink/80 hover:bg-white dark:border-white/10 dark:bg-white/6 dark:text-zinc-200 dark:hover:bg-white/10',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function ColorPicker({ value, onChange }: { value: ColorId | null; onChange: (c: ColorId) => void }) {
  return (
    <div role="radiogroup" aria-label="Màu chính" className="space-y-3">
      {COLOR_GROUPS.map((g) => (
        <div key={g.label}>
          <p className="mb-1 px-1 text-[11px] font-semibold tracking-wide text-ink/45 uppercase dark:text-zinc-500">{g.label}</p>
          <div className="grid grid-cols-5 gap-1.5 min-[420px]:grid-cols-6">
            {g.ids.map((id) => {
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
                    selected ? 'bg-fuchsia-500/10 dark:bg-fuchsia-400/12' : 'hover:bg-ink/5 dark:hover:bg-white/6',
                  )}
                >
                  <span
                    className={cx(
                      'flex size-9 items-center justify-center rounded-full shadow-sm ring-1 ring-ink/15 transition dark:ring-white/25',
                      selected && 'scale-110 ring-[3px] ring-fuchsia-500 ring-offset-2 ring-offset-paper dark:ring-fuchsia-400 dark:ring-offset-night',
                    )}
                    style={{ background: swatchBackground(id) }}
                  >
                    {selected && <IconCheck className={cx('size-4', isLightHex(c.hex) ? 'text-ink' : 'text-white')} />}
                  </span>
                  <span className={cx('text-center text-[11px] leading-tight', selected ? 'font-semibold text-ink dark:text-white' : 'text-ink/65 dark:text-zinc-400')}>
                    {c.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

export function SectionTitle({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-2.5">
      <h3 className="text-[13px] font-semibold tracking-wide text-ink/55 uppercase dark:text-zinc-400">{children}</h3>
      {hint && <p className="mt-0.5 text-xs text-ink/50 dark:text-zinc-500">{hint}</p>}
    </div>
  )
}

/** Tiêu đề lớn kiểu tạp chí ở đầu mỗi trang. */
export function PageTitle({ eyebrow, title, children }: { eyebrow?: ReactNode; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="animate-rise mb-5 px-1">
      {eyebrow && <p className="mb-1 text-sm font-medium text-ink/55 dark:text-zinc-400">{eyebrow}</p>}
      <h1 className="font-display text-[34px] leading-[1.08] font-bold tracking-tight">{title}</h1>
      {children && <p className="mt-2 text-[15px] leading-relaxed text-ink/65 dark:text-zinc-400">{children}</p>}
    </div>
  )
}

/** Logo chữ "Phối Đồ". */
export function Wordmark({ className }: { className?: string }) {
  return <span className={cx('font-display font-bold italic tracking-tight text-brand', className)}>Phối Đồ</span>
}

/** Dòng ghi công nhà phát triển. */
export function Credit({ className }: { className?: string }) {
  return (
    <p className={cx('text-center text-xs text-ink/45 dark:text-zinc-500', className)}>
      Thiết kế & phát triển bởi{' '}
      <span className="font-semibold text-ink/70 dark:text-zinc-300">
        LittleDuckii <span aria-hidden="true">🐥</span>
      </span>
    </p>
  )
}

/** Ba chấm màu thương hiệu (giống ba khối màu trên chiếc váy trong icon). */
export function BrandDots({ className = 'size-2.5' }: { className?: string }) {
  return (
    <span className="inline-flex items-center gap-1" aria-hidden="true">
      <span className={cx('rounded-full bg-[#FF5C8A]', className)} />
      <span className={cx('rounded-full bg-[#FFC145]', className)} />
      <span className={cx('rounded-full bg-[#2EE6C5]', className)} />
    </span>
  )
}
