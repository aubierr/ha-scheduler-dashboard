# Scheduler Dashboard

[English](README.md) · **Français** · [Deutsch](README.de.md) · [Español](README.es.md)

Un tableau de bord Home Assistant complet pour gérer les plannings du
[composant Scheduler](https://github.com/nielsfaber/scheduler-component).

> [!WARNING]
> **Version précoce.** Elle n'a été testée qu'avec des données fictives, pas encore sur un vrai Home Assistant.
> Sauvegarde ta configuration et fais tes essais sur un planning sans importance.
> Les retours sont les bienvenus dans les [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Vue Semaine](docs/screenshots/week.png)

## Fonctionnalités

- **Aujourd'hui :** les plannings du jour et les prochains déclenchements.
- **Semaine :** tous les plannings réunis jour par jour, navigation et filtres. Un clic sur une plage l'ouvre dans l'éditeur.
- **Tous les plannings :** recherche, filtres par pièce, type et tag, tri, activation.
- **Éditeur :** frise de 24 h à glisser, heures fixes ou liées au soleil, jours, conditions, période,
  tags, duplication, exécution immédiate et suppression.
- Suit le thème clair ou sombre de Home Assistant. Pensé pour le téléphone et l'ordinateur.
- Interface en français, anglais, allemand, espagnol, italien et néerlandais.

| Aujourd'hui | Éditeur |
|---|---|
| ![Vue Aujourd'hui](docs/screenshots/today.png) | ![Éditeur](docs/screenshots/editor.png) |

![Tous les plannings, thème sombre](docs/screenshots/all-dark.png)

*Les captures montrent des données de démonstration.*

## Prérequis

- Home Assistant avec le [composant Scheduler](https://github.com/nielsfaber/scheduler-component).
  Ce projet n'en est que l'interface.

## Installation

### HACS (dépôt personnalisé)

1. HACS → ⋮ → **Dépôts personnalisés**.
2. Ajouter `https://github.com/aubierr/ha-scheduler-dashboard` avec le type **Tableau de bord**.
3. Télécharger **Scheduler Dashboard**. Tant qu'il n'existe que des préversions, il peut être nécessaire d'autoriser les versions bêta.
4. Recharger la page du navigateur.

### Manuelle

1. Télécharger `ha-scheduler-dashboard.js` depuis les [releases](https://github.com/aubierr/ha-scheduler-dashboard/releases)
   (ou depuis [`dist/`](dist)) dans `config/www/`.
2. **Paramètres → Tableaux de bord → ⋮ → Ressources** : ajouter `/local/ha-scheduler-dashboard.js`
   comme **module JavaScript**. Le *mode avancé* du profil utilisateur peut être nécessaire pour voir ce menu.
3. Recharger la page du navigateur.

## Utilisation

### Comme tableau de bord dédié

Créer un tableau de bord vide, ouvrir l'éditeur de configuration brut et remplacer son contenu par :

```yaml
strategy:
  type: custom:scheduler-planner
```

Un `title:` facultatif peut être ajouté à côté de `type:`.

### Comme carte

De préférence dans une vue de type *Panneau* :

```yaml
type: custom:scheduler-planner
view: week # facultatif : today (défaut), week ou all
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
- Les actions que l'éditeur ne sait pas représenter sont conservées et affichées comme *personnalisées*.

## Prévu ensuite

- Carte compacte
- Détection des plannings contradictoires

## Développement

Node.js 22.12 ou plus récent.

```sh
npm ci
npm run dev     # démo avec fausses données ; ajouter ?dark, ?lang=en ou ?view=week à l'adresse
npm test
npm run build   # produit dist/ha-scheduler-dashboard.js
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
