import JsonLd from '@/components/JsonLd';
import ContentPage, { PageHeader } from '@/components/app/ContentPage';
import DocLayout from '@/components/app/DocLayout';
import { breadcrumbJsonLd, pageMetadata } from '@/utils/seoUtils';

export const metadata = pageMetadata({
  title: 'Legal – Trailhead Banner',
  description: 'Terms of use, privacy policy, and legal information for the Trailhead Banner tool.',
  path: '/legal',
  imageAlt: 'Trailhead Banner – LinkedIn Banner for Salesforce Trailblazers',
});

const UPDATED = 'January 1, 2027';

const SECTIONS = [
  { id: 'terms', label: 'Terms and Conditions' },
  { id: 'use', label: 'Use of the Service' },
  { id: 'warranty', label: 'No Warranty' },
  { id: 'third-party', label: 'Salesforce Trailhead' },
  { id: 'changes', label: 'Changes & Termination' },
  { id: 'law', label: 'Governing Law' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'collect', label: 'When You Make a Banner' },
  { id: 'account', label: 'Your Account' },
  { id: 'cookies', label: 'Cookies & Statistics' },
  { id: 'how', label: 'How We Use & Store Data' },
  { id: 'rights', label: 'Your Rights' },
];

const SUMMARY = [
  ['Public Trailhead data only', 'From Trailhead, we read what your public profile shows, nothing else.'],
  ['Cookies only if you sign in', 'They keep you signed in. Visitors who do not sign in get none.'],
  ['No ads, no tracking', 'Your data is not sold or shared with advertisers.'],
  [
    'An account is optional',
    'It remembers your username, your setup, your images, your progress and your latest banner. You can delete it yourself in Settings.',
  ],
  [
    'Deletion on request',
    <>
      Ask and we delete your banner statistics too:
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
        <p className='mt-4 text-lg text-muted-foreground'>Last updated {UPDATED}.</p>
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
        <p>By using Trailhead Banner, you agree to these terms.</p>

        <h3 id='use'>1. Use of the Service</h3>
        <p>
          The Service is free. Use it lawfully: no spamming, no automated scraping, no misuse of the banners. The
          banners you create are yours.
        </p>

        <h3 id='warranty'>2. No Warranty & Limitation of Liability</h3>
        <p>
          The Service is provided <strong>&quot;as is&quot;</strong>, without warranties. We do not guarantee uptime,
          performance or the accuracy of Trailhead data, and we are <strong>not liable</strong> for any damages, losses
          or issues resulting from using the Service.
        </p>

        <h3 id='third-party'>3. Salesforce Trailhead</h3>
        <p>
          We are <strong>not affiliated with or endorsed by Salesforce</strong>. Any issue with your Trailhead data
          should be addressed directly with Salesforce.
        </p>

        <h3 id='changes'>4. Changes & Termination</h3>
        <p>
          We may update these terms and the privacy policy at any time: if you continue using the Service, you accept
          the changes. We may also modify, suspend or discontinue the Service without notice.
        </p>

        <h3 id='law'>5. Governing Law</h3>
        <p>
          These terms are governed by <strong>French law</strong>. Any disputes shall be settled in{' '}
          <strong>Paris</strong>.
        </p>

        <hr className='mt-12' />

        <h2 id='privacy'>Privacy Policy</h2>

        <h3 id='collect'>1. When You Make a Banner</h3>
        <p>We store, until you ask us to delete it:</p>
        <ul>
          <li>
            the <strong>public Trailhead data</strong> the banner or Rewind uses (profile details, badges and
            certifications) and the options you chose;
          </li>
          <li>for a company banner, the team&apos;s totals and the usernames that could not be read.</li>
        </ul>
        <p>
          An image you upload is not kept, unless you save it in your account. One used from a web address is copied for
          7 days. Your IP address is used for a few minutes to limit the number of requests, and our error logs can
          include the username.
        </p>

        <h3 id='account'>2. Your Account</h3>
        <p>You don&apos;t need an account to make a banner. If you create one, we store, until you delete it:</p>
        <ul>
          <li>your Google or GitHub profile: email, name, photo, account ID and GitHub username;</li>
          <li>your Trailhead username, whether you verified it, your setup and your favorite backgrounds;</li>
          <li>your latest banner, for 90 days, and the background images you choose to keep;</li>
          <li>
            your Trailhead figures (badges, certifications, points, trails, rank…) on the days you make a banner, and
            from earlier banners once your profile is verified, to show your progress;
          </li>
          <li>whether your GitHub account starred or sponsors the project, with the amount;</li>
          <li>which banners you made while signed in, and the last notice you dismissed.</li>
        </ul>
        <p>
          We never see your password, and a private sponsorship stays private. To check the star, we may send your
          GitHub username to GitHub. The code that verifies your Trailhead profile is deleted 15 minutes after its last
          use. The photo shown over your banner never leaves your browser.
        </p>
        <p>
          <strong>Showcase your banner</strong> is off unless you turn it on in{' '}
          <a href='/account/trailhead'>Trailhead profile</a>. Your latest banner and your Trailhead username can then
          appear on the home page, for everyone to see, until you turn it off and for 90 days at most. Banners with your
          own image are never shown.
        </p>
        <p>
          You can delete your account at any time in <a href='/account/settings'>Settings</a>, with everything above.
          Banner statistics stay, with the Trailhead username, but no longer linked to an account. If we took your
          banner off the home page ourselves, we keep your Trailhead user ID, so it stays off.
        </p>

        <h3 id='cookies'>3. Cookies & Statistics</h3>
        <ul>
          <li>
            <strong>Cookies:</strong> only if you sign in, to keep you signed in.
          </li>
          <li>
            <strong>In your browser:</strong> your theme, your last Rewind globes, and your setup and image while you
            sign in.
          </li>
          <li>
            <strong>Visits:</strong> Umami counts page views without cookies (page, device, approximate location), and
            Vercel measures how fast pages load.
          </li>
        </ul>

        <h3 id='how'>4. How We Use & Store Data</h3>
        <p>
          We use it to make your banners, run your account, count banners and improve the tool. It is never sold or
          shared with advertisers. Only you can read your account data through the site, except what you showcase.
        </p>
        <p>
          The site runs on <strong>Vercel</strong>, with a <strong>Supabase</strong> database and a short-lived{' '}
          <strong>Upstash</strong> cache. Signing in goes through <strong>Google</strong> or <strong>GitHub</strong>,
          which have their own privacy policies.
        </p>

        <h3 id='rights'>5. Your Rights</h3>
        <p>
          You can ask to see, correct or delete your data, banner statistics included, at{' '}
          <a href='mailto:contact@nabondance.me'>contact@nabondance.me</a>. You can also file a complaint with the CNIL,
          the French data protection authority.
        </p>
      </DocLayout>
    </ContentPage>
  );
}
