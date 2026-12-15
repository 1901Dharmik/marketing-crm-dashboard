/** djb2 over the text, as a short base-36 string. */
const hashText = (text) => {
  let hash = 5381;
  for (let i = 0; i < text.length; i++) {
    hash = (Math.imul(hash, 33) + text.charCodeAt(i)) | 0;
  }
  return (hash >>> 0).toString(36);
};

/**
 * The storage key of a table's view, or `null` when the view is not
 * persisted: the option value when it is a string, else
 * `shadcn-table:<id>:view` with the caller's `id`, or a hash of the leaf
 * column ids in definition order when there is none.
 */
export const getViewSettingsKey = (
  {
    idInput,
    leafColumnIds,
    persistViewSettings
  }
) => {
  if (!persistViewSettings) return null;
  if (typeof persistViewSettings === 'string') return persistViewSettings;
  return `shadcn-table:${idInput ?? hashText(JSON.stringify(leafColumnIds))}:view`;
};

const isDevelopment = () => {
  try {
    return process.env.NODE_ENV !== 'production';
  } catch {
    return false;
  }
};

const listeners = new Map();

const notify = (key) => listeners.get(key)?.forEach((cb) => cb());

/** The raw stored text for `key`, or `null` when storage is empty or blocked. */
export const getStoredViewSnapshot = key => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

/** Server HTML and hydration render the defaults. */
export const getServerSnapshot = () => null;

/** Calls `cb` when the view under `key` changes, in this tab or another. */
export const subscribeStoredView = (key, cb) => {
  const keyListeners = listeners.get(key) ?? new Set();
  keyListeners.add(cb);
  listeners.set(key, keyListeners);
  const handleStorage = (event) => {
    if (event.key === key || event.key === null) cb();
  };
  window.addEventListener('storage', handleStorage);
  return () => {
    keyListeners.delete(cb);
    if (!keyListeners.size) listeners.delete(key);
    window.removeEventListener('storage', handleStorage);
  };
};

export const removeStoredView = (key) => {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Blocked storage keeps nothing to remove.
  }
  notify(key);
};

export const writeStoredView = (key, view) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(view));
  } catch {
    // Blocked or full storage: the view lives for this page only.
  }
  notify(key);
};

/**
 * The view stored under `key`, or `null`. With `columnIds`, a view whose
 * column order or visibility names a column the table lacks is dropped as a
 * whole. A `pageSize` that is not a positive integer is dropped as if absent.
 */
export const readStoredView = (key, columnIds) => {
  const text = getStoredViewSnapshot(key);
  if (!text) return null;
  let view;
  try {
    view = JSON.parse(text);
  } catch {
    return null;
  }
  if (!view || typeof view !== 'object') return null;
  if (
    view.pageSize !== undefined &&
    !(Number.isInteger(view.pageSize) && view.pageSize > 0)
  ) {
    view = { ...view, pageSize: undefined };
  }
  if (columnIds) {
    const known = new Set(columnIds);
    const names = [
      ...(view.columnOrder ?? []),
      ...Object.keys(view.columnVisibility ?? {}),
    ];
    if (names.some((id) => !known.has(id))) {
      removeStoredView(key);
      if (isDevelopment()) {
        console.info(
          `shadcn-table: the stored view "${key}" names a column this table lacks, so the view was reset.`,
        );
      }
      return null;
    }
  }
  return view;
};

/** Escapes text for a JSON string inside an inline script: every `<` becomes the six characters backslash, u, 0, 0, 3, c. */
export const escapeForScript = (text) => text.replace(/</g, '\\u003c');
