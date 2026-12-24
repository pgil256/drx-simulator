export type TreatmentId = 'axial' | 'left' | 'right' | 'oscillating';
export type Side = 'left' | 'right';

export type Treatment = {
  id: TreatmentId;
  name: string;
  note: string;
  sides: readonly Side[];
};

// Names and descriptions as on the 3.0 touchscreen.
export const TREATMENTS: readonly Treatment[] = [
  {
    id: 'axial',
    name: 'Axial Decompression',
    note: 'Pulls straight along the leg to the target and holds it for the set time.',
    sides: [],
  },
  {
    id: 'left',
    name: 'Left Lateral + Axial Support',
    note: 'Pulls straight to the target, then moves to the left angle and holds.',
    sides: ['left'],
  },
  {
    id: 'right',
    name: 'Right Lateral + Axial Support',
    note: 'Pulls straight to the target, then moves to the right angle and holds.',
    sides: ['right'],
  },
  {
    id: 'oscillating',
    name: 'Oscillating Decompression',
    note: 'Pulls straight to the target, then swings between the left and right angles every 15 seconds.',
    sides: ['left', 'right'],
  },
];

export function treatment(id: TreatmentId): Treatment {
  return TREATMENTS.find((t) => t.id === id)!;
}
