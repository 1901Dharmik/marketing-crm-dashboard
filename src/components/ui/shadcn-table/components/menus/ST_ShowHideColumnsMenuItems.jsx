import { useRef, useState } from 'react';
import { Subscribe } from '@tanstack/react-table';
import { cva } from 'class-variance-authority';
import {
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { applyColumnReorder } from '@/components/ui/shadcn-table/shared/utils/column.utils';
import { isColumnDragCancelled } from '@/components/ui/shadcn-table/shared/utils/drag.utils';
import { ST_ColumnPinningButtons } from '@/components/ui/shadcn-table/components/buttons/ST_ColumnPinningButtons';
import { ST_GrabHandleButton } from '@/components/ui/shadcn-table/components/buttons/ST_GrabHandleButton';
import { ST_ColumnIcon } from '@/components/ui/shadcn-table/components/toolbar/ST_ColumnPicker';
import { getST_ColumnFlipPositions } from '@/components/ui/shadcn-table/hooks/useST_ColumnFlip';
import { useST_TouchDrag } from '@/components/ui/shadcn-table/hooks/useST_TouchDrag';

const showHideColumnsMenuItemVariants = cva(
  'items-center justify-start my-0 -outline-offset-2',
);

export const ST_ShowHideColumnsMenuItems = (
  {
    allColumns,
    className,
    column,
    hoveredColumn,
    isNestedColumns,
    setHoveredColumn,
    style,
    ...rest
  }
) => {
  const table = column.table;
  const {
    options: { enableColumnOrdering, enableColumnPinning, enableHiding },
  } = table;
  const { columnDef } = column;
  const { columnDefType } = columnDef;

  const handleToggleColumnHidden = (column) => {
    if (columnDefType === 'group') {
      const switchChecked = column.getIsVisible();
      column?.columns?.forEach?.((childColumn) => {
        childColumn.toggleVisibility(!switchChecked);
      });
    } else {
      column.toggleVisibility();
    }
  };

  const rowRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  // Read by the rows' dragenter, which a touch drag sends before the render
  // that sets isDragging.
  const draggingRef = useRef(false);

  const handleDragStart = (e) => {
    setIsDragging(true);
    draggingRef.current = true;
    try {
      e.dataTransfer.setDragImage(rowRef.current, 0, 0);
    } catch (e) {
      console.error(e);
    }
  };

  const endDrag = (cancelled) => {
    setIsDragging(false);
    draggingRef.current = false;
    setHoveredColumn(null);
    if (hoveredColumn && !cancelled) {
      // The column slide reads where every header sat before the reorder,
      // measured as the slide measures: from the table's left edge.
      table.setColumnFlipPending({
        dragDrop: false,
        movedId: column.id,
        positions: getST_ColumnFlipPositions(table),
      });
      applyColumnReorder(column, hoveredColumn, table);
    }
  };

  const handleDragEnd = (e) =>
    endDrag(isColumnDragCancelled(e));

  // A finger drags the grip at once, with a copy of the row under it.
  const touchDrag = useST_TouchDrag({
    getGhostSource: () => rowRef.current,
    onEnd: (_event, cancelled) => endDrag(cancelled),
    onStart: () => {
      draggingRef.current = true;
      setIsDragging(true);
    },
  });

  const handleDragEnter = () => {
    if (!draggingRef.current && columnDef.enableColumnOrdering !== false) {
      setHoveredColumn(column);
    }
  };

  // Accepting the drop over a row keeps its dragend from reading as cancelled.
  const handleDragOver = (e) => {
    e.preventDefault();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect =
        columnDef.enableColumnOrdering !== false ? 'move' : 'none';
    }
  };

  if (!columnDef.header || columnDef.visibleInShowHideMenu === false) {
    return null;
  }

  const label = (
    <span
      className={cn(
        'flex items-center gap-2',
        columnDefType === 'display' && 'opacity-50',
        !column.getCanHide() && 'text-muted-foreground',
      )}
    >
      <ST_ColumnIcon column={column} />
      {columnDef.header}
    </span>
  );

  return (
    <>
      {/* The drag handle and pin buttons sit beside the menu item, not in it. */}
      <div
        className={cn(
          'flex items-center gap-2 rounded-md',
          isDragging &&
            'opacity-50 outline-2 outline-dashed outline-muted-foreground',
          !isDragging &&
            hoveredColumn?.id === column.id &&
            'outline-2 outline-dashed outline-primary',
        )}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        // Radix menus swallow Tab; the controls beside the item take it.
        onKeyDown={(event) => {
          if (event.key === 'Tab') event.stopPropagation();
        }}
        ref={rowRef}
        style={{ paddingLeft: `${(column.depth + 0.5) * 2}rem` }}
      >
        {columnDefType !== 'group' &&
          enableColumnOrdering &&
          !isNestedColumns &&
          (columnDef.enableColumnOrdering !== false ? (
            <ST_GrabHandleButton
              onDragEnd={handleDragEnd}
              onDragStart={handleDragStart}
              onPointerDown={touchDrag.onPointerDown}
            />
          ) : (
            <div className="w-7" />
          ))}
        {enableColumnPinning &&
          (column.getCanPin() ? (
            <ST_ColumnPinningButtons column={column} />
          ) : (
            <div className="w-17.5" />
          ))}
        {enableHiding ? (
          <Subscribe source={table.atoms.columnVisibility}>
            {() => (
              <DropdownMenuCheckboxItem
                checked={column.getIsVisible()}
                // Toggling a column keeps the menu open.
                onSelect={(event) => event.preventDefault()}
                disabled={!column.getCanHide()}
                onCheckedChange={() => handleToggleColumnHidden(column)}
                {...rest}
                className={cn(
                  showHideColumnsMenuItemVariants(),
                  'flex-1',
                  className,
                )}
                style={style}
              >
                {label}
              </DropdownMenuCheckboxItem>
            )}
          </Subscribe>
        ) : (
          <DropdownMenuItem
            {...rest}
            className={cn(
              showHideColumnsMenuItemVariants(),
              'flex-1',
              className,
            )}
            style={style}
          >
            {label}
          </DropdownMenuItem>
        )}
      </div>
      {column.columns?.map((c, i) => (
        <ST_ShowHideColumnsMenuItems
          allColumns={allColumns}
          column={c}
          hoveredColumn={hoveredColumn}
          isNestedColumns={isNestedColumns}
          key={`${i}-${c.id}`}
          setHoveredColumn={setHoveredColumn}
        />
      ))}
    </>
  );
};
