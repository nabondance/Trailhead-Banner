'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

const HEIGHT = 'h-28';

// Recharts is heavy: only loaded where there is a chart to draw
const Plot = dynamic(() => import('./ProgressPlot'), { ssr: false, loading: () => <div className={HEIGHT} /> });

/**
 * One figure and its line. The day pointed at takes the place of the latest one above the chart: a bubble would cover
 * a chart this small. Screen readers get `summary`.
 */
export default function ProgressChart({ label, change, summary, points, range }) {
  const [pointed, setPointed] = useState(null);
  const [plotKey, setPlotKey] = useState(0);
  const plot = useRef(null);

  // Safari on iPhone sends no mouse event for a tap on an empty area: the chart would keep its day
  useEffect(() => {
    if (!pointed) return;
    const leave = ({ target }) => {
      if (plot.current?.contains(target)) return;
      setPointed(null);
      setPlotKey((key) => key + 1);
    };
    document.addEventListener('pointerdown', leave);
    return () => document.removeEventListener('pointerdown', leave);
  }, [pointed]);

  const { value } = pointed ?? points.at(-1);
  return (
    <>
      <h3 className='text-xs text-muted-foreground'>{label}</h3>
      <p className='text-xl font-semibold tabular-nums'>{value.toLocaleString('en-US')}</p>
      <p className='min-h-4 text-xs text-muted-foreground'>{pointed ? pointed.date : change}</p>
      {points.length > 1 && (
        <div ref={plot} role='img' aria-label={summary} className='mt-2'>
          <Plot key={plotKey} points={points} range={range} onPoint={setPointed} className={HEIGHT} />
        </div>
      )}
    </>
  );
}
