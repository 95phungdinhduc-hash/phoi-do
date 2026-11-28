import { GENDER_EMOJI, GENDER_LABEL, GENDERS, type Category, type ColorId, type Gender, type KindId } from '../engine'
import { Garment } from './Garment'
import { IconCheck } from './Icons'
import { THEME_NAME } from '../lib/theme'
import { Sheet } from './Sheet'
import { cx } from './ui'

const PREVIEW: Record<Gender, Array<[Category, KindId, ColorId]>> = {
  female: [
    ['dress', 'dress-a', 'pink'],
    ['shoes', 'heel', 'black'],
    ['bag', 'handbag', 'beige'],
  ],
  male: [
    ['top', 'polo', 'navy'],
    ['bottom', 'chinos', 'beige'],
    ['shoes', 'oxford', 'brown'],
  ],
  all: [
    ['top', 'tshirt', 'white'],
    ['bottom', 'jeans', 'denim'],
    ['shoes', 'sneaker', 'white'],
  ],
}

const DESC: Record<Gender, string> = {
  female: 'Váy, đầm, chân váy, cao gót… cùng mọi món unisex',
  male: 'Sơ mi, quần tây, giày tây… bỏ qua váy và cao gót',
  all: 'Dùng mọi món trong tủ, không lọc theo giới tính',
}

/** Ba chấm màu xem trước giao diện. */
const THEME_DOTS: Record<Gender, string[]> = {
  female: ['#d6246e', '#ec4899', '#f9a8d4'],
  male: ['#1e40af', '#2563eb', '#7dd3fc'],
  all: ['#7c3aed', '#c026d3', '#f43f5e'],
}

/** Chọn phối đồ cho Nữ / Nam / Tất cả. Dùng cho màn chào lần đầu và khi đổi. */
export function GenderSheet({
  welcome,
  value,
  onChoose,
  onClose,
}: {
  welcome: boolean
  value: Gender | null
  onChoose: (g: Gender) => void
  onClose: () => void
}) {
  return (
    <Sheet title={welcome ? 'Chào mừng bạn ✨' : 'Phối đồ cho ai?'} onClose={onClose}>
      <p className="mb-4 text-[15px] leading-relaxed text-ink/65 dark:text-zinc-400">
        {welcome
          ? 'Bạn muốn phối đồ cho ai? App sẽ gợi ý kiểu dáng, tủ đồ mẫu và đổi màu giao diện cho hợp. Đổi lại lúc nào cũng được ở góc trên màn hình.'
          : 'App chỉ dùng những món hợp với lựa chọn này khi phối đồ, và đổi màu giao diện theo. Tủ đồ của bạn vẫn giữ nguyên.'}
      </p>
      <div className="space-y-2.5">
        {GENDERS.map((g) => {
          const selected = value === g
          return (
            <button
              key={g}
              type="button"
              data-theme={g}
              aria-pressed={selected}
              onClick={() => onChoose(g)}
              className={cx(
                'surface flex w-full items-center gap-3 rounded-[24px] p-3 text-left transition active:scale-[.98]',
                selected && 'ring-2 ring-accent-500 dark:ring-accent-400',
              )}
            >
              <span className="flex h-[72px] w-[104px] shrink-0 items-end justify-center rounded-[18px] bg-linear-to-br from-accent-500/15 via-accent-400/10 to-accent-200/25 dark:from-accent-500/25 dark:via-accent-400/12 dark:to-accent-300/10">
                {PREVIEW[g].map(([c, k, col], i) => (
                  <Garment key={k} category={c} kind={k} color={col} name="" className={cx(i === 1 ? 'size-12' : 'size-10', i === 0 && '-mr-2', i === 2 && '-ml-2')} />
                ))}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-[17px] font-bold">
                  {GENDER_EMOJI[g] && <span aria-hidden="true">{GENDER_EMOJI[g]}</span>}
                  {g === 'all' ? 'Cả nam & nữ' : GENDER_LABEL[g]}
                </span>
                <span className="mt-0.5 block text-sm leading-snug text-ink/60 dark:text-zinc-400">{DESC[g]}</span>
                <span className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-accent-700 dark:text-accent-300">
                  <span className="inline-flex -space-x-1" aria-hidden="true">
                    {THEME_DOTS[g].map((c) => (
                      <span key={c} className="size-3.5 rounded-full ring-2 ring-white dark:ring-dusk" style={{ background: c }} />
                    ))}
                  </span>
                  Giao diện {THEME_NAME[g].toLowerCase()}
                </span>
              </span>
              {selected && (
                <span className="bg-brand flex size-7 shrink-0 items-center justify-center rounded-full text-white">
                  <IconCheck className="size-4" />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </Sheet>
  )
}
