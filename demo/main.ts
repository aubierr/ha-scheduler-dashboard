import '../src/index';
import type { SchedulerPlanner } from '../src/components/planner';
import { LANGUAGES, supportedLanguage } from '../src/i18n';
import { createMockHass } from './mock-hass';

if (new URLSearchParams(location.search).has('panel')) {
  const panelElement = document.createElement('scheduler-planner-panel') as SchedulerPlanner;
  panelElement.narrow = window.innerWidth < 870;
  document.querySelector('scheduler-planner')!.replaceWith(panelElement);
}
if (new URLSearchParams(location.search).has('card')) {
  // Deux cartes compactes : une pièce et un tag.
  const box = document.createElement('div');
  box.className = 'cards';
  box.innerHTML = '<scheduler-planner-card></scheduler-planner-card><scheduler-planner-card></scheduler-planner-card><scheduler-planner-card-editor></scheduler-planner-card-editor>';
  document.querySelector('scheduler-planner')!.replaceWith(box);
  const [salon, heating] = box.querySelectorAll('scheduler-planner-card') as unknown as Array<{ setConfig(c: object): void }>;
  salon.setConfig({ area: 'salon' });
  heating.setConfig({ title: 'Chauffage', tag: 'chauffage' });
  (box.lastElementChild as unknown as { setConfig(c: object): void }).setConfig({ tag: 'chauffage' });
}
const planner = document.querySelector('scheduler-planner, scheduler-planner-panel') as SchedulerPlanner | null;
const cards = [...document.querySelectorAll('scheduler-planner-card, scheduler-planner-card-editor')] as unknown as Array<{ hass: unknown }>;
const logBox = document.querySelector('#log')!;
const params = new URLSearchParams(location.search);
const LANGS = Object.keys(LANGUAGES);
/** Langue demandée dans l'adresse (?lang=de), si elle est traduite. */
const langInUrl = LANGS.find((code) => code === params.get('lang'));
/**
 * Langue de la démo : celle de l'adresse, sinon la première langue traduite du navigateur
 * (« de-CH » donne l'allemand), sinon l'anglais.
 */
const lang =
  langInUrl ??
  navigator.languages.map(supportedLanguage).find(Boolean) ??
  'en';

const show = (hass: SchedulerPlanner['hass']) => {
  if (planner) planner.hass = hass;
  for (const card of cards) card.hass = hass;
};
show(createMockHass(
  lang,
  show,
  (line) => {
    logBox.textContent = line;
    console.log(line);
  },
));

// Pied de page dans la langue de la démo, avec des liens qui la conservent.
const FOOTER: Record<string, [string, string, string, string]> = {
  fr: ['Clair / sombre', 'Tableau de bord', 'Cartes', 'Démo avec fausses données : les modifications sont perdues au rechargement.'],
  en: ['Light / dark', 'Dashboard', 'Cards', 'Demo with fake data: changes are lost when you reload.'],
  de: ['Hell / dunkel', 'Dashboard', 'Karten', 'Demo mit Testdaten: Änderungen gehen beim Neuladen verloren.'],
  es: ['Claro / oscuro', 'Panel', 'Tarjetas', 'Demo con datos ficticios: los cambios se pierden al recargar.'],
  it: ['Chiaro / scuro', 'Dashboard', 'Schede', 'Demo con dati fittizi: le modifiche si perdono ricaricando.'],
  nl: ['Licht / donker', 'Dashboard', 'Kaarten', 'Demo met nepgegevens: wijzigingen gaan verloren bij herladen.'],
  pl: ['Jasny / ciemny', 'Panel', 'Karty', 'Demo z fikcyjnymi danymi: zmiany znikają po odświeżeniu.'],
  pt: ['Claro / escuro', 'Painel', 'Cartões', 'Demo com dados fictícios: as alterações perdem-se ao recarregar.'],
  'pt-BR': ['Claro / escuro', 'Painel', 'Cartões', 'Demo com dados fictícios: as alterações são perdidas ao recarregar.'],
  sv: ['Ljust / mörkt', 'Instrumentpanel', 'Kort', 'Demo med påhittade data: ändringar försvinner när sidan laddas om.'],
  da: ['Lyst / mørkt', 'Dashboard', 'Kort', 'Demo med fiktive data: ændringer går tabt ved genindlæsning.'],
  nb: ['Lyst / mørkt', 'Dashbord', 'Kort', 'Demo med fiktive data: endringer går tapt ved ny innlasting.'],
  cs: ['Světlý / tmavý', 'Ovládací panel', 'Karty', 'Ukázka s vymyšlenými daty: změny se po obnovení stránky ztratí.'],
  ru: ['Светлая / тёмная', 'Панель', 'Карточки', 'Демо с вымышленными данными: изменения теряются при обновлении.'],
  uk: ['Світла / темна', 'Панель', 'Картки', 'Демо з вигаданими даними: зміни втрачаються після оновлення.'],
  'zh-Hans': ['浅色 / 深色', '仪表盘', '卡片', '使用虚构数据的演示：重新加载后更改会丢失。'],
};
const [themeText, dashboardText, cardsText, noteText] = FOOTER[lang] ?? FOOTER.en;
// Une langue choisie dans l'adresse est conservée ; sinon les liens laissent le navigateur décider.
const withLang = (extra: string) => `?${[extra, langInUrl ? `lang=${langInUrl}` : ''].filter(Boolean).join('&')}`;
const footerLink = (id: string, text: string, href: string) => Object.assign(document.querySelector<HTMLAnchorElement>(id)!, { textContent: text, href });
document.querySelector('#theme')!.textContent = themeText;
document.querySelector('#note')!.textContent = noteText;
footerLink('#nav-dashboard', dashboardText, withLang('') === '?' ? './' : withLang(''));
footerLink('#nav-cards', cardsText, withLang('card'));
document.documentElement.lang = lang;
document.querySelector('#nav-langs')!.append(...LANGS.flatMap((code, n) => {
  const link = Object.assign(document.createElement('a'), { textContent: code.toUpperCase(), href: `?${params.has('card') ? 'card&' : ''}lang=${code}` });
  if (code === lang) link.style.fontWeight = '700';
  return n ? [' ', link] : [link];
}));

document.querySelector('#theme')!.addEventListener('click', () => document.documentElement.classList.toggle('dark'));
if (params.has('dark')) document.documentElement.classList.add('dark');

// Paramètres d'adresse utiles pour les captures : ?view=week&edit=heating&shot
if (planner && params.has('outdated')) planner.panel = { config: { version: '9.9.9' } };
const view = params.get('view');
if (planner && (view === 'today' || view === 'week' || view === 'all')) planner.view = view;
if (params.has('shot')) document.querySelector('footer')!.remove();
const edit = params.get('edit');
if (edit)
  setTimeout(() => {
    if (planner) planner.editing = planner.schedules?.find((s) => s.schedule_id === edit);
  }, 200);
