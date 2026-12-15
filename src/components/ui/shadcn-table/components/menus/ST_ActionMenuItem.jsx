import { cva } from 'class-variance-authority';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useSTContext } from '@/components/ui/shadcn-table/context/ST_TableContext';

const actionMenuItemVariants = cva('items-center justify-between my-0');

export const ST_ActionMenuItem = (
  {
    className,
    divider,
    icon,
    label,
    onOpenSubMenu,
    ...rest
  }
) => {
  const table = useSTContext();
  const {
    options: {
      icons: { ArrowRightIcon },
    },
  } = table;

  return (
    <DropdownMenuItem
      {...rest}
      className={cn(
        actionMenuItemVariants(),
        divider && 'border-b bg-clip-padding',
        className,
      )}
    >
      <div className="flex items-center whitespace-nowrap">
        <span className="inline-flex min-w-9 shrink-0">{icon}</span>
        {label}
      </div>
      {onOpenSubMenu && <ArrowRightIcon aria-hidden />}
    </DropdownMenuItem>
  );
};
