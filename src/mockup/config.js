import { Geist, Geist_Mono } from 'next/font/google';

const heading = Geist({ variable: '--font-heading', subsets: ['latin'], display: 'swap' });
const body = Geist({ variable: '--font-body', subsets: ['latin'], display: 'swap' });
const label = Geist({ variable: '--font-label', subsets: ['latin'], display: 'swap' });
const code = Geist_Mono({ variable: '--font-code', subsets: ['latin'], display: 'swap' });

export const fonts = { heading, body, label, code };

// Default Once UI theme for the mockup; every value can be changed live from the Style panel.
export const style = {
  theme: 'system', // dark | light | system
  neutral: 'gray', // sand | gray | slate | mint | rose | dusk
  brand: 'cyan', // closest scheme to the THB sky blue (#009edb)
  accent: 'violet', // THB purple (#8a00c4)
  solid: 'contrast', // color | contrast | inverse
  solidStyle: 'flat', // flat | plastic
  border: 'rounded', // rounded | playful | conservative | sharp
  surface: 'filled', // filled | translucent
  transition: 'all', // all | micro | macro
  scaling: '100', // 90 | 95 | 100 | 105 | 110
};
