# Browser_by.Maks4xe Browser

> A privacy-first, highly customizable browser shell for Windows 10/11 — built for a quieter, more deliberate web.

[![Status: early alpha](https://img.shields.io/badge/status-early%20alpha-d9a441.svg)](CHANGELOG.md)
[![Platform: Windows](https://img.shields.io/badge/platform-Windows%2010%2F11-0078d4.svg)](https://www.microsoft.com/windows)
[![License: MIT](https://img.shields.io/badge/license-MIT-8cf0c8.svg)](LICENSE)

Browser_by.Maks4xe is an open-source Electron browser project with a focused desktop interface, local preferences, a tab shell, privacy controls, and a provider-ready boundary for a future real VPN integration.

> **Important:** Browser_by.Maks4xe is early alpha software. The VPN button currently reports application state; it does **not** create a real VPN tunnel. Do not use this build as a security or anonymity product.

## Contents

- [Features](#features)
- [Current status](#current-status)
- [Download or run](#download-or-run)
- [Build a Windows installer](#build-a-windows-installer)
- [How to use](#how-to-use)
- [Project structure](#project-structure)
- [Security and privacy](#security-and-privacy)
- [VPN status](#vpn-status)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

## Features

- Dark-first Browser_by.Maks4xe desktop interface with responsive layout
- New-tab home with quick links and a reading list
- Create, switch, and close tabs
- HTTP(S) web views for explicit address-bar navigation
- Local bookmarks and browsing history
- Appearance, privacy, tabs, and VPN preference screens
- Settings persisted to Electron's per-user application-data directory
- Context-isolated preload bridge with a narrow IPC surface
- Permission requests denied by default in the current alpha
- Windows NSIS packaging configuration

## Current status

| Area | Status |
| --- | --- |
| Desktop shell | Available |
| Home page and UI | Available |
| Basic tabs | Available |
| HTTP(S) web view | Available for testing |
| Local settings | Available |
| Bookmarks and history | Available |
| Chromium extensions | Not implemented |
| Session restore | Planned |
| Real VPN tunnel | Not implemented |
| Installer release | Build locally with the instructions below |

The project is deliberately honest about incomplete security-sensitive features. A visible control is not considered production-ready until the underlying operation is real, tested, and documented.

## Download or run

There is no published installer release yet. To test the project, clone or download the repository source and run it locally.

### Requirements

- Windows 10 or Windows 11
- [Node.js LTS](https://nodejs.org/) — includes `node` and `npm`
- PowerShell
- Internet access for the first dependency installation and for testing remote web pages

### Option A: clone with Git

Install [Git for Windows](https://git-scm.com/download/win), then run:

```powershell
git clone https://github.com/YOUR-GITHUB-USERNAME/Browser_by.Maks4xe.git
cd Browser_by.Maks4xe
```

Replace `YOUR-GITHUB-USERNAME` with the account that owns the repository.

### Option B: download ZIP

1. Open the repository page on GitHub.
2. Select **Code → Download ZIP**.
3. Extract the ZIP into a normal writable folder, for example `Documents\Browser_by.Maks4xeBrowser`.
4. Open PowerShell in the extracted project folder.

### Install and start

```powershell
npm install
npm start
```

The first command downloads Electron and the build dependencies into `node_modules`. The second command opens the Browser_by.Maks4xe desktop window.

For development, `npm run dev` is currently equivalent to `npm start`.

### Stop the app

Close the Browser_by.Maks4xe window, or press `Ctrl+C` in the PowerShell window that started it.

## Build a Windows installer

After confirming that the development build starts:

```powershell
npm run build
```

The generated installer is written to `dist\`. Run the `.exe` file in that folder to install Browser_by.Maks4xe.

The build is configured for an NSIS Windows installer. Code signing is not configured yet, so Windows SmartScreen may show a warning for locally built packages.

## How to use

- **New tab:** select `+` in the tab bar.
- **Navigate:** type an `https://` or `http://` URL and press Enter. A plain search phrase is sent to the configured search URL.
- **Bookmark:** select the star in the toolbar while viewing an HTTP(S) page.
- **Bookmarks/history/downloads:** use the left navigation rail.
- **Settings:** select the gear icon. Changes are written locally when a setting changes.
- **VPN control:** the toolbar control currently changes the stored application state only. It is not a network tunnel.

## Project structure

```text
src/
├─ main/main.js          Electron main process, IPC, policy, and local stores
├─ preload/preload.js    context-isolated API exposed to the renderer
└─ renderer/
   ├─ index.html         browser shell markup
   ├─ styles.css         Browser_by.Maks4xe visual system
   └─ renderer.js        tabs, views, settings, bookmarks, and history

ARCHITECTURE.md          process boundaries and security decisions
package.json             scripts and Electron Builder configuration
.github/workflows/       Windows build workflow
```

## Security and privacy

This is an alpha project, not a hardened browser. Before distributing it:

- Do not commit passwords, API keys, VPN credentials, WireGuard private keys, or personal data.
- Keep `contextIsolation: true`, `sandbox: true`, and `nodeIntegration: false` enabled.
- Review Electron and Chromium security guidance before allowing arbitrary remote content.
- Treat downloaded builds as untrusted until they are signed and verified.
- Run dependency audits and review the lockfile before publishing a release.
- Never rely on the current VPN control for IP, DNS, or anonymity protection.

Local settings, bookmarks, and history are stored beneath Electron's `app.getPath('userData')` directory on the user's machine. The exact location is managed by Electron and can vary by Windows account and application build.

## VPN status

Browser_by.Maks4xe does **not** ship third-party VPN servers, credentials, or a fake claim of protection. The current code provides a provider-ready IPC boundary and stores a provider preference, but it does not create a WireGuard tunnel or change Windows routes.

A production VPN module still needs:

1. explicit user-owned provider configuration;
2. a documented Windows tunnel implementation;
3. real handshake and route-state reporting;
4. DNS leak protection;
5. a tested kill switch;
6. failure recovery and platform-specific tests.

## Troubleshooting

### `node` or `npm` is not recognized

Install Node.js LTS from [nodejs.org](https://nodejs.org/), close PowerShell, open a new PowerShell window, then check:

```powershell
node --version
npm --version
```

### `npm install` fails

- Confirm that PowerShell is in the folder containing `package.json`.
- Check your network connection.
- Delete only the project's `node_modules` folder and try `npm install` again.
- If your organization uses a proxy, configure npm according to its IT policy.

### The window does not open

Run the command from PowerShell and keep the error output. Confirm that `npm install` completed successfully and that the project contains `src\main\main.js`.

### A website does not load

Only HTTP(S) navigation is supported by the current shell. Internal browser pages and unsupported protocols are not remote web pages. Some sites may also restrict embedded views or require browser features not yet implemented.

### Windows warns about the installer

Local builds are unsigned in this alpha. Do not distribute the installer as trusted software until code signing, release verification, and update procedures are in place.

## Roadmap

1. Add automated tests for IPC validation, stores, and navigation policy.
2. Add durable session restore and tab groups.
3. Add a real, user-configured WireGuard provider adapter.
4. Add DNS leak protection and a tested kill switch.
5. Validate Chromium extension compatibility and add extension management.
6. Add encrypted credential storage, signing, update channels, and accessibility review.
7. Publish versioned Windows releases with checksums and reproducible build notes.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request. Security-sensitive changes should include threat-model notes and platform testing. Never describe a simulated control as a production security feature.

## License

Browser_by.Maks4xe Browser is released under the [MIT License](LICENSE).
