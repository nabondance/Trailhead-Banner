'use client';

import { useState } from 'react';
import useLateModule from './useLateModule';

/**
 * A header menu whose code loads after the page: a plain button until then. A press or the keyboard focus it gets in
 * the meantime carries over to the real menu. `load` must be declared outside the component.
 */
export default function LateMenu({ load, button, ...props }) {
  const [menu, want] = useLateModule(load);
  const [pressed, setPressed] = useState(false);
  const [focused, setFocused] = useState(false);
  if (menu) return <menu.default {...props} defaultOpen={pressed} button={{ ...button, autoFocus: focused }} />;

  const press = () => {
    want();
    setPressed(true);
  };
  return (
    <button
      type='button'
      aria-haspopup='menu'
      onPointerEnter={want}
      // Not only onClick: a button replaced between the press and the release never gets its click
      onPointerDown={press}
      onClick={press}
      onFocus={() => {
        want();
        setFocused(true);
      }}
      onBlur={() => setFocused(false)}
      {...button}
    />
  );
}
