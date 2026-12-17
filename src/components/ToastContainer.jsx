import React from 'react'
import { CheckCircle2, AlertCircle, Sparkles, X } from 'lucide-react'

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null

  const styles = {
    success: 'bg-[#EEFDF5] border-emerald-200 text-emerald-900',
    error: 'bg-[#FFF5F7] border-pink-200 text-rose-900',
    info: 'bg-[#F7F3FF] border-purple-200 text-purple-950',
  }

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />,
    info: <Sparkles className="w-5 h-5 text-violet-500 shrink-0" />,
  }

  return (
    <div className="fixed top-16 lg:top-auto lg:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`animate-pop-in flex items-start gap-3 p-4 rounded-3xl border-2 shadow-lg shadow-purple-200/40 ${styles[toast.type] || styles.info}`}
        >
          {icons[toast.type] || icons.info}
          <p className="text-sm font-semibold flex-1 leading-snug">{toast.message}</p>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="p-1 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
            aria-label="Dismiss message"
          >
            <X className="w-4 h-4 opacity-60" />
          </button>
        </div>
      ))}
    </div>
  )
}
