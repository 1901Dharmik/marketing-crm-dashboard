import { cva } from 'class-variance-authority';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ST_Tooltip } from '@/components/ui/shadcn-table/components/buttons/ST_Tooltip';
import { useSTContext } from '@/components/ui/shadcn-table/context/ST_TableContext';

const grabHandleButtonVariants = cva(
  'my-0 mx-[-0.1rem] cursor-grab touch-none transition-all duration-150 ease-in-out hover:bg-transparent hover:opacity-100 active:cursor-grabbing dark:hover:bg-transparent',
  {
    variants: {
      location: {
        column: 'opacity-50',
        row: 'opacity-100',
      },
    },
    defaultVariants: {
      location: 'column',
    },
  },
);

export const ST_GrabHandleButton = ({
  location,
  ...rest
}) => {
  const table = useSTContext();
  const {
    options: {
      icons: { DragHandleIcon },
      localization,
    },
  } = table;

  return (
    <ST_Tooltip side="top" title={rest?.title ?? localization.move}>
      <Button
        aria-label={rest.title ?? localization.move}
        draggable="true"
        size="icon-sm"
        type="button"
        variant="ghost"
        {...rest}
        onClick={(e) => {
          e.stopPropagation();
          rest?.onClick?.(e);
        }}
        className={cn(grabHandleButtonVariants({ location }), rest?.className)}
        title={undefined}
      >
        <DragHandleIcon />
      </Button>
    </ST_Tooltip>
  );
};
