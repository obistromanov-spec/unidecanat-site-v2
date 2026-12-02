import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CodeBlock({ lang, code }: { lang?: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="group/code relative mt-3 overflow-hidden rounded-xl border border-white/10 bg-panel-2">
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-1.5">
        <span className="flex gap-1">
          <span className="h-2 w-2 rounded-full bg-white/20" />
          <span className="h-2 w-2 rounded-full bg-white/20" />
        </span>
        {lang && (
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand/80">{lang}</span>
        )}
        <button
          type="button"
          onClick={copy}
          className="ml-auto flex items-center gap-1.5 rounded-md px-2 py-1 text-[10.5px] font-semibold text-white/50 transition-colors hover:bg-white/10 hover:text-white"
        >
          {copied ? <Check size={11} className="text-brand" /> : <Copy size={11} />}
          {copied ? "Скопировано" : "Копировать"}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3.5">
        <code className="font-mono text-[12px] leading-[1.75] whitespace-pre text-brand/90">{code}</code>
      </pre>
    </div>
  );
}
