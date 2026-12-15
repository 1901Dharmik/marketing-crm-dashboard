import {
  assignTableAPIs,
  functionalUpdate,
  makeStateUpdater,
} from '@tanstack/react-table';

/**
 * The stock view settings. `useST_TableInstance` seeds `stickyHeader` and
 * `rowNumbers` from `enableStickyHeader` and `enableRowNumbers`.
 */
export const ST_DEFAULT_VIEW_SETTINGS = {
  gridLines: 'all',
  pins: ['columns', 'density'],
  rowNumbers: false,
  stickyHeader: false,
  striped: false,
  wrapText: false,
};

export const stViewSettingsFeature = {
  getInitialState: (initialState) => ({
    viewSettings: ST_DEFAULT_VIEW_SETTINGS,
    ...initialState,
  }),
  getDefaultTableOptions: (table) => ({
    onViewSettingsChange: makeStateUpdater('viewSettings', table),
  }),
  constructTableAPIs: (table) => {
    assignTableAPIs('stViewSettingsFeature', table, {
      table_setViewSettings: {
        fn: (updater) =>
          (
            table.options
          ).onViewSettingsChange?.((old) => functionalUpdate(updater, old)),
      },
      table_resetViewSettings: {
        fn: (defaultState) =>
          (
            table.options
          ).onViewSettingsChange?.(() =>
            defaultState
              ? ST_DEFAULT_VIEW_SETTINGS
              : ((table.initialState)
                  .viewSettings ?? ST_DEFAULT_VIEW_SETTINGS),
          ),
      },
    });
  },
};
