# 100 player-facing improvements

Work in order by section. Each numbered item is a player-visible behavior or a usable recipe. The acceptance detail describes where to find it and what it must do.

All seven sections are implemented in MacroVaultPro 1.0.3.109. Library now contains 56 general recipes and 118 class presets across nine classes. The saved macros and drafts from earlier versions remain available through the same tabs.

## 1–12 | Import and share without losing work

1. Add **New draft** to Maker’s Share window so a pasted sequence can open in its own named draft.
2. Suggest a draft label from the share string and find a free suffix when the label is already taken.
3. Show the incoming sequence’s name and step count before either import action writes anything.
4. Show whether the pasted sequence uses Priority or Sequence mode.
5. Show the incoming spell and item counts so players can tell what a share contains.
6. List unresolved saved-macro references with their scopes before importing.
7. Refuse malformed shares without touching the open draft or creating an empty one.
8. Use **Replace current** as the explicit label for the old import path.
9. Put **Copy share** and **Paste to import** instructions next to the text field.
10. Add **Clear** so a failed paste can be replaced in one click.
11. Update the import preview as text changes and dismiss an old replacement confirmation.
12. Return to Maker with the new draft active and the original still available in Drafts.

## 13–22 | Edit the Maker tree from its steps

13. Open a step actions menu by right-clicking a tree node.
14. Move a step up one position from its menu.
15. Move a step down one position from its menu.
16. Duplicate a step immediately after the original.
17. Keep the target and conditions when duplicating a spell or item.
18. Provide a one-click shortcut from the menu to Conditions.
19. Add **Reset targeting** to restore default target and clear conditions on that step.
20. Add **Insert after** to open the existing source picker at the right gap.
21. Add **Remove step** to the same menu, with one-step Undo.
22. Show why a menu action is unavailable at a boundary or when the tree is full.

## 23–32 | Make Sheet easier to organize

23. Add a Sheet layout menu with actions for the selected layout.
24. Show filled and available slot counts in it.
25. Show how many occupied slots reference unavailable macros.
26. Offer **First empty slot** for a selected macro so it can be placed without dragging.
27. Offer **Compact** to close gaps while keeping the macros in order.
28. Offer **Sort A–Z** to arrange macros by name while retaining their references.
29. Offer **Undo** for compacting and sorting in one operation.
30. Offer **Show unavailable** to make missing entries stand out in the grid.
31. Offer **Clear unavailable** with a counted confirmation and one-step Undo.
32. Keep menu operations on the active Shared or personal layout.

## 33–42 | Find the right macro faster

33. Add an **All macros** filter in My macros.
34. Add an **Account macros** filter.
35. Add a **Character macros** filter.
36. Show counts for the current search and scope.
37. Let players reset the filter and search in a single action from an empty state.
38. Remember the chosen scope while moving between tabs.
39. Add a toggle for sorting the saved list by name or by WoW slot.
40. Keep the selected macro visible when it’s still inside the new filtered results.
41. Reveal a macro opened from another tab even if the prior scope hides it.
42. Give the list more room for macro names by tightening the scope badge.

## 43–52 | Make Editor easier to write in

43. Add an Editor text actions menu.
44. Offer **Copy body** by selecting the entire macro text.
45. Offer **Select name** to edit the name without reaching across the window.
46. Offer **Add tooltip line** to insert a single `#showtooltip` when there isn’t one.
47. Offer **Trim blank edges** without changing internal line breaks.
48. Offer **Trim line endings** to reclaim surplus spaces while leaving indentation intact.
49. Offer **Add comment line** without replacing the body, where there is room.
50. Show free space alongside the current macro length.
51. Restore the previous body in one step after a text action.
52. Keep the caret or selection visible after each edit and retain the unsaved draft guard.

## 53–60 | Make the eight tabs quicker to reach

53. Add a window **Go to** panel that can open from the title band.
54. Open the same panel with `/mvpro go`.
55. Offer text search across all eight tab names.
56. Match terms such as “presets,” “drafts,” “grid,” and “settings.”
57. Let Enter open the first match from the search field.
58. Include the tab’s established action icon on each result.
59. Show the current tab in the results and return focus safely when closing.
60. Open a tab directly with the mouse or give a clear empty state if no name matches.

## 61–100 | Add 40 ready-to-use Library recipes

Every new recipe has an action icon, a copyable macro body, and a description of when to use it. Class recipes report required spells through the existing spellbook check. Recipes requiring a saved gear set or an edited name say so before creation.

61. Clear Focus on demand.
62. Focus a living hostile mouseover or target.
63. Focus a living friendly mouseover or target.
64. Focus your current target’s target.
65. Assist a friendly focus.
66. Assist the first named party slot without manually targeting it.
67. Retarget your living last enemy.
68. Pick the nearest living hostile when you have no valid enemy target.
69. Pick the nearest living ally if your target isn’t a living friend.
70. Clear target and stop auto-attacking.
71. Cancel your cast only when holding Shift.
72. Start attacking a living hostile and acquire one if needed.
73. Stop auto-attacking without clearing the target.
74. Set Star on your current target.
75. Set Cross on your current target.
76. Set Square on your current target.
77. Set Moon on your current target.
78. Set Triangle on your current target.
79. Send a party-ready message using `/p`.
80. Check in with your raid channel using `/raid`.
81. Ask your guild for a group using `/g`.
82. Ask a nearby player to pause using `/s`.
83. Announce an imminent pull in party chat.
84. Open the client’s raid lockout information.
85. Use an on-use effect from the equipped gloves slot.
86. Use the bottom equipped trinket.
87. Choose top or bottom trinket with Shift.
88. Use your Hearthstone.
89. Use your fishing pole’s equipment set command as an editable template.
90. Dismount only while holding Shift.
91. Druid Mouseover Healing Touch.
92. Hunter Pet Recall.
93. Mage Mouseover Scorch.
94. Paladin Mouseover Purify.
95. Priest emergency Psychic Scream that cancels a cast first.
96. Rogue Mouseover Cheap Shot while in Stealth.
97. Shaman Mouseover Lightning Bolt.
98. Warlock Health Funnel that keeps an active channel running on repeat presses.
99. Warrior Mouseover Mocking Blow.
100. Warrior Focus Disarm with Shift and mouseover fallback.

## Demo

- Open Share in Maker and paste a sequence with a saved-macro reference. Check the preview, then use **New draft** and reopen the previous draft.
- Right-click a Maker step, duplicate it, remove the copy, and restore it from the Undo icon beside Drafts.
- Open Sheet’s **Layout actions**. With test slots, try sorting, compaction, and Undo.
- Filter My macros to **Character**, switch to slot order, and reset the filters.
- In Editor, add a tooltip line with **Text actions**, then undo it.
- Run `/mvpro go`, search for “grid,” and press Enter to open Sheet.
- Open Library and search for **Trinket Choice** under Utility or one of the new class presets under My class.
