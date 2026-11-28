import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { IconBack, IconHanger, IconHeart, IconInfo, IconSparkles } from './components/Icons'
import { GenderSheet } from './components/GenderSheet'
import { useToast } from './components/Toast'
import { cx, Wordmark } from './components/ui'
import { sampleFor } from './data/sample'
import { GENDER_EMOJI, GENDER_LABEL, itemKind, ruleEngine, type Gender, type Outfit, type WardrobeItem } from './engine'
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
import { applyTheme, THEME_NAME } from './lib/theme'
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
  // Lần đầu mở app (chưa chọn giới tính) → hiện màn chào để chọn Nữ / Nam / Tất cả.
  const [genderSheet, setGenderSheet] = useState<'welcome' | 'change' | null>(() => (loadPrefs().gender ? null : 'welcome'))
  const warnedStorage = useRef(false)
  const gender: Gender = prefs.gender ?? 'all'

  // Màu giao diện theo lựa chọn: Nữ = hồng, Nam = xanh dương, Tất cả = tím hồng.
  useEffect(() => applyTheme(prefs.gender), [prefs.gender])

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
    const fresh = sampleFor(gender).filter((s) => !ids.has(s.id))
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
      setResults(await ruleEngine.mix(items, { ...p, gender: p.gender ?? 'all', seed, avoid }))
    } finally {
      setBusy(false)
    }
  }

  function changePrefs(p: Prefs) {
    setPrefs(p)
    if (results) void mix(false, p) // đang xem kết quả → phối lại theo lựa chọn mới
  }

  function chooseGender(g: Gender) {
    const wasWelcome = genderSheet === 'welcome'
    setGenderSheet(null)
    changePrefs({ ...prefs, gender: g })
    notify(`${wasWelcome ? 'Đã chọn phối đồ cho' : 'Phối đồ cho'}: ${g === 'all' ? 'cả nam & nữ' : GENDER_LABEL[g]} · giao diện ${THEME_NAME[g].toLowerCase()}`)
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
      items: o.items.map((i) => ({
        id: i.id,
        name: i.name,
        category: i.category,
        color: i.color,
        kind: itemKind(i),
        ...(i.pattern && i.pattern !== 'solid' ? { pattern: i.pattern } : {}),
      })),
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
      <div className="aurora" aria-hidden="true" />
      <header className="sticky top-0 z-30 bg-paper/70 pt-[env(safe-area-inset-top)] backdrop-blur-xl dark:bg-night/70">
        <div className="mx-auto flex h-14 max-w-lg items-center gap-2.5 px-4">
          {route === 'gioi-thieu' ? (
            <>
              <button
                type="button"
                onClick={() => (window.history.length > 1 ? window.history.back() : go('tu-do'))}
                aria-label="Quay lại"
                className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-ink/5 dark:hover:bg-white/8"
              >
                <IconBack className="size-6" />
              </button>
              <h1 className="min-w-0 flex-1 truncate text-[17px] font-semibold">{TITLES[route]}</h1>
            </>
          ) : (
            <a href="#/phoi-do" className="flex min-w-0 flex-1 items-center gap-2.5" aria-label="Phối Đồ — trang phối đồ">
              <img src="/favicon.svg" alt="" className="size-9 rounded-[11px] shadow-md shadow-accent-700/25" width={36} height={36} />
              <Wordmark className="text-[24px] leading-none" />
            </a>
          )}
          {route !== 'gioi-thieu' && (
            <button
              type="button"
              onClick={() => setGenderSheet('change')}
              aria-label={`Phối đồ cho: ${gender === 'all' ? 'cả nam và nữ' : GENDER_LABEL[gender]}. Bấm để đổi`}
              className="flex min-h-9 items-center gap-1 rounded-full border border-accent-500/25 bg-accent-500/10 px-3 text-[13px] font-semibold text-accent-800 shadow-sm transition active:scale-95 dark:border-accent-400/25 dark:bg-accent-400/12 dark:text-accent-200"
            >
              {GENDER_EMOJI[gender] && <span aria-hidden="true">{GENDER_EMOJI[gender]}</span>}
              {gender === 'all' ? 'Tất cả' : GENDER_LABEL[gender]}
            </button>
          )}
          {route !== 'gioi-thieu' && (
            <a
              href="#/gioi-thieu"
              aria-label="Giới thiệu & Quyền riêng tư"
              className="-mr-1.5 flex size-11 items-center justify-center rounded-full text-ink/55 hover:bg-ink/5 dark:text-zinc-400 dark:hover:bg-white/8"
            >
              <IconInfo className="size-[22px]" />
            </a>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 pt-3 pb-[calc(8rem+env(safe-area-inset-bottom))]">
        {route === 'tu-do' && (
          <WardrobePage
            items={items}
            gender={gender}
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
            gender={gender}
            onChangeGender={() => setGenderSheet('change')}
            onPrefsChange={changePrefs}
            results={results}
            busy={busy}
            onMix={(reshuffle) => void mix(reshuffle)}
            favoriteSignatures={favoriteSignatures}
            onToggleFavorite={toggleFavorite}
            onShare={(o) =>
              void share({
                items: o.items.map((i) => ({ ...i, kind: itemKind(i) })),
                score: o.score.total,
                explanation: o.explanation,
                occasion: prefs.occasion,
                weather: prefs.weather,
              })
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

      {genderSheet && (
        <GenderSheet
          welcome={genderSheet === 'welcome'}
          value={prefs.gender}
          onChoose={chooseGender}
          onClose={() => {
            if (!prefs.gender) changePrefs({ ...prefs, gender: 'all' })
            setGenderSheet(null)
          }}
        />
      )}

      <nav aria-label="Điều hướng chính" className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-[calc(10px+env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto mx-auto grid h-[68px] max-w-md grid-cols-3 items-center rounded-[26px] border border-ink/8 bg-white/80 shadow-xl shadow-accent-950/10 backdrop-blur-xl dark:border-white/10 dark:bg-dusk/85 dark:shadow-black/40">
          <NavTab href="#/tu-do" active={route === 'tu-do'} label="Tủ đồ" badge={items.length || undefined}>
            <IconHanger className="size-6" />
          </NavTab>
          <a
            href="#/phoi-do"
            aria-current={route === 'phoi-do' ? 'page' : undefined}
            className="group mx-auto -mt-8 flex flex-col items-center gap-1"
          >
            <span
              className={cx(
                'bg-brand flex size-[60px] items-center justify-center rounded-full text-white shadow-lg shadow-accent-600/40 ring-[5px] ring-paper transition duration-200 group-active:scale-95 dark:ring-night',
                route === 'phoi-do' && 'shadow-accent-500/60',
              )}
            >
              <IconSparkles className="size-7" />
            </span>
            <span className={cx('text-[11px] font-semibold', route === 'phoi-do' ? 'text-brand' : 'text-ink/55 dark:text-zinc-400')}>Phối đồ</span>
          </a>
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
        'flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors',
        active ? 'text-accent-700 dark:text-accent-300' : 'text-ink/50 hover:text-ink/80 dark:text-zinc-400 dark:hover:text-zinc-200',
      )}
    >
      <span className="relative flex h-8 w-12 items-center justify-center">
        {children}
        {badge !== undefined && (
          <span className="absolute -top-0.5 right-0 min-w-[18px] rounded-full bg-ink px-1 text-center text-[10px] leading-[18px] font-bold text-white tabular-nums ring-2 ring-white dark:bg-white dark:text-ink dark:ring-dusk">
            {badge > 99 ? '99+' : badge}
          </span>
        )}
      </span>
      {label}
      <span className={cx('h-1 w-1 rounded-full transition', active ? 'bg-accent-600 dark:bg-accent-300' : 'bg-transparent')} aria-hidden="true" />
    </a>
  )
}
