type Props = { value: string; unit?: string; unitClassName?: string };

/** A live number whose digits each keep the same width, so it does not shiver as it changes. */
export function Digits({ value, unit, unitClassName }: Props) {
  return (
    <span className="relative whitespace-nowrap">
      <span className="sr-only">{unit ? `${value} ${unit}` : value}</span>
      <span aria-hidden>
        {[...value].map((char, i) => (
          <span key={i} className={/\d/.test(char) ? 'inline-block w-[0.6em] text-center' : undefined}>
            {char}
          </span>
        ))}
        {unit && <span className={unitClassName}>{unit}</span>}
      </span>
    </span>
  );
}
