import '@once-ui-system/core/css/styles.css';
import '@once-ui-system/core/css/tokens.css';

import { Column, Flex, ThemeInit } from '@once-ui-system/core';
import { Providers } from '@/mockup/Providers';
import { fonts, style } from '@/mockup/config';

export const metadata = {
  title: 'Trailhead Banner – Once UI mockup',
  description: 'Front-end only design explorations of Trailhead Banner built with Once UI.',
  robots: { index: false, follow: false },
};

export default function MockupRootLayout({ children }) {
  return (
    <Flex
      suppressHydrationWarning
      as='html'
      lang='en'
      fillWidth
      className={`${fonts.heading.variable} ${fonts.body.variable} ${fonts.label.variable} ${fonts.code.variable}`}
    >
      <head>
        <ThemeInit
          config={{
            theme: style.theme,
            brand: style.brand,
            accent: style.accent,
            neutral: style.neutral,
            solid: style.solid,
            'solid-style': style.solidStyle,
            border: style.border,
            surface: style.surface,
            transition: style.transition,
            scaling: style.scaling,
            'viz-style': 'gradient',
          }}
        />
      </head>
      <Providers>
        <Column as='body' background='page' fillWidth margin='0' padding='0' style={{ minHeight: '100dvh' }}>
          {children}
        </Column>
      </Providers>
    </Flex>
  );
}
