# Sidra and Cider: reusable architecture and proof

This is ordinary source analysis, separate from the native television package analysis. No private application code, developer credentials or signed-in browser data were acquired.

## Exact source checkpoints

| Project | Reviewed commit | Scope |
|---|---|---|
| Sidra | `45029b2bfa2981525e82187622ce042067edaec7` | Public active source; package version 1.3.3 |
| Cider v1 | `953bb5a9e26080bba2bb20438f0ddf38b0a8b260` | Public archived source; package version 1.6.4 |
| Cider-2 / current-generation tracker | `0792fad223b157f71d0da7232acb1fa38731ded4` | Public issues/documentation/changelogs, not the current runtime source |

## What Sidra actually does

Sidra opens Apple's official `music.apple.com` and `classical.music.apple.com` web applications. It does not host the original Luna television interface. The [service registry](https://github.com/wimpysworld/sidra/blob/45029b2bfa2981525e82187622ce042067edaec7/src/musicService.ts) declares the service origins, start pages and authentication hosts.

Its [main process](https://github.com/wimpysworld/sidra/blob/45029b2bfa2981525e82187622ce042067edaec7/src/main.ts#L411) waits for CastLabs `components.whenReady()`, uses a persistent app-owned session, and then loads the official site. The browser compatibility user agent keeps the actual operating-system platform. Its renderer remains sandboxed with Node integration disabled and context isolation enabled.

The official page owns MusicKit configuration and account authorization. Sidra's [MusicKit event/control hook](https://github.com/wimpysworld/sidra/blob/45029b2bfa2981525e82187622ce042067edaec7/assets/musicKitHook.js) obtains the existing `MusicKit.getInstance()` and connects playback, position, queue and volume events to host integrations. This is different from generating or borrowing another application's developer token.

[Controller actions](https://github.com/wimpysworld/sidra/blob/45029b2bfa2981525e82187622ce042067edaec7/src/controller.ts) are a fixed directional/select/back set. The [main-process controller bridge](https://github.com/wimpysworld/sidra/blob/45029b2bfa2981525e82187622ce042067edaec7/src/controllerIPC.ts) validates the sender/action and only sends native input while the window has focus. These are useful design references; this proof does not claim that Sidra's full gamepad support has been integrated.

Sidra also adjusts unsupported authentication choices inside known Apple frames. Our minimal proof currently leaves Apple's authentication form unchanged. Its production signing helpers refer to operator-supplied EVS credentials; none were taken or created here.

## What is available from Cider

The [Cider v1 repository](https://github.com/ciderapp/Cider/tree/953bb5a9e26080bba2bb20438f0ddf38b0a8b260) is archived. Its custom renderer uses MusicKit, including `setQueue()` and `play()`. [Renderer initialization](https://github.com/ciderapp/Cider/blob/953bb5a9e26080bba2bb20438f0ddf38b0a8b260/src/renderer/index.js#L59) configures a developer token obtained from a Cider-controlled API. Its legacy authentication implementation also transfers cookies between its own windows. Neither that token service nor the cookie-transfer mechanism is reused in this project.

The [Cider-2 README](https://github.com/ciderapp/Cider-2/blob/0792fad223b157f71d0da7232acb1fa38731ded4/README.md) explicitly states that current source is not public and the repository is for issue tracking. The [4.0.0 changelog](https://github.com/ciderapp/Cider-2/blob/0792fad223b157f71d0da7232acb1fa38731ded4/changelogs/4.0.0.md) describes the proprietary MKLite engine replacing MusicKit.js. These are vendor descriptions, not an independently inspected or reusable playback implementation. Older README format limitations should not be treated as proof of the current closed engine's capabilities.

## Actual local result

The separate `--official-web` mode opened the real Apple Music catalog and a genuine Apple Account sign-in form served from `idmsa.apple.com`. CastLabs Electron 44.10.1 initialized Widevine 4.10.3112.0. The official authorization flow also redirected through `activate.apple.com`; the exact host was added after observing that redirect.

This trial uses its own isolated persistent profile. It does not copy an existing browser profile or return authentication tokens to the host. A Linux Chrome-compatible user agent retains the actual Linux platform. The user completed normal Apple sign-in, confirmed that their library appeared, then confirmed music playback with audio. These are user-observed functional results, not bitrate/lossless measurements or certification of the original TV runtime. The displayed catalog and ready CDM were not used alone as playback proof.

The original television frontend work remains intact in the resource-based startup mode. Loading a working official web player does not connect MusicKit to Luna's native AMSKit/account/player interfaces. A future TV-facing provider would need explicit model, queue, account and playback adapters. An independently hosted custom MusicKit application would need its own legitimate application authorization, rather than borrowing a third-party token.

## License boundaries

Sidra is licensed under [Blue Oak 1.0.0](https://github.com/wimpysworld/sidra/blob/45029b2bfa2981525e82187622ce042067edaec7/LICENSE), which requires recipients of copied portions to receive the license text or its link. Cider v1 is [AGPL-3.0](https://github.com/ciderapp/Cider/blob/953bb5a9e26080bba2bb20438f0ddf38b0a8b260/LICENSE); copying its implementation would require complying with that license, not merely adding a credit. The current Cider runtime is proprietary. No Cider source or runtime was copied into this project. The new proof is owned code implementing documented Electron and MusicKit interfaces, with Sidra credited as an architecture reference.
