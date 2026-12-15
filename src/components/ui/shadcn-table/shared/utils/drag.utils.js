import { cn } from '@/lib/utils';

/** Marks every head and body cell of a column for the column slide. */
export const ST_FLIP_COLUMN_ATTR = 'data-flip-column';
/** Set on the table while a column slide runs. */
export const ST_FLIP_SLIDING_ATTR = 'data-flip-sliding';
/** Marks an element the column slide moves as one layer. */
export const ST_FLIP_LAYER_ATTR = 'data-flip-layer';
/** Marks the header's column menu button, the filter editor's focus return. */
export const ST_COLUMN_ACTIONS_ATTR = 'data-st-column-actions';

/** Whether a dragged column may land on `column`. */
const getIsColumnDroppable = column => column.table.options.enableColumnOrdering !== false &&
column.columnDef.enableColumnOrdering !== false;

/**
 * The drag handlers that make an element a drop target for column dragging:
 * entering marks the column as hovered, or clears the hover over a locked
 * column, and every dragover is accepted with `dropEffect` `move` or `none`,
 * so a drop over a locked column reads as cancelled.
 */
export const getST_ColumnDropTargetProps = column => ({
  onDragEnter: () => {
    if (!column.table.atoms.draggingColumn.get()) return;
    column.table.setHoveredColumn(getIsColumnDroppable(column) ? column : null);
  },

  onDragOver: (event) => {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = getIsColumnDroppable(column)
        ? 'move'
        : 'none';
    }
  }
});

/** Marks the copy of the dragged item that follows a finger. */
export const ST_TOUCH_GHOST_ATTR = 'data-st-touch-ghost';

const touchDragEvents = new WeakSet();

/**
 * A drag event the touch path sends to the element under the finger, so a
 * touch drag reaches the same drop target handlers as a mouse drag. Its
 * `dataTransfer` is `dataTransfer`: a constructed `DataTransfer` ignores a
 * written `dropEffect` outside a native drag.
 */
export const createST_TouchDragEvent = (
  {
    dataTransfer,
    relatedTarget,
    type,
    x,
    y
  }
) => {
  const event = new globalThis.DragEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: y,
    relatedTarget,
  });
  Object.defineProperty(event, 'dataTransfer', { value: dataTransfer });
  touchDragEvents.add(event);
  return event;
};

/** Whether `event` was sent by the touch path. */
export const isST_TouchDragEvent = event => touchDragEvents.has(event);

/**
 * True when a column drag ended without a drop: Escape, or a drop outside
 * every drop target. A drag event without a `dataTransfer` counts as dropped.
 */
export const isColumnDragCancelled = event => !!event.dataTransfer && event.dataTransfer.dropEffect === 'none';

const lockedOverlayClassName =
  "relative after:pointer-events-none after:absolute after:inset-0 after:bg-muted/60 after:bg-[repeating-linear-gradient(135deg,color-mix(in_srgb,var(--muted-foreground)_12%,transparent)_0_6px,transparent_6px_12px)] after:transition-opacity after:duration-200 after:content-['']";

/** The stripes a locked body cell shows while another column drags. */
export const lockedCellClassName = (dragActive) =>
  cn(
    lockedOverlayClassName,
    dragActive ? 'after:opacity-100' : 'after:opacity-0',
  );

/** The stripes a locked header cell shows while another column drags. */
export const lockedHeaderClassName = (dragActive) =>
  cn(
    lockedOverlayClassName,
    dragActive ? 'cursor-not-allowed after:opacity-100' : 'after:opacity-0',
  );
