import {
  assignTableAPIs,
  functionalUpdate,
  makeStateUpdater,
} from '@tanstack/react-table';

export const stDensityFeature = {
  getInitialState: (initialState) => ({
    density: 'comfortable',
    ...initialState,
  }),
  getDefaultTableOptions: (table) => ({
    onDensityChange: makeStateUpdater('density', table),
  }),
  constructTableAPIs: (table) => {
    assignTableAPIs('stDensityFeature', table, {
      table_setDensity: {
        fn: (updater) =>
          (table.options).onDensityChange?.((old) =>
            functionalUpdate(updater, old),
          ),
      },
    });
  },
};
