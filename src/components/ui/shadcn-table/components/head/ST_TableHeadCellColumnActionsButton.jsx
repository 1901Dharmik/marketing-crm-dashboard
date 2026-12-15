import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ST_COLUMN_ACTIONS_ATTR } from '@/components/ui/shadcn-table/shared/utils/drag.utils';
import { parseFromValuesOrFunc } from '@/components/ui/shadcn-table/shared/utils/utils';
import { ST_ColumnActionMenu } from '@/components/ui/shadcn-table/components/menus/ST_ColumnActionMenu';

/** The header's chevron: the trigger of the column menu. */
export const ST_TableHeadCellColumnActionsButton = (
  {
    header,
    onOpenChange,
    open,
    ...rest
  }
) => {
  const table = header.table;
  const {
    options: {
      icons: { ExpandMoreIcon },
      localization,
    },
  } = table;
  const {
    stColumnActionsButtonProps
  } = table.options;
  const { column } = header;
  const { columnDef } = column;
  const {
    stColumnActionsButtonProps: columnColumnActionsButtonProps
  } = columnDef;

  const iconButtonProps = {
    ...parseFromValuesOrFunc(stColumnActionsButtonProps, {
      column,
      table,
    }),
    ...parseFromValuesOrFunc(columnColumnActionsButtonProps, {
      column,
      table,
    }),
    ...rest,
  };

  return (
    <ST_ColumnActionMenu
      header={header}
      onOpenChange={onOpenChange}
      open={open}
      trigger={
        <Button
          aria-label={localization.columnActions}
          {...{ [ST_COLUMN_ACTIONS_ATTR]: '' }}
          size="icon-xs"
          type="button"
          variant="ghost"
          {...iconButtonProps}
          className={cn('ms-auto shrink-0', iconButtonProps?.className)}
        >
          {iconButtonProps?.children ?? <ExpandMoreIcon />}
        </Button>
      }
    />
  );
};
