import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export function ToastContainer() {
  const { toasts, dismissToast } = usePortal();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 left-5 z-50 flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
      role="region"
      aria-live="polite"
      aria-label="إشعارات النظام"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg bg-white transition-all ${
              isSuccess
                ? 'border-teal-200 text-slate-900'
                : isError
                  ? 'border-red-200 text-slate-900'
                  : 'border-slate-200 text-slate-900'
            }`}
          >
            <div
              className={`mt-0.5 shrink-0 ${
                isSuccess ? 'text-teal-700' : isError ? 'text-red-600' : 'text-blue-700'
              }`}
            >
              {isSuccess ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : isError ? (
                <AlertCircle className="w-5 h-5" />
              ) : (
                <Info className="w-5 h-5" />
              )}
            </div>
            <p className="text-sm font-medium leading-snug flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="إغلاق الإشعار"
              className="text-slate-400 hover:text-slate-700 p-1 rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
