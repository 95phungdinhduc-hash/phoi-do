import { IconHeart } from '../components/Icons'
import { OutfitCard } from '../components/OutfitCard'
import { btn, card, cx } from '../components/ui'
import { OCCASION_LABEL, WEATHER_LABEL } from '../engine'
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
      <div className={cx(card, 'mt-6 px-5 py-8 text-center')}>
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
          <IconHeart className="size-8" />
        </div>
        <h2 className="text-xl font-bold">Chưa có bộ yêu thích</h2>
        <p className="mx-auto mt-2 max-w-xs text-[15px] text-zinc-600 dark:text-zinc-400">
          Ở tab Phối đồ, bấm <strong>♥ Lưu</strong> trên bộ bạn thích để xem lại ở đây.
        </p>
        <button type="button" className={cx(btn.base, btn.primary, 'mt-6 w-full')} onClick={onGoMixer}>
          Đi phối đồ
        </button>
      </div>
    )
  }

  const fmt = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric' })
  return (
    <div className="space-y-4">
      <p className="px-1 text-sm text-zinc-600 dark:text-zinc-400">
        <strong className="text-zinc-900 dark:text-zinc-100">{favorites.length} bộ</strong> đã lưu · mới nhất trước
      </p>
      {favorites.map((f) => (
        <OutfitCard
          key={f.id}
          items={f.items}
          score={f.score}
          explanation={f.explanation}
          tag={`${OCCASION_LABEL[f.occasion]} · ${WEATHER_LABEL[f.weather]} · ${fmt.format(f.savedAt)}`}
          favorite
          onToggleFavorite={() => onRemove(f)}
          onShare={() => onShare(f)}
        />
      ))}
    </div>
  )
}
