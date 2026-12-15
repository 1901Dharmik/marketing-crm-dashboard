import { cva } from 'class-variance-authority';
import { Collapsible, CollapsibleContent } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import { parseFromValuesOrFunc } from '@/components/ui/shadcn-table/shared/utils/utils';

const detailPanelRowVariants = cva('w-full', {
  variants: {
    layout: { grid: 'flex', semantic: '' },
  },
});

const detailPanelCellVariants = cva('w-full border-b text-sm px-4', {
  variants: {
    layout: { grid: 'flex', semantic: '' },
    expanded: { true: '', false: 'border-b-0' },
    padded: { true: 'py-4', false: 'py-0' },
    virtual: {
      true: 'bg-background',
      false: 'transition-all duration-150 ease-in-out',
    },
  },
});

export const ST_TableDetailPanel = (
  {
    parentRowRef,
    row,
    rowVirtualizer,
    staticRowIndex,
    virtualRow,
    ...rest
  }
) => {
  const table = row.table;
  const {
    getVisibleLeafColumns,
    options: {
      layoutMode,
      renderDetailPanel,
      stDetailPanelProps,
      stTableBodyRowProps,
    },
  } = table;

  const tableRowProps = {
    ...parseFromValuesOrFunc(stTableBodyRowProps, {
      isDetailPanel: true,
      row,
      staticRowIndex,
      table,
    }),
  };
  // `hover` is ST_TableBodyRow's flag, not a <tr> attribute.
  delete tableRowProps.hover;

  const tableCellProps = {
    ...parseFromValuesOrFunc(stDetailPanelProps, {
      row,
      table,
    }),
    ...rest,
  };

  return (
    <table.Subscribe
      selector={(state) => ({
        columnOrder: state.columnOrder,
        columnVisibility: state.columnVisibility,
        grouping: state.grouping,
        isExpanded: row.getIsExpanded(),
        isLoading: state.isLoading,
      })}
    >
      {({ isLoading }) => {
        const isGrid = !!layoutMode?.startsWith('grid');
        const DetailPanel = !isLoading && renderDetailPanel?.({ row, table });

        return (
          <tr
            data-index={
              renderDetailPanel ? staticRowIndex * 2 + 1 : staticRowIndex
            }
            ref={(node) => {
              if (node) {
                rowVirtualizer?.measureElement?.(node);
              }
            }}
            {...tableRowProps}
            style={{
              position: virtualRow ? 'absolute' : undefined,
              top: virtualRow
                ? `${parentRowRef.current?.getBoundingClientRect()?.height}px`
                : undefined,
              transform: virtualRow
                ? `translateY(${virtualRow?.start}px)`
                : undefined,
              ...tableRowProps?.style,
            }}
            className={cn(
              detailPanelRowVariants({
                layout: isGrid ? 'grid' : 'semantic',
              }),
              tableRowProps?.className,
            )}
          >
            <td
              colSpan={getVisibleLeafColumns().length}
              {...tableCellProps}
              className={cn(
                detailPanelCellVariants({
                  layout: isGrid ? 'grid' : 'semantic',
                  expanded: row.getIsExpanded(),
                  padded: !!DetailPanel && row.getIsExpanded(),
                  virtual: !!virtualRow,
                }),
                tableCellProps.align === 'center'
                  ? 'text-center'
                  : tableCellProps.align === 'right'
                    ? 'text-end flex-row-reverse'
                    : tableCellProps.align === 'left'
                      ? 'text-start'
                      : tableCellProps.align === 'justify'
                        ? 'text-justify'
                        : 'text-start',
                tableCellProps?.className,
              )}
            >
              {virtualRow ? (
                row.getIsExpanded() && DetailPanel
              ) : (
                // A grid cell is flex: the panel fills it, so a chart measures its width.
                <Collapsible
                  className={cn(isGrid && 'w-full min-w-0')}
                  open={row.getIsExpanded()}
                >
                  <CollapsibleContent className="overflow-hidden data-[state=open]:animate-collapsible-down data-[state=closed]:animate-collapsible-up">
                    {DetailPanel}
                  </CollapsibleContent>
                </Collapsible>
              )}
            </td>
          </tr>
        );
      }}
    </table.Subscribe>
  );
};
