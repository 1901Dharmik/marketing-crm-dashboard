export const stRefsFeature = {
  constructTableAPIs: (table) => {
    (table).refs = {
      actionCellRef: { current: null },
      bottomToolbarRef: { current: null },
      editInputRefs: { current: {} },
      filterInputRefs: { current: {} },
      searchInputRef: { current: null },
      tableContainerRef: { current: null },
      tableFooterRef: { current: null },
      tableHeadCellRefs: { current: {} },
      tableHeadRef: { current: null },
      tableLayoutRef: { current: null },
      tableRef: { current: null },
      topToolbarRef: { current: null },
    };
  },
};
