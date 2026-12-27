# Browser_by.Maks4xe architecture

## Process boundaries

The Electron main process owns the window, session policy, local stores, and future native integrations. The renderer owns the interface and never receives Node.js or filesystem access. The preload layer exposes only named, narrow IPC functions through `contextBridge`.

```text
Renderer UI
  └─ preload API (contextBridge)
       └─ main process IPC handlers
            ├─ settings.json
            ├─ data/bookmarks.json
            ├─ data/history.json
            └─ future provider adapters
```

## Data rules

- User data is stored beneath Electron's `app.getPath('userData')` directory.
- Writes use a temporary file and rename to avoid partially written JSON.
- External navigation accepts only `http:` and `https:` URLs.
- New windows are denied and approved HTTP(S) links are handed to the OS.
- Permission requests are denied by default until a specific product flow exists.

## VPN boundary

The UI and IPC API intentionally separate provider configuration from connection state. A production adapter must own the actual tunnel lifecycle and be responsible for:

1. validating user-owned provider configuration;
2. creating a real Windows tunnel through a documented protocol or provider SDK;
3. reporting handshake and route state from the OS, not from a UI toggle;
4. applying DNS leak protection and a tested kill switch;
5. stopping cleanly and clearing routes when the user disconnects.

Until that adapter exists, the product must describe the VPN as **provider-ready**, not connected.

## Next hardening steps

- Replace `webviewTag` with a dedicated `WebContentsView` strategy after validating extension needs.
- Add CSP and strict navigation allowlists for internal pages.
- Add session restore, encrypted credential storage, and migration versioning.
- Add tests for IPC validation, file-store recovery, and navigation policy.
