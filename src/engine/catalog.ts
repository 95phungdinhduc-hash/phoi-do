/**
 * Danh mục cố định của app: loại đồ, phong cách, mùa, dịp, thời tiết.
 * Mã (id) bằng tiếng Anh để lưu trữ ổn định; nhãn hiển thị bằng tiếng Việt.
 */

export const CATEGORIES = ['top', 'outerwear', 'bottom', 'dress', 'shoes', 'bag', 'jewelry', 'accessory'] as const
export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_LABEL: Record<Category, string> = {
  top: 'Áo',
  outerwear: 'Áo khoác',
  bottom: 'Quần',
  dress: 'Váy/Đầm',
  shoes: 'Giày',
  bag: 'Túi',
  jewelry: 'Trang sức',
  accessory: 'Phụ kiện',
}

export const CATEGORY_EMOJI: Record<Category, string> = {
  top: '👕',
  outerwear: '🧥',
  bottom: '👖',
  dress: '👗',
  shoes: '👟',
  bag: '👜',
  jewelry: '💍',
  accessory: '🕶️',
}

export const STYLES = ['basic', 'office', 'street', 'sport', 'elegant', 'cute'] as const
export type Style = (typeof STYLES)[number]

export const STYLE_LABEL: Record<Style, string> = {
  basic: 'Basic',
  office: 'Công sở',
  street: 'Đường phố',
  sport: 'Thể thao',
  elegant: 'Thanh lịch',
  cute: 'Dễ thương',
}

export const SEASONS = ['hot', 'cool', 'cold', 'all'] as const
export type Season = (typeof SEASONS)[number]

export const SEASON_LABEL: Record<Season, string> = {
  hot: 'Nóng',
  cool: 'Mát',
  cold: 'Lạnh',
  all: 'Mọi mùa',
}

export const OCCASIONS = ['work', 'casual', 'date', 'party', 'sport', 'home'] as const
export type Occasion = (typeof OCCASIONS)[number]

export const OCCASION_LABEL: Record<Occasion, string> = {
  work: 'Đi làm',
  casual: 'Đi chơi',
  date: 'Hẹn hò',
  party: 'Đi tiệc',
  sport: 'Thể thao',
  home: 'Ở nhà',
}

export const OCCASION_EMOJI: Record<Occasion, string> = {
  work: '💼',
  casual: '🎡',
  date: '💕',
  party: '🥂',
  sport: '🏃',
  home: '🏠',
}

export const WEATHERS = ['hot', 'cool', 'cold'] as const
export type Weather = (typeof WEATHERS)[number]

export const WEATHER_LABEL: Record<Weather, string> = {
  hot: 'Nóng',
  cool: 'Mát',
  cold: 'Lạnh',
}

export const WEATHER_EMOJI: Record<Weather, string> = {
  hot: '☀️',
  cool: '🍃',
  cold: '❄️',
}

export const isCategory = (v: unknown): v is Category => CATEGORIES.includes(v as Category)
export const isStyle = (v: unknown): v is Style => STYLES.includes(v as Style)
export const isSeason = (v: unknown): v is Season => SEASONS.includes(v as Season)
export const isOccasion = (v: unknown): v is Occasion => OCCASIONS.includes(v as Occasion)
export const isWeather = (v: unknown): v is Weather => WEATHERS.includes(v as Weather)
