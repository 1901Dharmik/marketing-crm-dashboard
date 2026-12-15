import {
  assignTableAPIs,
  functionalUpdate,
  makeStateUpdater,
} from '@tanstack/react-table';

export const stToolbarsFeature = {
  getInitialState: (initialState) => ({
    showAlertBanner: false,
    showToolbarDropZone: false,
    ...initialState,
  }),
  getDefaultTableOptions: (table) => ({
    onShowAlertBannerChange: makeStateUpdater('showAlertBanner', table),
    onShowToolbarDropZoneChange: makeStateUpdater('showToolbarDropZone', table),
  }),
  constructTableAPIs: (table) => {
    assignTableAPIs('stToolbarsFeature', table, {
      table_setShowAlertBanner: {
        fn: (updater) =>
          (table.options).onShowAlertBannerChange?.(
            (old) => functionalUpdate(updater, old),
          ),
      },
      table_setShowToolbarDropZone: {
        fn: (updater) =>
          (
            table.options
          ).onShowToolbarDropZoneChange?.((old) =>
            functionalUpdate(updater, old),
          ),
      },
    });
  },
};
