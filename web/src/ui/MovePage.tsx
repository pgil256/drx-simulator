import { Slider } from '../components/ui/slider';
import { LIMITS } from '../sim/constants';
import { isRunning, type Axis } from '../sim/simulation';
import { useAppStore } from '../store/useAppStore';

const AXES: readonly { axis: Axis; label: string; note: string; step: number; show: (v: number) => string }[] = [
  {
    axis: 'axialIn',
    label: 'Axial distance',
    note: 'The tray moves out and in.',
    step: 0.1,
    show: (v) => `${v.toFixed(1)} in`,
  },
  {
    axis: 'horizontalDeg',
    label: 'Horizontal angle',
    note: 'The tray tilts down and up.',
    step: 1,
    show: (v) => `${Math.round(v) || 0}°`,
  },
  {
    axis: 'lateralDeg',
    label: 'Lateral angle',
    note: 'The tray turns left and right.',
    step: 1,
    show: (v) => {
      const degrees = Math.abs(Math.round(v));
      return degrees === 0 ? '0°' : `${degrees}° ${v < 0 ? 'left' : 'right'}`;
    },
  },
];

export function MovePage() {
  const running = useAppStore((s) => isRunning(s.sim.phase));
  const backToStart = useAppStore((s) => s.backToStart);

  if (running) {
    return (
      <>
        <h2 className="text-xl font-semibold">Move</h2>
        <p className="leading-snug text-muted">
          A treatment is running. Let it finish, or press STOP, to move the machine yourself.
        </p>
      </>
    );
  }
  return (
    <>
      <div>
        <h2 className="text-xl font-semibold">Move the machine</h2>
        <p className="mt-1 leading-snug text-muted">These moves are quicker than on the real machine.</p>
      </div>
      {AXES.map((axis) => (
        <AxisControl key={axis.axis} {...axis} />
      ))}
      <button
        type="button"
        onClick={backToStart}
        className="h-12 w-full rounded-2xl border-2 border-brand text-lg font-medium text-brand transition-colors hover:bg-pale"
      >
        Back to start
      </button>
    </>
  );
}

function AxisControl({ axis, label, note, step, show }: (typeof AXES)[number]) {
  const position = useAppStore((s) => show(s.sim.machine[axis]));
  const target = useAppStore((s) => s.sim.targets[axis]);
  const moveTo = useAppStore((s) => s.moveTo);

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="font-medium">{label}</span>
        <span className="text-xl font-medium">{position}</span>
      </div>
      <p className="text-sm text-muted">{note}</p>
      <Slider
        label={label}
        valueText={show(target)}
        value={target}
        {...LIMITS[axis]}
        step={step}
        filled={LIMITS[axis].min === 0}
        onChange={(value) => moveTo(axis, value)}
      />
    </div>
  );
}
