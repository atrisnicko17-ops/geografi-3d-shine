import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastInput {
  message: string;
  variant?: ToastVariant;
  durationMs?: number;
}

interface ToastRecord {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (input: ToastInput | string, variant?: ToastVariant) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const DEFAULT_DURATION_MS = 4000;

export function ToastProvider({ children }: { children: React.ReactNode }): JSX.Element {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());
  const seqRef = useRef<number>(0);

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (input: ToastInput | string, variantArg?: ToastVariant) => {
      const message = typeof input === 'string' ? input : input.message;
      const trimmed = message.trim();
      if (!trimmed) return;

      const variant: ToastVariant =
        typeof input === 'string'
          ? (variantArg ?? 'info')
          : (input.variant ?? variantArg ?? 'info');

      const durationMs =
        typeof input === 'string'
          ? DEFAULT_DURATION_MS
          : (input.durationMs ?? DEFAULT_DURATION_MS);

      seqRef.current += 1;
      const id = `toast-${Date.now()}-${seqRef.current}`;

      setToasts((prev) => [...prev.slice(-4), { id, message: trimmed, variant }]);

      // Errors stay until explicitly dismissed; success/info auto-dismiss
      if (variant !== 'error' && durationMs > 0) {
        const timer = window.setTimeout(() => {
          timersRef.current.delete(id);
          setToasts((prev) => prev.filter((item) => item.id !== id));
        }, durationMs);
        timersRef.current.set(id, timer);
      }
    },
    []
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="no-print pointer-events-none fixed bottom-4 right-4 z-[95] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
      >
        {toasts.map((toast) => {
          const isError = toast.variant === 'error';
          const isSuccess = toast.variant === 'success';
          const variantClasses = isError
            ? 'toast-surface-error border-rose-300 bg-rose-50 text-rose-900'
            : isSuccess
              ? 'toast-surface-success border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-[var(--ui-border)] bg-[var(--ui-surface)] text-[var(--ui-text)]';

          return (
            <div
              key={toast.id}
              role={isError ? 'alert' : 'status'}
              className={`pointer-events-auto animate-panel-in flex items-start gap-2.5 rounded-xl border px-3.5 py-3 shadow-lg ${variantClasses}`}
            >
              <span className="mt-0.5 shrink-0" aria-hidden="true">
                {isError ? (
                  <AlertCircle className="h-4 w-4 text-rose-600" />
                ) : isSuccess ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Info className="h-4 w-4 text-[var(--ui-accent)]" />
                )}
              </span>
              <p className="min-w-0 flex-1 text-xs font-medium leading-relaxed">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Tutup notifikasi"
                className="-mr-2 -my-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg opacity-75 hover:opacity-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
