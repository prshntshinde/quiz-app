"use client";

import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastType = "success" | "error" | "info";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  toasts: Toast[];
  addToast: (message: string, type?: ToastType) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: ToastType = "info") => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const contextValue = useMemo(
    () => ({ toasts, addToast, removeToast }),
    [toasts, addToast, removeToast]
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

function ToastContainer({
  toasts,
  onRemove,
}: Readonly<{
  toasts: Toast[];
  onRemove: (id: string) => void;
}>) {
  return (
    <div
      className="fixed bottom-4 left-4 right-4 z-50 flex flex-col gap-2 sm:left-auto sm:max-w-md"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
}

const toastStyles = {
  success: { Icon: CircleCheck, className: "bg-success text-success-foreground" },
  error: { Icon: CircleAlert, className: "bg-destructive text-destructive-foreground" },
  info: { Icon: Info, className: "bg-primary text-primary-foreground" },
};

function ToastItem({
  toast,
  onRemove,
}: Readonly<{
  toast: Toast;
  onRemove: (id: string) => void;
}>) {
  const { Icon, className } = toastStyles[toast.type];

  return (
    <div
      className={cn("animate-slide-in flex items-center gap-3 rounded-lg py-1 pl-4 pr-1 text-lg font-medium shadow-lg", className)}
      role={toast.type === "error" ? "alert" : "status"}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1 break-words py-2">{toast.message}</span>
      <button
        type="button"
        onClick={() => onRemove(toast.id)}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm hover:bg-black/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-current"
        aria-label="Dismiss notification"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
