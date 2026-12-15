import type { Metadata } from "next"
import { GooseHead } from "@/components/goosejobs/GooseHead";
import Image from "next/image"
import Link from "next/link"
import { fraunces } from "@/components/goosejobs/fraunces"

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
}

/** 404 for unmatched URLs and notFound() calls. Same paper, Fraunces heading and sticker button as the landing page. */
export default function NotFound() {
  return (
    <main className={`${fraunces.variable} landing flex min-h-svh flex-col bg-gj-paper`}>
      <div className="gj-container flex h-16 items-center">
        <Link href="/" className="gj-quack inline-flex items-center gap-2 font-semibold text-gj-ink">
          <GooseHead size={28} />
          GooseJobs
        </Link>
      </div>

      <div className="gj-container flex flex-1 flex-col items-center justify-center pb-20 pt-6 text-center">
        <Image
          src="/goose/goose-lost.webp"
          alt=""
          aria-hidden
          width={657}
          height={800}
          loading="lazy"
          className="h-auto w-[180px] sm:w-[220px]"
        />
        <p className="mt-6 font-mono text-sm font-semibold tracking-wide text-gj-ink/50">404</p>
        <h1 className="gj-h2 mt-2">This page took a wrong turn.</h1>
        <p className="mx-auto mt-4 max-w-md text-[17px] leading-relaxed text-gj-ink/75">
          The link may be old, or the address has a typo. Head back and start from the home page.
        </p>
        <Link
          href="/"
          className="mt-9 inline-flex h-14 items-center justify-center gap-2.5 rounded-xl border-2 border-gj-ink bg-gj-accent px-8 text-[17px] font-bold text-white shadow-[4px_5px_0_var(--color-gj-ink)] transition hover:-translate-y-0.5 hover:bg-gj-accent-ink hover:shadow-[5px_7px_0_var(--color-gj-ink)] active:translate-y-0.5 active:shadow-[1px_2px_0_var(--color-gj-ink)]"
        >
          Back to the home page
        </Link>
      </div>
    </main>
  )
}
