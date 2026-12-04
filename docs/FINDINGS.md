# Findings and evidence limits

The [manifest](../research/manifest.json) records exact artifact hashes, selected function coverage and runtime identifiers. Original artifacts, full pseudocode and raw private diagnostics remain outside this source tree.

## Package structure

The original IPK is a Debian ar container with ordinary control/data gzip tar members. Its app metadata declares a native `AppleMusic` executable and a SquashFS filesystem. Safe inventory found no links or special files in either extraction layer. The nested image contains an ARM EABI5 ELF executable, four native libraries, and local CommonJS/webpack frontend resources.

The metadata declares privileged/trusted webOS placement. Those declarations are not Linux permissions and do not establish that the package is an ordinary browser application or directly runnable on an x86_64 handheld.

## REA source analysis

Parent Evidence: `ev_ab7e763220166ee9974b8853896a00e169451dbe755371c2c72fb4fb030915d1`.

Selected files were `main.js`, `bootstrap.js`, `Application.js`, `MediaPlayer.js`, `SignInFlowLegacy.js`, `SignInPasswordPage.js`, `manifest.json` and `Luna.json`. REA parsed six JavaScript sources without parse failures. The semantic graph reached its per-file retention ceiling, and 151 JavaScript sources were not examined by that call. These are selected static observations, not complete application coverage or execution proof.

The original bootstrap imports a native `luna` module. Its chunk loader selects named First Run, QR, sign-in, library, search, settings and media pages. Presence of those resources alone does not demonstrate that they can run or authenticate in a browser.

The legacy sign-in code uses genuine session creation, polling, resolution and native account authentication. No session or QR code was fabricated, and no account request was made in this checkpoint.

## Native Ghidra analysis

The active REA MCP server did not have `GHIDRA_INSTALL_DIR` configured. Static JavaScript REA remained available. The already installed Ghidra 12.1.4 was used directly in a separate headless process, with whole-program automatic analysis disabled and symbol-sized bodies for six selected functions. Its output is Ghidra evidence, not an invented REA native Evidence ID.

The exact Apple Music executable was analyzed. It differs from the Apple TV executable despite equal file sizes, so Apple TV pseudocode was not substituted. The selected startup, runtime creation, JetPack mount, application run and native module registration functions decompiled successfully. ARM code was never executed.

The native registration function initializes graphics/layout, application/input, HTTP, media player/CDM, FairPlay authentication, Anisette, Mescal and secure storage wrappers. Dynamic dependencies include SDL2, OpenGL ES, webOS NDL, Apple media/authentication libraries and the ARM system runtime. These are concrete porting boundaries; a JavaScript browser shim does not supply them.

## Actual Linux result

Runtime REA Evidence: `ev_9512d2bc7bddc6f7fcddb93bda16d2226e9e8f0ff23df5a85f80fafabfbf21ee`.

The original, unmodified `main.js` executed in Electron 44.8.0 on Linux x64. An owned Canvas2D adapter implemented its small Luna startup drawing contract and rendered the embedded original Apple Music SVG. The original source set the drawing root, and the real 1280×720 capture is retained in this project. The run exited zero.

The host denied network requests and private application data. It intentionally stopped before the complete native bootstrap; that stop is a host implementation limit, not a rejection from Apple's authentication service. The process-group cleanup was verified, while one sandbox-process identity remained unverified because reading its `/proc/environ` was permission-denied. Process sampling is not an exhaustive syscall/network trace.

The separate offline bootstrap probe loaded five original files. Owned retained drawing, real Unicode script classification, color, input identifiers, text configuration and restricted XML parsing advanced initialization beyond the former `Gfx.DrawingContext` boundary. The original launcher produced its own drawing root (`rootSet=1`) and one box plus one image command. This is a retained graphics graph, not a second visual capture or a demonstrated welcome screen.

App-owned string preferences now implement real set/get/exist/remove/clear semantics. Optional persistence is atomic in an owner-private directory, and failure leaves prior state intact. The probe uses fresh volatile state. This is not a secure credential vault: credential, provisioning and device-identity writes remain explicitly unsupported.

Normal startup now reaches only `FairPlay.Authentication.getGUID()` as its next native boundary. Targeted static analysis followed the JavaScript wrapper through the FairPlay platform abstraction into an actual `libCoreADI.so` export. The native function waits for FairPlay libraries and returns a status plus a hexadecimal representation of provider bytes; the provider implementation is obfuscated. This does not establish that a random UUID is equivalent to an Apple-authorized identity. No GUID, successful provisioning result, QR response or authentication token is fabricated.

The original AMSKit initialization consumes this GUID together with Anisette OTP and Mescal signing providers. Those are real account-service dependencies before the normal application startup completes. The exact selected functions and coverage limits are retained in [the sanitized follow-up manifest](../research/auth-storage-checkpoint.json). Full native output remains private. No ARM code was executed.

Exact-version SFHello font metrics now use real FreeType/RAQM shaping through a bounded helper. Hash/path checks precede loading, missing glyphs request a fallback rather than silently rendering a substitute, and OpenType tabular figures are applied by the shaping engine. English and Greek measurement, two font sizes and equal-width tabular digits were checked with the actual local fonts. This is a metrics adapter; full text layout and visible UI text drawing have not been implemented. General image loading/rasterization, network and account completion remain unimplemented. Internal semantic enum tokens are not claimed to be recovered ARM ABI values. The probe is instrumentation, not a security sandbox for arbitrary hostile modules.

## Supported account integration to investigate

Apple documents MusicKit on the Web as a supported authorization and playback path. It requires the application's own developer token and user authorization; the `authorize()` flow obtains access for the subscriber. This is a separate integration from the native television framework and has not been wired to this TV frontend. See [Apple MusicKit](https://developer.apple.com/musickit/), [MusicKit user authorization](https://js-cdn.music.apple.com/musickit/v3/docs/iframe.html?id=user-authorization--page) and [developer-token generation](https://developer.apple.com/documentation/applemusicapi/generating-developer-tokens). It would require legitimate application credentials, not extraction of a television's keys or credentials.

## Next implementation step

Unify the original module loader and the owned drawing/text/input adapters, then advance normal startup using legitimate service metadata. Source inspection shows `FirstRunPage` is GDPR consent, while welcome/sign-up depends on hardware-offer configuration and live marketing/account services. Verify genuine account authorization before adding a playback claim. Native DRM/account wrappers require a separate supported implementation; no provisioning, keys, device identity or attestation is copied or bypassed.
