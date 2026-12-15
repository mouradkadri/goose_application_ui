import type { ReactNode } from "react"

/** One landing-page FAQ entry. `avatar` is the goose that "answers" it (public/goose/). */
export type Faq = { id: string; q: string; a: ReactNode; avatar: string }

export const FAQ_CONTACT_AVATAR = "/goose/faq-contact.webp"

export const FAQS: Faq[] = [
  {
    id: "search",
    q: "What counts as a search?",
    a: "One run of GooseJobs for a role and a location. Free includes 5 searches a month; Pro has no limit.",
    avatar: "/goose/faq-search.webp",
  },
  {
    id: "digest",
    q: "Does the daily digest use my searches?",
    a: "No. The digest runs on its own once a day and never uses your monthly searches. Free includes one location, Pro up to five.",
    avatar: "/goose/faq-digest.webp",
  },
  {
    id: "cancel",
    q: "Can I cancel the Pro plan anytime?",
    a: "Yes. Pro is billed monthly with no minimum commitment. If you cancel, you keep Pro until the end of the month you paid for.",
    avatar: "/goose/faq-cancel.webp",
  },
  {
    id: "privacy",
    q: "Who sees my resume, and is it used to train AI?",
    a: "Only you. We never share it with employers or sell it; it only leaves GooseJobs when you send an application yourself. To write your cover letters and tailored resumes, the text is processed by Google's Gemini AI under terms that don't let Google train on it, and we don't train any AI on it either. You can delete your resume and your whole account yourself, any time, in Settings.",
    avatar: "/goose/faq-privacy.webp",
  },
  {
    id: "submit",
    q: "Does GooseJobs submit applications for me?",
    a: "No. It finds the matches, scores them, and drafts the documents. You review everything and apply yourself — which keeps you in control of what goes out under your name.",
    avatar: "/goose/faq-submit.webp",
  },
]
