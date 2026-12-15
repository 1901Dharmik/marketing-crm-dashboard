import { assignTableAPIs, functionalUpdate, makeStateUpdater } from '@tanstack/react-table';

export const stRowDraggingFeature = {
  getInitialState: (initialState) => ({
    draggingRow: null,
    hoveredRow: null,
    rowFlipPending: null,
    ...initialState,
  }),
  getDefaultTableOptions: (table) => ({
    onDraggingRowChange: makeStateUpdater('draggingRow', table),
    onHoveredRowChange: makeStateUpdater('hoveredRow', table),
    onRowFlipPendingChange: makeStateUpdater('rowFlipPending', table),
  }),
  constructTableAPIs: (table) => {
    assignTableAPIs('stRowDraggingFeature', table, {
      table_setDraggingRow: {
        fn: (updater) =>
          (table.options).onDraggingRowChange?.(
            (old) => functionalUpdate(updater, old),
          ),
      },
      table_setHoveredRow: {
        fn: (updater) =>
          (table.options).onHoveredRowChange?.(
            (old) => functionalUpdate(updater, old),
          ),
      },
      table_setRowFlipPending: {
        fn: (updater) =>
          (
            table.options
          ).onRowFlipPendingChange?.((old) => functionalUpdate(updater, old)),
      },
    });
  },
};
