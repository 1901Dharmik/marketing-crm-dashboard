import { cva } from 'class-variance-authority';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { parseFromValuesOrFunc } from '@/components/ui/shadcn-table/shared/utils/utils';
import { ST_Tooltip } from '@/components/ui/shadcn-table/components/buttons/ST_Tooltip';

const expandButtonVariants = cva('', {
  variants: {
    density: {
      comfortable: '',
      compact: 'size-7',
      spacious: '',
    },
  },
  defaultVariants: {
    density: 'comfortable',
  },
});

export const ST_ExpandButton = (
  {
    row,
    staticRowIndex
  }
) => {
  const table = row.table;
  const {
    options: {
      icons: { ExpandMoreIcon },
      localization,
      positionExpandColumn,
      renderDetailPanel,
    },
  } = table;
  const {
    stExpandButtonProps
  } = table.options;

  const iconButtonProps = parseFromValuesOrFunc(stExpandButtonProps, {
    row,
    staticRowIndex,
    table,
  });

  const canExpand = row.getCanExpand();

  const handleToggleExpand = (event) => {
    event.stopPropagation();
    row.toggleExpanded();
    iconButtonProps?.onClick?.(event);
  };

  const detailPanel = !!renderDetailPanel?.({ row, table });

  return (
    <table.Subscribe
      selector={(state) => ({
        density: state.density,
        expanded: state.expanded,
      })}
    >
      {({ density }) => {
        const isExpanded = row.getIsExpanded();

        return (
          <ST_Tooltip
            disableHoverListener={!canExpand && !detailPanel}
            title={
              iconButtonProps?.title ??
              (isExpanded ? localization.collapse : localization.expand)
            }
          >
            <span>
              <Button
                aria-label={localization.expand}
                disabled={!canExpand && !detailPanel}
                size="icon"
                type="button"
                variant="ghost"
                {...iconButtonProps}
                className={cn(
                  expandButtonVariants({ density }),
                  iconButtonProps?.className,
                )}
                onClick={handleToggleExpand}
                style={{
                  ...(positionExpandColumn === 'last'
                    ? { marginRight: `${row.depth * 16}px` }
                    : { marginLeft: `${row.depth * 16}px` }),
                  ...iconButtonProps?.style,
                }}
                title={undefined}
              >
                {iconButtonProps?.children ?? (
                  <ExpandMoreIcon
                    style={{
                      transform: `rotate(${
                        !canExpand && !renderDetailPanel
                          ? positionExpandColumn === 'last'
                            ? 90
                            : -90
                          : isExpanded
                            ? -180
                            : 0
                      }deg)`,
                      transition: 'transform 150ms',
                    }}
                  />
                )}
              </Button>
            </span>
          </ST_Tooltip>
        );
      }}
    </table.Subscribe>
  );
};
