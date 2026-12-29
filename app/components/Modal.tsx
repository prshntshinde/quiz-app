"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  children: ReactNode;
  isVisible: boolean;
  onClose: () => void;
  title?: ReactNode;
  /** Fills the screen on navy. Children must render the `modal-title` heading and a way to close. */
  fullScreen?: boolean;
  /** A small alert dialog. Children must render the `modal-description` text and a way to close. */
  isAlert?: boolean;
}

export default function Modal({ children, isVisible, onClose, title = "Modal dialog", fullScreen = false, isAlert = false }: ModalProps) {
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const isOpen = isVisible && mounted;
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isVisible && mounted) {
      previousFocusRef.current = document.activeElement as HTMLElement;
      document.body.style.overflow = "hidden";

      requestAnimationFrame(() => {
        modalRef.current?.focus();
      });
    } else if (!isVisible) {
      document.body.style.overflow = "";

      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
      }
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isVisible, mounted]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }

      if (e.key === "Tab") {
        const focusableElements = modalRef.current?.querySelectorAll(
          'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );

        // Every control can be disabled, for example while deleting. Keep focus off the page behind.
        if (!focusableElements || focusableElements.length === 0) {
          e.preventDefault();
          return;
        }

        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        } else if (document.activeElement === modalRef.current) {
          e.preventDefault();
          if (e.shiftKey) {
            lastElement.focus();
          } else {
            firstElement.focus();
          }
        }
      }
    };

    const handleClick = (e: MouseEvent) => {
      const backdrop = modalRef.current?.parentElement;
      if (backdrop && e.target === backdrop) onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("click", handleClick);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("click", handleClick);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // The browser's own dialog styles shrink it to its content, so reset size and margin.
  const dialogClass = "fixed inset-0 z-[9999] m-0 h-full max-h-none w-full max-w-none border-0 text-foreground";

  if (fullScreen) {
    return createPortal(
      <dialog open className={cn(dialogClass, "dark block bg-stage p-0")} aria-modal="true" aria-labelledby="modal-title">
        <div ref={modalRef} tabIndex={-1} className="h-full overflow-y-auto focus:outline-none [scrollbar-width:thin]">
          {children}
        </div>
      </dialog>,
      document.body
    );
  }

  return createPortal(
    <dialog
      open
      className={cn(dialogClass, "flex items-center justify-center bg-black/60 p-4")}
      role={isAlert ? "alertdialog" : undefined}
      aria-describedby={isAlert ? "modal-description" : undefined}
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className={cn("flex max-h-full w-full flex-col rounded-xl bg-card shadow-lg focus:outline-none", isAlert ? "max-w-lg" : "max-w-3xl")}
      >
        <div className="flex items-center justify-between gap-4 py-3 pl-6 pr-3">
          <h2 id="modal-title" className="text-2xl font-bold leading-snug">
            {title}
          </h2>
          {!isAlert && (
            <button
              type="button"
              onClick={onClose}
              className="btn-icon focus-ring"
              aria-label="Close"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="overflow-y-auto px-6 pb-6 pt-3 [scrollbar-width:thin]">{children}</div>
      </div>
    </dialog>,
    document.body
  );
}
