import { useId, useState } from 'react';
import { cn } from '@/lib/utils';
import { Field, FieldDescription, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  getValueAndLabel,
  parseFromValuesOrFunc,
} from '@/components/ui/shadcn-table/shared/utils/utils';

export const ST_EditCellTextField = (
  {
    cell,
    ...rest
  }
) => {
  const table = cell.table;
  const {
    options: { createDisplayMode, editDisplayMode, stEditTextFieldProps },
    refs: { editInputRefs },
    setCreatingRow,
    setEditingCell,
    setEditingRow,
  } = table;
  const { column, row } = cell;
  const { columnDef } = column;
  const { editSelectOptions, editVariant } = columnDef;
  const id = useId();

  const [value, setValue] = useState(() => cell.getValue());
  const [completesComposition, setCompletesComposition] = useState(true);
  // onBlur fires only while the select menu is closed.
  const [open, setOpen] = useState(false);

  const {
    error,
    helperText,
    ...textFieldProps
  } = {
    ...parseFromValuesOrFunc(stEditTextFieldProps, {
      cell,
      column,
      row,
      table,
    }),
    ...parseFromValuesOrFunc(columnDef.stEditTextFieldProps, {
      cell,
      column,
      row,
      table,
    }),
    ...rest,
  };

  const helperId = `${id}-helper`;
  const hasHelper = !(helperText == null || helperText === '');
  const helper = !hasHelper ? null : error ? (
    <FieldError id={helperId}>{helperText}</FieldError>
  ) : (
    <FieldDescription id={helperId}>{helperText}</FieldDescription>
  );
  const describedBy =
    [textFieldProps['aria-describedby'], hasHelper ? helperId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  const selectOptions = parseFromValuesOrFunc(editSelectOptions, {
    cell,
    column,
    row,
    table,
  });

  const isSelectEdit = editVariant === 'select';

  const saveInputValueToRowCache = (newValue) => {
    //@ts-expect-error _valuesCache is TanStack-internal
    // eslint-disable-next-line react-hooks/immutability -- runs in saveInputValueToRowCache, not render; _valuesCache is the row's mutable row values cache
    row._valuesCache[column.id] = newValue;
    const creatingRow = table.atoms.creatingRow.get();
    const editingRow = table.atoms.editingRow.get();
    if (creatingRow?.id === row.id) {
      setCreatingRow(row);
    } else if (editingRow?.id === row.id) {
      setEditingRow(row);
    }
  };

  const handleChange = (event) => {
    textFieldProps.onChange?.(event);
    setValue(event.target.value);
    if (isSelectEdit) {
      saveInputValueToRowCache(event.target.value);
    }
  };

  const handleBlur = (event) => {
    textFieldProps.onBlur?.(event);
    saveInputValueToRowCache(value);
    setEditingCell(null);
  };

  const handleEnterKeyDown = (event) => {
    textFieldProps.onKeyDown?.(event);
    if (event.key === 'Enter' && !event.shiftKey && completesComposition) {
      editInputRefs.current?.[column.id]?.blur();
    }
  };

  if (columnDef.Edit) {
    return <>{columnDef.Edit?.({ cell, column, row, table })}</>;
  }

  return (
    <table.Subscribe
      selector={(state) => ({
        isCreating: state.creatingRow?.id === row.id,
      })}
    >
      {({ isCreating }) => {
        const isFormMode = ['custom', 'modal'].includes(
          (isCreating ? createDisplayMode : editDisplayMode),
        );

        const withField = (control) =>
          isFormMode ? (
            <Field data-invalid={error || undefined}>
              <Label htmlFor={textFieldProps.id ?? id}>
                {columnDef.header}
              </Label>
              {control}
              {helper}
            </Field>
          ) : helper ? (
            <Field className="gap-1" data-invalid={error || undefined}>
              {control}
              {helper}
            </Field>
          ) : (
            control
          );

        if (isSelectEdit) {
          const select = (
            <Select
              name={column.id}
              onOpenChange={setOpen}
              onValueChange={(newValue) =>
                // onChange receives an event whose target is { name, value }.
                handleChange({
                  target: { name: column.id, value: newValue }
                })
              }
              value={value ?? ''}
            >
              <SelectTrigger
                disabled={
                  parseFromValuesOrFunc(columnDef.enableEditing, row) === false
                }
                id={id}
                ref={(inputRef) => {
                  if (inputRef) {
                    editInputRefs.current[column.id] =
                      inputRef;
                  }
                }}
                size="sm"
                {...(textFieldProps)}
                aria-describedby={describedBy}
                aria-invalid={error || textFieldProps['aria-invalid']}
                className={cn('w-full', textFieldProps.className)}
                onBlur={(event) => {
                  if (!open) {
                    Object.defineProperty(event, 'target', {
                      writable: true,
                      value: { name: column.id, value },
                    });
                    handleBlur(
                      event,
                    );
                  }
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  textFieldProps?.onClick?.(
                    e,
                  );
                }}
                // No Enter-to-save here: Radix opens the select on Enter.
                onKeyDown={(e) =>
                  textFieldProps.onKeyDown?.(
                    e,
                  )
                }
              >
                <SelectValue
                  placeholder={
                    !['custom', 'modal'].includes(
                      (isCreating ? createDisplayMode : editDisplayMode),
                    )
                      ? columnDef.header
                      : undefined
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {textFieldProps.children ??
                  selectOptions?.map((option) => {
                    const { label, value } = getValueAndLabel(option);
                    return (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    );
                  })}
              </SelectContent>
            </Select>
          );
          return withField(select);
        }

        const input = (
          <Input
            disabled={
              parseFromValuesOrFunc(columnDef.enableEditing, row) === false
            }
            id={id}
            ref={(inputRef) => {
              if (inputRef) {
                editInputRefs.current[column.id] = inputRef;
              }
            }}
            name={column.id}
            placeholder={
              !['custom', 'modal'].includes(
                (isCreating ? createDisplayMode : editDisplayMode),
              )
                ? columnDef.header
                : undefined
            }
            value={value ?? ''}
            autoComplete="off"
            {...textFieldProps}
            aria-describedby={describedBy}
            aria-invalid={error || textFieldProps['aria-invalid']}
            onBlur={handleBlur}
            onChange={handleChange}
            onClick={(e) => {
              e.stopPropagation();
              textFieldProps?.onClick?.(e);
            }}
            onKeyDown={handleEnterKeyDown}
            onCompositionStart={() => setCompletesComposition(false)}
            onCompositionEnd={() => setCompletesComposition(true)}
          />
        );
        return withField(input);
      }}
    </table.Subscribe>
  );
};
