import { useId, useRef, useState } from "react";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { useApp } from "../store/app";
import { cloudConfigured } from "../store/remote";
import { EditorModal } from "./editor/EditorModal";

const inputClass = "w-full rounded-xl border border-ink/15 bg-card px-3.5 py-3 text-base text-ink outline-none focus:border-brand-deep focus:ring-2 focus:ring-brand/35";

export function OwnerGate({ onClose }: { onClose: () => void }) {
  const { beginEditing } = useApp();
  const emailId = useId();
  const passwordId = useId();
  const request = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    if (!request.current) onClose();
  };

  const submit = async () => {
    if (request.current) return;
    request.current = true;
    setBusy(true);
    setError("");
    try {
      await beginEditing(email.trim(), password);
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Не удалось войти. Попробуйте ещё раз.");
    } finally {
      request.current = false;
      setBusy(false);
    }
  };

  return (
    <EditorModal
      title="Вход для редактора"
      size="sm"
      onClose={close}
      onSave={cloudConfigured ? submit : undefined}
      saveLabel={busy ? "Входим…" : "Войти"}
      busy={busy}
    >
      <div className="flex items-start gap-3 rounded-xl border border-ink/10 bg-card p-4">
        <KeyRound size={19} className="mt-0.5 shrink-0 text-brand-deep" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-ink/80">
          {cloudConfigured
            ? "Введите почту и пароль редактора, заданные в Supabase."
            : "Редактор станет доступен после настройки Supabase по методичке."}
        </p>
      </div>
      {cloudConfigured && (
        <fieldset className="space-y-4" disabled={busy}>
          <div className="space-y-1.5">
            <label htmlFor={emailId} className="block text-sm font-semibold">Почта редактора</label>
            <input id={emailId} name="email" type="email" autoComplete="username" required autoFocus
              className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor={passwordId} className="block text-sm font-semibold">Пароль</label>
            <div className="relative">
              <input id={passwordId} name="password" type={showPassword ? "text" : "password"}
                autoComplete="current-password" required className={inputClass + " pr-12"}
                value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShowPassword((show) => !show)}
                className="absolute inset-y-0 right-1 grid w-10 place-items-center rounded-lg text-ink/60 hover:text-ink"
                aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
        </fieldset>
      )}
      {error && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-ink">
          {error}
        </p>
      )}
    </EditorModal>
  );
}
