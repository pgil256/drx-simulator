import { Slider as Primitive } from 'radix-ui';

type Props = {
  label: string;
  /** How the value is read out, for example "10 degrees left". */
  valueText?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  /** Fill the track from the low end; wrong for a value that goes both ways. */
  filled?: boolean;
  onChange: (value: number) => void;
};

export function Slider({ label, valueText, value, min, max, step, filled = true, onChange }: Props) {
  return (
    <Primitive.Root
      min={min}
      max={max}
      step={step}
      value={[value]}
      onValueChange={([next]) => onChange(next)}
      className="relative flex h-8 w-full touch-none items-center select-none"
    >
      <Primitive.Track className="relative h-2 grow overflow-hidden rounded-full bg-track">
        {filled && <Primitive.Range className="absolute h-full bg-brand" />}
      </Primitive.Track>
      <Primitive.Thumb
        aria-label={label}
        aria-valuetext={valueText}
        className="block size-6 rounded-full border-[3px] border-white bg-brand shadow-[0_1px_4px_rgba(11,34,57,0.4)]"
      />
    </Primitive.Root>
  );
}
