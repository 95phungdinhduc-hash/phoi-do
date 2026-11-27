import { useMemo, useRef, useState, type ReactNode } from 'react'
import { IconBox, IconChevron, IconDownload, IconHanger, IconMore, IconPlus, IconTrash, IconUpload, IconZap } from '../components/Icons'
import { Sheet } from '../components/Sheet'
import { useToast } from '../components/Toast'
import { btn, card, Chip, cx, Swatch } from '../components/ui'
import {
  CATEGORIES,
  CATEGORY_EMOJI,
  CATEGORY_LABEL,
  COLORS,
  SEASON_LABEL,
  STYLE_LABEL,
  type Category,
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
  onSaveItem,
  onDeleteItem,
  onAddMany,
  onLoadSample,
  onClearAll,
  onExport,
  onImport,
}: {
  items: WardrobeItem[]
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
              title="Thêm tủ đồ mẫu"
              desc="Thêm ~17 món mẫu (bỏ qua món mẫu đã có)."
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
      <div className="pt-6">
        <div className={cx(card, 'px-5 py-8 text-center')}>
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
            <IconHanger className="size-8" />
          </div>
          <h2 className="text-xl font-bold">Tủ đồ còn trống</h2>
          <p className="mx-auto mt-2 max-w-xs text-[15px] text-zinc-600 dark:text-zinc-400">
            Thêm vài món bạn hay mặc, hoặc dùng tủ đồ mẫu để thử ngay cách app phối đồ.
          </p>
          <div className="mt-6 space-y-2">
            <button type="button" className={cx(btn.base, btn.primary, 'w-full')} onClick={onLoadSample}>
              Dùng thử với tủ đồ mẫu
            </button>
            <button type="button" className={cx(btn.base, btn.secondary, 'w-full')} onClick={() => setDialog({ kind: 'item', item: null })}>
              <IconPlus className="size-5" />
              Thêm món đầu tiên
            </button>
            <button type="button" className={cx(btn.base, btn.secondary, 'w-full')} onClick={() => setDialog({ kind: 'quick' })}>
              <IconZap className="size-5" />
              Nhập nhanh nhiều món
            </button>
            <button type="button" className={cx(btn.base, btn.ghost, 'w-full text-sm')} onClick={() => fileRef.current?.click()}>
              <IconUpload className="size-5" />
              Nhập từ file sao lưu
            </button>
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
          Dữ liệu chỉ lưu trên máy bạn, không gửi đi đâu.
        </p>
        {fileInput}
        {dialogs}
      </div>
    )
  }

  return (
    <div>
      <div className="mb-3 flex gap-2">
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

      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Lọc theo loại">
        <Chip selected={filter === 'all'} onClick={() => setFilter('all')} className="shrink-0">
          Tất cả <span className="tabular-nums opacity-70">{items.length}</span>
        </Chip>
        {CATEGORIES.filter((c) => counts.get(c)).map((c) => (
          <Chip key={c} selected={filter === c} onClick={() => setFilter(c)} className="shrink-0">
            {CATEGORY_LABEL[c]} <span className="tabular-nums opacity-70">{counts.get(c)}</span>
          </Chip>
        ))}
      </div>

      <div className="space-y-5">
        {groups.map(({ cat, list }) => (
          <section key={cat} aria-labelledby={`grp-${cat}`}>
            <h2 id={`grp-${cat}`} className="mb-2 flex items-center gap-2 px-1 text-sm font-semibold text-zinc-500 dark:text-zinc-400">
              <span aria-hidden="true">{CATEGORY_EMOJI[cat]}</span>
              {CATEGORY_LABEL[cat]}
              <span className="font-normal">· {list.length}</span>
            </h2>
            <ul className={cx(card, 'divide-y divide-zinc-100 overflow-hidden dark:divide-zinc-800')}>
              {list.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="flex min-h-16 w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-zinc-50 active:bg-zinc-100 dark:hover:bg-zinc-800/60 dark:active:bg-zinc-800"
                    onClick={() => setDialog({ kind: 'item', item })}
                    aria-label={`Sửa ${item.name}`}
                  >
                    <Swatch color={item.color} className="size-9" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-medium">{item.name}</span>
                      <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {COLORS[item.color].label} · {item.styles.map((s) => STYLE_LABEL[s]).join(', ')} · {SEASON_LABEL[item.season]}
                      </span>
                    </span>
                    <IconChevron className="size-5 shrink-0 text-zinc-400" />
                  </button>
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
        'flex min-h-14 w-full items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-left transition hover:bg-zinc-50 disabled:opacity-45 dark:border-zinc-800 dark:bg-zinc-950/40 dark:hover:bg-zinc-800',
        danger && 'text-red-600 dark:text-red-400',
      )}
    >
      <span className="shrink-0">{icon}</span>
      <span>
        <span className="block text-[15px] font-semibold">{title}</span>
        <span className="block text-xs text-zinc-500 dark:text-zinc-400">{desc}</span>
      </span>
    </button>
  )
}
