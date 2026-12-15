import { useSelector } from '@tanstack/react-store';
import { getST_Rows } from '@/components/ui/shadcn-table/shared/utils/row.utils';

export const useST_Rows = table => {
  // The caller re-renders on every slice that feeds the rows, which keeps its
  // own row model reads current.
  useSelector(table.atoms.columnFilterFns);
  useSelector(table.atoms.columnFilters);
  useSelector(table.atoms.creatingRow);
  useSelector(table.atoms.expanded);
  useSelector(table.atoms.globalFilter);
  useSelector(table.atoms.globalFilterFn);
  useSelector(table.atoms.grouping);
  useSelector(table.atoms.pagination);
  useSelector(table.atoms.rowPinning);
  useSelector(table.atoms.sorting);

  return getST_Rows(table);
};
