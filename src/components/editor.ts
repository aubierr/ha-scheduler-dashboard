import { mdiAlertOutline, mdiArrowLeft, mdiCallSplit, mdiClose, mdiContentCopy, mdiPlay, mdiPlus, mdiTrashCanOutline } from '@mdi/js';
import { LitElement, PropertyValues, html, nothing } from 'lit';
import { guard } from 'lit/directives/guard.js';
import { copySchedule, createSchedule, removeSchedule, runSchedule, saveSchedule } from '../api';
import { Key, Translate, languageOf, translator } from '../i18n';
import {
  ActionDef, CATALOG, Field, buildActions, defaultData, displayValue, domainOf, findDef, resolveField, restAction, storedValue, targetsOf, uniformAction,
} from '../model/actions';
import { conditionMet, conditionValue, usesAttribute, valueSuggestions } from '../model/conditions';
import {
  clashes, addRange, clone, fillGaps, gaps, moveEdge, overnight, ranges, sharedConditions, sortSlots, splitSlot, toDraft, validate,
} from '../model/schedule';
import { DAY, SunTimes, WEEK, clock, expandDays, formatFixed, formatSun, parseTime, resolveStop, resolveTime } from '../model/time';
import { base } from '../styles';
import type { Action, Condition, Draft, Hass, MatchType, RepeatType, Schedule, Slot } from '../types';
import { actionLabel, domainStyle, entityLabels, friendly, icon, isPassive, scheduleName, resolveEntity, sunTimes, toneStyle, valueLabel } from '../view';
import { percent, pieces } from './day-bar';
import { editorStyles } from './editor-styles';

const emptyDraft = (): Draft => ({
  name: '', weekdays: ['daily'], start_date: null, end_date: null, slots: [], repeat_type: 'repeat', tags: [],
});

const value = (e: Event) => (e.target as HTMLInputElement).value;

export class SchedulerPlannerEditor extends LitElement {
  static styles = [base, editorStyles];

  static properties = {
    hass: { attribute: false },
    schedule: { attribute: false },
    others: { attribute: false },
    initialSlot: { attribute: false },
    page: { type: Boolean, reflect: true },
    draft: { state: true },
    selected: { state: true },
    query: { state: true },
    tagText: { state: true },
    armed: { state: true },
    busy: { state: true },
    error: { state: true },
    attempted: { state: true },
  };

  declare hass: Hass;
  /** null : nouveau planning */
  declare schedule: Schedule | null;
  /** tous les plannings, pour signaler ceux qui pilotent déjà les mêmes appareils */
  declare others: Schedule[] | null;
  declare draft: Draft;
  /** Index, dans `schedule.timeslots`, de la plage à sélectionner à l'ouverture. */
  declare initialSlot: number;
  /** Page entière (tableau de bord sur ordinateur) plutôt que fenêtre latérale (carte). */
  declare page: boolean;
  declare selected: number;
  declare query: string;
  declare tagText: string;
  /** bouton à confirmer d'un second clic */
  declare armed: '' | 'delete' | 'discard' | 'overwrite';
  declare busy: boolean;
  declare error: string;
  declare attempted: boolean;

  private initial = '';
  /** La fermeture vient de l'éditeur lui-même (pas d'Échap traité par le navigateur). */
  private closing = false;
  private drag?: { index: number; edge: 'start' | 'stop'; pointer: number };
  /** Cibles choisies avant la création de la première plage. */
  private pendingTargets: string[] = [];

  constructor() {
    super();
    this.schedule = null;
    this.draft = emptyDraft();
    this.initialSlot = 0;
    this.page = false;
    this.selected = 0;
    this.query = this.tagText = this.error = '';
    this.armed = '';
    this.busy = this.attempted = false;
  }

  protected willUpdate(_changed: PropertyValues) {
    // La copie de travail n'est prise qu'à l'ouverture : les mises à jour de hass ne l'écrasent pas.
    if (!this.initial) {
      this.draft = this.schedule ? toDraft(this.schedule) : emptyDraft();
      const order = ranges(this.draft.slots, sunTimes(this.hass));
      this.selected = Math.max(0, order.findIndex((r) => r.index === this.initialSlot));
      this.draft.slots = sortSlots(this.draft.slots, sunTimes(this.hass));
      this.tagText = this.draft.tags.join(', ');
      this.initial = JSON.stringify(this.draft);
    }
  }

  protected firstUpdated() {
    this.renderRoot.querySelector('dialog')?.showModal();
    if (this.page) this.scrollToStart();
  }

  /** Brings the page to the top by scrolling only its nearest scroll container: scrollIntoView would also move
   * the outer containers (Home Assistant's own layout, the window), pushing the top margin out of view on a phone. */
  private scrollToStart() {
    let node: Node | null = this;
    while ((node = node.parentNode ?? (node as ShadowRoot).host ?? null)) {
      if (!(node instanceof Element)) continue;
      const overflow = getComputedStyle(node).overflowY;
      if ((overflow === 'auto' || overflow === 'scroll') && node.scrollHeight > node.clientHeight) {
        const top = this.getBoundingClientRect().top - node.getBoundingClientRect().top;
        node.scrollTop += top - parseFloat(getComputedStyle(node).paddingTop);
        return;
      }
    }
    const top = this.getBoundingClientRect().top;
    if (top < 0) window.scrollBy(0, top);
  }

  private get dirty() {
    return JSON.stringify(this.draft) !== this.initial;
  }

  private patchDraft(patch: Partial<Draft>) {
    this.draft = { ...this.draft, ...patch };
    this.armed = '';
  }

  private setSlots(slots: Slot[], select?: Slot) {
    this.patchDraft({ slots });
    if (select) this.selected = Math.max(0, slots.indexOf(select));
    else this.selected = Math.min(this.selected, Math.max(0, slots.length - 1));
  }

  private patchSlot(patch: Partial<Slot>, reorder = false) {
    const edited = { ...this.draft.slots[this.selected], ...patch };
    let slots = this.draft.slots.map((s, i) => (i === this.selected ? edited : s));
    if (reorder) slots = sortSlots(slots, sunTimes(this.hass));
    this.setSlots(slots, edited);
  }

  private close(force = false) {
    if (!force && this.dirty && this.armed !== 'discard') {
      this.armed = 'discard';
      return;
    }
    this.closing = true;
    this.dispatchEvent(new CustomEvent('editor-close'));
  }

  /**
   * Le navigateur peut fermer la fenêtre sans passer par « cancel » (Échap répété, geste retour) :
   * on la rouvre s'il reste des modifications, sinon on prévient la carte.
   */
  private onDialogClose(e: Event) {
    if (this.closing) return;
    if (this.dirty) {
      (e.target as HTMLDialogElement).showModal();
      this.armed = 'discard';
      return;
    }
    this.close(true);
  }

  /** Le planning a-t-il changé ailleurs (autre onglet, autre appareil) depuis l'ouverture de l'éditeur ? */
  private get changedElsewhere(): 'changed' | 'removed' | null {
    if (!this.schedule || !this.others) return null;
    const latest = this.others.find((s) => s.schedule_id === this.schedule!.schedule_id);
    if (!latest) return 'removed';
    // L'interrupteur ne touche pas au contenu enregistré.
    const content = ({ enabled: _enabled, ...rest }: Schedule) => JSON.stringify(rest);
    return content(latest) !== content(this.schedule) ? 'changed' : null;
  }

  private async call(work: () => Promise<unknown>) {
    this.busy = true;
    this.error = '';
    try {
      await work();
      return true;
    } catch (err) {
      this.error = (err as Error)?.message ?? String(err);
      return false;
    } finally {
      this.busy = false;
    }
  }

  private async save() {
    this.attempted = true;
    if (validate(this.draft, sunTimes(this.hass))) return;
    if (this.changedElsewhere === 'changed' && this.armed !== 'overwrite') {
      this.armed = 'overwrite';
      return;
    }
    const draft = this.draft;
    const ok = await this.call(() => (this.schedule ? saveSchedule(this.hass, this.schedule, draft) : createSchedule(this.hass, draft)));
    if (ok) this.close(true);
  }

  private async deleteSchedule() {
    if (this.armed !== 'delete') {
      this.armed = 'delete';
      return;
    }
    if (await this.call(() => removeSchedule(this.hass, this.schedule!.entity_id))) this.close(true);
  }

  private async duplicate(t: Translate) {
    const name = `${scheduleName(this.hass, this.schedule!)} ${t('copySuffix')}`;
    if (await this.call(() => copySchedule(this.hass, this.schedule!.entity_id, name))) this.close(true);
  }

  // ---- Appareils ----

  private get targets() {
    return targetsOf(this.draft.slots);
  }

  private get chosen() {
    return this.draft.slots.some((s) => s.actions.length) ? this.targets : this.pendingTargets;
  }

  private get devicesLocked() {
    const targets = this.targets;
    return this.draft.slots.some((s) => s.actions.length && !uniformAction(s, targets));
  }

  private defaultActions(targets: string[]): Action[] {
    const def = targets.length ? CATALOG[domainOf(targets[0])]?.[0] : undefined;
    return def ? buildActions(targets, def.service, defaultData(def, this.hass, targets[0])) : [];
  }

  private setTargets(next: string[]) {
    const previous = this.chosen;
    const slots = this.draft.slots.map((slot) => {
      const common = uniformAction(slot, previous);
      const reusable = common && next.length && domainOf(common.service) === domainOf(next[0]);
      return {
        ...slot,
        actions: reusable ? buildActions(next, common.service, common.service_data) : this.defaultActions(next),
      };
    });
    this.pendingTargets = next;
    this.query = '';
    this.setSlots(slots);
    this.requestUpdate();
  }

  private devices(t: Translate) {
    const chosen = this.chosen;
    const locked = this.devicesLocked;
    const domain = chosen[0] ? domainOf(chosen[0]) : null;
    const needle = this.query.trim().toLowerCase();
    const matches = locked
      ? []
      : Object.keys(this.hass.states)
          .filter((id) => (domain ? domainOf(id) === domain : domainOf(id) in CATALOG))
          // Les interrupteurs créés par Scheduler lui-même ne sont pas des cibles.
          .filter((id) => !id.startsWith('switch.schedule_'))
          .filter((id) => !chosen.includes(id) && `${friendly(this.hass, id)} ${id}`.toLowerCase().includes(needle))
          .sort((a, b) => friendly(this.hass, a).localeCompare(friendly(this.hass, b)));
    const showList = needle !== '' || !chosen.length;
    const shared = chosen
      .map((id) => [id, this.sharedWith(id)] as const)
      .filter(([, list]) => list.length);
    // Partager un appareil est normal (semaine / week-end, dérogation à conditions) :
    // seuls les plannings actifs aux mêmes jours et heures, sans condition, méritent une alerte.
    const sun = sunTimes(this.hass);
    const timing = { weekdays: this.draft.weekdays, start_date: this.draft.start_date, end_date: this.draft.end_date, timeslots: this.draft.slots };
    const prefix = (id: string) => (chosen.length > 1 ? `${friendly(this.hass, id)} · ` : '');
    return html`<section>
      <h3>${t('devices')}</h3>
      <div class="row">
        ${chosen.map((id) => html`<span class="target" style="--c:${domainStyle(domainOf(id)).color}">
          ${icon(domainStyle(domainOf(id)).path)} ${friendly(this.hass, id)}
          ${locked ? nothing : html`<button aria-label="${t('delete')} ${friendly(this.hass, id)}"
            @click=${() => this.setTargets(chosen.filter((c) => c !== id))}>${icon(mdiClose)}</button>`}
        </span>`)}
      </div>
      ${shared.map(([id, list]) => {
        const clash = list.filter((s) => s.enabled && clashes(timing, s, id, sun));
        const names = (l: Schedule[]) => l.map((s) => scheduleName(this.hass, s)).join(', ');
        return html`<p class="shared small">${icon(mdiCallSplit)}<span>${prefix(id)}${t('conflictWith')} ${names(list)}</span></p>
          ${clash.length
            ? html`<p class="shared clash small" title=${t('clashHelp')}>${icon(mdiAlertOutline)}<span>${prefix(id)}${t('clashWith')} ${names(clash)}</span></p>`
            : nothing}`;
      })}
      ${locked
        ? html`<p class="muted small">${t('lockedDevices')}</p>`
        : html`<input type="search" class="full" placeholder=${t('searchDevice')} .value=${this.query} @input=${(e: Event) => (this.query = value(e))} />
            ${showList
              ? html`<ul class="results">
                  ${matches.slice(0, 40).map((id) => html`<li>
                    <button @click=${() => this.setTargets([...chosen, id])}>
                      ${icon(domainStyle(domainOf(id)).path)}<span>${friendly(this.hass, id)}<small class="muted">${id}${this.sharedWith(id).length ? ` · ${t('conflictWith')} ${this.sharedWith(id).length}` : ''}</small></span>
                    </button>
                  </li>`)}
                </ul>`
              : nothing}
            ${domain ? html`<p class="muted small">${t('sameType')}</p>` : nothing}`}
    </section>`;
  }

  /**
   * Liste des entités pour les conditions. Elle compte souvent des milliers d'entrées : on la garde
   * tant que le nombre d'entités ne change pas (une minute au plus, pour suivre les renommages).
   */
  private entityCache?: { count: number; at: number; labels: Map<string, string>; sorted: Array<[string, string]> };

  private entityList() {
    const count = Object.keys(this.hass.states).length;
    const cache = this.entityCache;
    if (cache && cache.count === count && Date.now() - cache.at < 60_000) return cache;
    const labels = entityLabels(this.hass);
    const sorted = [...labels].sort((a, b) => a[1].localeCompare(b[1]));
    return (this.entityCache = { count, at: Date.now(), labels, sorted });
  }

  /** Valeur traduite par Home Assistant (« Activé », « Chauffage »), ou rien si elle est identique. */
  private stateText(condition: Condition, value: string): string {
    const state = this.hass.states[condition.entity_id];
    if (!state) return '';
    try {
      const text = usesAttribute(condition)
        ? this.hass.formatEntityAttributeValue?.(state, condition.attribute!, value)
        : this.hass.formatEntityState?.(state, value);
      return text && text !== value ? text : '';
    } catch {
      return '';
    }
  }

  /** Les autres plannings qui pilotent cet appareil. */
  private sharedWith(entityId: string): Schedule[] {
    return (this.others ?? []).filter((s) =>
      s.schedule_id !== this.schedule?.schedule_id && targetsOf(s.timeslots).includes(entityId));
  }

  // ---- Frise ----

  private add(kind: 'range' | 'point', sun: SunTimes, at?: number) {
    const actions = this.defaultActions(this.chosen);
    if (!actions.length) return;
    const slots = this.draft.slots;
    if (kind === 'point') {
      const used = new Set(ranges(slots, sun).map((r) => r.start));
      let minute = slots.length ? 720 : 420;
      for (let tries = 0; tries < 24 && used.has(minute); tries++) minute = (minute + 60) % DAY;
      // Toutes les heures pile sont prises : la première minute libre.
      if (used.has(minute)) minute = Array.from({ length: DAY }, (_, m) => m).find((m) => !used.has(m)) ?? -1;
      if (minute < 0) return;
      const added: Slot = { start: formatFixed(minute), actions };
      this.setSlots(sortSlots([...slots, added], sun), added);
      return;
    }
    let minute = at;
    if (minute === undefined) {
      const widest = gaps(slots, sun).sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0];
      if (!widest) return;
      minute = slots.length ? Math.floor((widest[0] + widest[1]) / 2) : 480;
    }
    const result = addRange(slots, sun, minute, actions);
    if (result) this.setSlots(result.slots, result.added);
  }

  private minuteAt(e: PointerEvent | MouseEvent) {
    const rect = this.renderRoot.querySelector('.track')!.getBoundingClientRect();
    return Math.min(DAY, Math.max(0, ((e.clientX - rect.left) / rect.width) * DAY));
  }

  private startDrag(e: PointerEvent, index: number, edge: 'start' | 'stop') {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    this.selected = index;
    this.drag = { index, edge, pointer: e.pointerId };
  }

  private onDrag(e: PointerEvent, sun: SunTimes) {
    if (this.drag?.pointer !== e.pointerId) return;
    const { index, edge } = this.drag;
    const slots = moveEdge(this.draft.slots, sun, index, edge, this.minuteAt(e), 15);
    if (slots !== this.draft.slots) this.patchDraft({ slots });
  }

  private timeline(sun: SunTimes, t: Translate) {
    const slots = this.draft.slots;
    const chosen = this.chosen;
    const color = domainStyle(chosen[0] ? domainOf(chosen[0]) : '').color;
    const hasRanges = slots.some((s) => s.stop);
    const hasPoints = slots.some((s) => !s.stop);
    const ready = this.defaultActions(chosen).length > 0;
    const filler = restAction(chosen, this.hass);
    return html`<section>
      <h3>${t('timeline')}</h3>
      <div class="hours" aria-hidden="true">${(this.page ? [0, 3, 6, 9, 12, 15, 18, 21, 24] : [0, 6, 12, 18, 24]).map((h) => html`<span style="left:${(h / 24) * 100}%">${h}h</span>`)}</div>
      <div class="track" style="--c:${color}" @click=${(e: MouseEvent) => {
          if (e.target === e.currentTarget && !hasPoints) this.add('range', sun, this.minuteAt(e));
        }}>
        ${ranges(slots, sun).map((r) => {
          const slot = slots[r.index];
          const label = actionLabel(slot.actions[0], t);
          const title = `${clock(r.start)}${r.stop === null ? '' : ` – ${clock(r.stop)}`} · ${label}`;
          const classes = `${r.index === this.selected ? 'sel' : ''} ${isPassive(slot, slots) ? 'passive' : ''}`;
          if (r.stop === null)
            return html`<button class="point ${classes}" style="left:${percent(r.start)};${toneStyle(slot)}" title=${title} aria-label=${title}
              @click=${() => (this.selected = r.index)}></button>`;
          const handle = (edge: 'start' | 'stop') =>
            parseTime(slot[edge]!).type === 'sun'
              ? nothing
              : html`<i class="handle ${edge}"
                  @pointerdown=${(e: PointerEvent) => this.startDrag(e, r.index, edge)}
                  @pointermove=${(e: PointerEvent) => this.onDrag(e, sun)}
                  @pointerup=${() => (this.drag = undefined)}
                  @pointercancel=${() => (this.drag = undefined)}
                  @click=${(e: Event) => e.stopPropagation()}></i>`;
          // Une plage qui passe minuit est dessinée en deux morceaux et se règle avec les champs d'heure.
          const night = overnight(r);
          return pieces(r).map(([start, length]) => html`<div class="slot ${classes}" style="left:${percent(start)};width:${percent(length)};${toneStyle(slot)}">
            <button title=${title} aria-label=${title} @click=${() => (this.selected = r.index)}><span>${label}</span></button>
            ${r.index === this.selected && !night ? [handle('start'), handle('stop')] : nothing}
          </div>`);
        })}
      </div>
      <p class="muted small">${t(!ready ? (chosen.length ? 'unsupported' : 'pickDevice') : hasRanges && !gaps(slots, sun).length ? 'dayFull' : 'timelineHelp')}</p>
      <div class="row">
        ${hasPoints ? nothing : html`<button class="btn" ?disabled=${!ready || !gaps(slots, sun).length} @click=${() => this.add('range', sun)}>${icon(mdiPlus)} ${t('addSlot')}</button>`}
        ${hasRanges ? nothing : html`<button class="btn" ?disabled=${!ready} @click=${() => this.add('point', sun)}>${icon(mdiPlus)} ${t('addPoint')}</button>`}
        ${hasRanges && !hasPoints && filler.length && gaps(slots, sun).length
          ? html`<button class="btn" @click=${() => this.setSlots(fillGaps(slots, sun, filler), slots[this.selected])}>${t('fillGaps')} (${actionLabel(filler[0], t)})</button>`
          : nothing}
      </div>
      ${hasRanges ? html`<p class="muted small">${t('stopHelp')}</p>` : nothing}
    </section>`;
  }

  // ---- Plage sélectionnée ----

  private timeInput(edge: 'start' | 'stop', raw: string, sun: SunTimes, t: Translate) {
    const parsed = parseTime(raw);
    const set = (next: string) => this.patchSlot({ [edge]: next }, edge === 'start');
    const resolved = edge === 'stop' ? resolveStop(raw, sun) : resolveTime(raw, sun);
    const label = t(edge === 'start' ? 'start' : 'end');
    return html`<div class="field">
      <span>${label}</span>
      <div class="row">
        <select aria-label=${label} @change=${(e: Event) => {
          const kind = value(e);
          set(kind === 'fixed' ? formatFixed(resolved) : formatSun(kind as 'sunrise' | 'sunset', 0));
        }}>
          ${(['fixed', 'sunrise', 'sunset'] as const).map((k) =>
            html`<option value=${k} ?selected=${(parsed.type === 'sun' ? parsed.event : 'fixed') === k}>${t(k)}</option>`)}
        </select>
        ${parsed.type === 'fixed'
          ? html`<input type="time" aria-label=${label} .value=${formatFixed(parsed.minutes).slice(0, 5)}
              @change=${(e: Event) => value(e) && set(`${value(e)}:00`)} />`
          : html`<input type="number" class="num" step="5" min="-720" max="720" aria-label=${t('offset')} title=${t('offset')} .value=${String(parsed.offset)}
                @change=${(e: Event) => set(formatSun(parsed.event, Math.max(-720, Math.min(720, Number(value(e)) || 0))))} />
              <span class="muted small">min · ≈ ${clock(resolved)}</span>`}
      </div>
    </div>`;
  }

  private fieldInput(def: ActionDef, field: Field, action: Action, targets: string[], t: Translate) {
    const info = resolveField(field, this.hass, targets[0]);
    const raw = action.service_data?.[field.key];
    const label = t((field === def.extra ? 'a_set_hvac_mode' : `a_${def.label}`) as Key);
    const apply = (v: unknown) => {
      // L'autre réglage de la même action est conservé.
      const data = { ...action.service_data };
      if (v === undefined) delete data[field.key];
      else data[field.key] = v;
      this.patchSlot({ actions: buildActions(targets, def.service, data) });
    };
    if (field.type === 'select') {
      const options = [...new Set([...info.options, ...(raw === undefined ? [] : [String(raw)])])];
      if (field.optional && !options.length) return nothing;
      return html`<select aria-label=${label} @change=${(e: Event) => apply(value(e) || undefined)}>
        ${field.optional ? html`<option value="" ?selected=${raw === undefined}>${label} : ${t('keep')}</option>` : nothing}
        ${options.map((o) => html`<option value=${o} ?selected=${o === raw}>${valueLabel(o, t)}</option>`)}
      </select>`;
    }
    return html`<input type="number" class="num" aria-label=${label}
        min=${info.min ?? nothing} max=${info.max ?? nothing} step=${info.step ?? 'any'}
        placeholder=${field.optional ? t('keep') : ''}
        .value=${raw === undefined ? '' : String(displayValue(field, raw))}
        @change=${(e: Event) => {
          if (value(e) === '') {
            if (field.optional) apply(undefined);
            else (e.target as HTMLInputElement).value = String(displayValue(field, raw));
            return;
          }
          const bounded = Math.min(info.max ?? Infinity, Math.max(info.min ?? -Infinity, Number(value(e))));
          apply(storedValue(field, bounded));
        }} />
      <span class="muted">${field.unit ?? ''}</span>`;
  }

  private slotForm(sun: SunTimes, t: Translate) {
    const slot = this.draft.slots[this.selected];
    if (!slot) return nothing;
    const targets = this.targets;
    const common = uniformAction(slot, targets);
    const defs = CATALOG[domainOf(targets[0] ?? '')] ?? [];
    const current = common ? findDef(common) : null;
    return html`<section class="panel">
      ${this.timeInput('start', slot.start, sun, t)}
      ${slot.stop ? this.timeInput('stop', slot.stop, sun, t) : nothing}
      ${this.draft.slots.length === 1
        ? html`<label class="check"><input type="checkbox" .checked=${!!slot.stop}
              @change=${(e: Event) => this.patchSlot({
                stop: (e.target as HTMLInputElement).checked ? formatFixed(Math.min(DAY, resolveTime(slot.start, sun) + 120)) : null,
              })} /> ${t('hasEnd')}</label>`
        : nothing}
      <div class="field">
        <span>${t('action')}</span>
        <div class="row">
          <select aria-label=${t('action')} ?disabled=${!defs.length} @change=${(e: Event) => {
            const def = defs.find((d) => d.service === value(e));
            if (def) this.patchSlot({ actions: buildActions(targets, def.service, defaultData(def, this.hass, targets[0])) });
          }}>
            ${current ? nothing : html`<option value="" selected>${t('custom')}</option>`}
            ${defs.map((d) => html`<option value=${d.service} ?selected=${d.service === current?.service}>${t(`a_${d.label}` as Key)}</option>`)}
          </select>
          ${current?.field && common ? this.fieldInput(current, current.field, common, targets, t) : nothing}
          ${current?.extra && common ? this.fieldInput(current, current.extra, common, targets, t) : nothing}
        </div>
        ${current ? nothing : html`<ul class="raw small muted">${slot.actions.map((a) =>
          html`<li>${a.entity_id ? friendly(this.hass, a.entity_id) : ''} · ${a.service} ${a.service_data ? JSON.stringify(a.service_data) : ''}</li>`)}</ul>`}
      </div>
      <div class="row end">
        ${slot.stop ? html`<button class="btn" @click=${() => this.setSlots(splitSlot(this.draft.slots, sun, this.selected))}>${t('split')}</button>` : nothing}
        <button class="btn danger" @click=${() => {
          this.pendingTargets = this.chosen;
          this.setSlots(this.draft.slots.filter((_, i) => i !== this.selected));
        }}>${icon(mdiTrashCanOutline)} ${t('delete')}</button>
      </div>
    </section>`;
  }

  // ---- Jours et options ----

  private days(t: Translate) {
    const weekdays = this.draft.weekdays;
    const preset = ['daily', 'workday', 'weekend'].find((p) => weekdays.includes(p)) ?? 'chosen';
    const active = expandDays(weekdays);
    const language = languageOf(this.hass);
    return html`<section>
      <h3>${t('days')}</h3>
      <div class="row">
        ${(['daily', 'workday', 'weekend', 'chosen'] as const).map((p) => html`<button class="pill ${preset === p ? 'on' : ''}" aria-pressed=${preset === p}
          @click=${() => this.patchDraft({ weekdays: p === 'chosen' ? [...active] : [p] })}>${t(p)}</button>`)}
      </div>
      <div class="week">
        ${WEEK.map((d, i) => html`<button class="pill ${active.includes(d) ? 'on' : ''}" aria-pressed=${active.includes(d)}
          @click=${() => this.patchDraft({
            weekdays: active.includes(d) ? active.filter((a) => a !== d) : WEEK.filter((a) => a === d || active.includes(a)),
          })}>${new Date(2024, 0, 1 + i).toLocaleDateString(language, { weekday: 'short' })}</button>`)}
      </div>
      <p class="muted small">${t('daysHelp')}</p>
    </section>`;
  }

  private conditions(t: Translate) {
    if (!this.draft.slots.length) return nothing;
    const shared = sharedConditions(this.draft.slots);
    if (!shared) return html`<p class="muted small">${t('mixedConditions')}</p>`;
    const apply = (patch: Partial<typeof shared>) => {
      const next = { ...shared, ...patch };
      this.patchDraft({
        slots: this.draft.slots.map((s) => ({
          ...s,
          conditions: clone(next.conditions),
          condition_type: next.conditions.length ? next.condition_type : null,
          track_conditions: next.conditions.length ? next.track_conditions : false,
        })),
      });
    };
    const patch = (index: number, change: Partial<Condition>) =>
      apply({ conditions: shared.conditions.map((c, i) => (i === index ? { ...c, ...change } : c)) });
    // Le champ et la liste montrent le nom de l'entité (en gras dans la liste) ; l'identifiant est affiché dessous.
    const { labels, sorted } = this.entityList();
    return html`<div class="field">
      <span>${t('conditions')}</span>
      ${guard([sorted], () => html`<datalist id="entities">${sorted.map(([id, label]) => html`<option value=${label}>${id}</option>`)}</datalist>`)}
      ${shared.conditions.map((c, i) => {
        const known = !!this.hass.states[c.entity_id];
        const met = known && conditionMet(this.hass, c);
        const current = conditionValue(this.hass, c);
        return html`<div class="condition ${known ? (met ? 'met' : 'unmet') : ''}">
          <input class="full" list="entities" placeholder=${t('condEntity')} aria-label=${t('condEntity')} .value=${labels.get(c.entity_id) ?? c.entity_id} title=${c.entity_id}
            @change=${(e: Event) => patch(i, { entity_id: resolveEntity(this.hass, value(e), labels), attribute: null })} />
          ${known
            ? html`<small class="cond-state">${c.entity_id}${usesAttribute(c) ? ` (${c.attribute})` : ''} · ${t('currently')} <b>${String(current)}</b>
                · ${met ? t('condMet') : t('condUnmet')}</small>`
            : nothing}
          <div class="row">
            <select @change=${(e: Event) => patch(i, { match_type: value(e) as MatchType })}>
              ${(['is', 'not', 'below', 'above'] as const).map((m) => html`<option value=${m} ?selected=${m === c.match_type}>${t(m)}</option>`)}
            </select>
            <datalist id="values-${i}">${valueSuggestions(this.hass, c).map((v) => html`<option value=${v}>${this.stateText(c, v)}</option>`)}</datalist>
            <input class="grow" list="values-${i}" placeholder=${t('condValue')} aria-label=${t('condValue')} .value=${String(c.value)}
              @change=${(e: Event) => {
                const text = value(e).trim();
                const numeric = (c.match_type === 'below' || c.match_type === 'above') && text !== '' && !Number.isNaN(Number(text));
                patch(i, { value: numeric ? Number(text) : text });
              }} />
            <button class="btn danger" aria-label=${t('delete')}
              @click=${() => apply({ conditions: shared.conditions.filter((_, x) => x !== i) })}>${icon(mdiTrashCanOutline)}</button>
          </div>
        </div>`;
      })}
      <div class="row">
        <button class="btn" @click=${() => apply({ conditions: [...shared.conditions, { entity_id: '', match_type: 'is', value: '' }] })}>${icon(mdiPlus)} ${t('addCondition')}</button>
        ${shared.conditions.length > 1
          ? html`<select @change=${(e: Event) => apply({ condition_type: value(e) as 'and' | 'or' })}>
              ${(['and', 'or'] as const).map((k) => html`<option value=${k} ?selected=${k === shared.condition_type}>${t(k)}</option>`)}
            </select>`
          : nothing}
      </div>
      ${shared.conditions.length
        ? html`<label class="check"><input type="checkbox" .checked=${shared.track_conditions}
            @change=${(e: Event) => apply({ track_conditions: (e.target as HTMLInputElement).checked })} /> ${t('track')}</label>`
        : nothing}
    </div>`;
  }

  private options(t: Translate, open = false, withConditions = true) {
    return html`<details ?open=${open}>
      <summary>${t('options')}</summary>
      <label class="field"><span>${t('tags')}</span>
        <input .value=${this.tagText} @input=${(e: Event) => {
          this.tagText = value(e);
          this.patchDraft({ tags: [...new Set(this.tagText.split(',').map((s) => s.trim()).filter(Boolean))] });
        }} />
      </label>
      <div class="row">
        ${(['start_date', 'end_date'] as const).map((key) => html`<label class="field grow"><span>${t(key === 'start_date' ? 'from' : 'to')}</span>
          <input type="date" .value=${this.draft[key] ?? ''} @change=${(e: Event) => this.patchDraft({ [key]: value(e) || null })} /></label>`)}
      </div>
      <label class="field"><span>${t('repeat')}</span>
        <select @change=${(e: Event) => this.patchDraft({ repeat_type: value(e) as RepeatType })}>
          ${(['repeat', 'pause', 'single'] as const).map((r) => html`<option value=${r} ?selected=${r === this.draft.repeat_type}>${t(`repeat_${r}`)}</option>`)}
        </select>
      </label>
      ${withConditions ? this.conditions(t) : nothing}
    </details>`;
  }

  /** Liste des plages, pratique à la souris : un clic sélectionne la plage. */
  private slotList(sun: SunTimes, t: Translate) {
    const slots = this.draft.slots;
    if (!slots.length) return nothing;
    return html`<ol class="slots">
      ${ranges(slots, sun).map((r) => {
        const slot = slots[r.index];
        return html`<li><button class=${r.index === this.selected ? 'sel' : ''} aria-pressed=${r.index === this.selected}
            style=${toneStyle(slot)} @click=${() => (this.selected = r.index)}>
          <i></i><time>${clock(r.start)}${r.stop === null ? '' : ` – ${clock(r.stop)}`}</time><span>${actionLabel(slot.actions[0], t)}</span>
        </button></li>`;
      })}
    </ol>`;
  }

  private actions(t: Translate) {
    if (!this.schedule) return nothing;
    return html`<button class="btn danger ${this.armed === 'delete' ? 'armed' : ''}" ?disabled=${this.busy} @click=${() => this.deleteSchedule()}
        title=${t('delete')} aria-label=${this.armed === 'delete' ? t('confirmDelete') : t('delete')}>${icon(mdiTrashCanOutline)}${this.armed === 'delete' ? t('confirmDelete') : nothing}</button>
      <button class="btn" ?disabled=${this.busy || this.dirty} title=${t('duplicate')} aria-label=${t('duplicate')} @click=${() => this.duplicate(t)}>${icon(mdiContentCopy)}</button>
      <button class="btn" ?disabled=${this.busy || this.dirty} title=${t('run')} aria-label=${t('run')}
        @click=${() => this.call(() => runSchedule(this.hass, this.schedule!.entity_id))}>${icon(mdiPlay)}</button>`;
  }

  private messages(t: Translate, problem: string | null) {
    const elsewhere = this.changedElsewhere;
    return html`${problem ? html`<p class="problem" role="alert">${t(`err_${problem}` as Key)}</p>` : nothing}
      ${elsewhere ? html`<p class="elsewhere small" role="status">${t(elsewhere === 'changed' ? 'changedElsewhere' : 'removedElsewhere')}</p>` : nothing}
      ${this.error ? html`<p class="problem" role="alert">${this.error}</p>` : nothing}
      ${this.armed === 'discard'
        ? html`<button class="btn danger armed full discard" @click=${() => this.close(true)}>${t('discard')}</button>`
        : nothing}`;
  }

  private saveButton(t: Translate) {
    const overwrite = this.armed === 'overwrite';
    return html`<button class="btn primary ${overwrite ? 'danger armed' : ''}" ?disabled=${this.busy || this.changedElsewhere === 'removed'}
      @click=${() => this.save()}>${overwrite ? t('overwrite') : t('save')}</button>`;
  }

  private nameField(t: Translate) {
    const name = this.draft.name.trim();
    // Renommer ou effacer le nom recrée l'entité.
    const renamed = !!this.schedule && name !== (this.schedule.name ?? '');
    return html`<label class="field"><span>${t('name')}</span>
        <input .value=${this.draft.name} placeholder=${t('namePlaceholder')} @input=${(e: Event) => this.patchDraft({ name: value(e) })} />
      </label>
      ${renamed ? html`<p class="warn small">${t('renameWarning')}</p>` : nothing}`;
  }

  /** Page entière, pour un écran d'ordinateur : grande frise puis trois colonnes. */
  private renderPage(t: Translate, sun: SunTimes, problem: string | null) {
    return html`<div class="page">
      <div class="page-head">
        <button class="btn" @click=${() => this.close()}>${icon(mdiArrowLeft)} ${t('back')}</button>
        <h2>${this.schedule ? scheduleName(this.hass, this.schedule) : t('new')}</h2>
        ${this.actions(t)}
        <button class="btn" @click=${() => this.close()}>${t('cancel')}</button>
        ${this.saveButton(t)}
      </div>
      ${this.messages(t, problem)}
      <div class="box">${this.timeline(sun, t)}</div>
      <div class="cols">
        <div class="box">
          <h3>${t('selectedSlot')}</h3>
          ${this.draft.slots.length ? this.slotForm(sun, t) : html`<p class="muted small">${t('noSlotYet')}</p>`}
          ${this.slotList(sun, t)}
        </div>
        <div class="box">
          ${this.nameField(t)}
          ${this.devices(t)}
          <section>${this.conditions(t)}</section>
        </div>
        <div class="box">
          ${this.days(t)}
          ${this.options(t, true, false)}
        </div>
      </div>
    </div>`;
  }

  render() {
    const t = translator(languageOf(this.hass));
    const sun = sunTimes(this.hass);
    const problem = this.attempted ? validate(this.draft, sun) : null;
    if (this.page) return this.renderPage(t, sun, problem);
    return html`<dialog @cancel=${(e: Event) => { e.preventDefault(); this.close(); }} @close=${(e: Event) => this.onDialogClose(e)}>
      <header>
        <h2>${this.schedule ? scheduleName(this.hass, this.schedule) : t('new')}</h2>
        <button class="btn" aria-label=${t('close')} @click=${() => this.close()}>${icon(mdiClose)}</button>
      </header>
      <div class="body">
        ${this.nameField(t)}
        ${this.devices(t)}
        ${this.timeline(sun, t)}
        ${this.slotForm(sun, t)}
        ${this.days(t)}
        ${this.options(t)}
      </div>
      <footer>
        ${this.messages(t, problem)}
        <div class="row">
          ${this.actions(t)}
          <span class="spacer"></span>
          <button class="btn" @click=${() => this.close()}>${t('cancel')}</button>
          ${this.saveButton(t)}
        </div>
      </footer>
    </dialog>`;
  }
}

if (!customElements.get('scheduler-planner-editor')) customElements.define('scheduler-planner-editor', SchedulerPlannerEditor);
