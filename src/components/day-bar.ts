import { html } from 'lit';
import type { Translate } from '../i18n';
import { ranges } from '../model/schedule';
import { DAY, SunTimes, clock } from '../model/time';
import type { Slot } from '../types';
import { actionLabel, isPassive, toneStyle } from '../view';

export const percent = (minutes: number) => `${(minutes / DAY) * 100}%`;

/** Mini-frise de 24 h affichée sur les tuiles. */
/** `labels` : écrit l'action dans les plages assez longues (tableau sur grand écran). */
export function dayBar(slots: Slot[], sun: SunTimes, now: number | null, color: string, t: Translate, tones = true, labels = false) {
  return html`<div class="bar" style="--c:${color}">
    ${ranges(slots, sun).map((r) => {
      const slot = slots[r.index];
      const text = actionLabel(slot.actions[0], t);
      const label = `${clock(r.start)}${r.stop === null ? '' : ` – ${clock(r.stop)}`} · ${text}`;
      return r.stop === null
        ? html`<i class="dot" style="left:${percent(r.start)};${tones ? toneStyle(slot) : ''}" title=${label}></i>`
        : html`<i class="seg ${isPassive(slot, slots) ? 'passive' : ''}" style="left:${percent(r.start)};width:${percent(r.stop - r.start)};${tones ? toneStyle(slot) : ''}" title=${label}>${labels && r.stop - r.start >= 60 ? html`<span>${text}</span>` : ''}</i>`;
    })}
    ${now === null ? '' : html`<b style="left:${percent(now)}"></b>`}
  </div>`;
}
