'use client';

import { useState } from 'react';
import { Cookie, Database, Scale, Trash2 } from 'lucide-react';
import Shell, { DraftPanel } from '../home-draft/Shell';
import { DocLayout, PageHeader } from '../home-draft/Content';

const SECTIONS = [
  ['terms', 'Terms and conditions'],
  ['use', 'Use of the service'],
  ['storage', 'Data storage and privacy'],
  ['warranty', 'No warranty'],
  ['third-party', 'Third-party services'],
  ['changes', 'Changes and termination'],
  ['law', 'Governing law'],
  ['privacy', 'Privacy policy'],
  ['collect', 'What we collect'],
  ['how', 'How we use data'],
  ['protect', 'How we store it'],
  ['rights', 'Your rights'],
];

const SUMMARY = [
  [Database, 'Public Trailhead data only', 'We read what your public Trailhead profile shows, nothing else.'],
  [Cookie, 'No cookies, no tracking', 'No ads, no selling or sharing of your data.'],
  [
    Trash2,
    'Deletion on request',
    <>
      Ask and we delete your data:
      <a href='mailto:contact@nabondance.me' className='mt-0.5 block font-medium text-foreground hover:underline'>
        contact@nabondance.me
      </a>
    </>,
  ],
  [Scale, 'French law', 'Not affiliated with or endorsed by Salesforce.'],
];

export default function LegalDraft({ brandFont, stars }) {
  const [summary, setSummary] = useState('cards');
  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      content={1024}
      panel={<DraftPanel rows={[['Summary', summary, setSummary, ['cards', 'text', 'list', 'none']]]} />}
    >
      <main className='mx-auto w-full max-w-5xl px-4 pt-14'>
        <PageHeader
          brandFont={brandFont}
          eyebrow='Legal'
          title='Terms and privacy'
          intro='Last updated February 1, 2025.'
        />
        {summary === 'cards' && (
          <ul className='mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
            {SUMMARY.map(([Icon, title, text]) => (
              <li key={title} className='rounded-xl border bg-card p-4'>
                <Icon className='size-5 text-brand' />
                <p className='mt-3 font-medium'>{title}</p>
                <p className='mt-1 text-sm text-muted-foreground'>{text}</p>
              </li>
            ))}
          </ul>
        )}
        {summary === 'text' && (
          <p className='mt-8 max-w-2xl border-l-2 border-brand pl-4 text-lg'>
            We only read your public Trailhead data. No cookies, no tracking, no ads, and your data is never sold or
            shared. Ask and we delete it:{' '}
            <a href='mailto:contact@nabondance.me' className='underline decoration-brand underline-offset-4'>
              contact@nabondance.me
            </a>
            . French law applies, and Trailhead Banner is not affiliated with Salesforce.
          </p>
        )}
        {summary === 'list' && (
          <dl className='mt-8 max-w-2xl divide-y border-y text-sm'>
            {SUMMARY.map(([, title, text]) => (
              <div key={title} className='grid gap-1 py-3 sm:grid-cols-[220px_1fr] sm:gap-6'>
                <dt className='font-medium'>{title}</dt>
                <dd className='text-muted-foreground'>{text}</dd>
              </div>
            ))}
          </dl>
        )}

        <DocLayout sections={SECTIONS}>
          <h2 id='terms'>Terms and conditions</h2>
          <p>
            Welcome to <strong>Trailhead Banner</strong>. By using our website, you agree to the following terms and
            conditions.
          </p>
          <h3 id='use'>1. Use of the service</h3>
          <p>The service is free to use, but you must follow these conditions:</p>
          <ul>
            <li>
              You agree to use the service lawfully and ethically (e.g., no spamming, automated scraping, or misuse of
              generated banners).
            </li>
            <li>
              You retain ownership of the banners you create. However, we may store publicly-available profile data for
              analytics.
            </li>
          </ul>
          <h3 id='storage'>2. Data storage and privacy</h3>
          <p>We store Trailhead usernames and associated data for analytics purposes.</p>
          <p>
            We do <strong>not</strong> use cookies or track personal browsing behavior.
          </p>
          <p>
            Data is not shared with third parties, except as required for analytics or by law (see the{' '}
            <a href='#privacy'>privacy policy</a> below).
          </p>
          <h3 id='warranty'>3. No warranty and limitation of liability</h3>
          <p>
            The service is provided <strong>as is</strong>, without warranties. We <strong>do not guarantee</strong>{' '}
            uptime, performance, or the accuracy of Trailhead data. We are <strong>not liable</strong> for any damages,
            losses, or issues resulting from using the service.
          </p>
          <h3 id='third-party'>4. Third-party services</h3>
          <p>
            The service interacts with <strong>Salesforce Trailhead</strong>, but we are{' '}
            <strong>not affiliated with or endorsed by Salesforce</strong>. Any issues related to Trailhead data should
            be addressed directly with Salesforce.
          </p>
          <h3 id='changes'>5. Changes and termination</h3>
          <p>
            We may update these terms at any time. Continued use of the service means you accept any changes. We reserve
            the right to modify, suspend, or discontinue the service without notice.
          </p>
          <h3 id='law'>6. Governing law</h3>
          <p>
            These terms are governed by <strong>French law</strong>. Any disputes shall be settled in{' '}
            <strong>Paris</strong>.
          </p>

          <hr />

          <h2 id='privacy'>Privacy policy</h2>
          <p>Your privacy is important to us. This policy explains what personal data we collect and how we use it.</p>
          <h3 id='collect'>1. What data we collect</h3>
          <p>
            We store <strong>publicly-available Trailhead profile data</strong> for analytics. We do not collect any
            private or off-platform personal data.
          </p>
          <h3 id='how'>2. How we use data</h3>
          <ul>
            <li>
              <strong>Analytics:</strong> we analyze Trailhead data to improve the tool.
            </li>
            <li>
              <strong>No ads, no third-party sharing:</strong> your data is not sold or shared with advertisers.
            </li>
          </ul>
          <h3 id='protect'>3. How we store and protect data</h3>
          <p>
            Data is stored securely on <strong>a cloud database</strong>. No cookies or personal tracking is used. This
            tool pulls data from Salesforce Trailhead, which has its own privacy policies.
          </p>
          <h3 id='rights'>4. Your rights</h3>
          <p>
            You can request <strong>data deletion</strong> by contacting us at{' '}
            <a href='mailto:contact@nabondance.me'>contact@nabondance.me</a>. We may update this policy; if you continue
            using the service, you accept the changes.
          </p>
        </DocLayout>
      </main>
    </Shell>
  );
}
