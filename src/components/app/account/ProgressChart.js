'use client';

import dynamic from 'next/dynamic';

const HEIGHT = 'h-28';

// Recharts is heavy: only loaded where there is a chart to draw
const Plot = dynamic(() => import('./ProgressPlot'), { ssr: false, loading: () => <div className={HEIGHT} /> });

/** The line of one figure. Screen readers get `summary`; every value is in the table below the charts. */
export default function ProgressChart({ summary, ...plot }) {
  return (
    <div role='img' aria-label={summary} className='mt-2'>
      <Plot {...plot} className={HEIGHT} />
    </div>
  );
}
