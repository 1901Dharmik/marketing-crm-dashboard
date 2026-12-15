import { assignTableAPIs, functionalUpdate, makeStateUpdater } from '@tanstack/react-table';

export const stColumnDraggingFeature = {
  getInitialState: (initialState) => ({
    columnFlipPending: null,
    draggingColumn: null,
    hoveredColumn: null,
    ...initialState,
  }),
  getDefaultTableOptions: (table) => ({
    onColumnFlipPendingChange: makeStateUpdater('columnFlipPending', table),
    onDraggingColumnChange: makeStateUpdater('draggingColumn', table),
    onHoveredColumnChange: makeStateUpdater('hoveredColumn', table),
  }),
  constructTableAPIs: (table) => {
    assignTableAPIs('stColumnDraggingFeature', table, {
      table_setColumnFlipPending: {
        fn: (updater) =>
          (
            table.options
          ).onColumnFlipPendingChange?.((old) =>
            functionalUpdate(updater, old),
          ),
      },
      table_setDraggingColumn: {
        fn: (updater) =>
          (
            table.options
          ).onDraggingColumnChange?.((old) => functionalUpdate(updater, old)),
      },
      table_setHoveredColumn: {
        fn: (updater) =>
          (
            table.options
          ).onHoveredColumnChange?.((old) => functionalUpdate(updater, old)),
      },
    });
  },
};
