import type { ReactNode } from 'react'
import { IconDownload, IconShield, IconSparkles } from '../components/Icons'
import { btn, card, cx } from '../components/ui'

function Block({ icon, title, children }: { icon?: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className={cx(card, 'p-5')}>
      <h2 className="mb-2 flex items-center gap-2 text-base font-bold">
        {icon}
        {title}
      </h2>
      <div className="space-y-2 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">{children}</div>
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
      <Block icon={<IconSparkles className="size-5 text-violet-600 dark:text-violet-400" />} title="Phối Đồ là gì?">
        <p>
          Một công cụ miễn phí giúp bạn mặc gì hôm nay từ chính tủ đồ của mình. Nhập các món bạn có, chọn dịp và thời
          tiết, app sẽ gợi ý nhiều bộ phối kèm điểm số và lý do vì sao hợp.
        </p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Vào <strong>Tủ đồ</strong>: thêm món, nhập nhanh danh sách, hoặc dùng tủ đồ mẫu.</li>
          <li>Vào <strong>Phối đồ</strong>: chọn dịp + thời tiết, bấm “Phối đồ”.</li>
          <li>Bấm <strong>♥ Lưu</strong> bộ bạn thích, xem lại ở tab <strong>Yêu thích</strong>.</li>
        </ol>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Cách chấm điểm: màu trung tính (trắng, đen, xám, be, nâu, navy…) hợp với mọi màu; mỗi bộ nên có 1–2 màu nổi
          hợp nhau; ưu tiên món đúng phong cách của dịp và hợp thời tiết.
        </p>
      </Block>

      <Block icon={<IconShield className="size-5 text-emerald-600 dark:text-emerald-400" />} title="Quyền riêng tư">
        <p>
          <strong>Dữ liệu của bạn chỉ nằm trên máy bạn.</strong> Tủ đồ, bộ yêu thích và lựa chọn của bạn được lưu trong
          bộ nhớ của trình duyệt (localStorage) trên chính thiết bị này.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Không cần tài khoản, không đăng nhập.</li>
          <li>Không gửi tủ đồ lên máy chủ nào, không bán hay chia sẻ dữ liệu.</li>
          <li>Không quảng cáo, không cookie theo dõi, không công cụ phân tích.</li>
          <li>Việc phối đồ được tính toán ngay trên máy bạn.</li>
        </ul>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Như mọi trang web, nhà cung cấp hosting có thể ghi nhật ký truy cập kỹ thuật (ví dụ địa chỉ IP khi tải trang),
          nhưng nội dung tủ đồ của bạn không bao giờ rời khỏi máy. Nếu xoá dữ liệu trình duyệt, tủ đồ cũng mất — hãy
          xuất file sao lưu nếu cần.
        </p>
        <button
          type="button"
          className={cx(btn.base, btn.secondary, 'w-full')}
          onClick={onExport}
          disabled={itemCount === 0}
        >
          <IconDownload className="size-5" />
          Xuất file sao lưu ({itemCount} món)
        </button>
      </Block>

      <Block title="Cài lên màn hình chính">
        <p>Dùng như một ứng dụng, mở nhanh và vẫn chạy khi mạng yếu:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>iPhone (Safari):</strong> bấm nút Chia sẻ <span aria-hidden="true">⬆️</span> → “Thêm vào MH chính”.
          </li>
          <li>
            <strong>Android (Chrome):</strong> bấm menu ⋮ → “Thêm vào màn hình chính” hoặc “Cài đặt ứng dụng”.
          </li>
        </ul>
        {canInstall && (
          <button type="button" className={cx(btn.base, btn.primary, 'w-full')} onClick={onInstall}>
            Cài ứng dụng ngay
          </button>
        )}
      </Block>

      <p className="pb-2 text-center text-xs text-zinc-500 dark:text-zinc-400">Phối Đồ · phiên bản 1.0</p>
    </div>
  )
}
