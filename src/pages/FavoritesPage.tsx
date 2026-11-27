import type { CSSProperties } from 'react'
import { Garment } from '../components/Garment'
import { IconHeart, IconSparkles } from '../components/Icons'
import { OutfitCard } from '../components/OutfitCard'
import { btn, card, Credit, cx, PageTitle } from '../components/ui'
import { OCCASION_EMOJI, OCCASION_LABEL, WEATHER_LABEL } from '../engine'
import type { FavoriteOutfit } from '../lib/types'

export function FavoritesPage({
  favorites,
  onRemove,
  onShare,
  onGoMixer,
}: {
  favorites: FavoriteOutfit[]
  onRemove: (f: FavoriteOutfit) => void
  onShare: (f: FavoriteOutfit) => void
  onGoMixer: () => void
}) {
  if (favorites.length === 0) {
    return (
      <div>
        <PageTitle
          title={
            <>
              Bộ <span className="text-brand pr-1 italic">yêu thích</span>
            </>
          }
        />
        <div className={cx(card, 'animate-rise overflow-hidden text-center')}>
          <div className="relative h-[190px] bg-[radial-gradient(55%_70%_at_50%_45%,rgb(244_63_94/0.22),transparent),radial-gradient(50%_60%_at_20%_30%,rgb(167_139_250/0.25),transparent)]">
            <div className="absolute top-1/2 left-1/2 flex size-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-rose-500 shadow-xl shadow-rose-500/20 backdrop-blur dark:bg-white/10 dark:text-rose-300">
              <IconHeart className="size-11" filled />
            </div>
            <div className="animate-float absolute top-6 left-[14%]" style={{ '--tilt': '-12deg' } as CSSProperties}>
              <Garment category="dress" color="pink" name="đầm" className="size-16" />
            </div>
            <div className="animate-float absolute right-[14%] bottom-6" style={{ '--tilt': '10deg', animationDelay: '-2s' } as CSSProperties}>
              <Garment category="shoes" color="black" name="cao gót" className="size-14" />
            </div>
            <div className="animate-float absolute top-8 right-[16%]" style={{ '--tilt': '8deg', animationDelay: '-3.4s' } as CSSProperties}>
              <Garment category="accessory" color="black" name="kính" className="size-12" />
            </div>
          </div>
          <div className="px-5 pb-6">
            <h2 className="font-display text-2xl font-bold">Chưa có bộ nào được lưu</h2>
            <p className="mx-auto mt-2 max-w-xs text-[15px] leading-relaxed text-ink/65 dark:text-zinc-400">
              Ở tab Phối đồ, bấm <strong>♥ Lưu</strong> trên bộ bạn thích để xem lại ở đây bất cứ lúc nào.
            </p>
            <button type="button" className={cx(btn.base, btn.primary, 'shine mt-6 w-full')} onClick={onGoMixer}>
              <IconSparkles className="size-5" />
              Đi phối đồ
            </button>
          </div>
        </div>
        <Credit className="mt-8" />
      </div>
    )
  }

  const fmt = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric' })
  return (
    <div>
      <PageTitle
        eyebrow={`${favorites.length} bộ đã lưu · mới nhất trước`}
        title={
          <>
            Bộ <span className="text-brand pr-1 italic">yêu thích</span>
          </>
        }
      />
      <div className="space-y-4">
        {favorites.map((f, idx) => (
          <OutfitCard
            key={f.id}
            index={idx}
            items={f.items}
            score={f.score}
            explanation={f.explanation}
            tag={`${OCCASION_EMOJI[f.occasion]} ${OCCASION_LABEL[f.occasion]} · ${WEATHER_LABEL[f.weather]} · ${fmt.format(f.savedAt)}`}
            favorite
            onToggleFavorite={() => onRemove(f)}
            onShare={() => onShare(f)}
          />
        ))}
      </div>
      <Credit className="mt-8" />
    </div>
  )
}
