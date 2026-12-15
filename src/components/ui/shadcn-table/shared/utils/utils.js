export const parseFromValuesOrFunc = (fn, arg) => (fn instanceof Function ? fn(arg) : fn);

/**
 * Hands a DOM node to a user `ref` prop, a callback ref or a ref object, from
 * the library's own ref callback. Returns what a callback ref returns: under
 * React 19 that can be a cleanup, which the caller runs in place of handing
 * the ref `null`.
 */
export const assignRef = (ref, node) => {
  if (typeof ref === 'function') {
    return ref(node);
  }
  if (ref) {
    ref.current = node;
  }
};

/**
 * Lower-cased OS name; `navigator.userAgentData.platform` first (Chromium only),
 * else the platform word matched in `navigator.userAgent`, else the whole user agent.
 */
export const getPlatform = () => (
  (navigator).userAgentData?.platform ??
  /Mac|Win|Linux|iPhone|iPad|Android/.exec(navigator.userAgent)?.[0] ??
  navigator.userAgent
).toLowerCase();

export const getValueAndLabel = option => {
  let label = '';
  let value = '';
  if (option) {
    if (typeof option !== 'object') {
      label = option;
      value = option;
    } else {
      label = option.label ?? option.value;
      value = option.value ?? label;
    }
  }
  return { label, value };
};

function stripDiacritics(string) {
  return string.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function createFilterOptions(config = {}) {
  const {
    ignoreAccents = true,
    ignoreCase = true,
    limit,
    matchFrom = 'any',
    stringify,
    trim = false,
  } = config;
  return (
    options,
    {
      inputValue,
      getOptionLabel
    }
  ) => {
    let input = trim ? inputValue.trim() : inputValue;
    if (ignoreCase) {
      input = input.toLowerCase();
    }
    if (ignoreAccents) {
      input = stripDiacritics(input);
    }
    const filteredOptions = !input
      ? options
      : options.filter((option) => {
          let candidate = (stringify || getOptionLabel)(option);
          if (ignoreCase) {
            candidate = candidate.toLowerCase();
          }
          if (ignoreAccents) {
            candidate = stripDiacritics(candidate);
          }
          return matchFrom === 'start'
            ? candidate.startsWith(input)
            : candidate.includes(input);
        });
    return typeof limit === 'number'
      ? filteredOptions.slice(0, limit)
      : filteredOptions;
  };
}

// A date range filter box keeps its end inputs in the popup, so the table's
// filterInputRefs hold none for it: the box's trigger is kept here, per table.
const filterRangeTriggers = new WeakMap();

/** Records the trigger of a column's date range filter box, null when it unmounts. */
export const setFilterRangeTrigger = (
  table,
  columnId,
  trigger,
) => {
  const key = table.refs.filterInputRefs;
  filterRangeTriggers.set(key, {
    ...filterRangeTriggers.get(key),
    [columnId]: trigger,
  });
};

/**
 * The element a column's filter takes focus on when it opens: its first
 * input, else the trigger of its date range box; null when neither is mounted.
 */
export const getFilterFocusTarget = (table, columnId) => table.refs.filterInputRefs.current?.[`${columnId}-0`] ??
filterRangeTriggers.get(table.refs.filterInputRefs)?.[columnId] ??
null;
