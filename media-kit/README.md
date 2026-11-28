# MacroVaultPro CurseForge media kit

- [`curseforge-listing.md`](curseforge-listing.md) records the public summary, gallery captions, project fields, and release link.
- [`curseforge-description.md`](curseforge-description.md) is the Markdown used in the author dashboard. [`curseforge-description.html`](curseforge-description.html) contains the same description in HTML.
- [`screenshots/`](screenshots/) contains the seven 1199 × 742 PNGs captured in WoW Forever with 1.0.3.56 loaded. Each image is cropped to the addon window.
- [`images/avatar-400.png`](images/avatar-400.png) is the project logo. The larger avatar master, banner, and original illustrations remain in `images/`.
- [`release-notes.md`](release-notes.md) stores release-specific entries. [`changelog-1.0.3.56.md`](changelog-1.0.3.56.md) is the cumulative changelog that shipped with the current release.

## Updating the listing

Update the summary in **General** and paste the Markdown in **Description**. In **Media**, upload the live captures with their titles and captions. Feature Maker, Macro Skills, and Sheet on the Description page.

Capture a new gallery from the release running in WoW. Show the Maker tree with a spell selected and its Conditions and preview visible, the Skills tree with an example open, and Sheet with macro icons placed. Include the remaining four tabs and crop away unrelated chat and UI.

## Verifying a published build

From the repository root, run `tools/upload-curseforge.ps1 -VerifyId <file id>`. The script downloads the public archive and compares its SHA-256 with the matching file in `dist/`. A successful verification reports `IDENTICAL`.
