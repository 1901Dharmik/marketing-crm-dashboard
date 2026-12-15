import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { parseFromValuesOrFunc } from '@/components/ui/shadcn-table/shared/utils/utils';
import { ST_LinearProgressBar } from '@/components/ui/shadcn-table/components/toolbar/ST_LinearProgressBar';
import { ST_TablePagination } from '@/components/ui/shadcn-table/components/toolbar/ST_TablePagination';
import { ST_ToolbarAlertBanner } from '@/components/ui/shadcn-table/components/toolbar/ST_ToolbarAlertBanner';
import { ST_ToolbarDropZone } from '@/components/ui/shadcn-table/components/toolbar/ST_ToolbarDropZone';
import { useST_MediaQuery } from '@/components/ui/shadcn-table/hooks/useST_MediaQuery';
import { useSTContext } from '@/components/ui/shadcn-table/context/ST_TableContext';
import { useST_ComposedRef } from '@/components/ui/shadcn-table/hooks/useST_ComposedRef';

// The footer divider separates pagination from the table rows.
const bottomToolbarVariants = cva(
  'relative z-1 grid min-h-9 items-center overflow-hidden border-t border-border bg-background flex-wrap-reverse transition-all duration-150 ease-in-out',
);

export const ST_BottomToolbar = (
  {
    ...rest
  }
) => {
  const table = useSTContext();
  const {
    options: {
      enablePagination,
      stBottomToolbarProps,
      positionPagination,
      positionToolbarAlertBanner,
      positionToolbarDropZone,
      renderBottomToolbarCustomActions,
    },
    refs: { bottomToolbarRef },
  } = table;

  const isMobile = useST_MediaQuery('(max-width:720px)');

  const toolbarProps = {
    ...parseFromValuesOrFunc(stBottomToolbarProps, { table }),
    ...rest,
  };

  const attachRef = useST_ComposedRef(bottomToolbarRef, toolbarProps.ref);

  const stackAlertBanner = isMobile || !!renderBottomToolbarCustomActions;

  const toolbarContent = (
    <>
      <ST_LinearProgressBar isTopToolbar={false} />
      {positionToolbarAlertBanner === 'bottom' && (
        <ST_ToolbarAlertBanner stackAlertBanner={stackAlertBanner} />
      )}
      {['both', 'bottom'].includes(positionToolbarDropZone ?? '') && (
        <ST_ToolbarDropZone />
      )}
      <div className="flex w-full box-border flex-wrap items-center justify-between gap-2 px-2 py-0">
        {renderBottomToolbarCustomActions ? (
          // The actions read the table, most often the selected rows, so they
          // re-render on the state they commonly read; the toolbar does not.
          <table.Subscribe
            selector={(state) => ({
              columnFilters: state.columnFilters,
              globalFilter: state.globalFilter,
              rowSelection: state.rowSelection,
              sorting: state.sorting,
            })}
          >
            {() => renderBottomToolbarCustomActions({ table })}
          </table.Subscribe>
        ) : (
          <span />
        )}
        <div className="relative flex justify-end">
          {enablePagination &&
            ['both', 'bottom'].includes(positionPagination ?? '') && (
              <ST_TablePagination position="bottom" />
            )}
        </div>
      </div>
    </>
  );

  return (
    <div
      {...toolbarProps}
      ref={attachRef}
      className={cn(
        bottomToolbarVariants({ className: toolbarProps.className }),
      )}
    >
      {toolbarContent}
    </div>
  );
};
