import { assignTableAPIs, functionalUpdate, makeStateUpdater } from '@tanstack/react-table';

export const stFilterModesFeature = {
  getInitialState: (initialState) => ({
    columnFilterFns: {},
    globalFilterFn: 'fuzzy',
    showColumnFilters: false,
    showGlobalFilter: false,
    ...initialState,
  }),
  getDefaultTableOptions: (table) => ({
    onColumnFilterFnsChange: makeStateUpdater('columnFilterFns', table),
    onGlobalFilterFnChange: makeStateUpdater('globalFilterFn', table),
    onShowColumnFiltersChange: makeStateUpdater('showColumnFilters', table),
    onShowGlobalFilterChange: makeStateUpdater('showGlobalFilter', table),
  }),
  constructTableAPIs: (table) => {
    const options = () =>
      table.options;
    // The filtered row model is memoized on the filter atoms, so a mode change
    // re-emits the set filters through the raw handler to re-run filtering.
    const rerunFilters = () => {
      const { atoms } = table;
      if (!atoms.columnFilters.get().length && !atoms.globalFilter.get())
        return;
      options().onColumnFiltersChange?.((old) => [...old]);
    };
    assignTableAPIs('stFilterModesFeature', table, {
      table_setColumnFilterFns: {
        fn: (updater) => {
          options().onColumnFilterFnsChange?.((old) =>
            functionalUpdate(updater, old),
          );
          rerunFilters();
        },
      },
      table_setGlobalFilterFn: {
        fn: (updater) => {
          options().onGlobalFilterFnChange?.((old) =>
            functionalUpdate(updater, old),
          );
          rerunFilters();
        },
      },
      table_setShowColumnFilters: {
        fn: (updater) =>
          options().onShowColumnFiltersChange?.((old) =>
            functionalUpdate(updater, old),
          ),
      },
      table_setShowGlobalFilter: {
        fn: (updater) =>
          options().onShowGlobalFilterChange?.((old) =>
            functionalUpdate(updater, old),
          ),
      },
    });
  },
};
