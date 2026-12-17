"use client"

import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react"
import { ArrowLeft, Check, FileText, Loader2, Upload } from "lucide-react"
import { Field, FormError, Logo, SubmitButton, secondaryBtn } from "@/components/auth/AuthShell"
import { GooseWorking } from "@/components/auth/GooseWorking"
import { useJobSearchStream, type LocationPrefs } from "@/lib/use-job-search-stream"
import { resumeStore } from "@/lib/resume-store"
import { session as sessionStore } from "@/lib/session"
import { cn } from "@/lib/utils"

/*
 * First run after sign-up: résumé → what you're looking for → the first search.
 * Same look as sign-in (components/auth/AuthShell): a pale-teal panel that tracks the steps, the
 * form on white. Below 1024px the panel becomes a one-line progress bar.
 */

// ── types & constants ─────────────────────────────────────────────────────────

type WorkStyle = "Remote" | "Hybrid" | "On-site" | "Open to all"
type Seniority = "Junior" | "Mid-level" | "Senior" | "Lead" | "Any"

interface LocationOption {
  label: string
  country_code: string | null
  remote: boolean
}

interface Prefs {
  role: string
  location: string
  country_code: string | null
  is_remote: boolean
  workStyle: WorkStyle
  seniority: Seniority
  resumeText: string
}

const WORK_STYLES: WorkStyle[] = ["Remote", "Hybrid", "On-site", "Open to all"]
const SENIORITIES: Seniority[] = ["Junior", "Mid-level", "Senior", "Lead", "Any"]
const MAX_MB = 10

type Step = 0 | 1 | 2
const STEPS = [
  { name: "Your résumé", goose: "/goose/faq-submit.webp", note: "GooseJobs reads it once and scores every job against it." },
  { name: "What you're looking for", goose: "/goose/goose-red-pencil.webp", note: "Four answers so the first search starts in the right place." },
  { name: "Your first matches", goose: "/goose/faq-search.webp", note: "The goose searches the boards and ranks what it finds." },
] as const

// ── layout ────────────────────────────────────────────────────────────────────

function Shell({ step, done, children }: { step: Step; done: boolean; children: ReactNode }) {
  return (
    <div className="min-h-svh bg-white text-gj-ink lg:grid lg:h-svh lg:grid-cols-[minmax(340px,38fr)_62fr] lg:overflow-hidden">
      <aside className="relative hidden overflow-hidden bg-[#e4ece9] px-[clamp(2rem,4.5vw,4.5rem)] py-[clamp(1.25rem,4.5svh,2.5rem)] lg:flex lg:h-svh lg:flex-col">
        <div className="flex h-14 items-center">
          <Logo />
        </div>
        <p className="mt-[clamp(1.5rem,9svh,6rem)] font-display text-[clamp(2rem,min(3vw,6svh),2.9rem)] font-extrabold leading-[1.02] tracking-[-0.03em]">
          Let&apos;s set up your search.
        </p>
        <ol className="mt-10 space-y-1 short:mt-6" aria-label="Setup steps">
          {STEPS.map((s, i) => {
            const state = i < step || (i === step && done) ? "done" : i === step ? "current" : "next"
            return (
              <li
                key={s.name}
                aria-current={state === "current" ? "step" : undefined}
                className={cn("flex gap-4 rounded-lg px-3 py-3", state === "current" && "bg-white/70")}
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full border-2 text-[14px] font-bold",
                    state === "next" ? "border-gj-ink/25 text-gj-ink/45" : "border-gj-ink",
                    state === "done" && "bg-gj-ink text-white",
                  )}
                >
                  {state === "done" ? <Check className="size-4" strokeWidth={3} aria-label="Done" /> : i + 1}
                </span>
                <span className="pt-1">
                  <span className={cn("block text-[16px] font-semibold", state === "next" && "text-gj-ink/50")}>{s.name}</span>
                  {state === "current" && <span className="mt-1 block text-[14px] leading-snug text-gj-ink/70">{s.note}</span>}
                </span>
              </li>
            )
          })}
        </ol>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={done ? "done" : step}
          src={done ? "/goose/goose-head-quack.webp" : STEPS[step].goose}
          alt=""
          width={176}
          height={176}
          className="mt-auto size-[clamp(7rem,20svh,11rem)] self-start rounded-full border-2 border-gj-ink bg-gj-teal object-cover object-top short:hidden"
        />
      </aside>

      <main className="flex min-h-svh flex-col px-5 pb-10 pt-5 sm:px-10 lg:h-svh lg:min-h-0 lg:overflow-y-auto lg:px-[clamp(2rem,6vw,7rem)] lg:py-[clamp(1.25rem,5svh,3rem)]">
        {/* phones and tablets: logo + a progress bar instead of the panel */}
        <div className="lg:hidden">
          <div className="flex h-14 items-center">
            <Logo />
          </div>
          <div className="mt-6">
            <p className="text-[13px] font-medium text-gj-ink/60">
              Step {step + 1} of {STEPS.length}: {STEPS[step].name}
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5" aria-hidden>
              {STEPS.map((s, i) => (
                <span key={s.name} className={cn("h-1.5 rounded-full", i < step || (i === step && done) ? "bg-gj-ink" : i === step ? "bg-gj-ink/45" : "bg-[#dfe6e3]")} />
              ))}
            </div>
          </div>
        </div>
        <div className="mt-10 w-full max-w-[460px] max-lg:mx-auto lg:my-auto">{children}</div>
      </main>
    </div>
  )
}

function Heading({ title, sub }: { title: string; sub?: ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="text-[28px] font-semibold leading-tight tracking-tight">{title}</h1>
      {sub && <p className="mt-2 text-[15px] leading-relaxed text-gj-ink/65">{sub}</p>}
    </div>
  )
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={cn(secondaryBtn, "w-auto shrink-0 px-4")}>
      <ArrowLeft className="size-4" aria-hidden /> Back
    </button>
  )
}

// ── step 1 · résumé ───────────────────────────────────────────────────────────

type ReadState = "idle" | "reading" | "read" | "unreadable"

function ResumeStep({
  file,
  readState,
  onFile,
  onNext,
}: {
  file: File | null
  readState: ReadState
  onFile: (f: File) => void
  onNext: () => void
}) {
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputId = useId()

  const take = (f: File | undefined) => {
    if (!f) return
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      setError(`"${f.name}" isn't a PDF. Save your résumé as a PDF and drop that in.`)
      return
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setError(`That file is ${(f.size / 1024 / 1024).toFixed(1)} MB. The limit is ${MAX_MB} MB.`)
      return
    }
    setError(null)
    onFile(f)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!file) {
      setError("Add your résumé to continue.")
      return
    }
    onNext()
  }

  return (
    <form onSubmit={submit} noValidate>
      <Heading title="Start with your résumé" sub="GooseJobs scores every job it finds against it, so the best fits come first." />

      <input
        id={inputId}
        type="file"
        accept=".pdf,application/pdf"
        className="peer sr-only"
        aria-describedby={`${inputId}-help`}
        onChange={(e) => {
          take(e.target.files?.[0])
          e.target.value = ""
        }}
      />
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          take(e.dataTransfer.files[0])
        }}
        className={cn(
          "flex cursor-pointer items-center gap-4 rounded-lg border-2 px-5 transition-colors",
          "peer-focus-visible:ring-[3px] peer-focus-visible:ring-[#a2bab3]",
          file ? "border-solid py-4" : "flex-col border-dashed py-10 text-center",
          dragging ? "border-gj-ink bg-[#e4ece9]" : error ? "border-clay/60 bg-white" : file ? "border-[#c9d3cf] bg-white" : "border-[#c9d3cf] bg-[#f6f8f7] hover:border-gj-ink/60",
        )}
      >
        {file ? (
          <>
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-[#e4ece9]">
              <FileText className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1 text-left">
              <span className="block truncate text-[15px] font-medium">{file.name}</span>
              <span className="mt-0.5 flex items-center gap-1.5 text-[13px] text-gj-ink/60">
                {readState === "reading" && (
                  <>
                    <Loader2 className="size-3.5 animate-spin" aria-hidden /> Reading your résumé…
                  </>
                )}
                {readState === "read" && (
                  <>
                    <Check className="size-3.5 text-pine-mid" strokeWidth={3} aria-hidden /> Read · {Math.max(1, Math.round(file.size / 1024))} KB
                  </>
                )}
                {readState === "unreadable" && "Couldn't read it yet. The search will try again."}
                {readState === "idle" && `${Math.max(1, Math.round(file.size / 1024))} KB`}
              </span>
            </span>
            <span className="shrink-0 text-[14px] font-medium underline decoration-gj-ink/30 underline-offset-4">Replace</span>
          </>
        ) : (
          <>
            <Upload className="size-6 text-gj-ink/70" aria-hidden />
            <span className="text-[15px] font-medium">
              {dragging ? "Drop it here" : (
                <>
                  Drop your PDF here, or <span className="underline decoration-gj-ink/30 underline-offset-4">choose a file</span>
                </>
              )}
            </span>
          </>
        )}
      </label>
      <p id={`${inputId}-help`} className="mt-2 text-[13px] text-gj-ink/55">
        PDF, up to {MAX_MB} MB.
      </p>

      <div className="mt-6 space-y-4">
        {error && <FormError>{error}</FormError>}
        <SubmitButton loading={false} loadingText="">
          Continue
        </SubmitButton>
      </div>
    </form>
  )
}

// ── step 2 · what you're looking for ──────────────────────────────────────────

function Choices<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string
  options: T[]
  value: T
  onChange: (v: T) => void
}) {
  const name = useId()
  return (
    <fieldset>
      <legend className="mb-2 text-[14px] font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o} className="cursor-pointer">
            <input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} className="peer sr-only" />
            <span
              className={cn(
                "flex h-10 items-center rounded-md border px-4 text-[14px] font-medium transition-colors",
                "peer-focus-visible:ring-[3px] peer-focus-visible:ring-[#a2bab3]",
                value === o ? "border-gj-ink bg-gj-ink text-white" : "border-[#c9d3cf] bg-white hover:border-gj-ink/60",
              )}
            >
              {o}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function PrefsStep({
  prefs,
  onChange,
  onBack,
  onNext,
}: {
  prefs: Prefs
  onChange: (p: Partial<Prefs>) => void
  onBack: () => void
  onNext: () => void
}) {
  const [locations, setLocations] = useState<LocationOption[]>([])
  const [roleError, setRoleError] = useState<string | undefined>()
  const locationId = useId()

  useEffect(() => {
    fetch("/api/supported-locations")
      .then((r) => (r.ok ? (r.json() as Promise<LocationOption[]>) : []))
      .then((locs) => {
        setLocations(locs)
        // a location chosen on the landing page (?where=) wins over the default
        const want = prefs.location.trim().toLowerCase()
        const match =
          want && !prefs.country_code && !prefs.is_remote
            ? locs.find((l) => l.label.toLowerCase() === want) ?? (want.startsWith("remote") ? locs.find((l) => l.remote) : undefined)
            : undefined
        const pick = match ?? (!prefs.country_code && !prefs.is_remote ? locs[0] : undefined)
        if (pick) onChange({ location: pick.label, country_code: pick.country_code, is_remote: pick.remote })
      })
      .catch(() => {})
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!prefs.role.trim()) {
      setRoleError("Enter the job title you want, like Product Designer.")
      return
    }
    onNext()
  }

  return (
    <form onSubmit={submit} noValidate>
      <Heading title="What are you looking for?" sub="You can change all of this later in Settings." />
      <div className="space-y-6">
        <Field
          label="Job title"
          value={prefs.role}
          onChange={(e) => {
            onChange({ role: e.target.value })
            if (roleError) setRoleError(undefined)
          }}
          placeholder="e.g. Frontend Developer"
          autoComplete="organization-title"
          autoFocus={!prefs.role}
          maxLength={80}
          error={roleError}
        />

        <div>
          <label htmlFor={locationId} className="mb-1.5 block text-[14px] font-medium">
            Where
          </label>
          {locations.length > 0 ? (
            <select
              id={locationId}
              value={prefs.country_code ?? (prefs.is_remote ? "remote" : "")}
              onChange={(e) => {
                const opt = locations.find((l) => (l.country_code ?? "remote") === e.target.value)
                if (opt) onChange({ location: opt.label, country_code: opt.country_code, is_remote: opt.remote })
              }}
              className="h-11 w-full cursor-pointer rounded-md border border-[#c9d3cf] bg-white px-3 text-[15px] outline-none transition-[border-color,box-shadow] hover:border-[#9fb0aa] focus:border-gj-ink focus:shadow-[0_0_0_3px_rgba(162,186,179,0.55)]"
            >
              {locations.map((l) => (
                <option key={l.country_code ?? "remote"} value={l.country_code ?? "remote"}>
                  {l.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              id={locationId}
              value={prefs.location}
              placeholder="e.g. Germany, or Remote"
              onChange={(e) => onChange({ location: e.target.value })}
              className="h-11 w-full rounded-md border border-[#c9d3cf] bg-white px-3.5 text-[15px] outline-none transition-[border-color,box-shadow] placeholder:text-gj-ink/40 hover:border-[#9fb0aa] focus:border-gj-ink focus:shadow-[0_0_0_3px_rgba(162,186,179,0.55)]"
            />
          )}
        </div>

        <Choices legend="Work style" options={WORK_STYLES} value={prefs.workStyle} onChange={(workStyle) => onChange({ workStyle })} />
        <Choices legend="Experience level" options={SENIORITIES} value={prefs.seniority} onChange={(seniority) => onChange({ seniority })} />
      </div>

      <div className="mt-8 flex gap-3">
        <BackButton onClick={onBack} />
        <SubmitButton loading={false} loadingText="">
          Find my jobs
        </SubmitButton>
      </div>
    </form>
  )
}

// ── step 3 · the first search ─────────────────────────────────────────────────

function SearchStep({
  resumeFile,
  prefs,
  onBack,
  onRetry,
  onDone,
  onEnter,
}: {
  resumeFile: File
  prefs: Prefs
  onBack: () => void
  onRetry: () => void
  onDone: (count: number, jobs: unknown[]) => void
  onEnter: () => void
}) {
  const [logs, setLogs] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [count, setCount] = useState<number | null>(null)
  const started = useRef(false)
  const { startStream } = useJobSearchStream()

  useEffect(() => {
    if (started.current) return
    started.current = true
    const where: LocationPrefs | null = prefs.is_remote
      ? { label: "Remote", country_code: "US", remote: true }
      : prefs.country_code
        ? { label: prefs.location, country_code: prefs.country_code, remote: false }
        : null
    startStream(resumeFile, where, {
      onStep: (msg) => setLogs((prev) => [...prev, msg]),
      onDone: (jobs, n) => {
        setCount(n)
        onDone(n, jobs)
      },
      onError: (msg) => setError(msg),
    })
  }, [resumeFile, prefs, onDone, startStream])

  const finished = count !== null
  const running = !finished && !error

  return (
    <div>
      <div className="mb-8 flex items-center gap-6">
        <GooseWorking
          src={error ? "/goose/goose-lost.webp" : finished ? "/goose/goose-head-quack.webp" : "/goose/faq-search.webp"}
          working={running}
          size={88}
        />
        <div role="status" aria-live="polite">
          <h1 className="text-[28px] font-semibold leading-tight tracking-tight">
            {error ? "The search stopped" : finished ? (count === 0 ? "No matches yet" : `${count} ${count === 1 ? "match is" : "matches are"} ready`) : "Finding your first matches"}
          </h1>
          <p className="mt-1.5 text-[15px] leading-relaxed text-gj-ink/65">
            {error
              ? "Nothing you entered is lost."
              : finished
                ? count === 0
                  ? "Nothing fit well today. Your workspace will fill up as new jobs are posted."
                  : "Ranked by how well each one fits your résumé."
                : "This usually takes 1 to 2 minutes."}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-6">
          <FormError>{error}</FormError>
        </div>
      )}

      {logs.length > 0 || running ? (
        <ol aria-label="Search progress" className="space-y-2.5 border-l-2 border-[#dfe6e3] pl-5">
          {logs.length === 0 && <ProgressLine state="active">Starting the search…</ProgressLine>}
          {logs.map((log, i) => (
            <ProgressLine key={i} state={i === logs.length - 1 && running ? "active" : "done"}>
              {log}
            </ProgressLine>
          ))}
        </ol>
      ) : null}

      <div className="mt-8 flex gap-3">
        {error && (
          <>
            <BackButton onClick={onBack} />
            <button type="button" onClick={onRetry} className="flex h-11 w-full items-center justify-center rounded-md bg-gj-ink text-[15px] font-semibold text-white transition-colors hover:bg-[#3a3329] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#a2bab3] focus-visible:ring-offset-2">
              Search again
            </button>
          </>
        )}
        {finished && (
          <button type="button" onClick={onEnter} autoFocus className="flex h-11 w-full items-center justify-center rounded-md bg-gj-ink text-[15px] font-semibold text-white transition-colors hover:bg-[#3a3329] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#a2bab3] focus-visible:ring-offset-2">
            Open my workspace
          </button>
        )}
      </div>
    </div>
  )
}

function ProgressLine({ state, children }: { state: "active" | "done"; children: ReactNode }) {
  return (
    <li className={cn("relative text-[14px] leading-snug", state === "active" ? "font-medium text-gj-ink" : "text-gj-ink/55")}>
      <span className="absolute -left-[27px] top-[3px] grid size-3 place-items-center rounded-full bg-white">
        {state === "active" ? (
          <span className="size-2.5 rounded-full border-2 border-gj-ink bg-white motion-safe:animate-pulse" />
        ) : (
          <span className="size-2 rounded-full bg-gj-ink/40" />
        )}
      </span>
      {children}
    </li>
  )
}

// ── page ──────────────────────────────────────────────────────────────────────

export default function OnboardingPage() {
  const [step, setStep] = useState<Step>(0)
  const [searchRun, setSearchRun] = useState(0)
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [readState, setReadState] = useState<ReadState>("idle")
  const [prefs, setPrefs] = useState<Prefs>({
    role: "",
    location: "",
    country_code: null,
    is_remote: false,
    workStyle: "Open to all",
    seniority: "Any",
    resumeText: "",
  })
  const [found, setFound] = useState<{ count: number; jobs: unknown[] } | null>(null)

  // already set up: straight to the workspace
  useEffect(() => {
    if (localStorage.getItem("gj_onboarded")) window.location.href = "/workspace"
  }, [])

  // pre-fill from the landing page search form (?role=&where=)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const role = q.get("role")?.trim().slice(0, 80)
    const where = q.get("where")?.trim().slice(0, 60)
    if (role || where) setPrefs((prev) => ({ ...prev, ...(role ? { role } : {}), ...(where ? { location: where } : {}) }))
  }, [])

  const updatePrefs = useCallback((p: Partial<Prefs>) => setPrefs((prev) => ({ ...prev, ...p })), [])

  // upload the résumé as soon as it's chosen, so it's ready when the search starts
  const chooseFile = useCallback((file: File) => {
    setResumeFile(file)
    setReadState("reading")
    const fd = new FormData()
    fd.append("resume_file", file)
    fetch("/api/resume", { method: "POST", body: fd })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.resume_text) resumeStore.add(file.name, d.resume_text)
        if (d?.session_id) sessionStore.setId(d.session_id)
        setReadState(d?.resume_text ? "read" : "unreadable")
      })
      .catch(() => setReadState("unreadable"))
  }, [])

  const searchDone = useCallback((count: number, jobs: unknown[]) => setFound({ count, jobs }), [])

  const enterWorkspace = () => {
    localStorage.setItem("gj_onboarded", JSON.stringify(prefs))
    if (found && found.jobs.length > 0) localStorage.setItem("gj_onboarding_jobs", JSON.stringify(found.jobs))
    window.location.href = "/workspace"
  }

  return (
    <Shell step={step} done={step === 2 && found !== null}>
      {step === 0 && <ResumeStep file={resumeFile} readState={readState} onFile={chooseFile} onNext={() => setStep(1)} />}
      {step === 1 && <PrefsStep prefs={prefs} onChange={updatePrefs} onBack={() => setStep(0)} onNext={() => setStep(2)} />}
      {step === 2 && resumeFile && (
        <SearchStep
          key={searchRun}
          resumeFile={resumeFile}
          prefs={prefs}
          onBack={() => setStep(1)}
          onRetry={() => setSearchRun((n) => n + 1)}
          onDone={searchDone}
          onEnter={enterWorkspace}
        />
      )}
    </Shell>
  )
}
