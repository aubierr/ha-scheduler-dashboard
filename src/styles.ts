import { css } from 'lit';

export const base = css`
  :host {
    --sp-text: var(--primary-text-color, #1c2430);
    --sp-muted: var(--secondary-text-color, #667085);
    --sp-card: var(--card-background-color, #fff);
    --sp-bg: var(--primary-background-color, #f3f5f8);
    --sp-soft: var(--secondary-background-color, #eef1f5);
    --sp-line: var(--divider-color, #e1e5eb);
    --sp-accent: var(--primary-color, #0b84d8);
    --sp-danger: var(--error-color, #d33a3a);
    color: var(--sp-text);
    font-family: var(--ha-font-family-body, Roboto, system-ui, sans-serif);
  }
  * { box-sizing: border-box; }
  svg { width: 20px; height: 20px; flex: none; }
  button, input, select { font: inherit; color: inherit; }
  button { cursor: pointer; border: 0; background: none; }
  button:disabled { cursor: default; opacity: 0.45; }
  :focus-visible { outline: 2px solid var(--sp-accent); outline-offset: 2px; }
  input, select {
    background: var(--sp-card); border: 1px solid var(--sp-line); border-radius: 10px;
    padding: 9px 11px; min-height: 40px; max-width: 100%;
  }
  input[type='checkbox'] { min-height: 0; width: 18px; height: 18px; accent-color: var(--sp-accent); }
  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    min-height: 40px; padding: 8px 16px; border-radius: 12px; background: var(--sp-soft); font-weight: 500;
  }
  .btn.primary { background: var(--sp-accent); color: var(--text-primary-color, #fff); }
  .btn.danger { color: var(--sp-danger); }
  .btn.danger.armed { background: var(--sp-danger); color: #fff; }
  .muted { color: var(--sp-muted); }
  .small { font-size: 0.82rem; }
  .chip {
    display: inline-flex; align-items: center; gap: 4px; padding: 2px 9px; border-radius: 99px;
    background: var(--sp-soft); color: var(--sp-muted); font-size: 0.74rem; white-space: nowrap;
  }
`;
