# Work Items Board (`workitems-plugin`)

[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](./LICENSE)
[![Version](https://img.shields.io/badge/version-v1.0.0-green.svg)](./CHANGELOG.md)
[![Type](https://img.shields.io/badge/type-plugins-purple.svg)](https://marketplace.ostrojs.com/plugins/workitems-plugin)

> Local Jira-style issue tracker (`Bug`, `Story`, `Task`, `Epic`, `Sub-task`) with a large Kanban Board & List popup UI (`?workitems=open`), SQLite storage (`plugin_workitems_plugin__*`), optimistic locking, teammate assignments, and namespaced Onion pipeline integration.

- **Marketplace**: [https://marketplace.ostrojs.com/plugins/workitems-plugin](https://marketplace.ostrojs.com/plugins/workitems-plugin)
- **Repository**: [https://github.com/OstroCowork/workitems-plugin](https://github.com/OstroCowork/workitems-plugin)

## Features
- **Capabilities**: Advertises `issue-tracker` (v1) mapping neutral `tracker_*` actions to `wi_create`, `wi_update`, `wi_assign`, `wi_transition`, `wi_comment`, `wi_search`, `wi_get`.
- **Coexistence-Safe**: Stores all exchange metadata under `exchange.bag['workitems-plugin']` and emits unique `workitems-plugin:<key>` cards—coexists conflict-free alongside `atlassian-jira` MCP.
- **Tray + Popup**: `28×28` icon-only tray button opens a full-size Kanban Board / List / Detail popup with `?workitems=open&wiView=board|list&wiKey=` URL state retention.

## License
Licensed under the **Apache License, Version 2.0** — Copyright © 2026 Amar Kumar Singh & OstroCowork Contributors.
