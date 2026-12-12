# Imago

**Give React apps a shared Windows 11 desktop shell.**

[![Latest release](https://img.shields.io/github/v/release/acaprino/imago?sort=date&style=flat-square)](https://github.com/acaprino/imago/releases/latest)
[![Verify](https://img.shields.io/github/actions/workflow/status/acaprino/imago/verify.yml?branch=develop&style=flat-square&label=verify)](https://github.com/acaprino/imago/actions/workflows/verify.yml)
[![Release build](https://img.shields.io/github/actions/workflow/status/acaprino/imago/release.yml?branch=main&style=flat-square&label=release%20build)](https://github.com/acaprino/imago/actions/workflows/release.yml)
[![License](https://img.shields.io/github/license/acaprino/imago?style=flat-square)](LICENSE)

[Try the demo](#try-the-demo) · [Add Imago to an app](#add-imago-to-an-app) · [Docs](#documentation) · [Report a bug](https://github.com/acaprino/imago/issues/new)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/demo-items-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/demo-items-light.png">
  <img src="docs/images/demo-items-light.png" alt="Imago demo showing the Items view, a status sidebar, and the details of the selected Aurora atlas cache.">
</picture>

<sub>Imago's browser demo with a simulated window and fictional observatory data.</sub>

Imago pairs a React frame with a native Tauri window. Apps supply their screens, commands, name, and accent. Imago supplies the frame, title bar, command palette, notifications, and saved appearance preferences, using [Sigrid](https://github.com/acaprino/sigrid) for the UI.

- **Use one frame across apps.** `AppWindow` provides regions for navigation, tools, status, content, and an inspector. It adapts them as the window narrows.
- **Declare an action once.** The shell connects Sigrid commands to controls, keyboard shortcuts, the palette, and undo notices.
- **Get native Windows behavior.** The `imago-shell` crate handles Snap Layouts, window state, material and theme, and WebView2 process recovery.
- **Check the integration.** `imago-check` catches mismatched dependency pins, superseded APIs, and shell components owned by Imago.

## Try the demo

Use Node.js 24 and npm from the repository root. Start the browser demo with:

```bash
npm ci
npm run build:package
npm run demo:serve
```

Open [the demo at 127.0.0.1:1420](http://127.0.0.1:1420). The **Items** view opens inside `AppWindow`. Press **Ctrl+K** to open the palette or choose **New item** to try a command from the UI.

Imago 0.0.7 uses Sigrid 0.0.34. Press **Ctrl+Shift+U** to open UI Studio. Try the five preset themes, adjust the accent, harmony and tone, then choose **Reset look** to restore the suite defaults. The other tabs demonstrate controls, responsive layouts and undoable actions. [Appearance and settings](docs/using-imago.md#appearance-and-settings) Press **Ctrl+Shift+G** for the Components view: every component of Sigrid in the window of the shell.

<details>
<summary><strong>Try the native Windows 11 window</strong></summary>

The release workflow's demo job uploads `imago-demo` and `demo-shots`. With a signed-in GitHub CLI, use `npm run demo:fetch` to download the demo from the latest successful release workflow run started on `develop`. Run `npm run capture` in a Windows 11 desktop session to capture the native window in both schemes. [Release workflow](https://github.com/acaprino/imago/actions/workflows/release.yml) · [Verification notes](docs/verification.md)

</details>

## Add Imago to an app

Install the published package and its peers in a React 19 app. This example pairs Imago 0.0.7 with Sigrid 0.0.34.

```bash
npm install https://github.com/acaprino/imago/releases/download/v0.0.7/acaprino-imago-0.0.7.tgz https://github.com/acaprino/sigrid/releases/download/v0.0.34/acaprino-sigrid-0.0.34.tgz react@19 react-dom@19 @tauri-apps/api@2.12.4
```

In a React entry point with a `<div id="app"></div>`, a single-screen app can start like this.

```tsx
import { AppWindow, defineApp, startApp } from '@acaprino/imago'
import { Text } from '@acaprino/sigrid/primitives'
import '@acaprino/sigrid/styles.css'

const app = defineApp({
  id: 'my-app', name: 'My app', lang: 'en', accent: '#00857a',
  storage: { scheme: 'my-app.theme', zoom: 'my-app.zoom', sidebar: 'my-app.sidebar' },
})

startApp(app, document.getElementById('app')!, (
  <AppWindow views={[{ id: 'items', label: 'Items', icon: 'package' }]} view="items" onView={() => {}}>
    <Text>Ready</Text>
  </AppWindow>
))
```

The frame opens on **Items** and displays **Ready**. For a native window, pin the companion Rust crate to the **same Imago release**.

```toml
[dependencies]
imago-shell = { git = "https://github.com/acaprino/imago", tag = "v0.0.7" }
```

> [!IMPORTANT]
> Keep the npm package and crate pins in sync when upgrading. The integration guide covers the Tauri version, plugin registration, WebView2 recovery handler, and browser setup. [Integration guide](docs/using-imago.md)

## Documentation

| Task | Guide |
| --- | --- |
| Integrate the React shell or migrate from Imago 0.4.1 | [Using Imago](docs/using-imago.md) |
| Work on the frame, command model, or visual rules | [Design specification](docs/design-file.md) |
| Wire a native window | [Desktop shell](docs/desktop-shell.md) |
| Check behavior on real windows | [Verification records](docs/verification.md) |

## Contributing

Open issues with the app, platform, Imago version, and steps to reproduce. Work goes to `develop`. The [contributor instructions](AGENTS.md) cover the fast Verify jobs and the Windows release checks. [Changelog](CHANGELOG.md)

## License

[Apache-2.0](LICENSE).

The [cross-application harness tests](https://github.com/acaprino/mukade/blob/develop/docs/verification/harness-support.md) record the most recent verified version of each CLI, including plugin installation, removal and process shutdown.
