import { ST_SelectCheckbox } from '@/components/ui/shadcn-table/components/inputs/ST_SelectCheckbox';
import { defaultDisplayColumnProps } from '@/components/ui/shadcn-table/shared/utils/displayColumn.utils';

export const getST_RowSelectColumnDef = tableOptions => {
  const { enableMultiRowSelection, enableSelectAll } = tableOptions;

  return {
    Cell: ({ row, staticRowIndex }) => (
      <ST_SelectCheckbox row={row} staticRowIndex={staticRowIndex} />
    ),
    Header:
      enableSelectAll && enableMultiRowSelection
        ? () => <ST_SelectCheckbox />
        : undefined,
    ...defaultDisplayColumnProps({
      header: 'select',
      id: 'st-row-select',
      size: enableSelectAll ? 60 : 70,
      tableOptions,
    }),
  };
};
