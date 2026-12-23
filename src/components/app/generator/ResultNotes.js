import { Disclosure, IssueLink, Notice } from './feedback';

/** What to know about a generated banner: its warnings, and the certifications to maintain soon. */
export default function ResultNotes({ result: { warnings, maintenance, request } }) {
  return (
    <>
      {warnings.length > 0 && (
        <Disclosure tone='warning' title={`Generated with ${warnings.length} warning${warnings.length > 1 ? 's' : ''}`}>
          <ul className='list-disc space-y-1 pl-5'>
            {warnings.map((warning, i) => (
              <li key={i}>{warning}</li>
            ))}
          </ul>
          <IssueLink warnings={warnings} options={request} />
        </Disclosure>
      )}
      {maintenance.map(({ items }, i) => (
        <Notice
          key={i}
          tone='info'
          title={`${items.length} certification${items.length > 1 ? 's need' : ' needs'} maintenance soon`}
        >
          <ul className='space-y-0.5'>
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Notice>
      ))}
    </>
  );
}
