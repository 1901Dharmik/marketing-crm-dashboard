export const getPaginationItems = (
  {
    boundaryCount = 1,
    count = 1,
    disabled = false,
    hideNextButton = false,
    hidePrevButton = false,
    page = 1,
    showFirstButton = false,
    showLastButton = false,
    siblingCount = 1
  } = {}
) => {
  const range = (start, end) => {
    const length = end - start + 1;
    return Array.from({ length }, (_, i) => start + i);
  };

  const startPages = range(1, Math.min(boundaryCount, count));
  const endPages = range(
    Math.max(count - boundaryCount + 1, boundaryCount + 1),
    count,
  );

  const siblingsStart = Math.max(
    Math.min(page - siblingCount, count - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2,
  );

  const siblingsEnd = Math.min(
    Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2),
    count - boundaryCount - 1,
  );

  const itemList = [
    ...(showFirstButton ? (['first']) : []),
    ...(hidePrevButton ? [] : (['previous'])),
    ...startPages,

    ...(siblingsStart > boundaryCount + 2
      ? (['start-ellipsis'])
      : boundaryCount + 1 < count - boundaryCount
        ? [boundaryCount + 1]
        : []),

    ...range(siblingsStart, siblingsEnd),

    ...(siblingsEnd < count - boundaryCount - 1
      ? (['end-ellipsis'])
      : count - boundaryCount > boundaryCount
        ? [count - boundaryCount]
        : []),

    ...endPages,
    ...(hideNextButton ? [] : (['next'])),
    ...(showLastButton ? (['last']) : []),
  ];

  const buttonPage = (type) => {
    switch (type) {
      case 'first':
        return 1;
      case 'previous':
        return page - 1;
      case 'next':
        return page + 1;
      case 'last':
        return count;
      default:
        return null;
    }
  };

  const items = itemList.map(item => {
    return typeof item === 'number'
      ? {
          type: 'page',
          page: item,
          selected: item === page,
          disabled,
        }
      : {
          type: item,
          page: buttonPage(item),
          selected: false,
          disabled:
            disabled ||
            (!item.includes('ellipsis') &&
              (item === 'next' || item === 'last' ? page >= count : page <= 1)),
        };
  });

  return items;
};

// The rows the body shows for the page, as zero-based first and exclusive last
// positions in the pre-paginated rows, for the `1-5 of 8` label. Under
// `rowPinningDisplayMode: 'select-*'` the rows pinned on other pages show
// beside the page (`keepPinnedRows`), so the range covers them too.
export const getST_ShownRowRange = (
  table,
  {
    pageIndex,
    pageSize,
    totalRowCount
  }
) => {
  const {
    options: {
      enableRowPinning,
      keepPinnedRows,
      manualPagination,
      rowPinningDisplayMode,
    },
  } = table;
  const rowPinning = table.atoms.rowPinning.get();

  let firstRowIndex = pageIndex * pageSize;
  let lastRowIndex = Math.min(firstRowIndex + pageSize, totalRowCount);

  if (
    enableRowPinning &&
    rowPinningDisplayMode?.startsWith('select') &&
    keepPinnedRows !== false &&
    !manualPagination
  ) {
    // `select-sticky` shows the top pins only.
    const shownPinnedRowIds = new Set([
      ...rowPinning.top,
      ...(rowPinningDisplayMode.includes('sticky') ? [] : rowPinning.bottom),
    ]);
    table.getPrePaginatedRowModel().rows.forEach((row, index) => {
      if (shownPinnedRowIds.has(row.id)) {
        firstRowIndex = Math.min(firstRowIndex, index);
        lastRowIndex = Math.max(lastRowIndex, index + 1);
      }
    });
  }

  return { firstRowIndex, lastRowIndex };
};
