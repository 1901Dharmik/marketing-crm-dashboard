import { createElement, isValidElement } from 'react';
import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import { cn } from '@/lib/utils';
import { getColumnLabel } from '@/components/ui/shadcn-table/shared/utils/filterSummary.utils';

/** The column's `columnDef.icon`, or nothing when it has none. */
export const ST_ColumnIcon = (
  {
    className,
    column
  }
) => {
  const { icon } = column.columnDef;
  if (icon === undefined || icon === null || typeof icon === 'boolean') {
    return null;
  }
  if (
    isValidElement(icon) ||
    typeof icon === 'string' ||
    typeof icon === 'number'
  ) {
    return <>{icon}</>;
  }
  return createElement(icon, {
    'aria-hidden': true,
    className: cn('size-3.5 shrink-0 text-muted-foreground', className),
  });
};

/**
 * A searchable column list rendered inline, for a popover with
 * `gap-0 overflow-hidden p-0` and a maximum height.
 */
export const ST_ColumnPicker = (
  {
    columns,
    onPick,
    placeholder,
    table,
    trailing
  }
) => {
  const { localization } = table.options;
  const ids = columns.map((column) => column.id);
  const byId = new Map(columns.map((column) => [column.id, column]));
  const labelFor = (id) => {
    const column = byId.get(id);
    return column ? getColumnLabel(column) : id;
  };

  return (
    <>
      <Combobox
        autoHighlight
        inline
        itemToStringLabel={labelFor}
        items={ids}
        onValueChange={(id) => {
          const column = id ? byId.get(id) : undefined;
          if (column) onPick(column);
        }}
        open
        value={null}
      >
        <ComboboxInput
          autoFocus
          className="m-1 shrink-0"
          placeholder={placeholder}
          showTrigger={false}
        />
        <ComboboxEmpty className="py-4 text-xs">
          {localization.noColumns}
        </ComboboxEmpty>
        <ComboboxList className="max-h-none min-h-0 flex-1">
          {(id) => {
            const column = byId.get(id);
            return (
              <ComboboxItem key={id} value={id}>
                {column && <ST_ColumnIcon column={column} />}
                {labelFor(id)}
              </ComboboxItem>
            );
          }}
        </ComboboxList>
      </Combobox>
      {trailing}
    </>
  );
};
