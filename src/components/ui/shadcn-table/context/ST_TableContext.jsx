import { createTableHookContexts } from '@tanstack/react-table';
import { TooltipProvider } from '@/components/ui/tooltip';

/**
 * The table context every ST table publishes on, handed to each table hook
 * explicitly so `useSTContext` reads any table, whichever hook built it.
 */
export const { tableContext, useTableContext } =
  createTableHookContexts();

export function useSTContext() {
  // The context carries the core-typed table; the ST wrapper types re-type
  // its row, column, cell and header getters.
  return useTableContext();
}

export const ST_TableProvider = (
  {
    children,
    table
  }
) => // Radix Tooltip.Root throws without a TooltipProvider ancestor, which the
// shadcn tooltip does not render.
(<TooltipProvider skipDelayDuration={0}>
  <table.AppTable>{children}</table.AppTable>
</TooltipProvider>);
