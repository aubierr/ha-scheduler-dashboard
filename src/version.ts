declare const __VERSION__: string;

/** Version du script, injectée à la compilation depuis package.json. */
export const VERSION: string = typeof __VERSION__ === 'string' ? __VERSION__ : 'dev';

/**
 * Le panneau reçoit de l'intégration la version installée. Si elle diffère, la page affiche encore
 * un ancien script (application mobile ou onglet ouvert avant la mise à jour) : il faut recharger.
 */
export const isOutdated = (installed: unknown) => typeof installed === 'string' && installed !== '' && installed !== VERSION;
