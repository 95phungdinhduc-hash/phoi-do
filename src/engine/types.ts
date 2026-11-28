import type { Category, Occasion, Season, Style, Weather } from './catalog'
import type { ColorId } from './colors'
import type { Gender, KindId, Pattern } from './kinds'

/** Một món đồ trong tủ. */
export interface WardrobeItem {
  id: string
  name: string
  category: Category
  color: ColorId
  styles: Style[]
  season: Season
  createdAt: number
  /** Kiểu dáng chi tiết (áo polo, quần ống rộng…). Thiếu thì đoán từ tên. */
  kind?: KindId
  /** Hoạ tiết. Thiếu = trơn. */
  pattern?: Pattern
}

/** Các vị trí trong một bộ đồ. Bộ hợp lệ: (top + bottom) hoặc dress, cộng shoes. */
export interface OutfitParts {
  outerwear?: WardrobeItem
  top?: WardrobeItem
  bottom?: WardrobeItem
  dress?: WardrobeItem
  shoes?: WardrobeItem
  bag?: WardrobeItem
  jewelry?: WardrobeItem
  accessory?: WardrobeItem
}

export interface ScoreBreakdown {
  /** Điểm tổng 0–100. */
  total: number
  /** Điểm phối màu 0–100. */
  color: number
  /** Điểm hợp dịp (phong cách) 0–100. */
  style: number
  /** Điểm hợp thời tiết 0–100. */
  weather: number
}

export interface Outfit {
  /** Chữ ký duy nhất của bộ (ghép id các món đã sắp xếp). */
  signature: string
  /** Các món theo thứ tự hiển thị: áo khoác, áo, quần/váy, giày, túi, trang sức, phụ kiện. */
  items: WardrobeItem[]
  score: ScoreBreakdown
  /** Một câu giải thích ngắn vì sao bộ này hợp. */
  explanation: string
}

export interface MixRequest {
  occasion: Occasion
  weather: Weather
  /** Số bộ muốn nhận (mặc định 6). */
  count?: number
  /** Hạt giống ngẫu nhiên — cùng seed cho cùng kết quả. "Phối lại" = đổi seed. */
  seed?: number
  /** Chữ ký các bộ vừa hiện — "Phối lại" sẽ hạn chế lặp lại chúng. */
  avoid?: string[]
  /** Phối cho Nam/Nữ: bỏ qua các kiểu đồ chỉ dành cho giới tính kia. "all"/không có = dùng mọi món. */
  gender?: Gender | null
}
