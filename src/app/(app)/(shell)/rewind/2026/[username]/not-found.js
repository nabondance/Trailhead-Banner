import NotFoundContent from '@/components/app/NotFoundContent';
import { PageDots } from '@/components/app/NotFoundDots';

// Here and not at the shell's level: Next loads a not-found file's client code on every page below it.
// -mb-16 cancels the shell's bottom padding, the content is already a screen high
export default function RewindNotFound() {
  return (
    <div className='-mb-16 flex flex-col'>
      <PageDots />
      <NotFoundContent />
    </div>
  );
}
