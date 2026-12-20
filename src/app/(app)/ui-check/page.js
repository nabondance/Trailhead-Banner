import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const swatches = [
  'background',
  'foreground',
  'primary',
  'secondary',
  'muted',
  'accent',
  'brand',
  'highlight',
  'destructive',
  'success',
  'warning',
  'border',
  'input',
  'ring',
];

const Panel = ({ dark }) => (
  <div className={dark ? 'dark' : ''}>
    <div className='bg-background text-foreground p-8 space-y-6 min-h-svh'>
      <h1 className='text-3xl font-bold'>{dark ? 'Dark' : 'Light'} tokens</h1>
      <p className='text-muted-foreground'>Muted text on background.</p>
      <div className='flex flex-wrap gap-3'>
        <Button>Generate banner</Button>
        <Button variant='secondary'>Secondary</Button>
        <Button variant='outline'>Outline</Button>
        <Button variant='ghost'>Ghost</Button>
        <Button variant='destructive'>Delete</Button>
        <Button variant='link'>Link</Button>
      </div>
      <div className='flex gap-2'>
        <Badge>New</Badge>
        <Badge variant='secondary'>Secondary</Badge>
        <Badge variant='outline'>Outline</Badge>
      </div>
      <Input placeholder='Trailhead username' className='max-w-sm' />
      <Card className='max-w-sm'>
        <CardHeader>
          <CardTitle>Card title</CardTitle>
          <CardDescription>Card description in muted text.</CardDescription>
        </CardHeader>
        <CardContent>Card body.</CardContent>
      </Card>
      <div className='grid grid-cols-4 gap-2 lg:grid-cols-7'>
        {swatches.map((s) => (
          <div key={s} className='text-xs'>
            <div className='h-10 rounded-md border' style={{ background: `var(--${s})` }} />
            {s}
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default function Page() {
  return (
    <div className='grid md:grid-cols-2'>
      <Panel />
      <Panel dark />
    </div>
  );
}
