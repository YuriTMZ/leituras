---
name: gsap
description: "GSAP (GreenSock) animation for websites and web apps: tweens, timelines, ScrollTrigger, SplitText, Flip, Draggable, SVG and performance, in vanilla JS, React, Vue or Svelte. Use when the user asks for GSAP, or for web animation, transitions, scroll effects or micro-interactions and no other library is chosen."
license: MIT
---

# GSAP

The eight official skills from https://github.com/greensock/gsap-skills, gathered in one
skill. The text in `references/` is GreenSock's, unchanged except for the removed
frontmatter. Where a reference names another skill, such as **gsap-timeline**, open the
file of that name in `references/`.

## Which reference to read

Read `gsap-core.md` first, then only what the task needs.

| Task | File |
|---|---|
| Tweens, easing, stagger, matchMedia, reduced motion | [gsap-core.md](references/gsap-core.md) |
| Sequences, position parameter, playback control | [gsap-timeline.md](references/gsap-timeline.md) |
| Scroll-linked animation, pinning, scrub | [gsap-scrolltrigger.md](references/gsap-scrolltrigger.md) |
| Flip, Draggable, SplitText, SVG, CustomEase and other plugins | [gsap-plugins.md](references/gsap-plugins.md) |
| clamp, mapRange, snap, random and other helpers | [gsap-utils.md](references/gsap-utils.md) |
| React and Next.js (useGSAP, cleanup) | [gsap-react.md](references/gsap-react.md) |
| Vue, Svelte and other frameworks | [gsap-frameworks.md](references/gsap-frameworks.md) |
| Smoothness on phones, jank | [gsap-performance.md](references/gsap-performance.md) |

## Loading the library

- Project with a bundler: `npm install gsap` (plugins are in the same package).
- Page with internet: `https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js`, and plugins
  beside it, such as `ScrollTrigger.min.js`. Register each: `gsap.registerPlugin(ScrollTrigger)`.
- Single-file page that must work offline: `npm install gsap`, then inline
  `node_modules/gsap/dist/gsap.min.js` in a `<script>`, keeping its license comment.

Always honor `prefers-reduced-motion` with `gsap.matchMedia()`, and keep content visible
if the script fails to load.
