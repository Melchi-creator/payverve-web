import { CopyButton } from "@/components/ui/copy";

/** Dark code panel with a label and a copy button, as used in the API pages. */
export function CodeBlock({ label, code }: { label: string; code: string }) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-brand-950 ring-1 ring-brand-900">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <span className="text-xs font-medium text-brand-200">{label}</span>
        <CopyButton value={code} className="!h-7 !border-white/15 !bg-white/10 !text-white hover:!bg-white/20" />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-brand-50"><code>{code}</code></pre>
    </div>
  );
}
