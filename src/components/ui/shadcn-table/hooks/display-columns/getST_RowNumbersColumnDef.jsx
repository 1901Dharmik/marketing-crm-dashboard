import { Subscribe } from '@tanstack/react-table';
import { defaultDisplayColumnProps } from '@/components/ui/shadcn-table/shared/utils/displayColumn.utils';

export const getST_RowNumbersColumnDef = tableOptions => {
  const { localization, rowNumberDisplayMode } = tableOptions;

  return {
    // The column defs are built on owner renders only, so the page is read
    // from the table here, not from the options.
    Cell: ({ row, staticRowIndex, table }) => (
      <Subscribe source={table.atoms.pagination}>
        {({ pageIndex, pageSize }) => (
          <span className="text-muted-foreground tabular-nums">
            {((rowNumberDisplayMode === 'static'
              ? (staticRowIndex || 0) + (pageSize || 0) * (pageIndex || 0)
              : row.index) ?? 0) + 1}
          </span>
        )}
      </Subscribe>
    ),
    Header: () => localization.rowNumber,
    ...defaultDisplayColumnProps({
      header: 'rowNumbers',
      id: 'st-row-numbers',
      size: 50,
      tableOptions,
    }),
  };
};
