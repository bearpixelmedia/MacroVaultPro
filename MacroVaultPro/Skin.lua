-- MacroVaultPro visual primitives. Each interactive surface owns its paint so
-- client button templates cannot place a state texture over its label.
local ADDON_NAME, MV = ...
local Skin = {}
MV.Skin = Skin

-- Resolved by Polestar 0.4.3.1 with both the Aurora scheme and skin selected.
-- The original fixture compares these values with Theme.Palette().
Skin.colors = {
	accent = { 69/255, 242/255, 199/255, 1 },
	accentLine = { 69/255, 242/255, 199/255, 166/255 },
	bg = { 9/255, 12/255, 28/255, 247/255 },
	border = { 220/255, 1, 244/255, 0.12 },
	control = { 21/255, 26/255, 55/255, 1 },
	divider = { 69/255, 242/255, 199/255, 51/255 },
	footer = { 7/255, 9/255, 22/255, 1 },
	hover = { 69/255, 242/255, 199/255, 20/255 },
	icon = { 195/255, 204/255, 230/255, 1 },
	manual = { 0.78, 0.68, 1, 1 },
	onAccent = { 2/255, 19/255, 14/255, 1 },
	panel = { 13/255, 17/255, 39/255, 250/255 },
	scrim = { 3/255, 5/255, 13/255, 1 },
	selected = { 69/255, 242/255, 199/255, 38/255 },
	sidebar = { 5/255, 7/255, 15/255, 1 },
	sky = { 16/255, 15/255, 51/255, 1 },
	success = { 0.42, 0.85, 153/255, 1 },
	text = { 242/255, 246/255, 1, 1 },
	textDim = { 195/255, 204/255, 230/255, 1 },
	windowBorder = { 44/255, 36/255, 104/255, 1 },
}
local C = Skin.colors
C.transparent = { 0, 0, 0, 0 }
local MEDIA = "Interface\\AddOns\\" .. ADDON_NAME .. "\\Media\\Aurora\\"
local FONT = MEDIA .. "Inter-Medium.ttf"
local SEMIBOLD = MEDIA .. "Inter-SemiBold.ttf"
Skin.font = FONT

function Skin.Font(region, size, flags, semibold)
	if region:SetFont(semibold and SEMIBOLD or FONT, size, flags or "") == false then
		region:SetFont(STANDARD_TEXT_FONT or "Fonts\\FRIZQT__.TTF", size, flags or "")
	end
end
local PORTRAIT = "Interface\\AddOns\\" .. ADDON_NAME .. "\\Media\\icon.tga"
local UNKNOWN_ICON = "Interface\\Icons\\INV_Misc_QuestionMark"
Skin.PORTRAIT = PORTRAIT
Skin.ICON_UNKNOWN = UNKNOWN_ICON

-- Every control is presented as an action skill: a real icon, a quick-slot
-- ring, and a readable label. Keep this table here so
-- buttons made by every tab resolve the same action to the same visual.
local ACTION_ICONS = {
	{ "confirm delete", "Interface\\Icons\\Ability_Rogue_FeignDeath" },
	{ "delete", "Interface\\Icons\\Ability_Rogue_FeignDeath" },
	{ "clear", "Interface\\Icons\\Spell_Shadow_Teleport" },
	{ "undo", "Interface\\Icons\\Spell_Nature_TimeStop" },
	{ "reload", "Interface\\Icons\\Spell_Nature_TimeStop" },
	{ "previous", "Interface\\Buttons\\UI-SpellbookIcon-PrevPage-Up" },
	{ "next", "Interface\\Buttons\\UI-SpellbookIcon-NextPage-Up" },
	{ "pick up", "Interface\\Icons\\INV_Misc_Bag_10" },
	{ "build", "Interface\\Icons\\Trade_Engineering" },
	{ "make a macro", "Interface\\Icons\\Trade_Engineering" },
	{ "add to maker", "Interface\\Icons\\Trade_Engineering" },
	{ "duplicate", "Interface\\Icons\\INV_Misc_Note_01" },
	{ "copy", "Interface\\Icons\\INV_Misc_Note_01" },
	{ "view saved macro", "Interface\\Icons\\INV_Misc_Note_01" },
	{ "browse presets", "Interface\\Icons\\INV_Misc_Book_09" },
	{ "new macro", "Interface\\Icons\\INV_Misc_Note_05" },
	{ "customize", "Interface\\Icons\\INV_Misc_Note_02" },
	{ "edit", "Interface\\Icons\\INV_Misc_Note_02" },
	{ "save block", "Interface\\Icons\\INV_Misc_Book_11" },
	{ "remove block", "Interface\\Icons\\Ability_Rogue_FeignDeath" },
	{ "save", "Interface\\Icons\\INV_Misc_Note_06" },
	{ "create", "Interface\\Icons\\INV_Misc_Note_05" },
	{ "macro ui", "Interface\\Icons\\INV_Misc_Book_09" },
	{ "macros", "Interface\\Icons\\INV_Misc_Note_01" },
	{ "spells", "Interface\\Icons\\INV_Misc_Book_09" },
	{ "blocks", "Interface\\Icons\\INV_Misc_Book_11" },
	{ "skills", "Interface\\Icons\\INV_Misc_Book_09" },
	{ "syntax", "Interface\\Icons\\INV_Scroll_03" },
	{ "add value", "Interface\\Icons\\INV_Misc_Note_01" },
	{ "insert into macro", "Interface\\Icons\\INV_Misc_Note_05" },
	{ "commands", "Interface\\Icons\\INV_Scroll_03" },
	{ "tokens", "Interface\\Icons\\Ability_Hunter_MarkedForDeath" },
	{ "lua", "Interface\\Icons\\INV_Misc_Spyglass_02" },
	{ "objects", "Interface\\Icons\\INV_Misc_Bag_10" },
	{ "examples", "Interface\\Icons\\INV_Misc_Book_09" },
	{ "my class", "Interface\\Icons\\INV_Misc_Book_09" },
	{ "class packs", "Interface\\Icons\\INV_Misc_Book_11" },
	{ "general", "Interface\\Icons\\INV_Misc_Note_01" },
	{ "open macrovaultpro", PORTRAIT },
	{ "share", "Interface\\Icons\\INV_Letter_15" },
	{ "diagnostic", "Interface\\Icons\\INV_Misc_Spyglass_03" },
	{ "error log", "Interface\\Icons\\INV_Misc_Note_04" },
	{ "sound:", "Interface\\Icons\\INV_Misc_Horn_01" },
	{ "rumble:", "Interface\\Icons\\INV_Misc_Gear_01" },
	{ "reduce motion:", "Interface\\Icons\\Ability_Rogue_Sprint" },
	{ "conditions", "Interface\\Icons\\INV_Misc_Gear_01" },
	{ "runs:", "Interface\\Icons\\Ability_Hunter_MasterMarksman" },
	{ "account", "Interface\\Icons\\INV_Misc_GroupNeedMore" },
	{ "character", "Interface\\Icons\\INV_Misc_Head_Dragon_01" },
	{ "target", "Interface\\Icons\\Ability_Hunter_SniperShot" },
	{ "targeting", "Interface\\Icons\\Ability_Hunter_SniperShot" },
	{ "mouseover", "Interface\\Icons\\Ability_Hunter_SniperShot" },
	{ "focus", "Interface\\Icons\\Ability_Hunter_MasterMarksman" },
	{ "player", "Interface\\Icons\\INV_Misc_Head_Dragon_01" },
	{ "cursor", "Interface\\Icons\\INV_Misc_Map_01" },
	{ "combat", "Interface\\Icons\\Ability_DualWield" },
	{ "harm", "Interface\\Icons\\Ability_DualWield" },
	{ "alive", "Interface\\Icons\\Spell_Holy_Renew" },
	{ "exists", "Interface\\Icons\\Ability_Hunter_MasterMarksman" },
	{ "no mod", "Interface\\Icons\\Spell_Holy_SealOfProtection" },
	{ "utility", "Interface\\Icons\\INV_Misc_Gear_01" },
	{ "development", "Interface\\Icons\\Trade_Engineering" },
	{ "all", "Interface\\Icons\\INV_Misc_Book_09" },
	{ "seconds", "Interface\\Icons\\INV_Misc_PocketWatch_01" },
	{ "close", "Interface\\Icons\\Spell_Shadow_Teleport" },
	{ "cancel", "Interface\\Icons\\Spell_Shadow_Teleport" },
	{ "hide guide", "Interface\\Icons\\INV_Misc_Map_01" },
	{ "show guide", "Interface\\Icons\\INV_Misc_Map_01" },
	{ "run", "Interface\\Icons\\Ability_Rogue_Sprint" },
}

function Skin.ResolveActionIcon(text)
	local lowered = tostring(text or ""):lower()
	if lowered == "x" then return "Interface\\Icons\\Spell_Shadow_Teleport" end
	for _, entry in ipairs(ACTION_ICONS) do
		if lowered:find(entry[1], 1, true) then return entry[2] end
	end
	return UNKNOWN_ICON
end

function Skin.ActionIcon(owner, file, size, texture)
	size = size or 18
	local icon = texture or owner:CreateTexture(nil, "ARTWORK")
	icon:SetSize(size, size)
	Skin.SetIcon(icon, file or UNKNOWN_ICON)
	icon:SetTexCoord(0.07, 0.93, 0.07, 0.93)

	local ring = owner:CreateTexture(nil, "OVERLAY")
	ring:SetTexture("Interface\\Buttons\\UI-Quickslot2")
	ring:SetSize(size + 6, size + 6)
	ring:SetPoint("CENTER", icon)
	ring:SetVertexColor(unpack(C.icon))
	ring:SetAlpha(0.35)

	local glow = owner:CreateTexture(nil, "HIGHLIGHT")
	glow:SetColorTexture(unpack(C.hover))
	glow:SetAllPoints(icon)
	return icon, ring, glow
end

function Skin.Panel(frame)
	local function strip(layer, first, second)
		local region = frame:CreateTexture(nil, layer)
		region:SetPoint(first)
		region:SetPoint(second)
		return region
	end

	local fill = frame:CreateTexture(nil, "BACKGROUND")
	fill:SetAllPoints()
	local top = strip("BORDER", "TOPLEFT", "TOPRIGHT")
	local bottom = strip("BORDER", "BOTTOMLEFT", "BOTTOMRIGHT")
	local left = strip("BORDER", "TOPLEFT", "BOTTOMLEFT")
	local right = strip("BORDER", "TOPRIGHT", "BOTTOMRIGHT")
	top:SetHeight(1)
	bottom:SetHeight(1)
	left:SetWidth(1)
	right:SetWidth(1)

	local surface = { top = top, bottom = bottom, left = left, right = right }
	function surface:SetColorTexture(...)
		fill:SetColorTexture(...)
	end
	function surface:SetBorderColor(...)
		top:SetColorTexture(...)
		bottom:SetColorTexture(...)
		left:SetColorTexture(...)
		right:SetColorTexture(...)
	end
	surface:SetColorTexture(unpack(C.panel))
	surface:SetBorderColor(unpack(C.border))
	return surface
end

local function Gradient(texture, direction, first, last)
	texture:SetColorTexture(1, 1, 1, 1)
	if type(texture.SetGradient) == "function" and CreateColor then
		texture:SetGradient(direction, CreateColor(unpack(first)), CreateColor(unpack(last)))
	elseif type(texture.SetGradientAlpha) == "function" then
		texture:SetGradientAlpha(direction, first[1], first[2], first[3], first[4], unpack(last))
	else
		texture:SetColorTexture(unpack(first))
	end
end

local function AuroraLight(frame, surface)
	local teal, violet = { 0.27, 0.95, 0.78, 0.95 }, { 0.62, 0.45, 1, 0.95 }
	local tealFoot, violetFoot = { 0.27, 0.95, 0.78, 0.18 }, { 0.62, 0.45, 1, 0.30 }
	Gradient(surface.top, "HORIZONTAL", teal, violet)
	Gradient(surface.bottom, "HORIZONTAL", tealFoot, violetFoot)
	Gradient(surface.left, "VERTICAL", tealFoot, teal)
	Gradient(surface.right, "VERTICAL", violetFoot, violet)

	local sky = frame:CreateTexture(nil, "BACKGROUND", nil, 1)
	sky:SetPoint("TOPLEFT", 1, -1)
	sky:SetPoint("TOPRIGHT", -1, -1)
	sky:SetHeight(52)
	Gradient(sky, "HORIZONTAL", C.sky, C.bg)
	local veil = frame:CreateTexture(nil, "BACKGROUND", nil, 2)
	veil:SetPoint("TOPLEFT", 1, -1)
	veil:SetPoint("TOPRIGHT", -1, -1)
	veil:SetHeight(44)
	veil:SetTexture(MEDIA .. "veil.tga")
	veil:SetBlendMode("ADD")
	veil:SetVertexColor(1, 1, 1, 0.9)
	frame.auroraVeil = veil
end

function Skin.SetIcon(texture, file)
	if texture:SetTexture(file) == false then texture:SetTexture(UNKNOWN_ICON) end
end

function Skin.Label(parent, size, layer)
	local label = parent:CreateFontString(nil, layer or "ARTWORK")
	Skin.Font(label, size, "", size >= 15)
	label:SetTextColor(unpack(C.text))
	return label
end

function Skin.Window(name, width, height, titleText)
	local frame = CreateFrame("Frame", name, UIParent)
	frame:SetSize(width, height)
	local surface = Skin.Panel(frame)
	surface:SetColorTexture(unpack(C.bg))
	AuroraLight(frame, surface)
	local mark = frame:CreateTexture(nil, "ARTWORK")
	mark:SetSize(29, 29)
	mark:SetPoint("TOPLEFT", 17, -11)
	Skin.SetIcon(mark, PORTRAIT)
	frame.title = Skin.Label(frame, 26, "OVERLAY")
	frame.title:SetPoint("LEFT", mark, "RIGHT", 11, 0)
	frame.title:SetText(titleText)
	frame:Hide()
	frame:SetFrameStrata("DIALOG")
	frame:SetToplevel(true)
	frame:SetClampedToScreen(true)
	frame:SetMovable(true)
	frame:EnableMouse(true)
	frame:RegisterForDrag("LeftButton")
	frame:SetScript("OnDragStart", frame.StartMoving)
	return frame
end
