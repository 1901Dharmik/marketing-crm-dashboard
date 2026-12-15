import { createElement, isValidElement, useMemo } from 'react';
import { constructAggregationFn } from '@tanstack/react-table';

/** `columnDef.icon`: an element renders as is, anything else as a component. */
export const renderColumnIcon = (
  icon,
) => {
  if (icon == null || icon === false) return null;
  const className = 'size-3.5 shrink-0 opacity-70';
  if (
    typeof icon === 'function' ||
    (typeof icon === 'object' && !isValidElement(icon) && '$$typeof' in icon)
  ) {
    return createElement(icon, {
      'aria-hidden': true,
      className,
    });
  }
  return icon;
};

/** Marks the table while a column size reset transitions the cell widths. */
export const ST_SIZE_RESETTING_ATTR = 'data-size-resetting';

/**
 * `column.resetSize()`, animated (D5): when the width will change and motion
 * is allowed, marks the table with `ST_SIZE_RESETTING_ATTR` so the cells
 * transition their width, and clears the mark on the width `transitionend`.
 */
export const resetColumnSizeAnimated = column => {
  const tableElement = column.table.refs.tableRef.current;
  const defaultSize =
    column.columnDef.size ?? column.table.options.defaultColumn?.size;
  const reducedMotion =
    typeof window !== 'undefined' &&
    !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (tableElement && column.getSize() !== defaultSize && !reducedMotion) {
    tableElement.setAttribute(ST_SIZE_RESETTING_ATTR, '');
    // Other transitions bubble here too (colors on buttons); only the cell
    // width ends the reset.
    const handleTransitionEnd = (event) => {
      if (event.propertyName !== 'width' && event.propertyName !== 'min-width')
        return;
      tableElement.removeAttribute(ST_SIZE_RESETTING_ATTR);
      tableElement.removeEventListener('transitionend', handleTransitionEnd);
    };
    tableElement.addEventListener('transitionend', handleTransitionEnd);
  }
  column.resetSize();
};

export const getColumnId = columnDef => columnDef.id ?? columnDef.accessorKey?.toString?.() ?? columnDef.header;

export const getAllLeafColumnDefs = columns => {
  const allLeafColumnDefs = [];
  const getLeafColumns = (
    cols,
  ) => {
    cols.forEach((col) => {
      if (col.columns) {
        getLeafColumns(col.columns);
      } else {
        allLeafColumnDefs.push(col);
      }
    });
  };
  getLeafColumns(columns);
  return allLeafColumnDefs;
};

export const prepareColumns = (
  {
    columnDefs,
    tableOptions
  }
) => {
  const { defaultDisplayColumn, state: { columnFilterFns = {} } = {} } =
    tableOptions;
  return columnDefs.map((columnDef) => {
    if (!columnDef.id) columnDef.id = getColumnId(columnDef);
    if (!columnDef.columnDefType) columnDef.columnDefType = 'data';
    if (columnDef.columns?.length) {
      columnDef.columnDefType = 'group';
      columnDef.columns = prepareColumns({
        columnDefs: columnDef.columns,
        tableOptions,
      });
    } else if (columnDef.columnDefType === 'data') {
      //each name resolves against the table's registry when it aggregates
      if (Array.isArray(columnDef.aggregationFn)) {
        const aggFns = columnDef.aggregationFn;
        columnDef.aggregationFn = constructAggregationFn({
          aggregate: (context) =>
            aggFns.map((fn) =>
              context.table._rowModelFns.aggregationFns?.[fn]?.aggregate(
                context,
              ),
            ),
        });
      }

      //a filterFn function keeps running until another mode is picked
      const filterFn = columnFilterFns[columnDef.id];
      if (
        filterFn &&
        !(
          columnDef.filterFn instanceof Function &&
          columnDef.filterFn.name === filterFn
        )
      ) {
        columnDef.filterFn = filterFn;
      }
    } else if (columnDef.columnDefType === 'display') {
      columnDef = {
        ...(defaultDisplayColumn),
        ...columnDef,
      };
    }
    return columnDef;
  });
};

export const reorderColumn = (draggedColumn, targetColumn, columnOrder) => {
  if (draggedColumn.getCanPin()) {
    draggedColumn.pin(targetColumn.getIsPinned());
  }
  const newColumnOrder = [...columnOrder];
  newColumnOrder.splice(
    newColumnOrder.indexOf(targetColumn.id),
    0,
    newColumnOrder.splice(newColumnOrder.indexOf(draggedColumn.id), 1)[0],
  );
  return newColumnOrder;
};

/**
 * Moves `column` to `target`, takes the target's pinning, and keeps each
 * pinned side in the new order. Returns the new column order.
 */
export const applyColumnReorder = (column, target, table) => {
  const reorderedColumns = reorderColumn(
    column,
    target,
    table.atoms.columnOrder.get(),
  );
  table.setColumnOrder(reorderedColumns);
  table.setColumnPinning(({ start = [], end = [] }) => ({
    start: reorderedColumns.filter((id) => start.includes(id)),
    end: reorderedColumns.filter((id) => end.includes(id)),
  }));
  return reorderedColumns;
};

/**
 * The column's current filter mode name, or an empty string while it runs a
 * filterFn function.
 */
export const getColumnFilterFnName = columnDef => typeof columnDef.filterFn === 'string' ? columnDef.filterFn : '';

export const getDefaultColumnFilterFn = columnDef => {
  const { filterVariant } = columnDef;
  if (filterVariant === 'multi-select') return 'arrIncludesSome';
  if (filterVariant?.includes('range')) return 'betweenInclusive';
  if (
    filterVariant === 'select' ||
    filterVariant === 'checkbox' ||
    filterVariant === 'date' ||
    filterVariant === 'datetime' ||
    filterVariant === 'time'
  )
    return 'equals';
  return 'fuzzy';
};

/**
 * True for a `range` filter column whose first defined value is a number, so
 * its range inputs take numbers only.
 */
export const isNumberColumn = (column, table) => {
  if (column.columnDef.filterVariant !== 'range') return false;
  for (const row of table.getPreFilteredRowModel().rows) {
    const value = row.getValue(column.id);
    if (value !== undefined && value !== null) return typeof value === 'number';
  }
  return false;
};

const emptyFacetedUniqueValues = new Map();

export const getColumnFilterInfo = (
  {
    header,
    table
  }
) => {
  const {
    options: { columnFilterModeOptions, enableFacetedValues },
  } = table;
  const { column } = header;
  const { columnDef } = column;
  const { filterVariant } = columnDef;

  const isDateFilter = !!(
    filterVariant?.startsWith('date') || filterVariant?.startsWith('time')
  );
  const isAutocompleteFilter = filterVariant === 'autocomplete';
  const isRangeFilter =
    filterVariant?.includes('range') ||
    ['between', 'betweenInclusive', 'inNumberRange'].includes(
      getColumnFilterFnName(columnDef),
    );
  const isSelectFilter = filterVariant === 'select';
  const isMultiSelectFilter = filterVariant === 'multi-select';
  const isTextboxFilter =
    ['autocomplete', 'text'].includes(filterVariant) ||
    (!isSelectFilter && !isMultiSelectFilter);
  const currentFilterOption = getColumnFilterFnName(columnDef);

  const allowedColumnFilterOptions =
    columnDef?.columnFilterModeOptions ?? columnFilterModeOptions;

  // Facets are computed as soon as the row model is registered; the option
  // keeps them empty until enabled.
  const facetedUniqueValues = enableFacetedValues
    ? column.getFacetedUniqueValues()
    : emptyFacetedUniqueValues;

  return {
    allowedColumnFilterOptions,
    currentFilterOption,
    facetedUniqueValues,
    isAutocompleteFilter,
    isDateFilter,
    isMultiSelectFilter,
    isRangeFilter,
    isSelectFilter,
    isTextboxFilter
  };
};

export const useDropdownOptions = (
  {
    header,
    table
  }
) => {
  const { column } = header;
  const { columnDef } = column;
  const {
    facetedUniqueValues,
    isAutocompleteFilter,
    isMultiSelectFilter,
    isSelectFilter,
  } = getColumnFilterInfo({ header, table });

  return useMemo(() =>
    columnDef.filterSelectOptions ??
    ((isSelectFilter || isMultiSelectFilter || isAutocompleteFilter) &&
    facetedUniqueValues
      ? Array.from(facetedUniqueValues.keys())
          .filter((value) => value !== null && value !== undefined)
          .sort((a, b) => a.localeCompare(b))
      : undefined), [
    columnDef.filterSelectOptions,
    facetedUniqueValues,
    isAutocompleteFilter,
    isMultiSelectFilter,
    isSelectFilter,
  ]);
};
