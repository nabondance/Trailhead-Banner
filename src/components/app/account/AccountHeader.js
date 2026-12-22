export default function AccountHeader({ title, children }) {
  return (
    <div className='flex min-h-11 flex-wrap items-center justify-between gap-4'>
      <h1 className='font-brand text-3xl'>{title}</h1>
      {children}
    </div>
  );
}
