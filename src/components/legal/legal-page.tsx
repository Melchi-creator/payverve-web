import type { ReactNode } from "react";

/**
 * Marks text that PayVerve must supply before launch (company details, fees,
 * dates). Highlighted so it can't be missed, and easy to find: search the
 * code for "<Fill>".
 */
export function Fill({ children }: { children: ReactNode }) {
  return (
    <mark className="rounded bg-warning-50 px-1 py-0.5 font-medium text-warning-600 ring-1 ring-warning-600/30">
      [{children}]
    </mark>
  );
}

export type LegalSection = { id: string; title: string; body: ReactNode };

export function LegalPage({
  title,
  summary,
  updated,
  sections,
}: {
  title: string;
  summary: ReactNode;
  updated: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
      <div role="note" className="mb-10 rounded-2xl border border-warning-600/30 bg-warning-50 p-5 text-sm leading-relaxed text-warning-600">
        <p className="font-semibold">Draft for legal review, not yet in force</p>
        <p className="mt-1">
          This is a working draft based on how PayVerve Business works today. It must be reviewed by PayVerve&apos;s legal
          and compliance advisers, and every highlighted <Fill>item</Fill> filled in, before it is published as final.
        </p>
      </div>

      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="lg:sticky lg:top-24">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">On this page</p>
            <ol className="mt-3 space-y-1.5 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="flex gap-2 text-muted hover:text-brand-700">
                    <span className="w-5 shrink-0 tabular-nums">{i + 1}.</span>
                    <span>{s.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <article className="min-w-0">
          <h1 className="text-[32px] font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-muted">Last updated: {updated}</p>
          <div className="mt-6 rounded-2xl bg-brand-50/70 p-5 text-[15px] leading-relaxed text-brand-900 ring-1 ring-brand-100">
            {summary}
          </div>

          <div className="mt-10 space-y-10">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-24">
                <h2 className="text-xl font-semibold tracking-tight">
                  {i + 1}. {s.title}
                </h2>
                <div className="legal-body mt-3 space-y-3 text-[15px] leading-relaxed text-ink/85">{s.body}</div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
