# Release notes

Player-facing notes, one `## <version>` section per release.
`tools/release.ps1` copies the section for the version being released into
`media-kit/changelog-<version>.md`, which is the changelog CurseForge shows on
the file page. This file is the only source; the per-version changelogs are
output, not something to edit.

Write these for someone who uses the addon, not for someone reading the diff:
what it does now, and what changed for them. One bullet per thing. Keep the
multi-line continuation indent — it renders as one bullet.

Only `##` belongs to a version heading, because that is what the release script
splits on. Use `###` for subsections inside a version.

Describe what the addon does, not how a client feature is expected to behave.
Anything that depends on client behaviour the addon has not been tested against
in game stays out until it has been.

## 1.0.3.109

- Paste a Maker share to preview its steps and unavailable macros, then import it as a new draft or replace the current sequence.
- Right-click a Maker node to move, duplicate, reset, insert after, or remove it. Undo restores a removed step and its settings.
- Use **Layout actions** in Sheet to find a slot, compact or sort the layout, and review unavailable macros.
- Filter My macros by scope, keep the selection in view during search, and switch between name and slot ordering.
- Use **Text actions** in Editor to copy, clean up, or add a note to macro text. Undo restores the previous body.
- Use **Go to tab** or **/mvpro go** to search across all eight tabs.
- Library adds 30 general recipes and 10 class presets, including target helpers, modifier shortcuts, gear, and class utility.

## 1.0.3.108

- Paste a Maker share to preview its steps and unavailable macros, then import it as a new draft or replace the current sequence.
- Right-click a Maker node to move, duplicate, reset, insert after, or remove it. Undo restores a removed step and its settings.
- Use **Layout actions** in Sheet to find a slot, compact or sort the layout, and review unavailable macros.
- Filter My macros by scope and switch between name and slot ordering.
- Use **Text actions** in Editor to copy, clean up, or add a note to macro text. Undo restores the previous body.
- Use **Go to tab** or **/mvpro go** to search across all eight tabs.
- Library adds 30 general recipes and 10 class presets, including target helpers, modifier shortcuts, gear, and class utility.

## 1.0.3.107

- Made the Maker drafts guidance fit on one line above the list.
- Use **Drafts** in Maker to start, duplicate, rename, or switch between builds on this character. Your existing draft is in **Shared workbench**.
- Use **Copy Shared** to fill an empty character Sheet with the macros available to you. One Undo reverses the copy.
- Maker checks for an existing macro before creating or renaming an output with the same name and scope.

## 1.0.3.106

- Use **Drafts** in Maker to start, duplicate, rename, or switch between builds on this character. Your existing draft is in **Shared workbench**.
- Use **Copy Shared** to fill an empty character Sheet with the macros available to you. One Undo reverses the copy.
- Maker checks for an existing macro before creating or renaming an output with the same name and scope.

## 1.0.3.105

- Sheet has a **Shared** layout and a separate **This character** layout. Your existing layout is under Shared, and each layout keeps its own Undo.
- Maker reports when the current character is missing a macro used by a draft and keeps same-name macros in their original scope.

## 1.0.3.104

- Sheet clears its Undo tooltip when it restores the previous layout.

## 1.0.3.103

- Sheet explains when a macro is unavailable on the current character and clears the old tooltip after placement.

## 1.0.3.102

- Search saved macros by name in Maker’s pickup grid, or scroll over the icons to change pages.
- Replace a missing macro in Sheet by selecting a macro and clicking the affected slot. Undo restores the previous layout.

## 1.0.3.101

- Maker's Gamepad pickup grid leaves the quest waypoint clear. Close the grid to return to the same Conditions panel.

## 1.0.3.100

- Maker opens the pickup grid above the action bars in Gamepad UI. Drag a macro icon to an empty slot, or close the grid to return to Maker.

## 1.0.3.99

- Maker keeps the pickup icon available through mouse release so the action bar can receive the drop. If the macro stays on your cursor, the pickup banner names it.

## 1.0.3.98

- Maker's pickup grid appears above the macro preview and Conditions panel so the icons stay visible and draggable.

## 1.0.3.97

- Maker's Pick up button opens an action grid with the built macro selected and other saved macros available. Click an icon to select it, or drag it directly to your action bar.

## 1.0.3.96

- Drag a bag item into Maker to add a reusable item node with its icon and item ID. Select the node to set its target and conditions.
- Set Copies per drop in Maker's Blocks list to insert several copies of a saved block at one time. Undo insert removes the whole batch.

## 1.0.3.95

- The error log labels errors from other addons and the WoW UI by source, even when WoW shortens the file path. Existing entries with a recognizable external source move out of MacroVaultPro's own error list.

## 1.0.3.94

- Updated the MacroVaultPro logo on Welcome, the window header, the addon list, and the minimap. The teal vault mark stays readable on the small minimap button.

## 1.0.3.93

- Action icons use complete square borders at different UI scales. Teal outlines identify selected Maker steps, active condition choices, and filled Sheet slots.

## 1.0.3.92

- All eight tabs use the Polestar Aurora curtain, Atlas navigation, Inter fonts, and Polestar action icons. Welcome shows how to choose a preset, build a macro, and place it on an action bar. Use the startup checkbox to skip Welcome on future logins.
- Maker has a centered skill tree with clickable insertion points. Drag a spell, macro, or saved block into a gap, or drag a target or condition onto a spell node. The preview highlights the selected spell.
- Maker opens its last saved output in My macros. Changing the sequence requires a rebuild before pickup. Restoring the saved sequence brings back Pick up.
- Library explains when to use class presets and reuses an existing matching macro. Choose the saved copy in another scope or add the preset directly to Maker.
- Editor places the Syntax palette beside the macro text and line builder. My macros, Library, and Macro Skills highlight commands in code previews. Sheet uses a compact 6 × 6 grid with Undo.
- Removed the retired window textures from the addon package.

## 1.0.3.91

- Refined all eight Aurora Atlas tabs after checking them in WoW. The Welcome window is shorter, and work tabs have clearer headings and descriptions.
- Moved Editor's syntax palette alongside the full workspace. Maker, Library, My macros, and Skills highlight macro commands in previews.
- Matched the Tools tile order to the mockup, moved Sheet actions to the right, and made room for Maker's reset controls and longer preview lines.

## 1.0.3.90

- All eight tabs use the Polestar Aurora curtain, Atlas navigation, and Polestar action glyphs alongside the original spell and macro artwork.
- Maker opens with the latest spell selected. The centered skill tree has clearer insertion points, and the Conditions panel groups targets and conditions above the highlighted macro preview.
- Welcome gives the vault artwork and walkthrough more room. Library uses a narrower catalog, Editor separates the line builder from the syntax palette, and Sheet uses a compact six-by-six grid.

## 1.0.3.89

- Select Current in Maker to restore the default target. The preview updates immediately and keeps the existing built macro until you rebuild.
- Editor keeps macro text above the line builder, and Maker, Library, and Tools give longer control labels more room.

## 1.0.3.88

- Maker centers its insertion buttons on the skill tree and keeps target and condition chips visible together beside the macro preview.
- Editor opens with the Syntax palette visible, Library gives the preset preview more space, and the saved macro counts have their own line.
- Shorter action label spacing makes small controls easier to read, and Welcome puts the vault beside a compact walkthrough.

## 1.0.3.87

- The window opens on WoW Forever, and the pickup banner clears when the macro leaves the cursor.
- All eight tabs use Aurora colors and Inter fonts, with a teal Atlas marker on the active tab.

## 1.0.3.86

- All eight tabs use the Aurora palette, Inter typography, and the Atlas tab rail with a teal marker for the selected tab.
- Maker uses a slim connected tree beside its Conditions and live preview. Sheet uses a tighter six-column grid, and Tools groups its actions in three columns.

## 1.0.3.85

- After you pick up a macro, a small banner names it and shows how to place it. The banner clears when the macro leaves your cursor.
- Library shows when the selected preset is already saved in another scope and offers a shortcut to that copy.
- Maker can open its last saved output directly in My macros, including while a changed draft is waiting for a rebuild.

## 1.0.3.84

- Welcome shows two ways to start a macro and where to put it on your action bar.
- Library shows already-saved presets in the selected scope. The gold action picks up the saved copy or creates a new one. A name conflict points to Customize so you can save the preset under a different name.
- Maker and Editor show the next step beside their main action, including when a rebuild is needed or an Editor draft is too long.
- My macros offers a way out of empty searches. Sheet clears the pending placement when you filter out the selected macro.
- Search the Macro Skills command index by slash command. Tools shows recent errors first within each group and keeps other addons' errors in the log.

## 1.0.3.83

- Welcome is the first tab. Its walkthrough shows how to pick a preset, build a macro in Maker, and put it on your action bar. Click a card to open the corresponding tab.
- Click the startup checkbox or its label to skip Welcome on login and resume your last work tab when you open the addon.

## 1.0.3.82

- Welcome is now the first tab. Its walkthrough shows how to pick a preset, build a macro in Maker, and place it on your action bar.
- Use the Welcome cards to open Library, Maker, My macros, Editor, Macro Skills, Sheet, or Tools. The startup checkbox lets you resume your last work tab when you open the addon.

## 1.0.3.81

- Library reuses a saved class preset after a UI reload and can add it to Maker without creating a second copy.

## 1.0.3.80

- Maker recognizes its built macro after a UI reload when WoW adds a trailing line break, so an unchanged sequence stays ready to pick up.

## 1.0.3.79

- Click a plus on Maker's tree to insert a spell, saved macro, or block at that spot. Drag icons directly into a gap or onto a spell step to apply a target or condition.
- The macro preview highlights the code for the selected spell. Health thresholds explain which rules the WoW macro language supports.
- Library shows when to use each preset, with input examples for common targeting and modifier patterns. Customize opens an editable draft, and Create & add to Maker puts a saved preset into the tree.
- The gold action in Maker and Editor advances from building or saving to picking up the macro. In Maker, changes require a rebuild, and Review takes you to a step that needs attention.
- An empty Maker tree starts with Add first step. Long condition brackets wrap in the macro preview.

## 1.0.3.78

- Local test build with an updated empty state and a wrapping Maker preview.

## 1.0.3.77

- Added Maker insertion controls, highlighted spell preview, Library preset examples, and build and pickup actions for local testing.

## 1.0.3.76

- Click the label or artwork on buttons, tabs, tool cards, and action rows. The welcome screen's **Open MacroVaultPro** button and preference label respond across their full width. Drag from the artwork on lists and Maker steps. Tooltips on the right column of Tools open toward the center of the window.
- The welcome screen shows the installed version, opens Library, and has a preference to skip future welcomes. Use `/mvpro welcome` to reopen it.
- Library offers 108 WoW Forever macro presets across nine class packs. **My class** puts presets for learned spells first. Preview presets, drag them into Editor, or create them in your chosen macro scope.
- Save a range of Maker steps as a reusable block. Append it by clicking its row, or drag its icon between steps. Each copy keeps its targets, conditions, and macro scopes. **Undo insert** removes the most recent insertion.
- The Syntax palette in Maker and Editor groups slash aliases, macro tokens, Lua expressions, spells, and objects into draggable pieces. Arrange them in **Build a line** and insert the result into your draft. Macro Skills lessons show examples for your class.

## 1.0.3.75

- Click buttons, tabs, tool cards, and action rows across their full width. The welcome screen's main button and preference respond to text clicks. Maker and Sheet still accept icon drags.

## 1.0.3.74

- The welcome screen shows the MacroVaultPro vault-door logo and confirms the installed version. Open Library with its main action or dismiss it with the top-right X. Check **Don't show this again** to skip it on future logins and reloads. Use `/mvpro welcome` to reopen it.
- Library includes 108 WoW Forever presets across nine class packs. My class puts presets for learned spells first. Preview a preset, drag it into Editor, or create it in the macro scope you choose.

## 1.0.3.68

- Library includes 108 WoW Forever presets across nine class packs. My class brings presets for learned spells to the top. Class packs lets you browse the other classes.
- Click a preset icon to preview its use and requirements. Edit it, drag it to the Editor icon, or create it in the macro scope you choose.

## 1.0.3.66

- Save a range of Maker steps as a named block. In the Blocks source, click the block icon to append it or drag it between steps. Targets, conditions, and macro scopes are preserved on each editable copy.
- Preview a block's steps by hovering over its icon. Right-click the icon to remove the saved block after confirming.
- Use Undo insert to take the last block insertion out of the tree in one click.

## 1.0.3.64

- Open Syntax in Maker or Editor to browse draggable slash aliases, macro tokens, Lua expressions, spells, objects, and examples. Arrange pieces in Build a line and insert the result into your draft.
- Drag Library templates and Macro Skills lessons onto the Editor tab icon to stage them with their source artwork.
- Drag Maker targets and conditions onto spell nodes. If a rule has no native macro conditional, the line builder explains why before insertion.

## 1.0.3.63

- Browse draggable slash aliases, macro tokens, Lua expressions, spells, saved macros, and examples in the paged Syntax palette.
- Arrange action icons in Build a line, enter an argument, and insert the previewed result into the Editor draft.
- Drag a Maker target or condition onto a spell node to apply it. The line builder explains when a rule has no native macro conditional.

## 1.0.3.62

- Open Syntax from Maker or Editor to search slash aliases, macro tokens, Lua expressions, spells, macros, and class examples.
- Arrange action icons in Build a line, preview the macro text, and insert it into your draft. Add your own text and arguments with Add value.
- Drag an existing Maker target or condition onto a spell node to apply it to that step.

## 1.0.3.61

- See a complete three-step Maker tree with the guide open. All six targets have readable labels, and the Conditions panel marks selected options beside the live macro preview.
- Browse macros by their scope badges and see both slot counts on one line. Editor has taller fields and a clearer macro portrait.
- Scan a larger numbered Sheet grid, clearer Tools cards, and a Macro Skills inspector that shows the selected lesson’s icon and class example.

## 1.0.3.60

- See Start, three steps, and Macro output together in Maker. The selected spell and its branch stay highlighted while you edit its conditions.
- Set a target from the larger Conditions control and spot selected options by their checkmarks. Harm and Alive sit at the top, and the macro preview stays below the controls.
- Browse macros by their scope badges, read larger editor fields and previews, find numbered Sheet slots more easily, and see clearer headings in Tools and Macro Skills.

## 1.0.3.59

- Fit the full three-step Maker draft on screen and give spell conditions more room above the live preview.

## 1.0.3.58

- Give a quick drop, save, or blocked action its own feedback even when it follows a navigation or pickup cue. Rapid repeats stay quiet.
- Turn on Sound or Rumble in Tools to preview that cue and see whether WoW can use it.
- See stronger selected tabs and rows, larger gold primary actions, clearer Maker and Macro Skills cards, a larger Sheet grid, and more defined Tools and macro editor panels.

## 1.0.3.57

- Click any Macro Skills lesson for a use case and example written for your class. The same example opens in Editor, including the example in Client command index.
- See which Maker and Sheet drops will change the layout before releasing an icon. Dropping a macro back in its slot preserves the previous Undo.
- Action icons respond on press, and confirmations and blocked actions are easier to see. Use the Tools footer to turn on sound or gamepad rumble, or turn on Reduce motion for steady feedback.

## 1.0.3.56

- Click the artwork itself to select actions and navigate all seven tabs. Drag a saved macro from My macros onto WoW's cursor for placement on an action bar.
- Build macros in a connected tree. Add known spells or macros, drag tiles to reorder them, and set each spell's target and conditions beside the live macro preview.
- Maker checks the previous output before reusing its slot and requires a rebuild before picking up a changed sequence.
- Arrange macros on Sheet by dragging their icons into slots. Click a filled slot to open its macro, or right-click to clear it and use Undo to restore it.
- Browse Library templates by category and open them in Editor. Editor shows unsaved changes and asks before replacing a modified draft.
- Explore Macro Skills lessons for commands, conditions, and Lua, then open examples directly in Editor.
- Get clearer results from the client tools, including the native Event Trace window and mouseover frame inspection.

## 1.0.3.55

- Gives Maker's Cursor target a visible icon in the Forever client.

## 1.0.3.54

- Gives Maker's reset and target labels more space beside their skill tiles.

## 1.0.3.53

- Maker and Sheet use square skill tiles for click and drag actions. Click the artwork to select an action or drag it to reorder steps and arrange macros.

## 1.0.3.52

- Fits action labels around their skill icons, keeping compact Maker controls readable without weakening the icon-first design.

## 1.0.3.51

- Turns clickable and draggable controls into action-skill icons with consistent rings, hover glows, and meaningful artwork across all seven workspaces and the minimap.
- Makes draggable macro rows, Maker nodes, Sheet slots, and the spellbook drop target visibly distinct from passive cards.

## 1.0.3.50

- Allows both lines of Maker’s condition branch labels to render in WoW.

## 1.0.3.49

- Maker branches show the target and condition summary on separate lines.
- Search fields are easier to read, selected rows and controls stand out, and My macros has larger action buttons.

## 1.0.3.48

- Refines the rounded Maker, Sheet, and Tools cards, keeps condition labels inside their controls, and emphasizes Try in Editor in Skills.

## 1.0.3.47

- Updates the seven workspaces with rounded surfaces, clearer action bars, and layouts based on the approved mockups.
- Maker highlights the selected spell, shows its conditions on the tree branch, and offers a target menu and an Alive condition.

## 1.0.3.46

- Maker has larger spell nodes, stronger connectors, a separate preview card, and a shared build footer.
- Tabs, section headings, macro rows, Sheet borders, and Skills branches have clearer visual hierarchy.

## 1.0.3.45

- Mouseover frame and Dump mouseover frame work with the current Forever client.
- Event Trace closes MacroVaultPro so the native Event Log is visible.

## 1.0.3.44

- Maker can read spells dragged from the Forever spellbook.

## 1.0.3.43

- Right-click a Sheet slot to clear it, and use Undo to put it back.
- Maker and Sheet dismiss the old tooltip when you drop a step or macro.

## 1.0.3.42

- Keep the conditions hint inside the inspector, label spell search, and give Maker's Remove button its own input area inside each node.

## 1.0.3.41

- Read known spells through the current client spellbook API while retaining the legacy reader.

## 1.0.3.40

- Use one paint layer per button to keep gold primary actions visible in WoW.
- Sharpen the Maker path and Skills branches, widen Sheet cells, and increase macro text legibility.

## 1.0.3.39

- Rebuild navigation and controls with explicit paint layers and readable labels. Rebuild all seven layouts with larger type, section headers, and search inside the relevant source panel.
- Give the Sheet a larger numbered grid, put Editor scope beside the name and icon, and separate tool runs from diagnostic actions.

## 1.0.3.38

- Apply the charcoal and violet mockup design to all seven tabs with top navigation and gold primary actions.
- Put the Maker tree between a searchable macro and spell picker and a docked conditions inspector with live macro preview.
- Add Library categories and scope choices, rearrange Editor actions, center the Sheet grid, and widen Tools and Skills.

## 1.0.3.37

- Fit the window to the screen, label the navigation tabs, and let players hide or show the guide.
- Add a search clear button, reveal newly added Maker nodes, and report canceled drops.
- Add Reload saved for Editor drafts, distinguish Library editing from creation, and support Sheet placement by clicking an empty slot.
- Add Previous and Next in Skills and surface Error log and Diagnostics in Tools.

## 1.0.3.36

- Delete the selected macro from My macros after confirming the action.
- Clear the current Editor draft and start fresh while keeping saved macros.

## 1.0.3.35

- Follow three steps on every tab, from finding or building a macro to saving it and placing it on an action bar.
- Follow in-window instructions for spell conditions and for copying or loading a Maker share line.

## 1.0.3.34

- Build macros in a connected tree with numbered action nodes and a Conditions branch for each spell. Drag nodes to reorder the generated macro.

## 1.0.3.33

- Preview Maker insertion and Sheet placement, replacement or swap before release. Scroll long Maker sequences during a drag and preserve the scope of macros dragged from the native cursor.
- Add Macro Skills with three branches, a client slash alias index and examples you can open in Editor.

## 1.0.3.32

- Give each searchable tab its own query and clear Library selection when no templates match.
- Show when Maker needs a build, support undo after clearing the steps, and preserve the old reset time on Escape.
- Show unsaved Editor changes and ask for a save before pickup.
- Open filled Sheet slots directly in My macros and reuse the created macro when retrying a failed Library pickup.
- Explain chat restrictions in Tools and confirm before clearing the error log from its window.

## 1.0.3.31

- Verify the previous Maker output before reusing its slot. Create a new macro when the scope changes or the old output cannot be verified.
- Require confirmation before replacing an unsaved Editor draft.
- Require a rebuild before picking up a changed sequence.

## 1.0.3.30

- Refuse Editor saves and pickup when the macro in the original slot has changed.
- Keep the macro detail pane tied to the search results.
- Pick up the last macro built in the current session without writing it again.
- Use violet controls and side tabs to match the gallery palette.

## 1.0.3.29

- Apply the violet palette on fallback panels, label the current tab, and show the version in the window footer.

## 1.0.3.28

- Add the selected account or character macro to the end of the sequence straight from My macros.
- Bring the CurseForge gallery's violet accents and dark panels into the add-on.

## 1.0.3.27

- **A tool that has to go through your chat box waits until combat is over.**
  The UI and debug entries the client only answers through chat — `/api`,
  `/fstack`, `/etrace` and their like — no longer type into the box while you
  are in combat, and the window says why instead of pretending the command does
  not exist. Out of combat they run exactly as before, and a line you had
  half-typed is still put back.

## 1.0.3.26

- **Every tab's status line is checked word for word**, at the full 16-character
  macro name, and each one has to stay inside the two lines the bottom bar has
  above the tab pages.

## 1.0.3.25

- **The window's status bar can show two lines without covering the panes.**
  The maker's mode and Load messages wrap at this width; the panes now stop
  14px higher, so neither line runs under them.
- **Every maker status message is checked word for word** in the harness,
  including the longest Load line and its clearance above the panes.

## 1.0.3.24

- **The share hint has a 4px gap above the box.** The box starts at -60 instead
  of -56, so the two-line hint no longer touches it.
- **Every refusal reason is checked word for word**, along with the Copy, Load
  and Close labels.

## 1.0.3.23

- **The share card's hint fits on two lines.** It ran to three at the
  conservative wrap and overlapped the top of the edit box; the wording is
  shorter, so it stops at the box.
- **A one-step maker reads "1 step"** in the share status instead of "1 steps".

## 1.0.3.22

- **Three missing macros are named, and the count agrees with its noun.**
  One missing macro now reads `1 macro missing:` instead of `1 macros missing`,
  and the short sentence has room for a third name: twelve missing
  sixteen-character names stay at 100 characters, two lines.
- **Loaded steps agree too.** A one-step string reads `Loaded 1 step`.

## 1.0.3.21

- **Two missing macros are named again.** The sentence before the list now reads
  "12 macros missing:", which leaves room for two names and a count inside the
  same two lines.

## 1.0.3.20

- **The load message is measured against a wide glyph.** The layout check counts
  characters per line at 0.7em instead of trusting the 5.2px average letter, and
  the line under the share box now names one missing macro and counts the rest,
  so the longest message still stops at two lines.

## 1.0.3.19

- **A long load message stays above the box.** The line under the share box
  names at most three macros it could not find and counts the rest, so loading
  a sequence full of missing macros no longer grows the text over the box.

## 1.0.3.18

- **The log header says how often it fired.** Folding repeats into one line
  hid the volume, so the summary above the entries now totals every sighting,
  folded repeats included.

## 1.0.3.17

- **Repeats of one error take one slot.** The log no longer fills up with the
  same failure over and over: the entry counts how many times it happened and
  keeps when it was last seen, so repeated mistakes still fit beside new ones.
- Duplicates already saved by an older build fold into a single entry when the
  log loads.

## 1.0.3.16

- **The error log names the addon that actually broke.** Errors raised by
  another addon are listed under their own heading now instead of being
  reported as MacroVaultPro's, and the log's own frame is no longer stored as
  part of the trace.
- Entries logged before this version stay where they are; `/mvpro errors clear`
  empties the log if the old ones are in the way.

## 1.0.3.15

- **Load asks before it replaces anything.** When the maker already holds steps,
  the first press turns `Load` into `Replace?` and the line under the box says
  how many of your steps would go. Press it again to load, or `Close` to keep
  what you have. Editing the box abandons the question, and a string that does
  not read cleanly is reported straight away without one.
- **Two more targets in the same bracket:** `@cursor` and `@none`, on a second
  line under the first four. They travel inside share strings like any other
  target - `s:Rain of Fire@cursor`.
- Clicking the lit target again still clears it. `@none` is a choice of its own
  now, so it is no longer how a target is removed.
- The target and conditions card is taller to fit the second target line.

## 1.0.3.14

- **A sequence travels as one line.** `Share` opens a box holding the whole maker
  as text - the name, the mode, the reset choices and every step with its target,
  conditions and scope:
  `MVPSEQ1|Heals|sequence|target+combat+25|s:Flash Heal@mouseover*help|m:Trinket 1#a`.
  Copy selects it for Ctrl+C; there is no clipboard API to call.
- **Loading validates before it writes.** The prefix says which build wrote the
  line, the mode must be priority or sequence, reset choices must be `target`,
  `combat`, `none` or 1-60 seconds, steps must start with `s:` or `m:`, each
  condition and target must be one this maker writes, a contradictory pair is
  refused, and a macro step cannot carry a target or conditions. One bad step
  refuses the whole line, so nothing is half-imported; the reason names the step
  and the field.
- Names are escaped, so a spell or macro containing `|`, `:`, `,`, `@`, `*`, `#`
  or `+` survives the round trip.
- A macro step normally lives in a sequence without its macro on the other side;
  the import still takes it and says how many macros it needs.

## 1.0.3.13

- The step card now calls itself **Target and conditions**, both in its header and
  per step (`Target and conditions - step 2: Frostbolt`), and its hint says which
  section is which: the target row first, then the conditions.
- The `cond` button's tooltip says the same, including that only spell steps carry
  a target or conditions.

## 1.0.3.12

- **A step can choose who its spell lands on.** The step card now has a `TARGET`
  row - `target`, `mouseover`, `focus`, `player` - written at the front of the same
  bracket as the conditions: `[@mouseover,mod:shift,harm]`. Both modes honour it,
  so a priority macro can heal the person under the cursor and a sequence entry
  keeps its own target.
- Clicking the lit target again clears it, back to the client's default, which is
  your current target.
- Targets belong to spell steps. A macro step's body carries its own target, so its
  card is dimmed and the refusal names that reason instead of writing a bracket the
  inlined body would ignore.

## 1.0.3.11

- **The reset choices combine.** Instead of one cycling `Reset:` button there are
  three toggles - `target`, `combat` and `10s` - and any of them can be on at
  once, so the old `reset=target/10` is reachable again by switching target and
  the seconds field on. Three on at once reads `reset=target/combat/10`.
- **The combination is on the control**: each toggle lights while it is switched
  on, the timed one's label shows the current count, and every tooltip states what
  is on now and exactly what `Build macro` will write. All three off writes a
  `castsequence` with no reset clause.
- A Maker saved by 1.0.3.6-1.0.3.10 loads its single choice as that one toggle, so
  nothing already chosen is lost.

## 1.0.3.10

- **`harm` and `help` are now caught as a contradiction too.** They cannot both
  hold, so the card dims whichever one would clash, a click is refused with the
  pair named, and a step saved with both is reported and left out of the macro.
- The rule lives in one place now, so any impossible pair added later is covered by
  the card, the toggle and the composer at once.

## 1.0.3.9

- **Modifier conditions that contradict each other are caught.** `nomod` and any
  `mod:` cannot both hold, so the card dims the toggle that would clash and a
  click explains that the client would never pick that step. Either direction is
  refused: adding a modifier beside `nomod`, or `nomod` beside a modifier.
- A step saved with the pair from an earlier build is not written into the macro:
  the count's red tooltip names it as a contradiction, and in sequence mode the
  step is left out of the `castsequence` rather than sitting there dead.

## 1.0.3.8

- **A step can carry conditions.** Each row has a `cond` button that opens a card
  of eight toggles: `mod:shift`, `mod:ctrl`, `mod:alt`, `nomod`, `harm`, `help`,
  `exists` and `combat`. Switched on, they are written into the macro in the order
  they are listed, and the row shows them:
  `Cast Frostbolt  [mod:shift,harm]`.
- **Both modes honour them.** Priority writes `/cast [mod:shift,harm] Frostbolt`;
  sequence puts the bracket on that spell's own entry, so one list can branch on a
  modifier instead of only cycling: `/castsequence reset=target
  [mod:shift,harm]Frostbolt, Fireball`.
- Conditions belong to spell steps. A macro step's body applies its own, so its
  `cond` button is dimmed and the count's tooltip says why rather than pretending
  the setting took effect.

## 1.0.3.7

- **The timed reset is a number you choose.** With `Reset: 10s` selected, a `SECS`
  field sits beside the button: type anything from 1 to 60 and the built
  `/castsequence` uses that figure. It is saved with the steps, so it survives a
  reload, and the field only appears while the timed reset is selected.
- The number is committed when you press Enter or click away, so typing `25` does
  not write `reset=2` along the way; an out-of-range or non-numeric entry keeps
  the previous value and says why.
- The `Reset:` tooltip now quotes the current count instead of a fixed 10.

## 1.0.3.6

- **The sequence's reset is yours to choose.** A `Reset:` button next to `Runs:`
  cycles through **target** (`reset=target`), **combat** (`reset=combat`),
  **10s** (`reset=10`) and **none** (no reset clause at all), and the choice is
  saved with the steps. Its tooltip says what the current one does.
- The reset button dims while `Runs: priority`, because a priority macro has no
  `castsequence` for it to affect; the setting is still remembered for when you
  switch back.

## 1.0.3.5

- **The Maker can run its steps as a sequence instead of a priority list.**
  `Runs: priority` is what it always did - each press tries every step and casts
  the first that works. `Runs: sequence` writes one
  `/castsequence reset=target/10 a, b, c`, so the client casts one spell per
  press and keeps its place, the way a GSE sequence steps. The toggle sits next to
  `Build macro`, and the steps stay where they are when you switch.
- Sequence mode takes spells only: a macro step is named in the count's red
  tooltip rather than dropped from the body without a word.

## 1.0.3.4

- `/mvpro diag` now prints a `window skin` line naming each template the client
  provided (`PortraitFrameTemplate`, `LargeSideTabButtonTemplate`,
  `BackdropTemplate`, `UIPanelButtonTemplate`) as `yes`, `fallback` or
  `not-built`, so a screenshot of the report shows which look is drawing.

## 1.0.3.3

- **Every page and pane now uses the window's panel styling**, so the list, the
  macro text, the Maker's sequence and the Sheet's slots all sit on the same dark
  cards with the gold trim instead of flat grey boxes.

## 1.0.3.2

- **The window now looks like the client's own windows.** It uses the game's
  portrait frame and title bar, with the addon's icon as the portrait, and the
  buttons carry the same gold trim and pressed art as the rest of the interface.
- **Pages are chosen from icon tabs down the right edge**, each with its name in a
  tooltip, instead of a row of text tabs above the content. The accent colour is
  the client's gold rather than purple.

## 1.0.3.1

- **The Maker tab no longer treats a click as an error.** Clicking in the sequence
  area with nothing on the cursor leaves the status line alone, and clicking the
  drop bar says what to do instead of turning red.
- **With no macros yet, the Maker tab offers a Make a macro button** that opens the
  Editor tab on an empty macro, instead of pointing at a tab with nothing to press.
- **The sequence row says what a step can do:** `x` removes it, dragging a row moves
  it, and the Build button's tooltip explains that rebuilding updates the same
  macro, so a bar button already there keeps working.
- **An empty sequence reads 0 / 255**, not the 12 characters of the `#showtooltip`
  header, and the panel's overlapping hint text is gone.

## 1.0.3

- **A new Maker tab builds one macro out of a list.** Drop a spell from your
  spellbook onto it, or add one of your own macros, and put the steps in the
  order they should run: one bar button then runs the whole sequence.
- **Drag a step to move it, click its `x` to remove it.** The step under the
  cursor is where the dragged one goes, and the icon row offers the icons your
  steps already carry, plus the default question mark.
- **The maker shows the macro text and its character count as you build it.** A
  sequence longer than the client's 255 characters is refused with the count
  instead of being cut short, and changing the order updates the same macro, so a
  button already on your bar follows it.
- **A sequence cannot include the macro it builds.** The maker's own macro is in
  your macro list, so it could be added to its own sequence; that is now refused
  with the reason on the row, instead of building a macro that doubles in size
  every time.
- **Renaming the maker renames its macro.** Changing the name and building again
  used to make a second macro and leave the first one behind, with the old bar
  button still pointing at it; the same macro is renamed now, so one button and
  one macro stay in step.
- **A name shared by an account and a character macro is no longer guessed at.**
  Each step remembers which of the two you added, and if the maker cannot tell
  them apart it says so instead of quietly composing the other macro's lines.
- **A step can choose who its spell lands on.** The step card's `TARGET` row -
  `target`, `mouseover`, `focus`, `player`, `cursor` and `none` - is written at the
  front of the same bracket as the conditions, target first:
  `[@cursor,harm]`. Both modes honour it. Clicking the lit target again clears it,
  back to your current target.
- **A step can carry conditions.** Each row's `cond` button opens eight toggles -
  `mod:shift`, `mod:ctrl`, `mod:alt`, `nomod`, `harm`, `help`, `exists` and
  `combat` - written in the order they are listed. Priority writes
  `/cast [mod:shift,harm] Frostbolt`; sequence puts the bracket on that spell's own
  entry. Pairs the client could never satisfy, such as `nomod` beside a modifier
  or `harm` beside `help`, are dimmed and refused with the pair named, and a step
  saved with one is reported and left out of the macro rather than sitting there
  dead.
- **The steps can run as a sequence instead of a priority list.** `Runs:` next to
  the steps switches between one `/cast` per step, the way it always worked, and a
  single `/castsequence` the client steps through one press at a time. Sequence
  mode takes spells only and names a macro step it cannot use.
- **The sequence's reset is yours to build.** Three toggles - `target`, `combat`
  and a seconds field from 1 to 60 - combine in any order, so `reset=target/10`
  and `reset=target/combat/25` are both reachable; all three off writes a
  `castsequence` with no reset clause, and every tooltip says what will be written.
- **A sequence travels as one line.** `Share` puts the whole maker in a box as
  text - the name, the mode, the reset choices and every step with its target,
  conditions and scope - and `Copy` selects it for Ctrl+C. `Load` validates a line
  before writing it and refuses the whole thing with the step and field named if
  one step is bad, so nothing is half-imported; names are escaped, so a spell
  containing `|`, `:`, `,`, `@`, `*`, `#` or `+` survives the round trip. When the
  maker already holds steps, the first press asks `Replace?` and says how many
  would go, and a line that needs macros this character does not have names them
  and counts the rest.
- **The window looks like the client's own windows.** It uses the game's portrait
  frame and title bar with the addon's icon as the portrait, the buttons carry the
  client's gold trim and pressed art, every page sits on the same dark card, and
  pages are chosen from icon tabs down the right edge instead of a row of text
  tabs.
- **The Maker tab says what a step can do and what to do with an empty sequence.**
  `x` removes a step and dragging a row moves it, an empty sequence reads `0 / 255`,
  a click with nothing on the cursor is no longer reported as an error, and with no
  macros yet a **Make a macro** button opens the editor on an empty one.
- **The error log names the addon that broke, and repeats take one slot.** Errors
  raised by another addon are listed under their own heading, tagged
  `(not this addon)`, instead of being reported as this addon's; the same error
  happening again folds into one entry that counts the repeats and shows when it
  was last seen, and the header totals every sighting. `/mvpro diag` also names
  each window template the client provided as `yes`, `fallback` or `not-built`.

## 1.0.2

- **The version the addon reports is the version you installed.** The line in
  chat on login, and the version `/mvpro selftest` prints, now match the number
  in the archive's name. They used to say 1.0.0 whichever build was loaded, so a
  bug report could not be tied to the file it came from.
- **Nothing else changed** — same commands, same window, same behaviour. The
  release script now writes the `.toc` version, the version the addon prints and
  the build stamp together, so they cannot drift apart again.

## 1.0.1

- **The error log gets its own window.** `/mvpro errors` assembles the log as one
  plain-text block — the build line, both counts, then each entry with its time,
  message and traceback — and hands it to a small read-only window instead of
  printing it line by line into the chat frame, where a long traceback runs out
  of room. Chat is only the fallback for the case where that window cannot be
  built.
- **Copy takes the whole log at once.** It fills the window's text with the same
  block and selects all of it, so there is no dragging a selection across a
  traceback to build a report by hand.
- **Clear log** empties both stored logs and the entries still waiting to be
  saved, then rebuilds the window from the empty log and says so in chat.
- **Errors from load are caught too.** Anything raised while the addon is still
  loading goes into the same stores rather than being lost before the first
  frame, and errors whose traceback names no addon path are kept in a separate
  list so they are not mixed in with the addon's own.
- **`/mvpro diag`** prints one block you can paste into a report: build stamp,
  client build, which drag events the client offers, the minimap size, the
  detected account/character split, and how many drags each path has handled
  since you logged in.
- **Undo on the Sheet tab.** Before a slot is cleared or a macro is moved
  between slots, the tab takes a plain copy of the layout; **Undo** writes that
  copy back, saves it and rebuilds the slots from it. One step at a time — once
  it is used there is nothing to undo until the next change.
- **Dragging** now runs through both ways the client reports a drag, rather than
  the one it used before.
- **Minimap button.** Its position is a saved angle around the minimap, and a
  drag writes a new angle back, so nothing about where it sits is hard-coded;
  `/mvpro minimap` hides or shows the button and saves that choice as well.
- **Forever only.** The `.toc` now declares just Forever's interface, so the
  addon list no longer claims support for clients it was never tested on.

## 1.0.0

### Added

- **My macros** — every account-wide and character macro in one searchable list,
  tagged with the scope it really lives in, with the full body shown for the
  selected macro.
- **Inject, Edit, Duplicate, Macro UI** actions on the selected macro: pick it up
  for an action button, edit it in place, copy it, or open the client's macro frame.
- **Tools** — 12 entries that drive the client's own debug tools: `/fstack`
  (with and without hidden frames), `/etrace`, build info, `/api`, the macro
  window, `/reload`, script errors on and off, the taint log, and a mouseover
  frame inspector.
- **Library** — 26 ready-made macros across Targeting, Utility and Development,
  each with its body visible before you create it, plus Create and Create & pick
  up, and a toggle for account-wide or character scope.
- **Editor** — plain-text macro editing with the client's real limits applied
  (255-character bodies, 16-character names).
- **Sheet** — a list of every macro beside 36 icon slots: drag one from the list
  onto a slot, drag one slot onto another to swap the two, and right-click a slot to
  clear.
  Slots remember their macro by name and scope rather than by slot number, so the
  layout survives macros being created or deleted; a slot whose macro is gone
  stays visible with a red border. The layout is saved to `MacroVaultProDB` as
  you change it, and **Save layout** writes it again on demand. **Undo** takes
  back the last clear or move, once.
- **Slot detection** — account and character limits are read from the client
  (`MAX_*` globals, then `Constants`, then defaults), and every macro the addon
  creates records the exact scope of its own slot.
- **`/mvpro selftest`** — prints the client build, the detected slot split, your
  usage, and confirms the account/character boundary with one temporary macro per
  scope, deleted immediately. Run it out of combat.
- **`/mvpro diag`** — prints one pasteable block for a bug report: the addon's
  build stamp, the client build, whether the client exposes `RegisterForDrag`,
  `IsMouseButtonDown` and `GetMouseFocus`, the minimap size and shape, the
  detected slot split, and how many drags each drag path has started since you
  logged in — so the report says exactly which path works.
- **`/mvpro errors`** — opens the log in a small read-only window instead of
  dumping it into chat: every Lua error raised in the addon's own files,
  including ones thrown while the addon is still loading, each with its
  timestamp, message and traceback. **Copy** selects the whole log at once, and
  **Clear log** empties it. The last 20 are kept, plus up to 10 whose traceback
  carries no addon name (some clients report only short paths), and the list is
  saved in `MacroVaultProDB` so it survives a reload.
- **Minimap button** — the addon's icon sits by the minimap and opens the window.
  Drag it to walk it around the edge of the map, right-click to put it back where
  it started; where it sits is saved. `/mvpro minimap` hides or shows the button
  and remembers which you chose. Hand-rolled, so it adds no dependency.
- **Load confirmation** — one line in chat on login, so a fresh install reports
  that it loaded instead of looking inert until you type the command.
- **Saved window position** — position, last tab, default scope and the sheet
  layout persist in `MacroVaultProDB`; `/mvpro reset` forgets the position.

### Notes

- Opening the window only reads. It never creates or deletes a macro.
- No macros are created, edited or deleted in combat; the addon tells you and you
  can retry afterwards.
- No dependencies and no external libraries.
- If something misbehaves, `/mvpro errors` opens the log in a read-only window
  with a Copy button; the same entries are in
  `WTF/Account/<account>/SavedVariables/MacroVaultPro.lua` after a reload.
