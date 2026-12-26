'use client';

import useLateTrigger from './useLateTrigger';

/** A header menu whose code loads after the page: a plain button until then. */
export default function LateMenu({ load, button, ...props }) {
  const { module: menu, pressed, focused, early } = useLateTrigger(load);
  return menu ? (
    <menu.default {...props} defaultOpen={pressed !== null} button={{ ...button, autoFocus: focused !== null }} />
  ) : (
    <button aria-haspopup='menu' {...early('menu')} {...button} />
  );
}
