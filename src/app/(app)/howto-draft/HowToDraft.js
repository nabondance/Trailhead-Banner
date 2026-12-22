'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowRight, Globe, ImageIcon, Search, Sparkles } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import faq from '@/data/faq.json';
import Shell, { DraftPanel } from '../home-draft/Shell';
import { DocLayout, PageHeader } from '../home-draft/Content';
import { GitHubMark } from '../home-draft/HomeDraft';

const QUICK = [
  [Search, 'Find your username', 'find-username'],
  [Globe, 'Make your profile public', 'make-profile-public'],
  [Sparkles, 'Generate your banner', 'generate-banner'],
  [ArrowRight, 'Set it on LinkedIn', 'modify-linkedin-banner'],
];

const SECTIONS = [
  ['find-username', 'Find your username'],
  ['make-profile-public', 'Make your profile public'],
  ['make-certifications-public', 'Make your certifications public'],
  ['generate-banner', 'Generate your banner'],
  ['personalize-banner', 'Customize it'],
  ['custom-background', 'Use your own background'],
  ['modify-linkedin-banner', 'Set it on LinkedIn'],
  ['company-banner', 'Company banner'],
  ['your-account', 'Your account'],
  ['common-issues', 'Common issues'],
  ['faq', 'FAQ'],
];

const ext = { target: '_blank', rel: 'noopener noreferrer' };

// Already answered under "Common issues"
const FAQ = faq.filter(
  ({ question }) =>
    question !== 'Why are my certifications missing from the banner?' &&
    question !== 'Why does Trailhead Banner say my profile is private?'
);

// Placeholder until the real capture is taken (needs signed-in Trailhead and LinkedIn accounts)
function Shot({ label }) {
  return (
    <div className='mt-4 flex aspect-[625/300] max-w-[625px] flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed bg-card text-center text-sm text-muted-foreground'>
      <ImageIcon className='size-6' />
      Screenshot to add: {label}
    </div>
  );
}

export default function HowToDraft({ brandFont, stars }) {
  const [quick, setQuick] = useState('cards');
  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      content={1024}
      panel={<DraftPanel rows={[['Quick steps', quick, setQuick, ['cards', 'steps', 'none']]]} />}
    >
      <main className='mx-auto w-full max-w-5xl px-4 pt-14'>
        <PageHeader
          brandFont={brandFont}
          eyebrow='How-To'
          title='From your Trailhead profile to your LinkedIn banner'
        />

        {quick === 'cards' && (
          <ol className='mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
            {QUICK.map(([Icon, label, id], i) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className='group flex h-full flex-col gap-3 rounded-xl border bg-card p-4 hover:border-primary'
                >
                  <span className='flex items-center justify-between'>
                    <span className='flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground'>
                      {i + 1}
                    </span>
                    <Icon className='size-4 text-muted-foreground group-hover:text-foreground' />
                  </span>
                  <span className='font-medium'>{label}</span>
                </a>
              </li>
            ))}
          </ol>
        )}
        {quick === 'steps' && (
          <ol className='mt-8 flex flex-wrap items-center gap-x-3 gap-y-2'>
            {QUICK.map(([, label, id], i) => (
              <li key={id} className='flex items-center gap-3'>
                {i > 0 && <span aria-hidden='true' className='h-px w-6 bg-border' />}
                <a href={`#${id}`} className='group flex items-baseline gap-2 hover:text-brand'>
                  <span className={`${brandFont} text-lg text-brand`}>{i + 1}</span>
                  <span className='font-medium underline-offset-4 group-hover:underline'>{label}</span>
                </a>
              </li>
            ))}
          </ol>
        )}

        <DocLayout sections={SECTIONS}>
          <section id='find-username'>
            <h2>Find your Trailhead username</h2>
            <ol>
              <li>Log in to Trailhead.</li>
              <li>
                Open{' '}
                <a href='https://www.salesforce.com/trailblazer/profile' {...ext}>
                  your Trailhead profile
                </a>
                .
              </li>
              <li>
                Your username is the end of the address, after <code>salesforce.com/trailblazer/</code>. You can also
                paste the whole profile URL in the banner form.
              </li>
            </ol>
            <Image
              src='/assets/how-to/how-to-username.png'
              alt='Where to find the Trailhead username'
              width={625}
              height={300}
              className='mt-4 rounded-lg border'
            />
          </section>

          <section id='make-profile-public'>
            <h2>Make your Trailhead profile public</h2>
            <p>Trailhead Banner only reads public profiles.</p>
            <ol>
              <li>Log in to Trailhead.</li>
              <li>
                Open{' '}
                <a href='https://www.salesforce.com/trailblazer/settings' {...ext}>
                  your Trailhead settings
                </a>
                .
              </li>
              <li>
                Under <strong>Your Profile Privacy</strong>, select <strong>Public</strong>.
              </li>
            </ol>
            <Shot label='Trailhead settings, Your Profile Privacy set to Public' />
          </section>

          <section id='make-certifications-public'>
            <h2>Make your certifications public</h2>
            <p>Certifications have their own privacy setting, on Trailhead Academy.</p>
            <ol>
              <li>
                Open{' '}
                <a href='https://trailheadacademy.salesforce.com/profile' {...ext}>
                  your Trailhead Academy profile
                </a>
                .
              </li>
              <li>
                Under <strong>Certification Privacy</strong>, select{' '}
                <strong>Make my certifications public to all</strong>.
              </li>
            </ol>
            <Shot label='Trailhead Academy profile, Certification Privacy' />
          </section>

          <section id='generate-banner'>
            <h2>Generate your banner</h2>
            <ol>
              <li>Type your Trailhead username (or paste your profile URL) on the home page.</li>
              <li>
                Click <strong>Generate banner</strong>.
              </li>
              <li>
                Click <strong>Download</strong>.
              </li>
            </ol>
          </section>

          <section id='personalize-banner'>
            <h2>Customize it</h2>
            <p>
              Open <strong>Customize your banner</strong> under the field: background, counters, rank, superbadges,
              stamps and certifications each have their own tab. Generate again to see the result.
            </p>
          </section>

          <section id='custom-background'>
            <h2>Use your own background</h2>
            <ol>
              <li>
                In <strong>Customize your banner</strong>, open the <strong>Background</strong> tab.
              </li>
              <li>
                Pick <strong>Upload</strong> or <strong>URL</strong>.
              </li>
              <li>Choose your image (1584 x 396 pixels works best), then generate.</li>
            </ol>
          </section>

          <section id='modify-linkedin-banner'>
            <h2>Set it on LinkedIn</h2>
            <ol>
              <li>
                Open{' '}
                <a href='https://www.linkedin.com/in/me/' {...ext}>
                  your LinkedIn profile
                </a>
                .
              </li>
              <li>Click the pencil icon on your banner.</li>
              <li>
                Click <strong>Change photo</strong>, upload your new banner, then <strong>Save</strong>.
              </li>
            </ol>
            <Shot label='LinkedIn profile, the pencil on the banner' />
          </section>

          <section id='company-banner'>
            <h2>Make a company banner</h2>
            <p>
              One banner for a whole team: the certifications, superbadges and Agentblazer levels of every teammate.
            </p>
            <ol>
              <li>
                Open the <a href='/company-draft'>company banner</a> page.
              </li>
              <li>
                Add your teammates&apos; Trailhead usernames: type one and press Enter, or paste a list. Each one is
                checked right away: found, private or not found.
              </li>
              <li>
                Optional: in <strong>Customize your banner</strong>, add your company logo, or turn on the CSV export of
                the team data.
              </li>
              <li>
                Click <strong>Generate banner</strong>, then <strong>Download</strong>.
              </li>
            </ol>
            <p>
              Teammates with a private profile are left out, and the result says who and why. They can follow{' '}
              <a href='#make-profile-public'>Make your profile public</a>.
            </p>
          </section>

          <section id='your-account'>
            <h2>Your account</h2>
            <p>You don&apos;t need an account to make a banner. A free account keeps your setup for next time.</p>
            <ol>
              <li>
                Click <strong>Sign in</strong> at the top right and continue with Google or GitHub. There is no
                password.
              </li>
              <li>Add your Trailhead username once.</li>
            </ol>
            <p>Then:</p>
            <ul>
              <li>Your username and your setup are filled in on the generator.</li>
              <li>
                <a href='/account-draft'>Your space</a> shows your latest banner, what is new on your Trailhead since
                then, and the banners you made.
              </li>
              <li>
                Tap the heart on a background in the <a href='/gallery-draft'>Gallery</a> to keep it in your favorites.
              </li>
              <li>You can delete your account at any time from Settings, with all its data.</li>
            </ul>
          </section>

          <section id='common-issues'>
            <h2>Common issues</h2>
            <ul>
              <li>
                <strong>Profile is private:</strong> see <a href='#make-profile-public'>Make your profile public</a>.
              </li>
              <li>
                <strong>Certifications missing:</strong> see{' '}
                <a href='#make-certifications-public'>Make your certifications public</a>.
              </li>
              <li>
                <strong>Username not found:</strong> check it is your username, not your email address.
              </li>
              <li>
                <strong>Something else failed:</strong> refresh the page and try again.
              </li>
            </ul>
          </section>

          <section id='faq'>
            <h2>Frequently asked questions</h2>
            <Accordion className='not-prose'>
              {FAQ.map(({ question, answer, link }) => (
                <AccordionItem key={question} value={question}>
                  <AccordionTrigger className='text-base'>{question}</AccordionTrigger>
                  <AccordionContent>
                    <p>
                      {answer}{' '}
                      {link && (
                        <a href={link.href} {...(link.href.startsWith('http') ? ext : {})}>
                          {link.label}
                        </a>
                      )}
                    </p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          <aside className='mt-14 flex flex-wrap items-center gap-4 rounded-xl border bg-card p-5'>
            <GitHubMark className='size-8 shrink-0' />
            <div className='flex-1'>
              <p className='m-0 font-medium text-foreground'>Still stuck?</p>
              <p className='m-0 text-sm'>Open an issue on GitHub with your username and what you see.</p>
            </div>
            <Button
              variant='outline'
              nativeButton={false}
              render={<a href='https://github.com/nabondance/Trailhead-Banner/issues/new' {...ext} />}
            >
              Open an issue
            </Button>
          </aside>
        </DocLayout>
      </main>
    </Shell>
  );
}
