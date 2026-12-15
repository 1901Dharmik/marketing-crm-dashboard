import { getColumnFilterFnName } from '@/components/ui/shadcn-table/shared/utils/column.utils';
import highlightWords from 'highlight-words';

const allowedTypes = ['string', 'number'];

export const ST_TableBodyCellValue = (
  {
    cell,
    rowRef,
    staticColumnIndex,
    staticRowIndex
  }
) => {
  const table = cell.table;
  const {
    options: { enableFilterMatchHighlighting },
  } = table;
  const { column, row } = cell;
  const { columnDef } = column;

  return (
    <table.Subscribe
      selector={(state) => ({
        filterValue: column.getFilterValue(),
        globalFilter: state.globalFilter,
        globalFilterFn: state.globalFilterFn,
        columnFilterFns: state.columnFilterFns,
        grouping: state.grouping,
      })}
    >
      {({ filterValue, globalFilter, globalFilterFn }) => {
        let renderedCellValue =
          cell.getIsAggregated() && columnDef.AggregatedCell
            ? columnDef.AggregatedCell({
                cell,
                column,
                row,
                table,
                staticColumnIndex,
                staticRowIndex,
              })
            : row.getIsGrouped() && !cell.getIsGrouped()
              ? null
              : cell.getIsGrouped() && columnDef.GroupedCell
                ? columnDef.GroupedCell({
                    cell,
                    column,
                    row,
                    table,
                    staticColumnIndex,
                    staticRowIndex,
                  })
                : undefined;

        const isGroupedValue = renderedCellValue !== undefined;

        if (!isGroupedValue) {
          renderedCellValue = cell.renderValue();
        }

        if (
          enableFilterMatchHighlighting &&
          columnDef.enableFilterMatchHighlighting !== false &&
          String(renderedCellValue) &&
          allowedTypes.includes(typeof renderedCellValue) &&
          ((filterValue &&
            allowedTypes.includes(typeof filterValue) &&
            ['autocomplete', 'text'].includes(columnDef.filterVariant)) ||
            (globalFilter &&
              allowedTypes.includes(typeof globalFilter) &&
              column.getCanGlobalFilter()))
        ) {
          const chunks = highlightWords?.({
            matchExactly:
              (filterValue
                ? getColumnFilterFnName(columnDef)
                : globalFilterFn) !== 'fuzzy',
            query: (filterValue ?? globalFilter ?? '').toString(),
            text: renderedCellValue?.toString(),
          });
          if (chunks?.length > 1 || chunks?.[0]?.match) {
            renderedCellValue = (
              <span aria-label={renderedCellValue} role="note">
                {chunks?.map(({ key, match, text }) =>
                  match ? (
                    <mark
                      aria-hidden="true"
                      data-slot="st-match-highlight"
                      key={key}
                      className="rounded-xs bg-destructive/20 px-px py-0.5 text-foreground dark:bg-destructive/30"
                    >
                      {text}
                    </mark>
                  ) : (
                    <span aria-hidden="true" key={key}>
                      {text}
                    </span>
                  ),
                ) ?? renderedCellValue}
              </span>
            );
          }
        }

        if (columnDef.Cell && !isGroupedValue) {
          renderedCellValue = columnDef.Cell({
            cell,
            column,
            renderedCellValue,
            row,
            rowRef,
            staticColumnIndex,
            staticRowIndex,
            table,
          });
        }

        return renderedCellValue;
      }}
    </table.Subscribe>
  );
};
