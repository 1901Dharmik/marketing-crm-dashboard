import {
  assignTableAPIs,
  functionalUpdate,
  makeStateUpdater,
} from '@tanstack/react-table';

export const stFilterChipsFeature = {
  getInitialState: (initialState) => ({
    filterChips: { columnIds: [], openAnchor: null, openColumnId: null },
    ...initialState,
  }),
  getDefaultTableOptions: (table) => ({
    onFilterChipsChange: makeStateUpdater('filterChips', table),
  }),
  constructTableAPIs: (table) => {
    assignTableAPIs('stFilterChipsFeature', table, {
      table_setFilterChips: {
        fn: (updater) =>
          (table.options).onFilterChipsChange?.(
            (old) => functionalUpdate(updater, old),
          ),
      },
    });
  },
};
