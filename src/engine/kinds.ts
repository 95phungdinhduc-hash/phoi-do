/**
 * Kiểu dáng chi tiết của từng loại đồ (áo thun, croptop, quần ống rộng, bốt cao cổ…),
 * hoạ tiết (kẻ sọc, caro, hoa…) và lựa chọn giới tính.
 *
 * Mỗi kiểu có: nhãn tiếng Việt, giới tính hay mặc (f = nữ, m = nam, u = ai cũng mặc),
 * từ khoá để tự đoán từ tên, và phong cách/mùa gợi ý.
 */
import type { Category, Season, Style } from './catalog'
import { makeContains, tokenize } from './text'

// ---------------------------------------------------------------- Giới tính

export const GENDERS = ['female', 'male', 'all'] as const
export type Gender = (typeof GENDERS)[number]
export const GENDER_LABEL: Record<Gender, string> = { female: 'Nữ', male: 'Nam', all: 'Tất cả' }
/** Biểu tượng cạnh nhãn giới tính ("Tất cả" không dùng biểu tượng). */
export const GENDER_EMOJI: Record<Gender, string> = { female: '👩', male: '👨', all: '' }
export const isGender = (v: unknown): v is Gender => GENDERS.includes(v as Gender)

/** Giới tính hay mặc một kiểu đồ: f = nữ, m = nam, u = ai cũng mặc. */
export type KindGender = 'f' | 'm' | 'u'

// ---------------------------------------------------------------- Kiểu dáng

interface KindDef {
  id: string
  category: Category
  label: string
  gender: KindGender
  /** Từ khoá trong tên (có dấu; gõ không dấu vẫn khớp). Kiểu đứng trước được ưu tiên. */
  keys: readonly string[]
  /** Chỉ khớp khi tên cũng chứa một trong các từ này (ví dụ các kiểu chân váy cần chữ "váy"). */
  requires?: readonly string[]
  /** Bỏ qua kiểu này nếu tên chứa một trong các từ này (ví dụ vòng tay: bỏ qua khi tên có chữ "cổ"). */
  excludes?: readonly string[]
  styles: readonly Style[]
  season?: Season
}

const SKIRT = ['váy', 'skirt'] as const
/** Từ chỉ bông tai / dây chuyền / nhẫn — dùng cho các kiểu trang sức con. */
const EAR = ['bông tai', 'khuyên tai', 'hoa tai', 'khuyên', 'earring', 'earrings'] as const
const NECK = ['dây chuyền', 'vòng cổ', 'chuỗi', 'necklace', 'mặt dây', 'dây cổ'] as const
const RING = ['nhẫn', 'ring'] as const
/** Tên có các từ này thì không phải vòng tay. */
const NOT_WRIST = ['cổ', 'dây chuyền', 'necklace', 'mặt dây', 'tai', 'chân', 'nhẫn', 'ring', 'khuyên'] as const

export const KINDS = [
  // ----- Áo (thứ tự = độ ưu tiên khi đoán; kiểu cuối là mặc định)
  { id: 'corset', category: 'top', label: 'Áo corset', gender: 'f', keys: ['corset', 'áo nịt', 'nịt bụng'], styles: ['elegant', 'street'] },
  { id: 'tube', category: 'top', label: 'Áo quây / cúp ngực', gender: 'f', keys: ['quây', 'cúp ngực', 'tube', 'áo ống', 'không dây'], season: 'hot', styles: ['cute', 'street'] },
  { id: 'halter', category: 'top', label: 'Áo cổ yếm', gender: 'f', keys: ['cổ yếm', 'yếm cổ', 'halter'], season: 'hot', styles: ['cute', 'elegant'] },
  { id: 'bodysuit', category: 'top', label: 'Áo bodysuit', gender: 'f', keys: ['bodysuit', 'body suit', 'áo body'], styles: ['elegant', 'street'] },
  { id: 'peplum', category: 'top', label: 'Áo peplum', gender: 'f', keys: ['peplum', 'bèo eo', 'chân bèo'], styles: ['elegant', 'office', 'cute'] },
  { id: 'babytee', category: 'top', label: 'Áo baby tee', gender: 'f', keys: ['baby tee', 'babytee', 'thun ôm ngắn'], season: 'hot', styles: ['cute', 'street'] },
  { id: 'crop', category: 'top', label: 'Croptop', gender: 'f', keys: ['croptop', 'crop top', 'crop', 'áo lửng'], styles: ['cute', 'street'], season: 'hot' },
  { id: 'camisole', category: 'top', label: 'Áo hai dây', gender: 'f', keys: ['hai dây', '2 dây', 'camisole', 'áo dây'], styles: ['cute', 'elegant'], season: 'hot' },
  { id: 'offshoulder', category: 'top', label: 'Áo trễ vai', gender: 'f', keys: ['trễ vai', 'lệch vai', 'hở vai', 'off shoulder'], styles: ['cute', 'elegant'], season: 'hot' },
  { id: 'tank', category: 'top', label: 'Áo ba lỗ', gender: 'u', keys: ['ba lỗ', 'tank top', 'tanktop', 'sát nách'], styles: ['sport', 'basic'], season: 'hot' },
  { id: 'turtleneck', category: 'top', label: 'Áo cổ lọ', gender: 'u', keys: ['cổ lọ', 'cổ cao', 'turtleneck'], styles: ['elegant', 'basic'], season: 'cool' },
  { id: 'polo', category: 'top', label: 'Áo polo', gender: 'u', keys: ['polo'], styles: ['basic', 'office', 'sport'] },
  { id: 'blouse', category: 'top', label: 'Áo kiểu / blouse', gender: 'f', keys: ['blouse', 'áo kiểu', 'bèo', 'tay phồng', 'tay bồng', 'voan'], styles: ['elegant', 'office', 'cute'] },
  { id: 'cuban', category: 'top', label: 'Sơ mi cổ Cuba / hawaii', gender: 'u', keys: ['cổ cuba', 'cuba', 'hawaii', 'đi biển', 'cổ vest'], season: 'hot', styles: ['street', 'basic'] },
  { id: 'shirt-oversize', category: 'top', label: 'Sơ mi oversize', gender: 'u', keys: ['oversize', 'form rộng', 'rộng'], requires: ['sơ mi', 'shirt', 'sơmi'], styles: ['street', 'basic'] },
  { id: 'shirt-short', category: 'top', label: 'Sơ mi ngắn tay', gender: 'u', keys: ['sơ mi ngắn tay', 'sơ mi cộc tay', 'sơ mi tay ngắn', 'sơ mi tay cộc', 'sơ mi cộc'], styles: ['basic', 'office'], season: 'hot' },
  { id: 'shirt', category: 'top', label: 'Sơ mi dài tay', gender: 'u', keys: ['sơ mi', 'sơmi', 'shirt'], styles: ['office', 'basic'] },
  { id: 'sporttop', category: 'top', label: 'Áo thể thao', gender: 'u', keys: ['thể thao', 'bóng đá', 'jersey', 'gym', 'tập', 'chạy bộ'], styles: ['sport'] },
  { id: 'sweatshirt', category: 'top', label: 'Áo nỉ', gender: 'u', keys: ['nỉ', 'sweatshirt'], styles: ['street', 'basic'], season: 'cool' },
  { id: 'sweater-vest', category: 'top', label: 'Áo len gile', gender: 'u', keys: ['len gile', 'gile len', 'sweater vest', 'len không tay', 'len ghi lê'], season: 'cool', styles: ['office', 'cute'] },
  { id: 'vneck', category: 'top', label: 'Áo len cổ V', gender: 'u', keys: ['cổ v', 'cổ tim', 'v neck', 'vneck'], season: 'cool', styles: ['office', 'basic'] },
  { id: 'sweater', category: 'top', label: 'Áo len', gender: 'u', keys: ['len', 'sweater', 'dệt kim'], styles: ['basic', 'cute'], season: 'cool' },
  { id: 'longsleeve', category: 'top', label: 'Áo thun dài tay', gender: 'u', keys: ['dài tay', 'long sleeve', 'tay dài'], season: 'cool', styles: ['basic', 'street'] },
  { id: 'henley', category: 'top', label: 'Áo cổ trụ / henley', gender: 'u', keys: ['cổ trụ', 'henley', 'cổ tàu'], styles: ['basic', 'street'] },
  { id: 'tee-oversize', category: 'top', label: 'Áo thun oversize', gender: 'u', keys: ['oversize', 'form rộng', 'boxy', 'unisex rộng'], styles: ['street', 'basic'] },
  { id: 'tshirt', category: 'top', label: 'Áo thun', gender: 'u', keys: ['thun', 'phông', 'tee', 't shirt', 'tshirt'], styles: ['basic'] },

  // ----- Áo khoác
  { id: 'parka', category: 'outerwear', label: 'Áo parka', gender: 'u', keys: ['parka', 'khoác dài có mũ', 'lông viền mũ'], season: 'cold', styles: ['street', 'basic'] },
  { id: 'fleece', category: 'outerwear', label: 'Áo lông cừu / fleece', gender: 'u', keys: ['lông cừu', 'fleece', 'teddy', 'nỉ bông', 'lông xù', 'áo lông'], season: 'cold', styles: ['street', 'cute'] },
  { id: 'puffer', category: 'outerwear', label: 'Áo phao', gender: 'u', keys: ['phao', 'puffer', 'lông vũ'], styles: ['basic', 'street'], season: 'cold' },
  { id: 'peacoat', category: 'outerwear', label: 'Áo dạ hai hàng khuy', gender: 'u', keys: ['peacoat', 'pea coat', 'hai hàng khuy', 'thuỷ thủ', 'thủy thủ'], season: 'cold', styles: ['elegant', 'office'] },
  { id: 'tweed', category: 'outerwear', label: 'Áo khoác tweed', gender: 'f', keys: ['tweed', 'dạ tweed', 'dạ ngắn', 'vải tweed'], season: 'cool', styles: ['elegant', 'office'] },
  { id: 'trench', category: 'outerwear', label: 'Trench coat', gender: 'u', keys: ['trench', 'măng tô thắt đai'], styles: ['elegant', 'office'], season: 'cool' },
  // "da" đứng trước "dạ": "áo khoác da" là áo da; "áo dạ" (có dấu) vẫn ra măng tô.
  { id: 'shearling', category: 'outerwear', label: 'Áo da lót lông', gender: 'u', keys: ['lót lông', 'shearling', 'aviator', 'da lộn', 'da cừu'], season: 'cold', styles: ['street', 'elegant'] },
  { id: 'leather', category: 'outerwear', label: 'Áo khoác da', gender: 'u', keys: ['da', 'biker', 'leather'], styles: ['street', 'elegant'], season: 'cool' },
  { id: 'coat', category: 'outerwear', label: 'Măng tô / áo dạ', gender: 'u', keys: ['măng tô', 'dạ', 'coat', 'khoác dài', 'manteau'], styles: ['elegant', 'office'], season: 'cold' },
  { id: 'varsity', category: 'outerwear', label: 'Áo varsity / bóng chày', gender: 'u', keys: ['varsity', 'bóng chày', 'baseball', 'đồng phục bóng chày'], season: 'cool', styles: ['street', 'sport'] },
  { id: 'bomber', category: 'outerwear', label: 'Bomber', gender: 'u', keys: ['bomber'], styles: ['street'], season: 'cool' },
  { id: 'hoodie', category: 'outerwear', label: 'Hoodie', gender: 'u', keys: ['hoodie', 'có mũ', 'trùm đầu'], styles: ['street', 'sport'], season: 'cool' },
  { id: 'windbreaker', category: 'outerwear', label: 'Áo gió / áo dù', gender: 'u', keys: ['gió', 'dù', 'windbreaker'], styles: ['sport', 'street'], season: 'cool' },
  { id: 'kimono', category: 'outerwear', label: 'Áo kimono', gender: 'f', keys: ['kimono', 'yukata'], season: 'hot', styles: ['cute', 'elegant'] },
  { id: 'poncho', category: 'outerwear', label: 'Áo choàng / poncho', gender: 'f', keys: ['poncho', 'choàng', 'cape', 'khăn choàng'], season: 'cool', styles: ['elegant', 'cute'] },
  { id: 'cardigan', category: 'outerwear', label: 'Cardigan', gender: 'u', keys: ['cardigan', 'len'], styles: ['cute', 'basic'], season: 'cool' },
  { id: 'gilet', category: 'outerwear', label: 'Áo gile', gender: 'u', keys: ['gile', 'gilet', 'ghi lê', 'ghile'], styles: ['office', 'basic'], season: 'cool' },
  { id: 'blazer', category: 'outerwear', label: 'Blazer / vest', gender: 'u', keys: ['blazer', 'vest', 'com lê', 'comple', 'suit'], styles: ['office', 'elegant'], season: 'cool' },
  { id: 'overshirt', category: 'outerwear', label: 'Áo sơ mi khoác', gender: 'u', keys: ['sơ mi khoác', 'khoác sơ mi', 'overshirt', 'shacket'], season: 'cool', styles: ['street', 'basic'] },
  { id: 'jacket', category: 'outerwear', label: 'Áo khoác ngắn', gender: 'u', keys: ['jean', 'jeans', 'bò', 'denim', 'kaki', 'jacket'], styles: ['street', 'basic'], season: 'cool' },

  // ----- Quần & chân váy
  { id: 'skort', category: 'bottom', label: 'Quần giả váy', gender: 'f', keys: ['skort', 'giả váy', 'quần váy'], season: 'hot', styles: ['cute', 'sport'] },
  { id: 'skirt-mermaid', category: 'bottom', label: 'Chân váy đuôi cá', gender: 'f', keys: ['đuôi cá', 'mermaid'], requires: SKIRT, styles: ['elegant'] },
  { id: 'skirt-tutu', category: 'bottom', label: 'Chân váy voan xoè', gender: 'f', keys: ['tutu', 'voan', 'công chúa', 'tầng', 'bồng'], requires: SKIRT, styles: ['cute'] },
  { id: 'skirt-wrap', category: 'bottom', label: 'Chân váy quấn', gender: 'f', keys: ['quấn', 'wrap', 'đắp chéo', 'đắp'], requires: SKIRT, styles: ['elegant', 'cute'] },
  { id: 'skirt-denim', category: 'bottom', label: 'Chân váy jean', gender: 'f', keys: ['jean', 'jeans', 'bò', 'denim'], requires: SKIRT, styles: ['street', 'basic'] },
  { id: 'skirt-pleated', category: 'bottom', label: 'Chân váy xếp ly', gender: 'f', keys: ['xếp ly', 'xếp li', 'tennis'], requires: SKIRT, styles: ['cute', 'office'] },
  { id: 'skirt-pencil', category: 'bottom', label: 'Chân váy bút chì', gender: 'f', keys: ['bút chì', 'pencil', 'ôm'], requires: SKIRT, styles: ['office', 'elegant'] },
  { id: 'skirt-mini', category: 'bottom', label: 'Chân váy ngắn', gender: 'f', keys: ['ngắn', 'mini'], requires: SKIRT, styles: ['cute', 'street'], season: 'hot' },
  { id: 'skirt-maxi', category: 'bottom', label: 'Chân váy dài', gender: 'f', keys: ['dài', 'maxi', 'midi'], requires: SKIRT, styles: ['elegant', 'cute'] },
  { id: 'skirt-a', category: 'bottom', label: 'Chân váy chữ A', gender: 'f', keys: ['váy', 'skirt'], styles: ['cute', 'basic'] },
  { id: 'biker', category: 'bottom', label: 'Quần biker', gender: 'f', keys: ['biker', 'legging ngắn', 'đùi ôm'], season: 'hot', styles: ['sport', 'street'] },
  { id: 'paperbag', category: 'bottom', label: 'Quần lưng bèo / paperbag', gender: 'f', keys: ['paperbag', 'lưng bèo', 'cạp bèo'], styles: ['office', 'cute'] },
  { id: 'culottes', category: 'bottom', label: 'Quần culottes', gender: 'f', keys: ['culottes', 'culotte', 'lửng ống rộng'], styles: ['office', 'elegant'] },
  { id: 'leggings', category: 'bottom', label: 'Quần legging', gender: 'f', keys: ['legging', 'leggings', 'tregging'], styles: ['sport', 'basic'] },
  { id: 'boardshorts', category: 'bottom', label: 'Quần đi biển', gender: 'u', keys: ['đi biển', 'bơi', 'boardshort', 'board short', 'short biển'], season: 'hot', styles: ['sport', 'basic'] },
  { id: 'bermuda', category: 'bottom', label: 'Quần lửng / bermuda', gender: 'u', keys: ['bermuda', 'ngố', 'lửng', 'short dài'], season: 'hot', styles: ['basic', 'street'] },
  { id: 'jogger', category: 'bottom', label: 'Jogger / quần thể thao', gender: 'u', keys: ['jogger', 'thể thao', 'nỉ', 'bo gấu', 'bo ống'], styles: ['sport', 'street'] },
  { id: 'cargo', category: 'bottom', label: 'Quần túi hộp', gender: 'u', keys: ['cargo', 'túi hộp'], styles: ['street'] },
  { id: 'shorts', category: 'bottom', label: 'Quần short', gender: 'u', keys: ['short', 'shorts', 'đùi', 'sooc', 'soóc'], styles: ['basic', 'street'], season: 'hot' },
  { id: 'flare', category: 'bottom', label: 'Quần ống loe', gender: 'u', keys: ['ống loe', 'loe', 'flare', 'bootcut'], styles: ['street', 'elegant'] },
  { id: 'skinny', category: 'bottom', label: 'Quần skinny / ống côn', gender: 'u', keys: ['skinny', 'ống côn', 'bó', 'ôm sát'], styles: ['street', 'basic'] },
  { id: 'linen', category: 'bottom', label: 'Quần đũi / linen', gender: 'u', keys: ['đũi', 'linen', 'lanh', 'vải lanh'], season: 'hot', styles: ['basic', 'elegant'] },
  { id: 'wide', category: 'bottom', label: 'Quần ống rộng', gender: 'u', keys: ['ống rộng', 'ống suông', 'suông', 'baggy', 'wide leg'], styles: ['street', 'elegant'] },
  { id: 'jeans', category: 'bottom', label: 'Quần jean', gender: 'u', keys: ['jean', 'jeans', 'bò', 'denim'], styles: ['basic', 'street'] },
  { id: 'chinos', category: 'bottom', label: 'Quần kaki', gender: 'u', keys: ['kaki', 'khaki', 'chino', 'chinos'], styles: ['basic', 'office'] },
  { id: 'pleated-trousers', category: 'bottom', label: 'Quần tây xếp ly', gender: 'u', keys: ['tây xếp ly', 'âu xếp ly', 'xếp ly', 'xếp li', 'pleated'], styles: ['office', 'elegant'] },
  { id: 'trousers', category: 'bottom', label: 'Quần tây / âu', gender: 'u', keys: ['tây', 'âu', 'trouser', 'trousers', 'vải'], styles: ['office', 'elegant'] },

  // ----- Váy/đầm & đồ liền thân
  { id: 'cheongsam', category: 'dress', label: 'Sườn xám', gender: 'f', keys: ['sườn xám', 'xường xám', 'cheongsam', 'qipao'], styles: ['elegant'] },
  { id: 'playsuit', category: 'dress', label: 'Playsuit / jumpsuit ngắn', gender: 'f', keys: ['playsuit', 'romper', 'jumpsuit ngắn', 'liền quần ngắn'], season: 'hot', styles: ['cute', 'street'] },
  { id: 'overall', category: 'dress', label: 'Yếm', gender: 'u', keys: ['yếm', 'overall', 'overalls'], styles: ['cute', 'street'] },
  { id: 'jumpsuit', category: 'dress', label: 'Jumpsuit', gender: 'f', keys: ['jumpsuit', 'đồ bay'], styles: ['elegant', 'street'] },
  { id: 'aodai', category: 'dress', label: 'Áo dài', gender: 'f', keys: ['áo dài'], styles: ['elegant'] },
  { id: 'dress-ballgown', category: 'dress', label: 'Đầm dạ hội / công chúa', gender: 'f', keys: ['dạ hội', 'công chúa', 'ball gown', 'cưới', 'phồng', 'bồng'], styles: ['elegant'] },
  { id: 'dress-mermaid', category: 'dress', label: 'Đầm đuôi cá', gender: 'f', keys: ['đuôi cá', 'mermaid'], styles: ['elegant'] },
  { id: 'dress-offshoulder', category: 'dress', label: 'Đầm trễ vai', gender: 'f', keys: ['trễ vai', 'lệch vai', 'hở vai', 'off shoulder'], styles: ['elegant', 'cute'] },
  { id: 'dress-wrap', category: 'dress', label: 'Đầm quấn', gender: 'f', keys: ['quấn', 'wrap', 'đắp chéo'], styles: ['elegant', 'office'] },
  { id: 'dress-sweater', category: 'dress', label: 'Đầm len', gender: 'f', keys: ['len', 'dệt kim', 'knit'], season: 'cool', styles: ['cute', 'elegant'] },
  { id: 'dress-tiered', category: 'dress', label: 'Váy tầng', gender: 'f', keys: ['tầng', 'tiered', 'bánh bèo'], styles: ['cute'] },
  { id: 'dress-tshirt', category: 'dress', label: 'Đầm thun', gender: 'f', keys: ['thun', 'phông', 'suông thun'], styles: ['basic', 'street'] },
  { id: 'dress-mini', category: 'dress', label: 'Đầm ngắn / mini', gender: 'f', keys: ['ngắn', 'mini'], styles: ['cute', 'street'] },
  { id: 'dress-slip', category: 'dress', label: 'Đầm hai dây', gender: 'f', keys: ['hai dây', '2 dây', 'slip'], styles: ['elegant', 'cute'], season: 'hot' },
  { id: 'babydoll', category: 'dress', label: 'Váy babydoll', gender: 'f', keys: ['babydoll', 'baby doll', 'búp bê'], styles: ['cute'], season: 'hot' },
  { id: 'dress-shirt', category: 'dress', label: 'Đầm sơ mi', gender: 'f', keys: ['sơ mi', 'shirt dress'], styles: ['office', 'basic'] },
  { id: 'dress-bodycon', category: 'dress', label: 'Đầm ôm', gender: 'f', keys: ['ôm', 'body', 'bodycon', 'bút chì'], styles: ['elegant'] },
  { id: 'dress-maxi', category: 'dress', label: 'Đầm maxi / dài', gender: 'f', keys: ['maxi', 'dài', 'midi'], styles: ['elegant', 'cute'] },
  { id: 'dress-a', category: 'dress', label: 'Đầm xoè', gender: 'f', keys: ['xoè', 'xòe', 'chữ a'], styles: ['cute', 'elegant'] },

  // ----- Giày dép
  { id: 'strappy-heel', category: 'shoes', label: 'Sandal cao gót', gender: 'f', keys: ['sandal cao gót', 'quai mảnh', 'cao gót quai', 'guốc quai'], season: 'hot', styles: ['elegant'] },
  { id: 'heel', category: 'shoes', label: 'Giày cao gót', gender: 'f', keys: ['cao gót', 'gót nhọn', 'heel', 'heels', 'guốc'], styles: ['elegant', 'office'] },
  { id: 'wedge', category: 'shoes', label: 'Giày đế xuồng', gender: 'f', keys: ['đế xuồng', 'xuồng', 'wedge'], styles: ['cute', 'elegant'] },
  { id: 'maryjane', category: 'shoes', label: 'Giày Mary Jane', gender: 'f', keys: ['mary jane', 'maryjane', 'búp bê quai', 'quai ngang mũi tròn'], styles: ['cute', 'office'] },
  { id: 'flats', category: 'shoes', label: 'Giày búp bê', gender: 'f', keys: ['búp bê', 'bệt', 'flat', 'flats'], styles: ['cute', 'office'] },
  { id: 'tall-boot', category: 'shoes', label: 'Bốt cao cổ', gender: 'f', keys: ['bốt cao', 'boot cao', 'bốt đùi', 'đầu gối'], styles: ['elegant', 'street'], season: 'cold' },
  { id: 'combat', category: 'shoes', label: 'Bốt combat / martin', gender: 'u', keys: ['combat', 'martin', 'dr martens', 'buộc dây cổ cao', 'bốt buộc dây'], season: 'cool', styles: ['street'] },
  { id: 'chelsea', category: 'shoes', label: 'Bốt chelsea', gender: 'u', keys: ['chelsea', 'chun hai bên'], season: 'cool', styles: ['street', 'elegant'] },
  { id: 'ankle-boot', category: 'shoes', label: 'Bốt cổ ngắn', gender: 'u', keys: ['bốt', 'boot', 'boots'], styles: ['street', 'elegant'], season: 'cool' },
  { id: 'platform', category: 'shoes', label: 'Giày đế độn', gender: 'u', keys: ['đế độn', 'độn đế', 'platform', 'đế cao', 'chunky', 'đế bánh mì'], styles: ['street', 'cute'] },
  { id: 'hightop', category: 'shoes', label: 'Sneaker cổ cao', gender: 'u', keys: ['cổ cao', 'high top', 'hightop'], styles: ['street'] },
  { id: 'cleats', category: 'shoes', label: 'Giày đá bóng', gender: 'u', keys: ['đá bóng', 'đá banh', 'cleats', 'đinh'], styles: ['sport'] },
  { id: 'running', category: 'shoes', label: 'Giày chạy bộ', gender: 'u', keys: ['chạy bộ', 'running', 'thể thao', 'training'], styles: ['sport'] },
  { id: 'espadrille', category: 'shoes', label: 'Giày đế cói', gender: 'u', keys: ['đế cói', 'espadrille', 'cói', 'đế gai'], season: 'hot', styles: ['basic', 'cute'] },
  { id: 'sandal', category: 'shoes', label: 'Sandal', gender: 'u', keys: ['sandal', 'sandals', 'quai hậu', 'xăng đan'], styles: ['basic', 'cute'], season: 'hot' },
  { id: 'slipper', category: 'shoes', label: 'Dép bông / đi trong nhà', gender: 'u', keys: ['dép bông', 'đi trong nhà', 'dép lông', 'slipper', 'dép nhà'], season: 'cold', styles: ['basic'] },
  { id: 'flipflop', category: 'shoes', label: 'Dép tông / xỏ ngón', gender: 'u', keys: ['tông', 'xỏ ngón', 'flip flop', 'dép kẹp'], season: 'hot', styles: ['basic'] },
  { id: 'slides', category: 'shoes', label: 'Dép lê / quai ngang', gender: 'u', keys: ['dép', 'quai ngang', 'slides', 'tổ ong'], styles: ['basic'], season: 'hot' },
  { id: 'mule', category: 'shoes', label: 'Giày mule / sục', gender: 'u', keys: ['mule', 'sục', 'clog', 'crocs'], styles: ['elegant', 'basic'] },
  { id: 'oxford', category: 'shoes', label: 'Giày tây', gender: 'u', keys: ['tây', 'oxford', 'derby', 'giày da'], styles: ['office', 'elegant'] },
  { id: 'loafer', category: 'shoes', label: 'Giày lười', gender: 'u', keys: ['lười', 'loafer', 'loafers', 'moccasin'], styles: ['office', 'elegant', 'basic'] },
  { id: 'slipon', category: 'shoes', label: 'Giày slip-on', gender: 'u', keys: ['slip on', 'slipon', 'lười vải', 'vans'], styles: ['street', 'basic'] },
  { id: 'sneaker', category: 'shoes', label: 'Sneaker', gender: 'u', keys: ['sneaker', 'sneakers'], styles: ['basic', 'street', 'sport'] },

  // ----- Túi
  { id: 'duffel', category: 'bag', label: 'Túi trống / du lịch', gender: 'u', keys: ['trống', 'du lịch', 'duffel', 'túi gym', 'xách tay thể thao'], styles: ['sport', 'street'] },
  { id: 'drawstring', category: 'bag', label: 'Túi rút', gender: 'u', keys: ['túi rút', 'dây rút', 'drawstring'], styles: ['sport', 'street'] },
  { id: 'backpack', category: 'bag', label: 'Balo', gender: 'u', keys: ['balo', 'ba lô', 'backpack'], styles: ['street', 'basic'] },
  { id: 'beltbag', category: 'bag', label: 'Túi bao tử', gender: 'u', keys: ['bao tử', 'belt bag', 'đeo hông'], styles: ['street', 'sport'] },
  { id: 'briefcase', category: 'bag', label: 'Cặp công sở', gender: 'u', keys: ['cặp', 'công sở', 'briefcase', 'laptop'], styles: ['office'] },
  { id: 'wallet', category: 'bag', label: 'Ví dài', gender: 'u', keys: ['ví dài', 'ví cầm tay dài', 'wallet', 'bóp'], styles: ['basic', 'office'] },
  { id: 'clutch', category: 'bag', label: 'Clutch / ví cầm tay', gender: 'f', keys: ['clutch', 'cầm tay', 'ví cầm tay', 'ví dự tiệc'], styles: ['elegant'] },
  { id: 'mini', category: 'bag', label: 'Túi mini / điện thoại', gender: 'u', keys: ['mini', 'điện thoại', 'phone', 'túi nhỏ'], styles: ['cute', 'street'] },
  { id: 'saddle', category: 'bag', label: 'Túi yên ngựa', gender: 'f', keys: ['yên ngựa', 'saddle'], styles: ['elegant', 'street'] },
  { id: 'messenger', category: 'bag', label: 'Túi messenger', gender: 'u', keys: ['messenger', 'đưa thư', 'đeo vai hộp', 'postman'], styles: ['street', 'office'] },
  { id: 'crossbody', category: 'bag', label: 'Túi đeo chéo', gender: 'u', keys: ['đeo chéo', 'crossbody'], styles: ['street', 'basic'] },
  { id: 'hobo', category: 'bag', label: 'Túi hobo', gender: 'f', keys: ['hobo', 'bán nguyệt', 'lưỡi liềm'], styles: ['elegant', 'basic'] },
  { id: 'bucket-bag', category: 'bag', label: 'Túi bucket', gender: 'f', keys: ['bucket', 'dáng trụ', 'túi tròn'], styles: ['cute', 'street'] },
  { id: 'basket', category: 'bag', label: 'Giỏ cói / túi đan', gender: 'f', keys: ['cói', 'giỏ', 'mây', 'đan', 'tre'], season: 'hot', styles: ['cute', 'basic'] },
  { id: 'shoulder', category: 'bag', label: 'Túi kẹp nách', gender: 'f', keys: ['kẹp nách', 'baguette', 'đeo vai'], styles: ['elegant', 'cute'] },
  { id: 'handbag', category: 'bag', label: 'Túi xách tay', gender: 'f', keys: ['xách tay', 'handbag', 'túi xách'], styles: ['elegant', 'office'] },
  { id: 'tote', category: 'bag', label: 'Túi tote', gender: 'u', keys: ['tote', 'vải', 'canvas'], styles: ['basic', 'office'] },

  // ----- Phụ kiện
  { id: 'nonla', category: 'accessory', label: 'Nón lá', gender: 'u', keys: ['nón lá'], season: 'hot', styles: ['elegant', 'cute'] },
  { id: 'helmet', category: 'accessory', label: 'Mũ bảo hiểm', gender: 'u', keys: ['bảo hiểm', 'helmet'], styles: ['basic', 'street'] },
  { id: 'mask', category: 'accessory', label: 'Khẩu trang', gender: 'u', keys: ['khẩu trang', 'mask'], styles: ['basic'] },
  { id: 'umbrella', category: 'accessory', label: 'Ô / dù', gender: 'u', keys: ['ô', 'dù che', 'cây dù', 'umbrella', 'dù'], styles: ['basic'] },
  { id: 'bowtie', category: 'accessory', label: 'Nơ đeo cổ', gender: 'm', keys: ['nơ cổ', 'nơ đeo cổ', 'bow tie', 'bowtie', 'nơ bướm'], styles: ['elegant', 'office'] },
  { id: 'pocketsquare', category: 'accessory', label: 'Khăn cài túi ngực', gender: 'm', keys: ['khăn cài túi', 'khăn túi ngực', 'pocket square', 'khăn cài'], styles: ['elegant', 'office'] },
  { id: 'tie', category: 'accessory', label: 'Cà vạt', gender: 'm', keys: ['cà vạt', 'caravat', 'tie'], styles: ['office', 'elegant'] },
  { id: 'suspenders', category: 'accessory', label: 'Dây đeo quần', gender: 'u', keys: ['dây đeo quần', 'suspenders', 'quai đeo quần', 'dây đai đeo'], styles: ['office', 'street'] },
  { id: 'belt', category: 'accessory', label: 'Thắt lưng', gender: 'u', keys: ['thắt lưng', 'dây lưng', 'dây nịt', 'belt'], styles: ['office', 'basic'] },
  { id: 'hairband', category: 'accessory', label: 'Băng đô / bờm', gender: 'f', keys: ['băng đô', 'bờm', 'headband', 'cài tóc bản to'], styles: ['cute'] },
  { id: 'scrunchie', category: 'accessory', label: 'Cột tóc / scrunchie', gender: 'f', keys: ['scrunchie', 'cột tóc', 'chun buộc tóc', 'buộc tóc', 'dây buộc tóc'], styles: ['cute', 'basic'] },
  { id: 'hairclip', category: 'accessory', label: 'Kẹp tóc / nơ', gender: 'f', keys: ['kẹp tóc', 'nơ', 'cài tóc', 'kẹp càng cua', 'kẹp'], styles: ['cute'] },
  { id: 'gloves', category: 'accessory', label: 'Găng tay', gender: 'u', keys: ['găng', 'găng tay', 'gloves', 'bao tay'], season: 'cold', styles: ['basic', 'elegant'] },
  { id: 'socks', category: 'accessory', label: 'Tất / vớ', gender: 'u', keys: ['tất', 'vớ', 'socks'], styles: ['basic', 'sport'] },
  { id: 'smartwatch', category: 'accessory', label: 'Đồng hồ thông minh', gender: 'u', keys: ['thông minh', 'smartwatch', 'apple watch', 'đồng hồ thể thao'], styles: ['sport', 'basic'] },
  { id: 'watch', category: 'accessory', label: 'Đồng hồ', gender: 'u', keys: ['đồng hồ', 'watch'], styles: ['office', 'elegant', 'basic'] },
  { id: 'bandana', category: 'accessory', label: 'Khăn bandana', gender: 'u', keys: ['bandana', 'khăn vuông', 'turban', 'khăn turban'], styles: ['street', 'cute'] },
  { id: 'scarf', category: 'accessory', label: 'Khăn', gender: 'u', keys: ['khăn', 'scarf'], styles: ['elegant'], season: 'cold' },
  { id: 'sunglasses', category: 'accessory', label: 'Kính mát', gender: 'u', keys: ['kính mát', 'kính râm', 'sunglasses'], styles: ['street', 'basic'], season: 'hot' },
  { id: 'glasses', category: 'accessory', label: 'Kính gọng', gender: 'u', keys: ['kính', 'gọng', 'glasses'], styles: ['basic', 'office'] },
  { id: 'beret', category: 'accessory', label: 'Mũ nồi / beret', gender: 'u', keys: ['nồi', 'beret', 'mũ nồi'], season: 'cool', styles: ['elegant', 'cute'] },
  { id: 'fedora', category: 'accessory', label: 'Mũ phớt / fedora', gender: 'u', keys: ['phớt', 'fedora', 'panama'], styles: ['elegant'] },
  { id: 'visor', category: 'accessory', label: 'Mũ nửa đầu / visor', gender: 'u', keys: ['visor', 'nửa đầu', 'che nắng thể thao'], season: 'hot', styles: ['sport'] },
  { id: 'beanie', category: 'accessory', label: 'Mũ len', gender: 'u', keys: ['mũ len', 'nón len', 'beanie'], styles: ['street'], season: 'cold' },
  { id: 'bucket', category: 'accessory', label: 'Mũ bucket', gender: 'u', keys: ['bucket', 'tai bèo'], styles: ['street', 'cute'], season: 'hot' },
  { id: 'widebrim', category: 'accessory', label: 'Mũ rộng vành', gender: 'u', keys: ['rộng vành', 'vành', 'cói', 'đi biển'], styles: ['elegant', 'cute'], season: 'hot' },
  { id: 'cap', category: 'accessory', label: 'Mũ lưỡi trai', gender: 'u', keys: ['lưỡi trai', 'cap', 'mũ', 'nón'], styles: ['street', 'sport'], season: 'hot' },

  // ----- Trang sức (thứ tự = độ ưu tiên khi đoán; kiểu chung chung để cuối)
  { id: 'tiara', category: 'jewelry', label: 'Vương miện / tiara', gender: 'f', keys: ['vương miện', 'tiara', 'crown'], styles: ['elegant'] },
  { id: 'hairpin', category: 'jewelry', label: 'Trâm cài tóc', gender: 'f', keys: ['trâm cài tóc', 'trâm tóc', 'trâm búi', 'cài tóc ngọc'], styles: ['elegant'] },
  { id: 'tieclip', category: 'jewelry', label: 'Kẹp cà vạt', gender: 'm', keys: ['kẹp cà vạt', 'ghim cà vạt', 'tie clip', 'tie bar'], styles: ['office', 'elegant'] },
  { id: 'cufflinks', category: 'jewelry', label: 'Khuy măng sét', gender: 'm', keys: ['măng sét', 'cufflinks', 'khuy cài tay'], styles: ['elegant', 'office'] },
  { id: 'lapelpin', category: 'jewelry', label: 'Ghim cài ve áo', gender: 'm', keys: ['ghim ve', 'cài ve', 've áo', 'lapel', 'huy hiệu'], styles: ['elegant', 'office'] },
  { id: 'brooch', category: 'jewelry', label: 'Cài áo / trâm', gender: 'f', keys: ['cài áo', 'trâm cài', 'ghim cài', 'brooch', 'trâm'], styles: ['elegant'] },
  { id: 'glasses-chain', category: 'jewelry', label: 'Dây đeo kính', gender: 'u', keys: ['dây đeo kính', 'dây kính', 'glasses chain', 'mask chain'], styles: ['elegant', 'cute'] },
  { id: 'body-chain', category: 'jewelry', label: 'Dây xích eo / body chain', gender: 'f', keys: ['body chain', 'xích eo', 'dây eo', 'waist chain', 'xích bụng', 'dây bụng'], season: 'hot', styles: ['street', 'elegant'] },
  { id: 'nose-ring', category: 'jewelry', label: 'Khuyên mũi', gender: 'u', keys: ['khuyên mũi', 'xỏ mũi', 'nose ring', 'khoen mũi'], styles: ['street'] },
  { id: 'ear-cuff', category: 'jewelry', label: 'Kẹp vành tai / ear cuff', gender: 'u', keys: ['ear cuff', 'earcuff', 'kẹp vành', 'vành tai', 'ôm vành'], styles: ['street', 'elegant'] },
  { id: 'anklet', category: 'jewelry', label: 'Lắc chân', gender: 'f', keys: ['lắc chân', 'vòng chân', 'anklet', 'dây chân'], season: 'hot', styles: ['cute', 'elegant'] },
  { id: 'jewelry-set', category: 'jewelry', label: 'Bộ trang sức', gender: 'f', keys: ['bộ trang sức', 'set trang sức', 'bộ dây chuyền', 'set dây chuyền', 'trang sức cưới'], styles: ['elegant'] },
  { id: 'jade-pendant', category: 'jewelry', label: 'Mặt ngọc bội', gender: 'u', keys: ['ngọc bội', 'mặt ngọc', 'mặt cẩm thạch', 'mặt phong thuỷ', 'mặt phong thủy', 'đồng điếu'], styles: ['elegant', 'basic'] },
  { id: 'buddha', category: 'jewelry', label: 'Mặt Phật / hộ mệnh', gender: 'u', keys: ['mặt phật', 'phật bản mệnh', 'bản mệnh', 'hộ mệnh', 'bình an', 'quan âm', 'di lặc'], styles: ['basic', 'elegant'] },
  // Bông tai
  { id: 'clip-earrings', category: 'jewelry', label: 'Bông tai kẹp (không xỏ)', gender: 'f', keys: ['bông tai kẹp', 'khuyên tai kẹp', 'hoa tai kẹp', 'kẹp tai', 'không xỏ', 'clip on'], styles: ['elegant', 'cute'] },
  { id: 'pearl-earrings', category: 'jewelry', label: 'Bông tai ngọc trai', gender: 'f', keys: ['ngọc trai', 'pearl', 'trai'], requires: EAR, styles: ['elegant', 'office'] },
  { id: 'chandelier', category: 'jewelry', label: 'Bông tai chùm', gender: 'f', keys: ['chùm', 'chandelier', 'dạ tiệc', 'đính chùm'], requires: EAR, styles: ['elegant'] },
  { id: 'tassel', category: 'jewelry', label: 'Bông tai tua rua', gender: 'f', keys: ['tua rua', 'tua', 'tassel', 'tòn ten'], requires: EAR, styles: ['cute', 'elegant'] },
  { id: 'drop', category: 'jewelry', label: 'Bông tai dài / rủ', gender: 'f', keys: ['dài', 'rủ', 'thả', 'drop', 'dangle', 'lủng lẳng', 'giọt nước'], requires: EAR, styles: ['elegant'] },
  { id: 'huggie', category: 'jewelry', label: 'Khuyên ôm tai / huggie', gender: 'u', keys: ['huggie', 'ôm tai', 'ôm sát', 'khoen nhỏ', 'tròn nhỏ'], requires: EAR, styles: ['basic', 'street'] },
  { id: 'hoop', category: 'jewelry', label: 'Khuyên tròn / hoop', gender: 'f', keys: ['tròn', 'hoop', 'khoen', 'vòng tròn', 'bản to'], requires: EAR, styles: ['street', 'elegant'] },
  { id: 'stud', category: 'jewelry', label: 'Bông tai nụ / đinh tán', gender: 'u', keys: ['nụ', 'stud', 'đinh', 'hột', 'hạt', 'nam', 'kim cương', 'đá'], requires: EAR, styles: ['basic', 'office'] },
  // Vòng tay
  { id: 'jade', category: 'jewelry', label: 'Vòng ngọc / cẩm thạch', gender: 'f', keys: ['vòng ngọc', 'cẩm thạch', 'ngọc bích', 'jade', 'phỉ thuý', 'phỉ thúy'], excludes: NOT_WRIST, styles: ['elegant'] },
  { id: 'agarwood', category: 'jewelry', label: 'Vòng trầm hương', gender: 'u', keys: ['trầm hương', 'vòng trầm', 'gỗ trầm', 'vòng gỗ', 'gỗ sưa'], excludes: NOT_WRIST, styles: ['basic', 'elegant'] },
  { id: 'beaded-bracelet', category: 'jewelry', label: 'Vòng đá / chuỗi hạt', gender: 'u', keys: ['phong thuỷ', 'phong thủy', 'mã não', 'thạch anh', 'vòng đá', 'đá năng lượng', 'vòng hạt', 'chuỗi hạt', 'hạt cườm tay', 'beaded'], excludes: NOT_WRIST, styles: ['basic', 'street'] },
  { id: 'charm-bracelet', category: 'jewelry', label: 'Vòng charm', gender: 'f', keys: ['charm', 'pandora', 'vòng charm'], excludes: NOT_WRIST, styles: ['cute', 'elegant'] },
  { id: 'tennis', category: 'jewelry', label: 'Lắc tay đính đá / tennis', gender: 'f', keys: ['tennis', 'đính đá', 'kim cương', 'lắc đá', 'full đá'], excludes: NOT_WRIST, styles: ['elegant'] },
  { id: 'leather-bracelet', category: 'jewelry', label: 'Vòng tay da', gender: 'm', keys: ['vòng da', 'vòng tay da', 'lắc da', 'da bện', 'dây da'], excludes: NOT_WRIST, styles: ['street', 'basic'] },
  { id: 'string-bracelet', category: 'jewelry', label: 'Vòng chỉ đỏ / dây bện', gender: 'u', keys: ['chỉ đỏ', 'dây bện', 'vòng chỉ', 'vòng tết', 'dây tết', 'handmade', 'vòng dây'], excludes: NOT_WRIST, styles: ['cute', 'street'] },
  { id: 'cuff', category: 'jewelry', label: 'Vòng tay hở / cuff', gender: 'u', keys: ['cuff', 'vòng hở', 'vòng tay hở', 'kiềng hở'], excludes: NOT_WRIST, styles: ['street', 'elegant'] },
  { id: 'bangle', category: 'jewelry', label: 'Vòng kiềng tay / bangle', gender: 'f', keys: ['bangle', 'vòng cứng', 'kiềng tay', 'vòng kiềng tay', 'vòng ximen', 'vòng xi men', 'vòng bản to', 'vòng tay bản to'], excludes: NOT_WRIST, styles: ['elegant', 'street'] },
  // Dây chuyền
  { id: 'pearl-necklace', category: 'jewelry', label: 'Chuỗi ngọc trai', gender: 'f', keys: ['ngọc trai', 'pearl', 'trai'], requires: NECK, styles: ['elegant', 'office'] },
  { id: 'cross', category: 'jewelry', label: 'Dây chuyền thánh giá', gender: 'u', keys: ['thánh giá', 'cross', 'chữ thập'], styles: ['basic', 'street'] },
  { id: 'dogtag', category: 'jewelry', label: 'Dây chuyền thẻ bài', gender: 'm', keys: ['thẻ bài', 'dog tag', 'dogtag', 'quân đội'], styles: ['street'] },
  { id: 'locket', category: 'jewelry', label: 'Mặt hộp ảnh / locket', gender: 'f', keys: ['locket', 'hộp ảnh', 'mặt hộp', 'mở được'], styles: ['cute', 'elegant'] },
  { id: 'lariat', category: 'jewelry', label: 'Dây chuyền chữ Y', gender: 'f', keys: ['chữ y', 'lariat', 'dáng y', 'hình y'], requires: NECK, styles: ['elegant'] },
  { id: 'name-necklace', category: 'jewelry', label: 'Dây chuyền tên / chữ cái', gender: 'f', keys: ['khắc tên', 'chữ cái', 'tên', 'initial', 'chữ', 'khắc chữ'], requires: NECK, styles: ['cute', 'basic'] },
  { id: 'layered', category: 'jewelry', label: 'Dây chuyền nhiều lớp', gender: 'u', keys: ['nhiều lớp', 'layer', 'layering', 'hai lớp', '2 lớp', 'ba lớp', '3 lớp', 'nhiều tầng'], requires: NECK, styles: ['street', 'elegant'] },
  { id: 'cuban-chain', category: 'jewelry', label: 'Dây chuyền xích to / cuban', gender: 'm', keys: ['cuban', 'xích', 'xích to', 'chain', 'mắt xích'], requires: NECK, styles: ['street'] },
  { id: 'kieng', category: 'jewelry', label: 'Kiềng cổ', gender: 'f', keys: ['kiềng cổ', 'kiềng', 'vòng kiềng cổ'], styles: ['elegant'] },
  { id: 'statement-necklace', category: 'jewelry', label: 'Vòng cổ bản to', gender: 'f', keys: ['bản to', 'statement', 'vòng cổ to', 'yếm cổ', 'đá to', 'bản lớn'], requires: NECK, styles: ['elegant'] },
  { id: 'beaded-necklace', category: 'jewelry', label: 'Vòng cổ hạt cườm', gender: 'f', keys: ['hạt cườm', 'cườm', 'hạt', 'beaded', 'chuỗi hạt'], requires: NECK, styles: ['cute', 'street'] },
  { id: 'pendant', category: 'jewelry', label: 'Dây chuyền mặt đá', gender: 'u', keys: ['mặt đá', 'pendant', 'mặt', 'đính đá', 'kim cương', 'trái tim', 'hình tim', 'cỏ bốn lá'], requires: NECK, styles: ['elegant', 'basic'] },
  { id: 'choker', category: 'jewelry', label: 'Vòng cổ choker', gender: 'f', keys: ['choker', 'vòng cổ sát', 'sát cổ'], styles: ['street', 'elegant'] },
  // Nhẫn
  { id: 'solitaire', category: 'jewelry', label: 'Nhẫn đính đá / kim cương', gender: 'f', keys: ['đính đá', 'kim cương', 'solitaire', 'đá chủ', 'nhẫn đá', 'đá', 'cầu hôn', 'đính hôn'], requires: RING, styles: ['elegant'] },
  { id: 'ring-stack', category: 'jewelry', label: 'Nhẫn xếp chồng / bộ nhẫn', gender: 'f', keys: ['xếp chồng', 'bộ nhẫn', 'set nhẫn', 'nhiều nhẫn', 'stack', 'đeo nhiều'], styles: ['street', 'cute'] },
  { id: 'signet', category: 'jewelry', label: 'Nhẫn mặt vuông / signet', gender: 'm', keys: ['signet', 'mặt vuông', 'nhẫn nam', 'mặt ấn', 'mặt chữ', 'mặt dẹt'], requires: RING, styles: ['elegant', 'street'] },
  { id: 'couple-ring', category: 'jewelry', label: 'Nhẫn đôi / nhẫn cặp', gender: 'u', keys: ['nhẫn đôi', 'nhẫn cặp', 'couple', 'cặp đôi'], styles: ['cute', 'basic'] },
  { id: 'statement-ring', category: 'jewelry', label: 'Nhẫn bản to / đá lớn', gender: 'u', keys: ['bản to', 'nhẫn to', 'cocktail', 'bản lớn', 'đá lớn', 'mặt to'], requires: RING, styles: ['elegant', 'street'] },
  { id: 'open-ring', category: 'jewelry', label: 'Nhẫn hở / chỉnh size', gender: 'f', keys: ['hở', 'mở', 'chỉnh size', 'điều chỉnh', 'free size', 'nhẫn hở'], requires: RING, styles: ['cute', 'basic'] },
  { id: 'midi-ring', category: 'jewelry', label: 'Nhẫn mảnh / đốt ngón', gender: 'f', keys: ['midi', 'đốt ngón', 'đốt tay', 'mảnh', 'nhỏ xinh'], requires: RING, styles: ['cute', 'elegant'] },
  // Kiểu chung (đứng cuối để các kiểu cụ thể ở trên được ưu tiên)
  { id: 'earrings', category: 'jewelry', label: 'Bông tai', gender: 'f', keys: EAR, styles: ['elegant', 'cute'] },
  { id: 'ring', category: 'jewelry', label: 'Nhẫn trơn / nhẫn cưới', gender: 'u', keys: ['nhẫn', 'ring', 'nhẫn trơn', 'nhẫn cưới'], styles: ['elegant', 'basic'] },
  { id: 'necklace', category: 'jewelry', label: 'Dây chuyền mảnh', gender: 'u', keys: NECK, styles: ['elegant', 'basic'] },
  { id: 'chain-bracelet', category: 'jewelry', label: 'Lắc tay mảnh', gender: 'u', keys: ['lắc tay', 'lắc', 'lắc mảnh', 'lắc xích', 'dây tay'], excludes: ['chân'], styles: ['elegant', 'basic'] },
  { id: 'bracelet', category: 'jewelry', label: 'Vòng tay', gender: 'u', keys: ['vòng tay', 'vòng', 'bracelet', 'đeo tay'], styles: ['elegant', 'cute'] },
] as const satisfies readonly KindDef[]

export type KindId = (typeof KINDS)[number]['id']
export type KindInfo = (typeof KINDS)[number]

const KIND_MAP = new Map<string, KindInfo>(KINDS.map((k) => [k.id, k]))

/** Kiểu mặc định khi không đoán được. */
export const DEFAULT_KIND: Record<Category, KindId> = {
  top: 'tshirt',
  outerwear: 'jacket',
  bottom: 'trousers',
  dress: 'dress-a',
  shoes: 'sneaker',
  bag: 'tote',
  accessory: 'sunglasses',
  jewelry: 'necklace',
}

export const isKindId = (v: unknown): v is KindId => typeof v === 'string' && KIND_MAP.has(v)
export const kindInfo = (id: KindId): KindInfo => KIND_MAP.get(id)!

/** Kiểu phổ biến hiện trước trong bảng chọn (thứ tự trong KINDS là thứ tự ưu tiên khi đoán từ tên). */
const POPULAR: Record<Category, KindId[]> = {
  top: ['tshirt', 'shirt', 'polo', 'tee-oversize', 'sweater', 'crop', 'blouse', 'shirt-short', 'tank', 'camisole', 'longsleeve', 'sweatshirt'],
  outerwear: ['jacket', 'blazer', 'hoodie', 'cardigan', 'bomber', 'coat', 'puffer', 'leather', 'trench', 'windbreaker', 'overshirt', 'varsity'],
  bottom: ['jeans', 'trousers', 'shorts', 'wide', 'jogger', 'skirt-a', 'skirt-pleated', 'chinos', 'cargo', 'skirt-mini', 'leggings', 'skinny'],
  dress: ['dress-a', 'dress-maxi', 'dress-slip', 'dress-mini', 'dress-bodycon', 'dress-shirt', 'babydoll', 'aodai', 'jumpsuit', 'dress-wrap', 'dress-tiered', 'overall'],
  shoes: ['sneaker', 'loafer', 'heel', 'sandal', 'slides', 'ankle-boot', 'oxford', 'flats', 'running', 'platform', 'hightop', 'flipflop'],
  bag: ['tote', 'crossbody', 'backpack', 'handbag', 'shoulder', 'clutch', 'mini', 'bucket-bag', 'beltbag', 'wallet', 'basket', 'briefcase'],
  accessory: ['sunglasses', 'cap', 'watch', 'belt', 'glasses', 'scarf', 'hairclip', 'bucket', 'tie', 'beanie', 'smartwatch', 'scrunchie'],
  jewelry: ['necklace', 'earrings', 'bracelet', 'ring', 'stud', 'hoop', 'pendant', 'pearl-necklace', 'chain-bracelet', 'pearl-earrings', 'bangle', 'choker'],
}

/** Danh sách kiểu của một loại: phổ biến trước; với giới tính Nam/Nữ, kiểu hợp giới tính đó đứng trước. */
export function kindsFor(category: Category, gender: Gender = 'all', includeOther = true): KindInfo[] {
  const rank = (k: KindInfo) => {
    const i = POPULAR[category].indexOf(k.id)
    return i === -1 ? 100 + KINDS.indexOf(k) : i
  }
  const list = KINDS.filter((k) => k.category === category).sort((a, b) => rank(a) - rank(b))
  if (gender === 'all') return list
  const fits = list.filter((k) => kindAllowed(k.id, gender))
  return includeOther ? [...fits, ...list.filter((k) => !kindAllowed(k.id, gender))] : fits
}

/** Kiểu đồ này có hợp với giới tính đang chọn không. */
export function kindAllowed(kind: KindId, gender: Gender | undefined | null): boolean {
  if (!gender || gender === 'all') return true
  const g = kindInfo(kind).gender
  return g === 'u' || (g === 'f' && gender === 'female') || (g === 'm' && gender === 'male')
}

const compiled = KINDS.map((k) => ({
  kind: k,
  test: makeContains([...k.keys]),
  requires: 'requires' in k && k.requires ? makeContains([...k.requires]) : null,
  excludes: 'excludes' in k && k.excludes ? makeContains([...k.excludes]) : null,
}))

/** Đoán kiểu dáng từ tên (đã biết loại). */
export function guessKind(name: string, category: Category): KindId {
  const tokens = tokenize(name)
  for (const c of compiled) {
    if (c.kind.category !== category) continue
    if (c.requires && !c.requires(tokens)) continue
    if (c.excludes && c.excludes(tokens)) continue
    if (c.test(tokens)) return c.kind.id
  }
  return DEFAULT_KIND[category]
}

/** Kiểu của một món: lấy kiểu đã lưu, nếu chưa có thì đoán từ tên. */
export function itemKind(item: { kind?: KindId; name: string; category: Category }): KindId {
  if (item.kind && kindInfo(item.kind).category === item.category) return item.kind
  return guessKind(item.name, item.category)
}

// ---------------------------------------------------------------- Hoạ tiết

export const PATTERNS = [
  'solid',
  'stripe',
  'pinstripe',
  'check',
  'houndstooth',
  'geometric',
  'dots',
  'heart',
  'star',
  'floral',
  'leaf',
  'ethnic',
  'animal',
  'zebra',
  'cow',
  'camo',
  'tiedye',
  'lace',
  'sequin',
  'graphic',
] as const
export type Pattern = (typeof PATTERNS)[number]
export const PATTERN_LABEL: Record<Pattern, string> = {
  solid: 'Trơn',
  stripe: 'Kẻ sọc',
  pinstripe: 'Sọc chì',
  check: 'Caro',
  houndstooth: 'Răng sói',
  geometric: 'Hình học',
  dots: 'Chấm bi',
  heart: 'Trái tim',
  star: 'Ngôi sao',
  floral: 'Hoa',
  leaf: 'Lá nhiệt đới',
  ethnic: 'Thổ cẩm',
  animal: 'Da báo',
  zebra: 'Ngựa vằn',
  cow: 'Bò sữa',
  camo: 'Rằn ri',
  tiedye: 'Loang màu',
  lace: 'Ren',
  sequin: 'Kim sa',
  graphic: 'In hình/chữ',
}
export const isPattern = (v: unknown): v is Pattern => PATTERNS.includes(v as Pattern)

/** Thứ tự đoán: cụ thể trước, chung chung sau ("sọc chì" trước "sọc"). */
const PATTERN_KEYS: Array<[Pattern, ReturnType<typeof makeContains>]> = [
  ['pinstripe', makeContains(['sọc chì', 'sọc mảnh', 'kẻ mảnh', 'kẻ sọc mảnh', 'sọc dọc mảnh', 'pinstripe'])],
  ['stripe', makeContains(['kẻ sọc', 'sọc', 'kẻ ngang', 'kẻ dọc', 'stripe', 'striped'])],
  ['houndstooth', makeContains(['houndstooth', 'răng sói', 'răng chó', 'zigzag', 'ziczac'])],
  ['geometric', makeContains(['hình học', 'geometric', 'argyle', 'kẻ thoi', 'quả trám', 'trám'])],
  ['check', makeContains(['caro', 'ca rô', 'kẻ ô', 'kẻ caro', 'plaid', 'tartan', 'check', 'vichy', 'gingham'])],
  ['dots', makeContains(['chấm bi', 'bi', 'polka', 'dot', 'dots'])],
  ['heart', makeContains(['trái tim', 'hình tim', 'heart'])],
  ['star', makeContains(['ngôi sao', 'hình sao', 'star', 'stars'])],
  ['ethnic', makeContains(['thổ cẩm', 'dân tộc', 'boho', 'paisley', 'bohemian'])],
  ['leaf', makeContains(['lá cây', 'nhiệt đới', 'tropical', 'hawaii', 'lá dừa', 'hoạ tiết lá', 'họa tiết lá'])],
  ['floral', makeContains(['hoa', 'hoa nhí', 'floral'])],
  ['zebra', makeContains(['ngựa vằn', 'zebra', 'vằn'])],
  ['cow', makeContains(['bò sữa', 'cow'])],
  ['animal', makeContains(['da báo', 'báo', 'leopard', 'da rắn', 'da trăn'])],
  ['camo', makeContains(['rằn ri', 'camo', 'camouflage'])],
  ['tiedye', makeContains(['loang', 'loang màu', 'tie dye', 'tiedye'])],
  ['lace', makeContains(['ren', 'lace', 'móc len', 'đan móc'])],
  ['sequin', makeContains(['kim sa', 'sequin', 'lấp lánh', 'nhũ', 'glitter', 'đính đá', 'kim tuyến'])],
  ['graphic', makeContains(['in hình', 'in chữ', 'hình in', 'graphic', 'logo', 'họa tiết in', 'hoạ tiết in'])],
]

/** Đoán hoạ tiết từ tên ("áo sơ mi kẻ sọc" → kẻ sọc). Mặc định: trơn. */
export function guessPattern(name: string): Pattern {
  // "hoa tai" là bông tai, không phải hoạ tiết hoa.
  const tokens = tokenize(name.normalize('NFC').toLowerCase().replace(/hoa tai/g, ' '))
  for (const [p, test] of PATTERN_KEYS) if (test(tokens)) return p
  return 'solid'
}
