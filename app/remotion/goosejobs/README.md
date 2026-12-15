# GooseJobs product demo (Remotion)

1920×1080 · 30 fps · 1056 frames (~35 s). Built entirely with inline styles, so it doesn't depend on Tailwind or shadcn.

## Story

| # | Frames | Scene | What happens |
|---|--------|-------|--------------|
| – | 0–92 | Intro | Your walking-goose GIF pops in with the tagline, then **flies into the sidebar header** as the app window rises |
| 1 | 58–184 | Matches | Window rises, 5 job cards stagger in with match rings; cursor hovers and clicks the top match |
| 2 | 184–494 | Company intel | Stat tiles count up; camera zooms into "Ask about Northwind"; cursor clicks the input, types a question, clicks send; Goose answers with 4 interview stages + source chips |
| 3 | 494–648 | Tailor resume | Camera zooms in; 2 bullets are rewritten live with keyword highlights; ATS score 62 → 91; keywords flip Missing → Added; Kubernetes chip pops in |
| 4 | 648–880 | Autofill | URL changes to the company's ATS; GooseJobs extension slides in; click "Autofill" → camera follows 7 fields filling, then zooms out → click Submit → spinner → Submitted |
| 5 | 880–950 | Tracker | Kanban board; the new Northwind card drops into "Applied", counts update, toast confirms |
| – | 950–1056 | Outro | The sidebar logo lifts out of the fading window, flies to center; line + CTA land beneath it |

## Files

```
goosejobs/
  GooseJobsDemo.tsx   main composition (backdrop → camera[window + cursor] → captions)
  timeline.ts         ALL timing: frames, cursor moves, clicks, camera keys, captions, autofill schedule
  geometry.ts         fixed pixel layout + cursor targets derived from it
  theme.ts            colors, shadows, BRAND (name, tagline, domain, CTA)
  fonts.ts            Inter via @remotion/google-fonts
  lib/window.ts       window enter/exit transform (shared so the logo flight lands exactly on the sidebar)
  data.ts             fictional companies + jobs
  lib/anim.ts         easing, springs, typing, press, cursor bézier path, camera math
  components/
    Goose.tsx         GooseLogo (full animated GIF) + GooseHead (circular head crop for small icons)
    Cursor.tsx        "goose glove" cursor (see below)
    Chrome.tsx        backdrop, browser bar (animated URL), sidebar (sliding active pill), captions, toast
    ui.tsx            Wordmark, CompanyLogo, Ring, Chip, Button, Spinner, CheckBadge, Card, Avatar
    Icons.tsx         stroke icon set
  scenes/
    IntroOutro.tsx, MatchesView.tsx, JobView.tsx, ResumeView.tsx, ApplyPage.tsx, TrackerView.tsx
Root.tsx / index.ts   standalone Remotion entry (only needed if the project doesn't have one)
```

## Setup

```bash
# same version as your installed `remotion`
npm i @remotion/gif @remotion/google-fonts
```

Copy `public/goosejobs/goose-logo.gif` into your Remotion project's `public/` folder
(and into Next.js `public/` too if you embed the Player). It's loaded with `staticFile()`.

Register it in your existing `Root.tsx`:

```tsx
import { GooseJobsDemo } from "./goosejobs/GooseJobsDemo";
import { DURATION, FPS } from "./goosejobs/timeline";

<Composition id="GooseJobsDemo" component={GooseJobsDemo}
  durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
```

Render:

```bash
npx remotion render GooseJobsDemo out/goosejobs-demo.mp4 --crf=16
```

To embed it on the Next.js landing page instead of an MP4:

```tsx
"use client";
import { Player } from "@remotion/player";
<Player component={GooseJobsDemo} durationInFrames={DURATION} fps={FPS}
  compositionWidth={1920} compositionHeight={1080}
  style={{ width: "100%" }} autoPlay loop muted />
```

## How it stays clean

- **One timeline.** Every click frame in `T` drives the cursor press, the ripple, *and* the button's scale. They can't drift apart.
- **The cursor lives inside the camera layer**, so it zooms with the UI. It's counter-scaled (`1 / s^0.6`) so it never gets huge.
- **The camera is clamped to the browser window.** A zoom never shows the backdrop; you only give it a focus point.
- **Layout is absolute and comes from `layout.ts`.** Cursor targets are computed from the same numbers, so if you move a button, its target moves with it.

## Logo

`components/Goose.tsx` loads the animated GIF with `@remotion/gif`, so the walk cycle is frame-synced to the video (every copy shows the same frame).

- **GooseLogo:** the full logo. Used in the intro, the sidebar header and the outro.
- **GooseHead:** a circular crop of the goose's head. Used for the browser extension icon, the chat "Goose" avatar and the extension panel.
- **Source size:** the GIF is 169×177, so it's upscaled ~1.7× in the intro/outro and looks slightly soft. Export the same GIF at 512px or more, overwrite the file and update `LOGO.w/h` (and `HEAD` if the art moves). Nothing else changes.

## Cursor: "goose glove"

The cursor is the cartoon glove from the logo (thick ink outline, cream shading, orange cuff). The hotspot is the fingertip.

- **Entrance:** pops in with a spin.
- **Exit:** waves goodbye, then shrinks.
- **Motion:** leans into its movement, squashes and stretches with speed, and gets rubber-hose speed lines on fast moves.
- **Stopping:** overshoot wobble when it arrives.
- **Clicks:** wind-up → squash → springy release, plus an ink/orange impact burst.
- **Idle:** gentle bob while it waits.

Knobs at the top of `Cursor.tsx`: `HAND_H` (size), `BASE_TILT`, and `SHAPES` (colors/paths).

## Customizing

- **Brand:** `theme.ts` → `C.accent` (sampled from the logo's beak/tie), `C.cream/teal`, `BRAND.*`.
- **Domain:** `BRAND.appDomain` / `BRAND.siteUrl` are placeholders.
- **Pacing:** shift numbers in `timeline.ts`. Keep `CAMERA` keys and `CURSOR_MOVES` in step with the `T` values around them.
- **Copy/data:** `data.ts` plus the string constants at the top of each scene.
