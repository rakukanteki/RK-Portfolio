# Portfolio — Khondokar Radwanur Rahman

Static HTML, CSS, and JavaScript. Published pages work without JavaScript for
content and can still be opened directly from disk or served by any static host.

## Editing and building

Requires Node.js; no packages need installing.

```sh
npm run dev
```

Open http://localhost:3000 and keep the command running while editing. Saving a
section, stylesheet, or script automatically rebuilds the site and refreshes the
browser. Open the preview URL rather than an individual section file.

For a one-time build or validation:

```sh
npm run build
npm run check
```

Edit the sources below, then build before previewing or committing. `check`
validates JavaScript syntax and reports generated files that need rebuilding.
Commit both source and generated files so static hosting needs no build setup.

## Where to make changes

| Change | Source |
| --- | --- |
| Homepage document head, navigation, footer | `src/layout.html` |
| Homepage content | `src/home/hero.html`, `education.html`, `experience.html`, `research.html`, `projects.html`, `media.html`, `recognitions.html` |
| Shared foundation, layout, cards, responsive rules | `src/styles/base.css` |
| Education | `src/styles/education.css` |
| Publication overview, filters, list | `src/styles/publications.css` |
| Project cards and detail layouts | `src/styles/projects.css` |
| Color overrides | `src/styles/theme.css` |
| Typography and responsive text sizes | `src/styles/typography.css` |
| Technical figures and alternating project sections | `src/styles/project-figures.css` |
| Mobile navigation and current section | `src/scripts/navigation.js`, `active-section.js` |
| Publication interactions | `src/scripts/publication-filters.js` |
| Back-to-top, year, placeholder links | Corresponding files in `src/scripts/` |
| Project write-ups | `projects/*.html` (edited directly) |
| Images, icons, CV | `assets/` |

`index.html`, `css/styles.css`, and `js/main.js` are generated. Do not edit them
directly: the next build overwrites them. Homepage includes use
`{{include:home/education.html}}` syntax and are resolved during the build,
keeping all content in the resulting HTML. Add new stylesheet or script modules
to the ordered lists in `scripts/build.cjs`. Styles preserve cascade order;
each script has its own scope to avoid shared global variables.

## Content maintenance

Maintain `data-type`, `data-year`, and `data-area` on publication cards in
`src/home/research.html`; optional `data-authors` enables author search.
Filter options are derived from the cards. Missing metadata uses “Not specified”.
All cards remain readable with JavaScript disabled.

Search `src/home/` for `data-placeholder` to locate marked links or images.
Placeholder links using `href="#"` log a warning when clicked. Replace them
with the intended URLs. Keep homepage project summaries and project write-ups
updated separately.

## Debugging

Each feature in the generated `js/main.js` starts with a `Feature:` comment,
so console stack traces can be mapped back to `src/scripts/`. Features skip
initialization when their relevant page elements are absent. The build script
can be run from any working directory using its absolute path.

Typography uses Source Serif 4 and Source Sans 3 with local fallbacks. The site
includes responsive layouts and reduced-motion styles.
