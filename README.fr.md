# Scheduler Dashboard

[English](README.md) · **Français** · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.nb.md) · [Čeština](README.cs.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [简体中文](README.zh-Hans.md)

Un tableau de bord Home Assistant complet pour gérer les plannings du
[composant Scheduler](https://github.com/nielsfaber/scheduler-component).

[![Ouvrir dans le Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![Ajouter l’intégration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

> [!TIP]
> **[Essayer la démo en ligne](https://aubierr.github.io/ha-scheduler-dashboard/)** : le tableau de bord et les cartes avec de fausses données, directement
> dans ton navigateur ([cartes](https://aubierr.github.io/ha-scheduler-dashboard/?card)). Les modifications sont perdues au rechargement.

> [!NOTE]
> **Projet jeune.** Sauvegarde ta configuration avant de l’essayer et signale les problèmes dans les [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Vue Semaine](docs/screenshots/week.png)

## Fonctionnalités

- **Aujourd'hui :** les plannings du jour et les prochains déclenchements.
- **Semaine :** tous les plannings réunis jour par jour, navigation et filtres. Un clic sur une plage l'ouvre dans l'éditeur.
- **État en direct :** chaque planning indique s’il est **Actif**, bloqué par ses conditions (et laquelle), en **Écart** avec l’appareil ou en **Conflit** avec un autre planning qui pilote le même appareil.
- **Tous les plannings :** recherche, filtres par pièce, type et tag, tri, activation.
- **Éditeur :** frise de 24 h à glisser, heures fixes ou liées au soleil, jours, conditions, période,
  tags, duplication, exécution immédiate et suppression.
- Suit le thème clair ou sombre de Home Assistant. Pensé pour le téléphone et l'ordinateur.
- Interface en 16 langues : français, anglais, allemand, espagnol, italien, néerlandais, polonais, portugais (Portugal et Brésil), suédois, danois, norvégien, tchèque, russe, ukrainien et chinois simplifié.

| Aujourd'hui | Éditeur |
|---|---|
| ![Vue Aujourd'hui](docs/screenshots/today.png) | ![Éditeur](docs/screenshots/editor.png) |

![Tous les plannings, thème sombre](docs/screenshots/all-dark.png)

*Les captures montrent des données de démonstration.*

## Prérequis

- Home Assistant avec le [composant Scheduler](https://github.com/nielsfaber/scheduler-component).
  Ce projet n'en est que l'interface.

## Installation

Installer d'abord le [composant Scheduler](https://github.com/nielsfaber/scheduler-component) et l'ajouter dans
**Paramètres → Appareils et services**.

### 1. Télécharger depuis le Marketplace

[![Ouvrir dans le Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

Cliquer sur le bouton, puis sur **Installer**, et **redémarrer Home Assistant**.

À la main : **Paramètres → Marketplace → Ajouter depuis un lien** (*Add from link*), saisir `https://github.com/aubierr/ha-scheduler-dashboard`, choisir le
type **Intégration**, puis ouvrir **Scheduler Dashboard** et l'installer. L'ajout d'un dépôt par un lien demande de
[connecter GitHub](https://www.home-assistant.io/integrations/marketplace/#connecting-github). Avant Home Assistant 2026.11, utiliser **HACS → ⋮ → Dépôts personnalisés** avec le
type **Intégration**.

### 2. Ajouter l'intégration

[![Ajouter l’intégration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

Ou **Paramètres → Appareils et services → Ajouter une intégration → Scheduler Dashboard**, puis valider.

C'est tout : **Plannings** apparaît dans la barre latérale. La carte est enregistrée automatiquement. Si la page ne
s'affiche pas, recharger le navigateur (ou relancer l'application mobile).

> **Vous aviez la 0.1.0 ?** C'était un dépôt de type tableau de bord (JavaScript). Dans le Marketplace, le
> désinstaller et retirer le lien du dépôt, supprimer toute ressource ajoutée à la main, puis suivre les étapes
> ci-dessus.

### Sans le Marketplace

Télécharger `scheduler_dashboard.zip` depuis la [dernière release](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest), l'extraire dans
`config/custom_components/scheduler_dashboard/`, redémarrer Home Assistant et faire l'étape 2.

## Utilisation

Ouvrir **Plannings** dans la barre latérale pour tout gérer.

Sur tes tableaux de bord, ajoute la **carte compacte** (*Scheduler Dashboard – compact*, avec un éditeur visuel). Elle
liste les plannings d'une pièce, d'un tag ou d'un type d'appareil, avec le mode en cours, la journée en un coup d'œil
et les interrupteurs. Touche un planning pour le modifier ; la flèche ouvre le panneau complet. Tous les réglages sont
facultatifs :

```yaml
type: custom:scheduler-planner-card
area: living_room # identifiant de la pièce
tag: heating      # tag des plannings
domain: climate   # type d'appareil
hide_disabled: true
```

L'interface complète est aussi disponible en carte (*Scheduler Dashboard – full*). Elle occupe toute la largeur d'une
vue en sections ; pour remplir la page, choisis une vue de type *Panneau* :

```yaml
type: custom:scheduler-planner
view: week # facultatif : today (défaut), week ou all
```

Ou comme tableau de bord à part entière, dans l'éditeur de configuration brut d'un tableau de bord vide :

```yaml
strategy:
  type: custom:scheduler-planner
```

## À savoir

- Une action est lancée au **début** de sa plage. La fin n'annule rien : pour changer d'état à nouveau,
  il faut ajouter une plage qui commence à cette heure.
- Les jours s'appliquent à toutes les plages d'un planning (modèle du composant).
- « Jours ouvrés » est affiché comme lundi à vendredi : les jours fériés ne sont pas pris en compte à l'écran.
- Dans la vue Semaine, les heures liées au soleil sont les mêmes chaque jour (approximation), et un planning
  à exécution unique apparaît à chaque jour prévu.
- Renommer un planning recrée son entité. Un problème lié est signalé dans
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202).
- Le panneau et les cartes sont ouverts à tous les utilisateurs, pas seulement aux administrateurs : comme tout
  utilisateur de Home Assistant, ils peuvent déjà appeler les actions de Scheduler. Une plage peut passer minuit (22:00 → 02:00).
- Le titre dans la barre latérale suit la langue du serveur. Pour le changer : **Paramètres → Appareils et services →
  Scheduler Dashboard → Configurer**.
- Les actions que l'éditeur ne sait pas représenter sont conservées et affichées comme *personnalisées*.

## Prévu ensuite

Idées et demandes bienvenues dans les [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

## Développement

Node.js 22.12 ou plus récent.

```sh
npm ci
npm run dev     # démo avec fausses données ; ajouter ?dark, ?lang=en ou ?view=week à l'adresse
npm test
npm run build   # produit custom_components/scheduler_dashboard/frontend/
```

Voir [CONTRIBUTING.md](CONTRIBUTING.md) (en anglais), notamment pour ajouter une langue.

## Remerciements

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), qui fait le vrai travail de planification.
- Idées de design inspirées de [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) et
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Icônes [Material Design Icons](https://pictogrammers.com/library/mdi/).

Ce projet n'est pas affilié à ces projets.

## Licence

[MIT](LICENSE)
