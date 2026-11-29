// Runs Polestar 0.4.3.1's original WoW fixture and preview renderer.
// Usage: node polestar-preview.cjs <Polestar checkout> <WoW AddOns> <output directory> [--refresh-prototype] [--check-addon]
// Set LUA to a Lua 5.1 interpreter and use the matching source checkout.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { gzipSync } = require('node:zlib');

const [, , checkoutPath, addonsPath, outputPath] = process.argv;
if (!checkoutPath || !addonsPath || !outputPath) {
  throw new Error('Provide the Polestar checkout, the WoW AddOns directory, and an output directory.');
}
const checkout = path.resolve(checkoutPath);
const addonDir = path.resolve(addonsPath);
const output = path.resolve(outputPath);
process.env.POLESTAR_ADDON_DIR = addonDir;

const { runAddon } = require(path.join(checkout, 'tests/helpers/lua.js'));
const { Font } = require(path.join(checkout, 'tools/preview/font.js'));
const { svg, compose, TextureCache, readTGA, png } = require(path.join(checkout, 'tools/preview/render.js'));
const clientFontDir = path.join(addonDir, 'Polestar/Media/Fonts');
const fonts = Object.fromEntries(['Regular', 'Medium', 'SemiBold'].map(weight => [
  `Inter-${weight}.ttf`,
  new Font(path.join(clientFontDir, `Inter-${weight}.ttf`)),
]));
const points = Array.from({ length: 95 }, (_, index) => 32 + index);
const measures = Object.entries(fonts).map(([file, font]) => {
  const widths = points.map(codepoint => `[${codepoint}]=${font.advanceEm(codepoint)}`).join(',');
  return `[${JSON.stringify(file)}]={upm=${font.upm},fallback=${font.advanceEm(110)},adv={${widths}}}`;
});
const previewSetup = `preview = { metrics = { ${measures.join(',')} }, fallbackFont = "Inter-Regular.ttf" }`;

const frameScene = String.raw`
stub.addonSources[debug.getinfo(1, "S").source] = "MacroVaultProMockup"
local T = Polestar.Theme
Polestar.Set("ui.scheme", "aurora")
Polestar.Set("ui.skin", "aurora")
T.SetLayout("atlas")
local roles = {}
for _, role in ipairs({"hero", "display", "title", "heading", "body", "label", "small", "mono"}) do
  local file, size, flags = T.FontSpec(role, 1)
  roles[role] = { file = file, size = size, flags = flags }
end
emit({ palette = T.Palette(), roles = roles, accent = { T.Accent() },
  skin = T.SkinId(), layout = T.LayoutId(), legibility = T.Legibility(T.Palette()) })

local root = CreateFrame("Frame", "MacroVaultProPolestarMockup", UIParent)
root:SetSize(812, 470)
root:SetPoint("CENTER")
T.Skin(root, "window")
local function text(parent, value, role, x, y, color)
  local label = parent:CreateFontString(nil, "ARTWORK")
  T.Font(label, role)
  label:SetTextColor(T.Color(color or "text"))
  label:SetJustifyH("LEFT")
  label:SetPoint("TOPLEFT", parent, "TOPLEFT", x, -y)
  label:SetText(value)
  return label
end
local function panel(parent, name, x, y, w, h, kind)
  local frame = CreateFrame("Frame", name, parent)
  frame:SetSize(w, h)
  frame:SetPoint("TOPLEFT", parent, "TOPLEFT", x, -y)
  T.Skin(frame, kind or "panel")
  return frame
end
local function rule(parent, x, y, w, h, role)
  local texture = parent:CreateTexture(nil, "ARTWORK")
  texture:SetSize(w, h)
  texture:SetPoint("TOPLEFT", parent, "TOPLEFT", x, -y)
  texture:SetColorTexture(T.Color(role))
end

text(root, "MacroVaultPro", "hero", 16, 15)
local tabs = {"Welcome", "My macros", "Maker", "Library", "Editor", "Sheet", "Tools", "Skills"}
for n, name in ipairs(tabs) do
  text(root, name, "label", 18 + (n - 1) * 99, 57, name == "Maker" and "accent" or "textDim")
end
rule(root, 16, 80, 780, 1, "divider")
rule(root, 211, 76, 61, 2, "accent")

local sources = panel(root, nil, 16, 97, 165, 305)
text(sources, "Add steps", "heading", 10, 10)
text(sources, "Spells       Macros       Blocks", "small", 10, 37, "textDim")
for n, name in ipairs({"Attack", "Aspect of the Monkey", "Auto Shot", "Serpent Sting"}) do
  local row = panel(sources, nil, 10, 58 + (n - 1) * 42, 145, 34, "inset")
  rule(row, 6, 7, 4, 20, "accent")
  text(row, name, "small", 15, 9)
end

local tree = panel(root, nil, 194, 97, 340, 305)
text(tree, "Range opener", "heading", 11, 10)
text(tree, "2 / 12 steps", "small", 255, 10, "textDim")
text(tree, "Start", "small", 155, 53, "textDim")
rule(tree, 170, 68, 2, 18, "accentLine")
rule(tree, 170, 122, 2, 15, "accentLine")
rule(tree, 170, 173, 2, 8, "accentLine")
local first = panel(tree, nil, 87, 86, 166, 36, "inset")
text(first, "Auto Shot", "body", 13, 8)
local second = panel(tree, nil, 87, 137, 166, 36, "inset")
rule(second, 0, 0, 2, 36, "accent")
text(second, "Serpent Sting", "body", 13, 8, "accent")
text(tree, "Macro output", "small", 136, 184, "textDim")

local inspector = panel(root, nil, 547, 97, 249, 305)
text(inspector, "Conditions", "heading", 11, 10)
text(inspector, "Serpent Sting", "body", 11, 39)
rule(inspector, 11, 66, 227, 1, "divider")
text(inspector, "Target", "small", 11, 77, "textDim")
text(inspector, "Mouseover", "body", 11, 97, "accent")
text(inspector, "Include when", "small", 11, 127, "textDim")
text(inspector, "Hostile   /   Alive", "body", 11, 147, "accent")
rule(inspector, 11, 178, 227, 1, "divider")
text(inspector, "Macro preview", "heading", 11, 188)
text(inspector, "#showtooltip\n/cast [harm,nodead] !Auto Shot\n/cast [@mouseover,harm,nodead]\nSerpent Sting", "small", 11, 214, "textDim")

rule(root, 16, 417, 780, 1, "divider")
text(root, "Built in slot 122. Ready to pick up.", "small", 17, 434, "success")
text(root, "View saved macro", "label", 580, 432)
text(root, "Pick up", "label", 726, 432, "accent")
stub.advance(0.5)
preview.emit()
`;

const { emitted } = runAddon({
  stubs: ['stub_world.lua', 'stub_ui.lua'],
  before: `${previewSetup}\ndofile(${JSON.stringify(path.join(checkout, 'tools/preview/stub.lua'))})`,
  addons: ['Polestar', {
    name: 'Polestar_Skins',
    files: ['Skins/Aurora/Aurora.lua', 'Layouts/Atlas/Atlas.lua'],
  }],
  login: true,
  script: frameScene,
});
const [style, dump] = emitted;
assert.equal(style.skin, 'aurora');
assert.equal(style.layout, 'atlas');
assert.ok(style.legibility >= 1, 'The original theme resolver accepts the Aurora palette');
assert.ok(dump.objects.some(object => object.name === 'MacroVaultProPolestarMockup'));

const textures = new TextureCache(path.join(addonDir, 'Polestar/Media/UI'));
const shared = { glyphs: new Set(), defs: [] };
const panel = svg(dump, { fonts, textures, roots: ['MacroVaultProPolestarMockup'], shared });
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, 'polestar-style.json'), JSON.stringify(style, null, 2) + '\n');
fs.writeFileSync(path.join(output, 'maker-native.svg'), compose([panel], { title: 'MacroVaultPro Maker · Polestar Aurora', shared }));
process.stdout.write(`Polestar rendered Maker with ${style.skin} / ${style.layout}.\n`);

if (process.argv.includes('--refresh-prototype')) {
  const cssTheme = {
    window: 'bg', side: 'sidebar', panel: 'panel', well: 'scrim', hover: 'hover', edge: 'border',
    text: 'text', muted: 'textDim', violet: 'manual', lit: 'selected', gold: 'accent', 'gold-text': 'onAccent',
    ok: 'success', sky: 'sky', footer: 'footer', rule: 'divider', 'accent-line': 'accentLine',
    'window-border': 'windowBorder', icon: 'icon', control: 'control',
  };
  const rgba = role => {
    const [r, g, b, a = 1] = style.palette[role];
    return `rgba(${[r, g, b].map(value => Math.round(value * 255)).join(',')},${a.toFixed(4)})`;
  };
  const declarations = Object.entries(cssTheme).map(([key, role]) => `    --${key}:${rgba(role)};`);
  for (const role of ['hero', 'heading', 'label', 'mono']) declarations.push(`    --${role}-size:${style.roles[role].size}px;`);
  const veil = readTGA(path.join(addonDir, 'Polestar_Skins/Skins/Aurora/Media/veil.tga'));
  const veilUrl = 'data:image/png;base64,' + png(veil.w, veil.h, veil.px).toString('base64');
  const packedFont = weight => gzipSync(fs.readFileSync(path.join(clientFontDir, `Inter-${weight}.ttf`))).toString('base64');
  const html = path.join(__dirname, 'macro-vault-pro-polestar.html');
  const original = fs.readFileSync(html, 'utf8');
  const license = fs.readFileSync(path.join(clientFontDir, 'Inter-OFL.txt'), 'utf8').replaceAll('--','—');
  const revised = original
    .replace(/^  @font-face \{font-family:MVP Open Sans[^\n]*\n/gm, '')
    .replace(/(\/\* Resolved Polestar Aurora theme \*\/\s*#mvp-polestar-workbench \{\n)[\s\S]*?(    font-family:"Polestar Inter")/,
      (_, start, end) => start + declarations.join('\n') + '\n' + end)
    .replace(/(mvp-mast::before [^\n]*background:url\(")[^"]+("\))/,
      (_, start, end) => start + veilUrl + end)
    .replace(/const interFaces = \[[^\n]*\];/, () => `const interFaces = [['500','${packedFont('Medium')}'],['600','${packedFont('SemiBold')}']];`)
    .replace(/\s*<!-- Bundled (?:Open Sans|Inter) license[\s\S]*?-->\s*$/, '')
    .trimEnd() + '\n<!-- Bundled Inter license\n' + license + '\n-->\n';
  assert.ok(!revised.includes('__POLESTAR_'), 'The prototype has no unfilled theme fields');
  assert.ok(Buffer.byteLength(revised) < 1_000_000, 'The prototype fits within the visualization limit');
  fs.writeFileSync(html, revised);
}

if (process.argv.includes('--check-addon')) {
  const liveAddon = path.resolve(__dirname, '../../MacroVaultPro');
  const tabIds = ['welcome', 'macros', 'maker', 'library', 'editor', 'sheet', 'tools', 'skills'];
  const luaTabs = tabIds.map(id => JSON.stringify(id)).join(', ');
  const glyphs = fs.readdirSync(path.join(liveAddon, 'Media/Aurora/Glyphs'));
  for (const [source, bundled] of [
    ...glyphs.map(name => ['Polestar/Media/UI/' + name, 'Glyphs/' + name]),
    ['Polestar_Skins/Skins/Aurora/Media/curtain.tga', 'curtain.tga'],
    ['Polestar/Media/Fonts/Inter-Medium.ttf', 'Inter-Medium.ttf'],
    ['Polestar/Media/Fonts/Inter-SemiBold.ttf', 'Inter-SemiBold.ttf'],
  ]) {
    assert.deepEqual(fs.readFileSync(path.join(liveAddon, 'Media/Aurora', bundled)),
      fs.readFileSync(path.join(addonDir, source)), 'Bundled Aurora asset differs from upstream');
  }
  // The upstream fixture reserves the Blizzard Minimap for its own frames.
  // These scenes verify the workbench after opening it directly.
  const result = runAddon({
    stubs: ['stub_world.lua', 'stub_ui.lua'],
    before: previewSetup + '\ndofile(' + JSON.stringify(path.join(checkout, 'tools/preview/stub.lua')) + ')\nMinimap = nil',
    addons: [{ name: 'MacroVaultPro', dir: liveAddon }],
    saved: { MacroVaultPro: 'MacroVaultProDB = { welcomeHidden = true }' },
    login: true,
    script: 'local tabIds = {' + luaTabs + '}\n' + String.raw`
local addon = MacroVaultPro
local ui = addon.UI
ui:Show("welcome")
assert(ui.frame.auroraCurtain:IsShown(), "Aurora guide curtain was not painted")
assert(not ui.makerBroken, ui.makerBroken)
local font, size = ui.frame.title:GetFont()
emit({ colors = addon.Skin.colors, font = font, heroSize = size })
for _, id in ipairs(tabIds) do
  ui:SwitchTab(id)
  assert(ui.activeTab == id, "Tab did not open: " .. id)
  for key, panel in pairs(ui.panels) do
    assert(addon.Skin.IsGlyph(ui.tabs[key].fixedActionIcon), "Missing Polestar tab glyph: " .. key)
    assert(panel:IsShown() == (key == id), "Panel visibility mismatch: " .. key)
    assert(ui.tabs[key].tabLine:IsShown() == (key == id), "Atlas marker mismatch: " .. key)
  end
  if id == "maker" then
    local maker = addon:GetMaker()
    assert(addon:AddMakerStep("spell", "Frostbolt", 135846))
    assert(addon:AddMakerStep("spell", "Fireball", 135812))
    ui:SwitchTab("welcome")
    ui:SwitchTab("maker")
    assert(ui.makerCondStep == 2 and ui.makerRows[2].selectionEdge:IsShown(),
      "Maker did not open with its latest spell in the inspector")
    ui:SetMakerTarget("mouseover")
    ui:ToggleMakerCondition("harm")
    ui:ToggleMakerCondition("nodead")
    local body = addon:ComposeMaker(maker)
    assert(body:find("[@mouseover,harm,nodead] Fireball", 1, true), body)
    assert(ui.makerCondPopup:IsShown() and ui.makerCondButtons.harm.checkmark:IsShown(),
      "Conditions inspector did not reflect the selected spell")
  end
  preview.emit()
end
`,
  });
  const [addonStyle, ...scenes] = result.emitted;
  assert.equal(addonStyle.heroSize, style.roles.hero.size);
  assert.ok(addonStyle.font.endsWith(path.win32.basename(style.roles.hero.file)));
  for (const [name, rgba] of Object.entries(addonStyle.colors)) {
    if (name === 'transparent') continue;
    assert.ok(style.palette[name] && rgba.every((value, i) => Math.abs(value - style.palette[name][i]) < 1e-12),
      'Bundled palette token differs from Aurora: ' + name);
  }
  assert.equal(scenes.length, tabIds.length);
  const addonTextures = new TextureCache(path.join(addonDir, 'Polestar/Media/UI'));
  const workbench = { glyphs: new Set(), defs: [] };
  const views = scenes.map(scene => svg(scene, {
    fonts, textures: addonTextures, roots: ['MacroVaultProFrame'], shared: workbench,
  }));
  fs.writeFileSync(path.join(output, 'addon-all-tabs.svg'), compose(views, {
    title: 'MacroVaultPro · Aurora / Atlas',
    shared: workbench,
  }));
  process.stdout.write('Polestar fixture checked the actual MacroVaultPro TOC, all eight tab markers, and Maker Conditions.\n');
}
