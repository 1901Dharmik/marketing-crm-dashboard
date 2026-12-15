import { useState } from 'react';
import { Subscribe } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { ST_Tooltip } from '@/components/ui/shadcn-table/components/buttons/ST_Tooltip';

export const ST_RowPinButton = (
  {
    pinningPosition,
    row,
    ...rest
  }
) => {
  const table = row.table;
  const {
    options: {
      icons: { CloseIcon, PushPinIcon },
      localization,
      rowPinningDisplayMode,
    },
  } = table;

  const [tooltipOpened, setTooltipOpened] = useState(false);

  const handleTogglePin = (event) => {
    setTooltipOpened(false);
    event.stopPropagation();
    row.pin(row.getIsPinned() ? false : pinningPosition);
  };

  return (
    <Subscribe source={table.atoms.rowPinning}>
      {() => {
        const isPinned = row.getIsPinned();

        return (
          <ST_Tooltip
            open={tooltipOpened}
            title={isPinned ? localization.unpin : localization.pin}
          >
            <Button
              aria-label={localization.pin}
              onBlur={() => setTooltipOpened(false)}
              onClick={handleTogglePin}
              onFocus={() => setTooltipOpened(true)}
              onMouseEnter={() => setTooltipOpened(true)}
              onMouseLeave={() => setTooltipOpened(false)}
              size="icon-sm"
              type="button"
              variant="ghost"
              {...rest}
            >
              {isPinned ? (
                <CloseIcon />
              ) : (
                <PushPinIcon
                  className={
                    rowPinningDisplayMode === 'sticky'
                      ? 'rotate-135'
                      : pinningPosition === 'top'
                        ? 'rotate-180'
                        : ''
                  }
                />
              )}
            </Button>
          </ST_Tooltip>
        );
      }}
    </Subscribe>
  );
};
