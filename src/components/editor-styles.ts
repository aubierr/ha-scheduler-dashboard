import { css } from 'lit';

export const editorStyles = css`
  dialog {
    position: fixed; inset: 0 0 0 auto; margin: 0; padding: 0; border: 0; width: min(540px, 100%);
    height: 100%; height: 100dvh; max-height: none; max-width: 100%; background: var(--sp-card); color: var(--sp-text); box-shadow: -8px 0 30px #0004;
  }
  dialog[open] { display: flex; flex-direction: column; }
  dialog::backdrop { background: #0007; }
  header, footer { padding: 12px 16px; flex: none; }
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
  .condition { margin-bottom: 6px; }
  .target { display: inline-flex; align-items: center; gap: 6px; padding: 5px 6px 5px 10px; margin-bottom: 8px; border-radius: 99px; background: color-mix(in srgb, var(--c) 16%, transparent); }
  .target > svg { color: var(--c); }
  .target button { display: grid; place-items: center; padding: 2px; border-radius: 50%; }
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
  .discard { margin-bottom: 8px; }
`;
