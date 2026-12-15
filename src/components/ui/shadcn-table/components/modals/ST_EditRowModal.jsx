import { useState } from 'react';
import { useSelector } from '@tanstack/react-store';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FieldGroup } from '@/components/ui/field';
import { parseFromValuesOrFunc } from '@/components/ui/shadcn-table/shared/utils/utils';
import { ST_EditActionButtons } from '@/components/ui/shadcn-table/components/buttons/ST_EditActionButtons';
import { ST_EditCellTextField } from '@/components/ui/shadcn-table/components/inputs/ST_EditCellTextField';
import { useSTContext } from '@/components/ui/shadcn-table/context/ST_TableContext';

const editRowModalVariants = cva('max-h-[calc(100%-4rem)]');

export const ST_EditRowModal = (
  {
    open,
    ...rest
  }
) => {
  const table = useSTContext();
  const {
    options: {
      localization,
      onCreatingRowCancel,
      onEditingRowCancel,
      renderCreateRowDialogContent,
      renderEditRowDialogContent,
    },
    setCreatingRow,
    setEditingRow,
  } = table;
  const {
    stCreateRowModalProps,
    stEditRowDialogProps
  } = table.options;

  const liveCreatingRow = useSelector(table.atoms.creatingRow);
  const liveEditingRow = useSelector(table.atoms.editingRow);
  const liveRow = liveCreatingRow ?? liveEditingRow;
  // The dialog stays mounted and keeps the last row while it plays its exit
  // state after the row is cleared.
  const [shown, setShown] = useState({
    isCreating: !!liveCreatingRow,
    row: liveRow,
  });
  if (liveRow && liveRow !== shown.row) {
    setShown({ isCreating: !!liveCreatingRow, row: liveRow });
  }
  const row = (liveRow ?? shown.row);
  if (!row) return null;
  const creatingRow = (liveRow ? !!liveCreatingRow : shown.isCreating)
    ? row
    : null;

  const dialogProps = {
    ...parseFromValuesOrFunc(stEditRowDialogProps, { row, table }),
    ...(creatingRow &&
      parseFromValuesOrFunc(stCreateRowModalProps, { row, table })),
    ...rest,
  };
  const { onOpenChange, ...contentProps } = dialogProps;

  const internalEditComponents = row
    .getAllCells()
    .filter((cell) => cell.column.columnDef.columnDefType === 'data')
    .map((cell) => <ST_EditCellTextField cell={cell} key={cell.id} />);

  return (
    <Dialog
      onOpenChange={(nextOpen) => {
        if (nextOpen) return;
        const liveCreatingRow = table.atoms.creatingRow.get();
        const liveRow = (liveCreatingRow ?? table.atoms.editingRow.get());
        if (liveCreatingRow) {
          onCreatingRowCancel?.({ row: liveRow, table });
          setCreatingRow(null);
        } else {
          onEditingRowCancel?.({ row: liveRow, table });
          setEditingRow(null);
        }
        liveRow._valuesCache = {};
        onOpenChange?.(nextOpen);
      }}
      open={open}
    >
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        {...contentProps}
        className={cn(
          editRowModalVariants({ className: contentProps.className }),
        )}
      >
        {((creatingRow &&
          renderCreateRowDialogContent?.({
            internalEditComponents,
            row,
            table,
          })) ||
          renderEditRowDialogContent?.({
            internalEditComponents,
            row,
            table,
          })) ?? (
          <>
            <DialogHeader>
              <DialogTitle>{localization.edit}</DialogTitle>
            </DialogHeader>
            <div className="min-h-0 overflow-y-auto">
              <form onSubmit={(e) => e.preventDefault()}>
                <FieldGroup>{internalEditComponents}</FieldGroup>
              </form>
            </div>
            <DialogFooter>
              <ST_EditActionButtons row={row} variant="text" />
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
