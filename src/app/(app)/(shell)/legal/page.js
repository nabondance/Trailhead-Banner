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

const UPDATED = 'December 31, 2026';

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
  { id: 'account', label: 'Your Account' },
  { id: 'cookies', label: 'Cookies & Statistics' },
  { id: 'how', label: 'How We Use Data' },
  { id: 'protect', label: 'How We Store & Protect Data' },
  { id: 'privacy-third-party', label: 'Third-Party Services (Privacy)' },
  { id: 'rights', label: 'Your Rights' },
  { id: 'privacy-changes', label: 'Changes to This Policy' },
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
          <li>The banners you create are yours.</li>
        </ul>

        <h3 id='storage'>2. Data Storage & Privacy</h3>
        <p>
          We store the public Trailhead data used in banners to count them and improve the tool, and what your account
          needs if you create one. We do not sell your data. See the <a href='#privacy'>Privacy Policy</a> below.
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
          <strong>Last Updated:</strong> {UPDATED}
        </p>

        <p>
          Your privacy is important to us. This privacy policy explains what personal data we collect and how we use it.
        </p>

        <h3 id='collect'>1. What Data We Collect</h3>
        <p>
          When you make a banner or a Rewind, we store the <strong>publicly-available Trailhead profile data</strong> it
          uses (profile details, badges and certifications) and the options you chose. We only keep the banner image if
          you are signed in, and an image you upload only if you choose to keep it in your account. If you use an image
          from a web address, we keep a copy of it for 7 days to make your banners faster.
        </p>
        <p>For a company banner, we store the team&apos;s totals and the usernames that could not be read.</p>
        <p>
          We use your IP address for a few minutes to limit the number of requests. If something fails, our error logs
          can include the username.
        </p>

        <h3 id='account'>2. Your Account</h3>
        <p>You don&apos;t need an account to make a banner. If you create one, we store:</p>
        <ul>
          <li>your basic Google or GitHub profile (email, name, photo, account ID and GitHub username);</li>
          <li>your Trailhead username, your saved setup and your favorite backgrounds;</li>
          <li>the image of your latest banner, for 90 days or until you make a new one;</li>
          <li>the background images you choose to keep (up to 5), until you delete them;</li>
          <li>
            your Trailhead figures (badges, superbadges, certifications, points, trails, rank and Agentblazer level) on
            each day you make a banner of your own profile, and from the banners made for it before once you verify it,
            to show your progress;
          </li>
          <li>whether you verified that the Trailhead profile is yours, and when;</li>
          <li>
            if you turn on Showcase your banner, that choice and a smaller copy of your latest banner, for 90 days or
            until you make a new one;
          </li>
          <li>whether your GitHub account starred the project, and when we last checked;</li>
          <li>
            whether your GitHub account sponsors the project, the amount, if it is monthly or one time, and when we last
            checked;
          </li>
          <li>the last &quot;out of date&quot; notice you dismissed;</li>
          <li>which banners you made while signed in.</li>
        </ul>
        <p>We never see your password.</p>
        <p>
          To check the star, we may send your GitHub username to GitHub. We ask for no extra permission on your GitHub
          account. To check the sponsorship, we read the list of our sponsors on GitHub. If yours is private, only you
          see it here.
        </p>
        <p>
          To verify your Trailhead profile, we look for a code in the company name it shows publicly. The code is
          deleted after 15 minutes at most.
        </p>
        <p>
          <strong>Showcase your banner</strong> is off unless you turn it on in{' '}
          <a href='/account/trailhead'>Trailhead profile</a>, once your profile is verified. Your latest banner and your
          Trailhead username can then appear on the home page, for everyone to see. Banners with your own image are
          never shown. When you turn it off, save another Trailhead profile or delete your account, the public copy is
          deleted, and the banner leaves the home page within a few minutes.
        </p>
        <p>
          <strong>Show LinkedIn photo</strong> uses your Google or GitHub photo, in your browser only. It is never part
          of your banner, and we read nothing from LinkedIn.
        </p>
        <p>
          You can delete your account at any time in <a href='/account/settings'>Settings</a>, with everything listed
          above. The statistics of your banners stay, with the Trailhead username, but are no longer linked to an
          account. If we took your banner off the home page ourselves, we keep your Trailhead user ID, so it stays off.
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
            <strong>Visits:</strong> Umami counts page views without cookies, with basic details such as the page, the
            device and the approximate location. Vercel measures how fast pages load.
          </li>
        </ul>

        <h3 id='how'>4. How We Use Data</h3>
        <ul>
          <li>
            <strong>Your account:</strong> to sign you in, fill in your username and setup, show what changed on your
            Trailhead, and let sponsors remove the watermark from their own banner.
          </li>
          <li>
            <strong>Analytics:</strong> to count banners and improve the tool.
          </li>
          <li>
            <strong>No ads:</strong> your data is not sold or shared with advertisers.
          </li>
        </ul>

        <h3 id='protect'>5. How We Store & Protect Data</h3>
        <p>
          The site runs on <strong>Vercel</strong>, with a <strong>Supabase</strong> database and a short-lived{' '}
          <strong>Upstash</strong> cache. Only you can read your account data through the site, except the banner and
          username you choose to showcase.
        </p>
        <p>
          Account data is kept until you delete your account, and banner statistics until you ask us to delete them.
        </p>

        <h3 id='privacy-third-party'>6. Third-Party Services</h3>
        <p>
          This tool pulls data from <strong>Salesforce Trailhead</strong>, and signing in goes through{' '}
          <strong>Google</strong> or <strong>GitHub</strong>. Each has its own privacy policy, and we are not
          responsible for how they handle your data.
        </p>

        <h3 id='rights'>7. Your Rights</h3>
        <p>
          You can ask to see, correct or delete your data, banner statistics included, by contacting us at{' '}
          <a href='mailto:contact@nabondance.me'>contact@nabondance.me</a>. You can also file a complaint with the CNIL,
          the French data protection authority.
        </p>

        <h3 id='privacy-changes'>8. Changes to This Policy</h3>
        <p>We may update this Privacy Policy. If you continue using the Service, you accept the changes.</p>
      </DocLayout>
    </ContentPage>
  );
}
