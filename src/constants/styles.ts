export const ICON_BUTTON_CLASS_NAME =
  'border-border text-fg-muted hover:border-fg-muted hover:text-fg dark:text-border inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border transition-colors';

export const NAV_BAR_PADDING_CLASS_NAME = 'p-3';

/**
 * A full-height modal `<dialog>` sliding in over a fading `::backdrop`; each
 * adds its side & `translate`s. `display` & `overlay` transition discretely,
 * so it stays visible (& in the top layer) while sliding out; `starting:` is
 * where it slides in from.
 */
export const SLIDE_IN_DIALOG_CLASS_NAME = [
  'border-border bg-surface text-fg fixed inset-y-0 h-auto max-h-none w-full max-w-none flex-col open:flex',
  'open:translate-x-0 transition-[translate,display,overlay] transition-discrete duration-200',
  'backdrop:bg-black/0 open:backdrop:bg-black/40 starting:open:backdrop:bg-black/0 backdrop:transition-[background-color,display,overlay] backdrop:transition-discrete backdrop:duration-200',
  'motion-reduce:transition-none motion-reduce:backdrop:transition-none',
].join(' ');

/** The GIF / video at the top of status pages (404, under construction). */
export const OPENING_MEDIA_CLASS_NAME =
  'border-border mx-auto block h-auto w-full max-w-sm rounded-md border';

/**
 * Links styled as buttons, by variant: `LinkButton`'s, and any link that
 * can't be one (e.g. an `ExternalLink`).
 */
const LINK_BUTTON_BASE_CLASS_NAME =
  'inline-flex items-center rounded-md border px-3 py-1.5 text-sm font-medium transition-colors';
export const LINK_BUTTON_CLASS_NAMES = {
  primary: `${LINK_BUTTON_BASE_CLASS_NAME} bg-accent text-surface hover:bg-accent-emphasis border-transparent`,
  secondary: `${LINK_BUTTON_BASE_CLASS_NAME} border-border bg-control text-fg hover:border-fg-muted shadow-xs`,
};

/** Links inside running text. */
export const TEXT_LINK_CLASS_NAME =
  'text-accent hover:text-accent-emphasis underline underline-offset-2 transition-colors';

/** Project boxes, on the homepage, /freelance/ & /projects/ alike. */
export const PROJECT_GRID_CLASS_NAME =
  'grid gap-4 sm:grid-cols-2 lg:grid-cols-4';

/** Small mono pills: tech names, filter options. */
export const CHIP_CLASS_NAME =
  'border-border bg-canvas-subtle rounded-md border px-2.5 py-1 font-mono text-sm';

/** A box in a /cv/ list: a job, a degree. */
export const CV_ENTRY_CLASS_NAME =
  'border-border bg-surface rounded-md border px-4 py-3 text-sm shadow-sm';

/** Above each group of chips in a filter panel. */
export const FILTER_LEGEND_CLASS_NAME =
  'text-fg-muted mb-1.5 font-mono text-xs';

/** Small accent-tinted tags on cards & entries: a tech name, "+ 3 more". */
export const TAG_CLASS_NAME =
  'bg-accent-subtle text-accent-emphasis rounded px-1.5 py-0.5 font-mono text-xs';

/** Header & mobile nav links; the current page's is marked in the accent. */
export const NAV_LINK_CLASS_NAME =
  'text-fg-muted hover:text-fg aria-[current=page]:text-fg aria-[current=page]:decoration-accent decoration-2 underline-offset-6 transition-colors aria-[current=page]:underline';

/** Centred column shared by the header, footer & page content, so they stay aligned. */
export const PAGE_CONTAINER_CLASS_NAME = 'mx-auto max-w-5xl';
