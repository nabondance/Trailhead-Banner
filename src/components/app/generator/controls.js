'use client';

import { useId } from 'react';
import { GripVertical, Image as ImageIcon, Info, Plus, Upload, X } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export const LINK = 'font-medium text-foreground underline decoration-primary underline-offset-4';

export function Hint({ about, children }) {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={100}
        render={<button type='button' aria-label={`More information: ${about}`} />}
        className='relative rounded-full text-muted-foreground outline-none after:absolute after:-inset-[15px] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:after:-inset-1'
      >
        <Info className='size-3.5' />
      </PopoverTrigger>
      <PopoverContent side='top' className='w-64'>
        {children}
      </PopoverContent>
    </Popover>
  );
}

export function Row({ label, info, children, sub, htmlFor }) {
  const As = htmlFor ? 'label' : 'div';
  return (
    <As
      htmlFor={htmlFor}
      className={`flex min-h-9 items-center justify-between gap-4 max-sm:min-h-11 ${sub ? 'border-l-2 pl-4' : ''}`}
    >
      <span className='flex items-center gap-1.5 text-sm'>
        {label}
        {info && <Hint about={label}>{info}</Hint>}
      </span>
      {children}
    </As>
  );
}

export function SwitchRow({ label, info, checked, onChange, sub }) {
  const id = useId();
  return (
    <Row htmlFor={id} label={label} info={info} sub={sub}>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </Row>
  );
}

// wrap: on phones the choices become separate pills on two lines instead of one wide bar
export function Seg({ label, value, onChange, options, wrap }) {
  return (
    <ToggleGroup
      aria-label={label}
      value={[value]}
      onValueChange={(v) => v[0] && onChange(v[0])}
      variant='outline'
      size='sm'
      spacing={0}
      className={wrap ? 'max-sm:max-w-64 max-sm:flex-wrap max-sm:gap-2' : ''}
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          className={`px-3 max-sm:h-10 data-pressed:bg-primary/20 data-pressed:font-medium data-pressed:text-foreground ${
            wrap ? 'max-sm:rounded-lg! max-sm:border-l!' : ''
          }`}
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function Pick({ label, value, onChange, options, className = 'w-40' }) {
  return (
    <Select value={value} onValueChange={onChange} items={options}>
      <SelectTrigger aria-label={label} className={`max-sm:h-10! ${className}`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function NumberField({ label, value, onChange, placeholder }) {
  return (
    <Input
      type='number'
      min='1'
      inputMode='numeric'
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className='h-8 w-24 bg-card max-sm:h-10'
    />
  );
}

/** Props that let an element take a dropped file. */
export const dropTarget = (onFile) => ({
  onDragOver: (e) => e.preventDefault(),
  onDrop: (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]);
  },
});

/** The hidden input of a label that chooses an image file. */
export function FileInput({ onFile }) {
  return (
    <input
      type='file'
      accept='image/*'
      className='sr-only'
      onChange={(e) => {
        if (e.target.files[0]) onFile(e.target.files[0]);
        // So picking the same file again still counts as a change
        e.target.value = '';
      }}
    />
  );
}

/** A large zone to choose a file, then one line with its name and "Replace" once there is one (`chosen`). */
export function UploadZone({ title, hint, chosen, fileName, onFile }) {
  if (chosen) {
    return (
      <label {...dropTarget(onFile)} className='group flex cursor-pointer items-center gap-2 text-sm'>
        <ImageIcon className='size-4 shrink-0 text-muted-foreground' />
        <span className='min-w-0 flex-1 truncate'>{fileName || 'Your image'}</span>
        <span
          className={buttonVariants({
            variant: 'outline',
            className:
              'group-focus-within:border-ring group-focus-within:ring-3 group-focus-within:ring-ring/50 max-sm:h-11',
          })}
        >
          <Upload /> Replace
        </span>
        <FileInput onFile={onFile} />
      </label>
    );
  }
  return (
    <label
      {...dropTarget(onFile)}
      className='flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed p-6 text-center text-sm text-muted-foreground focus-within:border-ring hover:border-primary'
    >
      <Upload className='size-5' />
      <span>
        <span className={LINK}>{title}</span>
        <span className='max-sm:hidden'> or drop it here</span>
      </span>
      <span className='text-xs'>{hint}</span>
      <FileInput onFile={onFile} />
    </label>
  );
}

function SortableRow({ item, index, onRemove }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-2 rounded-md border bg-card px-2 py-1.5 text-sm max-sm:gap-0 max-sm:p-0 ${
        isDragging ? 'relative z-10 border-primary shadow-lg' : ''
      }`}
    >
      <button
        ref={setActivatorNodeRef}
        type='button'
        aria-label={`Reorder ${item.label}`}
        className='cursor-grab touch-none rounded p-1 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing max-sm:p-3.5'
        {...attributes}
        {...listeners}
      >
        <GripVertical className='size-4' />
      </button>
      <span className='w-4 text-center text-xs text-muted-foreground tabular-nums'>{index + 1}</span>
      <span className='flex-1 max-sm:pl-2'>{item.label}</span>
      <button
        type='button'
        aria-label={`Remove ${item.label}`}
        onClick={onRemove}
        className='rounded p-1 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-sm:p-[15px]'
      >
        <X className='size-3.5' />
      </button>
    </li>
  );
}

/** An ordered choice (counters, stamp categories): sortable rows, and the unused items as chips below. */
export function ItemPicker({ selected, onChange, config, max, plural }) {
  const available = config.filter((c) => !selected.some((s) => s.id === c.id));
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const from = selected.findIndex((c) => c.id === active.id);
    const to = selected.findIndex((c) => c.id === over.id);
    onChange(arrayMove(selected, from, to));
  };
  return (
    <div className='space-y-3'>
      <DndContext id={useId()} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={selected.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          <ol className='space-y-1.5'>
            {selected.map((c, i) => (
              <SortableRow
                key={c.id}
                item={c}
                index={i}
                onRemove={() => onChange(selected.filter((s) => s.id !== c.id))}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
      <p className='text-xs text-muted-foreground'>
        {selected.length}/{max} {plural}. Drag to reorder: the banner follows this order.
      </p>
      {available.length > 0 && (
        <div className='flex flex-wrap gap-1.5 max-sm:gap-2'>
          {available.map((c) => (
            <button
              key={c.id}
              type='button'
              disabled={selected.length >= max}
              onClick={() => onChange([...selected, c])}
              className='relative flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs outline-none hover:border-primary focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 max-sm:h-9 max-sm:px-3 max-sm:text-sm max-sm:after:absolute max-sm:after:inset-x-0 max-sm:after:-inset-y-[5px]'
            >
              <Plus className='size-3' /> {c.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
