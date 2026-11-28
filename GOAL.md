# MacroVaultPro — goal and state

**Goal:** MacroVaultPro reaches CurseForge with a Maker that has been seen working in
game — published on the owner's word, never on a guess.

This file is the state of record for MacroVaultPro, and the only copy of these rows: a
chat that moves one edits it here, in the same turn. Project facts — commands, install
path, settled decisions, machine limits — stay in `AGENTS.md` and are not repeated here.

## Status — one chat moves one row

| Workstream | State | Blocked by |
|---|---|---|
| Maker | **Verified in game by the owner**; ships as 1.0.3 | — |
| 1.0.3.56 CurseForge release | [File 9876234](https://www.curseforge.com/wow/addons/macro-vault-pro/files/9876234) is public as a Release for WoW Forever 1.60.1. The downloaded ZIP and the tested archive match at SHA-256 `409BB299DB0106E0D9F98DD37ECBD93D31180B152A64E4140F49227576AD7DA7`. All eight archive files match the tested WoW installation | — |
| 1.0.3.56 CurseForge listing | The [public listing](https://www.curseforge.com/wow/addons/macro-vault-pro) shows the new summary and description. The [Gallery](https://www.curseforge.com/wow/addons/macro-vault-pro/gallery) has seven captioned screenshots captured in WoW. Maker, Macro Skills, and Sheet appear on the Description page, in that order | — |
| 1.0.3.27 local build | Owner confirmed the in-game checklist passed for build `2026-11-28ac`. All six installed files match `dist/MacroVaultPro-1.0.3.27.zip` byte for byte | — |
| 1.0.3.27 CurseForge release | Submitted as Release for Forever 1.60.1 with automatic publishing after approval, file 9863343 | CurseForge approval and public download verification |
| Sheet tab — taint verdict | **No taint can originate from this addon, so none from the Sheet tab.** Taint needs addon code to run inside, or write into, a secure code path, and this addon builds neither: it creates no secure frame and no attribute, and it never calls a protected function. Nothing under `MacroVaultPro/` touches the secure system: no `SecureActionButtonTemplate`, `SetAttribute`, `hooksecurefunc`, `SecureHandler*`, `SecureCmdOptionParse` or `issecure`, and no action-bar or protected API (`PlaceAction`, `PickupAction`, `UseAction`, `ActionButton*`, `SetBinding`, `PickupSpell`/`PickupItem`). The sheet's slot scripts (`UI.lua:1929-1992`: `OnMouseDown`, `OnDragStart`, `OnDragStop`, `OnClick`, `OnEnter`/`OnLeave`) only read the addon's own table, draw `GameTooltip` and set its own status line, so a click or a drag on a slot writes no client state. Every macro write is refused in combat by `MV:EditBlocked` (`Core.lua:581`) and pcall-wrapped (`Core.lua:591`, `624`, `655`), and the harness asserts that nothing reaches the client in combat. **The one repair.** The hazard was the Tools' chat fallback (`Core.lua:699-722`), the only place the addon wrote into a frame it does not own: it put the line into the client's `ChatFrame1EditBox` (`Core.lua:718`) and called `ChatEdit_SendText` (`Core.lua:719`) during combat as readily as out of it, which is the shape that gets an addon blamed for the client's own secure handlers. It now returns before touching the box when `InCombatLockdown()` is true (`Core.lua:705`); `MV:RunSlash` turns that into a refusal that names combat instead of reporting the command missing (`Core.lua:752`, `754-756`); out of combat nothing changed, including putting a half-typed line back (`Core.lua:720`). Both halves are pinned by `tests/maker/check.js:698` and `:701`. The red "tainted" text seen on the Sheet screenshot is client-side and stays open until the owner reports its exact wording. The repair ships in the installed 1.0.3.27: the `Core.lua` under `Interface\AddOns\MacroVaultPro` was read back and carries the guard at `Core.lua:705`, so this verdict holds for the bytes the client loads, not only for the repo | — |
| 1.0.3 release build | Done — 1.0.3, build stamp `[2026-11-27ab]`, 6 files hash-verified, preflight passed, installed locally, **live as file 9861169** | — |
| One Button Pad 0.1.1 | Separate Forever One Button-only addon, Console Port stripped, harness green — **verified in game**, installed locally | — |
| 1.0.3 listing copy | Done — `media-kit/curseforge-*` read 1.0.3 with the Maker, the checklist reads 1.0.3, and the `## 1.0.3` notes cover everything since 1.0.2 | — |
| 1.0.3 CurseForge upload | **Live — file 9861169**, approved and public, and `-VerifyId 9861169` prints `IDENTICAL` against `dist/MacroVaultPro-1.0.3.zip` | — |
| 1.0.3 description on the live page | **Done — the page carries the 1.0.3 copy**, read once in the browser after the owner pasted it: the 118-character summary, the Maker section, `Version 1.0.3`, the gallery disclosure (`not in-game screenshots`), the site link and a `mailto:hello@bearpixelmedia.com` link. The old `Version 1.0.0` line, the studio summary and `See the Images tab for the full set of panels` are gone | — |

Already live and byte-identical to `dist/`: file 9810929 (1.0.1), 9837232 (1.0.2),
9861169 (1.0.3, 65,597 bytes, sha256 `182BFB181A7D01551786F0A75274BE00D0F7A23754972A22F4DD5BC9A47489DE`,
checked with `-VerifyId 9861169` after it went public).

Seen in game 2026-11-28, from the owner's six screenshots: every tab renders —
**My macros** with `account 1/120  character 0/30`, `Account macro · slot 1 ·
195 characters`, `BODY (195/255)` and its four buttons; **Maker** with
`SEQUENCE 0/12`, `0 / 255`, the `target`/`combat`/`10s` reset toggles and
`Runs: priority`; **Tools** with all twelve entries and their commands; **Library**
`26` with group tags and `MACRO TEXT (32/255)`; the **editor** with `0 / 255` and
its four buttons; **Sheet** `0/36` with the 6×6 grid, **Save layout** and
**Undo**. Every label sat inside its card and the status bar was one line on each.
The shots carry no version stamp — the build is inferred from the install being
byte-identical to HEAD, 1.0.3.26 — and none of them shows an interaction or the
two-line status case 1.0.3.26 changed, so the checklist's interaction items are
still unticked and that row still waits on the owner.

Update a row in the same turn you move it. Only the owner clears a blocker, and a
chat never starts blocked work twice.
