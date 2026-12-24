import { Slider } from '../components/ui/slider';

type Props = {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
};

export function Field({ label, value, unit, ...range }: Props) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-muted">{label}</span>
        <span className="text-xl font-medium">
          {value}
          {unit === '°' ? unit : <span className="ml-1 text-base font-normal text-muted">{unit}</span>}
        </span>
      </div>
      <Slider label={label} value={value} valueText={`${value} ${unit === '°' ? 'degrees' : unit}`} {...range} />
    </div>
  );
}
