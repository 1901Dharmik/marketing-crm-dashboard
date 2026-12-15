import { constructRow, flexRender as _flexRender } from '@tanstack/react-table';
import {
  getAllLeafColumnDefs,
  getColumnId,
} from '@/components/ui/shadcn-table/shared/utils/column.utils';

export const flexRender = _flexRender;

export function createSRTColumnHelper() {
  return {
    accessor: (accessor, column) => {
      return typeof accessor === 'function'
        ? ({
        ...column,

        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- TValue is a conditional on TAccessor that TS cannot narrow; mirrors table-core columnHelper
        accessorFn: accessor
      })
        : {
            ...column,
            accessorKey: accessor,
          };
    },
    display: (column) => column,
    group: (column) => column,
  };
}

export const createRow = (table, originalRow, rowIndex = -1, depth = 0, subRows, parentId) => constructRow(table, 'st-row-create', originalRow ??
  Object.assign(
    {},
    ...getAllLeafColumnDefs(table.options.columns).map((col) => ({
      [getColumnId(col)]: '',
    })),
  ), rowIndex, depth, subRows, parentId);
