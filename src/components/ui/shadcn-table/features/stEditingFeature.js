import { assignTableAPIs, functionalUpdate, makeStateUpdater } from '@tanstack/react-table';
import { createRow } from '@/components/ui/shadcn-table/shared/utils/tanstack.helpers';

export const stEditingFeature = {
  getInitialState: (initialState) => ({
    creatingRow: null,
    editingCell: null,
    editingRow: null,
    ...initialState,
  }),
  getDefaultTableOptions: (table) => ({
    onCreatingRowChange: makeStateUpdater('creatingRow', table),
    onEditingCellChange: makeStateUpdater('editingCell', table),
    onEditingRowChange: makeStateUpdater('editingRow', table),
  }),
  constructTableAPIs: (table) => {
    const options = () => table.options;
    const resolveCreatingRow = row => row === true
      ? createRow(table)
      : row;
    assignTableAPIs('stEditingFeature', table, {
      table_setCreatingRow: {
        fn: (updater) =>
          options().onCreatingRowChange?.((old) =>
            resolveCreatingRow(functionalUpdate(updater, old)),
          ),
      },
      table_setEditingCell: {
        fn: (updater) =>
          options().onEditingCellChange?.((old) =>
            functionalUpdate(updater, old),
          ),
      },
      table_setEditingRow: {
        fn: (updater) =>
          options().onEditingRowChange?.((old) =>
            functionalUpdate(updater, old),
          ),
      },
    });
  },
};
