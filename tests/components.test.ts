// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SchedulerPlannerCard } from '../src/components/card';
import type { SchedulerPlannerEditor } from '../src/components/editor';
import { SchedulerPlanner } from '../src/components/planner';
import '../src/index';
import { translator } from '../src/i18n';
import type { Hass, Schedule, Slot } from '../src/types';

const t = translator('fr');
const slot = (start: string, stop: string | null = null): Slot =>
  ({ start, stop, actions: [{ service: 'light.turn_on', entity_id: 'light.a' }] });
const schedule = (timeslots: Slot[] = [slot('08:00:00', '10:00:00')]): Schedule => ({
  schedule_id: 's1', entity_id: 'switch.schedule_s1', name: 'Lumière', weekdays: ['daily'], start_date: null, end_date: null,
  repeat_type: 'repeat', tags: [], enabled: true, timeslots,
});

const makeHass = (extra: Partial<Hass> = {}): Hass => ({
  language: 'fr',
  states: {
    'light.a': { entity_id: 'light.a', state: 'off', attributes: { friendly_name: 'Lampe' } },
    'switch.schedule_s1': { entity_id: 'switch.schedule_s1', state: 'on', attributes: {} },
  },
  callWS: vi.fn(async () => [] as never),
  callService: vi.fn(async () => undefined),
  connection: { subscribeMessage: vi.fn(async () => () => undefined) },
  ...extra,
});

/** Laisse passer les promesses et les rendus de Lit. */
const settle = async () => {
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0));
};

const root = (el: Element) => el.shadowRoot!;
const button = (el: Element, text: string) =>
  [...root(el).querySelectorAll('button')].find((b) => b.textContent!.trim().startsWith(text))!;

async function openEditor(s: Schedule, hass = makeHass()) {
  const ed = document.createElement('scheduler-planner-editor') as SchedulerPlannerEditor;
  ed.hass = hass;
  ed.schedule = s;
  ed.others = [s];
  document.body.append(ed);
  await ed.updateComplete;
  return { ed, hass };
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('éditeur', () => {
  it('prévient quand le planning a changé ailleurs et demande un second clic pour le remplacer', async () => {
    const s = schedule();
    const { ed, hass } = await openEditor(s);
    expect(root(ed).querySelector('.elsewhere')).toBeNull();

    // L'interrupteur seul ne compte pas comme une modification.
    ed.others = [{ ...s, enabled: false }];
    await ed.updateComplete;
    expect(root(ed).querySelector('.elsewhere')).toBeNull();

    ed.others = [{ ...s, tags: ['autre'] }];
    await ed.updateComplete;
    expect(root(ed).querySelector('.elsewhere')!.textContent).toContain(t('changedElsewhere'));

    button(ed, t('save')).click();
    await settle();
    expect(hass.callService).not.toHaveBeenCalled();
    button(ed, t('overwrite')).click();
    await settle();
    expect(hass.callService).toHaveBeenCalledWith('scheduler', 'edit', expect.objectContaining({ entity_id: s.entity_id }));
  });

  it('ne permet plus d’enregistrer un planning supprimé ailleurs', async () => {
    const { ed } = await openEditor(schedule());
    ed.others = [];
    await ed.updateComplete;
    expect(root(ed).querySelector('.elsewhere')!.textContent).toContain(t('removedElsewhere'));
    expect(button(ed, t('save')).disabled).toBe(true);
  });

  it('rouvre la fenêtre fermée par le navigateur s’il reste des modifications', async () => {
    const { ed } = await openEditor(schedule());
    const closed = vi.fn();
    ed.addEventListener('editor-close', closed);
    const name = root(ed).querySelector<HTMLInputElement>('input[placeholder]')!;
    name.value = 'Autre nom';
    name.dispatchEvent(new Event('input'));
    await ed.updateComplete;

    const dialog = root(ed).querySelector('dialog')!;
    dialog.close();
    await settle();
    expect(dialog.open).toBe(true);
    expect(closed).not.toHaveBeenCalled();
    expect(button(ed, t('discard'))).toBeDefined();
  });

  it('prévient la carte quand le navigateur ferme une fenêtre sans modification', async () => {
    const { ed } = await openEditor(schedule());
    const closed = vi.fn();
    ed.addEventListener('editor-close', closed);
    root(ed).querySelector('dialog')!.close();
    await settle();
    expect(closed).toHaveBeenCalledOnce();
  });

  it('ajoute une heure même quand toutes les heures pile sont prises', async () => {
    const hours = Array.from({ length: 24 }, (_, h) => slot(`${String(h).padStart(2, '0')}:00:00`));
    const { ed } = await openEditor(schedule(hours));
    button(ed, t('addPoint')).click();
    await ed.updateComplete;
    expect(ed.draft.slots).toHaveLength(25);
    expect(ed.draft.slots.map((s) => s.start)).toContain('00:01:00');
  });
});

describe('lecture des plannings', () => {
  it('refait l’abonnement aux changements quand on réessaie après un échec', async () => {
    const s = schedule();
    const subscribe = vi.fn()
      .mockRejectedValueOnce(new Error('unknown command'))
      .mockResolvedValue(() => undefined);
    const callWS = vi.fn()
      .mockRejectedValueOnce(new Error('unknown command'))
      .mockResolvedValue([s]);
    const card = document.createElement('scheduler-planner-card') as SchedulerPlannerCard;
    card.setConfig({});
    card.hass = makeHass({ callWS, connection: { subscribeMessage: subscribe } } as Partial<Hass>);
    document.body.append(card);
    await settle();
    expect(card.failed).toBe(true);

    button(card, t('retry')).click();
    await settle();
    expect(subscribe).toHaveBeenCalledTimes(2);
    expect(card.failed).toBe(false);
    expect(card.schedules).toEqual([s]);
  });
});

describe('lecture des plannings, abonnement refusé', () => {
  it('garde l’erreur affichée même si la lecture réussit', async () => {
    const s = schedule();
    const card = document.createElement('scheduler-planner-card') as SchedulerPlannerCard;
    card.setConfig({});
    card.hass = makeHass({
      callWS: vi.fn().mockResolvedValue([s]),
      connection: { subscribeMessage: vi.fn().mockRejectedValue(new Error('unknown command')) },
    } as Partial<Hass>);
    document.body.append(card);
    await settle();
    expect(card.schedules).toEqual([s]);
    expect(card.failed).toBe(true);
    expect(button(card, t('retry'))).toBeDefined();
  });
});

async function openPlanner(schedules: Schedule[], panel?: SchedulerPlanner['panel']) {
  const planner = document.createElement('scheduler-planner') as SchedulerPlanner;
  planner.setConfig({ view: 'all' });
  planner.panel = panel;
  planner.hass = makeHass({ callWS: vi.fn(async () => schedules as never) });
  document.body.append(planner);
  await settle();
  return planner;
}

describe('carte complète', () => {
  it('affiche le titre choisi pour le panneau', async () => {
    expect(root(await openPlanner([])).querySelector('h1')!.textContent).toBe(t('title'));
    document.body.innerHTML = '';
    expect(root(await openPlanner([], { title: 'Chauffage' })).querySelector('h1')!.textContent).toBe('Chauffage');
  });

  it('ignore un filtre dont la valeur a disparu', async () => {
    const planner = await openPlanner([{ ...schedule(), tags: ['salon'] }]);
    planner.tag = 'salon';
    await planner.updateComplete;
    expect(root(planner).querySelectorAll('.trow')).toHaveLength(1);
    // Le dernier planning portant ce tag ne l'a plus : la liste n'est pas vidée par un filtre invisible.
    planner.schedules = [schedule()];
    await planner.updateComplete;
    expect(root(planner).querySelectorAll('.trow')).toHaveLength(1);
  });

  it('ignore une vue inconnue dans la configuration', () => {
    const planner = new SchedulerPlanner();
    planner.setConfig({ view: 'semaine' as never });
    expect(planner.view).toBe('today');
    planner.setConfig({ view: 'week' });
    expect(planner.view).toBe('week');
  });
});
