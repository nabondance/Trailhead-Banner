import CompanyGenerator from '@/components/app/generator/CompanyGenerator';
import GeneratorPage from '@/components/app/generator/GeneratorPage';
import { getGenerationCount } from '@/utils/bannerCountUtils';

export const metadata = {
  title: 'Company Banner Generator – Trailhead Banner',
  description:
    "Generate a LinkedIn banner showcasing your team's collective Salesforce certifications, badges, and Agentblazer achievements.",
  alternates: { canonical: 'https://thb.nabondance.me/company' },
  openGraph: {
    title: 'Company Banner Generator – Trailhead Banner',
    description:
      "Generate a LinkedIn banner showcasing your team's collective Salesforce certifications, badges, and Agentblazer achievements.",
    url: 'https://thb.nabondance.me/company',
    siteName: 'Trailhead Banner',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Trailhead Banner – Company Banner Generator',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Company Banner Generator – Trailhead Banner',
    description:
      "Generate a LinkedIn banner showcasing your team's collective Salesforce certifications, badges, and Agentblazer achievements.",
    images: ['/og-image.png'],
  },
};

export default async function CompanyPage() {
  return (
    <GeneratorPage
      title="Your team's banner"
      subtitle='The certifications, superbadges and Agentblazer levels of up to 500 teammates.'
    >
      <CompanyGenerator count={await getGenerationCount('company_banners')} />
    </GeneratorPage>
  );
}
