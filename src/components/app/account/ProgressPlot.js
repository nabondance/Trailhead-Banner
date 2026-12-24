import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

const COLOR = 'var(--chart-1)';
// Beyond this, dots hide the line: only the last one stays
const MAX_DOTS = 12;

export default function ProgressPlot({ label, points, range, className }) {
  const values = points.map(({ value }) => value);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const margin = (high - low || 1) * 0.15;
  const dot = ({ cx, cy, index }) =>
    points.length <= MAX_DOTS || index === points.length - 1 ? (
      <circle key={index} cx={cx} cy={cy} r={4} fill={COLOR} stroke='var(--card)' strokeWidth={2} />
    ) : (
      <g key={index} />
    );
  return (
    <ChartContainer config={{ value: { label } }} className={`aspect-auto w-full ${className}`}>
      <LineChart data={points} accessibilityLayer={false} margin={{ top: 6, right: 6, bottom: 6, left: 0 }}>
        <CartesianGrid vertical={false} syncWithTicks />
        <XAxis dataKey='time' type='number' domain={range} hide />
        <YAxis
          width={36}
          domain={[low - margin, high + margin]}
          ticks={[...new Set([low, high])]}
          tickFormatter={(value) => value.toLocaleString('en-US')}
          axisLine={false}
          tickLine={false}
        />
        <ChartTooltip
          content={<ChartTooltipContent hideIndicator labelFormatter={(_, [item]) => item.payload.date} />}
        />
        <Line
          dataKey='value'
          stroke={COLOR}
          strokeWidth={2}
          dot={dot}
          activeDot={{ r: 5, fill: COLOR, stroke: 'var(--card)', strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </LineChart>
    </ChartContainer>
  );
}
