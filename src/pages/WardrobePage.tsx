import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Garment, garmentTint } from '../components/Garment'
import { IconBox, IconDownload, IconMore, IconPlus, IconShield, IconSparkles, IconTrash, IconUpload, IconZap } from '../components/Icons'
import { Sheet } from '../components/Sheet'
import { useToast } from '../components/Toast'
import { BrandDots, btn, card, Chip, cx, PageTitle, Swatch } from '../components/ui'
import {
  CATEGORIES,
  CATEGORY_EMOJI,
  CATEGORY_LABEL,
  COLORS,
  SEASON_LABEL,
  GENDER_LABEL,
  itemKind,
  kindAllowed,
  kindInfo,
  type Category,
  type ColorId,
  type Gender,
  type Season,
  type WardrobeItem,
} from '../engine'
import { parseBackup, readFileText, type BackupData } from '../lib/backup'
import { ItemFormSheet } from './ItemFormSheet'
import { QuickAddSheet } from './QuickAddSheet'

export type ImportMode = 'merge' | 'replace'

type Dialog =
  | { kind: 'item'; item: WardrobeItem | null }
  | { kind: 'quick' }
  | { kind: 'menu' }
  | { kind: 'import'; data: BackupData }
  | null

export function WardrobePage({
  items,
  gender,
  onSaveItem,
  onDeleteItem,
  onAddMany,
  onLoadSample,
  onClearAll,
  onExport,
  onImport,
}: {
  items: WardrobeItem[]
  gender: Gender
  onSaveItem: (item: WardrobeItem) => void
  onDeleteItem: (id: string) => void
  onAddMany: (items: WardrobeItem[]) => void
  onLoadSample: () => void
  onClearAll: () => void
  onExport: () => void
  onImport: (data: BackupData, mode: ImportMode) => void
}) {
  const notify = useToast()
  const [filter, setFilter] = useState<Category | 'all'>('all')
  const [dialog, setDialog] = useState<Dialog>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const counts = useMemo(() => {
    const m = new Map<Category, number>()
    for (const i of items) m.set(i.category, (m.get(i.category) ?? 0) + 1)
    return m
  }, [items])

  const palette = useMemo(() => {
    const m = new Map<ColorId, number>()
    for (const i of items) m.set(i.color, (m.get(i.color) ?? 0) + 1)
    return [...m].map(([color, count]) => ({ color, count })).sort((a, b) => b.count - a.count)
  }, [items])

  const groups = useMemo(() => {
    const visible = filter === 'all' ? CATEGORIES : [filter]
    return visible
      .map((cat) => ({
        cat,
        list: items.filter((i) => i.category === cat).sort((a, b) => a.name.localeCompare(b.name, 'vi')),
      }))
      .filter((g) => g.list.length > 0)
  }, [items, filter])

  async function onFileChosen(file: File | undefined) {
    if (!file) return
    try {
      const result = parseBackup(await readFileText(file))
      if ('error' in result) notify(result.error)
      else setDialog({ kind: 'import', data: result })
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Không đọc được file.')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const fileInput = (
    <input
      ref={fileRef}
      type="file"
      accept="application/json,.json"
      className="hidden"
      onChange={(e) => onFileChosen(e.target.files?.[0])}
    />
  )

  const dialogs = (
    <>
      {dialog?.kind === 'item' && (
        <ItemFormSheet
          item={dialog.item}
          gender={gender}
          onClose={() => setDialog(null)}
          onSave={(item) => {
            onSaveItem(item)
            setDialog(null)
            notify(dialog.item ? 'Đã lưu thay đổi' : `Đã thêm “${item.name}”`)
          }}
          onDelete={(id) => {
            onDeleteItem(id)
            setDialog(null)
          }}
        />
      )}
      {dialog?.kind === 'quick' && (
        <QuickAddSheet
          gender={gender}
          onClose={() => setDialog(null)}
          onSaveMany={(list) => {
            onAddMany(list)
            setDialog(null)
            notify(`Đã thêm ${list.length} món vào tủ đồ`)
          }}
        />
      )}
      {dialog?.kind === 'menu' && (
        <Sheet title="Tuỳ chọn tủ đồ" onClose={() => setDialog(null)}>
          <div className="space-y-2">
            <MenuButton
              icon={<IconDownload className="size-5" />}
              title="Xuất tủ đồ ra file"
              desc="Tải file JSON để sao lưu hoặc chuyển sang máy khác."
              disabled={items.length === 0}
              onClick={() => {
                onExport()
                setDialog(null)
              }}
            />
            <MenuButton
              icon={<IconUpload className="size-5" />}
              title="Nhập tủ đồ từ file"
              desc="Chọn file JSON đã xuất trước đó."
              onClick={() => fileRef.current?.click()}
            />
            <MenuButton
              icon={<IconBox className="size-5" />}
              title={`Thêm tủ đồ mẫu ${gender === 'all' ? '(nam & nữ)' : `(${GENDER_LABEL[gender]})`}`}
              desc="Thêm các món mẫu theo giới tính đang chọn (bỏ qua món đã có)."
              onClick={() => {
                onLoadSample()
                setDialog(null)
              }}
            />
            <MenuButton
              icon={<IconTrash className="size-5" />}
              title="Xoá toàn bộ tủ đồ"
              desc="Không thể hoàn tác — nên xuất file sao lưu trước."
              danger
              disabled={items.length === 0}
              onClick={() => {
                if (window.confirm(`Xoá toàn bộ ${items.length} món trong tủ đồ? Không thể hoàn tác.`)) {
                  onClearAll()
                  setDialog(null)
                }
              }}
            />
          </div>
        </Sheet>
      )}
      {dialog?.kind === 'import' && (
        <Sheet title="Nhập tủ đồ từ file" onClose={() => setDialog(null)}>
          <p className="mb-4 text-[15px] text-zinc-700 dark:text-zinc-300">
            File có <strong>{dialog.data.items.length} món</strong>
            {dialog.data.favorites.length > 0 && (
              <>
                {' '}
                và <strong>{dialog.data.favorites.length} bộ yêu thích</strong>
              </>
            )}
            . Bạn muốn làm gì?
          </p>
          <div className="space-y-2">
            <button
              type="button"
              className={cx(btn.base, btn.primary, 'w-full')}
              onClick={() => {
                onImport(dialog.data, 'merge')
                setDialog(null)
              }}
            >
              Gộp vào tủ đồ hiện tại
            </button>
            <button
              type="button"
              className={cx(btn.base, btn.secondary, 'w-full')}
              onClick={() => {
                if (items.length === 0 || window.confirm('Thay thế sẽ xoá tủ đồ và bộ yêu thích hiện tại. Tiếp tục?')) {
                  onImport(dialog.data, 'replace')
                  setDialog(null)
                }
              }}
            >
              Thay thế toàn bộ
            </button>
          </div>
        </Sheet>
      )}
    </>
  )

  if (items.length === 0) {
    return (
      <div>
        <div className={cx(card, 'animate-rise overflow-hidden text-center')}>
          <EmptyCloset />
          <div className="px-5 pt-1 pb-6">
            <h2 className="font-display text-[28px] leading-tight font-bold">Tủ đồ còn trống</h2>
            <p className="mx-auto mt-2 max-w-xs text-[15px] leading-relaxed text-ink/65 dark:text-zinc-400">
              Thêm vài món bạn hay mặc, hoặc dùng thử tủ đồ mẫu để xem app phối đồ đẹp thế nào.
            </p>
            <div className="mt-6 space-y-2.5">
              <button type="button" className={cx(btn.base, btn.primary, 'shine min-h-13 w-full text-base')} onClick={onLoadSample}>
                <IconSparkles className="size-5" />
                Dùng thử với tủ đồ mẫu
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className={cx(btn.base, btn.secondary, 'px-3')} onClick={() => setDialog({ kind: 'item', item: null })}>
                  <IconPlus className="size-5" />
                  Thêm món
                </button>
                <button type="button" className={cx(btn.base, btn.secondary, 'px-3')} onClick={() => setDialog({ kind: 'quick' })}>
                  <IconZap className="size-5" />
                  Nhập nhanh
                </button>
              </div>
              <button type="button" className={cx(btn.base, btn.ghost, 'w-full text-sm')} onClick={() => fileRef.current?.click()}>
                <IconUpload className="size-5" />
                Nhập từ file sao lưu
              </button>
            </div>
          </div>
        </div>
        <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-ink/50 dark:text-zinc-500">
          <IconShield className="size-3.5" />
          Dữ liệu chỉ lưu trên máy bạn, không gửi đi đâu.
        </p>
        {fileInput}
        {dialogs}
      </div>
    )
  }

  return (
    <div>
      <PageTitle eyebrow={`${items.length} món · ${palette.length} màu`} title="Tủ đồ của bạn" />

      <WardrobePalette palette={palette} total={items.length} />

      <div className="mt-4 mb-4 flex gap-2">
        <button type="button" className={cx(btn.base, btn.primary, 'min-w-0 flex-1 px-3')} onClick={() => setDialog({ kind: 'item', item: null })}>
          <IconPlus className="size-5 shrink-0 max-[359px]:hidden" />
          Thêm món
        </button>
        <button type="button" className={cx(btn.base, btn.secondary, 'min-w-0 flex-1 px-3')} onClick={() => setDialog({ kind: 'quick' })}>
          <IconZap className="size-5 shrink-0 max-[359px]:hidden" />
          Nhập nhanh
        </button>
        <button
          type="button"
          aria-label="Tuỳ chọn tủ đồ: xuất, nhập file, tủ đồ mẫu"
          className={cx(btn.base, btn.secondary, 'w-11 shrink-0 px-0')}
          onClick={() => setDialog({ kind: 'menu' })}
        >
          <IconMore className="size-5" />
        </button>
      </div>

      <div className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Lọc theo loại">
        <Chip selected={filter === 'all'} onClick={() => setFilter('all')} className="shrink-0">
          Tất cả <span className="tabular-nums opacity-70">{items.length}</span>
        </Chip>
        {CATEGORIES.filter((c) => counts.get(c)).map((c) => (
          <Chip key={c} selected={filter === c} onClick={() => setFilter(c)} className="shrink-0">
            <span aria-hidden="true">{CATEGORY_EMOJI[c]}</span>
            {CATEGORY_LABEL[c]} <span className="tabular-nums opacity-70">{counts.get(c)}</span>
          </Chip>
        ))}
      </div>

      <div className="space-y-6">
        {groups.map(({ cat, list }) => (
          <section key={cat} aria-labelledby={`grp-${cat}`}>
            <h2 id={`grp-${cat}`} className="mb-2.5 flex items-baseline gap-2 px-1">
              <span className="font-display text-xl font-bold">{CATEGORY_LABEL[cat]}</span>
              <span className="text-sm text-ink/45 dark:text-zinc-500">{list.length} món</span>
            </h2>
            <ul className="grid grid-cols-2 gap-3">
              {list.map((item, idx) => (
                <li key={item.id} className="animate-rise" style={{ animationDelay: `${Math.min(idx, 8) * 40}ms` }}>
                  <ItemTile item={item} gender={gender} onClick={() => setDialog({ kind: 'item', item })} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {fileInput}
      {dialogs}
    </div>
  )
}

const SEASON_EMOJI: Record<Season, string | null> = { hot: '☀️', cool: '🍃', cold: '❄️', all: null }

function ItemTile({ item, gender, onClick }: { item: WardrobeItem; gender: Gender; onClick: () => void }) {
  const season = SEASON_EMOJI[item.season]
  const kind = itemKind(item)
  const skipped = !kindAllowed(kind, gender)
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Sửa ${item.name}`}
      className={cx('surface group flex h-full w-full flex-col rounded-[24px] p-2 text-left transition duration-200 active:scale-[.97]', skipped && 'opacity-60')}
    >
      <span className="relative flex h-[118px] w-full items-center justify-center rounded-[18px] bg-ink/[0.025] dark:bg-white/[0.03]" style={{ backgroundImage: garmentTint(item.color) }}>
        <Garment
          category={item.category}
          color={item.color}
          name={item.name}
          kind={kind}
          pattern={item.pattern}
          className="size-[88px] drop-shadow-[0_6px_8px_rgb(28_21_37/0.18)] transition duration-300 group-hover:-translate-y-0.5 group-hover:scale-105"
        />
        {season && (
          <span className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-white/85 text-sm shadow-sm backdrop-blur dark:bg-black/40" title={SEASON_LABEL[item.season]}>
            {season}
          </span>
        )}
      </span>
      <span className="mt-2 line-clamp-2 px-1.5 text-[14.5px] leading-snug font-semibold">{item.name}</span>
      <span className="mt-1 mb-1 flex items-center gap-1.5 px-1.5 text-xs text-ink/55 dark:text-zinc-400">
        <Swatch color={item.color} className="size-3" />
        <span className="truncate">
          {COLORS[item.color].label} · {kindInfo(kind).label}
        </span>
      </span>
      {skipped && (
        <span className="mx-1.5 mb-1 rounded-full bg-ink/5 px-2 py-0.5 text-[11px] font-medium text-ink/55 dark:bg-white/8 dark:text-zinc-400">
          Bỏ qua khi phối cho {GENDER_LABEL[gender]}
        </span>
      )}
    </button>
  )
}

interface PaletteEntry {
  color: ColorId
  count: number
}

function WardrobePalette({ palette, total }: { palette: PaletteEntry[]; total: number }) {
  const neutral = palette.filter((p) => COLORS[p.color].neutral).reduce((n, p) => n + p.count, 0)
  const ratio = total ? neutral / total : 0
  const insight =
    ratio >= 0.6
      ? 'Tủ đồ thiên về màu trung tính — rất dễ phối 👌'
      : ratio >= 0.4
        ? 'Cân bằng giữa màu trung tính và màu nổi ✨'
        : 'Nhiều màu nổi — thêm vài món trắng, đen, be để dễ phối hơn'
  return (
    <section className={cx(card, 'animate-rise p-4')} aria-label="Bảng màu tủ đồ">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[13px] font-semibold tracking-wide text-ink/55 uppercase dark:text-zinc-400">Bảng màu tủ đồ</h2>
        <BrandDots className="size-2" />
      </div>
      <div className="flex h-4 overflow-hidden rounded-full ring-1 ring-ink/10 dark:ring-white/10">
        {palette.map((p) => (
          <span key={p.color} className="h-full" style={{ flexGrow: p.count, background: COLORS[p.color].hex }} title={`${COLORS[p.color].label}: ${p.count}`} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5">
        {palette.slice(0, 6).map((p) => (
          <li key={p.color} className="flex items-center gap-1.5 text-xs text-ink/65 dark:text-zinc-400">
            <Swatch color={p.color} className="size-3" />
            {COLORS[p.color].label}
            <span className="tabular-nums text-ink/40 dark:text-zinc-500">{p.count}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm font-medium text-ink/80 dark:text-zinc-200">{insight}</p>
    </section>
  )
}

/** Minh hoạ màn hình tủ đồ trống: vài món đồ trôi nhẹ quanh móc treo. */
function EmptyCloset() {
  const pieces: Array<{ c: Category; col: ColorId; n: string; cls: string; tilt: string; delay: string }> = [
    { c: 'top', col: 'pink', n: 'áo thun', cls: 'left-[12%] top-[16%] size-[76px]', tilt: '-12deg', delay: '0s' },
    { c: 'dress', col: 'yellow', n: 'đầm', cls: 'left-1/2 top-[8%] size-[112px] -translate-x-1/2', tilt: '0deg', delay: '-1.2s' },
    { c: 'bottom', col: 'denim', n: 'quần jean', cls: 'right-[12%] top-[18%] size-[76px]', tilt: '10deg', delay: '-2.4s' },
    { c: 'shoes', col: 'white', n: 'sneaker', cls: 'left-[22%] bottom-[8%] size-[58px]', tilt: '-6deg', delay: '-3.1s' },
    { c: 'bag', col: 'beige', n: 'túi tote', cls: 'right-[22%] bottom-[9%] size-[60px]', tilt: '8deg', delay: '-1.8s' },
  ]
  return (
    <div className="relative h-[220px] overflow-hidden bg-[radial-gradient(60%_70%_at_30%_30%,rgb(167_139_250/0.35),transparent),radial-gradient(60%_70%_at_75%_40%,rgb(244_114_182/0.3),transparent),radial-gradient(70%_60%_at_50%_100%,rgb(45_212_191/0.22),transparent)]">
      {pieces.map((p) => (
        <div key={p.n} className={cx('absolute', p.cls)}>
          <div className="animate-float size-full" style={{ '--tilt': p.tilt, animationDelay: p.delay } as CSSProperties}>
            <Garment category={p.c} color={p.col} name={p.n} className="size-full drop-shadow-[0_10px_14px_rgb(76_29_149/0.25)]" />
          </div>
        </div>
      ))}
    </div>
  )
}

function MenuButton({
  icon,
  title,
  desc,
  onClick,
  danger,
  disabled,
}: {
  icon: ReactNode
  title: string
  desc: string
  onClick: () => void
  danger?: boolean
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cx(
        'surface flex min-h-14 w-full items-center gap-3.5 rounded-2xl px-4 py-3 text-left transition active:scale-[.98] disabled:opacity-45',
        danger && 'text-rose-600 dark:text-rose-400',
      )}
    >
      <span className={cx('flex size-10 shrink-0 items-center justify-center rounded-xl', danger ? 'bg-rose-500/10' : 'bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300')}>
        {icon}
      </span>
      <span>
        <span className="block text-[15px] font-semibold">{title}</span>
        <span className="block text-xs text-ink/55 dark:text-zinc-400">{desc}</span>
      </span>
    </button>
  )
}
