import { useEffect } from 'react';
import { Subscribe } from '@tanstack/react-table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { openEditingCell } from '@/components/ui/shadcn-table/shared/utils/cell.utils';
import { parseFromValuesOrFunc } from '@/components/ui/shadcn-table/shared/utils/utils';
import { ST_ActionMenuItem } from '@/components/ui/shadcn-table/components/menus/ST_ActionMenuItem';
import { useSTContext } from '@/components/ui/shadcn-table/context/ST_TableContext';
import { useST_MenuAnchor } from '@/components/ui/shadcn-table/hooks/useST_MenuAnchor';

export const ST_CellActionMenu = props => {
  const table = useSTContext();
  return (
    <Subscribe source={table.atoms.actionCell}>
      {(actionCell) =>
        actionCell && (
          <ST_CellActionMenuContent
            {...props}
            anchorEl={table.refs.actionCellRef.current}
            cell={actionCell}
          />
        )
      }
    </Subscribe>
  );
};

const ST_CellActionMenuContent = (
  {
    anchorEl,
    cell,
    className,
    ...rest
  }
) => {
  const table = useSTContext();
  const {
    options: {
      editDisplayMode,
      enableClickToCopy,
      enableEditing,
      icons: { ContentCopy, EditIcon },
      localization,
      renderCellActionMenuItems,
    },
    refs: { actionCellRef },
  } = table;

  const handleClose = (event) => {
    event?.stopPropagation();
    table.setActionCell(null);
  };

  // The menu unmounts when it closes, and the action cell goes with it.
  useEffect(
    () => () => {
      actionCellRef.current = null;
    },
    [actionCellRef],
  );

  const { focusAnchor, onOpenChange, rect, spanProps } = useST_MenuAnchor({
    anchorEl,
    setAnchorEl: (anchor) => {
      if (!anchor) handleClose();
    },
  });

  const { row } = cell;
  const { column } = cell;
  const { columnDef } = column;

  const internalMenuItems = [
    (parseFromValuesOrFunc(enableClickToCopy, cell) === 'context-menu' ||
      parseFromValuesOrFunc(columnDef.enableClickToCopy, cell) ===
        'context-menu') && (
      <ST_ActionMenuItem
        icon={<ContentCopy />}
        key={'st-copy'}
        label={localization.copy}
        onClick={(event) => {
          event.stopPropagation();
          navigator.clipboard.writeText(cell.getValue());
          handleClose();
        }}
      />
    ),
    parseFromValuesOrFunc(enableEditing, row) && editDisplayMode === 'cell' && (
      <ST_ActionMenuItem
        icon={<EditIcon />}
        key={'st-edit'}
        label={localization.edit}
        onClick={() => {
          openEditingCell({ cell, table });
          handleClose();
        }}
      />
    ),
  ].filter(Boolean);

  const renderActionProps = {
    cell,
    closeMenu: handleClose,
    column,
    internalMenuItems,
    row,
    table,
  };

  const menuItems =
    columnDef.renderCellActionMenuItems?.(renderActionProps) ??
    renderCellActionMenuItems?.(renderActionProps);

  return (
    (!!menuItems?.length || !!internalMenuItems?.length) && (
      <DropdownMenu open={!!cell} onOpenChange={onOpenChange}>
        <DropdownMenuTrigger asChild>
          <span {...spanProps} />
        </DropdownMenuTrigger>
        {/* align, alignOffset and sideOffset, measured from the anchor's bottom edge, put the menu at top = anchorTop - 8, left = anchorLeft + 100 */}
        <DropdownMenuContent
          align="start"
          alignOffset={100}
          sideOffset={-((rect?.height ?? 0) + 8)}
          onClick={(event) => event.stopPropagation()}
          // Chrome on macOS opens the context menu on mousedown and Radix MenuItem
          // selects on the right-button pointerup that follows, so it is swallowed.
          onPointerUpCapture={(event) => {
            if (event.button === 2) event.stopPropagation();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (!table.atoms.editingCell.get()) focusAnchor();
          }}
          className={cn('w-max', className)}
          {...rest}
        >
          {menuItems ?? internalMenuItems}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  );
};
