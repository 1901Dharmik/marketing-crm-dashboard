import { ST_ToggleRowActionMenuButton } from '@/components/ui/shadcn-table/components/buttons/ST_ToggleRowActionMenuButton';
import { defaultDisplayColumnProps } from '@/components/ui/shadcn-table/shared/utils/displayColumn.utils';

export const getST_RowActionsColumnDef = tableOptions => {
  const { localization, renderRowActions } = tableOptions;
  return {
    Cell: ({ cell, row, staticRowIndex }) =>
      renderRowActions ? (
        <div className="flex items-center justify-center gap-1">
          <ST_ToggleRowActionMenuButton
            cell={cell}
            row={row}
            staticRowIndex={staticRowIndex}
          />
        </div>
      ) : (
        <ST_ToggleRowActionMenuButton
          cell={cell}
          row={row}
          staticRowIndex={staticRowIndex}
        />
      ),
    // The dots button's column labels itself for screen readers only; with
    // `renderRowActions` the label shows above the controls.
    Header: () =>
      renderRowActions ? (
        localization.actions
      ) : (
        <span className="sr-only">{localization.actions}</span>
      ),
    ...defaultDisplayColumnProps({
      header: 'actions',
      id: 'st-row-actions',
      // Two icon buttons and their gap fit 96 px; the dots button alone 48.
      size: renderRowActions ? 96 : 48,
      tableOptions,
    }),
    // The column moves through the columns menu, unless the caller says not.
    enableColumnOrdering:
      tableOptions.displayColumnDefOptions?.['st-row-actions']
        ?.enableColumnOrdering ?? true,
  };
};
