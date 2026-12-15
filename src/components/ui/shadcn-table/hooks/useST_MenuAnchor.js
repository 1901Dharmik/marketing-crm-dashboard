import { useEffect, useRef, useState } from 'react';

/**
 * Menus open from an invisible span placed over the anchor, not from a button.
 * The menu restores focus after the anchor is cleared, so the last anchor is
 * kept in a ref and focused instead of the invisible trigger. A press on the
 * open menu's opener closes it as an outside press before the opener's click
 * arrives, so that click must not open the menu again.
 */
export const useST_MenuAnchor = (
  {
    anchorEl,
    setAnchorEl
  }
) => {
  const lastAnchorRef = useRef(null);
  // The anchor a press landed on while its menu was open, until the next press.
  const pressedAnchorRef = useRef(null);
  const [measured, setMeasured] = useState({ anchor: null, rect: undefined });

  // On close the last box is kept, so the exit animation plays at the anchor.
  if (measured.anchor !== anchorEl) {
    setMeasured({
      anchor: anchorEl,
      rect: anchorEl ? anchorEl.getBoundingClientRect() : measured.rect,
    });
  }

  useEffect(() => {
    if (!anchorEl) return;
    lastAnchorRef.current = anchorEl;
    const measure = () =>
      setMeasured({ anchor: anchorEl, rect: anchorEl.getBoundingClientRect() });
    const notePress = (event) => {
      pressedAnchorRef.current =
        event.target instanceof Node && anchorEl.contains(event.target)
          ? anchorEl
          : null;
    };
    const forgetPress = () => {
      pressedAnchorRef.current = null;
    };
    // An anchor inside an animating popover moves until the animation ends.
    const measureAfterAnimation = (event) => {
      if (event.target instanceof Node && event.target.contains(anchorEl)) {
        measure();
      }
    };
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    document.addEventListener('animationend', measureAfterAnimation, true);
    document.addEventListener('pointerdown', notePress, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
      document.removeEventListener('animationend', measureAfterAnimation, true);
      document.removeEventListener('pointerdown', notePress, true);
      // Added during the closing press, so only the next press runs it.
      document.addEventListener('pointerdown', forgetPress, {
        capture: true,
        once: true,
      });
    };
  }, [anchorEl]);

  const rect = measured.anchor === anchorEl ? measured.rect : undefined;

  const toggle = (anchor) => {
    const pressedWhileOpen = pressedAnchorRef.current === anchor;
    pressedAnchorRef.current = null;
    if (anchorEl === anchor) {
      setAnchorEl(null);
      return;
    }
    if (pressedWhileOpen) return;
    lastAnchorRef.current = anchor;
    setAnchorEl(anchor);
  };

  return {
    onOpenChange: (open) => {
      if (!open) setAnchorEl(null);
    },
    toggle,
    rect,
    openerProps: {
      'aria-haspopup': 'menu',
      'aria-expanded': !!anchorEl,
      onClick: (event) => toggle(event.currentTarget),
    },
    spanProps: {
      style: {
        position: 'fixed',
        left: rect?.left ?? 0,
        top: rect?.top ?? 0,
        width: rect?.width ?? 0,
        height: rect?.height ?? 0,
        pointerEvents: 'none',
      },
      'aria-hidden': true,
      tabIndex: -1,
      inert: true,
    },
    focusAnchor: () => lastAnchorRef.current?.focus(),
    anchorRef: lastAnchorRef,
  };
};
