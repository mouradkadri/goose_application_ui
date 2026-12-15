import Image from "next/image"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { FAQS, FAQ_CONTACT_AVATAR } from "./faq-data"

/**
 * Landing FAQ. Closed rows are plain questions; an open row shows the answer as the goose
 * replying (avatar + speech bubble). Radix unmounts closed content, so the avatar's
 * `gj-faq-avatar` entrance (goosejobs-hero.css) plays each time a row opens.
 */
export function FaqSection() {
  return (
    // on the darker paper tone, no lines at the seams
    <section id="faq" className="bg-tone">
      <div className="gj-container gj-section grid gap-8 max-sm:gap-7 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-20">
        {/* phones: this wrapper dissolves so the email note can move below the questions (order) */}
        <div className="max-sm:contents">
          <h2 className="gj-h2 max-w-xs max-sm:order-1">
            Common questions
          </h2>
          <div className="mt-6 flex items-center gap-3 max-sm:order-3 max-sm:mt-0 max-sm:rounded-2xl max-sm:border max-sm:border-gj-ink/12 max-sm:bg-paper max-sm:p-4">
            <Image
              src={FAQ_CONTACT_AVATAR}
              alt=""
              aria-hidden
              width={112}
              height={112}
              loading="lazy"
              className="size-14 shrink-0 object-contain"
            />
            <p className="text-[15px] leading-relaxed text-gj-ink/75">
              More questions?{" "}
              <a href="mailto:hello@goosejobs.app" className="gj-tap max-sm:relative font-medium text-gj-ink underline decoration-gj-ink/30 underline-offset-4 hover:decoration-gj-ink">
                Email us
              </a>
              . We reply within 24 hours.
            </p>
          </div>
        </div>

        <Accordion type="single" collapsible className="min-w-0 border-t border-gj-ink/10 max-sm:order-2">
          {FAQS.map(({ id, q, a, avatar }) => (
            <AccordionItem key={id} value={id} className="border-gj-ink/10 last:border-b">
              <AccordionTrigger className="py-5 max-sm:gap-3 max-sm:text-[17.5px] max-sm:leading-snug text-[17px] font-semibold text-gj-ink hover:no-underline [&>svg]:size-5 [&>svg]:text-gj-ink/60">
                {q}
              </AccordionTrigger>
              <AccordionContent className="pb-6 md:pr-8">
                <div className="flex items-start gap-3 max-sm:gap-2.5 md:gap-4">
                  <Image
                    src={avatar}
                    alt=""
                    aria-hidden
                    width={96}
                    height={96}
                    loading="lazy"
                    className="gj-faq-avatar size-10 shrink-0 object-contain max-sm:mt-0.5 max-sm:size-11 md:size-12"
                  />
                  {/* speech bubble; the tail is a rotated square sharing the bubble's fill and border */}
                  <div className="relative min-w-0 flex-1 rounded-2xl border border-gj-ink/12 bg-paper px-4 py-3 text-[15.5px] leading-relaxed text-gj-ink/75 max-sm:text-[16px] max-sm:text-gj-ink/80 md:px-5 md:py-4">
                    <span
                      aria-hidden
                      className="absolute top-3.5 -left-[6px] size-2.5 rotate-45 border-b border-l border-gj-ink/12 bg-paper md:top-[18px]"
                    />
                    {a}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
