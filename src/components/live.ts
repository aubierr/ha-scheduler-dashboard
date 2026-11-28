import { mdiAlertOutline, mdiCallSplit, mdiSwapHorizontal, mdiTimerSand } from '@mdi/js';
import { css, html, nothing } from 'lit';
import type { Translate } from '../i18n';
import type { Hass } from '../types';
import { icon } from '../view';
import { targetsOf } from '../model/actions';
import { Insight, Item, Live, conditionText, driftText } from './items';

/** Pastille « Actif », « Conditions non remplies » ou « En attente des capteurs ». */
export function livePill(live: Live, t: Translate) {
  if (live === 'running') return html`<span class="live running" title=${t('runningHelp')}><i></i>${t('liveRunning')}</span>`;
  if (live === 'blocked') return html`<span class="live blocked" title=${t('blockedHelp')}>${icon(mdiAlertOutline)}${t('liveBlocked')}</span>`;
  if (live === 'waiting') return html`<span class="live waiting" title=${t('waitingHelp')}>${icon(mdiTimerSand)}${t('liveWaiting')}</span>`;
  return nothing;
}

/** Pastille, puis ce qui bloque, l'écart avec l'appareil ou le conflit. */
export function liveInfo(insight: Insight | undefined, item: Item, hass: Hass, t: Translate) {
  if (!insight?.live) return nothing;
  const lines = insight.blocking.map((c) => conditionText(hass, c, t));
  return html`
    ${insight.conflicts.length
      ? html`<span class="live conflict" title=${t('conflictHelp')}>${icon(mdiCallSplit)}${t('conflict')}</span>`
      : insight.drift
        ? html`<span class="live drift" title=${t('driftHelp')}>${icon(mdiSwapHorizontal)}${t('drift')}</span>`
        : livePill(insight.live, t)}
    ${lines.length > 1
      ? // Dépliable au clic ou au clavier : le survol ne suffit pas sur un écran tactile.
        html`<details class="why" @click=${(e: Event) => e.stopPropagation()}>
          <summary>${lines[0]} <b>+${lines.length - 1}</b></summary>
          ${lines.slice(1).map((l) => html`<span>${l}</span>`)}
        </details>`
      : lines.length
        ? html`<span class="why">${lines[0]}</span>`
        : nothing}
    ${insight.conflicts.length
      ? html`<span class="why" title=${t('conflictHelp')}>${t('conflictWith')} ${insight.conflicts.map((i) => i.name).join(', ')}</span>`
      : insight.drift
        ? html`<span class="why" title=${t('driftHelp')}>${t('deviceIs')} ${driftText(hass, insight.drift, t, targetsOf(item.schedule.timeslots).length > 1)}</span>`
        : nothing}
  `;
}

export const liveStyles = css`
  .live { display: inline-flex; align-items: center; gap: 5px; width: fit-content; padding: 1px 8px 1px 6px; border-radius: 99px; font-size: 0.74rem; font-weight: 600; white-space: nowrap; }
  .live svg { width: 14px; height: 14px; }
  .live.running { color: color-mix(in srgb, #1f8a3e 75%, var(--sp-text)); background: #3fb25a26; }
  .live.running i { width: 8px; height: 8px; border-radius: 50%; background: #3fb25a; box-shadow: 0 0 0 0 #3fb25a99; animation: pulse 2s infinite; }
  .live.blocked { color: color-mix(in srgb, #a86400 75%, var(--sp-text)); background: #e0a10026; }
  .live.waiting { color: var(--sp-muted); background: var(--sp-soft); }
  .live.drift { color: color-mix(in srgb, #2f6fc0 75%, var(--sp-text)); background: #4f9ee826; }
  .live.conflict { color: color-mix(in srgb, #c0392b 75%, var(--sp-text)); background: #e74c3c22; }
  .why { font-size: 0.75rem; line-height: 1.3; color: var(--sp-muted); overflow-wrap: anywhere; }
  .why b { font-weight: 600; }
  /* Au-dessus du bouton qui couvre la ligne, pour rester cliquable. */
  details.why { position: relative; z-index: 1; }
  details.why summary { cursor: pointer; list-style: none; }
  details.why summary::-webkit-details-marker { display: none; }
  details.why summary b { display: inline-block; padding: 0 5px; border-radius: 99px; background: var(--sp-soft); color: var(--sp-text); }
  details.why[open] summary b { display: none; }
  details.why span { display: block; margin-top: 2px; }
  @keyframes pulse { 70% { box-shadow: 0 0 0 6px #3fb25a00; } 100% { box-shadow: 0 0 0 0 #3fb25a00; } }
  @media (prefers-reduced-motion: reduce) { .live.running i { animation: none; } }
`;
