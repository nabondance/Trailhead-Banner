import { LINK } from './controls';

/** One quiet line for signed-out visitors. `onLeave` keeps what they have in the tab until they are back. */
export default function SignInToKeep({ what, onLeave }) {
  return (
    <p className='text-sm text-muted-foreground'>
      <a href='/login?next=/' onClick={onLeave} className={`max-sm:py-3 ${LINK}`}>
        Sign in
      </a>{' '}
      to keep {what}
    </p>
  );
}
