'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Icon } from './ui';

/**
 * Native <dialog> opened with showModal(): the browser handles the focus
 * trap, Escape to close and inert background.
 */
export function Dialog({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handleClose = () => {
      returnFocus.current?.focus?.();
      if (open) onClose();
    };
    el.addEventListener('close', handleClose);
    return () => el.removeEventListener('close', handleClose);
  }, [open, onClose]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={`m-auto w-[calc(100%-1.5rem)] ${wide ? 'max-w-3xl' : 'max-w-md'} rounded-xl border border-line bg-surface p-0 text-ink shadow-3 backdrop:bg-transparent open:motion-safe:animate-enter`}
    >
      {open && (
        <div className="flex max-h-[85vh] flex-col">
          <div className="flex items-start justify-between gap-4 px-6 pb-2 pt-5">
            <h2 id={titleId} className="pt-1.5 text-h2">
              {title}
            </h2>
            <button type="button" onClick={onClose} className="-mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill text-muted transition-colors duration-fast hover:bg-raised hover:text-ink" aria-label="Close dialog">
              <Icon name="close" />
            </button>
          </div>
          <div className="overflow-y-auto px-6 pb-5 pt-2">{children}</div>
          {footer && <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line px-6 py-4">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}
