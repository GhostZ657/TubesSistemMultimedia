import { useEffect } from 'react'
import { useApp } from '../context/AppContext'

export default function Toast() {
  const { toast, clearToast } = useApp()
  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(clearToast, 2800)
    return () => clearTimeout(t)
  }, [toast, clearToast])

  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 lg:bottom-8">
      {toast && (
        <div key={toast.id} className="animate-toast pointer-events-auto absolute max-w-sm rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white shadow-xl" style={{ left: '50%' }}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}
