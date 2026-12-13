// Tiny event bus so any button on the page (hero CTA, nav "How it works", FAQ…)
// can open the full-screen product tour without importing the Remotion bundle.
export const OPEN_TOUR_EVENT = "goosejobs:open-tour";

export function openTour(chapter = 0) {
  window.dispatchEvent(new CustomEvent(OPEN_TOUR_EVENT, { detail: { chapter } }));
}
