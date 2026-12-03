import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Check, X } from "lucide-react";

// Стек открытых модалок: Escape закрывает только верхнюю.
let modalStack: symbol[] = [];
let lockCount = 0;

function useModalBehavior(onClose: () => void, onPaste?: (event: ClipboardEvent) => void) {
  // актуальный обработчик храним в ref, чтобы эффект выполнялся один раз
  // и не менял порядок модалок в стеке при перерисовках
  const cb = useRef(onClose);
  cb.current = onClose;
  const paste = useRef(onPaste);
  paste.current = onPaste;

  useEffect(() => {
    const id = Symbol("modal");
    modalStack.push(id);
    lockCount += 1;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && modalStack[modalStack.length - 1] === id) {
        e.stopPropagation();
        cb.current();
      }
    };
    window.addEventListener("keydown", onKey, true);
    const handlePaste = (event: ClipboardEvent) => {
      if (modalStack[modalStack.length - 1] === id) paste.current?.(event);
    };
    window.addEventListener("paste", handlePaste, true);

    return () => {
      modalStack = modalStack.filter((x) => x !== id);
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("paste", handlePaste, true);
    };
  }, []);
}

const sizes = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
} as const;

interface ModalProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  onSave?: () => void;
  onPaste?: (event: ClipboardEvent) => void;
  saveLabel?: string;
  busy?: boolean;
  size?: keyof typeof sizes;
  children: ReactNode;
  /** Дополнительные кнопки слева от «Отмена». */
  extra?: ReactNode;
}

export function EditorModal({
  title,
  subtitle,
  onClose,
  onSave,
  onPaste,
  saveLabel = "Сохранить",
  busy = false,
  size = "lg",
  children,
  extra,
}: ModalProps) {
  useModalBehavior(onClose, onPaste);
  const titleId = useId();
  // z-index фиксируется в момент открытия: вложенные модалки всегда выше родительских
  const [z] = useState(() => 60 + modalStack.length);

  return createPortal(
    <motion.div
      style={{ zIndex: z }}
      className="no-print fixed inset-0 flex items-center justify-center bg-panel/65 p-3 backdrop-blur-sm sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      onClick={onClose}
    >
      <motion.form
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-busy={busy}
        className={`flex max-h-[92vh] w-full ${sizes[size]} flex-col overflow-hidden rounded-2xl bg-paper shadow-lift ring-1 ring-black/15`}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) onSave?.();
        }}
      >
        <div className="mock-titlebar flex items-center gap-3 px-4 py-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-panel text-[10px] font-black text-brand">
            1С
          </span>
          <div className="min-w-0 flex-1">
            <div id={titleId} className="truncate font-display text-[14px] font-bold text-onbrand">{title}</div>
            {subtitle && <div className="truncate text-[11px] text-onbrand/60">{subtitle}</div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-lg p-1.5 text-onbrand/60 transition-colors hover:bg-black/10"
            aria-label="Закрыть"
          >
            <X size={17} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">{children}</div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-ink/10 bg-paper-2/70 px-5 py-3">
          {extra}
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-xl border border-ink/15 px-4 py-2.5 text-[13px] font-semibold text-ink/70 transition-colors hover:bg-white"
          >
            Отмена
          </button>
          {onSave && (
            <button
              type="submit"
              disabled={busy}
              className="flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-[13px] font-bold text-onbrand ring-1 ring-brand-deep/50 transition-colors hover:bg-brand-2 disabled:opacity-60"
            >
              <Check size={15} strokeWidth={2.6} />
              {saveLabel}
            </button>
          )}
        </div>
      </motion.form>
    </motion.div>,
    document.body
  );
}

// ---------------------------------------------------------------------------
// Подтверждение действий (вместо window.confirm)
// ---------------------------------------------------------------------------

export interface ConfirmOpts {
  title: string;
  text?: string;
  confirmLabel?: string;
}

type ConfirmFn = (opts: ConfirmOpts) => Promise<boolean>;

const ConfirmCtx = createContext<ConfirmFn>(async () => false);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ opts: ConfirmOpts; resolve: (v: boolean) => void } | null>(
    null
  );

  const confirm = useCallback<ConfirmFn>(
    (opts) => new Promise<boolean>((resolve) => setState({ opts, resolve })),
    []
  );

  const close = useCallback(
    (v: boolean) => {
      state?.resolve(v);
      setState(null);
    },
    [state]
  );

  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      {state && (
        <EditorModal
          title={state.opts.title}
          size="sm"
          onClose={() => close(false)}
          onSave={() => close(true)}
          saveLabel={state.opts.confirmLabel ?? "Подтвердить"}
        >
          {state.opts.text && (
            <p className="text-[13.5px] leading-relaxed text-ink/70">{state.opts.text}</p>
          )}
        </EditorModal>
      )}
    </ConfirmCtx.Provider>
  );
}

export function useConfirm() {
  return useContext(ConfirmCtx);
}
