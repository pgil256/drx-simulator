import type { ReactNode } from 'react';
import { TREATMENTS } from '../sim/treatments';

export function HelpPage() {
  return (
    <>
      <Section title="What this is">
        <p>
          A simulation of the KneeSpa DRx. It shows how the machine moves and how the pull builds and
          falls. The figures are typical ones, not a reading from a machine or a person.
        </p>
      </Section>
      <Section title="The treatments">
        <dl className="space-y-2">
          {TREATMENTS.map(({ id, name, note }) => (
            <div key={id}>
              <dt className="font-medium text-navy">{name}</dt>
              <dd>{note}</dd>
            </div>
          ))}
        </dl>
        <p>Left and right are those of the person in the chair.</p>
      </Section>
      <Section title="Using it">
        <ul className="list-disc space-y-1 pl-5">
          <li>Drag the machine to look round it. Scroll or pinch to zoom.</li>
          <li>Speed shortens the wait. Real time is the pace of the machine itself.</li>
          <li>STOP makes the tray back off until the pull is gone.</li>
          <li>Move lets you move each part of the machine yourself.</li>
        </ul>
      </Section>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-2 leading-snug text-muted">
      <h2 className="text-xl font-semibold text-navy">{title}</h2>
      {children}
    </div>
  );
}
