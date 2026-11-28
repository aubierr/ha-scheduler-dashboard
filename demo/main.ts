import '../src/index';
import type { SchedulerPlanner } from '../src/components/planner';
import { createMockHass } from './mock-hass';

if (new URLSearchParams(location.search).has('panel')) {
  const panelElement = document.createElement('scheduler-planner-panel') as SchedulerPlanner;
  panelElement.narrow = window.innerWidth < 870;
  document.querySelector('scheduler-planner')!.replaceWith(panelElement);
}
const planner = document.querySelector('scheduler-planner, scheduler-planner-panel') as SchedulerPlanner;
const logBox = document.querySelector('#log')!;
const params = new URLSearchParams(location.search);

planner.hass = createMockHass(
  params.get('lang') ?? 'fr',
  (hass) => (planner.hass = hass),
  (line) => {
    logBox.textContent = line;
    console.log(line);
  },
);

document.querySelector('#theme')!.addEventListener('click', () => document.documentElement.classList.toggle('dark'));
if (params.has('dark')) document.documentElement.classList.add('dark');

// Paramètres d'adresse utiles pour les captures : ?view=week&edit=heating&shot
const view = params.get('view');
if (view === 'today' || view === 'week' || view === 'all') planner.view = view;
if (params.has('shot')) document.querySelector('footer')!.remove();
const edit = params.get('edit');
if (edit)
  setTimeout(() => {
    planner.editing = planner.schedules?.find((s) => s.schedule_id === edit);
  }, 200);
