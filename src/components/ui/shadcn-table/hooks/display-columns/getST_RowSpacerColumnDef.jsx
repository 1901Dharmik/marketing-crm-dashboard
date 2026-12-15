import { ST_DefaultDisplayColumn } from '@/components/ui/shadcn-table/hooks/useST_TableOptions';
import { defaultDisplayColumnProps } from '@/components/ui/shadcn-table/shared/utils/displayColumn.utils';

const blankColProps = {
  children: null,
  style: {
    minWidth: 0,
    padding: 0,
    width: 0,
  },
};

export const getST_RowSpacerColumnDef = tableOptions => {
  return {
    ...defaultDisplayColumnProps({
      id: 'st-row-spacer',
      size: 0,
      tableOptions,
    }),
    grow: true,
    ...ST_DefaultDisplayColumn,
    stTableBodyCellProps: blankColProps,
    stTableFooterCellProps: blankColProps,
    stTableHeadCellProps: blankColProps,
  };
};
