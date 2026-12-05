# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Português](README.pt.md) · **Português (Brasil)** · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.nb.md) · [Čeština](README.cs.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [简体中文](README.zh-Hans.md)

[![CI](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml)
[![Validate](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml)
[![Demo](https://img.shields.io/badge/demo-live-41BDF5.svg)](https://aubierr.github.io/ha-scheduler-dashboard/?lang=pt-BR)
[![Marketplace Custom](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Um painel completo do Home Assistant para gerenciar os agendamentos do
[componente Scheduler](https://github.com/nielsfaber/scheduler-component).

[![Abrir no Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![Adicionar a integração](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

> [!TIP]
> **[Experimente a demo on-line](https://aubierr.github.io/ha-scheduler-dashboard/?lang=pt-BR)**: o painel e os cartões com dados fictícios,
> direto no navegador ([cartões](https://aubierr.github.io/ha-scheduler-dashboard/?card&lang=pt-BR)). As alterações são perdidas ao recarregar.

> [!NOTE]
> **Projeto novo.** Faça um backup da sua configuração antes de testar e relate problemas nas [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Visualização Semana](docs/screenshots/week.png)

*As capturas de tela mostram a interface em francês com dados de demonstração.*

## Recursos

- **Hoje:** agendamentos programados para hoje e próximos acionamentos.
- **Semana:** todos os agendamentos juntos, dia a dia, com navegação entre semanas e filtros. Clique em um intervalo para editá-lo.
- **Status em tempo real:** cada agendamento mostra se está **ativo**, bloqueado pelas suas condições (e qual), em **divergência** com o dispositivo ou em **conflito** com outro agendamento que controla o mesmo dispositivo.
- **Todos os agendamentos:** pesquisa, filtros por cômodo, tipo e etiqueta, ordenação, ativar ou desativar.
- **Editor:** linha do tempo de 24 horas com arrastar, horários fixos ou relativos ao sol, dias da semana, condições, período de datas,
  etiquetas, duplicar, executar agora e excluir.
- Segue o tema claro ou escuro do Home Assistant. Funciona em celulares e computadores.
- Interface em 16 idiomas: português (Brasil e Portugal), inglês, francês, alemão, espanhol, italiano, holandês, polonês, sueco, dinamarquês, norueguês, tcheco, russo, ucraniano e chinês simplificado.

| Hoje | Editor |
|---|---|
| ![Visualização Hoje](docs/screenshots/today.png) | ![Editor](docs/screenshots/editor.png) |

![Todos os agendamentos, tema escuro](docs/screenshots/all-dark.png)

## Requisitos

- Home Assistant com o [componente Scheduler](https://github.com/nielsfaber/scheduler-component) instalado.
  Este projeto é apenas uma interface de usuário para ele.

## Instalação

Primeiro instale o [componente Scheduler](https://github.com/nielsfaber/scheduler-component) e adicione-o em
**Configurações → Dispositivos e serviços**.

### 1. Baixar do Marketplace

[![Abrir no Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

Clique no botão, depois em **Instalar**, e **reinicie o Home Assistant**.

Manualmente: **Configurações → Marketplace → Adicionar a partir de um link**, digite `https://github.com/aubierr/ha-scheduler-dashboard`, escolha o tipo **Integração**, depois abra
**Scheduler Dashboard** e instale. Adicionar um repositório a partir de um link exige
[conectar o GitHub](https://www.home-assistant.io/integrations/marketplace/#connecting-github). Antes do Home Assistant 2026.11, use **HACS → ⋮ → Repositórios personalizados** com o tipo
**Integração**.

### 2. Adicionar a integração

[![Adicionar a integração](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

Ou **Configurações → Dispositivos e serviços → Adicionar integração → Scheduler Dashboard** e confirme.

Pronto: **Agendamentos** aparece na barra lateral e o cartão é registrado automaticamente. Se a página não
aparecer, recarregue o navegador (ou reinicie o aplicativo do celular).

> **Vindo da 0.1.0?** Era um repositório do tipo dashboard (JavaScript). No Marketplace, desinstale-o e remova o
> link do repositório, exclua os recursos adicionados manualmente e siga os passos acima.

### Sem o Marketplace

Baixe `scheduler_dashboard.zip` da [versão mais recente](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest), extraia em
`config/custom_components/scheduler_dashboard/`, reinicie o Home Assistant e faça o passo 2.

## Uso

Abra **Agendamentos** na barra lateral para gerenciar tudo.

Nos seus dashboards, adicione o **cartão compacto** (*Scheduler Dashboard – compact*, com editor visual). Ele lista os
agendamentos de um cômodo, de uma etiqueta ou de um tipo de dispositivo, com o modo atual, o dia em um relance e os interruptores. Toque em um
agendamento para editá-lo; a seta abre o painel completo. Todas as configurações são opcionais:

```yaml
type: custom:scheduler-planner-card
area: living_room # id da área
tag: heating      # etiqueta do agendamento
domain: climate   # tipo de dispositivo
hide_disabled: true
```

A interface inteira também está disponível como cartão (*Scheduler Dashboard – full*). Ele ocupa toda a largura de uma
visualização de seções; para preencher a página, use uma visualização do tipo *Painel*:

```yaml
type: custom:scheduler-planner
view: week # opcional: today (padrão), week ou all
```

Ou como um dashboard próprio, no editor de configuração bruta de um dashboard vazio:

```yaml
strategy:
  type: custom:scheduler-planner
```

## Bom saber

- Uma ação é executada no **início** do seu intervalo. O fim de um intervalo não desfaz nada: para mudar de estado
  de novo, adicione um intervalo que comece nesse horário.
- Os dias da semana se aplicam a todos os intervalos de um agendamento (modelo de dados do componente).
- “Dias úteis” aparece como segunda a sexta: os feriados não são levados em conta na tela.
- Na visualização Semana, os horários relativos ao sol são iguais todos os dias (aproximação), e um agendamento único
  aparece em cada dia programado.
- Renomear um agendamento recria a sua entidade. Um problema relacionado foi relatado em
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202).
- O painel e os cartões estão abertos a todos os usuários, não só aos administradores: como qualquer usuário do
  Home Assistant, eles já podem chamar as ações do Scheduler. Um intervalo pode passar da meia-noite (22:00 → 02:00).
- O título na barra lateral segue o idioma do servidor. Para alterá-lo: **Configurações → Dispositivos e serviços →
  Scheduler Dashboard → Configurar**.
- As ações que o editor não consegue representar são mantidas como estão e mostradas como *personalizadas*.

## Próximos passos

Ideias e sugestões são bem-vindas nas [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

## Desenvolvimento

Requer Node.js 22.12 ou mais recente.

```sh
npm ci
npm run dev     # demo com dados fictícios; adicione ?dark, ?lang=pt-BR ou ?view=week ao endereço
npm test
npm run build   # gera custom_components/scheduler_dashboard/frontend/
```

Veja [CONTRIBUTING.md](CONTRIBUTING.md) (em inglês), inclusive para adicionar um idioma.

## Créditos

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), que faz o agendamento de fato.
- Ideias de design de [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) e
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Ícones de [Material Design Icons](https://pictogrammers.com/library/mdi/).

Este projeto não tem vínculo com esses projetos.

## Licença

[MIT](LICENSE)
