# Igor Bykov's personal site

Personal portfolio/CV site for Igor Bykov (senior full stack engineer, Barcelona). Astro, static output, hosted on **Cloudflare**. **Early stage**: only `/` (homepage), `/projects/`, `/cv/`, `/contact/`, `/404` and `/under-construction/` exist. Those are live. The nav already links to `/freelance`, but that page doesn't exist yet and redirects to `/under-construction/` (see "Hosting"). `/writing/` is planned (`.ai/dev/`) but deliberately left out of the nav and redirects until it's closer: it 404s for now.

## Source material — read before any content or design work

`.ai/dev/` holds the user's own source assets. Treat as source of truth; don't invent wording or structure.

- `content.md` — drafted copy for every planned page/section. Match its **exact** wording/casing: "full stack" never "full-stack"; British spellings throughout ("organised", "modernised", "standardised").
- `design.md` — design brief: clean → simple → plain → minimal, explicitly **not** Apple-style polish, references GitHub / GitHub Actions UI / reshaped.so / Docker Desktop, "deeply technical & somewhat raw".
- `structure.txt` — sitemap and page sections, including the CV page filters (Part/Full time, Contractor/Employee, Technology, Industry).
- `cv-igor-bykov.pdf`, `linkedin-export.pdf` — already parsed into `src/data/cv/structured/cv.json` (see below). LinkedIn is the more current/complete source. The CV PDF here is the hand-made original that the generated one (`public/cv-igor-bykov.pdf`, see "CV PDF") was ported from. Reference only: never overwrite.

## Stack

- **Astro 7**, static output, no SSR/adapter. TypeScript strict (`astro/tsconfigs/strictest`).
- **Tailwind CSS v4** via `@tailwindcss/vite`, CSS-first config in `src/styles/global.css` — there is no `tailwind.config.js`.
- **React** (`@astrojs/react`) is only for pages with real client state: currently just the filters on `/projects/` (`ProjectsExplorer.tsx`) and `/cv/` (`JobsExplorer.tsx`), both `client:load`. Don't reach for it for simple interactivity (see Conventions). See "Filter pages" for how Astro-rendered markup gets into the islands.
- **Fonts**: IBM Plex Sans (body/UI, variable weight) + IBM Plex Mono (technical accents: logo, chips, footer). Chosen deliberately over the more generic Inter/JetBrains Mono pairing for more character — don't swap without reason.
- **Path aliases** (`tsconfig.json` `paths`, honoured by Astro/Vite and `tsx`): `@/*` → `./src/*` and `~/*` → `./*` (repo root). Never use relative imports across directories: import from the right alias instead (`@/data/cv/structured/cv.json`, `~/scripts/utils/font`). Relative imports are only for files in the same folder (`./template`).
- **Package manager**: pnpm. Native postinstall scripts are gated — approved ones live in `pnpm-workspace.yaml`'s `allowBuilds` (currently `esbuild`, `sharp`). A new binary dependency will need the same treatment (`pnpm install` will tell you).
- **Asset scripts** are TypeScript run with **`tsx`**, which also resolves the path aliases, so they follow the same import rules as `src/`. They're type-checked by the root `tsconfig.json`. One folder per script with an `index.ts` entry point, run as `tsx scripts/<name>` (`tsx` resolves the folder to its `index.ts`): `scripts/cv`, `scripts/favicon`, `scripts/og-image`. Code shared between them lives in `scripts/utils/` (e.g. `font.ts`'s `loadFont`). `pnpm assets:generate` regenerates everything: `assets:generate:meta` (favicons + og-image) and `assets:generate:cv`. `opentype.js` 2.0 ships no types, so `@types/opentype.js` (written for 1.x; the API used here is unchanged) covers it.
- **Every config is TypeScript** (`astro`, `eslint`, `playwright`, `prettier`, `vitest`), with typed options (`satisfies Linter.RulesRecord`, `satisfies Config`). Prettier loads its `.ts` config natively; ESLint only does so with `--flag unstable_native_nodejs_ts_config`, which the `lint`/`lint:fix` scripts pass (no `jiti`, on purpose), so always lint through them. Type-aware rules need `astro/client`'s types (e.g. `import.meta.glob`), which only the gitignored `.astro/types.d.ts` pulls in, so CI runs `astro sync` as its own step before lint.
- **`pnpm typecheck`** (`astro sync && tsc --noEmit`) checks every `.ts` file in the repo; it runs in CI right after lint. `astro sync` first, because `.astro/` types are gitignored and absent on a fresh checkout.

## Conventions (established — follow them, don't relitigate)

- **No React for simple interactivity.** `ThemeToggle.astro`, `TopNavLogo.astro` are plain Astro components with a small inline `<script>` (bundled as an ES module), not React islands. This keeps simple pages free of the React runtime entirely. Every such script is wrapped `(() => { ... })();` with an early-return guard, and listeners pass `{ passive: true }` unless they must call `preventDefault`.
- **No flash-of-wrong-theme.** `Layout.astro` has a blocking `<script is:inline>` in `<head>` that resolves the theme (stored → `prefers-color-scheme` fallback) and sets `.dark` on `<html>` _before first paint_. Components then key off theme purely via the `dark:` Tailwind variant (`@custom-variant dark` in `global.css`) — they don't re-read storage in an effect. `is:inline` scripts can't `import`; anything they need from TS is passed in via `define:vars`.
- **`constants/` / `types/` / `utils/` split**, all under `src/`:
  - `constants/theme.ts`, `constants/html.ts` (every DOM element id any script touches), `constants/styles.ts` (shared Tailwind class strings, e.g. `ICON_BUTTON_CLASS_NAME`, `NAV_BAR_PADDING_CLASS_NAME`), `constants/site.ts`, `constants/contact.ts` (`WHATSAPP_URL`).
  - `constants/projects.ts`, `constants/cv.ts` (filter labels).
  - `types/theme.ts`, `types/cv.ts`, `types/projects.ts`, `types/qr.ts`, `types/dates.ts`; `types/react.d.ts` adds the `command` / `commandfor` button attributes React's types lack.
  - `utils/tech.ts` (`rankTechByUsage`: the one place that ranks tech by usage, for the CV-based Tech stack section and both filter pages; callers pick which tech lists to pass), `utils/filters.ts` (shared filter logic: `matchesAny`, `compareNames`, the order of every chip list, and `pickVisibleTech`), `utils/projectFilters.ts` / `utils/jobFilters.ts` (each page's match function), `utils/projects.ts` (`getProjectImage`), `utils/qr.ts` (`traceQrCode`, see "Contact page"). All unit-tested except `projects.ts`.
  - `utils/localStorage.ts` (wraps `window.localStorage`, every call try/catched, never throws), `utils/theme.ts` (`persistTheme`), `utils/html.ts` (`getById` — **throws** if the id isn't found; these ids are hardcoded and always expected to exist, so fail loud rather than silently no-op).
- **Accessible-name props are required, not optional.** `Emoji.astro` requires `label`; `IconButton.astro` requires `label` and applies it as `aria-label` (its prop type omits `aria-label` from pass-through so there's never two conflicting ways to set it).
- **Shared values over copy-paste.** e.g. `NAV_BAR_PADDING_CLASS_NAME` is used by both `Header.astro` and `MobileNav.astro` so the two can't silently drift out of visual sync.
- **Import order** is enforced and autofixed (`pnpm lint:fix`) by `perfectionist/sort-imports` in `eslint.config.ts`. Groups, in order, with no blank lines between them: Node built-ins → frameworks (`astro*`, `@astrojs/*`, `react*`) → other packages → `constants/` (and value imports from `types/`) → `utils/` → framework abstractions (`components/`, `layouts/`, `hooks/`, `classes/`) → any other internal path → data (`data/`, `*.json`) → assets (`assets/`, `styles/`, CSS/media extensions) → relative → all `type` imports, relative ones last. Within a group: shortest line first, then alphabetical. Groups match on folder names and extensions only (under `@/` or `~/`), so follow the folder conventions and new files sort themselves; don't add per-file patterns. Type imports are always a separate top-level `import type`, never inline (`import X, { type Y }`): enforced by `import-x/consistent-type-specifier-style` (that's the only `import-x` rule; its `unrs-resolver` build script is denied in `pnpm-workspace.yaml` on purpose) and typescript-eslint's `consistent-type-imports`.
- Arrow functions everywhere, never `function` declarations. Full `if (...) { }` blocks, never one-line `if (x) return y;`.
- Function names start with a verb (`compareNames`, not `byName`), and don't default to `get*`: pick the precise verb (`rank*`, `pick*`, `match*`).
- **Header icons are `is:inline`** (`MobileNav`, `ThemeToggle`). astro-icon dedupes by emitting a `<symbol>` only for an icon's first render on a page, and inline icons count towards that too. Pages render before the layout, so a page's inline `mdi:close` made the header's close icon a dangling `<use>`. The same goes for anything React can unmount (e.g. `ProjectCard`'s icon): inline it, or a filter that hides the first card breaks every later copy.
- **New-tab links say so.** `ExternalLink.astro` appends a screen-reader-only `NEW_TAB_HINT` (`constants/html.ts`) to every link it renders; any other `target="_blank"` link (e.g. `/cv/`'s Download PDF) adds the same `sr-only` span by hand.
- **Dates read the same everywhere**: `DateRange.astro` on the site, `formatDateRange` (`utils/text.ts`) in the CV PDF, both taking one `DateRange` object (`types/dates.ts`) and following the same rules: `09/2023 – 01/2025`, `2021 – 2024`, `09/2026 – present`, and a range within one year or month shown once. `compact` (project cards) makes it as short as it gets: `2021–2024`, `Since 2025`. Each shows the precision its data has (cv.json months, projects' years). `datetime` takes the JSON's `"YYYY"` / `"YYYY-MM"` as is, with no parsing; the dash is `aria-hidden`, with an `sr-only` " to " (`RangeSeparator.astro`). HTML durations can't hold years or months, so `CareerSplit`'s is `PT{seconds}S`.
- **Template comments are `{/* */}`**, never `<!-- -->`, which ships in the HTML.
- Semantic color tokens only — components use `bg-canvas`, `text-fg`, `border-border`, etc. Never raw hex, and the `dark:` variant is reserved for things CSS custom properties genuinely can't express (e.g. swapping which icon is visible), not for colors.

## Design tokens (`src/styles/global.css`)

CSS custom properties defined once on `:root` (light) and overridden wholesale in `.dark` — `--color-canvas`, `--color-surface`, `--color-control` (secondary buttons' fill: white in light, so they don't sink into the grey page), `--color-canvas-subtle`, `--color-fg`, `--color-fg-muted`, `--color-border`, `--color-accent`, `--color-accent-emphasis`, `--color-accent-subtle`.

- **Page vs. boxes**: `canvas` is the page, `surface` is every box on it (cards, CV entries, slide-in panels, the header & footer). In light, a neutral off-white page with white boxes (as GitHub / Docker Desktop do), so structure shows; in dark, `surface` equals `canvas`. All light neutrals are untinted greys, so the accent is the only colour. Tried and dropped: neutrals tinted with the green accent (page `#F2F5F3`), GitHub's cool `#F6F8FA`, a darker cool and a warm page grey.
- **`accent-subtle`**: a pale accent fill for tags (`TAG_CLASS_NAME`) and avatars, with `accent-emphasis` text. Other small accent touches: the Markdown-style `#` / `##` of page titles & section headings (`HashHeading.astro`, `level: 1 | 2`; a style, not the generic heading: card titles stay plain `<h3>`s) and the current nav item (`aria-current="page"`, underlined in the accent, via `NAV_LINK_CLASS_NAME`).

`--breakpoint-xs: 20rem` is a custom small-phone breakpoint (Tailwind v4 has no default `xs`).

## Mobile nav (`MobileNav.astro`)

Hamburger → a right-edge slide-in modal **`<dialog>`, built like the filter panels** (see "Filter pages"): no script, Invoker Commands on the hamburger & close button, `closedby="any"` for the backdrop, `showModal()` handling focus (close button on open, hamburger on close), Escape & the focus trap. The slide-in classes are `SLIDE_IN_DIALOG_CLASS_NAME` (`constants/styles.ts`), shared with `FilterPanel.tsx`; each adds only its side. Only the hamburger is `md:hidden`, not the dialog: an open modal inside a hidden ancestor would leave the page inert with nothing to close. **Not** a native `<details>`: that was tried and abandoned because modern browsers can't reliably animate `<details>` content on open. The close button uses the same `IconButton` style/position as the hamburger. Full-width with no left border below the `xs` breakpoint; a bordered side-panel above it.

## Testing

- **Unit** (`tests/unit/`, Vitest + jsdom — `pnpm test:unit`; plain `pnpm test` runs unit _then_ E2E): pure logic only (`utils/html.ts`, `utils/theme.ts`, `utils/text.ts`…). Astro components are deliberately _not_ unit-tested — the Container API only renders markup, it doesn't execute a component's `<script>`.
- **E2E** (`tests/e2e/`, Playwright — `pnpm test:e2e`): component/page _behavior_ — theme toggle, mobile nav, the logo's random-emoji easter egg, the `/projects/` & `/cv/` filters, the filter panel (one spec looping over both pages), the recommendations' Show more / less. Only test real functionality: a spec that merely asserts static markup or links (e.g. for Featured projects) was rejected as testing nothing. Builds and previews the site first (`astro build && astro preview` on `:4321`). Projects: `chromium`/`firefox`/`webkit` (desktop) + `mobile-chrome`/`mobile-safari` (emulated devices, not real hardware). Spec naming: `*.desktop.spec.ts` / `*.mobile.spec.ts` run only on matching projects; unsuffixed specs run on all of them. `colorScheme` and `reducedMotion` are pinned explicitly in `playwright.config.ts`'s `use` block — never rely on Playwright's own defaults here, since the suite directly tests theming.
- Running `pnpm test:e2e` from an agent's shell often fails with "webServer exited early": `astro preview` detaches (its parent becomes `launchd`) yet keeps serving `:4321`. A rerun then passes, because Playwright reuses that server (`reuseExistingServer` outside CI). Afterwards, stop that orphan by pid (only one you started). Firefox is broken on the user's machine ("Could not find profile folder"): locally, run `--project=chromium --project=webkit --project=mobile-chrome --project=mobile-safari`.
- Specs on React pages wait for hydration (`astro-island[ssr]` gone) before clicking, and for a slide-in panel to be visible before using role locators: an `invisible` panel's contents aren't found. Expected results are computed from the JSON data, not hardcoded. Safari doesn't focus a clicked button, so a test that checks focus going back to a button opens it from the keyboard.

## Favicon / PWA icons (`scripts/favicon`)

Single source of truth; regenerate with `tsx scripts/favicon` after any change (or `pnpm assets:generate:meta`, which runs both this and the og-image script). Renders "IB" using real IBM Plex Mono Bold glyph outlines (via `opentype.js`, loaded from the font's **WOFF1** file specifically — WOFF2 needs an external decompressor `opentype.js` doesn't bundle) centered in a black circle on a transparent 512×512 canvas, rasterized at every needed size via `@resvg/resvg-js`. Outputs `favicon.svg`, `favicon.ico`, PNGs at every standard size, `safari-pinned-tab.svg` (a colorless mask silhouette — letters are `evenodd` cutouts, not colored fill), `site.webmanifest`, `browserconfig.xml`.

Settled findings, don't redo this investigation:

- `favicon.ico` is built by a **hand-rolled packer** (`buildIco` in the script), not the `png-to-ico` package. That package decodes to raw pixels and always re-encodes as legacy BMP, which can't exceed 48×48 without hacks and has an inferior alpha representation. `buildIco` embeds complete real PNG files as ICO frames directly (the modern, widely-supported approach) — verified correct by extracting the frames back out and inspecting each one.
- The icon "backdrop" colors (`msapplication-TileColor`, manifest `theme_color`/`background_color`) are **white**, not black, even though the mark itself is black-on-transparent. Windows tiles and the Android PWA splash screen literally paint the icon on top of that exact color, so black-on-black would make the circle vanish. The plain `<meta name="theme-color">` dark-mode tag (which only tints browser chrome, never hosts the icon on top of itself) correctly stays black.
- Safari was observed adding a white box behind the tab favicon. This is **deliberate Safari behavior** — an automatic contrast check against the tab background, not a bug — triggered because the mark is black and the tab background is dark; a reference site with a colorful icon never triggers it. It is not fixable via file format, encoding, or `<link>` tweaks, and the user explicitly doesn't want it worked around. Several hypotheses were tried and ruled out along the way (dropping the `.ico` link, dropping the SVG link, RGBA-vs-indexed PNG color type via `pngquant`) — all reverted on purpose. **Don't reintroduce `pngquant` or any color-quantization step**; it solved nothing and was removed deliberately.

## SEO / social previews

- `Layout.astro` renders description, canonical, Open Graph and `twitter:card` tags from optional `description` / `image` / `type` props, defaulting to `SITE_DESCRIPTION` / `SITE_DEFAULT_OG_IMAGE` in `constants/site.ts`. Absolute URLs come from `site` in `astro.config.ts`, which `@astrojs/sitemap` also requires. Pages can inject extra head tags via `<… slot="head" />`.
- JSON-LD uses `astro-seo-schema`'s `<Schema>` (Person on `/`, built from `cv.json`, plus a WebSite item referencing it by `@id`, which Google uses for the site name in results). `schema-dts` is types-only, so it's a **dev** dependency, pinned to `^1` because that's `astro-seo-schema`'s peer range. No `astro-seo`: the plain meta tags are written by hand on purpose.
- `public/og-image.png` (1200×630, black card, circled photo from `src/assets/igor-bykov.jpg`) and `public/igor-bykov.png` (512×512 plain headshot from the same crop, used as the Person JSON-LD `image`, since search engines want a photo of the person there rather than a designed card) are both generated by `tsx scripts/og-image`, which uses the same glyph-outline approach as the favicon script. The title is set in IBM Plex Sans, which is why the static `@fontsource/ibm-plex-sans` (WOFF1) is a dev dependency next to the variable WOFF2 one the site itself uses. That script serializes paths itself because opentype.js 2.0's `toPathData()` intermittently emits `NaN` (seen inside "Barcelona" in Plex Mono 500). resvg then silently drops the rest of the path, so **don't switch back to `toPathData()`**.

## Hosting (Cloudflare): deploy, redirects & headers

- **Deploy**: Cloudflare **Workers with static assets only** (no Worker script → free & unmetered), configured in `wrangler.jsonc` (`dist/`, `404-page` not-found handling, `auto-trailing-slash`, `igorbykov.dev` as a custom domain). `.github/workflows/ci.yml` runs lint → typecheck → unit → build → E2E on every push/PR and deploys (`pnpm run deploy` = `wrangler deploy`) only on pushes to `main`, uploading the exact `dist/` that passed. Needs repo secrets `CLOUDFLARE_API_TOKEN` & `CLOUDFLARE_ACCOUNT_ID`. DNS for `igorbykov.dev` is on Cloudflare (registrar: Namecheap); it sends no email, so it has null-MX/SPF `-all`/DMARC `p=reject` records.
- **Under-construction mode**: `/under-construction/` is a `noindex` page, filtered out of the sitemap in `astro.config.ts`. The built pages are live; `public/_redirects` sends only the nav's unbuilt pages there (now just `/freelance/`, with & without its trailing slash). Any other unknown path gets the real 404 page. **Don't try a `/*` catch-all in `_redirects`**: Cloudflare applies redirects even when a file exists, and "pass-through" rules (`/x /x 200`) were tried and verified live NOT to protect files: CSS, icons, `robots.txt` all got redirected. **To launch a page**, delete its two `_redirects` lines. Once none are left, delete `/under-construction/` itself and its sitemap filter.
- **Zone config that lives only in the Cloudflare dashboard** (not in this repo). Redirect Rules, in order (only the first match runs, so order matters):
  1. `www → root`: `www.igorbykov.dev/*` → `https://igorbykov.dev/*`, 301. The `www` DNS record is a proxied placeholder (`AAAA 100::`) that only exists so the rule can fire.

  There used to be a second rule, `Under construction`, that sent every page to `/under-construction/`. It was deleted at the partial launch; don't bring it back (see "Under-construction mode").

  Cloudflare **Web Analytics** must stay off. When on, Cloudflare injects its `beacon.min.js` into every page, and the CSP blocks it.

- **Security headers** live in `public/_headers`, matched to a reference site's set at the user's request. The CSP is split on purpose: Astro's `security: { csp: true }` writes a per-page `<meta>` with hashes for every inline script/style (the theme script), while the header only carries directives that don't touch scripts/styles. Browsers enforce **both**, so **never add `default-src`/`script-src`/`style-src` to the header**: that would block the hashed inline theme script. Shiki is disabled (`markdown.syntaxHighlight: false`): no Markdown, and its inline styles clash with the CSP.
- Header caveats: `Cross-Origin-Embedder-Policy: require-corp` blocks cross-origin embeds that don't opt in (a YouTube "Intro video", dev.to cover images…); relax it (e.g. `credentialless`) when those land. HSTS has `includeSubDomains; preload`: every subdomain must be HTTPS, and submitting to hstspreload.org is effectively irreversible.
- **Status-page media**: `404` (GIF via `<Picture>`) and `/under-construction/` (looping muted MP4 via `?url` import; Astro has no video component) share only `OPENING_MEDIA_CLASS_NAME`; a shared component was tried and dropped as more trouble than it was worth. Don't read `image.width`/`image.format` from an imported image just to pass them back into `<Picture>`: touching the metadata makes Astro also emit the full-size original into `dist/`.

## Projects (`src/data/projects/structured/projects.json` + `src/types/projects.ts`)

- `projects` is an object keyed by id (`ProjectId` is derived from the JSON), not an array: pages hand-pick ids. `type`, `codeLicenseType`, `contributionType` are pick-one categories; `components` & `techStack` are "any of" tags. Every project has an `image` (file in `src/assets/projects/`); `url: null` renders a non-link box. `techStack` follows "Tech stack lists" below. `src/data/projects/raw/` holds saved source pages (MHTML) for future per-project pages.
- `ProjectCard.astro` (image via `<Picture>`, title, description, first 3 tech + "+ X more" via `TechTags.astro`) is shared by `FeaturedProjects.astro` (homepage, `/freelance` later: hand-picked ids, at most 4) and `/projects/`. `ProjectsIntro.astro` is the shared "real work that shipped" paragraph.

## Filter pages (`/projects/`, `/cv/`)

- Each page passes its entries (`ProjectCard`, `JobEntry`) into its React island as **named slots** keyed by id, plus `filterIcon`/`closeIcon` slots, since astro-icon only renders in Astro. React only gets the filter fields as props and renders `{entries[id]}` for visible ids. Neither Astro components inside React nor a React `<Picture>` exist; `getImage()` would mean rebuilding `<Picture>` by hand plus a JSX copy of the card, which was rejected.
- `@astrojs/react` **camelCases slot names** (`foo-bar` arrives as `fooBar`), so every id used as a slot name is camelCase in the JSON.
- Shared parts: `FilterPanel.tsx` (toolbar with Filters button, count & Clear filters, plus the panel), `ChoiceFilter.tsx` (pick-one radios with "All"), `TagFilter.tsx` ("any of" checkboxes), `TechFilter.tsx` (`TagFilter` + search) and `hooks/useFilters.ts` (filter state, generic over each page's filter shape). Clear filters moves focus to the Filters button, since the clicked button disappears.
- The panel is a native **`<dialog>` opened without JS**: `command="show-modal"` / `command="close"` + `commandfor` (Invoker Commands), and `closedby="any"` for light dismiss. `DialogPolyfills.astro` (in `Layout.astro`) polyfills both where missing (Safari has no `closedby`); it feature-detects with `in` on the prototype. It slides in at every width, same as mobile: a desktop aside was tried and dropped. `showModal()` itself focuses the close button and gives focus back on close. The mobile nav is the same kind of dialog.
- Clicking a checked radio resets its group to All. Tech shows the selected ones then the 10 most-used, each group A–Z, plus a text search across all tech.

## CV page (`/cv/`)

- Jobs are `JobEntry.astro` (title, date range, company · hours · contract, achievements, first 5 tech via `TechTags`), in `cv.json` order. Filters: Hours, Contract (pick-one), Tech, Industry (any of; a job's industries are its company's). Only values some job has are offered.
- The "Jobs" heading, `Education.astro` and `CvAside.astro` (the PDF's sidebar sections in the PDF's order: contact incl. phone, profiles with `rel="me"`, main tech, contributions, up next, personality, languages) are also slots of `JobsExplorer`, because `FilterPanel` lays them out: aside on the left from `md` up, starting level with the heading; after everything below that.
- The heading's Download PDF button opens `/cv-igor-bykov.pdf` in a new tab.

## Contact page (`/contact/`)

- **No form** in this first iteration, on purpose: it's the most work for the least real-world value. `structure.txt`'s form (one-off / long-term switch + helper text) is still the plan if one is ever added.
- **Layout**: from `md` up, a `1fr auto` grid: the channel cards (WhatsApp, Email, LinkedIn, one per `channels` entry) stacked on the left, taking all the spare width, and the WhatsApp QR code on the right, square and as tall as the card column (`aspect-square h-full`). One column on phones, where the QR code is hidden: the WhatsApp card is the way there. Tried and dropped: plain label + link lines (too dull), cards with an action button each (a card only stands for a URL, so the card is the link), and the QR code inside or beside the WhatsApp card (it can't line up with the other cards).
- **Cards**: the heading's link is stretched over the whole card by its `::after`; the card shows its hover & `focus-visible` via `has-[a:…]`. Each card shows where it leads (`address`: the phone number, the email, the LinkedIn path) as text positioned above that overlay, so it can be selected and copied: a card that was one big `<a>` made the email impossible to copy.
- `WHATSAPP_URL` (`constants/contact.ts`) is derived from `profile.contact.phone` in `cv.json` (non-digits stripped, as wa.me wants), so the number lives in one place.
- **QR code** (`QrCode.astro` + `traceQrCode` in `utils/qr.ts`, on top of `uqr`'s module grid): inline SVG drawn at build time, so no client JS and no image file. Rounded corner squares (drawn separately, left out of the module path), the WhatsApp icon (`is:inline`) in a hole in the middle, the spec's 4-module quiet zone and a `border-border` so its edge shows on the light theme's white page. It has a required `label`, rendered as `role="img"` + `aria-label`.
- The middle icon relies on error correction H. Its hole is 13 of 33 modules wide (~15% of the code): checked by rendering and decoding with jsQR, which failed at 15 modules (~21%). Re-check like that after changing the URL, `LOGO_RATIO` or the quiet zone.
- Its colours are `--color-qr-fg` / `--color-qr-bg`, which `.dark` deliberately never overrides: not every scanner reads an inverted code.

## Recommendations (`src/data/recommendations/structured/recommendations.json` + `src/types/recommendations.ts`)

- Copied from LinkedIn's received recommendations, keyed by id like projects (`RecommendationId`); pages hand-pick them via `<Recommendations ids={[…]} />`. `/` shows Robert, Paco (Francisco Huerta) & Sedat.
- `lines` are **verbatim**, typos included ("undertainty"): they're quotes, so never fix them. `headline` is the recommender's LinkedIn headline as written.
- `relationship` (`client` / `manager` / `peer`) comes from the user, not LinkedIn, which only tells clients from "same team": ask, don't guess.
- **No carousel**: cards wrap in a grid (one column below `lg`). A scroll-snap carousel was tried and dropped: pointless on mobile, undiscoverable on desktop.
- Each card's whole header (initials avatar, name, relationship, headline) is one link to the recommender's LinkedIn; a quote mark precedes the text.
- **Show more / less is a line clamp**, not a text cut: one copy of the text, `line-clamp-6` + `min-h-[6lh]` with no paragraph gaps while collapsed, keyed off the button's `aria-expanded` (`group-has-…/card`). So collapsed cards are equal height on their own (nothing stretches, nothing shifts when one opens), and expanding continues from the exact word and collapses back to the exact state. Tried and dropped: a ~200-character JS/`Intl.Segmenter` cut (separate preview & full copies, paragraph gaps made collapsed heights differ) and stretching cards to equal height (closed cards then grow with an open neighbour). The inline script only flips `aria-expanded` and hides the button when the text fits.

## CV data (`src/data/cv/structured/cv.json` + `src/types/cv.ts`)

Normalized, shaped like a real API response: `companies[]` (`id`, `name`, `industry: string[]`, `website`) referenced by `companyId` from `positions[]` — so multi-position companies (RepeatMD, Suitaprest each have two) don't duplicate company data — plus `profile` and `education`. Ids are camelCase (they name `/cv/`'s slots; see "Filter pages"). Reconciled from both source PDFs, LinkedIn treated as primary. Industries and websites for real companies were verified via live web search, not guessed (one correction already made and worth remembering: **Suitaprest is financial services / private mortgage lending, not fashion** — don't re-guess from the name alone). `techStack` is per-position with dates and is deliberately _not_ pre-aggregated into a single "top tech" list — any such ranking (e.g. "most-mentioned tech across the 5 most recent positions", mentioned as a future CV-page feature) should be computed from this raw data by the page itself, not baked into the JSON.

It is the single source of truth for the site **and** the CV PDF, and is published as-is at `/cv.json` (`public/cv.json` is a copy written by `scripts/cv`; never edit it by hand). It's a **superset** of the PDF, which shows only parts of it because two A4 pages are a hard limit.

Content rules:

- **JSON wins.** Code prints JSON text exactly as written: no rewording, picking, reordering, merging or adding punctuation in code. If the content should change, change the JSON.
- **No trailing full stops** on bullet-like strings (highlights, achievements, etc.).
- **Order lives in the JSON; never sort in code.** `positions` and `companies` (in the order each company's first role appears): current roles (`endDate: null`) first, `full-time` before `part-time` among those, then `companyId` alphabetically; past roles follow, most recent first.
- **Every role is its own entry** with its own title and dates; don't collapse roles. A role with empty `achievements` (e.g. the just-started Breeze) renders as its heading only, with no placeholder text.
- **Shape:** prefer structured, reusable shapes over one-off display strings, e.g. `profile.stats.stackOverflow.reputation: 2800` (not `"2.8K+"`), `profile.openSourceContributions: [{ name, url }]`.
- `profile.highlights` (the CV's opening bullets) and `profile.mainTech` (one string per CV line, e.g. `"Node.js, Express, NestJS"`) are CV-specific.
- **Confirmed by the user, even though they look odd:** the Freelance company is just `"Freelance"`; ModelManagement is `"ModelManagement"` (no `.com`); the `mkdir-tree` contribution links to the `Uzwername/directory-tree-from-scheme` repo.

## Tech stack lists (`positions[].techStack` in `cv.json`, `projects[].techStack` in `projects.json`)

One structure for both. A project's list mirrors its role's, with small project-specific additions where needed. The exception is a merged role such as Freelance, which spans many projects: it lists only the most relevant tech, never the union of its projects' lists, so don't backfill project tech into it. Enforced by these docs only: no unit test, no grouped data shape. The lists stay flat string arrays.

Order:

1. **Top 5**, hand-picked by the user per role/project, in a custom order. They come first, and the project card shows the first 3 (5 was tried and was too much).
2. **Then the rest, grouped** in this group order:

| Group                                                                   | Examples                                                                                                          |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Big libs                                                                | Redux, React, React Native, Express, NestJS, Next.js                                                              |
| Runtimes                                                                | Capacitor, Expo, Node.js                                                                                          |
| Testing                                                                 | PHPUnit, Jest, Cypress, Playwright                                                                                |
| Build tooling                                                           | Vite, Webpack                                                                                                     |
| Languages (incl. markup)                                                | HTML, CSS, TypeScript, PHP                                                                                        |
| DBs                                                                     | MongoDB, PostgreSQL                                                                                               |
| Bindings (web servers)                                                  | Apache                                                                                                            |
| Infra glue (incl. CI/CD)                                                | Jenkins, GitLab, Docker, Terraform                                                                                |
| Infra-level tooling (incl. hosting/BaaS)                                | Redis, RabbitMQ, `AWS {service}`, `GCP {service}`, Heroku, Firebase, Cloudflare                                   |
| High-level tooling (incl. platforms/CMS, observability, marketing & AI) | Sentry, Datadog, Algolia, WordPress, Shopify, Google Analytics, CRMs, NetSuite; AI (e.g. Claude Code) always last |

Within a group: smaller first; then frontend first, server in the middle, isomorphic last; then A–Z.

Try to fill every group, but an empty group is fine when it's genuinely empty (e.g. no web-server bindings, little infra).

Not listed as tech:

- **Small libs** (react-query, react-table, Recharts, Immutable, Inversify…). Redux is an exception and counts as a big lib.
- **API styles** (REST, GraphQL).
- **Design tools** (Sketch, Adobe), in engineering roles only. Non-IT roles (the graphic designer, the IT & SEO manager) keep them, listed after everything else.
- **Architecture patterns** (DDD, Microservices, CQRS, Event sourcing…). They live in `skillsGained.hard` only.

## CV PDF (`scripts/cv`)

`tsx scripts/cv` (`pnpm assets:generate:cv`; `pnpm assets:generate` regenerates every generated asset) renders `src/data/cv/structured/cv.json` to HTML and prints it via `puppeteer-core` driving the locally installed Google Chrome (`channel: 'chrome'`, no browser download) to `public/cv-igor-bykov.pdf`, then copies the JSON to `public/cv.json`. Served at `/cv-igor-bykov.pdf`, with `/cv.pdf` redirecting there (see `_redirects`).

- `scripts/cv/layout.ts`: which blocks go on which page; `{ positions: n }` takes the next n roles. Checked against `Layout` from the template (`satisfies Layout`). `scripts/cv/template.ts`: markup, i.e. block renderers (`contact`, `web`, `mainTech`, `contributions`, `upNext`, `personality`, `languages`, `education`, `highlights`) plus role entries. `scripts/cv/styles.css`: print stylesheet, inlined into the HTML.
- The template types `cv.json` via `typeof` its import, not via `src/types/cv.ts`.
- The HTML exists only to become the PDF and is never written to disk: screen styles, responsiveness etc. are irrelevant.
- **Verify visually** after every content or layout change: regenerate, read `public/cv-igor-bykov.pdf` and check the page count. Nothing warns about overflow.

Layout rules:

- **Exactly 2 A4 pages; never 3.** What doesn't fit is covered by the "View more on LinkedIn" footer at the end of page 2. When content grows, rebalance the `{ positions: n }` counts or let the oldest roles drop off the end. When content and layout conflict, surface the trade-off rather than silently editing content.
- Page 1: title, sidebar (Contact info, On the Web, Main tech, Contributions, Up next) and main (highlights, then roles). Page 2: sidebar (Personality, Languages, Education) and main (roles, then the footer).
- **Footer:** inside `<main>`, centred relative to the main column (not the page). The whole text "View more on LinkedIn" is the link.
- **Contact / On the Web:** label line, link line, blank line, as in the original. Icons in place of the labels were tried and rejected as ugly; don't reintroduce them.
- **Link text** is derived from the URLs in `profile.contact` (`/in/igor-bykov/`, `@Uzwername`, `/users/igor-bykov`, `@igor_bykov`). Links keep their full URLs in the PDF.

Design (deliberately separate from the site's design system):

- **Fonts:** headings in Courier New, body in Avenir **Book** at 8pt. A local `@font-face` pins `Avenir-Book`, because plain `Avenir` resolves to Roman on macOS. macOS-only font binding is fine.
- **Colours:** white on black. Underlines stay full white.
- **Vertical rhythm:** every gap is a multiple of `--line` (11pt): heading → body 1 line, between sections 2, title → columns 2.
- **Grid:** two columns, sidebar `--side` (106pt) + `--gutter` (12pt), with 60pt side margins. Headings never wrap (`white-space: nowrap`); long ones may run into the right margin, as in the original.
- **Spirit:** use the Web platform's strengths (grid, `@page`, `list-style` markers, `text-wrap: pretty`) and accept small differences from the original. Pixel-identity is **not** a goal, and measured or hand-tuned hacks are unwelcome. If a refinement needs a hack, it's usually not worth it; say so instead.

Chrome print quirks (learned the hard way):

- Anything painted inside `@page` margins is **clipped**, so side margins are `padding-inline` on `body` and `@page` only has vertical margins. `@page { background }` is needed, or the page margins print white.
- `text-decoration-thickness` can't go below **1px** (0.75pt). A thinner underline would need a background-gradient hack, which the user declined.
- Line boxes snap to whole CSS pixels (11pt = 14.67px). A 3× zoom plus ⅓ print-scale trick fixed that but was removed as too hacky; the sub-point jitter is accepted.
- An `<svg hidden>` sprite still takes up its default 300×150 size; use `display: none` if a sprite is ever needed.

Template conventions (`ghtml`):

- `` html`…${x}…` `` escapes `x`. Embed already-rendered HTML (nested `html` calls, arrays of them, the CSS) with `!${…}`.
- ghtml turns `false` into the text "false", so conditionals must give `''`. It joins arrays with no separator.
- Layout mistakes (unknown block name, missing position or company) fail loudly via `fail()`, never render silently.
- Prefer destructuring, e.g. `({ profile: { contact: { email } } })`, `({ id }) => …`.

## Not yet built

- Pages: `/freelance/`, later `/writing/` (not linked anywhere yet)- Per-page og:images & descriptions (every page currently shares the default card and `SITE_DESCRIPTION`)

## Development

**Never start a dev or preview server (`astro dev`, `astro preview`, `pnpm preview`, any port) without asking the user first.** Before starting one _or_ asking to, check whether `http://localhost:4321/` is already running (e.g. `lsof -nP -iTCP:4321 -sTCP:LISTEN`); the user usually has their own server up there, so use it instead. Never stop a server you didn't start yourself, and shut down any you did start once you're done.

When starting the dev server (with permission), use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
