# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.nb.md) · [Čeština](README.cs.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · **简体中文**

[![CI](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml)
[![Validate](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml)
[![Demo](https://img.shields.io/badge/demo-live-41BDF5.svg)](https://aubierr.github.io/ha-scheduler-dashboard/?lang=zh-Hans)
[![Marketplace Custom](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

一个完整的 Home Assistant 仪表盘，用于管理
[Scheduler 组件](https://github.com/nielsfaber/scheduler-component)的计划。

[![在 Marketplace 中打开](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![添加集成](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

> [!TIP]
> **[试用在线演示](https://aubierr.github.io/ha-scheduler-dashboard/?lang=zh-Hans)**：使用虚构数据的仪表盘和卡片，直接在浏览器中运行
> （[卡片](https://aubierr.github.io/ha-scheduler-dashboard/?card&lang=zh-Hans)）。重新加载后更改会丢失。

> [!NOTE]
> **新项目。** 试用前请备份配置，并在 [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues) 中报告问题。

![周视图](docs/screenshots/week.png)

*截图显示的是带演示数据的法语界面。*

## 功能

- **今天：** 今天安排的计划和即将触发的时段。
- **周：** 所有计划按天汇总显示，支持切换周和筛选。点击时段即可编辑。
- **实时状态：** 每个计划都会显示其是否**生效中**、是否被条件阻止（以及是哪一个条件）、是否与设备存在**偏差**，或是否与控制同一设备的其他计划存在**冲突**。
- **所有计划：** 搜索，按房间、类型和标签筛选，排序，启用或禁用。
- **编辑器：** 可拖动的 24 小时时间轴，固定时间或基于日出日落的时间，星期，条件，日期范围，
  标签，复制，立即运行和删除。
- 跟随 Home Assistant 的浅色或深色主题。适用于手机和电脑。
- 界面支持 16 种语言：简体中文、英语、法语、德语、西班牙语、意大利语、荷兰语、波兰语、葡萄牙语（葡萄牙和巴西）、瑞典语、丹麦语、挪威语、捷克语、俄语和乌克兰语。

| 今天 | 编辑器 |
|---|---|
| ![今天视图](docs/screenshots/today.png) | ![编辑器](docs/screenshots/editor.png) |

![所有计划，深色主题](docs/screenshots/all-dark.png)

## 要求

- 已安装 [Scheduler 组件](https://github.com/nielsfaber/scheduler-component)的 Home Assistant。
  本项目只是它的用户界面。

## 安装

先安装 [Scheduler 组件](https://github.com/nielsfaber/scheduler-component)，并在
**设置 → 设备与服务**中添加它。

### 1. 从 Marketplace 下载

[![在 Marketplace 中打开](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

点击按钮，然后点击**安装**，并**重启 Home Assistant**。

手动方式：**设置 → Marketplace → 从链接添加**，输入 `https://github.com/aubierr/ha-scheduler-dashboard`，选择类型**集成**，然后打开
**Scheduler Dashboard** 并安装。从链接添加存储库需要
[连接 GitHub](https://www.home-assistant.io/integrations/marketplace/#connecting-github)。Home Assistant 2026.11 之前，请使用 **HACS → ⋮ → 自定义存储库**，类型选择
**集成**。

### 2. 添加集成

[![添加集成](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

或者 **设置 → 设备与服务 → 添加集成 → Scheduler Dashboard**，然后确认。

完成：侧边栏中会出现**计划**，卡片也会自动注册。如果页面没有
出现，请刷新浏览器（或重启手机应用）。

> **从 0.1.0 升级？** 0.1.0 是仪表盘（JavaScript）类型的存储库。请在 Marketplace 中卸载它并移除
> 存储库链接，删除手动添加的资源，然后按照上面的步骤操作。

### 不使用 Marketplace

从[最新版本](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest)下载 `scheduler_dashboard.zip`，解压到
`config/custom_components/scheduler_dashboard/`，重启 Home Assistant，然后执行第 2 步。

## 使用

在侧边栏中打开**计划**即可管理一切。

在你的仪表盘上添加**紧凑卡片**（*Scheduler Dashboard – compact*，带可视化编辑器）。它会列出
某个房间、标签或设备类型的计划，显示当前模式、当天概览和开关。点击
计划即可编辑；箭头会打开完整面板。所有设置都是可选的：

```yaml
type: custom:scheduler-planner-card
area: living_room # 区域 id
tag: heating      # 计划标签
domain: climate   # 设备类型
hide_disabled: true
```

整个界面也可以作为卡片使用（*Scheduler Dashboard – full*）。它会占满分区视图的整个宽度；
要填满页面，请使用*面板*类型的视图：

```yaml
type: custom:scheduler-planner
view: week # 可选：today（默认）、week 或 all
```

或者作为独立的仪表盘，在空仪表盘的原始配置编辑器中：

```yaml
strategy:
  type: custom:scheduler-planner
```

## 须知

- 动作在时段**开始**时执行。时段结束不会撤销任何操作：要再次切换状态，
  请添加一个从该时间开始的时段。
- 星期设置适用于计划的所有时段（组件的数据模型）。
- “工作日”显示为周一至周五：屏幕上不考虑节假日。
- 在周视图中，基于太阳的时间每天都相同（近似值），一次性计划
  会显示在每个安排的日期上。
- 重命名计划会重新创建其实体。相关问题已在
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202) 中报告。
- 面板和卡片对所有用户开放，而不仅是管理员：和任何 Home Assistant 用户一样，
  他们本来就可以调用 Scheduler 的动作。时段可以跨越午夜（22:00 → 02:00）。
- 侧边栏中的标题跟随服务器的语言。要更改它：**设置 → 设备与服务 →
  Scheduler Dashboard → 配置**。
- 编辑器无法显示的动作会原样保留，并显示为*自定义*。

## 路线图

欢迎在 [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues) 中提出想法和需求。

## 开发

需要 Node.js 22.12 或更高版本。

```sh
npm ci
npm run dev     # 使用虚构数据的演示；可在地址后添加 ?dark、?lang=zh-Hans 或 ?view=week
npm test
npm run build   # 生成 custom_components/scheduler_dashboard/frontend/
```

请参阅 [CONTRIBUTING.md](CONTRIBUTING.md)（英文），其中包括如何添加语言。

## 致谢

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component)，负责实际的计划执行。
- 设计灵感来自 [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) 和
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card)。
- 图标来自 [Material Design Icons](https://pictogrammers.com/library/mdi/)。

本项目与上述项目无关。

## 许可证

[MIT](LICENSE)
