import { useMemo, useState } from 'react';
import { createAtom, useSelector } from '@tanstack/react-store';
import { getInitialTableState } from '@tanstack/react-table';
import {
  getAllLeafColumnDefs,
  getColumnId,
  getDefaultColumnFilterFn,
  prepareColumns,
} from '@/components/ui/shadcn-table/shared/utils/column.utils';
import {
  getDefaultColumnOrderIds,
  showRowActionsColumn,
  showRowDragColumn,
  showRowExpandColumn,
  showRowNumbersColumn,
  showRowPinningColumn,
  showRowSelectionColumn,
  showRowSpacerColumn,
} from '@/components/ui/shadcn-table/shared/utils/displayColumn.utils';
import { stFeatures } from '@/components/ui/shadcn-table/features/stFeatures';
import { createSTTableHook } from '@/components/ui/shadcn-table/hooks/createSTTableHook';
import { getST_RowActionsColumnDef } from '@/components/ui/shadcn-table/hooks/display-columns/getST_RowActionsColumnDef';
import { getST_RowDragColumnDef } from '@/components/ui/shadcn-table/hooks/display-columns/getST_RowDragColumnDef';
import { getST_RowExpandColumnDef } from '@/components/ui/shadcn-table/hooks/display-columns/getST_RowExpandColumnDef';
import { getST_RowNumbersColumnDef } from '@/components/ui/shadcn-table/hooks/display-columns/getST_RowNumbersColumnDef';
import { getST_RowPinningColumnDef } from '@/components/ui/shadcn-table/hooks/display-columns/getST_RowPinningColumnDef';
import { getST_RowSelectColumnDef } from '@/components/ui/shadcn-table/hooks/display-columns/getST_RowSelectColumnDef';
import { getST_RowSpacerColumnDef } from '@/components/ui/shadcn-table/hooks/display-columns/getST_RowSpacerColumnDef';
import { useST_Effects } from '@/components/ui/shadcn-table/hooks/useST_Effects';
import { ST_DEFAULT_VIEW_SETTINGS } from '@/components/ui/shadcn-table/features/stViewSettingsFeature';

/**
 * The slices the option-time transforms below read before the table exists,
 * on the first render. Afterwards the table's store holds every slice.
 */
const transformStateDefaults = {
  columnOrder: [],
  columnResizing: {},
  creatingRow: null,
  draggingColumn: null,
  draggingRow: null,
  grouping: [],
  isLoading: false,
  pagination: { pageIndex: 0, pageSize: 10 },
  showSkeletons: false,
  viewSettings: ST_DEFAULT_VIEW_SETTINGS,
};

/**
 * Passed as the table selector, it re-renders the owner on these slices only;
 * every other state change reaches the components through their own
 * subscriptions.
 */
export const selectST_TransformState = (state) => ({
  columnFilterFns: state.columnFilterFns,
  creatingRow: state.creatingRow,
  globalFilterFn: state.globalFilterFn,
  grouping: state.grouping,
  isLoading: state.isLoading,
  pageSize: state.pagination.pageSize,
  showSkeletons: state.showSkeletons,
});

/** The state slices the option-time transforms read, one atom each. */
const ST_TRANSFORM_SLICES = [
  'columnFilterFns',
  'columnResizing',
  'creatingRow',
  'draggingColumn',
  'draggingRow',
  'globalFilterFn',
  'grouping',
  'isLoading',
  'pagination',
  'showSkeletons',
  'viewSettings'
];

/** Read for a slice the caller controls through `state`, which wins. */
const controlledSource = {
  get: () => undefined,
  subscribe: () => ({ unsubscribe() {} }),
};

const createSetup = definedTableOptions => {
  // One table hook per mounted table: the call's `filterFns`, `sortFns` and
  // `aggregationFns` are registered on its features, read on the first render
  const { useAppTable } = createSTTableHook(definedTableOptions);

  const initialState = {
    ...definedTableOptions.initialState,
  };
  initialState.columnFilterFns = Object.assign(
    {},
    ...getAllLeafColumnDefs(
      definedTableOptions.columns,
    ).map((col) => ({
      [getColumnId(col)]:
        col.filterFn instanceof Function
          ? (col.filterFn.name ?? 'custom')
          : (col.filterFn ??
            initialState.columnFilterFns?.[getColumnId(col)] ??
            getDefaultColumnFilterFn(col)),
    })),
  );
  initialState.columnOrder =
    initialState.columnOrder ??
    getDefaultColumnOrderIds({
      ...definedTableOptions,

      state: {
        ...initialState,
        ...definedTableOptions.state,
      }
    });
  initialState.globalFilterFn = definedTableOptions.globalFilterFn ?? 'fuzzy';
  initialState.viewSettings = {
    ...ST_DEFAULT_VIEW_SETTINGS,
    rowNumbers: !!definedTableOptions.enableRowNumbers,
    stickyHeader: !!definedTableOptions.enableStickyHeader,
    ...initialState.viewSettings,
  };
  // The row actions column sits last and pinned to the end by default, unless
  // the caller gives a pinning of its own.
  if (
    definedTableOptions.enableRowActions &&
    definedTableOptions.positionActionsColumn === 'last' &&
    definedTableOptions.enableColumnPinning &&
    !initialState.columnPinning &&
    !definedTableOptions.state?.columnPinning
  ) {
    initialState.columnPinning = { start: [], end: ['st-row-actions'] };
  }
  // A partial `columnPinning` is spread over the defaults without filling the
  // other side, so `{ start: [...] }` alone would read `end` as undefined.
  if (initialState.columnPinning) {
    initialState.columnPinning = {
      start: initialState.columnPinning.start ?? [],
      end: initialState.columnPinning.end ?? [],
    };
  }

  // The value core's base atom would start from: feature defaults under
  // `initialState`.
  const seed = getInitialTableState(stFeatures, {
    ...initialState
  });
  const callerAtoms = definedTableOptions.atoms ?? {};
  const controlledState = definedTableOptions.state ?? {};
  const readSources = {};
  const ownedAtoms = {};
  const setupSlice = slice => {
    const callerAtom = callerAtoms[slice];
    if (callerAtom) {
      readSources[slice] = callerAtom;
    } else if (Object.hasOwn(controlledState, slice)) {
      readSources[slice] = controlledSource;
    } else {
      const atom = createAtom(seed[slice]);
      ownedAtoms[slice] = atom;
      readSources[slice] = atom;
    }
  };
  ST_TRANSFORM_SLICES.forEach(setupSlice);

  return { initialState, ownedAtoms, readSources, useAppTable };
};

export const useST_TableInstance = (definedTableOptions, selector) => {
  // Fixed at mount, as the table hook and its features are: a slice the
  // caller controls through `atoms` or `state` keeps its caller as owner.
  const [{ initialState, ownedAtoms, readSources, useAppTable }] = useState(
    () => createSetup(definedTableOptions),
  );

  const columnFilterFns = useSelector(readSources.columnFilterFns);
  const creatingRow = useSelector(readSources.creatingRow);
  const draggingColumn = useSelector(readSources.draggingColumn);
  const draggingRow = useSelector(readSources.draggingRow);
  const globalFilterFn = useSelector(readSources.globalFilterFn);
  const grouping = useSelector(readSources.grouping);
  const isLoading = useSelector(readSources.isLoading);
  const showSkeletons = useSelector(readSources.showSkeletons);
  const viewSettings = useSelector(readSources.viewSettings);
  // Page changes and pointer moves stay off the owner.
  const pageSize = useSelector(readSources.pagination, (p) => p?.pageSize);
  const isResizingColumn = useSelector(
    readSources.columnResizing,
    (r) => r?.isResizingColumn,
  );

  // Controlled `state` last: a slice read from `controlledSource` is undefined
  // here and always present there.
  const state = {
    ...transformStateDefaults,
    ...initialState,
    columnFilterFns,

    columnResizing: {
      ...transformStateDefaults.columnResizing,
      ...initialState.columnResizing,
      isResizingColumn,
    },

    creatingRow,
    draggingColumn,
    draggingRow,
    globalFilterFn,
    grouping,
    isLoading,

    pagination: {
      ...transformStateDefaults.pagination,
      ...initialState.pagination,
      pageSize,
    },

    showSkeletons,
    viewSettings,
    ...definedTableOptions.state
  };

  // Column defs hold while a column resizes or a column or row drags, so the
  // table keeps its column instances until the gesture ends.
  const isFrozen = Boolean(
    state.columnResizing.isResizingColumn ||
      state.draggingColumn ||
      state.draggingRow,
  );
  const [heldColumns, setHeldColumns] = useState(null);

  const columns = useMemo(() => {
    if (heldColumns) return heldColumns;
    const statefulTableOptions = {
      ...definedTableOptions,
      state: {
        ...transformStateDefaults,
        ...initialState,
        columnFilterFns,
        creatingRow,
        grouping,
        viewSettings,
        ...definedTableOptions.state
      },
    };
    return prepareColumns({
      columnDefs: [
        ...([
          showRowPinningColumn(statefulTableOptions) &&
            getST_RowPinningColumnDef(statefulTableOptions),
          showRowDragColumn(statefulTableOptions) &&
            getST_RowDragColumnDef(statefulTableOptions),
          showRowActionsColumn(statefulTableOptions) &&
            getST_RowActionsColumnDef(statefulTableOptions),
          showRowExpandColumn(statefulTableOptions) &&
            getST_RowExpandColumnDef(statefulTableOptions),
          showRowSelectionColumn(statefulTableOptions) &&
            getST_RowSelectColumnDef(statefulTableOptions),
          showRowNumbersColumn(statefulTableOptions) &&
            getST_RowNumbersColumnDef(statefulTableOptions),
        ].filter(Boolean)),
        ...statefulTableOptions.columns,
        ...([
          showRowSpacerColumn(statefulTableOptions) &&
            getST_RowSpacerColumnDef(statefulTableOptions),
        ].filter(Boolean)),
      ],
      tableOptions: statefulTableOptions,
    });
  }, [
    heldColumns,
    definedTableOptions,
    initialState,
    columnFilterFns,
    creatingRow,
    grouping,
    viewSettings,
  ]);
  if (isFrozen && !heldColumns) {
    setHeldColumns(columns);
  } else if (!isFrozen && heldColumns) {
    setHeldColumns(null);
  }

  const data = useMemo(
    () =>
      (state.isLoading || state.showSkeletons) &&
      !definedTableOptions.data.length
        ? [...Array(Math.min(state.pagination.pageSize, 20)).fill(null)].map(
            () =>
              Object.assign(
                {},
                ...getAllLeafColumnDefs(columns).map((col) => ({
                  [getColumnId(col)]: null,
                })),
              ),
          )
        : definedTableOptions.data,
    [
      definedTableOptions.data,
      state.isLoading,
      state.showSkeletons,
      state.pagination.pageSize,
      columns,
    ],
  );

  // The erased feature slots cannot hold the `TData`-typed ST options, since
  // `Row` is invariant in `TData`, so the options go in under core's type and
  // the result cast re-applies the ST types; caller atoms win over own atoms.
  const table = useAppTable({
    ...definedTableOptions,
    atoms: { ...ownedAtoms, ...definedTableOptions.atoms },
    columns,
    data,
    globalFilterFn: state.globalFilterFn,
    initialState
  }, selector);

  useST_Effects(table);

  return table;
};
