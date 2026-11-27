import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { IconBack, IconHanger, IconHeart, IconInfo, IconSparkles } from './components/Icons'
import { useToast } from './components/Toast'
import { cx } from './components/ui'
import { sampleWardrobe } from './data/sample'
import { ruleEngine, type Outfit, type WardrobeItem } from './engine'
import { downloadBackup, type BackupData } from './lib/backup'
import { outfitShareText, shareText, type ShareableOutfit } from './lib/share'
import {
  loadFavorites,
  loadItems,
  loadPrefs,
  newId,
  saveFavorites,
  saveItems,
  savePrefs,
} from './lib/storage'
import type { FavoriteOutfit, Prefs } from './lib/types'
import { AboutPage } from './pages/AboutPage'
import { FavoritesPage } from './pages/FavoritesPage'
import { MixerPage } from './pages/MixerPage'
import { WardrobePage, type ImportMode } from './pages/WardrobePage'

const ROUTES = ['tu-do', 'phoi-do', 'yeu-thich', 'gioi-thieu'] as const
type Route = (typeof ROUTES)[number]

const TITLES: Record<Route, string> = {
  'tu-do': 'Tủ đồ của bạn',
  'phoi-do': 'Phối đồ',
  'yeu-thich': 'Bộ yêu thích',
  'gioi-thieu': 'Giới thiệu & Quyền riêng tư',
}

function readRoute(): Route {
  const h = window.location.hash.replace(/^#\/?/, '')
  return (ROUTES as readonly string[]).includes(h) ? (h as Route) : 'tu-do'
}

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
}

export default function App() {
  const notify = useToast()
  const [route, setRoute] = useState<Route>(readRoute)
  const [items, setItems] = useState<WardrobeItem[]>(loadItems)
  const [favorites, setFavorites] = useState<FavoriteOutfit[]>(loadFavorites)
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs)
  const [results, setResults] = useState<Outfit[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null)
  const warnedStorage = useRef(false)

  // ----- Điều hướng bằng hash (#/tu-do …) để nút Back của điện thoại hoạt động
  useEffect(() => {
    const onHash = () => {
      setRoute(readRoute())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const go = useCallback((r: Route) => {
    window.location.hash = `/${r}`
  }, [])

  // ----- Lưu vào localStorage mỗi khi dữ liệu đổi
  const warnIfFailed = useCallback(
    (ok: boolean) => {
      if (!ok && !warnedStorage.current) {
        warnedStorage.current = true
        notify('Trình duyệt không cho lưu dữ liệu (chế độ ẩn danh?). Hãy xuất file sao lưu.')
      }
    },
    [notify],
  )
  useEffect(() => warnIfFailed(saveItems(items)), [items, warnIfFailed])
  useEffect(() => warnIfFailed(saveFavorites(favorites)), [favorites, warnIfFailed])
  useEffect(() => {
    savePrefs(prefs)
  }, [prefs])

  // ----- Nút "Cài ứng dụng" trên Android/Chrome
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setInstallEvent(e as InstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  // ----- Tủ đồ
  const changeItems = (updater: (cur: WardrobeItem[]) => WardrobeItem[]) => {
    setItems(updater)
    setResults(null) // tủ đồ đổi thì kết quả cũ không còn đúng
  }

  function loadSample() {
    const ids = new Set(items.map((i) => i.id))
    const fresh = sampleWardrobe().filter((s) => !ids.has(s.id))
    if (fresh.length === 0) {
      notify('Tủ đồ mẫu đã có sẵn')
      return
    }
    changeItems((cur) => [...cur, ...fresh.filter((f) => !cur.some((c) => c.id === f.id))])
    notify(`Đã thêm ${fresh.length} món mẫu — thử tab Phối đồ nhé!`)
  }

  function deleteItem(id: string) {
    const removed = items.find((i) => i.id === id)
    changeItems((cur) => cur.filter((i) => i.id !== id))
    if (removed) {
      notify(`Đã xoá “${removed.name}”`, {
        label: 'Hoàn tác',
        run: () => changeItems((cur) => (cur.some((i) => i.id === id) ? cur : [...cur, removed])),
      })
    }
  }

  function importBackup(data: BackupData, mode: ImportMode) {
    if (mode === 'replace') {
      changeItems(() => data.items)
      setFavorites(data.favorites)
      notify(`Đã thay thế bằng ${data.items.length} món từ file`)
      return
    }
    const itemIds = new Set(items.map((i) => i.id))
    const newItems = data.items.filter((i) => !itemIds.has(i.id))
    const favSigs = new Set(favorites.map((f) => f.signature))
    const newFavs = data.favorites.filter((f) => !favSigs.has(f.signature))
    changeItems((cur) => [...cur, ...newItems])
    setFavorites((cur) => [...newFavs, ...cur])
    notify(`Đã gộp ${newItems.length} món mới${newFavs.length ? ` và ${newFavs.length} bộ yêu thích` : ''}`)
  }

  const exportBackup = () => {
    try {
      downloadBackup({ items, favorites })
      notify('Đã tải file sao lưu')
    } catch {
      notify('Không tạo được file sao lưu trên trình duyệt này')
    }
  }

  // ----- Phối đồ
  async function mix(reshuffle: boolean, p: Prefs = prefs) {
    setBusy(true)
    try {
      const seed = Math.floor(Math.random() * 2 ** 31)
      const avoid = reshuffle && results ? results.map((o) => o.signature) : undefined
      setResults(await ruleEngine.mix(items, { ...p, seed, avoid }))
    } finally {
      setBusy(false)
    }
  }

  function changePrefs(p: Prefs) {
    setPrefs(p)
    if (results) void mix(false, p) // đang xem kết quả → phối lại theo lựa chọn mới
  }

  // ----- Yêu thích & chia sẻ
  const favoriteSignatures = useMemo(() => new Set(favorites.map((f) => f.signature)), [favorites])

  function toggleFavorite(o: Outfit) {
    const existing = favorites.find((f) => f.signature === o.signature)
    if (existing) {
      setFavorites((cur) => cur.filter((f) => f.id !== existing.id))
      notify('Đã bỏ khỏi Yêu thích')
      return
    }
    const fav: FavoriteOutfit = {
      id: newId(),
      signature: o.signature,
      savedAt: Date.now(),
      occasion: prefs.occasion,
      weather: prefs.weather,
      score: o.score.total,
      explanation: o.explanation,
      items: o.items.map(({ id, name, category, color }) => ({ id, name, category, color })),
    }
    setFavorites((cur) => [fav, ...cur])
    notify('Đã lưu vào Yêu thích ♥')
  }

  function removeFavorite(f: FavoriteOutfit) {
    setFavorites((cur) => cur.filter((x) => x.id !== f.id))
    notify('Đã bỏ khỏi Yêu thích', {
      label: 'Hoàn tác',
      run: () => setFavorites((cur) => (cur.some((x) => x.id === f.id) ? cur : [f, ...cur].sort((a, b) => b.savedAt - a.savedAt))),
    })
  }

  async function share(o: ShareableOutfit) {
    const result = await shareText('Bộ phối đồ của mình', outfitShareText(o))
    if (result === 'copied') notify('Đã sao chép — dán vào tin nhắn để gửi nhé')
    else if (result === 'failed') notify('Máy không hỗ trợ chia sẻ hay sao chép')
  }

  async function install() {
    if (!installEvent) return
    await installEvent.prompt()
    setInstallEvent(null)
  }

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-zinc-200/70 bg-zinc-50/85 pt-[env(safe-area-inset-top)] backdrop-blur-md dark:border-zinc-800/70 dark:bg-zinc-950/85">
        <div className="mx-auto flex h-14 max-w-lg items-center gap-2 px-4">
          {route === 'gioi-thieu' ? (
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? window.history.back() : go('tu-do'))}
              aria-label="Quay lại"
              className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
            >
              <IconBack className="size-6" />
            </button>
          ) : (
            <img src="/favicon.svg" alt="" className="size-8 rounded-[9px]" width={32} height={32} />
          )}
          <h1 className="min-w-0 flex-1 truncate text-lg font-bold">{TITLES[route]}</h1>
          {route !== 'gioi-thieu' && (
            <a
              href="#/gioi-thieu"
              aria-label="Giới thiệu & Quyền riêng tư"
              className="-mr-2 flex size-11 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              <IconInfo className="size-6" />
            </a>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 pt-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
        {route === 'tu-do' && (
          <WardrobePage
            items={items}
            onSaveItem={(item) =>
              changeItems((cur) => (cur.some((i) => i.id === item.id) ? cur.map((i) => (i.id === item.id ? item : i)) : [...cur, item]))
            }
            onDeleteItem={deleteItem}
            onAddMany={(list) => changeItems((cur) => [...cur, ...list])}
            onLoadSample={loadSample}
            onClearAll={() => {
              changeItems(() => [])
              notify('Đã xoá toàn bộ tủ đồ')
            }}
            onExport={exportBackup}
            onImport={importBackup}
          />
        )}
        {route === 'phoi-do' && (
          <MixerPage
            items={items}
            prefs={prefs}
            onPrefsChange={changePrefs}
            results={results}
            busy={busy}
            onMix={(reshuffle) => void mix(reshuffle)}
            favoriteSignatures={favoriteSignatures}
            onToggleFavorite={toggleFavorite}
            onShare={(o) =>
              void share({ items: o.items, score: o.score.total, explanation: o.explanation, ...prefs })
            }
            onGoWardrobe={() => go('tu-do')}
            onLoadSample={loadSample}
          />
        )}
        {route === 'yeu-thich' && (
          <FavoritesPage favorites={favorites} onRemove={removeFavorite} onShare={(f) => void share(f)} onGoMixer={() => go('phoi-do')} />
        )}
        {route === 'gioi-thieu' && (
          <AboutPage canInstall={!!installEvent} onInstall={() => void install()} itemCount={items.length} onExport={exportBackup} />
        )}
      </main>

      <nav
        aria-label="Điều hướng chính"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-200/80 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90"
      >
        <div className="mx-auto grid max-w-lg grid-cols-3">
          <NavTab href="#/tu-do" active={route === 'tu-do'} label="Tủ đồ" badge={items.length || undefined}>
            <IconHanger className="size-6" />
          </NavTab>
          <NavTab href="#/phoi-do" active={route === 'phoi-do'} label="Phối đồ">
            <IconSparkles className="size-6" />
          </NavTab>
          <NavTab href="#/yeu-thich" active={route === 'yeu-thich'} label="Yêu thích" badge={favorites.length || undefined}>
            <IconHeart className="size-6" filled={route === 'yeu-thich'} />
          </NavTab>
        </div>
      </nav>
    </div>
  )
}

function NavTab({
  href,
  active,
  label,
  badge,
  children,
}: {
  href: string
  active: boolean
  label: string
  badge?: number
  children: ReactNode
}) {
  return (
    <a
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cx(
        'flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors',
        active ? 'text-violet-700 dark:text-violet-300' : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200',
      )}
    >
      <span className={cx('relative flex h-8 w-14 items-center justify-center rounded-full transition-colors', active && 'bg-violet-100 dark:bg-violet-500/20')}>
        {children}
        {badge !== undefined && (
          <span className="absolute -top-1 right-0 min-w-5 rounded-full bg-zinc-800 px-1.5 text-center text-[10px] leading-5 font-bold text-white tabular-nums dark:bg-zinc-200 dark:text-zinc-900">
            {badge > 99 ? '99+' : badge}
          </span>
        )}
      </span>
      {label}
    </a>
  )
}
