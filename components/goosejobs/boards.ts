/**
 * Job boards shown in the "Searches" slider.
 * - `showLogo: true` displays the logo (otherwise the name as an ink wordmark).
 * - Logos are one-colour ink versions in /goosejobs/boards/mono/ (made from the originals in
 *   /goosejobs/boards/: background keyed out, every mark recoloured to --ink), all shown at one height.
 * - `permission`: who said yes to the logo, when, where the email lives.
 * - Only list a board if GooseJobs really pulls jobs from it today, through an API or feed the
 *   board publishes for reuse. Boards reached by scraping their web pages (LinkedIn, Indeed,
 *   Keejob) are never named. Tunisie Travail stays off until its terms are confirmed.
 * - This file is the single list the whole site uses: slider, hero, FAQ, /enter structured data.
 */

/** The one number the site uses for how many boards GooseJobs searches. */
export const BOARD_COUNT = "20+";
export type Board = {
  id: string;
  name: string;
  href?: string;
  logo?: { src: string; width: number; height: number; shape?: "wordmark" | "stacked" };
  showLogo: boolean;
  permission?: string;
};

export const BOARDS: Board[] = [
  { id: "adzuna", name: "Adzuna", href: "https://www.adzuna.com", logo: { src: "/goosejobs/boards/mono/adzuna.png", width: 336, height: 88 }, showLogo: true },
  { id: "jobicy", name: "Jobicy", href: "https://jobicy.com", logo: { src: "/goosejobs/boards/mono/jobicy.png", width: 768, height: 198 }, showLogo: true },
  { id: "remotive", name: "Remotive", href: "https://remotive.com", showLogo: false },
  { id: "himalayas", name: "Himalayas", href: "https://himalayas.app", logo: { src: "/goosejobs/boards/mono/himalayas.png", width: 134, height: 83, shape: "stacked" }, showLogo: true },
  { id: "weworkremotely", name: "WeWorkRemotely", href: "https://weworkremotely.com", showLogo: false },
  { id: "remoteok", name: "RemoteOK", href: "https://remoteok.com", showLogo: false },
  { id: "arbeitnow", name: "Arbeitnow", href: "https://www.arbeitnow.com", logo: { src: "/goosejobs/boards/mono/arbeitnow.png", width: 175, height: 32 }, showLogo: true },
];

/** "Remotive, Himalayas, … and Adzuna" in slider order, for sentences. */
export const BOARD_NAMES_SENTENCE = (() => {
  const n = BOARDS.map((b) => b.name);
  return `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
})();
