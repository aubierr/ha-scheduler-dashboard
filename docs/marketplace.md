# Publication dans le Marketplace (dépôts par défaut de HACS)

Le dépôt remplit toutes les conditions du [guide du Marketplace](https://contributors.home-assistant.io/marketplace/guides/catalog/)
et de <https://hacs.xyz/docs/publish/include/>. Depuis Home Assistant 2026.11, HACS est intégré sous le nom de
Marketplace ; son catalogue reste `hacs/default`.
Ce guide sert le jour où l'on soumet la demande d'inclusion à [hacs/default](https://github.com/hacs/default).

## Conditions, et où elles sont remplies

| Condition | État | Où |
| --- | --- | --- |
| Dépôt public sur GitHub, non archivé | ✅ | réglages du dépôt |
| Description et topics | ✅ | réglages du dépôt |
| Issues activées | ✅ | réglages du dépôt |
| Licence reconnue par GitHub et approuvée OSI | ✅ | `LICENSE` (MIT) |
| README expliquant l'installation et l'usage | ✅ | `README.md` et traductions |
| `hacs.json` à la racine, avec `name` | ✅ | `hacs.json` (`zip_release`, `filename`, `homeassistant`) |
| Une seule intégration dans `custom_components/` | ✅ | `custom_components/scheduler_dashboard/` |
| `manifest.json` : `domain`, `documentation`, `issue_tracker`, `codeowners`, `name`, `version` | ✅ | `custom_components/scheduler_dashboard/manifest.json` |
| `categories` dans `manifest.json` (facultatif, avertissement si absent) | ✅ | `helpers` ([liste](https://contributors.home-assistant.io/core/integrations/categories/)) |
| `connectivity` dans `manifest.json` (facultatif) | sans objet | l’intégration ne se connecte à rien |
| Parties du README réservées à GitHub masquées (2026.12) | ✅ | balises `ha-marketplace:exclude-start` et `exclude-end` dans `README.md` |
| Domaine sans conflit avec le cœur de Home Assistant | ✅ | `scheduler_dashboard` |
| Icône de marque locale (`brand/icon.png`) | ✅ | `brand/icon.png` (256 px) et `icon@2x.png` (512 px) |
| Action HACS **sans aucun `ignore`** | ✅ | `.github/workflows/validate.yml` |
| Action hassfest | ✅ | `.github/workflows/validate.yml` |
| Release GitHub complète (pas seulement une étiquette), créée **après** des validations réussies | ✅ | `.github/workflows/release.yml` |
| PR ouverte par le propriétaire du dépôt, depuis un compte personnel | ✅ | compte `aubierr` |

Les validations tournent à chaque envoi sur `main` et chaque nuit : le badge **Validate** du README
indique à tout moment si le dépôt est toujours conforme.

## Le jour de la soumission

1. Vérifier que le dernier passage de [Validate](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml)
   est vert (sinon le relancer avec **Run workflow**).
2. Publier une release **après** ce passage vert (étiquette `vX.Y.Z`, voir `CONTRIBUTING.md`).
3. Forker [hacs/default](https://github.com/hacs/default) et créer une branche (pas `master`).
4. Dans le fichier `integration`, ajouter `"aubierr/ha-scheduler-dashboard",` **à sa place alphabétique**
   (sans tenir compte de la casse), pas à la fin. Le fichier doit rester un JSON valide.
5. Ouvrir la PR avec le texte ci-dessous, ne demander aucune relecture, et la passer en
   « Ready for review ».
6. Après l'inclusion, remplacer dans les README le badge `Marketplace-Custom` par `Marketplace-Default`.

## Texte de la PR

Remplacer `<…>` par les liens du jour : la release, le passage du job **HACS validation** et celui du
job **Hassfest** (page de l'exécution de *Validate*, onglet du job).

```markdown
## Checklist

- [x] I've read the [publishing documentation](https://hacs.xyz/docs/publish/start).
- [x] I've added the [HACS action](https://hacs.xyz/docs/publish/action) to my repository.
- [x] (For integrations only) I've added the [hassfest action](https://developers.home-assistant.io/blog/2020/04/16/hassfest/) to my repository.
- [x] The actions are passing without any disabled checks in my repository.
- [x] I've added a link to the action run on my repository below in the links section.
- [x] I've created a new release of the repository after the validation actions were run successfully.

## Links

Link to current release: <https://github.com/aubierr/ha-scheduler-dashboard/releases/tag/vX.Y.Z>
Link to successful HACS action (without the `ignore` key): <…>
Link to successful hassfest action (if integration): <…>
```
