import CompanyGenerator from '@/components/app/generator/CompanyGenerator';
import { LateFavoritesProvider } from '@/components/app/generator/FavoritesContext';
import GeneratorPage from '@/components/app/generator/GeneratorPage';
import { getLateProfile } from '@/utils/account/profile';
import { getGenerationCount } from '@/utils/bannerCountUtils';
import { pageMetadata } from '@/utils/seoUtils';

export const metadata = pageMetadata({
  title: 'Company Banner Generator – Trailhead Banner',
  description:
    "Generate a LinkedIn banner showcasing your team's collective Salesforce certifications, badges, and Agentblazer achievements.",
  path: '/company',
  imageAlt: 'Trailhead Banner – Company Banner Generator',
});

export default async function CompanyPage() {
  return (
    <GeneratorPage
      title="Your team's banner"
      subtitle='The certifications, superbadges and Agentblazer levels of your team.'
    >
      <LateFavoritesProvider favorites={getLateProfile((profile) => profile.favorites ?? null)}>
        <CompanyGenerator count={await getGenerationCount('company_banners')} />
      </LateFavoritesProvider>
    </GeneratorPage>
  );
}
