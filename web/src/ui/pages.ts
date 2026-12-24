import { HelpCircle, Play, SlidersHorizontal, type LucideIcon } from 'lucide-react';
import type { Page } from '../store/useAppStore';

export const PAGES: readonly { id: Page; label: string; icon: LucideIcon }[] = [
  { id: 'treatment', label: 'Treatment', icon: Play },
  { id: 'move', label: 'Move', icon: SlidersHorizontal },
  { id: 'help', label: 'Help', icon: HelpCircle },
];
