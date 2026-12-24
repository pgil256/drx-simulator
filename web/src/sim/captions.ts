import type { SimState } from './simulation';

export type Caption = { title: string; text: string };

const degrees = (n: number) => `${n}°`;

/** What the machine is doing, in a few words and one sentence. */
export function caption({ phase, run }: SimState): Caption {
  if (!run) {
    return { title: 'Ready', text: 'Choose a treatment and press Play.' };
  }
  const { plan, side } = run;
  switch (phase) {
    case 'preparing':
      return { title: 'Getting ready', text: 'The tray moves to its start position.' };
    case 'slack':
      return { title: 'Taking up slack', text: 'The tray moves out. There is no pull yet.' };
    case 'pulling':
      return { title: 'Pulling', text: `The pull builds step by step to ${plan.pullLb} lb.` };
    case 'swinging': {
      const angle = degrees(side === 'left' ? plan.leftDeg : plan.rightDeg);
      return { title: `Swinging ${side}`, text: `The tray turns to ${angle} with the pull still on.` };
    }
    case 'holding':
      return { title: 'Holding', text: `The machine keeps the pull close to ${plan.pullLb} lb.` };
    case 'pulsing':
      return { title: 'Pulsing', text: `The pull eases off a little, then returns to ${plan.pullLb} lb.` };
    case 'releasing':
      return { title: 'Releasing', text: 'Time is up. The tray backs off and the pull falls.' };
    case 'returning':
      return { title: 'Returning to start', text: 'The pull is off. The tray goes back to its start position.' };
    case 'stopping':
      return { title: 'Stopping', text: 'The tray backs off and the pull falls.' };
    case 'stopped':
      return { title: 'Stopped', text: 'The pull is off and the machine holds still.' };
    default:
      return { title: 'Finished', text: 'The pull is off and the tray is back at the start.' };
  }
}
