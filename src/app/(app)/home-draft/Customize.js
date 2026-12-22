'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import { GripVertical, Info, Plus, RotateCcw, Upload, X } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import banners from '@/data/banners.json';
import COUNTERS from '@/data/counters.json';
import STAMP_CATEGORIES from '@/data/stampCategories.json';
import { PROCEDURAL_STYLES } from '@/banner/procedural/styles';

const STANDARD_COUNTERS = COUNTERS.filter((c) => !c.allowedIn || c.allowedIn.includes('standard'));
const byIds = (list, ids) => ids.map((id) => list.find((c) => c.id === id));

const DEFAULTS = {
  backgroundKind: 'library',
  backgroundLibraryUrl: banners[5].src,
  backgroundColor: '#5badd6',
  customBackgroundImageUrl: '',
  proceduralStyle: PROCEDURAL_STYLES[0].id,
  selectedCounters: STANDARD_COUNTERS.filter((c) => c.defaultSelected),
  displayRankLogo: true,
  displayAgentblazerRank: true,
  agentblazerRankDisplay: 'current',
  displaySfdxHardisBadge: true,
  displaySuperbadges: true,
  displayLastXSuperbadges: false,
  lastXSuperbadges: '',
  superbadgeAlignment: 'left',
  displayStamps: false,
  selectedStampCategories: STAMP_CATEGORIES.filter((c) => c.defaultSelected),
  maxStampsToDisplay: '',
  displaySalesforceCertifications: true,
  displayAccreditedProfessionalCertifications: true,
  includeExpiredCertifications: false,
  includeRetiredCertifications: false,
  displayLastXCertifications: false,
  lastXCertifications: '',
  certificationSort: 'date',
  certificationSortOrder: 'descendant',
  certificationAlignment: 'center',
};

const PRESETS = [
  { name: 'Classic', hint: 'Rank, counters, certifications', apply: {} },
  {
    name: 'Cert showcase',
    hint: 'Certifications first',
    apply: {
      selectedCounters: byIds(STANDARD_COUNTERS, ['certification', 'badge']),
      displaySuperbadges: false,
      includeExpiredCertifications: true,
      certificationSort: 'category',
    },
  },
  {
    name: 'Minimalist',
    hint: 'Rank and a few counters',
    apply: {
      selectedCounters: byIds(STANDARD_COUNTERS, ['badge', 'certification']),
      displaySuperbadges: false,
      displayAgentblazerRank: false,
      displaySfdxHardisBadge: false,
      displayLastXCertifications: true,
      lastXCertifications: '5',
    },
  },
  {
    name: 'Community',
    hint: 'Stamps and community stats',
    apply: {
      selectedCounters: byIds(STANDARD_COUNTERS, ['badge', 'best-answer', 'answer', 'follower']),
      displayStamps: true,
    },
  },
];

const KINDS = [
  { value: 'library', label: 'Library' },
  { value: 'upload', label: 'Upload' },
  { value: 'customUrl', label: 'URL' },
  { value: 'procedural', label: 'Procedural' },
  { value: 'monochromatic', label: 'Solid color' },
];
const ALIGN = [
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
  { value: 'right', label: 'Right' },
];
const SORTS = [
  { value: 'date', label: 'Date' },
  { value: 'category', label: 'Category' },
  { value: 'product', label: 'Product' },
  { value: 'difficulty', label: 'Difficulty' },
];
const ORDERS = [
  { value: 'descendant', label: 'Newest first' },
  { value: 'ascendant', label: 'Oldest first' },
];
const AGENTBLAZER = [
  { value: 'current', label: 'Current' },
  { value: 'allTimeHigh', label: 'All-time high' },
];
const STYLES = PROCEDURAL_STYLES.map((s) => ({ value: s.id, label: s.name }));

const labelOf = (list, value) => list.find((o) => o.value === value)?.label;

function Hint({ children }) {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={100}
        render={<button type='button' aria-label='More information' />}
        className='relative text-muted-foreground after:absolute after:-inset-[15px] hover:text-foreground sm:after:-inset-1'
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
        {info && <Hint>{info}</Hint>}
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
export function Seg({ value, onChange, options, wrap }) {
  return (
    <ToggleGroup
      value={[value]}
      onValueChange={(v) => v[0] && onChange(v[0])}
      variant='outline'
      size='sm'
      spacing={0}
      className={wrap ? 'max-sm:max-w-64 max-sm:flex-wrap max-sm:gap-2' : ''}
    >
      {options.map((o) => (
        <ToggleGroupItem
          key={o.value}
          value={o.value}
          className={`px-3 max-sm:h-10 data-pressed:bg-primary/10 data-pressed:font-medium data-pressed:text-primary ${
            wrap ? 'max-sm:rounded-lg! max-sm:border-l!' : ''
          }`}
        >
          {o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

function Pick({ value, onChange, options, className }) {
  return (
    <Select value={value} onValueChange={onChange} items={options}>
      <SelectTrigger className={`max-sm:h-10! ${className ?? 'w-40'}`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function NumberField({ value, onChange, placeholder }) {
  return (
    <Input
      type='number'
      min='1'
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className='h-8 w-24 bg-card max-sm:h-10'
    />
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
        className='cursor-grab touch-none rounded p-1 text-muted-foreground hover:text-foreground active:cursor-grabbing max-sm:p-3.5'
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
        className='rounded p-1 text-muted-foreground hover:text-foreground max-sm:p-[15px]'
      >
        <X className='size-3.5' />
      </button>
    </li>
  );
}

function ItemPicker({ selected, onChange, config, max, noun = 'counter' }) {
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
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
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
        {selected.length}/{max} {noun}s. Drag to reorder: the banner follows this order.
      </p>
      {available.length > 0 && (
        <div className='flex flex-wrap gap-1.5 max-sm:gap-2'>
          {available.map((c) => (
            <button
              key={c.id}
              type='button'
              disabled={selected.length >= max}
              onClick={() => onChange([...selected, c])}
              className='relative flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs hover:border-primary disabled:opacity-40 max-sm:h-9 max-sm:px-3 max-sm:text-sm max-sm:after:absolute max-sm:after:-inset-y-[5px] max-sm:after:inset-x-0'
            >
              <Plus className='size-3' /> {c.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Phones: a = rows swiping sideways, b = 2 columns all shown, c = the desktop scrolling box with 2 columns
const LIBRARY_LAYOUT = {
  a: 'max-sm:max-h-none max-sm:auto-cols-[max(43%,132px)] max-sm:grid-flow-col max-sm:grid-cols-none max-sm:grid-rows-3 max-sm:snap-x max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:p-1 max-sm:pb-3 max-sm:*:snap-start max-sm:*:scroll-ml-1',
  b: 'max-sm:max-h-none max-sm:grid-cols-2',
  c: 'max-sm:grid-cols-2',
};

function BackgroundSection({ o, set, library = 'a' }) {
  const current = banners.find((b) => b.src === o.backgroundLibraryUrl);
  return (
    <div className='space-y-4'>
      <Seg value={o.backgroundKind} onChange={(v) => set({ backgroundKind: v })} options={KINDS} wrap />
      {o.backgroundKind === 'library' && (
        <>
          <Image
            src={o.backgroundLibraryUrl}
            alt={current?.alt ?? ''}
            width={1584}
            height={396}
            className='aspect-[4/1] w-full rounded-md border object-cover'
          />
          <div
            className={`grid max-h-64 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4 ${LIBRARY_LAYOUT[library]}`}
          >
            {banners.map((b) => (
              <button
                key={b.src}
                type='button'
                onClick={() => set({ backgroundLibraryUrl: b.src })}
                className={`overflow-hidden rounded-md ring-offset-2 ring-offset-background ${
                  b.src === o.backgroundLibraryUrl ? 'ring-2 ring-primary' : 'hover:opacity-80'
                }`}
              >
                <Image src={b.src} alt={b.alt} width={240} height={60} className='aspect-[4/1] w-full object-cover' />
              </button>
            ))}
          </div>
          {current?.credit && <p className='text-xs text-muted-foreground'>Credit: {current.credit}</p>}
        </>
      )}
      {o.backgroundKind === 'upload' && (
        <label className='flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed p-8 text-center text-sm text-muted-foreground hover:border-primary'>
          <Upload className='size-5' />
          <span>
            <span className='text-primary'>Choose an image</span> or drop it here
          </span>
          <span className='text-xs'>Recommended size: 1584 x 396 pixels. You can crop it after.</span>
          <input type='file' accept='image/*' className='sr-only' />
        </label>
      )}
      {o.backgroundKind === 'customUrl' && (
        <div className='space-y-1.5'>
          <Input
            value={o.customBackgroundImageUrl}
            onChange={(e) => set({ customBackgroundImageUrl: e.target.value })}
            placeholder='https://example.com/image.png'
            className='bg-card'
          />
          <p className='text-xs text-muted-foreground'>Recommended size: 1584 x 396 pixels</p>
        </div>
      )}
      {o.backgroundKind === 'procedural' && (
        <div className='space-y-3'>
          <Row label='Style'>
            <Pick
              value={o.proceduralStyle}
              onChange={(v) => set({ proceduralStyle: v })}
              options={STYLES}
              className='w-56'
            />
          </Row>
          <Image
            src={`/assets/procedural/${o.proceduralStyle}.webp`}
            alt=''
            width={792}
            height={198}
            className='aspect-[4/1] w-full rounded-md border object-cover'
          />
          <p className='text-xs text-muted-foreground'>
            Generated from your username and Trailhead data: the same profile always gets the same background.
          </p>
        </div>
      )}
      {o.backgroundKind === 'monochromatic' && (
        <div className='flex items-center gap-3'>
          <input
            type='color'
            value={o.backgroundColor}
            onChange={(e) => set({ backgroundColor: e.target.value })}
            className='h-9 w-14 cursor-pointer rounded border bg-card'
          />
          <span className='font-mono text-sm uppercase'>{o.backgroundColor}</span>
          <div className='ml-auto aspect-[4/1] w-48 rounded-md border' style={{ backgroundColor: o.backgroundColor }} />
        </div>
      )}
    </div>
  );
}

function CountersSection({ o, set }) {
  return (
    <ItemPicker
      selected={o.selectedCounters}
      onChange={(v) => set({ selectedCounters: v })}
      config={STANDARD_COUNTERS}
      max={5}
    />
  );
}

function RankSection({ o, set }) {
  return (
    <div className='space-y-1'>
      <SwitchRow label='Rank logo' checked={o.displayRankLogo} onChange={(v) => set({ displayRankLogo: v })} />
      <SwitchRow
        label='Agentblazer rank'
        info='Agentblazer is the AI-focused ranking system on Trailhead'
        checked={o.displayAgentblazerRank}
        onChange={(v) => set({ displayAgentblazerRank: v })}
      />
      {o.displayAgentblazerRank && (
        <Row
          sub
          label='Show'
          info='Current: your active rank for this year. All-time high: your highest level across all years'
        >
          <Seg
            value={o.agentblazerRankDisplay}
            onChange={(v) => set({ agentblazerRankDisplay: v })}
            options={AGENTBLAZER}
          />
        </Row>
      )}
      <SwitchRow
        label='sfdx-hardis training badge'
        info='Shows your highest verified training badge for sfdx-hardis by Cloudity'
        checked={o.displaySfdxHardisBadge}
        onChange={(v) => set({ displaySfdxHardisBadge: v })}
      />
    </div>
  );
}

function SuperbadgesSection({ o, set }) {
  return (
    <div className='space-y-1'>
      <SwitchRow
        label='Show superbadges'
        checked={o.displaySuperbadges}
        onChange={(v) => set({ displaySuperbadges: v })}
      />
      {o.displaySuperbadges && (
        <>
          <SwitchRow
            sub
            label='Limit the number'
            info='Cap how many superbadge images appear on your banner'
            checked={o.displayLastXSuperbadges}
            onChange={(v) => set({ displayLastXSuperbadges: v })}
          />
          {o.displayLastXSuperbadges && (
            <Row sub label='Maximum'>
              <NumberField
                value={o.lastXSuperbadges}
                onChange={(v) => set({ lastXSuperbadges: v })}
                placeholder='e.g. 6'
              />
            </Row>
          )}
          <Row sub label='Alignment'>
            <Seg value={o.superbadgeAlignment} onChange={(v) => set({ superbadgeAlignment: v })} options={ALIGN} />
          </Row>
        </>
      )}
    </div>
  );
}

function StampsSection({ o, set }) {
  return (
    <div className='space-y-3'>
      <SwitchRow
        label='Show stamps'
        info='Agentforce FDE Ready (highest level), Implementation Ready (one per product) and event stamps'
        checked={o.displayStamps}
        onChange={(v) => set({ displayStamps: v })}
      />
      {o.displayStamps && (
        <div className='space-y-3 border-l-2 pl-4'>
          <ItemPicker
            selected={o.selectedStampCategories}
            onChange={(v) => set({ selectedStampCategories: v })}
            config={STAMP_CATEGORIES}
            max={STAMP_CATEGORIES.length}
            noun='categorie'
          />
          <Row
            label='Maximum stamps'
            info='Stamps are kept in category order and cut at this number; the rest shows as a +X stamp'
          >
            <NumberField
              value={o.maxStampsToDisplay}
              onChange={(v) => set({ maxStampsToDisplay: v })}
              placeholder='No limit'
            />
          </Row>
        </div>
      )}
    </div>
  );
}

function CertificationsSection({ o, set }) {
  return (
    <div className='space-y-1'>
      <SwitchRow
        label='Salesforce certifications'
        checked={o.displaySalesforceCertifications}
        onChange={(v) => set({ displaySalesforceCertifications: v })}
      />
      <SwitchRow
        label='Accredited Professional certifications'
        checked={o.displayAccreditedProfessionalCertifications}
        onChange={(v) => set({ displayAccreditedProfessionalCertifications: v })}
      />
      <SwitchRow
        label='Include expired'
        info='Expired certifications appear in grayscale'
        checked={o.includeExpiredCertifications}
        onChange={(v) => set({ includeExpiredCertifications: v })}
      />
      <SwitchRow
        label='Include retired'
        info='Retired certifications show their retired ribbon'
        checked={o.includeRetiredCertifications}
        onChange={(v) => set({ includeRetiredCertifications: v })}
      />
      <SwitchRow
        label='Limit the number'
        info='Cap how many certification badges appear on your banner'
        checked={o.displayLastXCertifications}
        onChange={(v) => set({ displayLastXCertifications: v })}
      />
      {o.displayLastXCertifications && (
        <Row sub label='Maximum'>
          <NumberField
            value={o.lastXCertifications}
            onChange={(v) => set({ lastXCertifications: v })}
            placeholder='e.g. 10'
          />
        </Row>
      )}
      <Row label='Sort by'>
        <Pick value={o.certificationSort} onChange={(v) => set({ certificationSort: v })} options={SORTS} />
      </Row>
      <Row label='Order'>
        <Seg value={o.certificationSortOrder} onChange={(v) => set({ certificationSortOrder: v })} options={ORDERS} />
      </Row>
      <Row label='Alignment'>
        <Seg value={o.certificationAlignment} onChange={(v) => set({ certificationAlignment: v })} options={ALIGN} />
      </Row>
    </div>
  );
}

const on = (flag, text) => (flag ? [text] : []);

const SECTIONS = [
  {
    id: 'background',
    title: 'Background',
    Body: BackgroundSection,
    summary: (o) =>
      o.backgroundKind === 'library'
        ? `Library · ${banners.find((b) => b.src === o.backgroundLibraryUrl)?.alt ?? ''}`
        : o.backgroundKind === 'procedural'
          ? `Procedural · ${labelOf(STYLES, o.proceduralStyle)}`
          : o.backgroundKind === 'monochromatic'
            ? `Solid color · ${o.backgroundColor.toUpperCase()}`
            : labelOf(KINDS, o.backgroundKind),
  },
  {
    id: 'counters',
    title: 'Counters',
    Body: CountersSection,
    summary: (o) => o.selectedCounters.map((c) => c.label).join(', ') || 'None',
  },
  {
    id: 'rank',
    title: 'Rank',
    Body: RankSection,
    summary: (o) =>
      [
        ...on(o.displayRankLogo, 'Rank logo'),
        ...on(o.displayAgentblazerRank, `Agentblazer (${labelOf(AGENTBLAZER, o.agentblazerRankDisplay)})`),
        ...on(o.displaySfdxHardisBadge, 'sfdx-hardis'),
      ].join(' · ') || 'Hidden',
  },
  {
    id: 'superbadges',
    title: 'Superbadges',
    Body: SuperbadgesSection,
    summary: (o) =>
      o.displaySuperbadges
        ? [
            o.displayLastXSuperbadges && o.lastXSuperbadges ? `Up to ${o.lastXSuperbadges}` : 'All',
            labelOf(ALIGN, o.superbadgeAlignment),
          ].join(' · ')
        : 'Hidden',
  },
  {
    id: 'stamps',
    title: 'Stamps',
    Body: StampsSection,
    summary: (o) =>
      o.displayStamps
        ? [
            o.selectedStampCategories.map((c) => c.label).join(', '),
            o.maxStampsToDisplay ? `up to ${o.maxStampsToDisplay}` : '',
          ]
            .filter(Boolean)
            .join(' · ')
        : 'Hidden',
  },
  {
    id: 'certifications',
    title: 'Certifications',
    Body: CertificationsSection,
    summary: (o) =>
      [
        [
          ...on(o.displaySalesforceCertifications, 'Salesforce'),
          ...on(o.displayAccreditedProfessionalCertifications, 'Accredited Pro'),
        ].join(' + ') || 'None',
        ...on(o.includeExpiredCertifications, 'expired'),
        ...on(o.includeRetiredCertifications, 'retired'),
        o.displayLastXCertifications && o.lastXCertifications
          ? `up to ${o.lastXCertifications}`
          : `${labelOf(SORTS, o.certificationSort)}, ${labelOf(ORDERS, o.certificationSortOrder).toLowerCase()}`,
      ].join(' · '),
  },
];

// Switching tabs or options must never change the panel height: a shorter page makes the browser
// pull the scroll back and the whole block jumps. All panels stay mounted in one grid cell (height =
// tallest panel), and the height only grows while the panel is open. Phones are the exception: the panel
// follows the open tab, whose empty space would otherwise fill a screen.
function StablePanels({ children }) {
  const ref = useRef(null);
  const [minHeight, setMinHeight] = useState(0);
  useEffect(() => {
    const el = ref.current;
    const measure = () => {
      const tallest = Math.max(...[...el.children].map((c) => c.offsetHeight));
      setMinHeight((h) => Math.max(h, tallest));
    };
    const observer = new ResizeObserver(measure);
    [...el.children].forEach((c) => observer.observe(c));
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className='grid grid-cols-[minmax(0,1fr)] sm:min-h-(--tallest)'
      style={{ '--tallest': `${minHeight}px` }}
    >
      {children}
    </div>
  );
}

// Phones: a = 3 tabs per row, b = accordion with the current values, c = one row that scrolls sideways
const TABS_LAYOUT = {
  a: 'max-sm:grid max-sm:h-auto! max-sm:grid-cols-3 max-sm:*:h-11 max-sm:*:px-1 max-[374px]:*:text-[13px]',
  b: 'max-sm:hidden',
  c: 'max-sm:h-13! max-sm:flex-nowrap max-sm:justify-start max-sm:overflow-x-auto max-sm:*:h-11 max-sm:*:flex-none max-sm:*:px-3',
};

// extra: [{ id, title, Body, after }] tabs inserted after the section `after`; action: the button at the foot
export default function Customize({ variant, extra = [], action, phoneTabs = 'a', library }) {
  const sections = SECTIONS.flatMap((sec) => [sec, ...extra.filter((e) => e.after === sec.id)]);
  const [o, setO] = useState(DEFAULTS);
  const [preset, setPreset] = useState('Classic');
  const set = (patch) => {
    setO((prev) => ({ ...prev, ...patch }));
    setPreset(null);
  };
  const applyPreset = (p) => {
    setO({ ...DEFAULTS, ...p.apply });
    setPreset(p.name);
  };
  const reset = (
    <button
      type='button'
      onClick={() => applyPreset(PRESETS[0])}
      className='flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground max-sm:min-h-11 max-sm:text-sm'
    >
      <RotateCcw className='size-3' /> Reset <span className='max-sm:hidden'>to defaults</span>
    </button>
  );

  return (
    <div className='mt-4 rounded-lg border bg-card/60 p-4 text-left sm:p-5'>
      {variant === 'b' && (
        <>
          <div className='mb-1 grid grid-cols-2 gap-2 sm:grid-cols-4'>
            {PRESETS.map((p) => (
              <button
                key={p.name}
                type='button'
                onClick={() => applyPreset(p)}
                className={`rounded-md border p-2 text-left hover:border-primary ${
                  preset === p.name ? 'border-primary bg-primary/5' : ''
                }`}
              >
                <div className='text-sm font-medium'>{p.name}</div>
                <div className='text-xs text-muted-foreground'>{p.hint}</div>
              </button>
            ))}
          </div>
          <p className='mb-3 h-4 text-xs text-muted-foreground'>{preset ? '' : 'Custom setup'}</p>
          <Accordion>
            {sections.map((s) => (
              <AccordionItem key={s.id} value={s.id}>
                <AccordionTrigger>
                  <span className='flex min-w-0 flex-col items-start'>
                    <span>{s.title}</span>
                    <span className='truncate text-xs font-normal text-muted-foreground'>{s.summary(o)}</span>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <s.Body o={o} set={set} />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <div className='mt-3 flex justify-end'>{reset}</div>
        </>
      )}
      {variant === 'a' && (
        <div className='divide-y'>
          {sections.map((s) => (
            <section key={s.id} className='py-5 first:pt-0'>
              <h3 className='mb-3 font-medium'>{s.title}</h3>
              <s.Body o={o} set={set} />
            </section>
          ))}
          <div className='flex justify-end pt-3'>{reset}</div>
        </div>
      )}
      {variant === 'c' && (
        <Tabs defaultValue='background'>
          <TabsList className={`w-full flex-wrap ${TABS_LAYOUT[phoneTabs]}`}>
            {sections.map((s) => (
              <TabsTrigger key={s.id} value={s.id}>
                {s.title}
              </TabsTrigger>
            ))}
          </TabsList>
          {phoneTabs === 'b' && (
            <Accordion className='sm:hidden'>
              {sections.map((s) => (
                <AccordionItem key={s.id} value={s.id}>
                  <AccordionTrigger className='items-center gap-3'>
                    <span className='flex min-w-0 flex-col'>
                      <span>{s.title}</span>
                      <span className='truncate text-xs font-normal text-muted-foreground'>{s.summary(o)}</span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <s.Body o={o} set={set} library={library} />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
          <div className={phoneTabs === 'b' ? 'max-sm:hidden' : ''}>
            <StablePanels>
              {sections.map((s) => (
                <TabsContent
                  key={s.id}
                  value={s.id}
                  keepMounted
                  className='col-start-1 row-start-1 pt-4 sm:[&[hidden]]:invisible sm:[&[hidden]]:block'
                >
                  <s.Body o={o} set={set} library={library} />
                </TabsContent>
              ))}
            </StablePanels>
          </div>
          <div className='mt-4 flex items-center justify-end gap-3 max-sm:justify-between'>
            {reset}
            {action}
          </div>
        </Tabs>
      )}
    </div>
  );
}
