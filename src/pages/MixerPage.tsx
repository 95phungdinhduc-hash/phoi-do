import { useEffect, useRef } from 'react'
import { Garment } from '../components/Garment'
import { IconShuffle, IconSparkles } from '../components/Icons'
import { OutfitCard } from '../components/OutfitCard'
import { btn, card, Credit, cx, PageTitle, SectionTitle } from '../components/ui'
import {
  checkWardrobe,
  GENDER_EMOJI,
  GENDER_LABEL,
  OCCASION_EMOJI,
  OCCASION_LABEL,
  OCCASIONS,
  WEATHER_EMOJI,
  WEATHER_LABEL,
  WEATHERS,
  type Gender,
  type Outfit,
  type WardrobeItem,
} from '../engine'
import type { Prefs } from '../lib/types'

function greeting(): string {
  const h = new Date().getHours()
  if (h < 11) return 'Chào buổi sáng ☀️'
  if (h < 14) return 'Chào buổi trưa 🌤️'
  if (h < 18) return 'Chào buổi chiều 🌇'
  return 'Chào buổi tối 🌙'
}

export function MixerPage({
  items,
  prefs,
  gender,
  onChangeGender,
  onPrefsChange,
  results,
  busy,
  onMix,
  favoriteSignatures,
  onToggleFavorite,
  onShare,
  onGoWardrobe,
  onLoadSample,
}: {
  items: WardrobeItem[]
  prefs: Prefs
  gender: Gender
  onChangeGender: () => void
  onPrefsChange: (p: Prefs) => void
  results: Outfit[] | null
  busy: boolean
  onMix: (reshuffle: boolean) => void
  favoriteSignatures: Set<string>
  onToggleFavorite: (o: Outfit) => void
  onShare: (o: Outfit) => void
  onGoWardrobe: () => void
  onLoadSample: () => void
}) {
  const check = checkWardrobe(items, gender)
  const resultsRef = useRef<HTMLDivElement>(null)
  const scrollOnNext = useRef(false)

  useEffect(() => {
    if (results && scrollOnNext.current) {
      scrollOnNext.current = false
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [results])

  function mix(reshuffle: boolean) {
    scrollOnNext.current = true
    onMix(reshuffle)
  }

  return (
    <div>
      <PageTitle
        eyebrow={greeting()}
        title={
          <>
            Hôm nay <span className="text-brand pr-1 italic">mặc gì?</span>
          </>
        }
      >
        Chọn dịp và thời tiết — mình phối giúp bạn chỉ trong một chạm.
      </PageTitle>

      <button
        type="button"
        onClick={onChangeGender}
        className="animate-rise -mt-2 mb-4 ml-1 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-ink/10 bg-white/70 px-3.5 text-sm font-medium text-ink/75 shadow-sm transition active:scale-95 dark:border-white/10 dark:bg-white/6 dark:text-zinc-300"
      >
        Phối cho
        <strong className="text-ink dark:text-white">
          {GENDER_EMOJI[gender] && `${GENDER_EMOJI[gender]} `}
          {gender === 'all' ? 'cả nam & nữ' : GENDER_LABEL[gender]}
        </strong>
        <span className="text-fuchsia-600 dark:text-fuchsia-300">· Đổi</span>
      </button>

      <section className={cx(card, 'animate-rise p-4')} style={{ animationDelay: '60ms' }}>
        <SectionTitle>Bạn sắp đi đâu?</SectionTitle>
        <div className="grid grid-cols-3 gap-2">
          {OCCASIONS.map((o) => {
            const selected = prefs.occasion === o
            return (
              <button
                key={o}
                type="button"
                aria-pressed={selected}
                onClick={() => onPrefsChange({ ...prefs, occasion: o })}
                className={cx(
                  'flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-[20px] px-1 py-2 text-[14px] font-semibold transition duration-200 active:scale-[.96]',
                  selected
                    ? 'bg-brand text-white shadow-lg shadow-fuchsia-600/30'
                    : 'border border-ink/8 bg-white/70 text-ink/80 hover:bg-white dark:border-white/8 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10',
                )}
              >
                <span
                  className={cx(
                    'flex size-10 items-center justify-center rounded-full text-[22px] leading-none transition',
                    selected ? 'scale-110 bg-white/25' : 'bg-ink/[0.04] dark:bg-white/8',
                  )}
                  aria-hidden="true"
                >
                  {OCCASION_EMOJI[o]}
                </span>
                {OCCASION_LABEL[o]}
              </button>
            )
          })}
        </div>

        <div className="mt-5">
          <SectionTitle>Thời tiết hôm nay</SectionTitle>
          <div className="grid grid-cols-3 gap-1 rounded-[20px] bg-ink/[0.05] p-1 dark:bg-white/6" role="group" aria-label="Thời tiết">
            {WEATHERS.map((w) => {
              const selected = prefs.weather === w
              return (
                <button
                  key={w}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onPrefsChange({ ...prefs, weather: w })}
                  className={cx(
                    'flex min-h-11 items-center justify-center gap-1.5 rounded-2xl text-[15px] font-semibold transition duration-200',
                    selected ? 'bg-white text-ink shadow-md shadow-ink/10 dark:bg-white/15 dark:text-white' : 'text-ink/60 hover:text-ink dark:text-zinc-400 dark:hover:text-zinc-200',
                  )}
                >
                  <span aria-hidden="true">{WEATHER_EMOJI[w]}</span>
                  {WEATHER_LABEL[w]}
                </button>
              )
            })}
          </div>
        </div>

        {check.ok && (
          <button
            type="button"
            className={cx(btn.base, btn.primary, 'shine mt-5 min-h-14 w-full rounded-[20px] text-[17px]')}
            onClick={() => mix(false)}
            disabled={busy}
          >
            <IconSparkles className="size-5" />
            {busy ? 'Đang phối…' : 'Phối đồ ngay'}
          </button>
        )}
      </section>

      {!check.ok && (
        <section className={cx(card, 'animate-rise mt-4 overflow-hidden text-center')}>
          <div className="flex h-28 items-center justify-center gap-1 bg-[radial-gradient(60%_80%_at_50%_30%,rgb(251_191_36/0.25),transparent)]">
            <Garment category="top" color="pink" name="áo" className="size-16 -rotate-6" />
            <Garment category="bottom" color="denim" name="quần" className="size-16" />
            <Garment category="shoes" color="white" name="sneaker" className="size-14 rotate-6" />
          </div>
          <div className="px-5 pb-6">
            <h2 className="font-display text-2xl font-bold">{items.length === 0 ? 'Tủ đồ còn trống' : 'Chưa đủ đồ để phối'}</h2>
            <p className="mx-auto mt-1.5 max-w-xs text-[15px] text-ink/65 dark:text-zinc-400">
              Cần thêm ít nhất: {check.missing.join(' và ')}
              {gender !== 'all' && items.length > 0 && ` (đang phối cho ${GENDER_LABEL[gender]} — món chỉ dành cho ${gender === 'male' ? 'nữ' : 'nam'} được bỏ qua)`}.
            </p>
            <div className="mt-5 space-y-2">
              {items.length === 0 && (
                <button type="button" className={cx(btn.base, btn.primary, 'shine w-full')} onClick={onLoadSample}>
                  <IconSparkles className="size-5" />
                  Dùng thử với tủ đồ mẫu
                </button>
              )}
              <button type="button" className={cx(btn.base, items.length === 0 ? btn.secondary : btn.primary, 'w-full')} onClick={onGoWardrobe}>
                Đến Tủ đồ
              </button>
            </div>
          </div>
        </section>
      )}

      {check.ok && results && (
        <div ref={resultsRef} className="mt-7 scroll-mt-20 space-y-4">
          {results.length === 0 ? (
            <p className={cx(card, 'p-5 text-center text-[15px] text-ink/65 dark:text-zinc-400')}>
              Chưa tìm được bộ nào phù hợp. Thử đổi dịp/thời tiết hoặc thêm đồ vào tủ nhé.
            </p>
          ) : (
            <>
              <div className="flex items-end justify-between gap-3 px-1">
                <div>
                  <p className="text-sm text-ink/55 dark:text-zinc-400">
                    {OCCASION_EMOJI[prefs.occasion]} {OCCASION_LABEL[prefs.occasion]} · {WEATHER_EMOJI[prefs.weather]} {WEATHER_LABEL[prefs.weather]}
                  </p>
                  <h2 className="font-display text-[26px] leading-tight font-bold">
                    {results.length} bộ <span className="text-brand pr-0.5 italic">cho bạn</span>
                  </h2>
                </div>
                <button type="button" className={cx(btn.base, btn.secondary, 'min-h-10 shrink-0 rounded-full px-3.5 text-sm')} onClick={() => mix(true)} disabled={busy}>
                  <IconShuffle className="size-4" />
                  Phối lại
                </button>
              </div>
              {results.map((o, idx) => (
                <OutfitCard
                  key={o.signature}
                  index={idx}
                  tag={idx === 0 ? '👑 Hợp nhất' : `Bộ ${idx + 1}`}
                  items={o.items}
                  score={o.score.total}
                  explanation={o.explanation}
                  favorite={favoriteSignatures.has(o.signature)}
                  onToggleFavorite={() => onToggleFavorite(o)}
                  onShare={() => onShare(o)}
                />
              ))}
              <button type="button" className={cx(btn.base, btn.secondary, 'min-h-12 w-full')} onClick={() => mix(true)} disabled={busy}>
                <IconShuffle className="size-5" />
                Phối lại ra bộ khác
              </button>
            </>
          )}
        </div>
      )}

      {check.ok && !results && (
        <p className="mt-5 px-6 text-center text-sm leading-relaxed text-ink/55 dark:text-zinc-400">
          App sẽ gợi ý nhiều bộ từ <strong className="text-ink/80 dark:text-zinc-200">{items.length} món</strong> trong tủ của bạn, chấm điểm theo màu sắc, dịp và thời tiết.
        </p>
      )}

      <Credit className="mt-8" />
    </div>
  )
}
