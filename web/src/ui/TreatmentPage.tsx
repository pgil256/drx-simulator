import { isRunning, remainingSec, type Run } from '../sim/simulation';
import { TREATMENTS, treatment } from '../sim/treatments';
import { PLAN_LIMITS, useAppStore } from '../store/useAppStore';
import { clock } from './chart';
import { Digits } from './Digits';
import { Field } from './Field';
import { PlayOrStopButton } from './MainButton';
import { SpeedControl } from './SpeedControl';

/** The pull off and the tray home again, after the treatment time. */
const RELEASE_SEC = 40;

export function TreatmentPage() {
  const run = useAppStore((s) => (isRunning(s.sim.phase) ? s.sim.run : null));
  return run ? <Running run={run} /> : <Choosing />;
}

export function TreatmentAction() {
  const running = useAppStore((s) => isRunning(s.sim.phase));
  const watchSec = useAppStore((s) => (s.plan.minutes * 60 + RELEASE_SEC) / s.speed);
  return (
    <>
      <PlayOrStopButton />
      {!running && (
        <p className="mt-2 hidden text-center text-sm text-muted wide:block short:hidden">
          {watchTime(watchSec / 60)} to watch
        </p>
      )}
    </>
  );
}

function Running({ run }: { run: Run }) {
  const { plan } = run;
  const { name, note, sides } = treatment(plan.treatment);
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-xl leading-tight font-semibold">{name}</h2>
        <div className="shrink-0 text-right">
          <div className="text-sm text-muted">Time left</div>
          <div className="text-3xl leading-none font-medium">
            <Digits value={clock(remainingSec(run))} />
          </div>
        </div>
      </div>
      <SpeedControl />
      <dl className="flex gap-8">
        <Fact label="Pull target" value={`${plan.pullLb} lb`} />
        {sides.includes('left') && <Fact label="Left" value={`${plan.leftDeg}°`} />}
        {sides.includes('right') && <Fact label="Right" value={`${plan.rightDeg}°`} />}
      </dl>
      <p className="leading-snug text-muted">{note}</p>
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd className="text-xl font-medium">{value}</dd>
    </div>
  );
}

function Choosing() {
  const plan = useAppStore((s) => s.plan);
  const setPlan = useAppStore((s) => s.setPlan);
  const { sides } = treatment(plan.treatment);

  return (
    <>
      <fieldset>
        <legend className="sr-only">Treatment</legend>
        <div className="space-y-2">
          {TREATMENTS.map(({ id, name, note }) => (
            <label
              key={id}
              className="relative block rounded-2xl border-2 border-divider px-4 py-2.5 transition-colors hover:border-outline has-checked:border-brand has-checked:bg-pale/50 has-focus-visible:outline-3 has-focus-visible:outline-brand"
            >
              <input
                type="radio"
                name="treatment"
                className="sr-only"
                checked={plan.treatment === id}
                onChange={() => setPlan({ treatment: id })}
              />
              <span className="block text-lg leading-tight font-medium">{name}</span>
              {plan.treatment === id && (
                <span className="mt-1 block text-sm leading-snug text-muted">{note}</span>
              )}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-x-6 gap-y-3">
        <Field
          label="Pull target"
          unit="lb"
          value={plan.pullLb}
          {...PLAN_LIMITS.pullLb}
          onChange={(pullLb) => setPlan({ pullLb })}
        />
        <Field
          label="Time"
          unit="min"
          value={plan.minutes}
          {...PLAN_LIMITS.minutes}
          onChange={(minutes) => setPlan({ minutes })}
        />
        {sides.includes('left') && (
          <Field
            label="Left angle"
            unit="°"
            value={plan.leftDeg}
            {...PLAN_LIMITS.angleDeg}
            onChange={(leftDeg) => setPlan({ leftDeg })}
          />
        )}
        {sides.includes('right') && (
          <Field
            label="Right angle"
            unit="°"
            value={plan.rightDeg}
            {...PLAN_LIMITS.angleDeg}
            onChange={(rightDeg) => setPlan({ rightDeg })}
          />
        )}
      </div>
      <label className="relative flex items-center justify-between">
        <span className="text-muted">Pulsing</span>
        <input
          type="checkbox"
          role="switch"
          checked={plan.pulse}
          onChange={(event) => setPlan({ pulse: event.target.checked })}
          className="relative h-8 w-14 appearance-none rounded-full bg-outline transition-colors before:absolute before:top-1 before:left-1 before:size-6 before:rounded-full before:bg-white before:transition-transform checked:bg-brand checked:before:translate-x-6"
        />
      </label>
      <SpeedControl />
    </>
  );
}

function watchTime(minutes: number): string {
  if (minutes < 0.75) return `About ${Math.round((minutes * 60) / 10) * 10} seconds`;
  const whole = Math.round(minutes);
  return `About ${whole} minute${whole === 1 ? '' : 's'}`;
}
