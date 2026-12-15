import { Subscribe } from '@tanstack/react-table';
import { cva } from 'class-variance-authority';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ST_Tooltip } from '@/components/ui/shadcn-table/components/buttons/ST_Tooltip';

const columnPinningButtonsVariants = cva('min-w-17.5 text-center');

export const ST_ColumnPinningButtons = (
  {
    className,
    column,
    ...rest
  }
) => {
  const table = column.table;
  const {
    options: {
      icons: { PushPinIcon },
      localization,
    },
  } = table;

  const handlePinColumn = (pinDirection) => {
    column.pin(pinDirection);
  };

  return (
    <Subscribe source={table.atoms.columnPinning}>
      {() => (
        <div
          {...rest}
          className={cn(columnPinningButtonsVariants(), className)}
        >
          {column.getIsPinned() ? (
            <ST_Tooltip title={localization.unpin}>
              <Button
                onClick={() => handlePinColumn(false)}
                size="icon-sm"
                type="button"
                variant="ghost"
              >
                <PushPinIcon />
              </Button>
            </ST_Tooltip>
          ) : (
            <>
              <ST_Tooltip title={localization.pinToLeft}>
                <Button
                  onClick={() => handlePinColumn('start')}
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                >
                  <PushPinIcon className="rotate-90" />
                </Button>
              </ST_Tooltip>
              <ST_Tooltip title={localization.pinToRight}>
                <Button
                  onClick={() => handlePinColumn('end')}
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                >
                  <PushPinIcon className="-rotate-90" />
                </Button>
              </ST_Tooltip>
            </>
          )}
        </div>
      )}
    </Subscribe>
  );
};
