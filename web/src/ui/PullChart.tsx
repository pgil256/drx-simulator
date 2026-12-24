import { useEffect, useRef, useState } from 'react';
import { durationSec, type Plan, type Run } from '../sim/simulation';
import { clock, linePath, minuteTicks, nearestPoint, pullTicks } from './chart';

const MARGIN = { top: 22, right: 12, bottom: 22, left: 30 };
/** Room after the treatment time for the release and the way back. */
const AFTER_SEC = 60;

export function PullChart({ run, plan }: { run: Run | null; plan: Plan }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 480, height: 160 });
  const [hoverSec, setHoverSec] = useState<number | null>(null);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const totalSec = Math.max(durationSec(plan) + AFTER_SEC, run?.elapsedSec ?? 0);
  const ticks = pullTicks(plan.pullLb);
  const topLb = ticks[ticks.length - 1];
  const right = size.width - MARGIN.right;
  const bottom = size.height - MARGIN.bottom;
  const x = (sec: number) => MARGIN.left + (sec / totalSec) * (right - MARGIN.left);
  const y = (lb: number) => bottom - (lb / topLb) * (bottom - MARGIN.top);

  const now = run && { sec: run.elapsedSec, lb: run.pullLb };
  const points = run && now ? [...run.trace, now] : [];
  const hover = hoverSec !== null && run ? nearestPoint(run.trace, hoverSec) : null;

  return (
    <div ref={box} className="relative h-full min-h-0 w-full">
      <svg
        width={size.width}
        height={size.height}
        className="absolute inset-0 touch-pan-y"
        role="img"
        aria-label={`Simulated pull over treatment time. Target ${plan.pullLb} lb.${
          run ? ` Now ${run.pullLb.toFixed(0)} lb.` : ''
        }`}
        onPointerMove={(event) => {
          const left = event.currentTarget.getBoundingClientRect().left;
          const share = (event.clientX - left - MARGIN.left) / (right - MARGIN.left);
          setHoverSec(Math.min(1, Math.max(0, share)) * totalSec);
        }}
        onPointerLeave={() => setHoverSec(null)}
      >
        {ticks.map((lb) => (
          <g key={lb}>
            <line x1={MARGIN.left} x2={right} y1={y(lb)} y2={y(lb)} className="stroke-divider" />
            <text x={MARGIN.left - 8} y={y(lb)} dy="0.35em" textAnchor="end" className="fill-muted text-xs">
              {lb}
            </text>
          </g>
        ))}
        {minuteTicks(totalSec).map((minute) => (
          <text key={minute} x={x(minute * 60)} y={size.height - 5} textAnchor="middle" className="fill-muted text-xs">
            {minute === 0 ? '0 min' : minute}
          </text>
        ))}
        <line
          x1={MARGIN.left}
          x2={right}
          y1={y(plan.pullLb)}
          y2={y(plan.pullLb)}
          strokeWidth={1.5}
          strokeDasharray="6 4"
          className="stroke-muted"
        />
        <text x={right} y={y(plan.pullLb) - 7} textAnchor="end" className="fill-muted text-xs">
          Target {plan.pullLb} lb
        </text>
        <path
          d={linePath(points, x, y)}
          fill="none"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
          className="stroke-brand"
        />
        {now && (
          <circle cx={x(now.sec)} cy={y(now.lb)} r={5} strokeWidth={2} className="fill-brand stroke-white" />
        )}
        {hover && (
          <line x1={x(hover.sec)} x2={x(hover.sec)} y1={MARGIN.top} y2={bottom} className="stroke-outline" />
        )}
      </svg>
      {hover && (
        <div
          className="pointer-events-none absolute top-0 rounded-lg bg-white px-2 py-1 text-xs whitespace-nowrap text-muted shadow-md"
          style={
            x(hover.sec) > size.width / 2
              ? { right: size.width - x(hover.sec) + 8 }
              : { left: x(hover.sec) + 8 }
          }
        >
          <strong className="font-semibold text-navy">{hover.lb.toFixed(1)} lb</strong> at {clock(hover.sec)}
        </div>
      )}
    </div>
  );
}
