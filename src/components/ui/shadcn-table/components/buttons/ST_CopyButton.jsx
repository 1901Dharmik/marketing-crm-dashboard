import { useState } from 'react';
import { cva } from 'class-variance-authority';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { parseFromValuesOrFunc } from '@/components/ui/shadcn-table/shared/utils/utils';
import { ST_Tooltip } from '@/components/ui/shadcn-table/components/buttons/ST_Tooltip';

const copyButtonVariants = cva(
  '-m-1 h-auto max-w-full min-w-0 shrink cursor-copy border-none bg-transparent py-0 font-[inherit] [font-size:inherit] tracking-[inherit] text-inherit [text-align:inherit] [text-transform:inherit]',
);

export const ST_CopyButton = (
  {
    cell,
    ...rest
  }
) => {
  const table = cell.table;
  const {
    options: { localization },
  } = table;
  const {
    stCopyButtonProps
  } = table.options;
  const { column, row } = cell;
  const { columnDef } = column;
  const {
    stCopyButtonProps: columnCopyButtonProps
  } = columnDef;

  const [copied, setCopied] = useState(false);

  const handleCopy = (event, text) => {
    event.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 4000);
  };

  const buttonProps = {
    ...parseFromValuesOrFunc(stCopyButtonProps, {
      cell,
      column,
      row,
      table,
    }),
    ...parseFromValuesOrFunc(columnCopyButtonProps, {
      cell,
      column,
      row,
      table,
    }),
    ...rest,
  };

  return (
    <ST_Tooltip
      side="top"
      title={
        buttonProps?.title ??
        (copied ? localization.copiedToClipboard : localization.clickToCopy)
      }
    >
      <Button
        onClick={(e) => handleCopy(e, cell.getValue())}
        size="sm"
        type="button"
        variant="ghost"
        {...buttonProps}
        className={cn(copyButtonVariants(), buttonProps?.className)}
        title={undefined}
      >
        {/* the label truncates, so the button never overflows its cell */}
        <span className="min-w-0 truncate">{buttonProps?.children}</span>
      </Button>
    </ST_Tooltip>
  );
};
