# Maker drafts and Sheet setup

Players can keep separate builds on each character, reuse a shared Sheet as a starting point, and recover a built macro after the client renumbers its slot. This delivery uses the existing Maker tree, Conditions inspector, Sheet grid, and Pickup grid in WoW Forever.

## Requirements and acceptance

| Workflow | Interaction and result | Acceptance |
| --- | --- | --- |
| Open drafts | The **Drafts** action in Maker opens a list with the shared workbench first. The active row shows **Open** and its step count. Hovering the action gives the active draft name. | An existing install opens the shared workbench with its steps, conditions, and built output. Drafts stay accessible with an empty tree or a full one. |
| Create and switch | **New** opens a blank tree. Clicking a listed draft opens it and saves the previous tree. The selected draft resumes on the same character after reload. | Two drafts retain independent steps, scope, icon, run mode, and reset settings. A second character opens the shared workbench by default and sees its own list of drafts. |
| Duplicate and rename | **Duplicate** copies the active tree and settings. **Rename** edits the draft label. The macro name stays editable under the tree. | A duplicate starts with no built output. Editing its condition or reset leaves the source unchanged. Renaming an original retains its built output and steps. Empty or duplicate labels leave the active draft as-is. |
| Remove a draft | **Remove** asks for a second click. Closing the chooser or choosing a different operation clears the prompt. Removal returns to the shared workbench. | The named draft disappears from the chooser. Its native macro and any existing action-bar reference remain available. |
| Copy the shared layout | An empty **This character** Sheet with saved Shared slots shows **Copy Shared**. The copy preserves slot numbers and skips unavailable macros. | A populated personal layout is protected from a copy. Both layouts remain independently editable. **Undo** on the personal layout reverses the copy in one click. |
| Recover a built macro | Maker first checks the recorded slot. If that slot changed, Maker looks for a unique match of the saved output name, scope, icon, and normalized body. | Unchanged drafts pick up the relocated macro. Changed drafts require a rebuild and edit the verified macro in its current slot. Creation or renaming onto another macro's name in the same scope is blocked. |

## Persistence and UI behavior

- The account database retains the existing workbench in `MacroVaultProDB.maker`. Named drafts and the active draft key are stored in `MacroVaultProCharacterDB`. A character can keep up to 24 named drafts with labels up to 48 bytes.
- Each draft snapshot uses Maker's existing step and reset normalization. The snapshot for a duplicate includes the recipe settings and omits the output slot and fingerprint. The current share string stays compatible.
- The draft chooser uses the Atlas list and Aurora skill actions. Switching drafts resets the tree scroll, active insert gap, Conditions selection, and transient Maker Undo state. Click and drag still add the same actions to the currently open tree.
- Copy Shared writes only the personal layout. Existing slot references are resolved against the character's available macros by name and scope. One in-session Undo snapshot covers the whole copy.
- Output verification continues to use the client macro scope and normalized body so terminal line breaks and a new slot number can be handled safely. Existing combat checks and the 255-character macro limit apply to all builds.

## Demo in WoW Forever

Use a character out of combat and two distinct test draft labels. The main demo can be run without creating a WoW macro.

1. Open `/mvpro maker` and inspect the shared workbench. Open **Drafts**, create **Practice**, and confirm the tree starts empty. Drag a learned spell into a gap, select it, and apply a condition.
2. Duplicate **Practice** as **Practice Variant**. Change its condition, open the original, and verify the original condition is still selected when you open its step. Reload the UI and confirm the original draft returns. On a second character, verify **Practice** is absent and the shared workbench is available.
3. Open **Practice Variant**, rename it, and click **Remove** once. Close and reopen the chooser to verify the prompt reset. Confirm removal and verify that the shared workbench reopens.
4. On Sheet, use a Shared layout with test entries in specific positions. In an empty **This character** layout, choose **Copy Shared**. Check the positions, use **Undo**, and check that the shared entries are still present. Leave both layouts in their original state.
5. For the native-output pass, use dedicated test macros in spare slots. Build **Practice** with a unique native name and place it in an empty action-bar slot. Trigger a slot change with temporary macros and confirm the target slot changed in My macros. Verify that **Pick up** resolves the relocated macro, that editing a step asks for a rebuild, and that rebuilding keeps a single native macro with the chosen name. Restore the test action-bar slot and remove only the disposable test records.
6. Open each of the eight tabs. Check that the Drafts chooser and Copy Shared control clear their neighbors, the Maker tree and Conditions panel still select and accept drag input, and the pickup grid still works with the mouse and Gamepad UI.

## Verification

Run `node tests/maker/check.js`, `node tests/maker/layout.js`, and `node tests/onebuttonpad/check.js`. Render the eight views with the existing Aurora Atlas verifier. Run release preflight, package the exact source tree, and compare every installed file with the archive. Record live results separately in the in-game checklist.
