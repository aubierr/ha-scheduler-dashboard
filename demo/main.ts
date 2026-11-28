import '../src/index';
import type { SchedulerPlanner } from '../src/components/planner';
import { createMockHass } from './mock-hass';

if (new URLSearchParams(location.search).has('panel')) {
  const panelElement = document.createElement('scheduler-planner-panel') as SchedulerPlanner;
  panelElement.narrow = window.innerWidth < 870;
  document.querySelector('scheduler-planner')!.replaceWith(panelElement);
}
if (new URLSearchParams(location.search).has('card')) {
  // Deux cartes compactes : une pièce et un tag.
  const box = document.createElement('div');
  box.className = 'cards';
  box.innerHTML = '<scheduler-planner-card></scheduler-planner-card><scheduler-planner-card></scheduler-planner-card><scheduler-planner-card-editor></scheduler-planner-card-editor>';
  document.querySelector('scheduler-planner')!.replaceWith(box);
  const [salon, heating] = box.querySelectorAll('scheduler-planner-card') as unknown as Array<{ setConfig(c: object): void }>;
  salon.setConfig({ area: 'salon' });
  heating.setConfig({ title: 'Chauffage', tag: 'chauffage' });
  (box.lastElementChild as unknown as { setConfig(c: object): void }).setConfig({ tag: 'chauffage' });
}
const planner = document.querySelector('scheduler-planner, scheduler-planner-panel') as SchedulerPlanner | null;
const cards = [...document.querySelectorAll('scheduler-planner-card, scheduler-planner-card-editor')] as unknown as Array<{ hass: unknown }>;
const logBox = document.querySelector('#log')!;
const params = new URLSearchParams(location.search);

const show = (hass: SchedulerPlanner['hass']) => {
  if (planner) planner.hass = hass;
  for (const card of cards) card.hass = hass;
};
show(createMockHass(
  params.get('lang') ?? 'fr',
  show,
  (line) => {
    logBox.textContent = line;
    console.log(line);
  },
));

document.querySelector('#theme')!.addEventListener('click', () => document.documentElement.classList.toggle('dark'));
if (params.has('dark')) document.documentElement.classList.add('dark');

// Paramètres d'adresse utiles pour les captures : ?view=week&edit=heating&shot
if (planner && params.has('outdated')) planner.panel = { config: { version: '9.9.9' } };
const view = params.get('view');
if (planner && (view === 'today' || view === 'week' || view === 'all')) planner.view = view;
if (params.has('shot')) document.querySelector('footer')!.remove();
const edit = params.get('edit');
if (edit)
  setTimeout(() => {
    if (planner) planner.editing = planner.schedules?.find((s) => s.schedule_id === edit);
  }, 200);
