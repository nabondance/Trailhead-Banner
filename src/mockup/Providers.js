'use client';

import { IconProvider, ThemeProvider, ToastProvider } from '@once-ui-system/core';
import { LayoutProvider } from '@once-ui-system/core/next';
import { FaGithub, FaGoogle, FaLinkedin } from 'react-icons/fa6';
import { style } from './config';

// Brand marks are not in the Once UI icon set; register them once here.
const brandIcons = { github: FaGithub, google: FaGoogle, linkedin: FaLinkedin };

export function Providers({ children }) {
  return (
    <LayoutProvider>
      <ThemeProvider
        theme={style.theme}
        brand={style.brand}
        accent={style.accent}
        neutral={style.neutral}
        solid={style.solid}
        solidStyle={style.solidStyle}
        border={style.border}
        surface={style.surface}
        transition={style.transition}
        scaling={style.scaling}
      >
        <ToastProvider>
          <IconProvider icons={brandIcons}>{children}</IconProvider>
        </ToastProvider>
      </ThemeProvider>
    </LayoutProvider>
  );
}
