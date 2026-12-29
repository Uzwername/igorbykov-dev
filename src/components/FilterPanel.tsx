import { useRef } from 'react';
import {
  CHIP_CLASS_NAME,
  TEXT_LINK_CLASS_NAME,
  ICON_BUTTON_CLASS_NAME,
} from '@/constants/styles';
import type { ReactNode } from 'react';

interface Props {
  /** The dialog's, which the Filters & close buttons command. */
  id: string;
  /** The dialog's accessible name, e.g. "Project filters". */
  label: string;
  /** Announced as it changes, e.g. "3 of 13 projects". */
  status: string;
  selectedCount: number;
  /** The fieldsets inside the panel. */
  filters: ReactNode;
  /** Above the toolbar. */
  heading?: ReactNode;
  /** The filtered results, below the toolbar. */
  children: ReactNode;
  /**
   * Left of the heading, toolbar & results from `md` up, starting level with
   * them; after everything below that.
   */
  aside?: ReactNode;
  className?: string;
  filterIcon?: ReactNode;
  closeIcon?: ReactNode;
  onClear: () => void;
}

// A modal `<dialog>` sliding in from the left over a fading `::backdrop`.
// `display` & `overlay` transition discretely, so it stays visible (& in
// the top layer) while sliding out; `starting:` is where it slides in from.
const DIALOG_CLASS_NAME = [
  'border-border bg-canvas text-fg xs:w-80 xs:border-r fixed inset-y-0 right-auto left-0 h-auto max-h-none w-full max-w-none flex-col open:flex',
  '-translate-x-full open:translate-x-0 starting:open:-translate-x-full transition-[translate,display,overlay] transition-discrete duration-200',
  'backdrop:bg-black/0 open:backdrop:bg-black/40 starting:open:backdrop:bg-black/0 backdrop:transition-[background-color,display,overlay] backdrop:transition-discrete backdrop:duration-200',
  'motion-reduce:transition-none motion-reduce:backdrop:transition-none',
].join(' ');

// With an aside: two columns from `md` up, the aside's as wide as it says.
const ASIDE_LAYOUT_CLASS_NAME =
  'md:grid md:grid-cols-[auto_minmax(0,1fr)] md:gap-x-16';
const MAIN_COLUMN_CLASS_NAME = 'md:col-start-2';
const ASIDE_CLASS_NAME = 'mt-8 md:col-start-1 md:row-start-1 md:mt-0';

/**
 * A slide-in filter panel, plus the toolbar that opens it (Filters, the
 * result count, Clear filters) above the results. Opening & closing need no
 * JS: the buttons are Invoker Commands, the backdrop is `closedby="any"`.
 * `showModal` moves focus to the close button & back to Filters on close.
 */
export const FilterPanel = ({
  id,
  label,
  status,
  selectedCount,
  filters,
  heading,
  children,
  aside,
  className,
  filterIcon,
  closeIcon,
  onClear,
}: Props) => {
  const openButtonRef = useRef<HTMLButtonElement>(null);

  // Clear filters hides itself, so focus would drop to the page: it goes to
  // Filters instead.
  const clearFilters = () => {
    onClear();
    openButtonRef.current?.focus();
  };

  return (
    <div
      className={[aside && ASIDE_LAYOUT_CLASS_NAME, className]
        .filter(Boolean)
        .join(' ')}
    >
      <dialog
        id={id}
        aria-label={label}
        closedby="any"
        className={DIALOG_CLASS_NAME}
      >
        <div className="border-border flex items-center justify-between border-b px-4 py-3">
          <p className="font-semibold">Filters</p>
          <button
            type="button"
            command="close"
            commandfor={id}
            aria-label="Close filters"
            className={ICON_BUTTON_CLASS_NAME}
          >
            {closeIcon}
          </button>
        </div>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
          {filters}
        </div>
      </dialog>
      <div className={aside ? MAIN_COLUMN_CLASS_NAME : undefined}>
        {heading}
        <div
          className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-sm ${heading ? 'mt-4' : ''}`}
        >
          <button
            ref={openButtonRef}
            type="button"
            command="show-modal"
            commandfor={id}
            aria-haspopup="dialog"
            className={`${CHIP_CLASS_NAME} hover:border-fg-muted inline-flex cursor-pointer items-center gap-1.5 transition-colors`}
          >
            {filterIcon}
            Filters{Boolean(selectedCount) && ` (${selectedCount})`}
          </button>
          <p aria-live="polite" className="text-fg-muted font-mono">
            {status}
          </p>
          {Boolean(selectedCount) && (
            <button
              type="button"
              onClick={clearFilters}
              className={`${TEXT_LINK_CLASS_NAME} cursor-pointer`}
            >
              Clear filters
            </button>
          )}
        </div>
        {children}
      </div>
      {aside && <div className={ASIDE_CLASS_NAME}>{aside}</div>}
    </div>
  );
};
