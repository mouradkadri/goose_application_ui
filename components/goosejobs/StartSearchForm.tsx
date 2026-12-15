/**
 * Closing call to action: role + where, then sign-up with both carried through
 * (/register?role=&where= → /onboarding?role=&where=, which pre-fills step 2).
 * Plain GET form, works without JavaScript. "where" values match the backend's
 * /supported-locations/ labels (country level, not city).
 */
export function StartSearchForm() {
  const field = "h-14 w-full rounded-xl border-2 border-gj-ink bg-white px-4 text-[16px] text-gj-ink outline-none focus-visible:ring-4 focus-visible:ring-gj-ink/20";
  return (
    <form action="/register" method="get" className="mx-auto flex max-w-3xl flex-col gap-3 text-left sm:flex-row sm:items-end">
      <label className="flex-[1.4]">
        <span className="mb-1.5 block text-[14px] font-semibold text-gj-ink">Role</span>
        <input name="role" required maxLength={80} placeholder="Junior AI Engineer" autoComplete="organization-title" className={field} />
      </label>
      <label className="flex-1">
        <span className="mb-1.5 block text-[14px] font-semibold text-gj-ink">Where</span>
        <span className="relative block">
          <select name="where" defaultValue="Tunisia" className={`${field} cursor-pointer appearance-none pr-11`}>
            <option value="Tunisia">Tunisia</option>
            <option value="Remote (worldwide)">Remote</option>
          </select>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gj-ink" aria-hidden>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </label>
      <button
        type="submit"
        className="group inline-flex h-14 max-sm:h-[60px] max-sm:text-[18px] shrink-0 items-center justify-center gap-2.5 rounded-xl border-2 border-gj-ink bg-gj-accent px-8 text-[17px] font-bold text-white shadow-[4px_5px_0_var(--color-gj-ink)] transition hover:-translate-y-0.5 hover:bg-gj-accent-ink hover:shadow-[5px_7px_0_var(--color-gj-ink)] active:translate-y-0.5 active:shadow-[1px_2px_0_var(--color-gj-ink)]"
      >
        Start my search
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="transition group-hover:translate-x-0.5" aria-hidden>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </button>
    </form>
  );
}
