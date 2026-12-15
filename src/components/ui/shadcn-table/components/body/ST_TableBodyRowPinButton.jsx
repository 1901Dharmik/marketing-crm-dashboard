import { cva } from 'class-variance-authority';
import { parseFromValuesOrFunc } from '@/components/ui/shadcn-table/shared/utils/utils';
import { ST_RowPinButton } from '@/components/ui/shadcn-table/components/buttons/ST_RowPinButton';

const rowPinWrapperVariants = cva('flex', {
  variants: {
    density: {
      compact: 'flex-row',
      other: 'flex-col',
    },
  },
});

export const ST_TableBodyRowPinButton = (
  {
    row,
    ...rest
  }
) => {
  const table = row.table;
  const {
    options: { enableRowPinning, rowPinningDisplayMode },
  } = table;

  const canPin = parseFromValuesOrFunc(enableRowPinning, row);

  if (!canPin) return null;

  const rowPinButtonProps = {
    row,
    ...rest,
  };

  return (
    <table.Subscribe
      selector={(state) => ({
        density: state.density,
        rowPinning: state.rowPinning,
      })}
    >
      {({ density }) =>
        rowPinningDisplayMode === 'top-and-bottom' && !row.getIsPinned() ? (
          <div
            className={rowPinWrapperVariants({
              density: density === 'compact' ? 'compact' : 'other',
            })}
          >
            <ST_RowPinButton pinningPosition="top" {...rowPinButtonProps} />
            <ST_RowPinButton pinningPosition="bottom" {...rowPinButtonProps} />
          </div>
        ) : (
          <ST_RowPinButton
            pinningPosition={
              rowPinningDisplayMode === 'bottom' ? 'bottom' : 'top'
            }
            {...rowPinButtonProps}
          />
        )
      }
    </table.Subscribe>
  );
};
