import {
  assignTableAPIs,
  functionalUpdate,
  makeStateUpdater,
} from '@tanstack/react-table';

export const stFullScreenFeature = {
  getInitialState: (initialState) => ({
    isFullScreen: false,
    ...initialState,
  }),
  getDefaultTableOptions: (table) => ({
    onIsFullScreenChange: makeStateUpdater('isFullScreen', table),
  }),
  constructTableAPIs: (table) => {
    assignTableAPIs('stFullScreenFeature', table, {
      table_setIsFullScreen: {
        fn: (updater) =>
          (table.options).onIsFullScreenChange?.(
            (old) => functionalUpdate(updater, old),
          ),
      },
    });
  },
};
