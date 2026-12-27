import { useState } from 'react';
import useLateModule from './useLateModule';

/**
 * For buttons that open something whose code loads after the page. Until `module` is there, render a plain button with
 * `early(id)`; then the real trigger, with what happened in the meantime: the ids of the `pressed` and `focused`
 * buttons, or null. `load` must be declared outside the component.
 */
export default function useLateTrigger(load) {
  const [module, want] = useLateModule(load);
  const [pressed, setPressed] = useState(null);
  const [focused, setFocused] = useState(null);
  const early = (id) => {
    const press = () => {
      want();
      setPressed(id);
    };
    return {
      type: 'button',
      onPointerEnter: want,
      // Not only onClick: a button replaced between the press and the release never gets its click
      onPointerDown: (event) => {
        if (event.button === 0) press();
      },
      onClick: press,
      // The press was the start of a scroll, or is dragged off the button
      onPointerCancel: () => setPressed(null),
      onPointerLeave: (event) => {
        if (event.buttons !== 0) setPressed(null);
      },
      onFocus: () => {
        want();
        setFocused(id);
      },
      onBlur: () => setFocused(null),
    };
  };
  return { module, pressed, focused, early };
}
