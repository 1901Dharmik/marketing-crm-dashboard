import { assignTableAPIs, functionalUpdate, makeStateUpdater } from '@tanstack/react-table';

export const stCellActionsFeature = {
  getInitialState: (initialState) => ({
    actionCell: null,
    ...initialState,
  }),
  getDefaultTableOptions: (table) => ({
    onActionCellChange: makeStateUpdater('actionCell', table),
  }),
  constructTableAPIs: (table) => {
    assignTableAPIs('stCellActionsFeature', table, {
      table_setActionCell: {
        fn: (updater) =>
          (table.options).onActionCellChange?.(
            (old) => functionalUpdate(updater, old),
          ),
      },
    });
  },
};
