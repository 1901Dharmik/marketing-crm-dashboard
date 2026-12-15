import { useEffect } from 'react';
import { useSelector } from '@tanstack/react-store';

// A padded window: the table frame keeps its border and radius inside it.
const fullScreenClassName =
  'fixed inset-0 z-50 m-0 flex h-dvh max-h-dvh w-dvw max-w-dvw flex-col bg-background p-4';

const editableSelector = 'input, textarea, select, [contenteditable]';

/**
 * The full-screen state of `table` and the props of the element that fills
 * the screen, for layouts that render their own wrapper.
 *
 * Escape on an element inside the container leaves full screen, except in
 * an editable field. While full screen the hook listens on `document` in the
 * capture phase, because an open tooltip can stop Escape before it reaches the
 * container.
 */
export const useST_FullScreenContainer = table => {
  const isFullScreen = useSelector(table.atoms.isFullScreen);

  useEffect(() => {
    if (!isFullScreen) return;
    const handleKeyDown = (event) => {
      const { target } = event;
      if (
        event.key === 'Escape' &&
        target instanceof Element &&
        target.closest('[data-st-full-screen]') &&
        !target.closest(editableSelector)
      ) {
        table.setIsFullScreen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [isFullScreen, table]);

  return {
    containerProps: {
      className: isFullScreen ? fullScreenClassName : '',
      'data-st-full-screen': '',
      onKeyDown: (event) => {
        if (
          event.key === 'Escape' &&
          !(
            event.target instanceof Element &&
            event.target.closest(editableSelector)
          )
        ) {
          table.setIsFullScreen(false);
        }
      },
      tabIndex: isFullScreen ? -1 : undefined,
    },
    isFullScreen,
  };
};
