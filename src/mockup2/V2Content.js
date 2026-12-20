'use client';

import { ExamplesPage, HowToPage, SponsorsPage } from '@/mockup/ContentPages';
import { V2Page } from './V2Shell';

// The secondary pages are the same content as before, framed by the 2.0 header and footer.
export const V2HowTo = () => <HowToPage Shell={V2Page} home='/v2' />;
export const V2Examples = () => <ExamplesPage Shell={V2Page} home='/v2' />;
export const V2Sponsors = () => <SponsorsPage Shell={V2Page} />;
