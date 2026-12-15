import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

/** The one open delay for every overflow tooltip in a table body. */
export const ST_OverflowTooltipProvider = ({
  children
}) => <TooltipProvider delayDuration={500}>{children}</TooltipProvider>;

/**
 * True when the element's content is cut off sideways and no button inside it
 * is hovered or focused: a button (the copy button) shows its own tooltip.
 */
const isCutOff = (element) =>
  !!element &&
  element.scrollWidth > element.clientWidth &&
  !element.querySelector('button:is(:hover, :focus-visible)');

/**
 * Truncates its content to one line and shows a tooltip with the full text
 * only when the content is cut off. The check runs when the tooltip is about
 * to open, so no cell needs a resize observer.
 */
export const ST_OverflowText = ({
  children,
  className,
  tooltip,
  wrap
}) => {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);

  if (wrap) return <span className={className}>{children}</span>;

  return (
    <Tooltip
      onOpenChange={(next) => setOpen(next && isCutOff(ref.current))}
      open={open}
    >
      <TooltipTrigger asChild>
        <span className={cn('block min-w-0 truncate', className)} ref={ref}>
          {children}
        </span>
      </TooltipTrigger>
      <TooltipContent className="wrap-break-word">
        {tooltip === undefined || tooltip === 'value' ? children : tooltip}
      </TooltipContent>
    </Tooltip>
  );
};
