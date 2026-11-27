import { GENDER_EMOJI, GENDER_LABEL, GENDERS, type Category, type ColorId, type Gender, type KindId } from '../engine'
import { Garment } from './Garment'
import { IconCheck } from './Icons'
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
          ? 'Bạn muốn phối đồ cho ai? App sẽ gợi ý kiểu dáng và tủ đồ mẫu phù hợp. Đổi lại lúc nào cũng được ở góc trên màn hình.'
          : 'App chỉ dùng những món hợp với lựa chọn này khi phối đồ. Tủ đồ của bạn vẫn giữ nguyên.'}
      </p>
      <div className="space-y-2.5">
        {GENDERS.map((g) => {
          const selected = value === g
          return (
            <button
              key={g}
              type="button"
              aria-pressed={selected}
              onClick={() => onChoose(g)}
              className={cx(
                'surface flex w-full items-center gap-3 rounded-[24px] p-3 text-left transition active:scale-[.98]',
                selected && 'ring-2 ring-fuchsia-500 dark:ring-fuchsia-400',
              )}
            >
              <span className="flex h-[72px] w-[104px] shrink-0 items-end justify-center rounded-[18px] bg-linear-to-br from-violet-500/10 via-fuchsia-500/10 to-rose-500/10">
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
