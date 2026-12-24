import { SPEEDS, useAppStore } from '../store/useAppStore';

export function SpeedControl() {
  const speed = useAppStore((s) => s.speed);
  const setSpeed = useAppStore((s) => s.setSpeed);

  return (
    <fieldset>
      <legend className="mb-1.5 text-muted">Speed</legend>
      <div className="flex rounded-full bg-ground p-1">
        {SPEEDS.map((option) => (
          <label
            key={option}
            className="relative flex h-10 flex-1 items-center justify-center rounded-full font-medium has-checked:bg-white has-checked:text-brand has-checked:shadow-sm has-focus-visible:outline-3 has-focus-visible:outline-brand"
          >
            <input
              type="radio"
              name="speed"
              className="sr-only"
              checked={speed === option}
              onChange={() => setSpeed(option)}
            />
            {option === 1 ? 'Real time' : `${option}×`}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
