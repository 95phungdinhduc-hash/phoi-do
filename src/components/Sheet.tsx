import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { IconX } from './Icons'

/**
 * Bảng trượt từ dưới lên (bottom sheet) — kiểu hộp thoại quen thuộc trên điện thoại.
 * Chỉ render khi được mở; đóng bằng nút ✕, chạm ra ngoài hoặc phím Esc.
 */
export function Sheet({
  title,
  onClose,
  children,
  footer,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    // Đưa focus vào hộp thoại (trừ khi một ô nhập bên trong đã tự focus).
    if (!panelRef.current?.contains(document.activeElement)) panelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      previousFocus?.focus?.()
    }
  }, [])

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="animate-fade-in absolute inset-0 bg-[#12071f]/50 backdrop-blur-[3px]" onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="animate-sheet-in relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[32px] bg-paper shadow-2xl shadow-fuchsia-950/30 outline-none sm:rounded-[32px] dark:bg-[#16111d]"
      >
        <div className="bg-brand absolute inset-x-0 top-0 h-1 opacity-80" aria-hidden="true" />
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-ink/15 sm:hidden dark:bg-white/20" aria-hidden="true" />
        <header className="flex items-center gap-2 px-5 pt-2 pb-2">
          <h2 id={titleId} className="font-display flex-1 text-[22px] font-bold tracking-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="-mr-2 flex size-11 items-center justify-center rounded-full bg-ink/5 text-ink/60 hover:bg-ink/10 dark:bg-white/8 dark:text-zinc-300 dark:hover:bg-white/12"
          >
            <IconX className="size-5" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-5">{children}</div>
        {footer && (
          <div className="border-t border-ink/8 bg-white/60 px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur dark:border-white/8 dark:bg-white/3">
            {footer}
          </div>
        )}
        {!footer && <div className="pb-[env(safe-area-inset-bottom)]" />}
      </div>
    </div>,
    document.body,
  )
}
