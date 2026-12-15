import { parseFromValuesOrFunc } from '@/components/ui/shadcn-table/shared/utils/utils';
import { ST_GrabHandleButton } from '@/components/ui/shadcn-table/components/buttons/ST_GrabHandleButton';
import { getST_RowFlipPositions } from '@/components/ui/shadcn-table/hooks/useST_RowFlip';
import { useST_TouchDrag } from '@/components/ui/shadcn-table/hooks/useST_TouchDrag';

export const ST_TableBodyRowGrabHandle = (
  {
    row,
    rowRef,
    ...rest
  }
) => {
  const table = row.table;
  const {
    stRowDragHandleProps
  } = table.options;

  const iconButtonProps = {
    ...parseFromValuesOrFunc(stRowDragHandleProps, {
      row,
      table,
    }),
    ...rest,
  };

  const handleDragStart = (event) => {
    iconButtonProps?.onDragStart?.(event);
    try {
      event.dataTransfer.setDragImage(rowRef.current, 0, 0);
    } catch (e) {
      console.error(e);
    }
    table.setDraggingRow(row);
  };

  const handleDragEnd = (event) => {
    // A drop on a row: measured before the consumer's handler reorders the
    // data, so the rows can slide from where they sat.
    if (table.atoms.hoveredRow.get()) {
      table.setRowFlipPending({
        movedRow: row.original,
        positions: getST_RowFlipPositions(table),
      });
    }
    iconButtonProps?.onDragEnd?.(event);
    table.setDraggingRow(null);
    table.setHoveredRow(null);
    // A drop that left the order as it was hands over nothing.
    setTimeout(() => {
      if (table.atoms.rowFlipPending.get()) table.setRowFlipPending(null);
    });
  };

  // A finger drags the grip at once; the app's drag handlers get the pointer
  // event of the moment, and a cancelled touch drop hovers no row.
  const touchDrag = useST_TouchDrag({
    getGhostSource: () => rowRef.current,
    getScrollContainer: () => table.refs.tableContainerRef.current,
    onEnd: (event, cancelled) => {
      if (cancelled) table.setHoveredRow(null);
      handleDragEnd(event);
    },
    onStart: (event) => {
      iconButtonProps?.onDragStart?.(
        event,
      );
      table.setDraggingRow(row);
    },
  });

  const handlePointerDown = (event) => {
    iconButtonProps?.onPointerDown?.(event);
    touchDrag.onPointerDown(event);
  };

  return (
    <ST_GrabHandleButton
      {...iconButtonProps}
      location="row"
      onDragEnd={handleDragEnd}
      onDragStart={handleDragStart}
      onPointerDown={handlePointerDown}
    />
  );
};
