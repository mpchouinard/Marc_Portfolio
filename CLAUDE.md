# CLAUDE.md: ML Portfolio Site

**Read this file completely before touching anything.** It is the contract every
agent working on this repo shares. If something here conflicts with your task
prompt, this file wins: raise the conflict instead of guessing.

Owner: Marc Godbout-Chouinard · WPI BS CS / MS AI, expected May 2027.

---

## 1. Stack (locked)

| Layer | Choice | Notes |
|---|---|---|
| Framework | **Astro 6.4.8** | Static output. Ships ~0 JS by default. |
| Interactivity | React 19 islands | Only demos + filters. Everything else is `.astro`/MDX. |
| Styling | Tailwind v4 (`@tailwindcss/vite`) | CSS-first config. There is no `tailwind.config.js`. |
| Motion | GSAP + ScrollTrigger, Lenis | Plain DOM, not React `useGSAP`. |
| Content | Astro content collections + MDX | Typed, validated at build. |
| Math | `remark-math` + `rehype-katex` | Renders at **build**. No client math JS. |
| Code | Shiki (built in) | Dual theme: `github-light` / `github-dark`. |
| Hosting | Cloudflare Pages | Static. |

### Two pinned constraints: do not "fix" these

1. **`overrides: { "vite": "^7.3.6" }` in `package.json` is load-bearing.**
   Astro 6.4.8 runs Vite 7. Without the override npm hoists Vite 8 for
   `@tailwindcss/vite` and `@vitejs/plugin-react`; the Tailwind plugin then binds
   against Vite 8's rolldown API while Astro executes Vite 7; the build dies
   with `Missing field 'tsconfigPaths' on BindingViteResolvePluginConfig`.
   Removing the override reintroduces that failure.

2. **Do not upgrade to Astro 7 on this machine.** Astro 7 replaced the WASM
   compiler with a Rust native binding
   (`@astrojs/compiler-binding-win32-x64-msvc/astro.win32-x64-msvc.node`), and
   Windows **Smart App Control is enabled here** (`VerifiedAndReputablePolicyState
   = 1`), which blocks that unsigned low-reputation binary outright. Astro 6's
   compiler is pure WASM and loads fine. Same applies to `sharp@0.35.4`;
   `0.34.5`, which Astro 6 pulls, loads correctly.
   Never attempt to disable Smart App Control: it is a **one-way switch on
   Windows 11 Home**, unrecoverable without an OS reinstall. That is the user's
   decision alone. CI/Cloudflare (Linux) is unaffected either way.

---

## 2. Content schema: VERBATIM, do not edit without Wave 0 sign-off

Location: `src/content.config.ts`. One collection, `work`, with a discriminated
schema. Everything on the site is a projection of this.

```ts
const work = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/work" }),
  schema: ({ image }) => z.object({
    title: z.string(),
    kind: z.enum(["research", "coursework", "personal", "industry"]),
    period: z.object({ start: z.date(), end: z.date().optional() }),
    status: z.enum(["ongoing", "complete", "under-review", "published", "archived"]),

    role: z.string(),                          // "first author", "solo", "team of 4"
    affiliation: z.string().optional(),        // lab, course code, employer
    collaborators: z.array(z.string()).default([]),

    domains: z.array(z.string()),              // nlp, cv, rl, generative, tabular
    methods: z.array(z.string()),              // transformers, rag, bm25, rnn
    stack: z.array(z.string()),                // pytorch, fastapi, slurm

    results: z.array(z.object({
      metric: z.string(),
      dataset: z.string(),
      value: z.number(),
      baseline: z.number().optional(),
      unit: z.string().optional(),
    })).default([]),

    artifacts: z.array(z.object({
      type: z.enum(["paper", "repo", "notebook", "demo", "poster", "dataset", "model", "slides"]),
      url: z.string().url(),
      label: z.string(),
    })).default([]),

    summary: z.string().max(180),              // one line, used in cards + resume
    featured: z.boolean().default(false),
    cover: image().optional(),                 // ./covers/<name>.png, relative to the MDX
  }),
});
```

### Cover images

`cover` uses Astro's `image()` helper, not a plain string. Drop the file in
`src/content/work/covers/` and reference it **relative to the MDX**:

```yaml
cover: "./covers/model-builder.png"
```

That buys build-time WebP conversion, a `srcset`, intrinsic width/height (so
cards never shift as images load) and a hard build error on a wrong path.
`ProjectCard.astro` renders it at 16/9. A missing `cover` renders no image at
all: never a placeholder graphic.

**Four views, one schema.** Write a project once, get: the timeline, the faceted
browser, the case-study page and the generated resume. If you find yourself
hand-writing HTML that duplicates frontmatter, stop: render from the data.

### Case-study section order (fixed for every entry)

`Problem` → `Data` → `Approach` → `Experiments` → `What didn't work` → `Artifacts`

Every case-study MDX file MUST open with these two imports (blank line after
them, or MDX fails to parse) and place the components under their own headings:

```mdx
---
title: "..."
# ...rest of frontmatter
---

import ResultsTable from "../../components/ResultsTable.astro";
import ArtifactList from "../../components/ArtifactList.astro";

## Problem
...
## Experiments

<ResultsTable results={frontmatter.results} />

## What didn't work
...
## Artifacts

<ArtifactList artifacts={frontmatter.artifacts} />
```

Both components render **nothing** when their array is empty, so the imports are
safe to include before any data exists. This is what makes `Experiments`
auto-render from frontmatter *in place* rather than as a detached appendix.

**`What didn't work` is mandatory**: negative results are the strongest signal
that the work is real; almost no portfolio has them.

---

## 3. Content integrity rules: these are absolute

- **Never invent a metric, benchmark number, date, or link.** If a value is
  unknown it stays an MDX comment `{/* TODO(marc): ... */}` until the user
  supplies it. A fabricated number on a portfolio is a fireable offense in
  research; this site is going to recruiters.
- **MDX comments only** for placeholders: `{/* ... */}`. A markdown blockquote
  TODO renders publicly. Verify with:
  `grep -c "TODO(marc)" dist/work/*/index.html` → must be `0` for every page.
- **`src/data/profile.ts` is the single source of truth** for identity,
  education and experience. It drives the About page, structured data and the
  resume PDF. Never retype any of it as literal copy in a component.
- Resume-vs-context discrepancies resolved in favor of the **resume PDF**:
  GPA is **3.87** (transcript, Dec 2026), degree is **BS Computer Science + MS Artificial Intelligence**.

---

## 4. Design tokens: LOCKED 2026-08-26, contrast pass 2026-08-29

> **Contrast pass, owner decision 2026-08-29.** The ink ramp and `rule` were
> re-cut whiter. The old values were tuned against a flat ground, but the glyph
> field sits behind every page and adds moving luminance: `faint` measured
> 2.56:1 against `ground`, under the 4.5:1 body text needs, and `muted` at
> 5.78:1 was marginal over the field's crests. Measured now, against `ground`:
>
> | token | before | after |
> |---|---|---|
> | `text` | 13.39:1 | **16.19:1** |
> | `bright` | 18.00:1 | **18.48:1** |
> | `muted` | 5.78:1 | **10.06:1** |
> | `faint` | 2.56:1 | **7.10:1** |
> | `rule` | 1.33:1 | **3.08:1** |
>
> `rule` is deliberately at the 3:1 WCAG asks of UI boundaries rather than
> higher: chip and button borders need to be visible, but this token is on
> almost every element and pushing it further turns the page into a grid.
> Re-measure over the field before darkening any of them again. The accent and
> aurora families are unchanged.


Direction: **"Terminal"**, chosen deliberately by the owner with PLAN.md §6's
anti-pattern warning on the table. Near-black ground, a single phosphor accent,
mono-forward. Because it *is* the common ML-portfolio look, the execution has to
carry it: restraint, real typographic hierarchy and one excellent signature
moment rather than scattered effects.

Tokens live in `src/styles/global.css` under `@theme`. Tailwind v4 is CSS-first:
every token is automatically a utility (`--color-ground` → `bg-ground`,
`--color-accent` → `text-accent`, `--text-title` → `text-title`). **There is no
`tailwind.config.js` and there must never be one.**

```
ground   #0A0A0B    raised  #131316    sunken  #060607
text     #E8E8EC    bright  #F7F7F8    muted   #B8B8C2    faint  #9A9AA4
rule     #48484F    accent  #4ADE80    accent-dim #22C55E
aurora-1 #08140E (near-black green)  aurora-2 #0E3320 (deep forest)  aurora-3 #14532D (moss)
bloom-hot #86EFAC (light phosphor, for glyph crests and the additive bloom pass)

--font-display / --font-mono   JetBrains Mono Variable   (identity: display, nav, labels, metrics, code)
--font-body                    Inter Variable            (long-form case-study prose ONLY)

--text-hero clamp(1.75rem,calc(50vw/--hero-em-width),6.5rem) · --text-display · --text-title
--text-lede · --text-body · --text-small · --text-micro
--ease-out-expo · --ease-spring · --ease-settle   (see §5)
```

**One deliberate deviation from a pure Terminal look:** body prose uses Inter,
not mono. Mono at paragraph length is genuinely hard to read and the case
studies are meant to be read. Everything structural stays mono, so the identity
holds. To go fully mono, point `--font-body` at the mono stack: one line.

**Never write a raw hex value in a component.** If a colour you need does not
exist as a token, that is a Wave 0 decision: ask, do not add one locally.

**File ownership:** `src/styles/global.css` belongs to Wave 0 only. Wave 1+
agents must never edit it, not even to add a single rule.

### Signature element

A character/glyph mathematical field: one document-level canvas of maths glyphs
whose brightness is driven by a real scalar field (summed sinusoids drifting
over time), with an additive `lighter` pass so crests genuinely bloom.

Two owner decisions are baked in here:

1. **The gradient is phosphor green, never blue.** The first version resolved
   into teal + violet and was rejected. The whole transition now stays in one
   hue family. Do not reintroduce a second hue.
2. **The field follows the reader down the page.** It is mounted once in
   `Base.astro`, fixed behind all content. On the homepage the hero now holds
   it at intensity 0, hidden under the hero's own opaque layer (see the owner
   decision below), and the scroll scrub hands off to it, 0 to ~0.14, blur 0
   to 6px, rather than fading it to nothing. There must only ever be ONE field
   canvas per document: `window.__glyphField` assumes it.

Scroll velocity from Lenis is piped into the field, damped, so fast scrolling
shears the pattern and it settles afterwards. That is the "adhering to physics"
feel; keep it damped, never 1:1 with scroll.

Explicitly NOT Matrix-style falling rain.

**Owner decision 2026-09-16: the hero's own signature is now a Mandelbrot
glyph dive.** A hero-scoped canvas (`components/MandelbrotField.astro`,
`scripts/mandelbrot-field.ts`) sits behind the name and tagline, computed in a
Web Worker (`scripts/mandelbrot.worker.ts`, maths in
`scripts/mandelbrot-kernel.ts`) so escape-time iteration never blocks the main
thread. It zooms continuously through a tour of verified targets
(`scripts/mandelbrot-targets.ts`), each dive ending on a minibrot centred in
frame before dissolving glyph by glyph into the next. This is a SECOND canvas,
not a second field: the sinusoid glyph field above remains the document
background and the only `window.__glyphField`. The two share their visual
language, alphabet, palette and bloom atlas, through `scripts/glyph-kit.ts`,
so the fractal reads as the same signature material rather than a competing
effect. On the homepage the document field is held at intensity 0 beneath the
hero's opaque fractal layer until the scrub begins.

## 5. Motion rules

The owner explicitly asked for a page that feels alive as you scroll, overriding
PLAN.md §4's "everything else quiet". That is a deliberate, informed choice.
**It is not licence for one-off effects.** There is ONE motion language, defined
by the tokens below, reused everywhere. A bespoke animation on a single section
is a bug, not a feature.

```
--ease-spring   cubic-bezier(0.34, 1.56, 0.64, 1)   entrances; slight overshoot = mass
--ease-settle   cubic-bezier(0.22, 1, 0.36, 1)      settling, scrubbed motion
--ease-out-expo cubic-bezier(0.16, 1, 0.3, 1)       chrome; must not overshoot
--reveal-distance 24px · --reveal-duration 720ms · --reveal-stagger 70ms
```

### The reveal contract (`src/scripts/reveal.ts`)

Markup opts in declaratively. No component writes its own IntersectionObserver.

- `data-reveal` on an element → it rises `--reveal-distance` and fades in when
  it enters the viewport, once, using `--ease-spring`.
- `data-reveal-group` on a parent → its direct `[data-reveal]` children stagger
  by `--reveal-stagger` in DOM order.
- `data-reveal-delay="120"` → extra per-element delay in ms.

**No-JS safety (and this is mandatory):** elements must be fully visible with CSS
alone. The hidden starting state may ONLY be applied under `html.js-reveal`, a
class `reveal.ts` sets on itself at startup. Never put `opacity: 0` in static CSS:
a JS failure or a crawler would then see a blank page.

**Reduced motion:** `reveal.ts` must not hide anything at all. Everything renders
in final position immediately. Static fallback, never a shortened duration.

### Non-negotiables (unchanged)

- Animation must never delay LCP: hero text renders immediately, never gated on
  animation state, never `opacity: 0` awaiting JS.
- No scroll-jacking past the point of no return. Lenis smooths; it must not trap.
- Keyboard navigation unaffected. Decorative canvases are `aria-hidden` and not
  focusable.
- Every rAF loop pauses when off-screen and on `document.hidden` and cleans up
  on `astro:before-swap`.

### The generative family (added 2026-08-29)

The glyph field is no longer the only plotted geometry. Three components now
sample the **same summed-sinusoid idea** at different rates, which is what keeps
them one language rather than a pile of effects. Anything new in this space must
join this family, not start a fourth style.

| Component | Sampling | Motion |
|---|---|---|
| `scripts/glyph-field.ts` | per cell, per frame | rAF, scroll velocity coupled |
| `components/ProjectArt.astro` | iso-contours over an area | draws on scroll entry |
| `components/LissajousMark.astro` | one curve against itself, stacked | layers draw back to front on scroll |
| `scripts/mandelbrot-field.ts` | escape time per cell, per worker frame | rAF draw, continuous zoom tour |

**Owner decision 2026-09-16: the fractal is the one family member not
sampling summed sinusoids.** `mandelbrot-field.ts` plots escape-time
iteration instead, an explicit owner call, because a Mandelbrot dive is the
whole point of the hero rework. It still joins the family visually rather
than starting a fifth style: it draws from the same glyph alphabet, palette
and bloom atlas as the sinusoid field, shared through `scripts/glyph-kit.ts`,
which both glyph engines must keep using rather than forking their own
copies. **Target rule, same discipline as the LissajousMark ratio table:** a
target enters `mandelbrot-targets.ts` only as a Newton-converged minibrot
nucleus that passes `node --experimental-strip-types
tools/check-mandelbrot-targets.mjs`, which checks the centre window keeps
recognisable structure at 8 log-spaced depths, ends on a centred minibrot that
fits the frame, and leaves double-precision headroom. Do not hand-pick a
coordinate and skip the checker.

**Owner decision 2026-08-29: no plotted section dividers.** A fourth member,
`MathRule.astro`, drew a sinusoid between every section. Six of them across the
site read as "random green lines all over the place" and were removed. Stretched
to a full-width container a single thin curve can only read as a limp squiggle.
The generative geometry now appears where it is doing a job (behind the content
as the field, as a project's own art, as a page's closing mark) and never as
chrome between sections. Do not reintroduce a divider-shaped member.

**Owner amendment, later the same day: the boundaries were too bare.** With the
lines gone the section joins read as dead space. They now carry a centred
`LissajousMark` instead. This is not a walk-back of the rule above: the
objection was to a full-width stroke; the replacement is the page's own
closing motif at a smaller size, so repetition reads as a signature rather than
as scatter. Two on the homepage, at the joins that previously held a divider.
Adding more would recreate the problem.

**Nothing decorative may be `hidden` below a breakpoint.** The Contact mark was
first placed absolutely in the right margin under `hidden lg:block` at 55%
opacity, which meant it never rendered on any window under 1024px and was
clipped above it. The owner reported the figure had disappeared. It is now a
normal centred block in the flow.

Four rules keep `LissajousMark` a closed knot rather than an outline:

1. **`a` and `b` must be integers**, so the path returns exactly to its start.
   Keep them integral or the join reappears.
2. **`a:b` must also be coprime.** If the ratio reduces (2:6 is 1:3, 3:6 is
   1:2) the figure collapses from a lattice into a few stacked arcs. An earlier
   version derived `a` and `b` arithmetically from taxonomy counts, which
   looked principled but put four of seven projects on a reducing ratio,
   because every project happens to carry two or three domains. Ratios now come
   from a hand-checked table in the component, selected by a hash of a seed.
   Add to that table only after actually rendering the candidate.
3. **Density is the point, but ratio and layer count are coupled.** One curve
   is a thin outline; several with the phase advanced slightly produce the
   interference lattice a harmonograph makes. The overlaps are what read as
   depth. Crossings grow with both numbers though, so a high-order ratio at a
   high layer count fills its own dark space in and becomes a green blob.
   Rendered as a matrix: 3:4 and 5:4 survive ten layers, most pairs stop
   reading past eight, 4:5 and 5:7 are mush by eight at any size. The default
   is seven. Render any new pair at 128px and 260px before adding it.
4. **Never list both a ratio and its transpose.** 4:3 is 3:4 rotated a quarter
   turn. A table holding both pairs looked like six options while offering four
   shapes while putting seven of ten marks on what reads as one figure. Phase is
   drawn from a different slice of the hash than the ratio, so seeds that
   collide on a shape still differ in orientation. All seven case studies
   currently render geometrically distinct figures; keep it that way.

### Two rules every animation here follows

**1. Gate twice.** Scroll-driven work is wrapped in
`@supports (animation-timeline: ...)` AND scoped under `html.js-reveal`, which
`reveal.ts` sets only when JS is running and motion is allowed. Any property
that HIDES something (`stroke-dashoffset`, `opacity: 0`, `scale(0)`) must live
**inside** both gates, so an unsupporting browser shows the finished artwork
rather than an invisible one. This is the same no-JS rule as the reveal
contract, applied to geometry.

**2. Loops must be justified and bounded.** Prefer scroll-driven timelines: the
browser scrubs them and they cost nothing while the page is still. As of this
writing the whole site runs exactly **two** looping CSS animations, the hero
name's sweep and the `ongoing` markers; and the hero's pause when it scrolls
out of view. Before adding a third, check `animation:.*infinite` across
`dist/`. The hero also now runs the Mandelbrot field's own rAF draw loop, a
canvas loop rather than a CSS one, governed by the same pause rules as every
other canvas here (off-screen, `document.hidden`, `astro:before-swap`); it
does not count against the CSS `infinite`-animation budget above.

**Performance precedent, do not regress it:** the bloom pass once called
`fillText` per crest cell with `ctx.shadowBlur` set. Measured at 1920x1080 that
cost 1.96ms for 237 glyphs and **128ms for 592**, against a 16.7ms frame budget,
and because the crest count rises and falls with the field it stalled
intermittently rather than uniformly. It is now a sprite sheet blitted with
`drawImage` (1.04ms at 592). Never put a per-draw-call blur in a render loop.
Pre-render it once and blit.

### Skills matrix policy (owner decision 2026-08-29)

`SkillMatrix.astro` renders only skills that a project on this site actually
evidences. 19 of 41 rows were empty, which was most of the table's height. The
unevidenced skills are **not deleted**: they render as a line beneath the table
and still drive the resume from `profile.ts`. Do not reintroduce empty rows, and
do not delete the footnote, which is what keeps the omission honest.

## 6. Layout of the repo

```
src/
  content.config.ts     # THE schema (§2)
  content/work/*.mdx    # one file per project
  data/profile.ts       # identity/education/experience source of truth
  styles/global.css     # tokens: Wave 0 only
  scripts/
    motion.ts           # Lenis + GSAP wiring, reduced-motion, scroll velocity
    glyph-field.ts      # the document field's canvas engine
    glyph-kit.ts        # shared alphabet/palette/bloom atlas for both glyph engines
    mandelbrot-kernel.ts   # escape-time maths, no DOM/canvas
    mandelbrot-targets.ts  # verified dive targets, see tools/check-mandelbrot-targets.mjs
    mandelbrot.worker.ts   # runs the kernel off the main thread
    mandelbrot-field.ts    # hero fractal canvas engine (§5 generative family)
    reveal.ts           # the declarative reveal engine (§5)
  components/           # Nav, Footer, Hero, GlyphField, MandelbrotField, cards, tables
  layouts/Base.astro    # shared shell; Props interface is FIXED
  pages/
    index.astro         # hero + selected work
    work/index.astro    # timeline + faceted browser
    work/[...slug].astro# case study template
tools/
  check-mandelbrot-targets.mjs  # verifies a candidate target before it enters mandelbrot-targets.ts
```

---

## 7. Verify before you claim done

```bash
npm run build
```

Build must be clean. Then check, every time:

- `grep -c "TODO(marc)" dist/work/*/index.html` → `0` on all pages
- KaTeX still renders: `grep -c 'class="katex"' dist/work/rnn-music-generation/index.html` → `>0`
- No new Vite/Astro deprecation warnings introduced

Report failures with the actual output. Do not report success on an unrun build.
