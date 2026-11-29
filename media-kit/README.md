# MacroVaultPro CurseForge media kit

- [`curseforge-listing.md`](curseforge-listing.md) records the public summary, gallery captions, project fields, and release link.
- [`curseforge-description.md`](curseforge-description.md) is the Markdown used in the author dashboard. [`curseforge-description.html`](curseforge-description.html) contains the same description in HTML.
- [`screenshots/`](screenshots/) contains eight PNGs captured in WoW Forever with 1.0.3.93 loaded. The Welcome capture is 1192 × 596 and the other seven are 1192 × 736. Each image is cropped to the addon window.
- [`build/vault-mark.svg`](build/vault-mark.svg) is the editable logo source. [`images/avatar-400.png`](images/avatar-400.png) is the project avatar and [`images/avatar-1024.png`](images/avatar-1024.png) is the transparent large version. WoW uses a 64 px TGA for the addon list, minimap, and window header and a 256 px TGA for Welcome.
- [`release-notes.md`](release-notes.md) stores release-specific entries. [`changelog-1.0.3.92.md`](changelog-1.0.3.92.md) is the cumulative changelog for the current public release.

## Updating the listing

Update the summary in **General** and paste the Markdown in **Description**. In **Media**, upload the live captures with their titles and captions. Feature Maker, Macro Skills, and Sheet on the Description page.

Capture a new gallery from the build running in WoW. Show the Maker tree with a spell selected and its Conditions and preview visible, the Skills tree with an example open, and Sheet with a macro icon placed. Include the remaining five tabs and crop away unrelated chat and UI.

## Verifying a published build

From the repository root, run `tools/upload-curseforge.ps1 -VerifyId <file id>`. The script downloads the public archive and compares its SHA-256 with the matching file in `dist/`. A successful verification reports `IDENTICAL`.

## Aurora Atlas design verification

Open [the interactive preview](mockups/macro-vault-pro-aurora-atlas.html) to inspect the approved design. The verifier checks the bundled artwork against Polestar, loads the actual addon through the WoW fixture, and renders all eight tabs to `addon-all-tabs.svg`.

Set `LUA` to a Lua 5.1 interpreter. Provide the Polestar 0.4.3.1 source checkout and the WoW AddOns folder containing Polestar and Polestar_Skins.

```text
node media-kit/mockups/verify-aurora-atlas.cjs "<Polestar checkout>" "<WoW AddOns>" "<output directory>"
```
