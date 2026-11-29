// Verify and render the shipped workbench through Polestar 0.4.3.1's fixture.
// Usage: node verify-aurora-atlas.cjs <Polestar checkout> <WoW AddOns> <output directory>
// Set LUA to a Lua 5.1 interpreter.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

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

const previewStub = `dofile(${JSON.stringify(path.join(checkout, 'tools/preview/stub.lua'))})`;

const theme = runAddon({
  stubs: ['stub_world.lua', 'stub_ui.lua'],
  addons: ['Polestar', {
    name: 'Polestar_Skins',
    files: ['Skins/Aurora/Aurora.lua', 'Layouts/Atlas/Atlas.lua'],
  }],
  login: true,
  script: String.raw`
local T = Polestar.Theme
Polestar.Set("ui.scheme", "aurora")
Polestar.Set("ui.skin", "aurora")
T.SetLayout("atlas")
local file, size = T.FontSpec("hero", 1)
emit({ palette = T.Palette(), hero = { file = file, size = size },
  skin = T.SkinId(), layout = T.LayoutId(), legibility = T.Legibility(T.Palette()) })
`,
}).emitted[0];
assert.equal(theme.skin, 'aurora');
assert.equal(theme.layout, 'atlas');
assert.ok(theme.legibility >= 1, 'The original theme resolver accepts the Aurora palette');

const liveAddon = path.resolve(__dirname, '../../MacroVaultPro');
const tabIds = ['welcome', 'macros', 'maker', 'library', 'editor', 'sheet', 'tools', 'skills'];
const luaTabs = tabIds.map(id => JSON.stringify(id)).join(', ');
const glyphs = fs.readdirSync(path.join(liveAddon, 'Media/Aurora/Glyphs'));
const prototype = fs.readFileSync(path.join(__dirname, 'macro-vault-pro-aurora-atlas.html'), 'utf8');

function pngData(file) {
  const { w, h, px } = readTGA(file);
  return 'data:image/png;base64,' + png(w, h, px).toString('base64');
}

const previewCurtain = prototype.match(/\.mvp-chrome::before[^\n]*url\("(data:image\/png;base64,[^"]+)"/)?.[1];
assert.equal(previewCurtain, pngData(path.join(liveAddon, 'Media/Aurora/curtain.tga')),
  'The approved preview and addon must use the same Aurora curtain');

const previewGlyphs = JSON.parse(prototype.match(/^  const polestarGlyphs = (.+);$/m)[1]);
for (const [name, data] of Object.entries(previewGlyphs)) {
  assert.equal(data, pngData(path.join(addonDir, 'Polestar/Media/UI', name + '.tga')),
    'Preview glyph differs from upstream: ' + name);
}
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
  before: `${previewSetup}\n${previewStub}\nMinimap = nil`,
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
assert.equal(addonStyle.heroSize, theme.hero.size);
assert.ok(addonStyle.font.endsWith(path.win32.basename(theme.hero.file)));
for (const [name, rgba] of Object.entries(addonStyle.colors)) {
  if (name === 'transparent') continue;
  assert.ok(theme.palette[name] && rgba.every((value, i) => Math.abs(value - theme.palette[name][i]) < 1e-12),
    'Bundled palette token differs from Aurora: ' + name);
}
assert.equal(scenes.length, tabIds.length);
const clientTextures = new TextureCache(path.join(addonDir, 'Polestar/Media/UI'));
const workbenchTextures = new TextureCache(liveAddon);
const workbenchPrefix = 'addon:MacroVaultPro/';

function readTexture(method, name, args) {
  if (name.startsWith(workbenchPrefix)) {
    return workbenchTextures[method](name.slice(workbenchPrefix.length), ...args);
  }
  return clientTextures[method](name, ...args);
}

const textures = {
  uri: (name, ...args) => readTexture('uri', name, args),
  size: (name, ...args) => readTexture('size', name, args),
};
const workbench = { glyphs: new Set(), defs: [] };
const views = scenes.map(scene => {
  // WoW accepts .tga paths. The Polestar renderer expects extensionless paths.
  for (const object of scene.objects) {
    if (typeof object.texture === 'string' && /^Interface\\AddOns\\MacroVaultPro\\/i.test(object.texture)) {
      object.texture = object.texture.replace(/\.tga$/i, '');
    }
  }
  return svg(scene, { fonts, textures, roots: ['MacroVaultProFrame'], shared: workbench });
});
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, 'addon-all-tabs.svg'), compose(views, {
  title: 'MacroVaultPro · Aurora / Atlas',
  shared: workbench,
}));
process.stdout.write('Aurora Atlas verified the approved assets, all eight addon tabs, and Maker Conditions.\n');
