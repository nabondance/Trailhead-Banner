/** Why a globe could not be built, the text only: `state` is 'private' or 'invalid'. */
export default function BuildError({ error }) {
  if (error.state !== 'private') return error.message;
  return (
    <>
      This Trailhead profile is private, so its data can&apos;t be read.{' '}
      <a
        href='/how-to#make-profile-public'
        className='font-medium text-foreground underline decoration-primary underline-offset-4'
      >
        Make it public
      </a>
    </>
  );
}
