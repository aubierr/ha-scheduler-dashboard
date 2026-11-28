import { SchedulerPlanner } from './components/planner';
import './strategy';

declare global {
  interface Window {
    customCards?: Array<{ type: string; name: string; description: string }>;
  }
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'scheduler-planner'))
  window.customCards.push({
  type: 'scheduler-planner',
  name: 'Scheduler Dashboard',
  description: 'Dashboard to manage the schedules of the Scheduler component.',
});

export { SchedulerPlanner };
