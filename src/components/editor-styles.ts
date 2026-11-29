import { css } from 'lit';

export const editorStyles = css`
  dialog {
    position: fixed; inset: 0 0 0 auto; margin: 0; padding: 0; border: 0; width: min(540px, 100%);
    height: 100%; height: 100dvh; max-height: none; max-width: 100%; background: var(--sp-card); color: var(--sp-text); box-shadow: -8px 0 30px #0004;
  }
  dialog[open] { display: flex; flex-direction: column; }
  dialog::backdrop { background: #0007; }
  header, footer { padding: 12px 16px; flex: none; }
  /* La fenêtre s'affiche au-dessus de tout, hors des marges de Home Assistant : elle évite elle-même la barre d'état,
     l'encoche et la barre du bas du téléphone. */
  dialog header, dialog footer, dialog .body {
    padding-left: calc(16px + var(--safe-area-inset-left, 0px)); padding-right: calc(16px + var(--safe-area-inset-right, 0px));
  }
  dialog header { padding-top: calc(12px + var(--safe-area-inset-top, 0px)); }
  dialog footer { padding-bottom: calc(12px + var(--safe-area-inset-bottom, 0px)); }
  header { display: flex; align-items: center; gap: 10px; border-bottom: 1px solid var(--sp-line); }
  footer { border-top: 1px solid var(--sp-line); }
  h2 { margin: 0 auto 0 0; font-size: 1.15rem; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  h3 { margin: 0 0 8px; font-size: 0.95rem; }
  .body { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 18px; }
  .body > * { flex: none; }
  p { margin: 6px 0 0; }
  .field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 10px; }
  .field:last-child { margin-bottom: 0; }
  .field > span { font-size: 0.82rem; color: var(--sp-muted); }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .row.end { justify-content: flex-end; }
  .grow { flex: 1 1 150px; min-width: 0; }
  .short { width: 90px; }
  .num { width: 150px; }
  .full { width: 100%; }
  .spacer { flex: 1; }
  .check { display: flex; align-items: center; gap: 8px; margin: 6px 0 10px; }
  .condition { display: grid; gap: 6px; margin-bottom: 10px; padding: 10px; border: 1px solid var(--sp-line); border-radius: 12px; }
  .condition.met { border-left: 4px solid #3fb25a; }
  .condition.unmet { border-left: 4px solid #e0a100; }
  .condition .row { flex-wrap: nowrap; }
  .cond-state { color: var(--sp-muted); overflow-wrap: anywhere; }
  .target { display: inline-flex; align-items: center; gap: 6px; padding: 5px 6px 5px 10px; margin-bottom: 8px; border-radius: 99px; background: color-mix(in srgb, var(--c) 16%, transparent); }
  .target > svg { color: var(--c); }
  .target button { display: grid; place-items: center; padding: 2px; border-radius: 50%; }
  .shared { display: flex; gap: 6px; align-items: flex-start; margin: 0 0 8px; color: var(--sp-muted); }
  .shared.clash { color: color-mix(in srgb, #a86400 75%, var(--sp-text)); }
  .shared svg { flex: none; width: 16px; height: 16px; margin-top: 1px; }
  .results { list-style: none; margin: 6px 0 0; padding: 4px; max-height: 190px; overflow-y: auto; border: 1px solid var(--sp-line); border-radius: 12px; }
  .results button { display: flex; gap: 10px; align-items: center; width: 100%; padding: 7px 8px; text-align: left; border-radius: 8px; }
  .results button:hover { background: var(--sp-soft); }
  .results span { display: flex; flex-direction: column; min-width: 0; overflow-wrap: anywhere; }
  .hours { position: relative; height: 16px; margin: 0 10px; font-size: 0.7rem; color: var(--sp-muted); }
  .hours span { position: absolute; translate: -50%; }
  .track {
    position: relative; height: 58px; margin: 2px 10px 0; border-radius: 10px; cursor: copy; user-select: none;
    background: repeating-linear-gradient(90deg, transparent 0 calc(25% - 1px), var(--sp-line) calc(25% - 1px) 25%), var(--sp-soft);
  }
  .slot { position: absolute; top: 4px; bottom: 4px; }
  .slot > button { width: 100%; height: 100%; padding: 0; overflow: hidden; border-radius: 8px; background: var(--c); color: #1b1b1b; font-size: 0.78rem; font-weight: 600; box-shadow: inset 0 0 0 1px var(--sp-card); }
  .slot > button span { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 3px; }
  .slot.passive > button { background: color-mix(in srgb, var(--c) 30%, var(--sp-card)); color: var(--sp-text); }
  .slot.sel { z-index: 1; }
  .slot.sel > button { box-shadow: 0 0 0 2px var(--sp-text); }
  .handle { position: absolute; top: 8px; bottom: 8px; width: 24px; translate: -50%; cursor: ew-resize; touch-action: none; z-index: 2; }
  .handle::after { content: ''; position: absolute; inset: 0 8px; border-radius: 6px; background: var(--sp-card); border: 2px solid var(--sp-text); }
  .handle.start { left: 0; }
  .handle.stop { left: 100%; }
  .point { position: absolute; top: 50%; width: 22px; height: 22px; padding: 0; translate: -50% -50%; border-radius: 50%; background: var(--c); border: 3px solid var(--sp-card); }
  .point.passive { background: var(--sp-muted); }
  .point.sel { box-shadow: 0 0 0 2px var(--sp-text); z-index: 1; }
  .panel { padding: 14px; border: 1px solid var(--sp-line); border-radius: 14px; }
  .raw { margin: 4px 0 0; padding-left: 18px; overflow-wrap: anywhere; }
  .pill { padding: 7px 13px; border-radius: 99px; background: var(--sp-soft); color: var(--sp-muted); }
  .pill.on { background: var(--sp-accent); color: var(--text-primary-color, #fff); }
  .week { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; margin-top: 8px; }
  .week .pill { padding: 8px 0; border-radius: 10px; font-size: 0.85rem; }
  summary { cursor: pointer; font-weight: 600; padding: 4px 0; }
  details[open] summary { margin-bottom: 10px; }
  .warn { color: var(--warning-color, #b26a00); margin: -10px 0 0; }
  .problem { color: var(--sp-danger); margin: 0 0 8px; }
  .elsewhere { color: var(--warning-color, #b26a00); margin: 0 0 8px; }
  .discard { margin-bottom: 8px; }
  /* ---- Page entière ---- */
  :host([page]) { display: block; container-type: inline-size; }
  .page { display: flex; flex-direction: column; gap: 16px; }
  /* Collé au bord du conteneur qui défile, par-dessus sa marge intérieure, pour que rien ne dépasse au-dessus. */
  .page-head { position: sticky; top: calc(-1 * var(--sp-shell-pad, 0px)); z-index: 4; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 10px 0; background: var(--sp-bg); border-bottom: 1px solid var(--sp-line); }
  .page-head h2 { margin: 0 auto 0 8px; font-size: 1.4rem; font-weight: 600; white-space: normal; }
  .box { background: var(--sp-card); border: 1px solid var(--sp-line); border-radius: 18px; padding: 18px; min-width: 0; }
  .box > section + *, .box > * + section { margin-top: 18px; }
  .box .panel { border: 0; padding: 0; }
  .page .hours { font-size: 0.8rem; height: 20px; }
  .page .track { height: 96px; background: repeating-linear-gradient(90deg, transparent 0 calc(12.5% - 1px), var(--sp-line) calc(12.5% - 1px) 12.5%), var(--sp-soft); }
  .page .slot > button { font-size: 0.9rem; }
  .page .slot > button span { white-space: normal; line-height: 1.2; }
  .page .results { max-height: 320px; }
  .page .problem, .page .elsewhere { margin: 0; }
  .cols { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr) minmax(0, 1fr); gap: 16px; align-items: start; }
  .slots { list-style: none; margin: 16px 0 0; padding: 0; display: grid; gap: 4px; border-top: 1px solid var(--sp-line); padding-top: 12px; }
  .slots button { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 10px; border-radius: 10px; text-align: left; }
  .slots button:hover { background: var(--sp-soft); }
  .slots button.sel { background: color-mix(in srgb, var(--c, var(--sp-accent)) 16%, var(--sp-card)); font-weight: 500; }
  .slots i { width: 12px; height: 12px; border-radius: 4px; background: var(--c, var(--sp-muted)); flex: none; }
  .slots time { min-width: 110px; font-variant-numeric: tabular-nums; }
  @container (max-width: 1000px) { .cols { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .cols > :first-child { grid-column: 1 / -1; } }
  @container (max-width: 640px) { .cols { grid-template-columns: minmax(0, 1fr); } .page .track { height: 64px; } }
`;
