import { useEffect, useRef } from 'react'
import { IconHanger, IconShuffle, IconSparkles } from '../components/Icons'
import { OutfitCard } from '../components/OutfitCard'
import { btn, card, Chip, cx, SectionTitle } from '../components/ui'
import {
  checkWardrobe,
  OCCASION_EMOJI,
  OCCASION_LABEL,
  OCCASIONS,
  WEATHER_EMOJI,
  WEATHER_LABEL,
  WEATHERS,
  type Outfit,
  type WardrobeItem,
} from '../engine'
import type { Prefs } from '../lib/types'

export function MixerPage({
  items,
  prefs,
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
  const check = checkWardrobe(items)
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
    <div className="space-y-5">
      <section className={cx(card, 'p-4')}>
        <SectionTitle>Bạn sắp đi đâu?</SectionTitle>
        <div className="grid grid-cols-3 gap-2">
          {OCCASIONS.map((o) => (
            <Chip
              key={o}
              selected={prefs.occasion === o}
              onClick={() => onPrefsChange({ ...prefs, occasion: o })}
              className="flex-col gap-0.5 rounded-2xl! px-1! py-2 text-sm"
            >
              <span className="text-xl leading-none" aria-hidden="true">
                {OCCASION_EMOJI[o]}
              </span>
              {OCCASION_LABEL[o]}
            </Chip>
          ))}
        </div>

        <div className="mt-4">
          <SectionTitle>Thời tiết hôm nay</SectionTitle>
          <div className="grid grid-cols-3 gap-2">
            {WEATHERS.map((w) => (
              <Chip
                key={w}
                selected={prefs.weather === w}
                onClick={() => onPrefsChange({ ...prefs, weather: w })}
                className="rounded-2xl! px-2!"
              >
                <span aria-hidden="true">{WEATHER_EMOJI[w]}</span>
                {WEATHER_LABEL[w]}
              </Chip>
            ))}
          </div>
        </div>

        {check.ok && (
          <button
            type="button"
            className={cx(btn.base, btn.primary, 'mt-5 min-h-14 w-full text-base')}
            onClick={() => mix(false)}
            disabled={busy}
          >
            <IconSparkles className="size-5" />
            {busy ? 'Đang phối…' : 'Phối đồ'}
          </button>
        )}
      </section>

      {!check.ok && (
        <section className={cx(card, 'px-5 py-6 text-center')}>
          <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <IconHanger className="size-7" />
          </div>
          <h2 className="text-lg font-bold">{items.length === 0 ? 'Tủ đồ còn trống' : 'Chưa đủ đồ để phối'}</h2>
          <p className="mx-auto mt-1 max-w-xs text-[15px] text-zinc-600 dark:text-zinc-400">
            Cần thêm ít nhất: {check.missing.join(' và ')}.
          </p>
          <div className="mt-5 space-y-2">
            <button type="button" className={cx(btn.base, btn.primary, 'w-full')} onClick={onGoWardrobe}>
              Đến Tủ đồ
            </button>
            {items.length === 0 && (
              <button type="button" className={cx(btn.base, btn.secondary, 'w-full')} onClick={onLoadSample}>
                Dùng thử với tủ đồ mẫu
              </button>
            )}
          </div>
        </section>
      )}

      {check.ok && results && (
        <div ref={resultsRef} className="scroll-mt-20 space-y-4">
          {results.length === 0 ? (
            <p className={cx(card, 'p-5 text-center text-[15px] text-zinc-600 dark:text-zinc-400')}>
              Chưa tìm được bộ nào phù hợp. Thử đổi dịp/thời tiết hoặc thêm đồ vào tủ nhé.
            </p>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2 px-1">
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  <strong className="text-zinc-900 dark:text-zinc-100">{results.length} bộ gợi ý</strong> · điểm cao trước
                </p>
                <button type="button" className={cx(btn.base, btn.secondary, 'min-h-10 rounded-xl px-3 text-sm')} onClick={() => mix(true)} disabled={busy}>
                  <IconShuffle className="size-4" />
                  Phối lại
                </button>
              </div>
              {results.map((o, idx) => (
                <OutfitCard
                  key={o.signature}
                  tag={`Bộ ${idx + 1}`}
                  items={o.items}
                  score={o.score.total}
                  explanation={o.explanation}
                  favorite={favoriteSignatures.has(o.signature)}
                  onToggleFavorite={() => onToggleFavorite(o)}
                  onShare={() => onShare(o)}
                />
              ))}
              <button type="button" className={cx(btn.base, btn.secondary, 'w-full')} onClick={() => mix(true)} disabled={busy}>
                <IconShuffle className="size-5" />
                Phối lại ra bộ khác
              </button>
            </>
          )}
        </div>
      )}

      {check.ok && !results && (
        <p className="px-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Chọn dịp và thời tiết rồi bấm <strong>Phối đồ</strong>. App sẽ gợi ý nhiều bộ từ {items.length} món trong tủ của bạn.
        </p>
      )}
    </div>
  )
}
