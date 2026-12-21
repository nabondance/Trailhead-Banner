'use client';

import Image from 'next/image';
import { ArrowRight, Globe, Search, Sparkles } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import faq from '@/data/faq.json';
import Shell from '../home-draft/Shell';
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
  ['common-issues', 'Common issues'],
  ['faq', 'FAQ'],
];

const ext = { target: '_blank', rel: 'noopener noreferrer' };

export default function HowToDraft({ brandFont, stars }) {
  return (
    <Shell brandFont={brandFont} stars={stars} content={1024}>
      <main className='mx-auto w-full max-w-5xl px-4 pt-14'>
        <PageHeader
          brandFont={brandFont}
          eyebrow='How-To'
          title='From your Trailhead profile to your LinkedIn banner'
          intro='Four steps, about two minutes. Everything else on this page is for when something does not go as planned.'
        />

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
              {faq.map(({ question, answer, link }) => (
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
