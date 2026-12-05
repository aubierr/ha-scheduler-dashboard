# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · **Italiano** · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.nb.md) · [Čeština](README.cs.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [简体中文](README.zh-Hans.md)

Una dashboard completa per Home Assistant per gestire le programmazioni del
[componente Scheduler](https://github.com/nielsfaber/scheduler-component).

[![Apri nel Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![Aggiungi l’integrazione](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

> [!TIP]
> **[Prova la demo online](https://aubierr.github.io/ha-scheduler-dashboard/?lang=it)**: la dashboard e le schede con dati fittizi,
> direttamente nel browser ([schede](https://aubierr.github.io/ha-scheduler-dashboard/?card&lang=it)). Le modifiche si perdono ricaricando.

> [!NOTE]
> **Progetto giovane.** Fai un backup della configurazione prima di provarlo e segnala i problemi nelle [issue](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Vista settimanale](docs/screenshots/week.png)

*Le schermate mostrano l’interfaccia in francese con dati dimostrativi.*

## Funzionalità

- **Oggi:** le programmazioni del giorno e le prossime esecuzioni.
- **Settimana:** tutte le programmazioni insieme, giorno per giorno, con navigazione e filtri. Un clic su una fascia la apre nell’editor.
- **Stato in tempo reale:** ogni programmazione indica se è **Attiva**, bloccata dalle sue condizioni (e quale), in **Scostamento** con il dispositivo o in **Conflitto** con un’altra programmazione che controlla lo stesso dispositivo.
- **Tutte le programmazioni:** ricerca, filtri per stanza, tipo e tag, ordinamento, attivazione.
- **Editor:** linea delle 24 ore trascinabile, orari fissi o legati al sole, giorni, condizioni, periodo,
  tag, duplicazione, esecuzione immediata ed eliminazione.
- Segue il tema chiaro o scuro di Home Assistant. Funziona su telefono e computer.
- Interfaccia in 16 lingue: italiano, inglese, francese, tedesco, spagnolo, olandese, polacco, portoghese (Portogallo e Brasile), svedese, danese, norvegese, ceco, russo, ucraino e cinese semplificato.

## Requisiti

- Home Assistant con il [componente Scheduler](https://github.com/nielsfaber/scheduler-component) installato.
  Questo progetto ne è solo l’interfaccia.

## Installazione

Installa prima il [componente Scheduler](https://github.com/nielsfaber/scheduler-component) e aggiungilo in
**Impostazioni → Dispositivi e servizi**.

### 1. Scarica dal Marketplace

[![Apri nel Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

Clicca il pulsante, poi **Installa**, e **riavvia Home Assistant**.

A mano: **Impostazioni → Marketplace → Aggiungi da link**, inserisci `https://github.com/aubierr/ha-scheduler-dashboard`,
scegli il tipo **Integrazione**, poi apri **Scheduler Dashboard** e installalo. Aggiungere un repository da link richiede di
[collegare GitHub](https://www.home-assistant.io/integrations/marketplace/#connecting-github). Prima di Home Assistant 2026.11,
usa **HACS → ⋮ → Repository personalizzati** con il tipo **Integrazione**.

### 2. Aggiungi l’integrazione

[![Aggiungi l’integrazione](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

Oppure **Impostazioni → Dispositivi e servizi → Aggiungi integrazione → Scheduler Dashboard**, poi conferma.

Fatto: **Programmazioni** compare nella barra laterale e la scheda viene registrata automaticamente. Se la pagina non
compare, ricarica il browser (o riavvia l’app mobile).

### Senza il Marketplace

Scarica `scheduler_dashboard.zip` dall’[ultima release](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest), estrailo in
`config/custom_components/scheduler_dashboard/`, riavvia Home Assistant ed esegui il passo 2.

## Utilizzo

Apri **Programmazioni** nella barra laterale per gestire tutto.

Nelle tue dashboard aggiungi la **scheda compatta** (*Scheduler Dashboard – compact*, con editor visuale). Elenca le
programmazioni di una stanza, di un tag o di un tipo di dispositivo, con la modalità attuale, la giornata a colpo d’occhio
e gli interruttori. Tutte le opzioni sono facoltative:

```yaml
type: custom:scheduler-planner-card
area: living_room # id della stanza
tag: heating      # tag della programmazione
domain: climate   # tipo di dispositivo
hide_disabled: true
```

L’intera interfaccia è disponibile anche come scheda (*Scheduler Dashboard – full*), a tutta larghezza; per riempire la
pagina usa una vista di tipo *Pannello*:

```yaml
type: custom:scheduler-planner
view: week # facoltativo: today (predefinito), week o all
```

## Da sapere

- Un’azione viene eseguita all’**inizio** della sua fascia. La fine di una fascia non annulla nulla: per cambiare stato,
  aggiungi una fascia che inizia a quell’ora.
- I giorni valgono per tutte le fasce di una programmazione (modello dati del componente).
- «Giorni feriali» è mostrato come da lunedì a venerdì: i giorni festivi non sono considerati sullo schermo.
- Nella vista Settimana, gli orari legati al sole sono uguali ogni giorno (approssimazione) e una programmazione
  una tantum compare in ogni giorno previsto.
- Rinominare una programmazione ne ricrea l’entità. Un problema collegato è segnalato in
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202).
- Il pannello e le schede sono aperti a tutti gli utenti, non solo agli amministratori: come ogni utente di
  Home Assistant, possono già chiamare le azioni di Scheduler. Una fascia può superare la mezzanotte (22:00 → 02:00).
- Il titolo nella barra laterale segue la lingua del server. Per cambiarlo: **Impostazioni → Dispositivi e servizi →
  Scheduler Dashboard → Configura**.
- Le azioni che l’editor non sa rappresentare sono conservate così come sono e mostrate come *personalizzate*.

## Prossimamente

Idee e richieste sono benvenute nelle [issue](https://github.com/aubierr/ha-scheduler-dashboard/issues).

## Sviluppo

Richiede Node.js 22.12 o successivo.

```sh
npm ci
npm run dev     # demo con dati fittizi; aggiungi ?dark, ?lang=it o ?view=week all’indirizzo
npm test
npm run build   # genera custom_components/scheduler_dashboard/frontend/
```

Vedi [CONTRIBUTING.md](CONTRIBUTING.md) (in inglese), anche per aggiungere una lingua.

## Riconoscimenti

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), che esegue la programmazione.
- Idee di design da [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) e
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Icone da [Material Design Icons](https://pictogrammers.com/library/mdi/).

Questo progetto non è affiliato a quei progetti.

## Licenza

[MIT](LICENSE)
