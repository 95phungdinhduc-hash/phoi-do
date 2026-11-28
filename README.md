# Phối Đồ 👗 — gợi ý phối đồ từ tủ đồ của bạn

> Thiết kế & phát triển bởi **LittleDuckii** 🐥

**🔗 Dùng ngay: <https://phoi-do.vercel.app>**

Web app tiếng Việt, ưu tiên điện thoại: nhập các món đồ bạn có, chọn **dịp** và **thời tiết**, app gợi ý
nhiều bộ phối kèm **điểm** và **một câu giải thích** vì sao hợp. Miễn phí, không cần đăng nhập, dữ liệu
chỉ nằm trên máy người dùng.

- Chạy hoàn toàn trên trình duyệt (site tĩnh, không server, không database).
- Cài được lên màn hình chính iPhone/Android (PWA), vẫn mở được khi mạng yếu/mất mạng.
- Tự đổi giao diện sáng/tối theo cài đặt của máy.

## Giao diện

- Icon riêng: chiếc váy phối 3 khối màu trên móc treo, nền tím – hồng (tạo bằng code, xem `public/icons/`).
- Font **Be Vietnam Pro** (thiết kế cho tiếng Việt) + **Playfair Display** cho tiêu đề kiểu tạp chí thời trang —
  tự lưu trữ cùng web, không gọi Google Fonts.
- Mỗi món đồ có **hình minh hoạ vector tô đúng màu** (áo thun, sơ mi, len, áo khoác, quần, short, chân váy, đầm,
  sneaker, cao gót, bốt, sandal, giày lười, túi, balo, kính, mũ, đồng hồ, thắt lưng, khăn, trang sức) —
  xem `src/components/Garment.tsx`.
- Mỗi bộ đồ được dựng thành **phối cảnh** (áo khoác sau áo, quần/váy, đôi giày, túi, trang sức và phụ kiện hai bên)
  trên nền ánh màu của chính bộ đó, kèm vòng điểm số.
- Chế độ sáng/tối tự theo máy, hiệu ứng nhẹ nhàng (tự tắt nếu máy bật "giảm chuyển động").
- **Màu giao diện theo người dùng:** chọn **Nữ** → giao diện **hồng**, **Nam** → **xanh dương**, **Cả nam & nữ** →
  tím hồng (mặc định). Đổi ở nút góc trên; thanh trạng thái điện thoại cũng đổi màu theo. Bảng màu nằm trong
  `src/index.css` (thuộc tính `data-theme` trên thẻ `<html>`), mọi lớp `accent-*` tự lấy màu của giao diện đang dùng.

## Kiểu dáng, màu, hoạ tiết & giới tính

- **215 kiểu dáng** chia theo 8 loại, mỗi kiểu có hình minh hoạ riêng (bảng chọn hiện kiểu phổ biến trước, bấm
  "Xem thêm" để mở hết):
  - **Áo (26):** thun, thun oversize, baby tee, thun dài tay, polo, henley, sơ mi dài/ngắn tay, sơ mi oversize,
    sơ mi cổ Cuba/hawaii, blouse, peplum, croptop, hai dây, cổ yếm, quây, trễ vai, ba lỗ, bodysuit, corset,
    cổ lọ, len, len cổ V, len gile, nỉ, áo thể thao.
  - **Áo khoác (20):** blazer, măng tô, trench coat, áo dạ hai hàng khuy, tweed, áo khoác ngắn/jean, sơ mi khoác,
    khoác da, da lót lông, bomber, varsity, hoodie, áo gió, cardigan, kimono, poncho, áo phao, parka, lông cừu, gile.
  - **Quần & chân váy (27):** jean, tây, tây xếp ly, kaki, ống rộng, ống loe, skinny, đũi/linen, jogger, túi hộp,
    short, lửng/bermuda, đi biển, biker, legging, culottes, lưng bèo, quần giả váy; chân váy chữ A, xếp ly, bút chì,
    ngắn, dài, quấn, jean, đuôi cá, voan xoè.
  - **Váy/đầm & đồ liền (19):** xoè, maxi, mini, hai dây, ôm, sơ mi, quấn, len, thun, tầng, trễ vai, đuôi cá,
    dạ hội, babydoll, áo dài, sườn xám, jumpsuit, playsuit, yếm.
  - **Giày (23):** sneaker, sneaker cổ cao, đế độn, slip-on, chạy bộ, đá bóng, giày lười, giày tây, cao gót,
    sandal cao gót, đế xuồng, búp bê, Mary Jane, mule, sandal, đế cói, dép lê, dép tông, dép bông, bốt cổ ngắn,
    chelsea, combat/martin, bốt cao cổ.
  - **Túi (17):** tote, đeo chéo, balo, xách tay, kẹp nách, hobo, bucket, yên ngựa, clutch, ví dài, mini,
    bao tử, messenger, cặp công sở, túi trống, túi rút, giỏ cói.
  - **Trang sức (56)** 💍 — loại riêng từ bản 1.4:
    - *Dây chuyền:* mảnh, mặt đá, chuỗi ngọc trai, choker, thánh giá, thẻ bài, locket, chữ Y, tên/chữ cái,
      nhiều lớp, xích to/cuban, kiềng cổ, vòng cổ bản to, hạt cườm, mặt ngọc bội, mặt Phật/hộ mệnh.
    - *Bông tai:* cơ bản, nụ/đinh tán, khuyên tròn, ôm tai/huggie, ngọc trai, dài/rủ, chùm, tua rua,
      bông tai kẹp (không xỏ), kẹp vành tai/ear cuff, khuyên mũi.
    - *Vòng tay:* vòng tay, lắc mảnh, kiềng tay/bangle, vòng ngọc/cẩm thạch, trầm hương, vòng đá/chuỗi hạt,
      charm, lắc đính đá/tennis, vòng da, chỉ đỏ/dây bện, vòng hở/cuff, lắc chân.
    - *Nhẫn:* trơn/cưới, đính đá/kim cương, xếp chồng, mặt vuông/signet, nhẫn đôi, bản to/đá lớn, nhẫn hở, nhẫn mảnh.
    - *Khác:* vương miện/tiara, trâm cài tóc, cài áo, ghim cài ve áo, kẹp cà vạt, khuy măng sét, dây đeo kính,
      dây xích eo/body chain, bộ trang sức.
    - Hình vẽ có **viên đá lấp lánh** (trong suốt với màu kim loại; ánh theo màu món đồ nếu là đá màu) và ánh ngọc trai.
    - Món cũ từng lưu là "Phụ kiện" nhưng thật ra là trang sức (dây chuyền, bông tai, nhẫn…) được **tự chuyển**
      sang "Trang sức" khi mở app hoặc nhập file sao lưu.
  - **Phụ kiện (27):** kính mát, kính gọng, mũ lưỡi trai, bucket, rộng vành, mũ len, mũ nồi, mũ phớt, visor,
    nón lá, mũ bảo hiểm, đồng hồ, đồng hồ thông minh, thắt lưng, dây đeo quần, khăn, bandana, khăn cài túi ngực,
    cà vạt, nơ đeo cổ, kẹp tóc, băng đô, cột tóc, găng tay, tất, khẩu trang, ô/dù.
- **46 màu** chia nhóm: trung tính (trắng, kem, be, kaki, camel, xám nâu, nâu, socola, xám nhạt, xám, xám than,
  đen, navy, xanh jean, jean nhạt), ánh kim (bạc, vàng gold, vàng hồng, đồng), đỏ & hồng, cam & vàng, xanh lá, xanh dương, tím.
  Luật màu có thêm "tông": hai màu nổi cùng tông pastel / tông đất / gam trầm được khen là hài hoà; màu ánh kim
  được coi như trung tính.
- **20 hoạ tiết**: trơn, kẻ sọc, sọc chì, caro, răng sói, hình học, chấm bi, trái tim, ngôi sao, hoa, lá nhiệt đới,
  thổ cẩm, da báo, ngựa vằn, bò sữa, rằn ri, loang màu, ren, kim sa, in hình/chữ. Luật: 1 món có hoạ tiết làm điểm
  nhấn được cộng điểm; từ 2 món có hoạ tiết trở lên bị trừ điểm (rối mắt).
- **Giới tính** (nút ở góc trên, hỏi ở lần mở đầu tiên): Nữ / Nam / Tất cả. Khi chọn Nam, app bỏ qua váy, chân váy,
  cao gót… khi phối (và ngược lại với cà vạt, nơ đeo cổ khi chọn Nữ); tủ đồ mẫu, danh sách kiểu dáng và **màu giao
  diện** (hồng / xanh dương / tím hồng) cũng đổi theo.
- Tên món được đoán tự động ra cả loại, kiểu dáng, màu và hoạ tiết (ví dụ "áo sơ mi hawaii xanh coban" → sơ mi cổ
  Cuba, xanh coban, hoạ tiết lá nhiệt đới). Danh mục ở `src/engine/kinds.ts` và `src/engine/colors.ts`, hình vẽ ở
  `src/components/garmentShapes.ts`.

## Tính năng

| Tab | Làm được gì |
| --- | --- |
| **Tủ đồ** | Thêm / sửa / xoá món (tên, loại, màu, phong cách, mùa). Gõ tên là app tự đoán loại + màu. **Nhập nhanh**: dán nhiều dòng, mỗi dòng một món, app đoán rồi cho sửa trước khi lưu. **Tủ đồ mẫu** ~20 món (có cả trang sức) để thử. **Xuất/nhập file JSON** để sao lưu, chuyển máy. |
| **Phối đồ** | Chọn dịp (Đi làm, Đi chơi, Hẹn hò, Đi tiệc, Thể thao, Ở nhà) + thời tiết (Nóng, Mát, Lạnh) → 6 bộ gợi ý, sắp xếp theo điểm. Nút **Phối lại**, **♥ Lưu**, **Chia sẻ** (Web Share hoặc sao chép). |
| **Yêu thích** | Xem lại các bộ đã lưu (vẫn còn dù món đã bị xoá khỏi tủ). |
| **ⓘ Giới thiệu** | Cách dùng, quyền riêng tư, hướng dẫn cài lên màn hình chính. |

### Luật phối đồ (tóm tắt)

- Mỗi bộ = (Áo + Quần/Chân váy) **hoặc** Váy/Đầm, + Giày, + Áo khoác (khi trời mát/lạnh), + Túi, + Trang sức, + Phụ kiện
  (tuỳ chọn; đi tiệc và hẹn hò thì hay thêm trang sức hơn, thể thao thì ít).
- **Màu (45% điểm):** màu trung tính (trắng, kem, be, nâu, xám, đen, navy, xanh jean) hợp mọi màu. Đẹp nhất khi có 0–1 màu nổi;
  2 màu nổi chỉ được điểm cao nếu *tương đồng* (gần nhau trên bánh xe màu) hoặc *tương phản bổ trợ* (đối diện nhau);
  từ 3 màu nổi bị trừ mạnh. Có thưởng cho các cặp kinh điển (trắng – navy, đen – be, xám – hồng…).
- **Hợp dịp (35%):** mỗi phong cách có mức độ hợp với từng dịp (ví dụ Công sở rất hợp Đi làm).
- **Hợp thời tiết (20%):** món mùa nóng giữa trời lạnh bị trừ; trời lạnh thì ưu tiên có áo khoác.
- Chọn các bộ **đa dạng** (hạn chế lặp lại cùng một món) và có chút ngẫu nhiên để "Phối lại" ra bộ mới.

## Chạy trên máy tính (cho người phát triển)

Cần [Node.js](https://nodejs.org) 20.19 trở lên.

```bash
npm install        # cài thư viện (chỉ cần lần đầu)
npm run dev        # chạy thử ở http://localhost:5173
npm test           # chạy bộ test (luật màu, bộ đoán tiếng Việt, bộ sinh outfit, sao lưu)
npm run build      # build ra thư mục dist/ (site tĩnh)
npm run preview    # xem thử bản build ở http://localhost:4173 (có service worker)
```

## Cấu trúc thư mục

```
src/
  engine/          ← BỘ MÁY PHỐI ĐỒ (độc lập với giao diện)
    catalog.ts       loại đồ, phong cách, mùa, dịp, thời tiết + nhãn tiếng Việt
    colors.ts        46 màu (theo nhóm, tông) + luật phối màu + chấm điểm màu
    parse.ts         đoán Loại/Màu/Phong cách/Mùa từ tên tiếng Việt (cả khi gõ không dấu)
    kinds.ts         215 kiểu dáng (56 trang sức), 20 hoạ tiết, giới tính + đoán kiểu/hoạ tiết
    text.ts          bỏ dấu, tách từ, so khớp từ khoá tiếng Việt
    score.ts         chấm điểm một bộ (màu + dịp + thời tiết)
    explain.ts       viết câu giải thích ngắn
    generate.ts      sinh các bộ đồ, chọn bộ đa dạng
    index.ts         giao diện OutfitEngine (chỗ cắm "Nhờ AI phối" sau này)
    *.test.ts        test
  pages/           ← các màn hình (Tủ đồ, Phối đồ, Yêu thích, Giới thiệu, form…)
  components/      ← nút, thẻ outfit, bảng trượt, thông báo…
  lib/             ← lưu localStorage, xuất/nhập JSON, chia sẻ, màu giao diện (theme.ts)
  data/sample.ts   ← tủ đồ mẫu
public/            ← icon, manifest PWA, ảnh chia sẻ
pwa/sw-template.js ← mẫu service worker (tự sinh dist/sw.js khi build)
vercel.json        ← header bảo mật + cache cho Vercel
```

## Đưa web lên mạng (Vercel, miễn phí, chạy 24/7)

Web là site tĩnh nên Vercel phục vụ trực tiếp — **máy tính của bạn không cần bật**.

1. **Đưa code lên GitHub** (một lần, đã làm xong — repo: <https://github.com/95phungdinhduc-hash/phoi-do>):
   ```bash
   git remote add origin https://github.com/<tên-github-của-bạn>/phoi-do.git
   git push -u origin main
   ```
   (Hoặc dùng GitHub CLI: `gh repo create phoi-do --private --source=. --push`.)
2. **Kết nối Vercel** (một lần, đã làm xong): vào <https://vercel.com/new> → *Continue with GitHub* → chọn repo `phoi-do`
   → **Import**. Vercel tự nhận ra Vite (Build: `npm run build`, Output: `dist`) → bấm **Deploy**.
3. Sau ~1 phút web chạy tại <https://phoi-do.vercel.app>. Muốn đổi tên miền: *Project → Settings → Domains*
   (nhớ sửa luôn các dòng `og:url`, `og:image`, `canonical` trong `index.html`).

## Cập nhật web sau này

Vercel đã nối với GitHub nên **mỗi lần push lên nhánh `main` là web tự deploy lại** (khoảng 1 phút):

```bash
# sửa code xong…
npm test && npm run build      # kiểm tra không lỗi
git add -A
git commit -m "Mô tả thay đổi"
git push
```

- Sửa nhỏ (ví dụ chữ trong README) có thể sửa thẳng trên github.com → *Commit changes* → web cũng tự cập nhật.
- Push lên nhánh khác (không phải `main`) → Vercel tạo **bản xem trước** với link riêng, không ảnh hưởng web chính.
- Deploy hỏng? Vào Vercel → *Deployments* → chọn bản cũ → **Promote to Production** để quay lại.
- Người dùng đã cài app lên màn hình chính sẽ nhận bản mới ở lần mở kế tiếp khi có mạng.

## Quyền riêng tư

- Tủ đồ, bộ yêu thích, lựa chọn dịp/thời tiết lưu trong `localStorage` của trình duyệt, **không gửi đi đâu**.
- Không tài khoản, không cookie theo dõi, không quảng cáo, không công cụ phân tích.
- `vercel.json` đặt Content-Security-Policy chỉ cho phép tải tài nguyên từ chính trang web.

## Thêm AI sau này ("Nhờ AI phối") — CHƯA bật

Phần phối đồ đã tách thành module `src/engine/` với giao diện chung:

```ts
// src/engine/index.ts
export interface OutfitEngine {
  id: string
  label: string
  mix(items: WardrobeItem[], request: MixRequest): Promise<Outfit[]>
}
export const ruleEngine: OutfitEngine = { … }   // hiện tại: phối theo luật màu, chạy trên máy
```

Để thêm AI, tạo `aiEngine` cùng kiểu, gọi tới **API của chính web này** (`/api/ai-outfits`), rồi thêm một công
tắc "Nhờ AI phối" ở trang Phối đồ. **Nguyên tắc an toàn bắt buộc:**

1. **Không bao giờ để API key trong code frontend.** Mọi thứ trong `src/` đều bị gửi xuống trình duyệt người
   dùng — ai cũng đọc được. Cũng **không** đặt key trong biến môi trường có tiền tố `VITE_` (Vite sẽ nhúng
   chúng vào frontend).
2. **Gọi AI qua Vercel Serverless Function**: tạo file `api/ai-outfits.ts` ở thư mục gốc. Code này chạy trên
   máy chủ Vercel, người dùng không thấy.
3. **Key để trong biến môi trường của Vercel**: *Project → Settings → Environment Variables* → thêm
   `GEMINI_API_KEY` (hoặc `OPENROUTER_API_KEY`). Không commit file `.env` lên GitHub.
4. **Giới hạn số lượt mỗi người mỗi ngày** (ví dụ 10 lượt/IP/ngày) để không bị lạm dụng làm cháy tiền/hạn mức:
   dùng Upstash Redis (cài từ *Vercel → Storage/Marketplace*, miễn phí ở mức nhỏ) với thư viện `@upstash/ratelimit`.
5. Kiểm tra dữ liệu gửi lên (tối đa ~200 món, tên ≤ 120 ký tự), giới hạn độ dài câu trả lời, chỉ gửi tên/loại/màu
   (không gửi thông tin cá nhân). Đặt **giới hạn chi tiêu** trong trang quản lý của Gemini/OpenRouter.
6. Cập nhật trang "Giới thiệu & Quyền riêng tư": khi người dùng **chủ động bật** chế độ AI, danh sách món đồ sẽ
   được gửi tới nhà cung cấp AI để xử lý.
7. Nếu AI lỗi hoặc hết lượt → tự quay về `ruleEngine` để app vẫn dùng được.

Phác thảo (cần đối chiếu tài liệu mới nhất của Vercel/Gemini/Upstash khi làm thật):

```ts
// api/ai-outfits.ts — chạy trên server Vercel, KHÔNG nằm trong src/
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),                      // UPSTASH_REDIS_REST_URL / _TOKEN trong biến môi trường Vercel
  limiter: Ratelimit.fixedWindow(10, '1 d'),   // 10 lượt / người / ngày
})

export async function POST(request: Request): Promise<Response> {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const { success } = await ratelimit.limit(`ai:${ip}`)
  if (!success) return Response.json({ error: 'Hết lượt hôm nay, mai thử lại nhé.' }, { status: 429 })

  const body = await request.json().catch(() => null)
  // TODO: kiểm tra body.items (mảng ≤ 200 món, mỗi món {name, category, color}), body.occasion, body.weather

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL}:generateContent`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY! },
      body: JSON.stringify({ /* prompt: tủ đồ + dịp + thời tiết, yêu cầu trả về JSON các bộ */ }),
    },
  )
  if (!res.ok) return Response.json({ error: 'AI đang bận, thử lại sau.' }, { status: 502 })
  // TODO: đọc kết quả, kiểm tra mọi id món có thật trong tủ, trả về đúng kiểu Outfit[]
  return Response.json({ outfits: [] })
}
```

## Kiểm thử đã có

- `src/engine/colors.test.ts` — luật phối màu (trung tính, tương đồng/tương phản, chỏi màu, cặp kinh điển, giới hạn điểm).
- `src/engine/parse.test.ts` — đoán Loại/Màu từ tiếng Việt (có dấu, không dấu, "quần jean xanh" → xanh jean, "chân váy" → Quần…).
- `src/engine/kinds.test.ts` — đoán kiểu dáng & hoạ tiết (có hơn 50 ca trang sức), luật hoạ tiết, lọc theo giới tính, tủ đồ mẫu Nam/Nữ, bộ đi tiệc có trang sức.
- `src/engine/generate.test.ts` — bộ đồ hợp lệ, sắp xếp theo điểm, không trùng, "Phối lại" ra bộ khác, thời tiết/dịp được tôn trọng.
- `src/lib/backup.test.ts` — xuất/nhập file JSON, bỏ qua dữ liệu hỏng.
- `src/lib/storage.test.ts` — món trang sức cũ lưu ở "Phụ kiện" được tự chuyển sang "Trang sức".

## Nhà phát triển

**LittleDuckii** 🐥 — thiết kế & phát triển Phối Đồ.
