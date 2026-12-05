# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · **Português** · [Português (Brasil)](README.pt-BR.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.nb.md) · [Čeština](README.cs.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [简体中文](README.zh-Hans.md)

[![CI](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml)
[![Validate](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml)
[![Demo](https://img.shields.io/badge/demo-live-41BDF5.svg)](https://aubierr.github.io/ha-scheduler-dashboard/?lang=pt)
[![Marketplace Custom](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Um painel completo do Home Assistant para gerir os agendamentos do
[componente Scheduler](https://github.com/nielsfaber/scheduler-component).

[![Abrir no Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![Adicionar a integração](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

> [!TIP]
> **[Experimentar a demo online](https://aubierr.github.io/ha-scheduler-dashboard/?lang=pt)**: o painel e os cartões com dados fictícios,
> diretamente no navegador ([cartões](https://aubierr.github.io/ha-scheduler-dashboard/?card&lang=pt)). As alterações perdem-se ao recarregar.

> [!NOTE]
> **Projeto recente.** Faça uma cópia de segurança da configuração antes de experimentar e comunique problemas nas [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Vista Semana](docs/screenshots/week.png)

*As capturas de ecrã mostram a interface em francês com dados de demonstração.*

## Funcionalidades

- **Hoje:** agendamentos previstos para hoje e próximos acionamentos.
- **Semana:** todos os agendamentos juntos, dia a dia, com navegação entre semanas e filtros. Clique num intervalo para o editar.
- **Estado em tempo real:** cada agendamento mostra se está **ativo**, bloqueado pelas suas condições (e qual), com **desvio** em relação ao dispositivo ou em **conflito** com outro agendamento que controla o mesmo dispositivo.
- **Todos os agendamentos:** pesquisa, filtros por divisão, tipo e etiqueta, ordenação, ativar ou desativar.
- **Editor:** linha temporal de 24 horas arrastável, horários fixos ou relativos ao sol, dias da semana, condições, intervalo de datas,
  etiquetas, duplicar, executar agora e eliminar.
- Segue o tema claro ou escuro do Home Assistant. Funciona em telemóveis e computadores.
- Interface em 16 idiomas: português (Portugal e Brasil), inglês, francês, alemão, espanhol, italiano, neerlandês, polaco, sueco, dinamarquês, norueguês, checo, russo, ucraniano e chinês simplificado.

| Hoje | Editor |
|---|---|
| ![Vista Hoje](docs/screenshots/today.png) | ![Editor](docs/screenshots/editor.png) |

![Todos os agendamentos, tema escuro](docs/screenshots/all-dark.png)

## Requisitos

- Home Assistant com o [componente Scheduler](https://github.com/nielsfaber/scheduler-component) instalado.
  Este projeto é apenas uma interface de utilizador para ele.

## Instalação

Instale primeiro o [componente Scheduler](https://github.com/nielsfaber/scheduler-component) e adicione-o em
**Definições → Dispositivos e serviços**.

### 1. Transferir do Marketplace

[![Abrir no Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

Clique no botão, depois em **Instalar**, e **reinicie o Home Assistant**.

Manualmente: **Definições → Marketplace → Adicionar a partir de um link**, introduza `https://github.com/aubierr/ha-scheduler-dashboard`, escolha o tipo **Integração**, depois abra
**Scheduler Dashboard** e instale-o. Adicionar um repositório a partir de um link requer
[ligar o GitHub](https://www.home-assistant.io/integrations/marketplace/#connecting-github). Antes do Home Assistant 2026.11, use **HACS → ⋮ → Repositórios personalizados** com o tipo
**Integração**.

### 2. Adicionar a integração

[![Adicionar a integração](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

Ou **Definições → Dispositivos e serviços → Adicionar integração → Scheduler Dashboard** e confirme.

Pronto: **Agendamentos** aparece na barra lateral e o cartão é registado automaticamente. Se a página não
aparecer, recarregue o navegador (ou reinicie a aplicação móvel).

> **Vem da 0.1.0?** Era um repositório do tipo dashboard (JavaScript). No Marketplace, desinstale-o e remova o
> link do repositório, apague os recursos adicionados à mão e siga os passos acima.

### Sem o Marketplace

Transfira `scheduler_dashboard.zip` da [versão mais recente](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest), extraia-o para
`config/custom_components/scheduler_dashboard/`, reinicie o Home Assistant e faça o passo 2.

## Utilização

Abra **Agendamentos** na barra lateral para gerir tudo.

Nos seus dashboards, adicione o **cartão compacto** (*Scheduler Dashboard – compact*, com editor visual). Lista os
agendamentos de uma divisão, de uma etiqueta ou de um tipo de dispositivo, com o modo atual, o dia num relance e os interruptores. Toque num
agendamento para o editar; a seta abre o painel completo. Todas as definições são opcionais:

```yaml
type: custom:scheduler-planner-card
area: living_room # id da área
tag: heating      # etiqueta do agendamento
domain: climate   # tipo de dispositivo
hide_disabled: true
```

Toda a interface também está disponível como cartão (*Scheduler Dashboard – full*). Ocupa toda a largura de uma vista
de secções; para preencher a página, use uma vista do tipo *Painel*:

```yaml
type: custom:scheduler-planner
view: week # opcional: today (predefinição), week ou all
```

Ou como dashboard próprio, no editor de configuração em bruto de um dashboard vazio:

```yaml
strategy:
  type: custom:scheduler-planner
```

## Bom saber

- Uma ação é executada no **início** do seu intervalo. O fim de um intervalo não desfaz nada: para mudar de estado
  outra vez, adicione um intervalo que comece a essa hora.
- Os dias da semana aplicam-se a todos os intervalos de um agendamento (modelo de dados do componente).
- “Dias úteis” é apresentado como segunda a sexta: os feriados não são tidos em conta no ecrã.
- Na vista Semana, os horários relativos ao sol são iguais todos os dias (aproximação) e um agendamento único
  aparece em cada dia previsto.
- Mudar o nome de um agendamento recria a sua entidade. Um problema relacionado está reportado em
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202).
- O painel e os cartões estão abertos a todos os utilizadores, não só aos administradores: como qualquer utilizador do
  Home Assistant, já podem chamar as ações do Scheduler. Um intervalo pode passar a meia-noite (22:00 → 02:00).
- O título na barra lateral segue o idioma do servidor. Para o alterar: **Definições → Dispositivos e serviços →
  Scheduler Dashboard → Configurar**.
- As ações que o editor não consegue representar são mantidas como estão e mostradas como *personalizadas*.

## Próximos passos

Ideias e pedidos são bem-vindos nas [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

## Desenvolvimento

Requer Node.js 22.12 ou posterior.

```sh
npm ci
npm run dev     # demo com dados fictícios; adicione ?dark, ?lang=pt ou ?view=week ao endereço
npm test
npm run build   # gera custom_components/scheduler_dashboard/frontend/
```

Consulte [CONTRIBUTING.md](CONTRIBUTING.md) (em inglês), incluindo como adicionar um idioma.

## Créditos

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), que faz o agendamento propriamente dito.
- Ideias de design de [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) e
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Ícones de [Material Design Icons](https://pictogrammers.com/library/mdi/).

Este projeto não está afiliado a esses projetos.

## Licença

[MIT](LICENSE)
