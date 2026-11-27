import { useState } from 'react'
import { Garment, garmentTint } from '../components/Garment'
import { Sheet } from '../components/Sheet'
import { btn, Chip, ColorPicker, cx, field, SectionTitle } from '../components/ui'
import {
  CATEGORIES,
  CATEGORY_EMOJI,
  CATEGORY_LABEL,
  COLORS,
  parseItem,
  SEASON_LABEL,
  SEASONS,
  STYLE_LABEL,
  STYLES,
  type Category,
  type ColorId,
  type Season,
  type Style,
  type WardrobeItem,
} from '../engine'
import { newId } from '../lib/storage'

/** Form thêm/sửa một món. Khi thêm mới, gõ tên là app tự đoán Loại, Màu, Phong cách, Mùa. */
export function ItemFormSheet({
  item,
  onClose,
  onSave,
  onDelete,
}: {
  /** null = thêm món mới. */
  item: WardrobeItem | null
  onClose: () => void
  onSave: (item: WardrobeItem) => void
  onDelete: (id: string) => void
}) {
  const isNew = item === null
  const [name, setName] = useState(item?.name ?? '')
  const [category, setCategory] = useState<Category | null>(item?.category ?? null)
  const [color, setColor] = useState<ColorId | null>(item?.color ?? null)
  const [styles, setStyles] = useState<Style[]>(item?.styles ?? ['basic'])
  const [season, setSeason] = useState<Season>(item?.season ?? 'all')
  const [touched, setTouched] = useState({ category: false, color: false, styles: false, season: false })
  const [guessed, setGuessed] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  function onNameChange(value: string) {
    setName(value)
    if (!isNew) return
    const p = parseItem(value)
    if (!touched.category) setCategory(p.category)
    if (!touched.color) setColor(p.color)
    if (!touched.styles) setStyles(p.styles)
    if (!touched.season) setSeason(p.season)
    setGuessed(Boolean(p.category || p.color))
  }

  const missing = [
    !name.trim() && 'tên',
    !category && 'loại',
    !color && 'màu',
  ].filter(Boolean) as string[]

  function save() {
    if (missing.length || !category || !color) return
    onSave({
      id: item?.id ?? newId(),
      name: name.trim().slice(0, 120),
      category,
      color,
      styles: styles.length ? styles : ['basic'],
      season,
      createdAt: item?.createdAt ?? Date.now(),
    })
  }

  return (
    <Sheet
      title={isNew ? 'Thêm món đồ' : 'Sửa món đồ'}
      onClose={onClose}
      footer={
        <div className="flex gap-2">
          {!isNew &&
            (confirmDelete ? (
              <button type="button" className={cx(btn.base, btn.danger)} onClick={() => onDelete(item.id)}>
                Chắc chắn xoá
              </button>
            ) : (
              <button type="button" className={cx(btn.base, btn.dangerSoft)} onClick={() => setConfirmDelete(true)}>
                Xoá
              </button>
            ))}
          <button type="button" className={cx(btn.base, btn.primary, 'flex-1')} disabled={missing.length > 0} onClick={save}>
            {missing.length ? `Còn thiếu ${missing.join(', ')}` : isNew ? 'Thêm vào tủ đồ' : 'Lưu thay đổi'}
          </button>
        </div>
      }
    >
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <div
          className="flex items-center gap-4 rounded-[24px] border border-ink/6 bg-white/60 p-3 dark:border-white/8 dark:bg-white/4"
          style={{ backgroundImage: garmentTint(color ?? 'gray') }}
          aria-hidden="true"
        >
          <Garment
            category={category ?? 'top'}
            color={color ?? 'gray'}
            name={name}
            className={cx('size-[84px] shrink-0 drop-shadow-md transition', !category && 'opacity-30')}
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wide text-ink/45 uppercase dark:text-zinc-400">Xem trước</p>
            <p className="truncate text-[17px] font-semibold">{name.trim() || 'Tên món đồ'}</p>
            <p className="text-sm text-ink/55 dark:text-zinc-400">
              {category ? CATEGORY_LABEL[category] : 'Chưa chọn loại'} · {color ? COLORS[color].label : 'chưa chọn màu'}
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="item-name" className="mb-2 block text-[13px] font-semibold tracking-wide text-ink/55 uppercase dark:text-zinc-400">
            Tên món
          </label>
          <input
            id="item-name"
            className={field}
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Ví dụ: áo sơ mi trắng"
            autoComplete="off"
            enterKeyHint="done"
            maxLength={120}
            autoFocus={isNew}
          />
          {isNew && guessed && (
            <p className="mt-1.5 text-xs font-medium text-fuchsia-700 dark:text-fuchsia-300">
              ✨ Đã tự đoán loại, màu từ tên — bấm để sửa nếu chưa đúng.
            </p>
          )}
        </div>

        <div>
          <SectionTitle hint="Chân váy chọn “Quần” (phần dưới). “Váy/Đầm” là đồ liền thân.">Loại</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <Chip
                key={c}
                selected={category === c}
                onClick={() => {
                  setCategory(c)
                  setTouched((t) => ({ ...t, category: true }))
                }}
              >
                <span aria-hidden="true">{CATEGORY_EMOJI[c]}</span>
                {CATEGORY_LABEL[c]}
              </Chip>
            ))}
          </div>
        </div>

        <div>
          <SectionTitle>Màu chính</SectionTitle>
          <ColorPicker
            value={color}
            onChange={(c) => {
              setColor(c)
              setTouched((t) => ({ ...t, color: true }))
            }}
          />
        </div>

        <div>
          <SectionTitle hint="Chọn được nhiều phong cách.">Phong cách</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {STYLES.map((s) => (
              <Chip
                key={s}
                selected={styles.includes(s)}
                onClick={() => {
                  setStyles((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]))
                  setTouched((t) => ({ ...t, styles: true }))
                }}
              >
                {STYLE_LABEL[s]}
              </Chip>
            ))}
          </div>
        </div>

        <div>
          <SectionTitle>Mùa / thời tiết</SectionTitle>
          <div className="grid grid-cols-4 gap-2">
            {SEASONS.map((s) => (
              <Chip
                key={s}
                selected={season === s}
                className="px-2!"
                onClick={() => {
                  setSeason(s)
                  setTouched((t) => ({ ...t, season: true }))
                }}
              >
                {SEASON_LABEL[s]}
              </Chip>
            ))}
          </div>
        </div>
      </form>
    </Sheet>
  )
}
