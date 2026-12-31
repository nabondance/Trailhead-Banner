import Image from 'next/image';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { GitHubMark } from '@/components/app/BrandMarks';
import ContentPage, { PageHeader } from '@/components/app/ContentPage';
import DocLayout from '@/components/app/DocLayout';
import { LinkedInAppSteps, LinkedInComputerSteps } from '@/components/app/LinkedInSteps';
import JsonLd from '@/components/JsonLd';
import faq from '@/data/faq.json';
import { REPO_URL } from '@/utils/account/repo';
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from '@/utils/seoUtils';

export const metadata = pageMetadata({
  title: 'How to Add Trailhead Badges to Your LinkedIn Banner',
  description: 'Step-by-step guide to generating and applying your custom Trailhead LinkedIn banner in minutes.',
  path: '/how-to',
  imageAlt: 'Trailhead Banner – LinkedIn Banner for Salesforce Trailblazers',
});

const MAIN_STEPS = [
  ['Find your username', 'find-username'],
  ['Make your profile public', 'make-profile-public'],
  ['Generate your banner', 'generate-banner'],
  ['Set it on LinkedIn', 'modify-linkedin-banner'],
];

// Other pages, error messages and /llms.txt link to these ids: don't rename them
const SECTIONS = [
  { id: 'find-username', label: 'Find your username' },
  { id: 'make-profile-public', label: 'Make your profile public' },
  { id: 'make-certifications-public', label: 'Make your certifications public' },
  { id: 'generate-banner', label: 'Generate your banner' },
  { id: 'personalize-banner', label: 'Customize it' },
  { id: 'custom-background', label: 'Use your own background' },
  { id: 'modify-linkedin-banner', label: 'Set it on LinkedIn' },
  { id: 'company-banner', label: 'Company banner' },
  { id: 'your-account', label: 'Your account' },
  { id: 'common-issues', label: 'Common issues' },
  { id: 'faq', label: 'FAQ' },
];

const ext = { target: '_blank', rel: 'noopener noreferrer' };

export default function HowToPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd('How-To', '/how-to')} />
      <JsonLd data={faqJsonLd(faq)} />
      <ContentPage>
        <PageHeader title='From your Trailhead profile to your LinkedIn banner' />

        <ol className='mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 max-lg:gap-x-6 max-sm:mt-5 max-sm:flex-col max-sm:items-stretch max-sm:gap-0'>
          {MAIN_STEPS.map(([label, id], i) => (
            <li key={id} className='flex items-center gap-3'>
              {i > 0 && <span aria-hidden='true' className='h-px w-6 bg-border max-lg:hidden' />}
              <a href={`#${id}`} className='group flex items-baseline gap-2 hover:text-brand max-sm:w-full max-sm:py-2'>
                <span className='font-brand text-lg text-brand max-sm:w-4'>{i + 1}</span>
                <span className='font-medium underline-offset-4 group-hover:underline'>{label}</span>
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
              src='/assets/how-to/how-to-username.webp'
              alt='A Trailhead profile, with the username boxed at the end of its address'
              width={625}
              height={239}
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
                Click <strong>Download</strong>. On iPhone, tap <strong>Save image</strong>, then{' '}
                <strong>Save Image</strong> in the menu: the banner goes to your Photos.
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
            <p>
              Signed in, click <strong>Keep in my account</strong> under your image to use it again later. You can keep
              2 images, or 5 if you <a href='#your-account'>star the project on GitHub</a>.
            </p>
          </section>

          <section id='modify-linkedin-banner'>
            <h2>Set it on LinkedIn</h2>
            <p>
              Turn on <strong>Show LinkedIn photo</strong> under your banner to see what your profile photo will cover,
              on a computer and in the app. The photo is not in the banner you download. If it covers certifications,
              click <strong>Move certifications clear of it</strong>.
            </p>
            <div className='flex flex-col gap-8 sm:flex-col-reverse [&_h3]:mt-0'>
              <div>
                <h3>In the LinkedIn app</h3>
                <LinkedInAppSteps />
                <Image
                  src='/assets/how-to/how-to-linkedin-app.webp'
                  alt='A LinkedIn profile in the phone app, with the pencil icon boxed at the right of the banner'
                  width={402}
                  height={158}
                  className='mt-4 rounded-lg border'
                />
              </div>
              <div>
                <h3>On a computer</h3>
                <LinkedInComputerSteps />
                <Image
                  src='/assets/how-to/how-to-linkedin-desktop.webp'
                  alt='A LinkedIn profile on a computer, with the pencil icon boxed at the top right of the banner'
                  width={794}
                  height={280}
                  className='mt-4 rounded-lg border'
                />
              </div>
            </div>
          </section>

          <section id='company-banner'>
            <h2>Make a company banner</h2>
            <p>
              One banner for a whole team: the certifications, superbadges and Agentblazer levels of every teammate.
            </p>
            <ol>
              <li>
                Open the <a href='/company'>company banner</a> page.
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
              <li>
                In <a href='/account/banner'>My banner</a>, change the options and see your banner change with them.
                Click <strong>Save and generate</strong> to keep them and get your banner.
              </li>
              <li>
                Your username and your saved setup are filled in on the generator, and your username on Trailhead
                Rewind.
              </li>
              <li>
                <a href='/account'>Your space</a> keeps your latest banner, to download again or regenerate with
                today&apos;s stats. It tells you when that banner is out of date: a new rank, certifications,
                superbadges or badges.
              </li>
              <li>
                <strong>Your progress</strong> there shows how your badges, superbadges and certifications grow. It adds
                a point on each day you make a banner of your own profile while signed in. To add the banners already
                made for your profile, verify it in <a href='/account/trailhead'>Trailhead profile</a>: you put a code
                in your Trailhead company name for a minute.
              </li>
              <li>
                Once your profile is verified, turn on <strong>Showcase your banner</strong> there to let your latest
                banner appear on the home page, with your username. Banners with your own image are not shown.
              </li>
              <li>
                Keep your own background images: 2, or 5 if you star the project on GitHub. Connect GitHub in{' '}
                <a href='/account/settings'>Settings</a>, then click <strong>Check again</strong> after you star it.
              </li>
              <li>
                If you <a href='/sponsors'>sponsor the project</a> on GitHub, you can remove the watermark from your own
                banner. Connect GitHub in <a href='/account/settings'>Settings</a>, verify your{' '}
                <a href='/account/trailhead'>Trailhead profile</a>, then turn it on in the Background options of My
                banner.
              </li>
              <li>
                Tap the heart on a background in the <a href='/gallery'>Gallery</a> to keep it in your favorites.
              </li>
              <li>You can delete your account at any time from Settings.</li>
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
            <Accordion className='[&_h3]:m-0'>
              {faq.map(({ question, answer, link }) => (
                <AccordionItem key={question} value={question}>
                  <AccordionTrigger className='gap-4 py-3 text-base'>{question}</AccordionTrigger>
                  <AccordionContent hiddenUntilFound className='pb-4 text-base [&_p]:m-0'>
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

          <aside
            id='further-assistance'
            className='mt-14 flex flex-wrap items-center gap-4 rounded-xl border bg-card p-5'
          >
            <GitHubMark className='size-8 shrink-0' />
            <div className='flex-1 max-sm:basis-2/3'>
              <p className='m-0 font-medium text-foreground'>Still stuck?</p>
              <p className='m-0 text-sm'>Open an issue on GitHub with your username and what you see.</p>
            </div>
            <Button
              variant='outline'
              className='max-sm:h-11 max-sm:w-full'
              nativeButton={false}
              render={<a href={`${REPO_URL}/issues/new`} {...ext} />}
            >
              Open an issue
            </Button>
          </aside>
        </DocLayout>
      </ContentPage>
    </>
  );
}
