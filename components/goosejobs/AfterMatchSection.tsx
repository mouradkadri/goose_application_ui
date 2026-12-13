import type { ReactNode } from "react";
import { Building2, MousePointerClick } from "lucide-react";

/**
 * "Then it helps you apply": a bento grid of the four shipped features, each with a tiny
 * mock of the real UI, then one "Coming next" strip for what isn't built yet (Chrome
 * autofill, Company intel) and a CTA. Mock data is fictional, same jobs as the rest of the page.
 * When a "next" item ships, move it into the grid.
 */

function Card({ title, text, children, className = "" }: { title: string; text: string; children: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col overflow-hidden rounded-2xl border-2 border-gj-ink bg-white shadow-[3px_4px_0_var(--color-gj-ink)] ${className}`}>
      <div aria-hidden className="relative flex flex-1 flex-col justify-center border-b-2 border-gj-ink/10 bg-goose-teal-soft/60 p-5">
        {children}
      </div>
      <div className="p-5">
        <h3 className="gj-h3 text-gj-ink">{title}</h3>
        <p className="mt-1.5 text-[15px] leading-relaxed text-gj-ink/70">{text}</p>
      </div>
    </div>
  );
}

/* ---------- mini previews ---------- */

const KANBAN = [
  { col: "Applied", n: 4, cards: [["Python Developer", "Medina Soft"], ["Data Engineer", "Northbeam"]] },
  { col: "Interview", n: 2, cards: [["Junior AI Engineer", "Kite Analytics"]] },
  { col: "Offer", n: 1, cards: [["Junior ML Engineer", "Olive Labs"]] },
];

function MiniKanban() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {KANBAN.map((k, ci) => (
        // phones show the last two columns only, so titles don't truncate
        <div key={k.col} className={`rounded-xl bg-white/70 p-2.5 ${ci === 0 ? "hidden sm:block" : ""}`}>
          <div className="mb-2 flex items-center justify-between px-0.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-gj-ink/75">
            {k.col}
            <span className="rounded-full bg-gj-ink/10 px-1.5 text-[10.5px] text-gj-ink/70">{k.n}</span>
          </div>
          <div className="space-y-2">
            {k.cards.map(([t, co]) => (
              <div
                key={t}
                className={`rounded-lg border bg-white px-2.5 py-2 ${ci === 2 ? "border-[#16a34a]/50 shadow-[0_0_0_3px_rgba(22,163,74,0.12)]" : "border-gj-line"}`}
              >
                <div className="truncate text-[12.5px] font-semibold text-gj-ink">{t}</div>
                <div className="truncate text-[11px] text-gj-muted">{co}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function MiniDoc() {
  return (
    <div className="mx-auto max-w-[300px] -rotate-1 rounded-lg border border-gj-line bg-white p-4 shadow-[0_8px_20px_-10px_rgba(40,30,20,0.35)]">
      <div className="text-[11px] text-gj-muted">Dear Kite Analytics team,</div>
      <p className="mt-2 text-[12px] leading-relaxed text-gj-ink/80">
        Your post asks for someone who can ship{" "}
        <mark className="rounded bg-goose-teal/50 px-0.5 text-gj-ink">RAG features in Python</mark>. For my final-year project I built a chatbot
        that…
      </p>
      <div className="mt-3 space-y-1.5">
        <div className="h-1.5 w-full rounded bg-gj-ink/10" />
        <div className="h-1.5 w-5/6 rounded bg-gj-ink/10" />
        <div className="h-1.5 w-2/3 rounded bg-gj-ink/10" />
      </div>
    </div>
  );
}

function MiniChat() {
  return (
    <div className="space-y-2.5">
      <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-gj-line bg-white px-3 py-2 text-[12.5px] leading-snug text-gj-ink">
        Tell me about a time a model didn&apos;t work in production.
      </div>
      <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-gj-ink px-3 py-2 text-[12.5px] leading-snug text-white">
        <span className="mb-0.5 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-goose-teal">Your talking point</span>
        Your final-year chatbot: what broke, what you changed, what you learned.
      </div>
    </div>
  );
}

const FIT = [
  { skill: "Python", v: 100, ok: "match" },
  { skill: "RAG", v: 90, ok: "match" },
  { skill: "Docker", v: 55, ok: "partial" },
  { skill: "Kubernetes", v: 12, ok: "gap" },
] as const;

function MiniFit() {
  const color = { match: "#16a34a", partial: "#c27a12", gap: "#c2352a" };
  const label = { match: "Match", partial: "Partial", gap: "Gap" };
  return (
    <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {FIT.map((f) => (
        <div key={f.skill}>
          <div className="mb-1 flex items-baseline justify-between text-[12.5px]">
            <span className="font-semibold text-gj-ink">{f.skill}</span>
            <span className="text-[11px] font-bold uppercase tracking-[0.06em]" style={{ color: color[f.ok] }}>
              {label[f.ok]}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full" style={{ width: `${f.v}%`, background: color[f.ok] }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- section ---------- */

const NEXT = [
  { icon: MousePointerClick, title: "Chrome autofill", text: "Fill company application forms from your profile." },
  { icon: Building2, title: "Company intel", text: "Size, funding and news before you apply." },
];

export function AfterMatchSection() {
  return (
    <section id="features" className="gj-container py-24">
      <h2 className="gj-h2 max-w-2xl">
        Then it helps you apply.
      </h2>
      <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-gj-ink/75">Everything after the match, in the same place as your matches.</p>

      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Application tracker" text="Every job you save moves from applied to interview to offer, on a board or a list.">
          <MiniKanban />
        </Card>
        <Card title="Cover letters" text="A first draft for each job, written from your resume and the job post.">
          <MiniDoc />
        </Card>
        <Card title="Interview prep" text="Likely questions for that role, with talking points from your own experience.">
          <MiniChat />
        </Card>
        <Card className="lg:col-span-2" title="Fit analysis" text="Where you match the job, where you fall short, and what to say about the gaps.">
          <MiniFit />
        </Card>
      </div>

      {/* what isn't built yet: said once, here */}
      <div className="mt-5 flex flex-col gap-4 rounded-2xl border-2 border-dashed border-gj-ink/30 px-5 py-4 sm:flex-row sm:items-center sm:gap-8">
        <span className="shrink-0 -rotate-2 self-start rounded-md border-2 border-gj-ink bg-gj-cream px-2.5 py-0.5 text-[12px] font-bold uppercase tracking-[0.08em] text-gj-ink shadow-[2px_2px_0_var(--color-gj-ink)] sm:self-center">
          Coming next
        </span>
        {NEXT.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-3">
            <Icon className="size-5 shrink-0 text-gj-ink/50" strokeWidth={2.2} aria-hidden />
            <p className="text-[14px] leading-snug text-gj-ink/70">
              <span className="font-semibold text-gj-ink">{title}.</span> {text}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-col items-center gap-3 text-center">
        <a
          href="/register"
          className="group inline-flex h-14 items-center justify-center gap-2.5 rounded-xl border-2 border-gj-ink bg-gj-accent px-8 text-[17px] font-bold text-white shadow-[4px_5px_0_var(--color-gj-ink)] transition hover:-translate-y-0.5 hover:bg-gj-accent-ink hover:shadow-[5px_7px_0_var(--color-gj-ink)] active:translate-y-0.5 active:shadow-[1px_2px_0_var(--color-gj-ink)]"
        >
          Try it on your resume
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>
        <p className="text-sm text-gj-muted">Free to start · No credit card</p>
      </div>
    </section>
  );
}
