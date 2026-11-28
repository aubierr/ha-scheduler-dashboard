import { SchedulerPlanner } from './components/planner';
import { SchedulerPlannerCard } from './components/card';
import './components/card-editor';
import './components/full-editor';
import './strategy';

declare global {
  interface Window {
    customCards?: Array<{ type: string; name: string; description: string; preview?: boolean; documentationURL?: string }>;
  }
}

const documentationURL = 'https://github.com/aubierr/ha-scheduler-dashboard#usage';
const cards = [
  {
    type: 'scheduler-planner-card',
    name: 'Scheduler Dashboard – compact',
    description: 'Schedules of a room, tag or device type, with their current mode and switches.',
    preview: true,
    documentationURL,
  },
  {
    type: 'scheduler-planner',
    name: 'Scheduler Dashboard – full',
    description: 'The whole dashboard (Today, Week, All), full width, made for a computer screen.',
    documentationURL,
  },
];

window.customCards = window.customCards || [];
for (const card of cards) if (!window.customCards.some((c) => c.type === card.type)) window.customCards.push(card);

export { SchedulerPlanner, SchedulerPlannerCard };
