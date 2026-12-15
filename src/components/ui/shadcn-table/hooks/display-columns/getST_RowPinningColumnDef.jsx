import { ST_TableBodyRowPinButton } from '@/components/ui/shadcn-table/components/body/ST_TableBodyRowPinButton';
import { defaultDisplayColumnProps } from '@/components/ui/shadcn-table/shared/utils/displayColumn.utils';

export const getST_RowPinningColumnDef = tableOptions => {
  return {
    Cell: ({ row }) => <ST_TableBodyRowPinButton row={row} />,
    ...defaultDisplayColumnProps({
      header: 'pin',
      id: 'st-row-pin',
      size: 60,
      tableOptions,
    }),
  };
};
