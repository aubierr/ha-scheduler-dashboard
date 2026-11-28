import { html } from 'lit';
import type { Translate } from '../i18n';
import { ranges } from '../model/schedule';
import { DAY, SunTimes, clock } from '../model/time';
import type { Slot } from '../types';
import { actionLabel, isPassive, toneStyle } from '../view';

export const percent = (minutes: number) => `${(minutes / DAY) * 100}%`;

/** Mini-frise de 24 h affichée sur les tuiles. */
export function dayBar(slots: Slot[], sun: SunTimes, now: number | null, color: string, t: Translate, tones = true) {
  return html`<div class="bar" style="--c:${color}">
    ${ranges(slots, sun).map((r) => {
      const slot = slots[r.index];
      const label = `${clock(r.start)}${r.stop === null ? '' : ` – ${clock(r.stop)}`} · ${actionLabel(slot.actions[0], t)}`;
      return r.stop === null
        ? html`<i class="dot" style="left:${percent(r.start)};${tones ? toneStyle(slot) : ''}" title=${label}></i>`
        : html`<i class="seg ${isPassive(slot, slots) ? 'passive' : ''}" style="left:${percent(r.start)};width:${percent(r.stop - r.start)};${tones ? toneStyle(slot) : ''}" title=${label}></i>`;
    })}
    ${now === null ? '' : html`<b style="left:${percent(now)}"></b>`}
  </div>`;
}
