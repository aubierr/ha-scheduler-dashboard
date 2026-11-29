import { html } from 'lit';
import type { Translate } from '../i18n';
import { Range, overnight, ranges } from '../model/schedule';
import { DAY, SunTimes, clock } from '../model/time';
import type { Slot } from '../types';
import { actionLabel, isPassive, toneStyle } from '../view';

export const percent = (minutes: number) => `${(minutes / DAY) * 100}%`;

/** Morceaux à dessiner pour une plage (début, durée) : deux pour une plage qui passe minuit, le soir puis le matin. */
export function pieces(r: Range): Array<[start: number, length: number]> {
  if (r.stop === null) return [];
  if (!overnight(r)) return [[r.start, Math.max(0, r.stop - r.start)]];
  return [[r.start, DAY - r.start], [0, r.stop]].filter(([, length]) => length > 0) as Array<[number, number]>;
}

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
        : pieces(r).map(([start, length]) => html`<i class="seg ${isPassive(slot, slots) ? 'passive' : ''}" style="left:${percent(start)};width:${percent(length)};${tones ? toneStyle(slot) : ''}" title=${label}>${labels && length >= 60 ? html`<span>${text}</span>` : ''}</i>`);
    })}
    ${now === null ? '' : html`<b style="left:${percent(now)}"></b>`}
  </div>`;
}
