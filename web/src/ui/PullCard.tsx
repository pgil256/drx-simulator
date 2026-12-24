import { useAppStore } from '../store/useAppStore';
import { Digits } from './Digits';
import { PullChart } from './PullChart';

export function PullCard() {
  const run = useAppStore((s) => s.sim.run);
  const planned = useAppStore((s) => s.plan);
  const plan = run?.plan ?? planned;
  const pull = (run?.pullLb ?? 0).toFixed(1);

  return (
    <section
      aria-label="Pull"
      className="flex h-36 shrink-0 gap-4 rounded-3xl bg-white p-4 wide:h-52 wide:gap-6 wide:p-5 short:h-32"
    >
      <div className="flex w-28 shrink-0 flex-col justify-center wide:w-40">
        <div className="text-sm text-muted">Pull</div>
        <div className="text-4xl font-medium wide:text-6xl short:text-4xl">
          <Digits value={pull} unit="lb" unitClassName="ml-1.5 text-lg text-muted wide:text-2xl short:text-lg" />
        </div>
        <div className="mt-1 text-sm text-muted">Target {plan.pullLb} lb</div>
      </div>
      <div className="min-w-0 flex-1">
        <PullChart run={run} plan={plan} />
      </div>
    </section>
  );
}
