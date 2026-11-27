import { useState } from 'react'
import { Garment, garmentTint, PatternSwatch } from '../components/Garment'
import { Sheet } from '../components/Sheet'
import { btn, Chip, ColorPicker, cx, field, SectionTitle } from '../components/ui'
import {
  CATEGORIES,
  CATEGORY_EMOJI,
  CATEGORY_LABEL,
  COLORS,
  guessKind,
  itemKind,
  kindAllowed,
  kindInfo,
  kindsFor,
  parseItem,
  PATTERN_LABEL,
  PATTERNS,
  SEASON_LABEL,
  SEASONS,
  STYLE_LABEL,
  STYLES,
  type Category,
  type ColorId,
  type Gender,
  type KindId,
  type Pattern,
  type Season,
  type Style,
  type WardrobeItem,
} from '../engine'
import { newId } from '../lib/storage'

/** Form thêm/sửa một món. Khi thêm mới, gõ tên là app tự đoán Loại, Màu, Phong cách, Mùa. */
export function ItemFormSheet({
  item,
  gender,
  onClose,
  onSave,
  onDelete,
}: {
  /** null = thêm món mới. */
  item: WardrobeItem | null
  gender: Gender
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
  const [kind, setKind] = useState<KindId | null>(item ? itemKind(item) : null)
  const [pattern, setPattern] = useState<Pattern>(item?.pattern ?? 'solid')
  const [showAllKinds, setShowAllKinds] = useState(false)
  const [touched, setTouched] = useState({ category: false, color: false, styles: false, season: false, kind: false, pattern: false })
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
    if (!touched.kind) setKind(p.kind ?? (category ? guessKind(value, category) : null))
    if (!touched.pattern) setPattern(p.pattern)
    setGuessed(Boolean(p.category || p.color))
  }

  function chooseCategory(c: Category) {
    setCategory(c)
    setTouched((t) => ({ ...t, category: true }))
    if (!kind || kindInfo(kind).category !== c) setKind(guessKind(name, c))
  }

  function chooseKind(k: KindId) {
    setKind(k)
    setTouched((t) => ({ ...t, kind: true }))
    const info = kindInfo(k)
    if (!touched.styles) setStyles([...info.styles])
    if (!touched.season && 'season' in info && info.season) setSeason(info.season)
  }

  // Kiểu hợp giới tính đứng trước. Thu gọn còn 12 ô (luôn giữ ô đang chọn), bấm "Xem thêm" để mở hết.
  const allKinds = category ? kindsFor(category, gender) : []
  const COLLAPSED = 12
  const kindList = showAllKinds
    ? allKinds
    : [...allKinds.slice(0, COLLAPSED), ...allKinds.slice(COLLAPSED).filter((k) => k.id === kind)]
  const hiddenKinds = showAllKinds ? 0 : allKinds.length - kindList.length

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
      kind: kind && kindInfo(kind).category === category ? kind : guessKind(name, category),
      ...(pattern !== 'solid' ? { pattern } : {}),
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
            kind={kind && category && kindInfo(kind).category === category ? kind : undefined}
            pattern={pattern}
            className={cx('size-[84px] shrink-0 drop-shadow-md transition', !category && 'opacity-30')}
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wide text-ink/45 uppercase dark:text-zinc-400">Xem trước</p>
            <p className="truncate text-[17px] font-semibold">{name.trim() || 'Tên món đồ'}</p>
            <p className="text-sm text-ink/55 dark:text-zinc-400">
              {kind && category && kindInfo(kind).category === category ? kindInfo(kind).label : category ? CATEGORY_LABEL[category] : 'Chưa chọn loại'} ·{' '}
              {color ? COLORS[color].label : 'chưa chọn màu'}
              {pattern !== 'solid' && ` · ${PATTERN_LABEL[pattern].toLowerCase()}`}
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
                onClick={() => chooseCategory(c)}
              >
                <span aria-hidden="true">{CATEGORY_EMOJI[c]}</span>
                {CATEGORY_LABEL[c]}
              </Chip>
            ))}
          </div>
        </div>

        {category && (
          <div>
            <SectionTitle hint={`${kindsFor(category).length} kiểu — chọn kiểu gần giống món của bạn nhất.`}>Kiểu dáng</SectionTitle>
            <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Kiểu dáng">
              {kindList.map((k) => {
                const selected = kind === k.id
                return (
                  <button
                    key={k.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => chooseKind(k.id)}
                    className={cx(
                      'flex flex-col items-center gap-1 rounded-2xl px-1 py-2 transition active:scale-95',
                      selected
                        ? 'bg-fuchsia-500/10 ring-2 ring-fuchsia-500 dark:bg-fuchsia-400/12 dark:ring-fuchsia-400'
                        : 'bg-ink/[0.03] hover:bg-ink/[0.06] dark:bg-white/4 dark:hover:bg-white/8',
                      !kindAllowed(k.id, gender) && !selected && 'opacity-60',
                    )}
                  >
                    <Garment category={category} kind={k.id} color={color ?? 'gray'} pattern={pattern} name="" className="size-12" />
                    <span className={cx('text-center text-[11px] leading-tight', selected ? 'font-semibold' : 'text-ink/70 dark:text-zinc-300')}>
                      {k.label}
                    </span>
                  </button>
                )
              })}
            </div>
            {(hiddenKinds > 0 || showAllKinds) && allKinds.length > COLLAPSED && (
              <button
                type="button"
                className={cx(btn.base, btn.secondary, 'mt-2 min-h-10 w-full text-sm')}
                onClick={() => setShowAllKinds((v) => !v)}
              >
                {showAllKinds ? 'Thu gọn' : `Xem thêm ${hiddenKinds} kiểu`}
              </button>
            )}
          </div>
        )}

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
          <SectionTitle hint="Mỗi bộ chỉ nên có một món có hoạ tiết.">Hoạ tiết</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {PATTERNS.map((pt) => (
              <Chip
                key={pt}
                selected={pattern === pt}
                className="pl-1.5!"
                onClick={() => {
                  setPattern(pt)
                  setTouched((t) => ({ ...t, pattern: true }))
                }}
              >
                <PatternSwatch pattern={pt} color={color ?? 'gray'} className="size-8" />
                {PATTERN_LABEL[pt]}
              </Chip>
            ))}
          </div>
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
