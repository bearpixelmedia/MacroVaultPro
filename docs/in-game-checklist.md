# MacroVaultPro in-game check — 1.0.3 (through local build 1.0.3.109)

Installed build: **MacroVaultPro 1.0.3.109**, stamp `[2026-11-30aj]`. **One Button Pad 0.1.1**, stamp `[2026-11-28a]`, is a separate addon checked in section 5 of the same reload. Tick what passes. For anything clipped, overlapping, or refused, note the section and exact text.

## 0. You are on the new build

- [ ] `/reload`
- [ ] `/mvpro selftest` reports `1.0.3.109`, build `2026-11-30aj`, interface `16001`.
- [ ] Open `/mvpro errors` with a saved external Lua error. Check that the source name appears under **Other or unknown sources**. Verify that a fresh external error stays in that section and that its message and traceback are readable.
- [x] Verify the new vault mark in the addon list, on the minimap, in the window header, and on Welcome. Click the minimap icon to open the window.
- [ ] Pick up a saved macro. Check that the banner names it while it is on the cursor and clears after you place or cancel it. Reopen the window and verify the pickup instruction has cleared.
- [ ] Open `/mvpro welcome` and click **Start with a class preset**. Check that Library opens in the same window.
- [ ] Click tab labels and the action labels in My macros, Library, Editor, Tools, and Skills. Drag a macro icon from My macros and verify it uses the native action-bar cursor.
- [ ] In Maker and Sheet, click a source row's text to act on the item and drag from its icon to add, move, or reorder. In Maker, click a spell step's text to open Conditions.
- [ ] Click a + between Maker steps, choose Spells, and click a spell to insert it there. Drag a condition onto its step. Check that the selected step's code is highlighted and the health-threshold control explains what WoW supports.
- [ ] Read **When to use it** on a class preset. Use **Create & add to Maker** in priority mode and verify the matching saved macro appears in the tree.
- [ ] Check that glyphs and spell or macro artwork have full square borders at your usual UI scale. Selected Maker nodes and filled Sheet slots have teal borders.
- [ ] Open all eight tabs and compare them with the Aurora Atlas mockups. Check the curtain, active tab underline, and each workspace. Open Maker with an existing spell and confirm its node and Conditions appear together.
- [ ] Open all eight tabs. On the seven work tabs, each three-step guide changes with the tab and fits above the controls at your usual UI scale. Welcome has its own walkthrough.
- [ ] Select a disposable macro in My macros. Click Delete, then Confirm delete. Verify it disappears from My macros.
- [ ] Edit a saved macro and change the draft. Click Clear twice when prompted. Verify the Editor opens a blank draft and the saved macro still has its original text.

## Maker blocks

- [ ] Drag a usable item from a bag onto a Maker gap. Check its icon, Conditions, and `/use item:ID` in Priority mode. Switch to Sequence and confirm the item is present in the preview.
- [ ] Set Copies per drop to two, then drag a saved block into the tree. Check both copies appear in order and Undo insert removes both.
- [ ] Save a two-step range containing a spell with conditions and a macro. Reload and find it under Blocks. Hover over its icon to see the step list.
- [ ] Drag the block between existing nodes. Check that the inserted steps are in order and the spell's target and conditions are preserved. Edit the inserted spell and click the block row to append a fresh copy.
- [ ] Try dropping that block with only one slot free. The draft should stay the same. Removing a saved block via its icon should ask for confirmation and leave the inserted nodes in place.
- [ ] Insert a block, then click Undo insert. The original tree and macro preview should come back.

## Class presets

- [ ] Open Library and confirm My class shows 12 presets for your class. Check that a learned spell appears first and an unlearned one names the spell you need.
- [ ] Save a class preset and reload the UI. In the same scope, check that the gold action says **Pick up** and **View saved macro** opens its existing slot. Use **Add to Maker** and verify that the macro count stays the same.
- [ ] Select a scope where the preset is absent. Check **Create & pick up** and the shortcut to the existing copy. Use the shortcut and check that it restores **Pick up** without an extra macro.
- [ ] Click Class packs, open another class from its icon, and search by role. Click General to get back to the shared macros.
- [ ] Drag a class preset's icon onto Editor and insert the draft. Try Create on a preset you want to keep, then use the same action again to verify it reuses the saved macro.

## Welcome

- [ ] Reload with **Skip Welcome on startup** unchecked. The main window should open on Welcome, the first tab. Check the large transparent logo, all three steps, the shortcut cards, and the close X.
- [ ] Click **Build a macro in Maker** and **Put your macro on the action bar** from Welcome. Check that they open Maker and My macros in the same window.
- [ ] Open Maker, return to Welcome, and click the words **Skip Welcome on startup**. Close with the X and reload. Open MacroVaultPro and check that it resumes Maker. The Welcome tab and `/mvpro welcome` should still work.

## Mockup design build

- [ ] Open all eight top tabs. Verify the active tab, purple panels, and gold primary controls. Check that the guides on work tabs can be shown without covering controls.
- [ ] In Maker, use Macros and Spells in Add steps. Add or drag a known spell and select its node. Check that Conditions opens in the right inspector and the preview below updates.
- [ ] Build a Maker draft, change the tree, and click **View saved macro**. Check that My macros displays the original slot and contents. Return to Maker, which should still offer **Rebuild macro**.
- [ ] In Library, switch category and scope. In Editor, confirm Save macro remains available with an unsaved draft. Verify the Sheet grid, Tools cards, and Skills branches fit at your usual UI scale.

## Ten UX passes

- [ ] At your normal and a smaller UI scale, verify the window fits, all seven top tabs are visible, and Hide guide gives the panels more room. Close and reopen to check that preference persists.
- [ ] Type a search and click its clear button. Verify it clears only the current tab and restores focus to search.
- [ ] With a scrollable Maker tree, click a macro or drop a spell to append it. Verify the new node scrolls into view. Release a drag outside Maker or Sheet and confirm nothing changes.
- [ ] Edit a saved macro and use Reload saved. The first click must preserve the draft and the second must reopen the saved version. Customize in Library should open a draft. Saving that draft should change the gold action to Pick up.
- [ ] In Sheet, select a macro and click an empty slot. Verify placement, then undo it. Clicking a filled slot still opens the macro.
- [x] Select a macro in Sheet and click a slot whose original macro is unavailable. Verify the replacement appears, Undo restores the original reference, and both actions dismiss their old tooltips.
- [ ] In Sheet, switch from Shared to This character and place a macro in an empty slot. Switch to Shared, then back, and check that the slot and Undo belong to the character layout. Reload on the same character and check that its selected layout and slot return. Switch characters and check that the other personal layout is separate.
- [ ] In Skills, use Previous and Next across branches. In Tools, open Error log and run Diagnostics.

## Drafts and Sheet setup

Use the [technical spec and demo plan](drafts-and-sheet-spec.md) for full test steps.

- [x] In Maker, create and duplicate a named draft. Verify switching preserves each tree and its conditions after reload.
- [x] Check on a second character that the named drafts stay on the original character.
- [x] Rename and remove a disposable draft with confirmation. Verify the shared workbench returns.
- [x] On Sheet, copy an available Shared macro at its original slot and undo the copy. Verify Shared still has the slot.
- [ ] Renumber a disposable built macro. Verify Maker finds it for Pickup and edits it in place on rebuild.

## Player experience updates

- [ ] In Maker, preview a share and import it as a named draft. Open the previous draft to verify its steps.
- [ ] Right-click a Maker step, duplicate it, and verify its conditions. Remove the copy and restore it with Undo.
- [ ] Use Sheet Layout actions to place into the first free slot, sort without filling gaps, compact, and undo.
- [ ] Filter My macros by scope, find a macro by name, and verify the slot-order toggle.
- [ ] Use Editor Text actions to insert a tooltip line and undo the change.
- [ ] Open Go to tab, search for “grid,” and press Enter. Open two of the new Library recipes and check their previews.

## My macros to Maker

- [ ] Select an account or character macro in My macros and click **Add to Maker**. Maker opens with the macro appended to the existing steps. Verify the preview, then build and pick it up.
- [ ] With a full sequence, click **Add to Maker** again. My macros stays open and reports the limit.
- [ ] Verify that the violet highlights and dark panels are legible and the five buttons fit below the macro body.

## Maker tree

- [ ] Open Maker. Confirm the tree shows Start and Macro output with a visible line between them.
- [ ] Add a spell and a macro. Verify their numbered nodes have icons and summaries. Only the spell should have a Conditions branch.
- [ ] Click the spell node or its Conditions branch and select a target. Verify the syntax updates on the node and in the generated macro preview.
- [ ] Drag to the gap between nodes, drag to the end, then Build. Confirm the macro text follows the tree order.

## Drag and Macro Skills

- [ ] Drag a macro from the Maker list above and below another step. Verify the violet insertion line matches the final order. Hold near the edge to scroll the sequence.
- [ ] Drag from the spellbook and the native macro window into Maker. Verify account and character macros with the same name keep the scope of the one dragged.
- [ ] Drag a Sheet macro into an empty cell, then onto an occupied cell. The ghost should show Place in or Swap with and the active cell should be highlighted. Start a drag and close the window, then reopen to confirm the ghost and marker are gone.
- [ ] Open Skills from Maker and Editor. Visit all three branches, scroll the Client command index, and use Try in Editor on Arrays. Confirm the draft guard still triggers if Editor contains unsaved changes.
- [ ] Click every lesson icon, including Client command index. Confirm each has a use case and example for the logged-in class, and Try in Editor opens that example.
- [ ] In Tools, enable Sound and Rumble independently and exercise a drag or build. With Reduce motion enabled, check that status colors and drag highlights remain visible with no confirmation flash.
- [ ] Toggle Sound and Rumble on independently for a preview. Check for a sound with Sound enabled and one short pulse with a supported controller connected and enabled in WoW. Follow with a short Maker or Sheet drag and confirm the drop cue remains distinct.

## UI and workflow audit

- [x] Open via the minimap and visit all eight tabs. Confirm the active tab, heading, footer, and window controls remain legible.
- [ ] Close and reopen on the last active tab.
- [ ] Search My macros, Maker, Library, and Sheet independently. Verify each restores its own search, Escape clears it, an empty result has no actionable hidden selection, and a normal refresh preserves the list scroll position.
- [ ] In Maker, edit the name, scope, or steps after building. Check that Pick up changes to Rebuild macro. Clear the steps, then use Undo clear and verify order, icons, and conditions return.
- [x] Open a draft on a character that lacks one of the draft's saved character macros. Check that Maker identifies the unavailable step and asks you to review it.
- [ ] In Editor, change a field. Check Unsaved changes appears, Pick up asks you to save, and the indicator clears after saving.
- [ ] Open a filled Sheet slot while My macros has a conflicting search. Verify it opens the correct macro.
- [ ] In Tools, confirm the combat note is visible. Open the error log and check the hint clears the Close button. Clear log should ask for a second click. Close or Copy cancels the prompt.

## Maker rebuild and Editor drafts

- [ ] Build twice in the same scope and confirm the second build updates the same macro. Switch scope and verify Build creates in the new scope.
- [ ] Change the built macro in the native macro window. Verify Maker asks for a different name before building and preserves the edited native macro.
- [ ] Type in Editor, click New, and verify the draft survives the first click. Repeat New and confirm it clears. Repeat with Duplicate and a Library template.
- [ ] Build a sequence, change a step, and confirm the gold button offers Rebuild macro. Rebuild and verify pickup works in the same slot.
- [x] Click **Pick up** and verify that the full action grid opens above the preview with the built macro selected. Click a second saved icon and check that the selection changes while the cursor stays empty. Drag the built icon onto an empty standard action-bar slot and verify the correct macro lands there. Restore the slot after testing.
- [x] Reopen the action grid and change the Maker draft. Confirm the grid closes and **Rebuild macro** becomes the primary action.
- [x] With WoW's Gamepad UI enabled, select a spell in Maker to open its Conditions and click **Pick up**. The controller slots and quest waypoint should stay clear. Close the grid to return to the same Conditions. Reopen the grid and drag the built icon to an empty LT or LT+RT slot. Restore the slot after testing.
- [x] In Maker's pickup grid, search for a saved macro by partial name, try a search with no matches, and clear search to restore the built icon. Drag the filtered icon and verify the native cursor names that macro.
- [ ] With more than 18 macros, scroll over Maker's pickup icons to change pages.

## Editor, search, and pickup

- [ ] Open a macro in Editor, then edit it in the native macro window. Save and Pick up in the add-on should refuse while preserving the draft.
- [ ] Search My macros for a different macro, then for a term with no matches. The detail follows the visible selection and clears when there are no matches.
- [ ] After a reload, use Pick up on a previously built, unchanged draft. Then change a step and reload again. Verify that the gold button calls for a rebuild.
- [ ] Check the violet buttons, selected side tab, and window rule. Button labels should fit and stay legible on hover and press.

## 1. Maker card — 1.0.3.12, 1.0.3.13, 1.0.3.15

- [ ] `/mvpro` → Maker: the card header reads **Target and conditions**, and the hint line under it sits fully inside the card — no clipping, nothing under the conditions row
- [ ] **TARGET** row is two lines: `target · mouseover · focus · player` then `cursor · none`. No button crosses the card edge or the **CONDITIONS** label
- [ ] CONDITIONS label sits below the second target line; both condition rows are visible and unclipped
- [ ] Click each of the six targets once — it lights; click again — it clears (same for `cursor` and `none`)
- [ ] With `@cursor` and `harm` on step 1, the made line reads `[@cursor,harm]`, target first
- [ ] The card does not cover the step list or the made/count line

## 2. Share and Load — 1.0.3.14, 1.0.3.15, 1.0.3.23, 1.0.3.24

- [ ] With two or more steps, **Share**: the box holds one line starting `MVPSEQ1|`, and the status line under it is legible and not clipped
- [ ] **Copy**, paste into chat: the whole string arrives, no colour codes, no line breaks
- [ ] With steps already there, press **Load** once: the button reads **Replace?** and the gold line says how many steps would go
- [ ] Press **Close** (or edit the box): back to **Load**, nothing replaced
- [ ] Press **Load**, then **Replace?**: steps are replaced, and the count matches what the gold line said
- [ ] Paste a broken string such as `MVPSEQ1|nope`, press **Load**: refusal message, steps untouched, **no** `Replace?` prompt
- [ ] Clear every step, paste a valid string, press **Load**: loads without asking
- [ ] Load a string whose macro steps this character does not have: the line under the box names three of them and says `and N more`, and it stays between the box and the **Copy** row (1.0.3.22)
- [ ] The card's hint above the box stops at two lines and leaves the box clear — nothing of it sits on the box's top edge (1.0.3.24)
- [ ] There is a visible gap between the hint's second line and the top edge of the edit box — the box starts lower than it did in 1.0.3.23 (1.0.3.24)
- [ ] The edit box still shows several lines of a long sequence without its last line crowding the **Copy** row (1.0.3.24)
- [ ] Share a maker holding one step, then Load it into an empty maker: the line reads `Loaded 1 step`, not `1 steps` (1.0.3.23)

## 3. Error log — 1.0.3.16, 1.0.3.17, 1.0.3.18

- [ ] `/mvpro errors` before clearing: **three** entries, not eight — `Options` ×2, `Bindings` ×4, `Hint` ×2, each with `last seen`
- [ ] Header reads `3 own + 0 from other addons  -  8 sightings  -  saved in …`. The three say **own** because they were saved before 1.0.3.16 fixed attribution — that is expected, not a failure
- [ ] `/mvpro errors clear` → "error log cleared.", window empties
- [ ] Reload so ForeverOneButtonPad throws again, then `/mvpro errors`: one entry under **raised by another addon**, tagged `(not this addon)`, `x1`, first and last time identical
- [ ] Reload again: same entry, `x2`, first time unchanged, last seen moved, header sightings now 2
- [ ] Window: status line reads `0 own, 1 other`; **Copy** gives plain text with no colour codes; the long header is not clipped

## 4. Quick regressions

- [ ] `/mvpro diag` prints the skin report, including which templates fell back
- [ ] Maker: press **Runs** to switch modes — the two-line status at the bottom of the window sits below the panes, nothing covered (1.0.3.25)
- [ ] Maker: paste twelve steps whose macros this character does not have, **Load** — the bottom bar's `Sequence loaded - …` wraps to two lines and still sits below the panes (1.0.3.25)
- [ ] Every tab still fills its pane to the bottom — the panes stop 14px higher than in 1.0.3.24 (1.0.3.25)
- [ ] Tabs switch (Macros, Maker, Tools, Library, Editor, Sheet); the minimap button opens and closes the window
- [ ] No Lua error popup during any of the above

### Known cosmetics (don't stop the pass for these)

- The header says `1 sightings` when there is exactly one — grammar only, no work started.
- The three old entries can't fold with new repeats of the same error, because their text still carries the pre-1.0.3.16 handler frame.

## 5. One Button Pad 0.1.1 — separate addon, same reload

Its own `.toc` reads 0.1.1 and Console Port is no longer a dependency: this addon is Forever One Button only.

- [ ] Chat after the reload shows `One Button Pad  v0.1.1 loaded - /obp` (the prefix is coloured) — not v0.1.0
- [ ] `/obp` opens **one pane**: a single list, **no pad column**, no `CONSOLE PORT  -  PAD BINDINGS` header anywhere
- [ ] Header under `FOREVER ONE BUTTON  -  CELLS AND KEYS` reads `version 1.2.14  -  N cells, M with a key`, and when some cells have no key it continues `  -  K with no key`; N, M and K match the rows you can count
- [ ] Every row reads `Cell <n>    <name>` with a chord on the right (`SHIFT-1`, `CTRL-SHIFT-4`, …); a name the client cannot resolve falls back to `spell <id>` or `item <id>`, never a blank row
- [ ] A cell with no key shows `no key` on the right and is dimmed grey, still listed — not hidden
- [ ] A cell numbered past what the grid shows is dimmed the same way; the window does not label it, so count the dimmed rows against `/obp report`, which marks each one `(past the cells it shows)`
- [ ] `/obp report` ends with `read-only: this window never moves a cell or changes a key.`, and has a `cell(s) have no key - they are in the grid, but no chord presses them` line whenever K above is more than 0
- [ ] `/obp diag` first line under the header reads exactly `addon 0.1.1  build 2026-11-28a` — not 0.1.0, not `2026-11-27a`
- [ ] `/obp diag` next line reads `foreveronebutton yes  version 1.2.14  cells <keyed>/<total> keyed  shows <grid slots>`; `version -` only means the addon metadata could not be read — everything else still has to say `yes`
- [ ] `/obp diag` names its reads and all five say yes: `reads db yes  char yes  cells yes  spells yes  items yes` — any `no` names the read that failed, so note which word said it
- [ ] `/obp diag` last line reads `window built  saved yes` once `/obp` has opened the window; before that `window not built  saved yes` is correct, because the saved-variable table is made when the addon loads
- [ ] **Copy to chat** prints the same block as `/obp report`, and the window's status line reads `Report printed to chat - it can be copied from there.`
- [ ] If the window opens at the old 0.1.0 position or looks off after the narrower width, `/obp reset` re-centres it — expected once, not a failure
- [ ] No Lua error popup from `/obp`, `/obp report` or `/obp diag`

## Keeping this current

Add a line to the right section whenever a build adds UI the owner has to look at, and name the version it came from. Move the build line at the top forward with each install. Geometry that the harness already asserts (`tests/maker/layout.js`) still gets an in-game tick: the harness proves the anchors, not what the client draws.
