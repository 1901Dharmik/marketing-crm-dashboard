import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { parseFromValuesOrFunc } from '@/components/ui/shadcn-table/shared/utils/utils';
import { ST_TableFooterCell } from '@/components/ui/shadcn-table/components/footer/ST_TableFooterCell';
import { useSTContext } from '@/components/ui/shadcn-table/context/ST_TableContext';

const tableFooterRowVariants = cva('relative w-full bg-background', {
  variants: {
    layout: { grid: 'flex', semantic: '' },
  },
});

export const ST_TableFooterRow = (
  {
    columnVirtualizer,
    footerGroup,
    ...rest
  }
) => {
  const table = useSTContext();
  const {
    options: { layoutMode, stTableFooterRowProps },
  } = table;

  const { virtualColumns, virtualPaddingLeft, virtualPaddingRight } =
    columnVirtualizer ?? {};

  if (
    !footerGroup.headers?.some(
      (header) =>
        (typeof header.column.columnDef.footer === 'string' &&
          !!header.column.columnDef.footer) ||
        header.column.columnDef.Footer,
    )
  ) {
    return null;
  }

  const tableRowProps = {
    ...parseFromValuesOrFunc(stTableFooterRowProps, {
      footerGroup,
      table,
    }),
    ...rest,
  };

  return (
    <tr
      {...tableRowProps}
      className={cn(
        tableFooterRowVariants({
          layout: layoutMode?.startsWith('grid') ? 'grid' : 'semantic',
        }),
        tableRowProps.className,
      )}
    >
      {virtualPaddingLeft ? (
        <th style={{ display: 'flex', width: virtualPaddingLeft }} />
      ) : null}
      {(virtualColumns ?? footerGroup.headers).map(
        (footerOrVirtualFooter, staticColumnIndex) => {
          let footer = footerOrVirtualFooter;
          if (columnVirtualizer) {
            staticColumnIndex = (footerOrVirtualFooter).index;
            footer = footerGroup.headers[staticColumnIndex];
          }

          return footer ? (
            <ST_TableFooterCell
              footer={footer}
              key={footer.id}
              staticColumnIndex={staticColumnIndex}
            />
          ) : null;
        },
      )}
      {virtualPaddingRight ? (
        <th style={{ display: 'flex', width: virtualPaddingRight }} />
      ) : null}
    </tr>
  );
};
