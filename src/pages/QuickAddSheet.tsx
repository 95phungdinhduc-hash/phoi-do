import { useState } from 'react'
import { Garment, garmentTint } from '../components/Garment'
import { IconX } from '../components/Icons'
import { Sheet } from '../components/Sheet'
import { btn, cx, field, Swatch } from '../components/ui'
import {
  CATEGORIES,
  CATEGORY_LABEL,
  COLOR_GROUPS,
  COLORS,
  isCategory,
  isColorId,
  isSeason,
  parseList,
  SEASON_LABEL,
  SEASONS,
  STYLE_LABEL,
  guessKind,
  isKindId,
  kindInfo,
  kindsFor,
  PATTERN_LABEL,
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

interface Row {
  key: string
  name: string
  category: Category | null
  color: ColorId | null
  season: Season
  styles: Style[]
  kind: KindId | null
  pattern: Pattern
}

const MAX_ROWS = 200
const EXAMPLE = 'quần jean xanh\ngiày sneaker trắng\náo sơ mi trắng\nchân váy xếp ly đen\ntúi tote be'

const selectCls = cx(field, 'appearance-none pr-7 text-[15px]')

/** Dán danh sách nhiều món (mỗi dòng một món) → app đoán Loại & Màu → người dùng sửa lại → lưu. */
export function QuickAddSheet({
  gender,
  onClose,
  onSaveMany,
}: {
  gender: Gender
  onClose: () => void
  onSaveMany: (items: WardrobeItem[]) => void
}) {
  const [text, setText] = useState('')
  const [rows, setRows] = useState<Row[] | null>(null)
  const [note, setNote] = useState('')

  function guess() {
    const parsed = parseList(text)
    if (parsed.length === 0) {
      setNote('Chưa có dòng nào — hãy gõ hoặc dán mỗi dòng một món.')
      return
    }
    setNote(parsed.length > MAX_ROWS ? `Chỉ lấy ${MAX_ROWS} dòng đầu tiên.` : '')
    setRows(
      parsed.slice(0, MAX_ROWS).map((p) => ({
        key: newId(),
        name: p.name.slice(0, 120),
        category: p.category,
        color: p.color,
        season: p.season,
        styles: p.styles,
        kind: p.kind,
        pattern: p.pattern,
      })),
    )
  }

  const update = (key: string, patch: Partial<Row>) =>
    setRows((rs) => rs?.map((r) => (r.key === key ? { ...r, ...patch } : r)) ?? null)

  const incomplete = rows?.filter((r) => !r.name.trim() || !r.category || !r.color).length ?? 0

  function save() {
    if (!rows || incomplete > 0) return
    const now = Date.now()
    onSaveMany(
      rows.map((r, i) => ({
        id: newId(),
        name: r.name.trim(),
        category: r.category!,
        color: r.color!,
        styles: r.styles,
        season: r.season,
        createdAt: now + i,
        kind: r.kind && kindInfo(r.kind).category === r.category ? r.kind : guessKind(r.name, r.category!),
        ...(r.pattern !== 'solid' ? { pattern: r.pattern } : {}),
      })),
    )
  }

  if (!rows) {
    return (
      <Sheet
        title="Nhập nhanh nhiều món"
        onClose={onClose}
        footer={
          <button type="button" className={cx(btn.base, btn.primary, 'w-full')} disabled={!text.trim()} onClick={guess}>
            Đoán loại & màu
          </button>
        }
      >
        <p className="mb-3 text-sm text-ink/65 dark:text-zinc-400">
          Gõ hoặc dán danh sách, <strong>mỗi dòng một món</strong>. App sẽ tự đoán Loại và Màu từ tên, bạn kiểm tra lại
          trước khi lưu. Gõ không dấu cũng được.
        </p>
        <label htmlFor="quick-text" className="sr-only">
          Danh sách món đồ
        </label>
        <textarea
          id="quick-text"
          className={cx(field, 'min-h-52 py-2.5 leading-relaxed')}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={EXAMPLE}
          autoFocus
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <button type="button" className={cx(btn.base, btn.ghost, 'px-3 text-sm')} onClick={() => setText(EXAMPLE)}>
            Điền ví dụ
          </button>
          {note && <p className="text-sm text-amber-700 dark:text-amber-300">{note}</p>}
        </div>
      </Sheet>
    )
  }

  return (
    <Sheet
      title={`Kiểm tra ${rows.length} món`}
      onClose={onClose}
      footer={
        <div className="space-y-2">
          {incomplete > 0 && (
            <p className="text-center text-sm text-amber-700 dark:text-amber-300">
              Còn {incomplete} món chưa chọn loại hoặc màu (đánh dấu vàng).
            </p>
          )}
          <div className="flex gap-2">
            <button type="button" className={cx(btn.base, btn.secondary)} onClick={() => setRows(null)}>
              Sửa danh sách
            </button>
            <button
              type="button"
              className={cx(btn.base, btn.primary, 'flex-1')}
              disabled={incomplete > 0 || rows.length === 0}
              onClick={save}
            >
              Lưu {rows.length} món
            </button>
          </div>
        </div>
      }
    >
      <p className="mb-3 text-sm text-ink/65 dark:text-zinc-400">
        Phong cách được đoán tự động — bạn có thể sửa sau trong Tủ đồ.
      </p>
      {note && <p className="mb-3 text-sm text-amber-700 dark:text-amber-300">{note}</p>}
      <ul className="space-y-3">
        {rows.map((r, idx) => {
          const bad = !r.category || !r.color || !r.name.trim()
          return (
            <li
              key={r.key}
              className={cx(
                'rounded-[22px] border bg-white/80 p-3 dark:bg-white/4',
                bad ? 'border-amber-400 dark:border-amber-500/70' : 'border-ink/8 dark:border-white/8',
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className="flex size-11 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundImage: garmentTint(r.color ?? 'gray') }}
                  aria-hidden="true"
                >
                  <Garment
                    category={r.category ?? 'top'}
                    color={r.color ?? 'gray'}
                    name={r.name}
                    kind={r.kind && r.category && kindInfo(r.kind).category === r.category ? r.kind : undefined}
                    pattern={r.pattern}
                    className={cx('size-9', !r.category && 'opacity-30')}
                  />
                </span>
                <label htmlFor={`qn-${r.key}`} className="sr-only">
                  Tên món {idx + 1}
                </label>
                <input
                  id={`qn-${r.key}`}
                  className={field}
                  value={r.name}
                  maxLength={120}
                  onChange={(e) => update(r.key, { name: e.target.value })}
                />
                <button
                  type="button"
                  aria-label={`Bỏ món ${r.name}`}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink/50 hover:bg-ink/5 dark:hover:bg-white/8"
                  onClick={() => setRows((rs) => rs?.filter((x) => x.key !== r.key) ?? null)}
                >
                  <IconX className="size-5" />
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Select
                  label="Loại"
                  value={r.category ?? ''}
                  invalid={!r.category}
                  onChange={(v) => {
                    const category = isCategory(v) ? v : null
                    update(r.key, { category, kind: category ? guessKind(r.name, category) : null })
                  }}
                  options={CATEGORIES.map((c) => [c, CATEGORY_LABEL[c]])}
                  placeholder="Chọn loại"
                />
                <div className="relative">
                  {r.color && <Swatch color={r.color} className="pointer-events-none absolute top-1/2 left-2.5 z-10 size-5 -translate-y-1/2" />}
                  <Select
                    label="Màu"
                    value={r.color ?? ''}
                    invalid={!r.color}
                    onChange={(v) => update(r.key, { color: isColorId(v) ? v : null })}
                    options={[]}
                    groups={COLOR_GROUPS.map((g) => ({ label: g.label, options: g.ids.map((c): [string, string] => [c, COLORS[c].label]) }))}
                    placeholder="Chọn màu"
                    className={r.color ? 'pl-9' : ''}
                  />
                </div>
                <Select
                  label="Mùa"
                  value={r.season}
                  onChange={(v) => update(r.key, { season: isSeason(v) ? v : 'all' })}
                  options={SEASONS.map((s) => [s, SEASON_LABEL[s]])}
                />
                {r.category ? (
                  <Select
                    label="Kiểu dáng"
                    value={r.kind && kindInfo(r.kind).category === r.category ? r.kind : guessKind(r.name, r.category)}
                    onChange={(v) => update(r.key, { kind: isKindId(v) ? v : null })}
                    options={kindsFor(r.category, gender).map((k) => [k.id, k.label])}
                  />
                ) : (
                  <p className="flex items-center text-xs text-ink/45 dark:text-zinc-500">Chọn loại để chọn kiểu</p>
                )}
              </div>
              <p className="mt-1.5 px-1 text-xs leading-snug text-ink/50 dark:text-zinc-400">
                {r.styles.map((s) => STYLE_LABEL[s]).join(', ')}
                {r.pattern !== 'solid' && ` · Hoạ tiết: ${PATTERN_LABEL[r.pattern].toLowerCase()}`}
              </p>
            </li>
          )
        })}
      </ul>
    </Sheet>
  )
}

function Select({
  label,
  value,
  onChange,
  options,
  placeholder,
  invalid,
  className,
  groups,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: Array<[string, string]>
  groups?: Array<{ label: string; options: Array<[string, string]> }>
  placeholder?: string
  invalid?: boolean
  className?: string
}) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        className={cx(selectCls, invalid && 'border-amber-400 text-amber-800 dark:border-amber-500/70 dark:text-amber-300', className)}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
        {groups?.map((g) => (
          <optgroup key={g.label} label={g.label}>
            {g.options.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs text-zinc-400" aria-hidden="true">
        ▼
      </span>
    </div>
  )
}
