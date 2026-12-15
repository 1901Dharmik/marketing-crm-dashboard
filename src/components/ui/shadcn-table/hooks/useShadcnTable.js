import { useST_TableInstance } from '@/components/ui/shadcn-table/hooks/useST_TableInstance';
import { useST_TableOptions } from '@/components/ui/shadcn-table/hooks/useST_TableOptions';

export const useShadcnTable = (tableOptions, selector) => useST_TableInstance(useST_TableOptions(tableOptions), selector);
