import type { ReactNode } from 'react'
import { IconDownload, IconShield, IconSparkles } from '../components/Icons'
import { BrandDots, btn, card, cx, Wordmark } from '../components/ui'

const VERSION = '1.1'

function Block({ icon, title, children }: { icon?: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className={cx(card, 'animate-rise p-5')}>
      <h2 className="mb-2.5 flex items-center gap-2.5 text-[17px] font-bold">
        {icon && <span className="flex size-8 items-center justify-center rounded-xl bg-fuchsia-500/10">{icon}</span>}
        {title}
      </h2>
      <div className="space-y-2 text-[15px] leading-relaxed text-ink/75 dark:text-zinc-300">{children}</div>
    </section>
  )
}

export function AboutPage({
  canInstall,
  onInstall,
  itemCount,
  onExport,
}: {
  canInstall: boolean
  onInstall: () => void
  itemCount: number
  onExport: () => void
}) {
  return (
    <div className="space-y-4">
      {/* Phần đầu: logo + tên app */}
      <section className={cx(card, 'animate-rise relative overflow-hidden px-5 pt-7 pb-6 text-center')}>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgb(192_38_211/0.18),transparent)]" />
        <img
          src="/icons/icon-192.png"
          alt="Biểu tượng Phối Đồ"
          width={88}
          height={88}
          className="relative mx-auto size-[88px] rounded-[24px] shadow-xl shadow-fuchsia-700/30"
        />
        <h1 className="relative mt-4">
          <Wordmark className="text-[40px] leading-none" />
        </h1>
        <p className="relative mt-2 text-[15px] text-ink/65 dark:text-zinc-400">Hôm nay mặc gì? Để app phối đồ giúp bạn.</p>
        <p className="relative mt-3 flex items-center justify-center gap-2 text-xs font-medium text-ink/50 dark:text-zinc-500">
          <BrandDots className="size-2" /> Phiên bản {VERSION} · Miễn phí
        </p>
      </section>

      {/* Nhà phát triển */}
      <section className="animate-rise bg-brand relative overflow-hidden rounded-[28px] p-[1.5px] shadow-lg shadow-fuchsia-600/20">
        <div className="flex items-center gap-4 rounded-[26.5px] bg-paper/95 px-5 py-4 dark:bg-[#16111d]/95">
          <span className="bg-brand flex size-14 shrink-0 items-center justify-center rounded-2xl text-3xl shadow-md" aria-hidden="true">
            🐥
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-ink/50 uppercase dark:text-zinc-400">Nhà phát triển</p>
            <p className="font-display text-2xl leading-tight font-bold">LittleDuckii</p>
            <p className="text-sm text-ink/60 dark:text-zinc-400">Thiết kế & phát triển Phối Đồ</p>
          </div>
        </div>
      </section>

      <Block icon={<IconSparkles className="size-[18px] text-fuchsia-600 dark:text-fuchsia-300" />} title="Cách dùng">
        <ol className="space-y-2">
          {[
            ['Tủ đồ', 'thêm món, nhập nhanh danh sách, hoặc dùng tủ đồ mẫu.'],
            ['Phối đồ', 'chọn dịp + thời tiết rồi bấm “Phối đồ ngay”.'],
            ['Yêu thích', 'bấm ♥ Lưu bộ bạn thích để xem lại sau.'],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-3">
              <span className="bg-brand flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white">{i + 1}</span>
              <span>
                <strong className="text-ink dark:text-white">{t}:</strong> {d}
              </span>
            </li>
          ))}
        </ol>
        <p className="pt-1 text-sm text-ink/55 dark:text-zinc-400">
          Cách chấm điểm: màu trung tính (trắng, đen, xám, be, nâu, navy…) hợp với mọi màu; mỗi bộ nên có 1–2 màu nổi hợp
          nhau; ưu tiên món đúng phong cách của dịp và hợp thời tiết.
        </p>
      </Block>

      <Block icon={<IconShield className="size-[18px] text-emerald-600 dark:text-emerald-400" />} title="Quyền riêng tư">
        <p>
          <strong className="text-ink dark:text-white">Dữ liệu của bạn chỉ nằm trên máy bạn.</strong> Tủ đồ, bộ yêu thích
          và lựa chọn của bạn được lưu trong bộ nhớ của trình duyệt (localStorage) trên chính thiết bị này.
        </p>
        <ul className="space-y-1.5">
          {[
            'Không cần tài khoản, không đăng nhập.',
            'Không gửi tủ đồ lên máy chủ nào, không bán hay chia sẻ dữ liệu.',
            'Không quảng cáo, không cookie theo dõi, không công cụ phân tích.',
            'Việc phối đồ được tính toán ngay trên máy bạn.',
          ].map((t) => (
            <li key={t} className="flex gap-2">
              <span className="text-emerald-600 dark:text-emerald-400" aria-hidden="true">
                ✓
              </span>
              {t}
            </li>
          ))}
        </ul>
        <p className="text-sm text-ink/55 dark:text-zinc-400">
          Như mọi trang web, nhà cung cấp hosting có thể ghi nhật ký truy cập kỹ thuật (ví dụ địa chỉ IP khi tải trang),
          nhưng nội dung tủ đồ của bạn không bao giờ rời khỏi máy. Nếu xoá dữ liệu trình duyệt, tủ đồ cũng mất — hãy xuất
          file sao lưu nếu cần.
        </p>
        <button type="button" className={cx(btn.base, btn.secondary, 'w-full')} onClick={onExport} disabled={itemCount === 0}>
          <IconDownload className="size-5" />
          Xuất file sao lưu ({itemCount} món)
        </button>
      </Block>

      <Block title="📲 Cài lên màn hình chính">
        <p>Dùng như một ứng dụng thật, mở nhanh và vẫn chạy khi mạng yếu:</p>
        <ul className="space-y-1.5">
          <li>
            <strong className="text-ink dark:text-white">iPhone (Safari):</strong> bấm nút Chia sẻ → “Thêm vào MH chính”.
          </li>
          <li>
            <strong className="text-ink dark:text-white">Android (Chrome):</strong> bấm ⋮ → “Thêm vào màn hình chính”.
          </li>
        </ul>
        {canInstall && (
          <button type="button" className={cx(btn.base, btn.primary, 'shine w-full')} onClick={onInstall}>
            Cài ứng dụng ngay
          </button>
        )}
      </Block>

      <p className="pt-2 pb-2 text-center text-xs text-ink/45 dark:text-zinc-500">
        © {new Date().getFullYear()} <strong className="text-ink/70 dark:text-zinc-300">LittleDuckii</strong> · Phối Đồ v{VERSION}
      </p>
    </div>
  )
}
