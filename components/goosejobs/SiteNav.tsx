"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { openTour } from "./tour";

const LINKS = [
  { label: "How it works", tour: true },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

const linkClass =
  "group relative rounded-full px-3 py-1.5 text-[14px] font-medium text-gj-muted transition-colors hover:bg-gj-cream hover:text-gj-ink";

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className="sticky top-0 z-40 px-3 pt-2 sm:px-5">
      <div
        className={`mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-full px-3 transition-[background-color,border-color,box-shadow] duration-300 sm:px-4 ${
          scrolled
            ? "border-2 border-gj-ink bg-gj-paper/95 shadow-[3px_4px_0_var(--color-gj-ink)] backdrop-blur"
            : "border-2 border-transparent bg-transparent"
        }`}
      >
        <Link href="/" aria-label="GooseJobs home" className="group flex items-center gap-2.5">
          <span className="relative block transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:-rotate-12 group-hover:scale-110">
            <Image src="/goose-head.png" alt="" width={36} height={36} priority />
            <span
              aria-hidden
              className="pointer-events-none absolute -left-8 -top-5 scale-50 rounded-lg rounded-br-none border-2 border-gj-ink bg-white px-1.5 font-mono text-[10px] font-bold text-gj-ink opacity-0 transition duration-200 group-hover:scale-100 group-hover:opacity-100 motion-reduce:hidden"
            >
              honk!
            </span>
          </span>
          <span className="font-display text-[19px] font-bold tracking-tight text-gj-ink">
            Goose<span className="text-gj-accent">Jobs</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) =>
            l.tour ? (
              <button key={l.label} type="button" onClick={() => openTour(0)} className={`${linkClass} inline-flex items-center gap-1.5`}>
                <span className="grid size-4 place-items-center rounded-full bg-gj-ink text-white transition group-hover:bg-gj-accent">
                  <svg width="7" height="7" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l11.2-7.2a1 1 0 0 0 0-1.72L8.5 3.94A1 1 0 0 0 7 4.8z" />
                  </svg>
                </span>
                {l.label}
              </button>
            ) : (
              <a key={l.label} href={l.href} className={linkClass}>
                {l.label}
              </a>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/login" className="whitespace-nowrap rounded-full px-2 py-1.5 text-[14px] font-medium text-gj-muted transition-colors hover:bg-gj-cream hover:text-gj-ink sm:px-3">
            Sign in
          </Link>
          <Link
            href="/register"
            className="group inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-gj-ink bg-gj-accent px-4 text-[14px] font-semibold text-white shadow-[2px_3px_0_var(--color-gj-ink)] transition hover:-translate-y-0.5 hover:shadow-[3px_5px_0_var(--color-gj-ink)] active:translate-y-0.5 active:shadow-[1px_1px_0_var(--color-gj-ink)]"
          >
            Start free
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-0.5">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}
