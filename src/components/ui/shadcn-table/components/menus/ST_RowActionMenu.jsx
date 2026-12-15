import { cloneElement, useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { parseFromValuesOrFunc } from '@/components/ui/shadcn-table/shared/utils/utils';
import { ST_ActionMenuItem } from '@/components/ui/shadcn-table/components/menus/ST_ActionMenuItem';
import { useST_MenuAnchor } from '@/components/ui/shadcn-table/hooks/useST_MenuAnchor';

const noAnchor = () => {};

export const ST_RowActionMenu = (
  {
    className,
    anchorEl = null,
    handleEdit,
    onOpenChange: onOpenChangeProp,
    open: openProp,
    row,
    setAnchorEl = noAnchor,
    staticRowIndex,
    trigger,
    ...rest
  }
) => {
  const table = row.table;
  const {
    options: {
      editDisplayMode,
      enableEditing,
      icons: { EditIcon },
      localization,
      renderRowActionMenuItems,
    },
  } = table;

  const { focusAnchor, onOpenChange, spanProps } = useST_MenuAnchor({
    anchorEl,
    setAnchorEl,
  });
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isOpen = trigger ? (openProp ?? uncontrolledOpen) : !!anchorEl;
  const handleTriggerOpenChange = (next) => {
    setUncontrolledOpen(next);
    onOpenChangeProp?.(next);
  };
  const closeMenu = () =>
    trigger ? handleTriggerOpenChange(false) : setAnchorEl(null);

  const menuItems = [];
  const editItem = parseFromValuesOrFunc(enableEditing, row) &&
    ['modal', 'row'].includes(editDisplayMode) && (
      <ST_ActionMenuItem
        key={'edit'}
        icon={<EditIcon />}
        label={localization.edit}
        onClick={handleEdit}
      />
    );
  if (editItem) menuItems.push(editItem);
  const rowActionMenuItems = renderRowActionMenuItems?.({
    closeMenu,
    row,
    staticRowIndex,
    table,
  });
  if (rowActionMenuItems?.length) menuItems.push(...rowActionMenuItems);

  if (!menuItems.length) {
    return trigger ? cloneElement(trigger, { disabled: true }) : null;
  }

  return (
    <DropdownMenu
      open={isOpen}
      onOpenChange={trigger ? handleTriggerOpenChange : onOpenChange}
    >
      <DropdownMenuTrigger asChild>
        {trigger ?? <span {...spanProps} />}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        onClick={(event) => event.stopPropagation()}
        onCloseAutoFocus={
          trigger
            ? undefined
            : (event) => {
                event.preventDefault();
                focusAnchor();
              }
        }
        className={cn('w-max', className)}
        {...rest}
      >
        {menuItems}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
