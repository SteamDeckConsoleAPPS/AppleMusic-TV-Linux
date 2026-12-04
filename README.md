# Apple Music TV for Linux

**Research prototype — sign-in and music playback are not working yet.**

The original Apple Music television startup code now renders its real splash on Linux x86_64 through an owned graphics adapter. This is the original supplied frontend's drawing output, not a replacement login screen. Complete TV navigation, QR sign-in and playback remain ahead.

![Original Apple Music startup rendered on Linux; sign-in and playback are not demonstrated.](docs/screenshots/apple-music-original-splash.png)

## Confirmed progress

- Safely inventoried the original LG package and nested SquashFS: 491 regular payload files, 157 JavaScript files and five ARM ELF components.
- Examined selected frontend startup, account and player sources with REA.
- Decompiled six exact startup/Luna bridge functions using installed Ghidra 12.1.4 with whole-program automatic analysis disabled.
- Executed the original unmodified `main.js` in a separate Linux graphics host, captured the actual splash and recorded runtime evidence.
- Established that this is a native Luna/Node application with its own graphics and media interfaces, rather than a webpage that only needs a webOS browser shim.

The LG catalog calls the download 3.6.0, while the actual package and app metadata report 16.0.4. The frontend manifest reports 17.0.0.J35L249. These are separate version declarations, retained in the [research manifest](research/manifest.json).

## Source and runtime boundaries

This repository contains the owned Linux host, tests, research helpers, metadata and a screenshot. It does not contain Apple's original package, executable, libraries, JavaScript frontend, fonts, DRM material, account data or signed-in profiles. Original resources are supplied locally for research.

The splash host blocks network access and private application data. It deliberately stops before the complete native bootstrap. A separate bounded bootstrap probe now initializes the original launcher far enough to create its own drawing root. App-owned preferences are implemented; the next boundary is native FairPlay authentication. It does not attempt account authorization or invent a QR code.

No AppImage is offered as a working music player at this checkpoint. There is no physical Steam Deck playback or controller compatibility claim.

## Run the research host

Use a locally installed compatible Electron runtime and your extracted resource directory:

```sh
npm ci
/path/to/electron src/main.cjs --resources=/absolute/path/to/extracted/res
```

For a bounded capture that closes only its own window:

```sh
/path/to/electron src/main.cjs --resources=/absolute/path/to/extracted/res --capture=/absolute/path/to/new-capture.png
```

The input is checked against the exact supported startup source hash. The current supported frontend build is recorded in `research/manifest.json`; other versions are rejected rather than silently executed.

```sh
npm run check
npm test
node tools/probe_bootstrap.cjs /absolute/path/to/extracted/res
```

Optional original-font integration check:

```sh
node tools/test-font-metrics.cjs /absolute/path/to/extracted/res
```

Font measurement additionally needs Python 3, Pillow with RAQM support and system FreeType. It measures the exact locally supplied SFHello fonts, validates their hashes and refuses missing glyphs instead of silently substituting them. English and Greek metrics and tabular digits have been checked. Full text layout and on-screen text rendering are still separate work.

## What remains

The full UI requires Luna drawing, composition, typography, focus/input and lifecycle interfaces. Sign-in additionally uses the original account/QR flow and native authentication interfaces. The native registration includes FairPlay authentication, Anisette, Mescal, secure storage, media player and CDM families; exposing their names does not implement or authorize those services on Linux.

The preferences adapter supports real string round trips, remove and clear operations. Optional persistence uses an owner-private directory and atomic writes. It is not a credential vault: authentication/provisioning material and device identity writes are rejected. The offline probe uses only fresh volatile preferences.

The next step is to connect the owned renderer to the original module loader and advance its normal startup sequence. The actual welcome/sign-in route depends on provider configuration; `FirstRunPage` is a GDPR consent page, not a shortcut to a working login. Account completion and playback must be verified separately. No TV provisioning, device credentials or DRM protections will be copied or bypassed.

See [findings and evidence limits](docs/FINDINGS.md).

## License

Owned host, helpers and documentation: MIT, SteamDeckConsoleAPPS contributors. The startup adapter reuses owned Linux research code from the Apple TV project. Apple Music, its service, interface and supplied resources belong to their respective owners. This independent research project is unaffiliated with Apple or LG.
