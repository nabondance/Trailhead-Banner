import JsonLd from '@/components/JsonLd';
import ContentPage, { PageHeader } from '@/components/app/ContentPage';
import DocLayout from '@/components/app/DocLayout';
import { breadcrumbJsonLd } from '@/utils/seoUtils';

export const metadata = {
  title: 'Legal – Trailhead Banner',
  description: 'Terms of use, privacy policy, and legal information for the Trailhead Banner tool.',
  alternates: { canonical: 'https://thb.nabondance.me/legal' },
  openGraph: {
    title: 'Legal – Trailhead Banner',
    description: 'Terms of use, privacy policy, and legal information for the Trailhead Banner tool.',
    url: 'https://thb.nabondance.me/legal',
    siteName: 'Trailhead Banner',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Trailhead Banner – LinkedIn Banner for Salesforce Trailblazers',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Legal – Trailhead Banner',
    description: 'Terms of use, privacy policy, and legal information for the Trailhead Banner tool.',
    images: ['/og-image.png'],
  },
};

const SECTIONS = [
  { id: 'terms', label: 'Terms and Conditions' },
  { id: 'use', label: 'Use of the Service' },
  { id: 'storage', label: 'Data Storage & Privacy' },
  { id: 'warranty', label: 'No Warranty' },
  { id: 'third-party', label: 'Third-Party Services' },
  { id: 'changes', label: 'Changes & Termination' },
  { id: 'law', label: 'Governing Law' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'collect', label: 'What Data We Collect' },
  { id: 'how', label: 'How We Use Data' },
  { id: 'protect', label: 'How We Store & Protect Data' },
  { id: 'privacy-third-party', label: 'Third-Party Services (Privacy)' },
  { id: 'rights', label: 'Your Rights' },
  { id: 'privacy-changes', label: 'Changes to This Policy' },
];

const SUMMARY = [
  ['Public Trailhead data only', 'We read what your public Trailhead profile shows, nothing else.'],
  ['No cookies, no tracking', 'No ads. Your data is not sold or shared with advertisers.'],
  [
    'Deletion on request',
    <>
      Ask and we delete your data:
      <a
        href='mailto:contact@nabondance.me'
        className='relative mt-0.5 block w-fit font-medium text-foreground underline decoration-primary underline-offset-4 max-sm:after:absolute max-sm:after:-inset-3'
      >
        contact@nabondance.me
      </a>
    </>,
  ],
  ['French law', 'Not affiliated with or endorsed by Salesforce.'],
];

export default function LegalPage() {
  return (
    <ContentPage>
      <JsonLd data={breadcrumbJsonLd('Terms & Privacy', '/legal')} />
      <PageHeader title='Terms and privacy'>
        <p className='mt-4 text-lg text-muted-foreground'>Last updated February 1, 2025.</p>
      </PageHeader>
      <dl className='mt-8 max-w-3xl divide-y border-y text-sm'>
        {SUMMARY.map(([title, text]) => (
          <div key={title} className='grid gap-1 py-3 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-6 lg:gap-10'>
            <dt className='font-medium'>{title}</dt>
            <dd className='text-muted-foreground'>{text}</dd>
          </div>
        ))}
      </dl>

      <DocLayout sections={SECTIONS}>
        <h2 id='terms'>Terms and Conditions</h2>
        <p>
          Welcome to <strong>Trailhead Banner</strong>. By using our website, you agree to the following terms and
          conditions.
        </p>

        <h3 id='use'>1. Use of the Service</h3>
        <p>The Service is free to use, but you must follow these conditions:</p>
        <ul>
          <li>
            You agree to use the Service lawfully and ethically (e.g., no spamming, automated scraping, or misuse of
            generated banners).
          </li>
          <li>
            You retain ownership of the banners you create. However, we may store publicly-available profile data for
            analytics.
          </li>
        </ul>

        <h3 id='storage'>2. Data Storage & Privacy</h3>
        <p>We store Trailhead usernames and associated data for analytics purposes.</p>
        <p>
          We do <strong>not</strong> use cookies or track personal browsing behavior.
        </p>
        <p>
          Data is not shared with third parties, except as required for analytics or by law. (See{' '}
          <a href='#privacy'>Privacy Policy</a> below for details.)
        </p>

        <h3 id='warranty'>3. No Warranty & Limitation of Liability</h3>
        <p>
          The Service is provided <strong>&quot;as is&quot;</strong>, without warranties.
        </p>
        <p>
          We <strong>do not guarantee</strong> uptime, performance, or the accuracy of Trailhead data.
        </p>
        <p>
          We are <strong>not liable</strong> for any damages, losses, or issues resulting from using the Service.
        </p>

        <h3 id='third-party'>4. Third-Party Services</h3>
        <p>
          The Service interacts with <strong>Salesforce Trailhead</strong>, but we are{' '}
          <strong>not affiliated with or endorsed by Salesforce</strong>.
        </p>
        <p>Any issues related to Trailhead data should be addressed directly with Salesforce.</p>

        <h3 id='changes'>5. Changes & Termination</h3>
        <p>We may update these T&Cs at any time. Continued use of the Service means you accept any changes.</p>
        <p>We reserve the right to modify, suspend, or discontinue the Service without notice.</p>

        <h3 id='law'>6. Governing Law</h3>
        <p>
          These T&Cs are governed by <strong>French law</strong>. Any disputes shall be settled in{' '}
          <strong>Paris</strong>.
        </p>

        <hr className='mt-12' />

        <h2 id='privacy'>Privacy Policy</h2>
        <p>
          <strong>Last Updated:</strong> February 1, 2025
        </p>

        <p>
          Your privacy is important to us. This privacy policy explains what personal data we collect and how we use it.
        </p>

        <h3 id='collect'>1. What Data We Collect</h3>
        <p>
          We store <strong>publicly-available Trailhead profile data</strong> for analytics. We do not collect any
          private or off-platform personal data.
        </p>

        <h3 id='how'>2. How We Use Data</h3>
        <ul>
          <li>
            <strong>Analytics:</strong> We analyze Trailhead data to improve the tool.
          </li>
          <li>
            <strong>No Ads, No Third-Party Sharing:</strong> Your data is not sold or shared with advertisers.
          </li>
        </ul>

        <h3 id='protect'>3. How We Store & Protect Data</h3>
        <p>
          Data is stored securely on <strong>a cloud database</strong>.
        </p>
        <p>No cookies or personal tracking is used.</p>

        <h3 id='privacy-third-party'>4. Third-Party Services</h3>
        <p>
          This tool pulls data from <strong>Salesforce Trailhead</strong>, which has its own privacy policies.
        </p>
        <p>
          We are <strong>not responsible</strong> for how Salesforce handles user data.
        </p>

        <h3 id='rights'>5. Your Rights</h3>
        <p>
          You can request <strong>data deletion</strong> by contacting us at{' '}
          <a href='mailto:contact@nabondance.me'>contact@nabondance.me</a>.
        </p>

        <h3 id='privacy-changes'>6. Changes to This Policy</h3>
        <p>We may update this Privacy Policy. If you continue using the Service, you accept the changes.</p>
      </DocLayout>
    </ContentPage>
  );
}
