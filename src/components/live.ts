import { mdiAlertOutline } from '@mdi/js';
import { css, html, nothing } from 'lit';
import type { Translate } from '../i18n';
import { icon } from '../view';
import type { Live } from './items';

/** Pastille « En marche » ou « Conditions non remplies ». */
export function livePill(live: Live, t: Translate) {
  if (live === 'running') return html`<span class="live running" title=${t('runningHelp')}><i></i>${t('liveRunning')}</span>`;
  if (live === 'blocked') return html`<span class="live blocked" title=${t('blockedHelp')}>${icon(mdiAlertOutline)}${t('liveBlocked')}</span>`;
  return nothing;
}

export const liveStyles = css`
  .live { display: inline-flex; align-items: center; gap: 5px; width: fit-content; padding: 1px 8px 1px 6px; border-radius: 99px; font-size: 0.74rem; font-weight: 600; white-space: nowrap; }
  .live svg { width: 14px; height: 14px; }
  .live.running { color: #1f8a3e; background: #3fb25a26; }
  .live.running i { width: 8px; height: 8px; border-radius: 50%; background: #3fb25a; box-shadow: 0 0 0 0 #3fb25a99; animation: pulse 2s infinite; }
  .live.blocked { color: #a86400; background: #e0a10026; }
  @keyframes pulse { 70% { box-shadow: 0 0 0 6px #3fb25a00; } 100% { box-shadow: 0 0 0 0 #3fb25a00; } }
  @media (prefers-reduced-motion: reduce) { .live.running i { animation: none; } }
`;
