import { ST_TableBodyRowGrabHandle } from '@/components/ui/shadcn-table/components/body/ST_TableBodyRowGrabHandle';
import { defaultDisplayColumnProps } from '@/components/ui/shadcn-table/shared/utils/displayColumn.utils';

export const getST_RowDragColumnDef = tableOptions => {
  return {
    Cell: ({ row, rowRef }) => (
      <ST_TableBodyRowGrabHandle
        row={row}
        rowRef={rowRef}
      />
    ),
    ...defaultDisplayColumnProps({
      header: 'move',
      id: 'st-row-drag',
      size: 60,
      tableOptions,
    }),
  };
};
