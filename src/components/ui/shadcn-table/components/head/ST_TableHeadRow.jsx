import { useSelector } from '@tanstack/react-store';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { parseFromValuesOrFunc } from '@/components/ui/shadcn-table/shared/utils/utils';
import { ST_TableHeadCell } from '@/components/ui/shadcn-table/components/head/ST_TableHeadCell';
import { useSTContext } from '@/components/ui/shadcn-table/context/ST_TableContext';

const tableHeadRowVariants = cva('top-0 bg-muted/40', {
  variants: {
    layout: { grid: 'flex', semantic: '' },
    sticky: { true: 'sticky', false: 'relative' },
  },
});

export const ST_TableHeadRow = (
  {
    columnVirtualizer,
    headerGroup,
    ...rest
  }
) => {
  const table = useSTContext();
  const {
    options: { layoutMode, stTableHeadRowProps },
  } = table;
  const isFullScreen = useSelector(table.atoms.isFullScreen);
  const stickyHeaderSetting = useSelector(
    table.atoms.viewSettings,
    (state) => state.stickyHeader,
  );

  const { virtualColumns, virtualPaddingLeft, virtualPaddingRight } =
    columnVirtualizer ?? {};

  const tableRowProps = {
    ...parseFromValuesOrFunc(stTableHeadRowProps, {
      headerGroup,
      table,
    }),
    ...rest,
  };

  return (
    <tr
      {...tableRowProps}
      className={cn(
        tableHeadRowVariants({
          layout: layoutMode?.startsWith('grid') ? 'grid' : 'semantic',
          sticky:
            (isFullScreen || stickyHeaderSetting) && layoutMode === 'semantic',
        }),
        tableRowProps.className,
      )}
    >
      {virtualPaddingLeft ? (
        <th style={{ display: 'flex', width: virtualPaddingLeft }} />
      ) : null}
      {(virtualColumns ?? headerGroup.headers).map(
        (headerOrVirtualHeader, staticColumnIndex) => {
          let header = headerOrVirtualHeader;
          if (columnVirtualizer) {
            staticColumnIndex = (headerOrVirtualHeader).index;
            header = headerGroup.headers[staticColumnIndex];
          }

          return header ? (
            <ST_TableHeadCell
              columnVirtualizer={columnVirtualizer}
              header={header}
              key={header.id}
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
