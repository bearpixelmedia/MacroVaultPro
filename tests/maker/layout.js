const fs = require("fs");
const path = require("path");
const { lua, lauxlib, lualib, to_luastring, to_jsstring } = require("fengari");

// Runs Core.lua and UI.lua against recording frame stubs and asserts the maker
// card and the share card geometry. No client and no screenshot: every check
// reads the anchors the UI actually sets, so a layout change that clips or
// overlaps a control fails here instead of in game. Run from the repo root with
// `bun run test:maker`; check.js covers the maker logic, this file the layout.
const root = path.resolve(__dirname, "..", "..");
const corePath = path.join(root, "MacroVaultPro", "Core.lua");
const libraryPath = path.join(root, "MacroVaultPro", "Library.lua");
const presetsPath = path.join(root, "MacroVaultPro", "ClassPresets.lua");
const skinPath = path.join(root, "MacroVaultPro", "Skin.lua");
const uiPath = path.join(root, "MacroVaultPro", "UI.lua");

const stubs = `
UIParent = {}
SlashCmdList = {}
UISpecialFrames = {}
DEFAULT_CHAT_FRAME = { AddMessage = function() end }
GameTooltip = {
  SetOwner = function() end, SetText = function() end, AddLine = function() end,
  Show = function() end, Hide = function() end, ClearLines = function() end,
}
tinsert = table.insert
unpack = table.unpack

REGIONS = {}
local function region(kind, name, parent)
  local r = { kind = kind, name = name, parent = parent, points = {}, scripts = {}, width = 0, height = 0, shown = true }
  REGIONS[#REGIONS + 1] = r

  function r:SetPoint(point, rel, relPoint, x, y)
    if type(rel) == "number" then rel, relPoint, x, y = nil, nil, rel, relPoint end
    r.points[#r.points + 1] = {
      point = point, rel = rel or r.parent, relPoint = relPoint or point,
      x = x or 0, y = y or 0,
    }
  end
  function r:SetAllPoints() end
  function r:SetSize(w, h) r.width, r.height = w or 0, h or 0 end
  function r:SetWidth(w) r.width = w or 0 end
  function r:SetHeight(h) r.height = h or 0 end
  function r:GetWidth() return r.width end
  function r:GetHeight() return r.height end
  function r:GetParent() return r.parent end
  function r:SetParent(parent) r.parent = parent end
  function r:GetScale() return r.scale or 1 end
  function r:SetScale(scale) r.scale = scale end
  function r:GetName() return r.name end
  function r:SetName(n) r.name = n end
  function r:GetObjectType() return r.kind end
  function r:IsShown() return r.shown end
  function r:IsVisible() return r.shown end
  function r:Show() r.shown = true end
  function r:Hide()
    if not r.shown then return end
    r.shown = false
    if r.scripts.OnHide then r.scripts.OnHide(r) end
  end
  function r:SetScript(key, fn) r.scripts[key] = fn end
  function r:RegisterForClicks(...) r.clickButtons = { ... } end
  function r:RegisterForDrag(...) r.dragButtons = { ... } end
  function r:SetEnabled(enabled) r.enabled = enabled end
  function r:SetHitRectInsets(...) r.hitInsets = { ... } end
  function r:GetScript(key) return r.scripts[key] end
  function r:HookScript(key, fn)
    local previous = self.scripts[key]
    self.scripts[key] = function(...)
      if previous then previous(...) end
      fn(...)
    end
  end
  function r:CreateTexture() return region("Texture", nil, r) end
  function r:SetTexture(file) r.texture = file end
  function r:SetColorTexture(...) r.color = { ... } end
  function r:GetTexture() return r.texture end
  function r:CreateFontString() return region("FontString", nil, r) end
  function r:SetText(text) r.text = text end
  function r:GetText() return r.text end
  function r:SetChecked(value) r.checked = value == true end
  function r:GetChecked() return r.checked end
  -- MakeButton redefines SetLabel itself, so the stub records the label where
  -- that closure puts it: the button's own label FontString.
  function r:GetLabel()
    if r.label and r.label.GetText then return r.label:GetText() end
    return nil
  end
  function r:SetFont(_, size) r.fontSize = size end
  -- One line of a string is its font size plus its leading; enough for a layout
  -- check, and it keeps the share status measurement stable.
  function r:GetStringHeight() return (r.fontSize or 12) + 4 end
  function r:GetStringWidth() return #tostring(r.text or "") * ((r.fontSize or 12) * 0.52) end
  function r:SetScrollChild(child) r.scrollChild = child end
  function r:GetVerticalScroll() return r.scrollOffset or 0 end
  function r:SetVerticalScroll(offset) r.scrollOffset = offset end
  function r:GetFrameLevel() return r.frameLevel or 1 end
  function r:SetFrameLevel(level) r.frameLevel = level end
  function r:SetFrameStrata(strata) r.frameStrata = strata end
  -- Methods the stubs do not spell out fall back to a no-op, the way the
  -- client's frames still answer every Set/Get. A lowercase name is data,
  -- not a method: a frame asked for a field it never set has to see nil,
  -- or a row with no item looks like it carries a function.
  return setmetatable(r, {
    __index = function(t, key)
      if key == "TitleContainer" or key == "TitleText" or key == "PortraitContainer" or key == "CloseButton" then return nil end
      if type(key) ~= "string" or not key:match("^%u") then return nil end
      local noop = function() end
      t[key] = noop
      return noop
    end,
  })
end
function CreateFrame(kind, name, parent) return region(kind or "Frame", name, parent) end
`;

const tests = `
local MV = MacroVaultPro
local NL = string.char(10)
local log = {}
local function check(name, cond, extra)
  log[#log + 1] = (cond and "PASS " or "FAIL ") .. name .. (extra ~= nil and ("  [" .. tostring(extra) .. "]") or "")
  if not cond then FAILED = true end
end

MacroVaultProDB = {}
MV.maker = nil
function MV:GetMacros() return {} end

local UI = MV.UI
local builtPanel, panelErr = pcall(function() UI:BuildMakerPanel(CreateFrame("Frame", nil, UIParent)) end)
check("the maker panel builds against the stubs", builtPanel, tostring(panelErr))

if builtPanel then
  local target = UI.makerTargetButtons.mouseover
  local ring = target.actionRing
  local rim = {}
  for _, region in ipairs(REGIONS) do
    if region.parent == ring and (region.width == 2 or region.height == 2) then
      rim[#rim + 1] = region
    end
  end
  check("a draggable glyph has a visible four-sided action border",
    ring:IsShown() and #rim == 4 and target.actionIcon:GetTexture() == MV.Skin.Glyph("move"))
  target:SetActive(true)
  local active = #rim == 4
  for _, edge in ipairs(rim) do
    active = active and edge.color[1] == MV.Skin.colors.accent[1] and edge.color[4] == 1
  end
  check("selection paints all four sides of the draggable glyph teal", active)
  target:SetActive(false)
end

local card = UI.makerCondPopup
check("the condition card allows three columns of readable toggles",
  card ~= nil and card.width == 344 and card.height == 279,
  card and (card.width .. "x" .. card.height) or "no card")

if builtPanel and card then
  -- The six targets, grouped by the line they landed on.
  local rows, rowCount, targets = {}, 0, 0
  for _, entry in ipairs(MV.MAKER_TARGETS) do
    local button = UI.makerTargetButtons[entry.token]
    local point = button.points[1]
    targets = targets + 1
    local row = rows[point.y]
    if not row then
      row = { count = 0, left = 330, right = 0 }
      rows[point.y] = row
      rowCount = rowCount + 1
    end
    row.count = row.count + 1
    row.left = math.min(row.left, point.x)
    row.right = math.max(row.right, point.x + button.width)
  end

  local ys = {}
  for y in pairs(rows) do ys[#ys + 1] = y end
  table.sort(ys, function(a, b) return a > b end)

  check("six targets are on the card", targets == 6, targets)
  check("the targets sit on two lines", rowCount == 2, rowCount)
  check("three targets appear on each line",
    rowCount == 2 and rows[ys[1]].count == 3 and rows[ys[2]].count == 3,
    rowCount == 2 and (rows[ys[1]].count .. "/" .. rows[ys[2]].count) or "rows")
  check("the target choices have at least four units between rows",
    rowCount == 2 and ys[1] - ys[2] >= UI.makerTargetButtons.target.height + 4,
    rowCount == 2 and (ys[1] - ys[2]) or "rows")
  check("the target rows keep a usable margin inside the inspector",
    rowCount == 2 and rows[ys[1]].left >= 6 and rows[ys[2]].left >= 6
      and rows[ys[1]].right <= card.width - 6 and rows[ys[2]].right <= card.width - 6,
    rowCount == 2 and (rows[ys[1]].right .. " / " .. rows[ys[2]].right) or "rows")

  if rowCount == 2 then
    local firstRow, secondRow = {}, {}
    for _, entry in ipairs(MV.MAKER_TARGETS) do
      local point = UI.makerTargetButtons[entry.token].points[1]
      local list = (point.y == ys[1]) and firstRow or secondRow
      list[#list + 1] = entry.token
    end
    check("the first line is target, mouseover, focus",
      table.concat(firstRow, ",") == "target,mouseover,focus", table.concat(firstRow, ","))
    check("the second line is player, cursor, none",
      table.concat(secondRow, ",") == "player,cursor,none", table.concat(secondRow, ","))
  end

  local firstCond = UI.makerCondButtons[MV.MAKER_CONDITIONS[1].token]
  local condLabel = firstCond.points[1].rel
  local labelPoint = condLabel.points[1]
  check("conditions begin below the always-visible target choices",
    rowCount == 2 and labelPoint.y < ys[2] - UI.makerTargetButtons.target.height
      and UI.makerTargetButtons.target:GetParent() == card, labelPoint.y)

  local conditions, lowestBottom, highestTop = 0, 0, -math.huge
  for _, entry in ipairs(MV.MAKER_CONDITIONS) do
    local button = UI.makerCondButtons[entry.token]
    local point = button.points[1]
    local top = labelPoint.y + point.y
    conditions = conditions + 1
    highestTop = math.max(highestTop, top)
    lowestBottom = math.min(lowestBottom, top - button.height)
  end
  check("all nine conditions are on the card", conditions == 9 and UI.makerCondButtons.nodead ~= nil, conditions)
  check("Harm and Alive lead the condition choices",
    UI.makerCondButtons.harm.points[1].x == 0 and UI.makerCondButtons.harm.points[1].y == UI.makerCondButtons.nodead.points[1].y
      and UI.makerCondButtons.nodead.points[1].x > UI.makerCondButtons.harm.points[1].x
      and highestTop == labelPoint.y + UI.makerCondButtons.harm.points[1].y)
  check("the last condition row keeps 8 below it inside the card",
    card.height + lowestBottom >= 8, card.height + lowestBottom)

  -- The share card: the status line is the one piece that sits between the box
  -- above it and the buttons below it.
  local share = UI:BuildMakerShare()
  check("the share card reserves room for import preview", share.width == 530 and share.height == 306,
    share.width .. "x" .. share.height)

  local status = UI.makerShareStatus
  local statusPoint = status.points[1]
  local bottomButtonHeight = 0
  for _, regionFrame in ipairs(REGIONS) do
    local point = regionFrame.points[1]
    if regionFrame.parent == share and regionFrame.kind == "Button"
      and point and point.y == 8 and regionFrame.height > 0 then
      bottomButtonHeight = math.max(bottomButtonHeight, regionFrame.height)
    end
  end

  local boxBottom
  for _, point in ipairs(UI.makerShareBox.points) do
    if point.point == "BOTTOMRIGHT" then boxBottom = point.y end
  end

  check("the share card's bottom buttons are 24 tall", bottomButtonHeight == 24, bottomButtonHeight)

  local faces = {}
  for _, regionFrame in ipairs(REGIONS) do
    if regionFrame.parent == share and regionFrame.kind == "Button" then
      faces[#faces + 1] = tostring(regionFrame:GetLabel())
    end
  end
  table.sort(faces)
  check("the share card offers separate new draft and replacement actions",
    table.concat(faces, ", ") == "Clear, Close, Copy share, New draft, Replace current", table.concat(faces, ", "))
  check("the status line clears the buttons below it",
    statusPoint.y >= 8 + bottomButtonHeight + 8,
    statusPoint.y .. " vs buttons top " .. (8 + bottomButtonHeight))
  check("two status lines fit between the buttons and the box",
    boxBottom ~= nil and statusPoint.y + 2 * status:GetStringHeight() <= boxBottom,
    boxBottom and (statusPoint.y + 2 * status:GetStringHeight()) or "no box bottom")
  check("the status line spans the box and stays inside the card",
    status.width == share.width - 24 and statusPoint.x + status.width <= share.width - 12,
    status.width .. " in " .. share.width)

  -- Whatever LoadMakerShare writes has to fit the strip between the box and the
  -- buttons, including the message that lists macros the character does not
  -- have: a twelve-step paste with sixteen-character names is the widest text
  -- that path can produce.
  local crafted = { "MVPSEQ1", "N", "priority", "none" }
  for i = 1, MV.MAKER_MAX_STEPS do
    crafted[#crafted + 1] = "m:" .. string.rep("M", MV.MAX_NAME - 2) .. ("%02d"):format(i)
  end
  crafted = table.concat(crafted, "|")

  -- Characters per line, budgeted at a wide glyph instead of the 5.2px that
  -- the average character gives at this font size: a capital or a digit runs to
  -- about 0.7em, so this over-counts lines rather than trusting font metrics.
  local wrapWidth = status.width > 0 and status.width or 1
  local charsPerLine = math.max(1, math.floor(wrapWidth / ((status.fontSize or 10) * 0.7)))

  local function statusReport()
    local text = UI.makerShareStatus.text or ""
    return math.max(1, math.ceil(#text / charsPerLine)), text
  end

  UI.makerShareBox:SetText("MVPSEQ1|nope")
  UI:LoadMakerShare()
  local refusalLines, refusalText = statusReport()
  check("the refusal status says what is wrong, exactly",
    refusalText == "'nil' is not a mode - expected priority or sequence",
    refusalText .. " (" .. #refusalText .. " chars)")

  MV:ClearMakerSteps()
  UI.makerShareBox:SetText(crafted)
  UI:LoadMakerShare()
  local loadedLines, loadedText = statusReport()

  -- Measuring the widest text says nothing about what it says: the count, the
  -- cap and the remainder have to be right too, so the whole message is spelled
  -- out and compared exactly.
  local function wideName(i)
    return string.rep("M", MV.MAX_NAME - 2) .. ("%02d"):format(i)
  end
  local expectedLoaded = ("Loaded %d steps. %d macros missing: %s, %s, %s and %d more.")
    :format(MV.MAKER_MAX_STEPS, MV.MAKER_MAX_STEPS,
      wideName(1), wideName(2), wideName(3), MV.MAKER_MAX_STEPS - 3)
  check("the longest share status says Loaded 12 steps. 12 macros missing: with three names and 9 more",
    loadedText == expectedLoaded, loadedText)

  -- Same string again, now that the maker holds steps: the Replace? question.
  UI:LoadMakerShare()
  local replaceLines, replaceText = statusReport()
  local expectedReplace = ("This replaces your %d steps. Press Replace? to go ahead, or Close to keep them.")
    :format(MV.MAKER_MAX_STEPS)
  check("the Replace status asks for the same count, exactly",
    replaceText == expectedReplace,
    replaceText .. " (" .. #replaceText .. " chars)")
  check("the Load button asks Replace? while a paste is pending",
    UI.makerShareLoad:GetLabel() == "Replace?", tostring(UI.makerShareLoad:GetLabel()))

  -- The twelve-missing paste is the widest text this path makes, but the count
  -- it prints has to agree with its own noun, and the singular case is the one
  -- that reads "1 macros" if nobody looks. One step, one name, one missing
  -- macro: it has to fit the strip too.
  MV:ClearMakerSteps()
  UI.makerShareBox:SetText(table.concat({
    "MVPSEQ1", "N", "priority", "none",
    "m:" .. string.rep("M", MV.MAX_NAME - 2) .. "01",
  }, "|"))
  UI:LoadMakerShare()
  local oneLines, oneText = statusReport()
  check('a one-missing status reads "Loaded 1 step. 1 macro missing"',
    oneText:find("Loaded 1 step. 1 macro missing: ", 1, true) ~= nil
      and oneText:find("steps", 1, true) == nil
      and oneText:find("macros missing", 1, true) == nil, oneText)
  check('the one-missing status fits between the box and the buttons',
    statusPoint.y + oneLines * status:GetStringHeight() <= boxBottom,
    oneLines .. " lines, needs " .. (oneLines * status:GetStringHeight())
      .. " of " .. (boxBottom - statusPoint.y) .. " at " .. charsPerLine
      .. " chars/line: " .. oneText)

  -- ShareMaker and CopyMakerShare print counts the harness never read, and the
  -- hint above the box has to stop before the box starts.
  local maker = MV:GetMaker()
  UI:ShareMaker()
  local shareStatus = UI.makerShareStatus.text or ""
  local shareSteps = #maker.steps
  local expectedShare = ("%d %s, %d characters - selected, press Ctrl+C."):format(
    shareSteps, shareSteps == 1 and "step" or "steps", #(UI.makerShareBox.text or ""))
  check("the ShareMaker status names the step and character counts, exactly",
    shareStatus == expectedShare, shareStatus .. " (" .. #shareStatus .. " chars)")

  UI:CopyMakerShare()
  local copyStatus = UI.makerShareStatus.text or ""
  local expectedCopy = ("%d characters - press Ctrl+C to copy.")
    :format(#(UI.makerShareBox.text or ""))
  check("the Copy status names the character count, exactly",
    copyStatus == expectedCopy, copyStatus .. " (" .. #copyStatus .. " chars)")
  check("the replacement button resets after Copy",
    UI.makerShareLoad:GetLabel() == "Replace current", tostring(UI.makerShareLoad:GetLabel()))

  local hint
  for _, regionFrame in ipairs(REGIONS) do
    if regionFrame.parent == share and regionFrame.kind == "FontString"
      and tostring(regionFrame.text or ""):find("Copy share selects", 1, true) == 1 then
      hint = regionFrame
    end
  end
  local hintText = hint and tostring(hint.text or "") or ""
  local hintLines = math.max(1, math.ceil(#hintText / charsPerLine))
  local hintHeight = hintLines * (hint and hint:GetStringHeight() or 0)
  local hintTop = hint and hint.points[1] and hint.points[1].y or 0
  local boxTopY
  for _, point in ipairs(UI.makerShareBox.points) do
    if point.point == "TOPLEFT" then boxTopY = point.y end
  end
  -- y grows downward, so the hint clears the box when its bottom sits above
  -- the box's top: a positive gap is real space between them.
  local hintGap = boxTopY and ((hintTop - hintHeight) - boxTopY) or -1
  check("the share card's hint clears the edit box by at least 4",
    hint ~= nil and boxTopY ~= nil and hintGap >= 4,
    hintLines .. " lines, " .. hintHeight .. " tall from " .. hintTop
      .. ", box top " .. tostring(boxTopY) .. ", gap " .. hintGap
      .. " at " .. charsPerLine .. " chars/line: " .. hintText)

  -- Every other way ReadMakerString refuses a paste, driven through the real
  -- Load path. The maker is emptied first so no Replace? question takes over.
  local function refusalFor(text)
    MV:ClearMakerSteps()
    UI.makerShareBox:SetText(text)
    UI:LoadMakerShare()
    return UI.makerShareStatus.text or ""
  end

  local tooManySteps = { "MVPSEQ1", "N", "priority", "none" }
  for i = 1, MV.MAKER_MAX_STEPS + 1 do
    tooManySteps[#tooManySteps + 1] = "m:" .. wideName(i)
  end
  local oversized = string.rep("x", MV.MAKER_SHARE_MAX + 1)

  local refusals = {
    { "an empty box is named",
      "", "the box is empty - paste a sequence string first" },
    { "an oversized paste names both limits",
      oversized, ("that is %d characters - a sequence string is under %d"):format(
        #oversized, MV.MAKER_SHARE_MAX) },
    { "a foreign prefix names the expected one",
      "NOPE|N|priority|none", ("this is not a MacroVaultPro sequence - it should start with %s"):format(
        MV.MAKER_SHARE_PREFIX) },
    { "a cut escape names the damaged name",
      "MVPSEQ1|%2|priority|none", "the name is damaged - a % escape is cut short" },
    { "a missing reset section is named",
      "MVPSEQ1|N|priority", "the string has no reset section" },
    { "an unknown reset choice is named",
      "MVPSEQ1|N|priority|soon", ("'soon' is not a reset choice - expected target, combat, %d-%ds or none"):format(
        MV.SEQUENCE_RESET_SECONDS_MIN, MV.SEQUENCE_RESET_SECONDS_MAX) },
    { "too many steps names both counts",
      table.concat(tooManySteps, "|"), ("the string holds %d steps - the maker holds %d"):format(
        MV.MAKER_MAX_STEPS + 1, MV.MAKER_MAX_STEPS) },
    { "a step without a kind is named",
      "MVPSEQ1|N|priority|none|zzz", "step 1 needs a spell, macro, or item tag" },
  }
  for _, case in ipairs(refusals) do
    local got = refusalFor(case[2])
    check(case[1], got == case[3], got .. " (" .. #got .. " chars)")
  end

  local worstLines = math.max(refusalLines, loadedLines, replaceLines, oneLines)
  check("the longest share status fits between the box and the buttons",
    statusPoint.y + worstLines * status:GetStringHeight() <= boxBottom,
    worstLines .. " lines, needs " .. (worstLines * status:GetStringHeight())
      .. " of " .. (boxBottom - statusPoint.y) .. " at " .. charsPerLine
      .. " chars/line: " .. loadedText)

  -- The window's own bottom bar: every maker result is written there, not only
  -- the share card. Two messages run past one line (the mode toggle at 88 and
  -- the longest Load at 118), so the bar is measured with the panels above it.
  -- Library.lua is not part of this harness, so the two data tables the other
  -- panels read are stubbed; the maker and the status bar do not touch them.
  MV.TOOLS = MV.TOOLS or {
    { label = "Frame stack", cmd = "/fstack", icon = 1 },
  }
  MV.LIBRARY = MV.LIBRARY or {}
  local builtWindow, windowErr = pcall(function() UI:Build() end)
  check("the window builds against the stubs",
    builtWindow and UI.status ~= nil, tostring(windowErr))
  if not builtWindow then return table.concat(log, NL) .. NL .. "RESULT FAIL" end
  check("Welcome is the first tab on a normal first open",
    UI.activeTab == "welcome" and UI.tabs.welcome.points[1].point == "TOPLEFT"
      and UI.tabs.macros.points[1].rel == UI.tabs.welcome)

  local bar = UI.status
  local barPoint = (bar and bar.points[1]) or {}
  local barY = barPoint.y or 0
  local barLine = bar and bar:GetStringHeight() or 0
  local barChars = bar and math.max(1,
    math.floor(bar.width / ((bar.fontSize or 10) * 0.7))) or 1
  local panelBottom
  for _, point in ipairs(UI.panels.maker.points) do
    if point.point == "BOTTOMRIGHT" then panelBottom = point.y end
  end

  check("the status bar uses the bottom margin without covering the version footer",
    bar ~= nil and barPoint.point == "BOTTOMLEFT"
      and barPoint.x > 12 and bar.width >= UI.frame:GetWidth() * 0.8
      and barPoint.x + bar.width <= UI.frame:GetWidth() - 135,
    bar and (bar.width .. " at " .. tostring(barPoint.point) .. " "
      .. tostring(barPoint.x) .. "," .. tostring(barPoint.y)) or "no bar")
  check("two status lines clear the panels above them",
    panelBottom ~= nil and barPoint.y ~= nil
      and barY + 2 * barLine <= panelBottom - 4,
    "top " .. tostring(barY + 2 * barLine) .. " vs panel bottom "
      .. tostring(panelBottom) .. " at " .. barLine .. " per line")

  local function barText() return tostring(bar and bar.text or "") end
  local function expectBar(name, want)
    local got = barText()
    check(name, got == want, got .. " (" .. #got .. " chars)")
  end

  -- An empty cursor: the client reports nothing, so Core's reason is the text.
  GetCursorInfo = function() return nil end
  MV:ClearMakerSteps()
  UI:MakerTakeCursor()
  expectBar("the empty cursor line says what to drag",
    "Nothing is on the cursor. Drag a spell from the spellbook or an item from your bags.")
  GetCursorInfo = nil

  MV:AddMakerStep("spell", "Fireball", 135812)
  UI:ClearMaker()
  expectBar("Clear steps offers undo",
    "Sequence cleared. Use Undo clear to restore the steps.")
  UI:ClearMaker()
  check("Undo clear restores the step and icon",
    #MV:GetMaker().steps == 1 and MV:GetMaker().steps[1].icon == 135812)

  MV:GetMaker().scope = "char"
  UI:ToggleMakerScope()
  expectBar("the scope toggle names the account", "The built macro is account-wide.")
  UI:ToggleMakerScope()
  expectBar("the scope toggle names the character",
    "The built macro goes to this character.")

  MV:AddMakerStep("macro", "Heal", 1, 1, "account")
  UI:MakerRemoveStep(1)
  expectBar("removing a step names its position and the Undo control",
    "Removed step 1. Use Undo beside Drafts to restore it.")

  MV:AddMakerStep("macro", "Heal", 1, 1, "account")
  UI:ChooseMakerIcon(123)
  expectBar("choosing an icon says when it lands",
    "Icon chosen - Build macro applies it.")

  MV:ClearMakerSteps()
  MV:AddMakerStep("spell", "Flash Heal", 1)
  MV:GetMaker().mode = "priority"
  UI:ToggleMakerMode()
  expectBar("the mode toggle explains sequence mode word for word",
    "Sequence advances to the next spell or item after the current action succeeds.")
  MV:GetMaker().mode = "sequence"
  UI:ToggleMakerMode()
  expectBar("the mode toggle explains priority mode word for word",
    "Priority tries the steps in order. It accepts spells, items, and macros.")

  MV:ClearMakerSteps()
  UI:MakerAddMacro({ name = "Heal", icon = 1, scope = "account" })
  expectBar("adding a macro from the list names it and where it lands",
    "Added Heal to the end of the sequence.")

  MV:GetMaker().resets = { target = true }
  UI:ToggleMakerResetChoice("target")
  expectBar("the none reset says when it applies",
    "No reset - the sequence only starts over when it runs out of spells."
      .. " It applies once Runs says sequence.")

  UI.makerResetSecondsBox:SetText("5")
  UI:CommitMakerResetSeconds()
  expectBar("the seconds field reports the value it kept",
    "The seconds field is 5 - it applies while its toggle is switched on.")

  -- The longest Load: twelve steps, twelve sixteen-character names. The share
  -- strip already pins the text; this is the copy the bar has to fit.
  MV:ClearMakerSteps()
  UI.makerShareBox:SetText(crafted)
  UI:LoadMakerShare()
  local loadedBar = barText()
  local expectedBar = "Sequence loaded - " .. expectedLoaded
  check("the bottom bar repeats the Loaded line word for word",
    loadedBar == expectedBar, loadedBar .. " (" .. #loadedBar .. " chars)")
  local loadedBarLines = math.max(1, math.ceil(#loadedBar / barChars))
  check("the longest Loaded line fits two lines and clears the panels",
    loadedBarLines <= 2
      and barY + loadedBarLines * barLine <= panelBottom - 4,
    loadedBarLines .. " lines, top " .. (barY + loadedBarLines * barLine)
      .. " vs panel bottom " .. tostring(panelBottom) .. " at " .. barChars
      .. " chars/line: " .. loadedBar)
end

-- The Sheet. A slot is stored by the macro's name and scope, not by a slot
-- number, so the client renumbering a macro leaves the slot where it is; a slot
-- whose macro has gone stays visible and wears the red border; and Undo puts
-- back the layout from before the last clear or move.
local sheetMacros = {
  { index = 3,  name = "Heal",   icon = 111, scope = "account" },
  { index = 9,  name = "Heal",   icon = 222, scope = "char" },
  { index = 14, name = "Ground", icon = 333, scope = "account" },
}
function MV:GetMacros() return sheetMacros end

UI.sheet, UI.sheetMacroMap, UI.sheetUndo = nil, nil, nil
MacroVaultProDB.sheet = nil

UI:DropOnSlot(1, { macro = sheetMacros[1] })
UI:DropOnSlot(2, { macro = sheetMacros[2] })
UI:DropOnSlot(3, { macro = sheetMacros[3] })

local savedSheet = MacroVaultProDB.sheet or {}
local function savedShapeOk(position, name, scope)
  local entry = savedSheet[position]
  return type(entry) == "table" and entry.name == name and entry.scope == scope
    and entry.index == nil and entry.macroIndex == nil and entry.slot == nil
end
check("a slot is saved as the macro's name and scope, not a slot number",
  savedShapeOk(1, "Heal", "account") and savedShapeOk(2, "Heal", "char")
    and savedShapeOk(3, "Ground", "account"),
  tostring(savedSheet[1] and (savedSheet[1].name .. "/" .. savedSheet[1].scope)))

check("two macros sharing a name resolve by their own scope",
  UI:SheetMacroAt(1) ~= nil and UI:SheetMacroAt(1).index == 3
    and UI:SheetMacroAt(2) ~= nil and UI:SheetMacroAt(2).index == 9,
  tostring(UI:SheetMacroAt(1) and UI:SheetMacroAt(1).index) .. " / "
    .. tostring(UI:SheetMacroAt(2) and UI:SheetMacroAt(2).index))

-- The client renumbers macros when one is deleted; the slot has to follow the
-- name, not the number it was placed at.
sheetMacros[1].index = 21
UI.sheetMacroMap = nil
check("a renumbered macro stays in its slot",
  UI:SheetMacroAt(1) ~= nil and UI:SheetMacroAt(1).index == 21,
  tostring(UI:SheetMacroAt(1) and UI:SheetMacroAt(1).index))

-- A macro that is gone leaves the slot visible and marks it with the red border.
-- Any later save has to keep it too: a slot pruned on save is gone at the next
-- reload, so the check saves the layout before reading it back.
table.remove(sheetMacros, 3)
UI.sheetMacroMap = nil
UI:SaveSheet()
check("a slot whose macro has gone keeps its entry",
  UI:GetSheet()[3] ~= nil and (MacroVaultProDB.sheet or {})[3] ~= nil
    and UI:SheetMacroAt(3) == nil,
  tostring(UI:GetSheet()[3] and UI:GetSheet()[3].name) .. " / saved "
    .. tostring((MacroVaultProDB.sheet or {})[3] and "yes" or "no"))

local goneBorder = {}
UI:UpdateSlotBorder({
  sheetSlot = 3,
  borderEdges = { { SetColorTexture = function(_, r, g, b, a) goneBorder = { r, g, b, a } end } },
})
check("that slot wears the red border",
  goneBorder[1] == 0.72 and goneBorder[2] == 0.30 and goneBorder[3] == 0.30,
  tostring(goneBorder[1]) .. "," .. tostring(goneBorder[2]) .. "," .. tostring(goneBorder[3]))

local liveBorder = {}
UI:UpdateSlotBorder({
  sheetSlot = 1,
  borderEdges = { { SetColorTexture = function(_, r, g, b) liveBorder = { r, g, b } end } },
})
check("a slot with a live macro uses the Aurora accent border",
  liveBorder[1] == MV.Skin.colors.accentLine[1] and liveBorder[2] == MV.Skin.colors.accentLine[2],
  tostring(liveBorder[1]) .. "," .. tostring(liveBorder[2]))

local function sheetSnapshot()
  local copy = {}
  for position, entry in pairs(UI:GetSheet()) do
    copy[position] = entry.name .. "|" .. entry.scope
  end
  return copy
end
local function sameSheet(a, b)
  for position, value in pairs(a) do
    if b[position] ~= value then return false end
  end
  for position in pairs(b) do
    if a[position] == nil then return false end
  end
  return true
end
local function describeSheet()
  local parts = {}
  for position, value in pairs(sheetSnapshot()) do parts[#parts + 1] = position .. "=" .. value end
  table.sort(parts)
  return table.concat(parts, ", ")
end

-- Undo after a clear puts back exactly the layout that was there before it.
local beforeClear = sheetSnapshot()
UI:ClearSheetSlot(1)
check("clearing a slot takes it out of the sheet and the saved layout",
  UI:GetSheet()[1] == nil and (MacroVaultProDB.sheet or {})[1] == nil,
  describeSheet())
check("the clear takes the undo snapshot",
  UI.sheetUndo ~= nil and tostring(UI.sheetUndo.label):find("clearing slot 1") ~= nil,
  tostring(UI.sheetUndo and UI.sheetUndo.label))
check("undo puts the cleared slot back",
  UI:UndoSheet() == true and sameSheet(sheetSnapshot(), beforeClear), describeSheet())
check("the restored layout is saved, not only shown",
  type(MacroVaultProDB.sheet) == "table" and MacroVaultProDB.sheet[1] ~= nil
    and MacroVaultProDB.sheet[1].name == "Heal"
    and MacroVaultProDB.sheet[1].scope == "account",
  tostring(MacroVaultProDB.sheet and MacroVaultProDB.sheet[1] and MacroVaultProDB.sheet[1].name))

-- A swap is the tab's other destructive move, and undo covers it the same way.
local beforeSwap = sheetSnapshot()
UI:DropOnSlot(2, { slot = 1 })
check("dragging one slot onto another swaps them",
  UI:GetSheet()[1] ~= nil and UI:GetSheet()[2] ~= nil
    and UI:GetSheet()[1].scope == "char" and UI:GetSheet()[2].scope == "account",
  describeSheet())
check("undo puts the swapped slots back",
  UI:UndoSheet() == true and sameSheet(sheetSnapshot(), beforeSwap), describeSheet())
check("undo is one step only", UI:UndoSheet() == false)

-- The other five tabs write into the same bottom bar, so every one of their
-- handlers is driven here. Each pinned message also has to stay at two lines
-- and clear the panes using the status bar's actual width and font.
local bar = UI.status
local barPoint = (bar and bar.points[1]) or {}
local barY = barPoint.y or 0
local barLine = bar and bar:GetStringHeight() or 0
local barChars = bar and math.max(1,
  math.floor(bar.width / ((bar.fontSize or 10) * 0.7))) or 1
local panelBottom
for _, point in ipairs(UI.panels.maker.points) do
  if point.point == "BOTTOMRIGHT" then panelBottom = point.y end
end

local function tabBar() return tostring(bar and bar.text or "") end
local function expectTabBar(name, want)
  local got = tabBar()
  check(name, got == want, got .. " (" .. #got .. " chars)")
  local lines = math.max(1, math.ceil(#got / barChars))
  check(name .. " stays within two lines and clears the panes",
    bar ~= nil and lines <= 2 and barY + lines * barLine <= panelBottom - 4,
    lines .. " lines, top " .. (barY + lines * barLine) .. " vs panel bottom "
      .. tostring(panelBottom) .. " at " .. barChars .. " chars/line")
end

-- A macro name at the documented limit, so the name and slot templates are
-- measured at their widest rather than at a short sample.
local wideMacro = {
  index = 120, name = "SixteenCharNames", body = "#showtooltip",
  icon = 1, scope = "account",
}
CreateMacro = function() return wideMacro.index end
EditMacro = function() return wideMacro.index end
PickupMacro = function() return true end
function MV:GetMacro() return wideMacro end
function MV:GetMacros() return { wideMacro } end

-- Macros
UI.selectedMacroIndex = nil
UI:PickupSelected()
expectTabBar("picking up with nothing selected asks for a macro", "Select a macro first.")

UI.selectedMacroIndex = wideMacro.index
UI:DuplicateSelected()
expectTabBar("duplicating explains that it is a copy",
  "Editing a copy - change the name, then press Save macro.")

do
  local oldCursor = GetCursorInfo
  GetCursorInfo = function() return "macro", wideMacro.index end
  UI:PickupSelected()
  local hint = UI.pickupHint
  check("a picked-up macro shows its name after the main window closes",
    hint:IsShown() and not UI.frame:IsShown()
      and hint.title:GetText() == "SixteenCharNames on your cursor" and UI.status:GetText() == "")
  hint.scripts.OnUpdate(hint)
  check("the pickup hint stays visible while the selected macro remains on the cursor", hint:IsShown())
  GetCursorInfo = function() return nil end
  hint.scripts.OnUpdate(hint)
  check("clearing the cursor removes the hint and leaves no stale status", not hint:IsShown() and UI.status:GetText() == "")
  GetCursorInfo = oldCursor
end

UI:OpenMacroWindow()
expectTabBar("a missing macro window says so", "The macro window is not available.")

UI:SwitchTab("macros")
local browserRow = UI.macroList.rows[1]
local picked
PickupMacro = function(index) picked = index; return true end
check("My macros has a clickable row and an icon-only native drag source",
  browserRow.scripts.OnClick == browserRow.node.scripts.OnClick and browserRow.scripts.OnClick ~= nil
    and browserRow.scripts.OnDragStart == nil
    and browserRow.node.scripts.OnDragStart ~= nil)
browserRow.node.scripts.OnDragStart(browserRow.node)
check("dragging the macro artwork picks up the displayed macro", picked == wideMacro.index)
UI.dragConsumedClick = nil

-- Tools: the button's own OnClick runs the tool and writes the line.
SlashCmdList.FSTACK = function() end
SLASH_FSTACK1 = "/fstack"
local toolButton
for _, detail in ipairs(REGIONS) do
  if detail.text == "/fstack" then
    if detail.parent.kind == "Button" then toolButton = detail.parent end
  end
end
check("the full /fstack card runs its action",
  toolButton ~= nil and toolButton.scripts.OnClick ~= nil)
if toolButton and toolButton.scripts.OnClick then toolButton.scripts.OnClick() end
expectTabBar("running a tool names the tool and its command", "Frame stack: ran /fstack")

-- Library
do
  local priorClass = UnitClass
  UnitClass = function() return "Warlock", "WARLOCK" end
  local priorSpellTabs, priorSpellTab, priorName = GetNumSpellTabs, GetSpellTabInfo, GetSpellBookItemName
  GetNumSpellTabs = function() return 1 end
  GetSpellTabInfo = function() return "Destruction", nil, 0, 1 end
  GetSpellBookItemName = function() return "Immolate" end
  UI:SwitchTab("library")
  check("Library opens the current class pack and presents learned spells first",
    #UI.libraryList.items == 13 and UI.selectedLibrary.label == "MO Immolate"
      and UI.libraryRequirements:GetText() == "Spells learned")
  local priorCreate, priorList, priorMacro = MV.CreateMacro, MV.GetMacros, MV.GetMacro
  local created, writes = nil, 0
  MV.CreateMacro = function(_, name, body, icon, perCharacter)
    writes = writes + 1
    created = { index = 2, name = name, body = body, icon = icon, scope = perCharacter and "char" or "account" }
    return created.index
  end
  MV.GetMacros = function() return { created } end
  MV.GetMacro = function() return created end
  check("a new class preset offers Create & pick up as the gold action",
    UI.libraryPrimary:GetLabel() == "Create & pick up" and UI.libraryPrimary.isPrimary)
  UI:CreateLibraryMacro(false)
  created.body = created.body .. string.char(10)
  UI:CreateLibraryMacro(false)
  check("creating the same class preset after reload uses one slot",
    writes == 1 and created.name == "MO Immolate" and UI.status:GetText():find("already saved", 1, true))
  check("a reloaded preset leads with Pick up and links to the existing macro",
    UI.libraryPrimary:GetLabel() == "Pick up" and UI.libraryMakerAction:GetLabel() == "Add to Maker"
      and UI.librarySaveAction:GetLabel() == "View saved macro" and UI.librarySavedState:GetText():find("slot 2", 1, true))
  UI:SetLibraryScope("char")
  check("an exact preset saved elsewhere offers a shortcut without changing the current scope",
    UI.libraryScope == "char" and UI.libraryOtherScope:IsShown() and UI.libraryOtherScope:GetLabel() == "Use account copy"
      and UI.librarySavedState:GetText():find("slot 2", 1, true) and UI.libraryPrimary:GetLabel() == "Create & pick up")
  UI.libraryOtherScope.scripts.OnClick()
  check("the shortcut selects the existing scope without creating another macro",
    UI.libraryScope == "account" and not UI.libraryOtherScope:IsShown() and UI.libraryPrimary:GetLabel() == "Pick up" and writes == 1)
  check("class presets show both the use case and the input example",
    UI.libraryDesc:GetText() == UI.selectedLibrary.desc and UI.libraryControls:GetText():find("living enemy", 1, true))
  local maker = MV:GetMaker()
  local mode, oldSteps = maker.mode, maker.steps
  maker.steps = {}
  maker.mode = "sequence"
  UI:CreateLibraryMacro(false, true)
  check("Create & add refuses spell-only mode before writing a preset",
    writes == 1 and #maker.steps == 0 and UI.activeTab == "library"
      and UI.status:GetText():find("priority mode", 1, true))
  maker.mode = "priority"
  UI:CreateLibraryMacro(false, true)
  check("Create & add reuses a saved preset after reload and opens Maker",
    writes == 1 and UI.activeTab == "maker" and maker.steps[1] and maker.steps[1].value == created.name)
  UI:SwitchTab("library")
  created.body = created.body .. "/use 13"
  UI:ShowLibraryDetail(UI.selectedLibrary)
  check("Library offers Customize to rename when the saved body differs",
    UI.libraryPrimary:GetLabel() == "Customize to rename" and not UI.libraryMakerAction:IsShown())
  UI:CreateLibraryMacro(false, true)
  check("Create & add preserves a same-name macro with a different command",
    writes == 1 and #maker.steps == 1 and UI.activeTab == "library"
      and UI.status:GetText():find("already uses that name", 1, true))
  maker.steps, maker.mode = oldSteps, mode
  MV:SaveMaker()
  UI:SwitchTab("library")
  MV.CreateMacro, MV.GetMacros, MV.GetMacro = priorCreate, priorList, priorMacro
  local presetRow = UI.libraryList.rows[1]
  local priorCursor = GetCursorPosition
  GetCursorPosition = function() return 0, 0 end
  presetRow.node.scripts.OnDragStart(presetRow.node)
  check("a class preset drags the displayed macro to the Editor",
    UI.drag and UI.drag.syntax and UI.drag.syntax.text == UI.selectedLibrary.body)
  UI:CancelDrag()
  GetCursorPosition = priorCursor
  UI.libraryFilters["Class packs"].scripts.OnClick()
  check("class browsing shows nine class icons without selecting a macro",
    #UI.libraryList.items == 9 and not UI.selectedLibrary and not UI.libraryActions:IsShown())
  UI.dragConsumedClick = nil
  UI.libraryList.rows[1].scripts.OnClick()
  check("clicking a class row shows that class and its editable preview",
    #UI.libraryList.items == 13 and UI.selectedLibrary.class == "Druid"
      and UI.libraryRequirements:GetText() == "Druid preset")
  UI.search:SetText("Feral tank")
  UI.search.scripts.OnTextChanged(UI.search)
  check("class preset search matches roles", #UI.libraryList.items == 2)
  UI.search:SetText("")
  UI.search.scripts.OnTextChanged(UI.search)
  UI.libraryFilters.General.scripts.OnClick()
  check("general macros include the added recipes", #UI.libraryList.items == 56)
  UnitClass = priorClass
  GetNumSpellTabs, GetSpellTabInfo, GetSpellBookItemName = priorSpellTabs, priorSpellTab, priorName
end
UI.selectedLibrary = nil
UI:CreateLibraryMacro()
expectTabBar("creating with nothing selected asks for a library macro",
  "Select a library macro first.")

UI.selectedLibrary = {
  label = "SixteenCharNames", body = "#showtooltip", icon = 1,
  group = "Test", desc = "",
}
local priorMacroList = MV.GetMacros
MV.GetMacros = function() return {} end
UI:CreateLibraryMacro()
expectTabBar("creating a library macro names it and its slot",
  "Created 'SixteenCharNames' in slot 120.")
MV.GetMacros = priorMacroList
UI:CreateLibraryMacro()
expectTabBar("a matching general preset is reused",
  "'SixteenCharNames' is already saved in slot 120.")

UI.libraryScope = "account"
UI:ToggleLibraryScope()
expectTabBar("library scope names this character", "New library macros go to this character.")
UI:ToggleLibraryScope()
expectTabBar("library scope names the account", "New library macros are account-wide.")

MV.LIBRARY = { { id = "sample", label = "Sample", group = "Test", body = "/use 13", icon = 1 } }
UI:SwitchTab("library")
check("the Library selects its visible template", UI.selectedLibrary == MV.LIBRARY[1])
local libraryRow = UI.libraryList.rows[1]
check("Library templates preview from the row and drag from the icon",
  libraryRow.scripts.OnClick == libraryRow.node.scripts.OnClick and libraryRow.scripts.OnClick ~= nil
    and libraryRow.scripts.OnDragStart == nil and libraryRow.node.scripts.OnDragStart ~= nil)
UI.search:SetText("no template matches this")
UI.search.scripts.OnTextChanged(UI.search)
check("zero Library matches clears its actionable detail",
  UI.selectedLibrary == nil and not UI.libraryContent:IsShown())
UI:SwitchTab("maker")
check("Maker opens with its own search", UI.search:GetText() == "")
UI:SwitchTab("library")
check("Library restores its own search", UI.search:GetText() == "no template matches this")

-- Editor
UI:LoadEditor(wideMacro.index)
UI:SetEditorScope("char")
expectTabBar("scope is fixed once a macro exists",
  "Scope can't change on an existing macro - duplicate it instead.")

UI:NewEditor()
expectTabBar("a new macro says so", "New macro.")

UI.editorName:SetText("SixteenCharNames")
UI.editorBody:SetText("")
UI:SaveEditor()
expectTabBar("an empty body is refused", "The macro body is empty.")

UI.editorBody:SetText("#showtooltip")
UI:SaveEditor()
expectTabBar("saving a new macro names it and its slot",
  "Created 'SixteenCharNames' in slot 120.")
check("the gold Editor action offers pickup after saving", UI.editorPrimary:GetLabel() == "Pick up")
UI:SaveEditor()
expectTabBar("saving an existing macro says Saved",
  "Saved 'SixteenCharNames' in slot 120.")

UI.editorBody:SetText("/use 14")
UI.editorBody.scripts.OnTextChanged(UI.editorBody)
check("editing the body shows the unsaved indicator", UI.editorDraftIndicator:IsShown())
check("editing brings the gold Editor action back to Save changes", UI.editorPrimary:GetLabel() == "Save changes")
UI:PickupEditor()
expectTabBar("picking up while editing asks to save the draft",
  "Save your Editor changes before picking up the macro.")

UI.editorIndex = nil
UI:PickupEditor()
expectTabBar("picking up an unsaved macro asks to save it first",
  "Save the macro first, then pick it up.")

-- Sheet
sheetMacros[1] = wideMacro
UI.sheetMacroMap = nil
UI:DropOnSlot(1, { macro = wideMacro })
expectTabBar("dropping a macro into a slot names the slot",
  "Sheet saved - slot 1. Undo is in this tab.")

UI.sheetSlot = 1
UI.sheetMacroMap = nil
local sheetSlot = UI.sheetSlots and UI.sheetSlots[1]
check("the Sheet tab draws slot 1", sheetSlot ~= nil and sheetSlot.scripts.OnClick ~= nil,
  tostring(sheetSlot ~= nil))
if sheetSlot and sheetSlot.scripts.OnClick then
  sheetSlot.scripts.OnClick(sheetSlot, "LeftButton")
end
expectTabBar("clicking a filled slot names the macro",
  "Opened SixteenCharNames in My macros.")
check("clicking a filled Sheet slot opens My macros", UI.activeTab == "macros")
UI:SwitchTab("sheet")

check("Sheet slots accept right-button release",
  sheetSlot.clickButtons[1] == "LeftButtonUp" and sheetSlot.clickButtons[2] == "RightButtonUp")
sheetSlot.scripts.OnClick(sheetSlot, "RightButton")
expectTabBar("clearing a slot names it and points at undo",
  "Cleared slot 1 - SixteenCharNames. Undo is in this tab.")

UI:UndoSheet()
expectTabBar("undo also lands in the bar and says what it undid",
  "Undid clearing slot 1 - SixteenCharNames.")

local saveButton
for _, regionFrame in ipairs(REGIONS) do
  if regionFrame.kind == "Button" and regionFrame:GetLabel() == "Save layout" then
    saveButton = regionFrame
  end
end
check("the Sheet tab draws its Save layout button",
  saveButton ~= nil and saveButton.scripts.OnClick ~= nil, tostring(saveButton ~= nil))
local filled = UI:SheetCount()
if saveButton and saveButton.scripts.OnClick then saveButton.scripts.OnClick() end
expectTabBar("saving the layout counts the filled slots",
  ("Sheet saved - %d of %d slots filled."):format(filled, #UI.sheetSlots))

check("all three skill branches draw their nodes", #UI.macroSkillNodes == 23)
local arrays
for _, node in ipairs(UI.macroSkillNodes) do
  if node:GetLabel() == "Arrays" then arrays = node end
end
UI:SwitchTab("skills")
if arrays then arrays.scripts.OnClick() end
check("the lesson, Editor scope, and tab labels are inside their hit targets",
  arrays and arrays.hitInsets[2] == 0 and UI.scopeButtons.account.hitInsets[2] == 0
    and UI.tabs.skills.hitInsets[2] == 0)
check("selecting Arrays shows its Lua example",
  UI.selectedMacroSkill and UI.selectedMacroSkill.body:find("ipairs", 1, true) ~= nil)

local classes = {
  { "Druid", "DRUID", "Wrath", "Moonfire" },
  { "Hunter", "HUNTER", "Serpent Sting", "Arcane Shot" },
  { "Mage", "MAGE", "Fireball", "Frostbolt" },
  { "Paladin", "PALADIN", "Judgement", "Seal of Righteousness" },
  { "Priest", "PRIEST", "Smite", "Shadow Word: Pain" },
  { "Rogue", "ROGUE", "Sinister Strike", "Eviscerate" },
  { "Shaman", "SHAMAN", "Lightning Bolt", "Earth Shock" },
  { "Warlock", "WARLOCK", "Shadow Bolt", "Corruption" },
  { "Warrior", "WARRIOR", "Heroic Strike", "Rend" },
}
local originalUnitClass = UnitClass
for _, profile in ipairs(classes) do
  UnitClass = function() return profile[1], profile[2] end
  for _, node in ipairs(UI.macroSkillNodes) do
    node.scripts.OnClick()
    local example = UI.selectedMacroSkill
    local body = example.body
    local luaExample = body:match("^/run (.+)$")
    check(profile[1] .. " example on " .. node:GetLabel(),
      example.class == profile[1] and example.label == node:GetLabel() and #example.use > 10
        and #body <= MV.MAX_BODY and not body:match("{%a+}")
        and (body:find(profile[3], 1, true) or body:find(profile[4], 1, true) or node:GetLabel() == "Unit targets")
        and (not luaExample or load(luaExample) ~= nil))
  end
end
UnitClass = originalUnitClass

do
  local originalTime, originalPad, originalTimer = GetTime, C_GamePad, C_Timer
  local originalSound, originalSoundKit = PlaySound, SOUNDKIT
  local originalPrefs = MacroVaultProDB
  local wasShown = UI.frame:IsShown()
  UI.frame:Show()
  local now, enabled = 3, true
  local calls, pending, sounds = {}, {}, {}
  GetTime = function() return now end
  C_Timer = { After = function(_, fn) pending[#pending + 1] = fn end }
  C_GamePad = {
    IsEnabled = function() return enabled end,
    SetVibration = function(motor, intensity) calls[#calls + 1] = { motor, intensity } end,
  }
  SOUNDKIT = { IG_MAINMENU_OPTION_CHECKBOX_ON = 1, IG_MAINMENU_OPTION_CHECKBOX_OFF = 2 }
  local originalSoundAPI = C_Sound
  PlaySound = function(sound, channel)
    sounds[#sounds + 1] = { sound, channel }
    return true, #sounds
  end
  C_Sound = { IsPlaying = function(handle) return handle == #sounds end }
  MacroVaultProDB = {}
  UI:Feedback("success")
  check("feedback does not rumble or play sound until enabled", #calls == 0 and #sounds == 0)
  MacroVaultProDB = { feedbackRumble = true, feedbackSound = true, feedbackReduceMotion = true }
  UI:SetStatus("Placed", false, "success")
  check("confirmation supplies an SFX cue, a low rumble, and motion-free visible text",
    #calls == 1 and calls[1][1] == "Low" and calls[1][2] > 0 and #sounds == 1 and sounds[1][2] == "SFX"
      and UI.statusMark:IsShown() and not UI.statusGlow:IsShown() and UI.status:GetText() == "Placed")
  UI:Feedback("success")
  check("repeated input does not stack cues", #pending == 1 and #sounds == 1 and #calls == 1)
  if pending[1] then pending[1]() end
  check("the scheduled rumble release clears the same motor", #calls == 2 and calls[2][1] == "Low" and calls[2][2] == 0)
  now, enabled = 6, false
  UI:Feedback("blocked")
  check("an inactive gamepad gets no rumble while sound still works", #calls == 2 and #sounds == 2 and sounds[2][1] == 2)
  MacroVaultProDB.feedbackReduceMotion = false
  UI:SetStatus("Built", false, "success")
  local oldFlash = pending[#pending]
  UI:SetStatus("Blocked", true, "blocked")
  local newFlash = pending[#pending]
  oldFlash()
  check("an earlier pulse cannot hide a newer status", UI.statusGlow:IsShown())
  newFlash()
  check("the active pulse clears while the status stays readable",
    not UI.statusGlow:IsShown() and UI.statusMark:IsShown() and UI.status:GetText() == "Blocked")
  C_GamePad.GetAllDeviceIDs = function() return {} end
  UI:PreviewFeedback("sound")
  check("Tools sound preview reports client playback", UI.status:GetText() == "Sound: playing.")
  UI:PreviewFeedback("rumble")
  check("Tools rumble preview reports a missing controller without playing sound",
    UI.status:GetText() == "Rumble: no controller detected." and #sounds == 3)
  GetTime, C_GamePad, C_Timer = originalTime, originalPad, originalTimer
  PlaySound, SOUNDKIT, C_Sound, MacroVaultProDB = originalSound, originalSoundKit, originalSoundAPI, originalPrefs
  if not wasShown then UI.frame:Hide() end
  UI.feedbackAudio, UI.feedbackPulse = nil, nil
end

do
  local configurations = {
    { name = "off" },
    { name = "sound only", sound = true },
    { name = "rumble only", rumble = true },
    { name = "both", sound = true, rumble = true },
    { name = "unplugged", sound = true, rumble = true, disconnected = true },
    { name = "gamepad disabled", sound = true, rumble = true, disabled = true },
    { name = "sound declined", sound = true, rumble = true, muted = true },
    { name = "gamepad API missing", sound = true, rumble = true, noPadAPI = true },
    { name = "sound API missing", sound = true, rumble = true, noSoundAPI = true },
    { name = "reduced motion", sound = true, rumble = true, reduced = true },
  }
  local transitions = {
    { "select", "select", false },
    { "select", "pickup", true },
    { "pickup", "success", true },
    { "pickup", "blocked", true },
    { "success", "success", false },
    { "blocked", "pickup", false },
    { "success", "blocked", false },
    { "select", "blocked", true },
    { "pickup", "pickup", false },
    { "blocked", "blocked", false },
  }
  local gaps = { 0, 0.010, 0.030, 0.055, 0.065, 0.090, 0.110, 0.140, 0.179, 0.181 }
  local pulseDuration = { pickup = 0.060, success = 0.085, blocked = 0.110 }
  local originalTime, originalPad, originalTimer = GetTime, C_GamePad, C_Timer
  local originalSound, originalStop, originalPrefs = PlaySound, StopSound, MacroVaultProDB
  local wasShown = UI.frame:IsShown()
  UI.frame:Show()

  local rounds, failures, firstFailure = 0, 0, nil
  for _, config in ipairs(configurations) do
    for _, transition in ipairs(transitions) do
      local first, second, escalating = unpack(transition)
      for _, gap in ipairs(gaps) do
        local now = 0
        local soundRequests, soundsStarted, pulsesStarted, pulsesStopped, level = 0, 0, 0, 0, 0
        local timers = {}
        local function advance(toTime)
          table.sort(timers, function(a, b) return a.due < b.due end)
          while timers[1] and timers[1].due <= toTime do
            local timer = table.remove(timers, 1)
            now = timer.due
            timer.run()
          end
          now = toTime
        end
        GetTime = function() return now end
        C_Timer = { After = function(delay, fn) timers[#timers + 1] = { due = now + delay, run = fn } end }
        PlaySound = not config.noSoundAPI and function(_, channel)
          if channel ~= "SFX" then return false end
          soundRequests = soundRequests + 1
          if config.muted then return false end
          soundsStarted = soundsStarted + 1
          return true, soundsStarted
        end or nil
        StopSound = function() end
        C_GamePad = not config.noPadAPI and {
          IsEnabled = function() return not config.disabled end,
          GetAllDeviceIDs = function() return config.disconnected and {} or { 1 } end,
          SetVibration = function(motor, strength)
            if motor ~= "Low" then error("Unexpected motor") end
            if strength > 0 then pulsesStarted = pulsesStarted + 1
            else pulsesStopped = pulsesStopped + 1 end
            level = strength
          end,
        } or nil
        MacroVaultProDB = {
          feedbackSound = config.sound,
          feedbackRumble = config.rumble,
          feedbackReduceMotion = config.reduced,
        }
        UI.feedbackAudio, UI.feedbackPulse = nil, nil
        UI:SetStatus(first, first == "blocked", first)
        advance(gap)
        UI:SetStatus(second, second == "blocked", second)
        local expectedMotion = not config.reduced
        local visibleBeforeTimers = UI.statusGlow:IsShown() == expectedMotion and UI.status:GetText() == second
        advance(1)

        local ready = escalating or gap > 0.18
        local soundAvailable = config.sound and not config.noSoundAPI
        local expectedRequests = soundAvailable and ((ready or config.muted) and 2 or 1) or 0
        local padAvailable = config.rumble and not (config.noPadAPI or config.disconnected or config.disabled)
        local firstPulse = padAvailable and first ~= "select"
        local secondPulse = padAvailable and second ~= "select" and (not firstPulse or ready)
        local expectedPulses = (firstPulse and 1 or 0) + (secondPulse and 1 or 0)
        local overlapping = firstPulse and secondPulse and gap < pulseDuration[first]
        local expectedStops = expectedPulses - (overlapping and 1 or 0)
        if soundRequests ~= expectedRequests or soundsStarted ~= (config.muted and 0 or expectedRequests)
          or pulsesStarted ~= expectedPulses or pulsesStopped ~= expectedStops or level ~= 0
          or not visibleBeforeTimers or UI.statusGlow:IsShown() or UI.status:GetText() ~= second then
          failures = failures + 1
          firstFailure = firstFailure or ("%s %s to %s at %.3f s (sound %d/%d, pulse %d/%d, stop %d/%d)")
            :format(config.name, first, second, gap, soundRequests, expectedRequests,
              pulsesStarted, expectedPulses, pulsesStopped, expectedStops)
        end
        rounds = rounds + 1
      end
    end
  end
  check("1,000 feedback scenarios cover cue order, timing, channel availability, and cleanup",
    rounds == 1000 and failures == 0, firstFailure or rounds)
  GetTime, C_GamePad, C_Timer = originalTime, originalPad, originalTimer
  PlaySound, StopSound, MacroVaultProDB = originalSound, originalStop, originalPrefs
  UI.feedbackAudio, UI.feedbackPulse = nil, nil
  if not wasShown then UI.frame:Hide() end
end

local cursorY = 45
GetCursorPosition = function() return 30, cursorY end
local function bounds(frame, bottom, top)
  frame.GetLeft = function() return 10 end
  frame.GetRight = function() return 100 end
  frame.GetBottom = function() return bottom end
  frame.GetTop = function() return top end
end
UIParent.GetEffectiveScale = function() return 1 end
bounds(UI.makerStepScroll, 10, 65)
local rows = UI.makerRows
UI.makerRows = { CreateFrame("Button", nil, UI.makerStepChild) }
bounds(UI.makerRows[1], 20, 50)
check("upper half of a Maker row inserts before it", UI:MakerInsertAt() == 1)
cursorY = 25
check("lower half of a Maker row inserts after it", UI:MakerInsertAt() == 2)
UI.makerRows[2] = CreateFrame("Button", nil, UI.makerStepChild)
bounds(UI.makerRows[2], 3, 16)
cursorY = 18
check("the connector gap inserts between nodes", UI:MakerInsertAt() == 2)
cursorY = 70
check("a drop outside the Maker list has no insertion point", UI:MakerInsertAt() == nil)
UI.makerRows = rows

MV:ClearMakerSteps()
MV:AddMakerStep("spell", "Fireball", 135812)
MV:AddMakerStep("macro", "SixteenCharNames", 1, nil, "account")
UI:SwitchTab("maker")
local spellNode, macroNode = UI.makerRows[1], UI.makerRows[2]
check("the Maker tree labels the built action nodes",
  UI.makerSeqLabel:GetText() == "2 / 12 steps" and spellNode.text:GetText() == "Fireball")
check("Maker leaves room for long labels without moving the conditions branch over the node",
  spellNode.plate:GetWidth() >= 200 and spellNode.text:GetParent() == spellNode.plate
    and spellNode.text.points[1].rel == spellNode.node and spellNode.text.points[2].rel == spellNode.plate
    and spellNode.cond.points[1].rel == spellNode.plate and spellNode.cond.points[1].x > 0)
check("insertion controls share the spine with the connected nodes",
  UI.makerGaps[1].points[1].relPoint == "TOP" and UI.makerGaps[1].points[1].x == 0
    and spellNode.plate.points[1].rel == spellNode.plate.parent
    and spellNode.plate.points[1].relPoint == "CENTER")
check("only a spell node exposes a conditions branch",
  spellNode.branch:IsShown() and spellNode.cond:IsShown()
    and not macroNode.branch:IsShown() and not macroNode.cond:IsShown())
check("Maker's whole step plate opens Conditions and the square node handles drag",
  spellNode.node.width == spellNode.node.height and spellNode.node.scripts.OnDragStart ~= nil
    and spellNode.plate.scripts.OnClick == spellNode.node.scripts.OnClick
    and spellNode.plate.scripts.OnClick ~= nil and spellNode.plate.scripts.OnDragStart == nil)
spellNode.plate.scripts.OnClick(spellNode.plate)
check("spell configuration is docked in the Maker inspector",
  UI.makerCondPopup.parent == UI.makerInspector and UI.makerCondPopup:IsShown()
    and not UI.makerInspectorHint:IsShown())
local currentTargetChip = UI.makerTargetButtons.target
UI.makerTargetButtons.mouseover.scripts.OnClick()
check("the visible Mouseover chip changes the active spell target", MV:GetMaker().steps[1].target == "mouseover")
currentTargetChip.scripts.OnClick()
currentTargetChip.scripts.OnClick()
check("Current restores the default target and stays there on a second click", MV:GetMaker().steps[1].target == nil)
GetNumSpellTabs = function() return 1 end
GetSpellTabInfo = function() return "Fire", nil, 0, 2 end
GetSpellBookItemInfo = function(index) return index == 1 and "SPELL" or "FUTURESPELL" end
GetSpellBookItemName = function(index) return index == 1 and "Scorch" or "Unavailable" end
UI.makerSourceButtons.spells.scripts.OnClick()
check("Maker's spell source lists known spellbook entries",
  #UI.makerList.items == 1 and UI.makerList.items[1].name == "Scorch")
local spellSource = UI.makerList.rows[1]
check("Maker source rows can be clicked and the icons can be dragged",
  spellSource.scripts.OnClick == spellSource.node.scripts.OnClick and spellSource.scripts.OnClick ~= nil
    and spellSource.scripts.OnDragStart == nil
    and spellSource.node.scripts.OnDragStart ~= nil)
spellSource.scripts.OnMouseDown(spellSource, "LeftButton")
spellSource.scripts.OnClick(spellSource)
check("selecting a spellbook entry adds a spell node",
  MV:GetMaker().steps[3].kind == "spell" and MV:GetMaker().steps[3].value == "Scorch")
check("Maker shows insertion controls before, between and after the steps",
  UI.makerGaps[1]:IsShown() and UI.makerGaps[4]:IsShown() and not UI.makerGaps[5]:IsShown())
UI.makerGaps[2].scripts.OnClick()
check("a plus selects the exact gap and switches the inspector to the picker",
  UI.makerInsertPosition == 2 and UI.makerPicker:IsShown() and not UI.makerCondPopup:IsShown())
spellSource.scripts.OnClick(spellSource)
local first, problems, hiStart, hiEnd = MV:ComposeMaker(MV:GetMaker(), 2)
check("clicking a source inserts at that gap and previews the new spell",
  MV:GetMaker().steps[2].value == "Scorch" and not UI.makerPicker:IsShown()
    and UI.makerCondStep == 2 and first:sub(hiStart, hiEnd) == "/cast Scorch" and #problems == 0)
MV:RemoveMakerStep(2)
UI:SwitchTab("maker")
local makerPane = UI.panels.maker
local previousGuide = MacroVaultProDB.hideGuide
MacroVaultProDB.hideGuide = false
UI:UpdateGuide()
local paneHeight = UI.frame:GetHeight() + makerPane.points[1].y - makerPane.points[2].y
local tree = UI.makerStepScroll
local treeHeight = paneHeight + tree.points[1].y - tree.points[2].y
check("Maker shows the complete three-step tree with the guide open",
  UI.makerStepChild:GetHeight() <= treeHeight, UI.makerStepChild:GetHeight() .. " / " .. treeHeight)
MacroVaultProDB.hideGuide = previousGuide
UI:UpdateGuide()
Enum = { SpellBookSpellBank = { Player = 0 }, SpellBookItemType = { Spell = 1 } }
C_SpellBook = {
  GetNumSpellBookSkillLines = function() return 1 end,
  GetSpellBookSkillLineInfo = function() return { itemIndexOffset = 5, numSpellBookItems = 2 } end,
  GetSpellBookItemInfo = function(index, bank)
    if bank ~= 0 then return nil end
    return { itemType = 1, name = index == 6 and "Frost Nova" or "Passive", isPassive = index == 7 }
  end,
}
UI:RefreshMaker()
check("Maker reads active spells from the modern spellbook API",
  #UI.makerList.items == 1 and UI.makerList.items[1].name == "Frost Nova")

do
  local maker = MV:GetMaker()
  local oldMacro, oldBuild = MV.GetMacro, MV.BuildMakerMacro
  local previous = { maker.macroIndex, maker.builtName, maker.builtBody, maker.builtIcon, maker.builtScope,
    maker.builtRecipe, maker.builtDraftIcon }
  local built
  MV.GetMacro = function(_, index)
    if built and index == built.index then return built end
    return oldMacro(MV, index)
  end
  MV.BuildMakerMacro = function()
    local icon = maker.icon or maker.steps[1].icon or 134400
    built = { index = 19, name = maker.name, body = MV:ComposeMaker(), icon = icon, scope = maker.scope }
    maker.macroIndex, maker.builtName, maker.builtBody = built.index, built.name, built.body
    maker.builtIcon, maker.builtScope = built.icon, built.scope
    maker.builtRecipe, maker.builtDraftIcon = MV:ExportMakerString(), icon
    return built.index
  end
  UI.makerPrimary.scripts.OnClick()
  check("building promotes the verified Maker macro to the gold Pick up action",
    UI.makerPrimary:GetLabel() == "Pick up" and UI.makerAction == "pickup")
  local stubGetLabel = UI.makerPrimary.GetLabel
  UI.makerPrimary.GetLabel = function() error("GetLabel is unavailable on the client button") end
  local hoverWorked = pcall(UI.makerPrimary.scripts.OnEnter, UI.makerPrimary)
  UI.makerPrimary.GetLabel = stubGetLabel
  check("the Maker action tooltip reads the visible label through its font string", hoverWorked)
  built.body = built.body .. string.char(10)
  UI:RefreshMaker()
  check("Maker offers Pick up when the client adds a trailing newline after reload",
    UI.makerPrimary:GetLabel() == "Pick up" and UI.makerAction == "pickup")
  check("Maker exposes the verified saved output", UI.makerViewOutput:IsShown())
  local oldList = MV.GetMacros
  local oldCursor, oldPickup = GetCursorInfo, PickupMacro
  local saved = { [built.index] = built }
  for i = 20, 37 do
    saved[i] = { index = i, name = "Saved " .. i, body = "/cast Fireball", icon = 135812, scope = "account" }
  end
  MV.GetMacro = function(_, index) return saved[index] or oldMacro(MV, index) end
  MV.GetMacros = function()
    local macros = {}
    for i = 19, 37 do macros[#macros + 1] = saved[i] end
    for _, macro in ipairs(oldList(MV)) do macros[#macros + 1] = macro end
    return macros
  end
  local picked, cursor = nil, nil
  PickupMacro = function(index) picked, cursor = index, "macro"; return true end
  GetCursorInfo = function() return cursor, picked end
  UI.frame:Show()
  UI.makerPrimary.scripts.OnClick()
  local grid = assert(UI.makerPickupGrid, UI.status:GetText())
  check("Pick up opens an action grid with the verified output's icon selected",
    grid and grid:IsShown() and grid.selected == built and not picked and #grid.macros == 20
      and grid.slots[1].icon:GetTexture() == built.icon and grid.selectionLabel:GetText() == built.name)
  check("the pickup grid is above the Maker inspector",
    UI.frame.frameStrata == "DIALOG" and grid.frameStrata == "FULLSCREEN_DIALOG")
  check("pickup icons have square click and drag targets and use a six-column grid",
    grid.slots[1].width == grid.slots[1].height and grid.slots[1].dragButtons[1] == "LeftButton"
      and grid.slots[7].points[1].x == grid.slots[1].points[1].x
      and grid.slots[7].points[1].y < grid.slots[1].points[1].y)
  grid.next.scripts.OnClick()
  check("the last pickup page displays just the remaining two macros",
    grid.pageLabel:GetText() == "2 / 2" and grid.slots[2]:IsShown() and not grid.slots[3]:IsShown()
      and grid.previous.enabled and not grid.next.enabled)
  grid.search:SetText("  sAvEd 37  ")
  grid.search.scripts.OnTextChanged(grid.search)
  check("pickup search finds a macro on a later page and shows only the match",
    grid.selected == saved[37] and grid.page == 1 and not grid.next:IsShown()
      and not grid.slots[2]:IsShown() and grid.clearSearch:IsShown())
  grid.search:SetText("[missing")
  grid.search.scripts.OnTextChanged(grid.search)
  check("an empty pickup search result has no draggable selection",
    grid.empty:IsShown() and not grid.selected and not grid.slots[1]:IsShown() and not grid.slots[1].macro)
  grid.clearSearch.scripts.OnClick()
  grid.search.scripts.OnTextChanged(grid.search)
  check("clearing search brings the built macro back first",
    grid.selected == built and grid.placeholder:IsShown() and not grid.empty:IsShown())
  cursor = "item"
  grid.slots[1].scripts.OnMouseWheel(grid.slots[1], -1)
  check("pickup wheel leaves icons in place while the cursor holds something", grid.page == 1)
  cursor = nil
  grid.slots[1].scripts.OnMouseWheel(grid.slots[1], -1)
  check("pickup wheel moves between pages directly from the icon grid", grid.page == 2)
  grid.previous.scripts.OnClick()
  local slot = grid.slots[2]
  slot.scripts.OnMouseDown(slot, "LeftButton")
  slot.scripts.OnClick(slot)
  check("clicking a pickup icon changes selection without putting anything on the cursor",
    grid.selected == saved[20] and grid.selectionLabel:GetText() == saved[20].name and not picked)
  slot.scripts.OnMouseDown(slot, "LeftButton")
  saved[20] = { index = 20, name = "Renamed", body = "/cast Fireball", icon = 135812, scope = "account" }
  UI:RefreshMaker()
  slot.scripts.OnDragStart(slot)
  check("a refreshed pickup tile refuses a drag started before its macro was renamed",
    not picked and grid:IsShown() and grid.selected == built and slot.macro == saved[20])
  cursor = "item"
  slot.scripts.OnDragStart(slot)
  check("pickup grid does not overwrite an occupied WoW cursor", not picked and grid:IsShown())
  cursor = nil
  slot.scripts.OnDragStart(slot)
  check("dragging a saved icon picks up that native macro and keeps its source visible through the drag",
    picked == 20 and grid:IsShown() and UI.frame:IsShown() and slot.dragMacro == saved[20])
  local oldTimer, settleDrag = C_Timer, nil
  C_Timer = { After = function(delay, callback) if delay == 0 then settleDrag = callback end end }
  slot.scripts.OnDragStop(slot)
  check("the pickup grid remains visible until the drag release is processed",
    settleDrag and grid:IsShown() and UI.frame:IsShown())
  settleDrag()
  C_Timer = oldTimer
  check("an unplaced macro still shows the cursor banner after the drag ends",
    not grid:IsShown() and not UI.frame:IsShown()
      and UI.pickupHint:IsShown() and UI.pickupHint.title:GetText() == "Renamed on your cursor")
  UI.pickupHint:Hide()
  UI.frame:Show()
  picked, cursor = nil, nil
  UI.makerPrimary.scripts.OnClick()
  check("reopening the grid returns to the newly built icon", grid:IsShown() and grid.selected == built)
  UI:SwitchTab("macros")
  check("leaving Maker closes its pickup grid", not grid:IsShown())
  UI:SwitchTab("maker")
  UI:OpenMakerConditions(1, UI.makerRows[1])
  local conditionStep = UI.makerCondStep
  GamepadMainActionBarFrame = CreateFrame("Frame", nil, UIParent)
  UI.makerPrimary.scripts.OnClick()
  check("Gamepad pickup exposes the entire action bar and keeps the grid draggable",
    grid:IsShown() and not UI.frame:IsShown() and grid:GetParent() == UIParent
      and grid.points[#grid.points].point == "TOP" and grid.hint:GetText():find("Gamepad slot", 1, true))
  grid:Hide()
  check("closing the standalone pickup grid restores Maker and its selected Conditions",
    not grid:IsShown() and UI.frame:IsShown() and UI.makerCondStep == conditionStep)
  UI.makerPrimary.scripts.OnClick()
  MV:Toggle()
  check("the addon toggle dismisses standalone pickup without reopening Maker",
    not grid:IsShown() and not UI.frame:IsShown())
  UI:Show("maker")
  UI.makerPrimary.scripts.OnClick()
  grid.slots[1].scripts.OnDragStart(grid.slots[1])
  cursor = nil
  grid.slots[1].scripts.OnDragStop(grid.slots[1])
  check("a completed Gamepad drop keeps Maker closed and clears the pickup grid",
    picked == built.index and not grid:IsShown() and not UI.frame:IsShown() and not UI.pickupHint:IsShown())
  GamepadMainActionBarFrame:Hide()
  UI:Show("maker")
  picked = nil
  UI.makerPrimary.scripts.OnClick()
  check("the regular bar uses the grid attached to Maker",
    grid:GetParent() == UI.frame and grid.points[#grid.points].rel == UI.makerPrimary and UI.frame:IsShown())
  MV:SetMakerStepTarget(1, "mouseover")
  grid.slots[1].scripts.OnDragStart(grid.slots[1])
  check("changing the draft before dragging closes the pickup grid and requires a rebuild",
    not picked and not grid:IsShown() and UI.makerPrimary:GetLabel() == "Rebuild macro")
  MV:SetMakerStepTarget(1, "clear")
  UI:RefreshMaker()
  GetCursorInfo, PickupMacro = oldCursor, oldPickup
  UI.makerViewOutput.scripts.OnClick()
  check("Maker opens the exact saved output in My macros",
    UI.activeTab == "macros" and UI.selectedMacroIndex == built.index)
  MV.GetMacros = oldList
  UI:SwitchTab("maker")
  MV:SetMakerStepTarget(1, "mouseover")
  UI:RefreshMaker()
  check("changing a spell's target promotes Rebuild macro",
    UI.makerPrimary:GetLabel() == "Rebuild macro" and UI:MakerPickupProblem(maker, MV:ComposeMaker()) ~= nil)
  MV:SetMakerStepTarget(1, "clear")
  MV:SetMakerMode("sequence")
  UI:RefreshMaker()
  UI.makerPrimary.scripts.OnClick()
  check("the gold Review action names the offending sequence step",
    UI.makerPrimary:GetLabel() == "Review step 2" and UI.makerReviewStep == 2)
  MV:SetMakerMode("priority")
  maker.macroIndex, maker.builtName, maker.builtBody, maker.builtIcon, maker.builtScope,
    maker.builtRecipe, maker.builtDraftIcon = table.unpack(previous, 1, 7)
  MV.GetMacro, MV.BuildMakerMacro = oldMacro, oldBuild
  UI:SwitchTab("sheet")
  UI:SwitchTab("maker")
end

do
  local steps = MV:GetMaker().steps
  UI:OpenMakerBlockDialog()
  local dialog = UI.makerBlockDialog
  check("a block defaults to the entire sequence", dialog.firstBox:GetText() == "1"
    and dialog.lastBox:GetText() == tostring(#steps))
  dialog.nameBox:SetText("Fireball and macro")
  dialog.lastBox:SetText("2")
  dialog.submit.scripts.OnClick()
  check("saving a block reveals its skill icon and count",
    not dialog:IsShown() and UI.makerSource == "blocks" and #UI.makerList.items == 1
      and UI.makerList.rows[1].tag:GetText() == "2 steps")
  local blockRow = UI.makerList.rows[1]
  check("the block row supports both clicks and the icon also supports drag",
    blockRow.clickButtons[2] == "RightButtonUp" and blockRow.node.clickButtons[2] == "RightButtonUp"
      and blockRow.node.scripts.OnDragStart and blockRow.scripts.OnClick and not blockRow.scripts.OnDragStart)
  bounds(UI.makerRows[1], 45, 65)
  cursorY = 55
  blockRow.node.scripts.OnDragStart()
  check("a dragged block previews the full insertion", UI.makerDropMarker:IsShown())
  blockRow.node.scripts.OnDragStop()
  check("dropping a block before step one inserts both steps in order",
    #steps == 5 and steps[1].value == "Fireball" and steps[2].value == "SixteenCharNames"
      and steps[3].value == "Fireball" and UI.makerAction ~= "pickup")
  blockRow.scripts.OnMouseDown(blockRow, "LeftButton")
  blockRow.scripts.OnClick(blockRow, "LeftButton")
  UI:CancelDrag()
  check("clicking a block row after an icon drag appends fresh copies",
    #steps == 7 and steps[6].value == "Fireball" and steps[7].value == "SixteenCharNames")
  check("undo is available after inserting a block", UI.makerBlockUndo:IsShown())
  UI.makerBlockUndo.scripts.OnClick()
  check("Undo insert removes only the most recent copies",
    #steps == 5 and steps[1].value == "Fireball" and steps[2].value == "SixteenCharNames"
      and not UI.makerBlockUndo:IsShown())
  UI.makerCopiesBox:SetText("2")
  blockRow.node.scripts.OnDragStart()
  blockRow.node.scripts.OnDragStop()
  check("Copies per drop expands a dragged block twice",
    #steps == 9 and steps[1].value == "Fireball" and steps[2].value == "SixteenCharNames"
      and steps[3].value == "Fireball" and steps[4].value == "SixteenCharNames")
  UI.makerBlockUndo.scripts.OnClick()
  check("Undo insert removes the whole repeated batch", #steps == 5 and not UI.makerBlockUndo:IsShown())
  UI.makerCopiesBox:SetText("1")
  blockRow.scripts.OnClick(blockRow, "RightButton")
  check("right-click asks before removing the saved block",
    dialog:IsShown() and MV:GetMakerBlocks()["fireball and macro"] ~= nil)
  dialog.submit.scripts.OnClick()
  check("confirming removal leaves inserted nodes in the tree",
    #UI.makerList.items == 0 and #steps == 5 and not dialog:IsShown())
  for _, index in ipairs({ 2, 1 }) do MV:RemoveMakerStep(index) end
end

do
  local previousCursor, previousClear, previousItem = GetCursorInfo, ClearCursor, C_Item
  local cleared
  GetCursorInfo = function()
    if not cleared then return "item", 5512, "[Healthstone]" end
  end
  ClearCursor = function() cleared = true end
  C_Item = {
    GetItemInfo = function() return "Healthstone" end,
    GetItemIconByID = function() return 538745 end,
  }
  UI:RefreshMaker()
  UI.makerGaps[2].scripts.OnReceiveDrag()
  local node = UI.makerRows[2]
  check("a bag item dropped on a gap opens the item inspector and releases the cursor",
    cleared and node.text:GetText() == "Healthstone" and node.stepIcon == 538745
      and node.cond:IsShown() and UI.makerCondStep == 2 and UI.makerCondHeader:GetText() == "Healthstone")
  UI:MakerRemoveStep(2)
  GetCursorInfo, ClearCursor, C_Item = previousCursor, previousClear, previousItem
end

UI:SwitchTab("macros")
local deletedIndex
DeleteMacro = function(index) deletedIndex = index end
UI:DeleteSelected()
check("Delete asks before calling the client", deletedIndex == nil and UI.macroDeleteRequest ~= nil)
UI:SwitchTab("editor")
UI:SwitchTab("macros")
UI:DeleteSelected()
check("leaving My macros cancels the pending confirmation", deletedIndex == nil)
UI:DeleteSelected()
check("confirming Delete calls the client for the selected macro", deletedIndex == wideMacro.index)

check("the new layout defaults to the full workspace", not UI.guide:IsShown())
UI.guideToggle.scripts.OnClick()
check("the guide can be restored", UI.guide:IsShown() and not MacroVaultProDB.hideGuide)
UI.guideToggle.scripts.OnClick()
check("hiding the guide expands the workspace",
  not UI.guide:IsShown() and UI.guideToggle:GetLabel() == "Show guide" and MacroVaultProDB.hideGuide)
UI:SwitchTab("sheet")
local sheetSource = UI.sheetList.rows[1]
check("Sheet source labels select the macro and the icon can be dragged",
  sheetSource.scripts.OnClick == sheetSource.node.scripts.OnClick and sheetSource.scripts.OnClick ~= nil
    and sheetSource.scripts.OnDragStart == nil and sheetSource.node.scripts.OnDragStart ~= nil)
check("Sheet cells are square targets and the Save layout label is clickable",
  sheetSlot.width == sheetSlot.height and saveButton.hitInsets[2] == 0)
sheetSource.scripts.OnMouseDown(sheetSource, "LeftButton")
sheetSource.scripts.OnClick(sheetSource)
local emptySlot
for index, slot in ipairs(UI.sheetSlots) do
  if not UI:GetSheet()[index] then emptySlot = slot break end
end
if emptySlot then emptySlot.scripts.OnClick(emptySlot, "LeftButton") end
check("click placement puts the selected macro in an empty Sheet slot",
  emptySlot and UI:GetSheet()[emptySlot.sheetSlot]
    and UI:GetSheet()[emptySlot.sheetSlot].name == wideMacro.name)
if emptySlot then
  local undoBeforeNoOp = UI.sheetUndo
  UI:DropOnSlot(emptySlot.sheetSlot, { macro = wideMacro })
  check("dropping the same macro in its own slot preserves the prior undo",
    undoBeforeNoOp ~= nil and UI.sheetUndo == undoBeforeNoOp)
end
do
  local staleSlot, validSlot = UI.sheetSlots[1], emptySlot
  local sheet = UI:GetSheet()
  local oldEntry, oldUndo = sheet[staleSlot.sheetSlot], UI.sheetUndo
  local missing = { name = "Unresolvable macro", scope = "char" }
  sheet[staleSlot.sheetSlot] = missing
  UI:RefreshSheet()
  sheetSource.scripts.OnClick(sheetSource)
  staleSlot.scripts.OnClick(staleSlot, "LeftButton")
  check("Sheet click placement repairs a missing macro and still enforces one slot per macro",
    UI:GetSheet()[staleSlot.sheetSlot].name == wideMacro.name
      and (validSlot == staleSlot or not UI:GetSheet()[validSlot.sheetSlot]))
  UI:UndoSheet()
  check("undo restores the original missing reference and the previous macro position",
    UI:GetSheet()[staleSlot.sheetSlot].name == missing.name
      and (validSlot == staleSlot or UI:GetSheet()[validSlot.sheetSlot].name == wideMacro.name))
  UI:GetSheet()[staleSlot.sheetSlot], UI.sheetUndo = oldEntry, oldUndo
  UI:SaveSheet()
  UI:RefreshSheet()
end
sheetSource.scripts.OnClick(sheetSource)
UI.search:SetText("an impossible macro name")
UI.search.scripts.OnTextChanged(UI.search)
check("filtering out the selected Sheet source clears the pending placement",
  not UI.sheetPlacement and UI.sheetPlacementHint:GetText() == "Select or drag a macro to an empty slot.")
UI.search:SetText("")
UI.search.scripts.OnTextChanged(UI.search)

do
  local characterDB = MacroVaultProCharacterDB
  local sharedSheet, sharedUndo, undoCache = UI.sheet, UI.sheetUndo, UI.sheetUndoByScope
  local sharedSaved = MacroVaultProDB.sheet
  local sharedCount = UI:SheetCount()
  local scopeButtons = UI.sheetScopeButtons
  UI.sheetPlacement = wideMacro
  UI:PressDrag({ macro = wideMacro })
  scopeButtons.char.scripts.OnClick()
  check("a first-use character layout is empty and releases a pending Shared drag",
    UI:SheetScope() == "char" and UI:SheetCount() == 0 and not UI.sheetPlacement and not UI.pressDrag)
  UI:DropOnSlot(36, { macro = wideMacro })
  local characterUndo = UI.sheetUndo
  check("character edits save to the character database and preserve the legacy Shared layout",
    MacroVaultProCharacterDB.sheet[36].name == wideMacro.name and MacroVaultProDB.sheet == sharedSaved)
  scopeButtons.shared.scripts.OnClick()
  check("Shared restores the selected layout and its own Undo",
    UI:SheetScope() == "shared" and UI:SheetCount() == sharedCount and UI.sheetUndo == sharedUndo)
  scopeButtons.char.scripts.OnClick()
  check("switching back restores the character slot and its own Undo",
    UI:GetSheet()[36].name == wideMacro.name and UI.sheetUndo == characterUndo)
  UI:UndoSheet()
  check("undoing in a character layout leaves Shared untouched",
    UI:SheetCount() == 0 and MacroVaultProDB.sheet == sharedSaved)
  local importSource = {
    [7] = { name = wideMacro.name, scope = wideMacro.scope },
    [8] = { name = "Unknown character macro", scope = "char" },
  }
  MacroVaultProDB.sheet = importSource
  UI:RefreshSheet()
  check("Copy Shared appears on an empty character Sheet", UI.sheetCopyButton:IsShown())
  UI.sheetCopyButton.scripts.OnClick()
  check("copy preserves slot numbers and skips unavailable macros",
    UI:SheetCount() == 1 and UI:GetSheet()[7].name == wideMacro.name and not UI:GetSheet()[8]
    and importSource[8] and not UI.sheetCopyButton:IsShown() and not UI:CopySharedSheet())
  UI:UndoSheet()
  check("Undo reverses the entire copy without editing the shared slots",
    UI:SheetCount() == 0 and MacroVaultProDB.sheet == importSource)
  MacroVaultProDB.sheet = sharedSaved
  UI:DropOnSlot(36, { macro = wideMacro })
  local firstCharacter = MacroVaultProCharacterDB
  MacroVaultProCharacterDB = nil
  UI.sheet, UI.sheetUndo, UI.sheetUndoByScope = nil, nil, nil
  check("another character starts in Shared with no personal layout yet",
    UI:SheetScope() == "shared" and UI:SheetCount() == sharedCount)
  scopeButtons.char.scripts.OnClick()
  check("another character's personal layout has no entry from the first character", UI:SheetCount() == 0)
  MacroVaultProCharacterDB = firstCharacter
  UI.sheet, UI.sheetUndo, UI.sheetUndoByScope = nil, nil, nil
  check("a new session reloads the first character's layout and scope",
    UI:SheetScope() == "char" and UI:GetSheet()[36].name == wideMacro.name)
  MacroVaultProCharacterDB = characterDB
  UI.sheet, UI.sheetUndo, UI.sheetUndoByScope = sharedSheet, sharedUndo, undoCache
  UI:RefreshSheet()
end

do
  SLASH_MVP_SYNTAX1, SLASH_MVP_SYNTAX2 = "/mvptestalias", "/MVPTESTALIAS"
  local entries = MV:MacroSyntaxCatalog({ { name = "Fireball", icon = 1 } })
  local byName, aliasCount = {}, 0
  for _, item in ipairs(entries) do
    byName[item.name] = item
    if item.name == "/mvptestalias" then aliasCount = aliasCount + 1 end
  end
  check("each requested slash shortcut and every distinct discovered alias has an icon",
    byName["/help"].icon and byName["/s"].icon and byName["/p"].icon and byName["/g"].icon and aliasCount == 1)
  local function compose(...)
    local chips = {}
    for _, name in ipairs({ ... }) do chips[#chips + 1] = assert(byName[name], name) end
    return MV:ComposeSyntaxLine(chips)
  end
  check("the readable action line compiles targets and native conditionals",
    compose("Fireball", "If", "Target", "Is", "Hostile", "And", "Living") == "/cast [@target,harm,nodead] Fireball")
  local result, problem = compose("Attack", "If", "Target", "Is", "Under", "35%", "Health")
  check("health thresholds explain why they cannot compile to a macro", result == nil and problem:find("health percentage", 1, true))
  check("an alias may take explicit text without being run",
    MV:ComposeSyntaxLine({ byName["/g"], { text = "Hello guild", role = "raw" } }) == "/g Hello guild")
  check("a condition list rejects conflicting choices and competing targets",
    compose("Attack", "If", "Hostile", "And", "Friendly") == nil and compose("Attack", "If", "Target", "And", "Focus") == nil)
  check("a Lua expression and its leading command remain separate draggable pieces",
    compose("/run", "Print values") == "/run print(value)")

  UI:SwitchTab("editor")
  UI:ShowSyntaxPalette(true)
  check("the unfiltered catalog renders a bounded first page",
    #UI.syntaxEntries > #UI.syntaxList.items and #UI.syntaxList.items == 16 and UI.syntaxList.rows[16].node.scripts.OnDragStart)
  UI.syntaxSearch:SetText("/mvptestalias")
  UI.syntaxSearch.scripts.OnTextChanged(UI.syntaxSearch)
  local aliasRow = UI.syntaxList.rows[1]
  check("a search result can be clicked on the row and dragged from its icon",
    #UI.syntaxList.items == 1 and aliasRow.scripts.OnClick == aliasRow.node.scripts.OnClick
      and aliasRow.scripts.OnClick and aliasRow.node.scripts.OnDragStart and not aliasRow.scripts.OnDragStart)
  UI.dragConsumedClick = nil
  aliasRow.scripts.OnClick()
  check("clicking a catalog alias adds a draggable stage chip and previews the command",
    UI.syntaxChips[1].text == "/mvptestalias" and UI.syntaxButtons[1].scripts.OnDragStart
      and UI.syntaxResult:GetText() == "/mvptestalias")

  local editor = UI.editorBody
  editor.GetCursorPosition = function(self) return self.cursor or 0 end
  editor.SetCursorPosition = function(self, cursor) self.cursor = cursor end
  editor.Insert = function(self, value)
    local text, cursor = self:GetText() or "", self:GetCursorPosition()
    self:SetText(text:sub(1, cursor) .. value .. text:sub(cursor + 1))
    self.scripts.OnTextChanged(self)
  end
  editor:SetText("#showtooltip" .. NL .. "/cast Fireball")
  editor:SetCursorPosition(2)
  UI.syntaxInsertButton.scripts.OnClick()
  check("inserting keeps adjacent existing macro lines and marks the draft unsaved",
    editor:GetText() == "#showtooltip" .. NL .. "/mvptestalias" .. NL .. "/cast Fireball" and UI.editorDraftIndicator:IsShown())

  local previousCursor, previousClear = GetCursorInfo, ClearCursor
  local cleared = false
  GetCursorInfo = function() return "item", 117, "[Tough Jerky]" end
  ClearCursor = function() cleared = true end
  UI:TakeSyntaxCursor(true)
  check("a native bag item becomes a staged use action and releases the source cursor",
    cleared and UI.syntaxChips[2].text == "/use item:117" and UI.syntaxChips[2].name == "Tough Jerky")
  GetCursorInfo, ClearCursor = previousCursor, previousClear
end

do
  MacroVaultProDB.welcomeHidden = nil
  UI.frame:Hide()
  local eventFrame
  for _, region in ipairs(REGIONS) do
    if region.scripts.OnEvent then eventFrame = region; break end
  end
  local priorTimer, startup = C_Timer, nil
  C_Timer = { After = function(_, callback) startup = callback end }
  eventFrame.scripts.OnEvent(eventFrame, "PLAYER_ENTERING_WORLD")
  check("the welcome waits for the game UI to enter the world", startup and not UI.frame:IsShown())
  startup()
  C_Timer = priorTimer
  local welcome = UI.panels.welcome
  local dismiss = UI.frame.welcomeClose
  local checkbox = UI.welcomeCheckbox
  check("welcome opens unchecked when no preference is saved",
    UI.frame:IsShown() and welcome:IsShown() and UI.activeTab == "welcome" and not checkbox:GetChecked())
  local presetCard, preferenceLabel
  for _, region in ipairs(REGIONS) do
    if region:GetText() == "Start with a class preset" then presetCard = region.parent end
    if region:GetText() == "Skip Welcome on startup" then preferenceLabel = region end
  end
  check("the Welcome page has no duplicate guide or search bar",
    not UI.guide:IsShown() and not UI.guideToggle:IsShown() and not UI.search:IsShown())
  check("the preset card and opt-out label are inside their hit targets",
    presetCard and presetCard.hitInsets[2] == 0 and preferenceLabel
      and preferenceLabel.parent:GetWidth() >= preferenceLabel:GetStringWidth() + 5)
  check("welcome has a visible square X at the top right",
    dismiss == UI.frame.close and dismiss:IsShown()
      and dismiss.width == dismiss.height and dismiss.points[1].point == "TOPRIGHT"
      and dismiss.actionIcon:IsShown() and dismiss.actionIcon:GetTexture() == MV.Skin.Glyph("close"))
  dismiss.scripts.OnClick()
  UI:ShowWelcome()
  check("welcome only shows automatically once per load", not UI.frame:IsShown())
  SlashCmdList.MACROVAULTPRO("welcome")
  preferenceLabel.parent.scripts.OnClick()
  check("the preference label toggles and saves the same checkbox preference",
    checkbox:GetChecked() and MacroVaultProDB.welcomeHidden == true)
  presetCard.scripts.OnClick()
  check("the preset card switches to Library within the same window",
    UI.frame:IsShown() and not welcome:IsShown() and UI.activeTab == "library" and UI.guideToggle:IsShown())
  UI.tabs.welcome.scripts.OnClick()
  check("the first tab remains clickable after opting out", welcome:IsShown() and checkbox:GetChecked())
  dismiss.scripts.OnClick()
  UI.welcomeShown = nil
  UI:ShowWelcome()
  check("the saved opt-out skips the next automatic welcome",
    MacroVaultProDB.welcomeHidden == true and not UI.frame:IsShown())
  SlashCmdList.MACROVAULTPRO("")
  check("opening normally after opting out resumes the last work tab",
    UI.frame:IsShown() and UI.activeTab == "library" and MacroVaultProDB.tab == "library")
  SlashCmdList.MACROVAULTPRO("welcome")
  check("the welcome command reopens with the saved checkbox state",
    welcome:IsShown() and checkbox:GetChecked())
  checkbox:SetChecked(false)
  checkbox.scripts.OnClick(checkbox)
  dismiss.scripts.OnClick()
  UI.welcomeShown = nil
  UI:ShowWelcome()
  check("unchecking re-enables the next startup welcome",
    welcome:IsShown() and MacroVaultProDB.welcomeHidden == nil)
end

do
  UI:Show("maker")
  UI.makerDraftButton.scripts.OnClick()
  local dialog = UI.makerDraftDialog
  check("Drafts opens from Maker and selects the shared workbench",
    dialog and dialog:IsShown() and dialog.list.items[1].name == "Shared workbench"
    and dialog.list.selectedKey == "" and not dialog.rename:IsShown())
  UI:BeginMakerDraftName("new")
  dialog.input:SetText("UI test draft")
  dialog.submit.scripts.OnClick()
  check("Create opens the new draft and closes the chooser",
    not dialog:IsShown() and MV:ActiveMakerDraft() == "ui test draft" and #MV:GetMaker().steps == 0)
  MV:AddMakerStep("spell", "Fireball", 135812)
  UI:OpenMakerDrafts()
  check("the chooser highlights the open draft and shows its step count",
    dialog.list.rows[2].tag:GetText() == "1 step · Open" and dialog.list.selectedKey == "ui test draft")
  dialog.remove.scripts.OnClick()
  check("Remove asks for confirmation without altering the current draft",
    dialog.removing == "ui test draft" and #MV:GetMaker().steps == 1)
  UI.tabs.library.scripts.OnClick()
  check("leaving Maker closes the draft chooser", not dialog:IsShown())
  UI.tabs.maker.scripts.OnClick()
  UI.makerDraftButton.scripts.OnClick()
  check("reopening drafts cancels the previous confirmation", not dialog.removing)
  dialog.remove.scripts.OnClick()
  dialog.remove.scripts.OnClick()
  check("confirming removal switches back to the shared workbench",
    not dialog:IsShown() and MV:ActiveMakerDraft() == "" and #MV:ListMakerDrafts() == 1)
end

do
  UI:Show("maker")
  local original = MV:GetMaker()
  UI:ShareMaker()
  local text = table.concat({ "MVPSEQ1", "Practice", "priority", "none", "s:Fireball", "m:Missing" }, "|")
  UI.makerShareBox:SetText(text)
  UI.makerShareBox.scripts.OnTextChanged()
  check("the import preview identifies the draft, mode, spell count, and unavailable macro",
    UI.makerSharePreview:GetText():find("Practice", 1, true)
    and UI.makerSharePreview:GetText():find("Priority", 1, true)
    and UI.makerSharePreview:GetText():find("1 spell", 1, true)
    and UI.makerShareMissing[1] == "Missing (any scope)" and UI.makerShareMissingButton:IsShown())
  UI:LoadMakerShareDraft()
  check("importing as a new draft opens it without replacing the shared steps",
    MV:ActiveMakerDraft() == "practice import" and #MV:GetMaker().steps == 2
    and original ~= MV:GetMaker() and not UI.makerShare:IsShown())
  UI:OpenMakerStepActions(1)
  check("a step menu explains the first-row move boundary",
    UI.actionMenu.buttons[1].action.blocked == "This is the first step.")
  MV:ToggleMakerStepCondition(1, "harm")
  UI.actionMenu.buttons[3].scripts.OnClick()
  check("duplicating from the menu retains the step's options",
    #MV:GetMaker().steps == 3 and MV:MakerStepHasCondition(MV:GetMaker().steps[2], "harm"))
  UI:MakerRemoveStep(2)
  UI.makerUndoStep.scripts.OnClick()
  check("the visible Undo control restores the removed conditioned step",
    #MV:GetMaker().steps == 3 and MV:MakerStepHasCondition(MV:GetMaker().steps[2], "harm"))
  MV:RemoveMakerDraft("practice import")
  UI:RefreshMaker()

  UI:OpenNavigation()
  UI.navigation.input:SetText("grid")
  UI.navigation.input.scripts.OnTextChanged()
  check("navigation matches a task and enters its tab by keyboard",
    UI.navigation.list.items[1].key == "sheet")
  UI.navigation.input.scripts.OnEnterPressed()
  check("navigation closes when a result opens", UI.activeTab == "sheet" and not UI.navigation:IsShown())
  local beforeSheet, beforeUndo = UI:GetSheet(), UI.sheetUndo
  UI.sheet = { [2] = { name = "ZZZ missing", scope = "char" }, [5] = { name = "AAA missing", scope = "char" } }
  UI:OpenSheetLayoutActions()
  UI.actionMenu.buttons[3].scripts.OnClick()
  check("sorting preserves empty slots and Undo restores the order",
    not UI:GetSheet()[1] and UI:GetSheet()[2].name == "AAA missing" and UI:UndoSheet()
      and UI:GetSheet()[2].name == "ZZZ missing")
  UI:OpenSheetLayoutActions()
  UI.actionMenu.buttons[5].scripts.OnClick()
  check("clearing missing entries first asks for a counted confirmation",
    UI:SheetCount() == 2 and UI.actionMenu.buttons[1].action.label == "Clear 2 unavailable")
  UI.actionMenu.buttons[1].scripts.OnClick()
  check("confirming clears only the unavailable references and can be undone",
    UI:SheetCount() == 0 and UI:UndoSheet() and UI:SheetCount() == 2)
  UI.sheet, UI.sheetUndo = beforeSheet, beforeUndo
  UI:SaveSheet()

  UI:SwitchTab("macros")
  UI:SetMacroFilter("account")
  local correctScope = true
  for _, macro in ipairs(UI.macroList.items) do correctScope = correctScope and macro.scope == "account" end
  check("account filter shows only account macros", #UI.macroList.items > 0 and correctScope)
  UI:SetMacroFilter("all")
  UI:SwitchTab("editor")
  local body = UI.editorBody
  body.GetCursorPosition = body.GetCursorPosition or function() return 0 end
  body:SetText("/cast Fireball  ")
  UI:OpenEditorTextActions()
  UI.actionMenu.buttons[5].scripts.OnClick()
  check("Editor removes trailing spaces while retaining the command", body:GetText() == "/cast Fireball")
  UI:OpenEditorTextActions()
  UI.actionMenu.buttons[7].scripts.OnClick()
  check("Editor Undo restores the pre-action body", body:GetText() == "/cast Fireball  ")
end

return table.concat(log, NL) .. NL .. (FAILED and "RESULT FAIL" or "RESULT PASS")
`;

const L = lauxlib.luaL_newstate();
lualib.luaL_openlibs(L);

// Each addon file runs as its own chunk with the argument the client passes, so
// its file-scope locals stay separate the way they do in the client.
const src = stubs
  + "\nlocal function __core(...)\n" + fs.readFileSync(corePath, "utf8")
  + "\nend\n__core('MacroVaultPro', {})\n"
  + "local function __library(...)\n" + fs.readFileSync(libraryPath, "utf8")
  + "\nend\n__library('MacroVaultPro', MacroVaultPro)\n"
  + "local function __classPresets(...)\n" + fs.readFileSync(presetsPath, "utf8")
  + "\nend\n__classPresets('MacroVaultPro', MacroVaultPro)\n"
  + "local function __skin(...)\n" + fs.readFileSync(skinPath, "utf8")
  + "\nend\n__skin('MacroVaultPro', MacroVaultPro)\n"
  + "local function __ui(...)\n" + fs.readFileSync(uiPath, "utf8")
  + "\nend\n__ui('MacroVaultPro', MacroVaultPro)\n"
  + tests;

if (lauxlib.luaL_loadstring(L, to_luastring(src)) !== lua.LUA_OK) {
  console.log("FAIL load: " + to_jsstring(lua.lua_tostring(L, -1)));
  process.exit(1);
}
if (lua.lua_pcall(L, 0, 1, 0) !== lua.LUA_OK) {
  console.log("FAIL runtime: " + to_jsstring(lua.lua_tostring(L, -1)));
  process.exit(1);
}

const out = to_jsstring(lua.lua_tostring(L, -1));
console.log(out);
if (out.indexOf("RESULT PASS") === -1) process.exit(1);
