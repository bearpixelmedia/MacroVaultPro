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
Skin.actionBorder = { 74/255, 94/255, 127/255, 1 }
local MEDIA = "Interface\\AddOns\\" .. ADDON_NAME .. "\\Media\\Aurora\\"
local GLYPHS = MEDIA .. "Glyphs\\"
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

function Skin.Glyph(name)
	return GLYPHS .. name .. ".tga"
end

function Skin.IsGlyph(file)
	return type(file) == "string" and file:sub(1, #GLYPHS) == GLYPHS
end

function Skin.TintGlyph(texture, color)
	texture:SetVertexColor(unpack(color or C.icon))
end

-- Workbench actions use Aurora glyphs. Spells, macros and items supply
-- their own game artwork when creating or updating a node.
local ACTION_ICONS = {
	{ "delete", "cross" }, { "remove", "cross" }, { "clear", "cross" },
	{ "undo", "reload" }, { "reload", "reload" },
	{ "previous", "chevron-left" }, { "next", "chevron-right" },
	{ "pick up", "icon-interact" }, { "build", "icon-craft" },
	{ "make a macro", "icon-craft" }, { "add to maker", "icon-skill" },
	{ "duplicate", "layers" }, { "copy", "layers" }, { "saved macro", "icon-note" },
	{ "browse presets", "guides" }, { "customize", "sliders" }, { "edit", "icon-note" },
	{ "block", "layers" }, { "save", "check" }, { "create", "plus" }, { "new macro", "plus" },
	{ "macro ui", "window" }, { "macros", "layers" }, { "spells", "bolt" },
	{ "skills", "link" }, { "syntax", "icon-note" }, { "add value", "plus" },
	{ "insert", "plus" }, { "commands", "icon-note" }, { "tokens", "key" },
	{ "lua", "bolt" }, { "objects", "layers" }, { "examples", "guides" },
	{ "my class", "icon-skill" }, { "class packs", "icon-group" }, { "general", "guides" },
	{ "open macrovaultpro", "house" }, { "share", "link" }, { "diagnostic", "sliders" },
	{ "error log", "bug" }, { "sound", "speaker" }, { "rumble", "gamepad" },
	{ "reduce motion", "sliders" }, { "conditions", "sliders" }, { "runs:", "bolt" },
	{ "account", "icon-group" }, { "character", "icon-use" }, { "target", "qol-target" },
	{ "mouseover", "move" }, { "focus", "eye" }, { "player", "icon-use" },
	{ "cursor", "move" }, { "combat", "bolt" }, { "harm", "cross" },
	{ "alive", "check" }, { "exists", "eye" }, { "no mod", "key" },
	{ "utility", "gear" }, { "development", "bug" }, { "all", "layers" },
	{ "seconds", "hourglass" }, { "close", "close" }, { "cancel", "close" },
	{ "guide", "guides" }, { "run", "bolt" },
}

function Skin.ResolveActionIcon(text)
	local lowered = tostring(text or ""):lower()
	if lowered == "x" then return Skin.Glyph("close") end
	for _, entry in ipairs(ACTION_ICONS) do
		if lowered:find(entry[1], 1, true) then return Skin.Glyph(entry[2]) end
	end
	return Skin.Glyph("info")
end

function Skin.Panel(frame, edgeWidth, edgeLayer)
	edgeWidth = edgeWidth or 1
	edgeLayer = edgeLayer or "BORDER"
	local function strip(first, second, inset)
		local region = frame:CreateTexture(nil, edgeLayer)
		region:SetPoint(first, 0, -(inset or 0))
		region:SetPoint(second, 0, inset or 0)
		return region
	end

	local fill = frame:CreateTexture(nil, "BACKGROUND")
	fill:SetAllPoints()
	local top = strip("TOPLEFT", "TOPRIGHT")
	local bottom = strip("BOTTOMLEFT", "BOTTOMRIGHT")
	local left = strip("TOPLEFT", "BOTTOMLEFT", edgeWidth)
	local right = strip("TOPRIGHT", "BOTTOMRIGHT", edgeWidth)
	top:SetHeight(edgeWidth)
	bottom:SetHeight(edgeWidth)
	left:SetWidth(edgeWidth)
	right:SetWidth(edgeWidth)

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

function Skin.ActionIcon(owner, file, size, texture)
	size = size or 18
	local icon = texture or owner:CreateTexture(nil, "ARTWORK")
	icon:SetSize(size, size)
	Skin.SetIcon(icon, file or UNKNOWN_ICON)

	-- Draw the rim as solid strips so every side stays visible at fractional UI scales.
	local ring = CreateFrame("Frame", nil, owner)
	ring:SetSize(size + 4, size + 4)
	ring:SetPoint("CENTER", icon)
	local surface = Skin.Panel(ring, 2, "OVERLAY")
	surface:SetColorTexture(unpack(C.transparent))
	function ring:SetBorderColor(...)
		surface:SetBorderColor(...)
	end
	ring:SetBorderColor(unpack(Skin.actionBorder))

	local glow = owner:CreateTexture(nil, "HIGHLIGHT")
	glow:SetColorTexture(unpack(C.hover))
	glow:SetAllPoints(icon)
	return icon, ring, glow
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

function Skin.BandRule(line)
	Gradient(line, "HORIZONTAL", { 0.27, 0.95, 0.78, 0.75 }, { 0.62, 0.45, 1, 0.75 })
end

local function AuroraLight(frame, surface, bandHeight)
	local teal, violet = { 0.27, 0.95, 0.78, 0.95 }, { 0.62, 0.45, 1, 0.95 }
	local tealFoot, violetFoot = { 0.27, 0.95, 0.78, 0.18 }, { 0.62, 0.45, 1, 0.30 }
	Gradient(surface.top, "HORIZONTAL", teal, violet)
	Gradient(surface.bottom, "HORIZONTAL", tealFoot, violetFoot)
	Gradient(surface.left, "VERTICAL", tealFoot, teal)
	Gradient(surface.right, "VERTICAL", violetFoot, violet)

	local sky = frame:CreateTexture(nil, "BACKGROUND", nil, 1)
	sky:SetPoint("TOPLEFT", 1, -1)
	sky:SetPoint("TOPRIGHT", -1, -1)
	sky:SetHeight(bandHeight)
	Gradient(sky, "HORIZONTAL", C.sky, C.bg)

	local curtain = frame:CreateTexture(nil, "BACKGROUND", nil, 2)
	curtain:SetAllPoints(sky)
	curtain:SetTexture(MEDIA .. "curtain.tga")
	curtain:SetBlendMode("ADD")
	curtain:SetVertexColor(1, 1, 1, 0.85)
	frame.auroraCurtain = curtain
end

function Skin.SetIcon(texture, file)
	if texture:SetTexture(file) == false then texture:SetTexture(UNKNOWN_ICON) end
	if Skin.IsGlyph(file) then
		texture:SetTexCoord(0, 1, 0, 1)
		Skin.TintGlyph(texture)
	else
		texture:SetTexCoord(0.07, 0.93, 0.07, 0.93)
		texture:SetVertexColor(1, 1, 1, 1)
	end
end

function Skin.Label(parent, size, layer)
	local label = parent:CreateFontString(nil, layer or "ARTWORK")
	Skin.Font(label, size, "", size >= 15)
	label:SetTextColor(unpack(C.text))
	return label
end

function Skin.Window(name, width, height, titleText, bandHeight)
	local frame = CreateFrame("Frame", name, UIParent)
	frame:SetSize(width, height)
	local surface = Skin.Panel(frame)
	surface:SetColorTexture(unpack(C.bg))
	AuroraLight(frame, surface, bandHeight)
	local mark = frame:CreateTexture(nil, "ARTWORK")
	mark:SetSize(32, 32)
	mark:SetPoint("TOPLEFT", 16, -13)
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
