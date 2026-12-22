export default function Panel({ title, action, children, className = '' }) {
  return (
    <section className={`rounded-xl border bg-card p-5 ${className}`}>
      <div className='mb-4 flex items-center justify-between gap-3'>
        <h2 className='font-semibold'>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
