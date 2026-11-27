import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

interface ToastAction {
  label: string
  run: () => void
}

interface ToastState {
  id: number
  message: string
  action?: ToastAction
}

type Notify = (message: string, action?: ToastAction) => void

const ToastContext = createContext<Notify>(() => {})

/** Hiện một thông báo nhỏ phía trên thanh điều hướng, tự ẩn sau vài giây. */
export function useToast(): Notify {
  return useContext(ToastContext)
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null)
  const counter = useRef(0)

  const notify = useCallback<Notify>((message, action) => {
    counter.current += 1
    setToast({ id: counter.current, message, action })
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast((cur) => (cur?.id === toast.id ? null : cur)), toast.action ? 5000 : 2800)
    return () => clearTimeout(t)
  }, [toast])

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-[60] flex justify-center px-4"
        role="status"
        aria-live="polite"
      >
        {toast && (
          <div
            key={toast.id}
            className="animate-toast-in pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-zinc-900 py-2 pr-2 pl-4 text-[15px] text-white shadow-lg dark:bg-zinc-100 dark:text-zinc-900"
          >
            <span className="py-1.5">{toast.message}</span>
            {toast.action && (
              <button
                type="button"
                className="min-h-10 rounded-xl px-3 font-semibold text-violet-300 hover:bg-white/10 dark:text-violet-700 dark:hover:bg-black/5"
                onClick={() => {
                  toast.action?.run()
                  setToast(null)
                }}
              >
                {toast.action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}
