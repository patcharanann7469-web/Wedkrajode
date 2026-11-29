/* KRAJOOD CRAFT — Interactive Design Studio & Vector Craft Generator */

const studioPalettes = {
natural: { base: '#e5cb9a', accent: '#c9a66b', trim: '#704b24', tagBg: '#231b15', tagText: '#e8be62' },
genz: { base: '#245c4f', accent: '#e8be62', trim: '#173b32', tagBg: '#e8be62', tagText: '#231b15' },
pastel: { base: '#f2c9b8', accent: '#d5e6e1', trim: '#8b4d37', tagBg: '#fffdf8', tagText: '#231b15' },
earth: { base: '#b97a57', accent: '#f3dec0', trim: '#4e3322', tagBg: '#4e3322', tagText: '#fffaf2' },
sunset: { base: '#d46842', accent: '#f2b866', trim: '#522419', tagBg: '#fff3d9', tagText: '#8c2d19' },
ocean: { base: '#3d8b8c', accent: '#bce3df', trim: '#173f45', tagBg: '#173f45', tagText: '#d9f7f4' },
berry: { base: '#8e446b', accent: '#f3bfd7', trim: '#471a33', tagBg: '#fff5fa', tagText: '#6f264f' },
midnight: { base: '#2a2623', accent: '#e8be62', trim: '#14110f', tagBg: '#e8be62', tagText: '#14110f' }
};

const studioMetrics = {
tote: { label: 'กระเป๋า Tote' },
mini: { label: 'กระเป๋าจิ๋ว' },
coaster: { label: 'ที่รองแก้ว' },
basket: { label: 'ตะกร้าสาน' }
};

let studioState = {
shape: 'tote',
pattern: 'checker',
palette: 'natural',
customColors: { ...studioPalettes.natural },
charm: '🌸',
tag: 'MY KRAJOOD'
};

let svgUidCounter = 0;

function escapeSvgText(text) {
return String(text || '')
.replace(/&/g, '&amp;')
.replace(/</g, '&lt;')
.replace(/>/g, '&gt;')
.replace(/"/g, '&quot;');
}

function resolveCraftPalette(config) {
if (config && config.customColors && typeof config.customColors === 'object') {
return { ...studioPalettes.natural, ...config.customColors };
}
return studioPalettes[config?.palette] || studioPalettes.natural;
}

function generateCraftSvgMarkup(config, width = 240, height = 220) {
const pal = resolveCraftPalette(config);
const uid = 'pat_' + (++svgUidCounter);
const tagLabel = escapeSvgText((config.tag || 'KRAJOOD').trim().slice(0, 14) || 'KRAJOOD');
const charm = config.charm ? `<text x="170" y="96" font-size="26" text-anchor="middle">${escapeSvgText(config.charm)}</text>` : '';

let patternDef = '';
if (config.pattern === 'checker') {
patternDef = `
<pattern id="${uid}" width="24" height="24" patternUnits="userSpaceOnUse">
<rect width="24" height="24" fill="${pal.base}"/>
<rect width="12" height="12" fill="${pal.accent}"/>
<rect x="12" y="12" width="12" height="12" fill="${pal.accent}"/>
<path d="M0 12 H24 M12 0 V24" stroke="${pal.trim}" stroke-opacity="0.22" stroke-width="1"/>
</pattern>`;
} else if (config.pattern === 'diagonal') {
patternDef = `
<pattern id="${uid}" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
<rect width="20" height="20" fill="${pal.base}"/>
<rect width="10" height="20" fill="${pal.accent}"/>
<line x1="0" y1="0" x2="0" y2="20" stroke="${pal.trim}" stroke-opacity="0.28" stroke-width="1.5"/>
</pattern>`;
} else if (config.pattern === 'diamond') {
patternDef = `
<pattern id="${uid}" width="28" height="28" patternUnits="userSpaceOnUse">
<rect width="28" height="28" fill="${pal.base}"/>
<polygon points="14,2 26,14 14,26 2,14" fill="${pal.accent}" stroke="${pal.trim}" stroke-opacity="0.25" stroke-width="1"/>
<circle cx="14" cy="14" r="3" fill="${pal.trim}" fill-opacity="0.4"/>
</pattern>`;
} else {
patternDef = `
<pattern id="${uid}" width="24" height="24" patternUnits="userSpaceOnUse">
<rect width="24" height="24" fill="${pal.base}"/>
<rect y="0" width="24" height="8" fill="${pal.accent}"/>
<rect y="14" width="24" height="4" fill="${pal.trim}" fill-opacity="0.35"/>
</pattern>`;
}

let shapeMarkup = '';
if (config.shape === 'tote') {
shapeMarkup = `
<path d="M84 74 C84 32, 156 32, 156 74" fill="none" stroke="${pal.trim}" stroke-width="10" stroke-linecap="round"/>
<rect x="50" y="70" width="140" height="118" rx="18" fill="url(#${uid})" stroke="${pal.trim}" stroke-width="4"/>
<rect x="50" y="70" width="140" height="16" rx="6" fill="${pal.trim}" fill-opacity="0.88"/>
<rect x="78" y="118" width="84" height="26" rx="13" fill="${pal.tagBg}"/>
<text x="120" y="135" text-anchor="middle" font-family="Kanit,sans-serif" font-size="11" font-weight="700" fill="${pal.tagText}">${tagLabel}</text>
${charm}
`;
} else if (config.shape === 'mini') {
shapeMarkup = `
<path d="M92 84 C92 48, 148 48, 148 84" fill="none" stroke="${pal.trim}" stroke-width="7" stroke-linecap="round"/>
<rect x="68" y="82" width="104" height="92" rx="22" fill="url(#${uid})" stroke="${pal.trim}" stroke-width="4"/>
<path d="M68 102 Q120 124 172 102" fill="none" stroke="${pal.trim}" stroke-width="3.5"/>
<circle cx="120" cy="112" r="6" fill="${pal.tagBg}"/>
<rect x="82" y="132" width="76" height="22" rx="11" fill="${pal.tagBg}"/>
<text x="120" y="147" text-anchor="middle" font-family="Kanit,sans-serif" font-size="10" font-weight="700" fill="${pal.tagText}">${tagLabel}</text>
${charm}
`;
} else if (config.shape === 'coaster') {
shapeMarkup = `
<rect x="48" y="42" width="144" height="144" rx="28" fill="url(#${uid})" stroke="${pal.trim}" stroke-width="6"/>
<rect x="60" y="54" width="120" height="120" rx="20" fill="none" stroke="${pal.trim}" stroke-dasharray="6 4" stroke-width="2"/>
<rect x="74" y="101" width="92" height="26" rx="13" fill="${pal.tagBg}"/>
<text x="120" y="118" text-anchor="middle" font-family="Kanit,sans-serif" font-size="11" font-weight="700" fill="${pal.tagText}">${tagLabel}</text>
${charm}
`;
} else {
shapeMarkup = `
<path d="M74 88 C74 44, 166 44, 166 88" fill="none" stroke="${pal.trim}" stroke-width="9" stroke-linecap="round"/>
<path d="M46 88 L194 88 L174 182 Q120 194 66 182 Z" fill="url(#${uid})" stroke="${pal.trim}" stroke-width="4"/>
<rect x="42" y="82" width="156" height="15" rx="7" fill="${pal.trim}"/>
<rect x="78" y="126" width="84" height="24" rx="12" fill="${pal.tagBg}"/>
<text x="120" y="142" text-anchor="middle" font-family="Kanit,sans-serif" font-size="10.5" font-weight="700" fill="${pal.tagText}">${tagLabel}</text>
${charm}
`;
}

return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 220" width="${width}" height="${height}" role="img" aria-label="ภาพจำลองผลิตภัณฑ์กระจูด ${tagLabel}">
<defs>${patternDef}</defs>
${shapeMarkup}
</svg>`;
}

function syncColorPickersFromState() {
const pal = resolveCraftPalette(studioState);
const setVal = (id, val) => {
const el = document.getElementById(id);
if (el && val) el.value = val;
};
setVal('colorBaseInput', pal.base);
setVal('colorAccentInput', pal.accent);
setVal('colorTrimInput', pal.trim);
setVal('colorTagBgInput', pal.tagBg);
setVal('colorTagTextInput', pal.tagText);
}

function setStudioOption(key, value, buttonEl) {
studioState[key] = value;
if (key === 'palette' && studioPalettes[value]) {
studioState.customColors = { ...studioPalettes[value] };
syncColorPickersFromState();
}
if (buttonEl && buttonEl.parentElement) {
buttonEl.parentElement.querySelectorAll('.chip').forEach(ch => ch.classList.remove('active'));
buttonEl.classList.add('active');
}
if (typeof playTone === 'function') playTone(560, 0.05);
updateStudioPreview();
}

function setStudioCustomColor(prop, hexValue) {
studioState.palette = 'custom';
studioState.customColors = { ...resolveCraftPalette(studioState), [prop]: hexValue };
const paletteGroup = document.getElementById('studioPaletteGroup');
if (paletteGroup) {
paletteGroup.querySelectorAll('.chip').forEach(ch => ch.classList.remove('active'));
}
updateStudioPreview();
}

function hslToHex(h, s, l) {
s /= 100;
l /= 100;
const k = n => (n + h / 30) % 12;
const a = s * Math.min(l, 1 - l);
const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
const toHex = x => Math.round(255 * x).toString(16).padStart(2, '0');
return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

function randomizeStudioColors() {
const hue = Math.floor(Math.random() * 360);
const accentHue = (hue + 35 + Math.floor(Math.random() * 110)) % 360;
studioState.palette = 'custom';
studioState.customColors = {
base: hslToHex(hue, 52, 72),
accent: hslToHex(accentHue, 62, 58),
trim: hslToHex(hue, 48, 22),
tagBg: hslToHex(hue, 40, 16),
tagText: hslToHex(accentHue, 75, 88)
};
const paletteGroup = document.getElementById('studioPaletteGroup');
if (paletteGroup) {
paletteGroup.querySelectorAll('.chip').forEach(ch => ch.classList.remove('active'));
}
syncColorPickersFromState();
if (typeof playTone === 'function') playTone(660, 0.06);
updateStudioPreview();
}

function updateStudioPreview() {
const input = document.getElementById('studioTagInput');
if (input) {
studioState.tag = input.value.trim() || 'MY KRAJOOD';
}

const stage = document.getElementById('studioSvgStage');
if (stage) {
stage.innerHTML = generateCraftSvgMarkup(studioState, 260, 238);
}

const metric = studioMetrics[studioState.shape] || studioMetrics.tote;
const shapeLabelEl = document.getElementById('studioShapeLabel');
if (shapeLabelEl) shapeLabelEl.textContent = metric.label;
syncColorPickersFromState();
}

function randomizeStudio() {
const shapes = ['tote', 'mini', 'coaster', 'basket'];
const patterns = ['checker', 'diagonal', 'diamond', 'stripes'];
const palettes = Object.keys(studioPalettes);
const charms = ['', '🌸', '✨', '💖', '🦋'];

studioState.shape = shapes[Math.floor(Math.random() * shapes.length)];
studioState.pattern = patterns[Math.floor(Math.random() * patterns.length)];
studioState.palette = palettes[Math.floor(Math.random() * palettes.length)];
studioState.customColors = { ...studioPalettes[studioState.palette] };
studioState.charm = charms[Math.floor(Math.random() * charms.length)];

const syncChips = (groupId, attr, val) => {
const grp = document.getElementById(groupId);
if (!grp) return;
grp.querySelectorAll('.chip').forEach(btn => {
btn.classList.toggle('active', btn.dataset[attr] === val);
});
};

syncChips('studioShapeGroup', 'shape', studioState.shape);
syncChips('studioPatternGroup', 'pattern', studioState.pattern);
syncChips('studioPaletteGroup', 'palette', studioState.palette);
syncChips('studioCharmGroup', 'charm', studioState.charm);
syncColorPickersFromState();
if (typeof playTone === 'function') playTone(680, 0.07);
updateStudioPreview();
}

async function saveStudioToCommunity() {
const metric = studioMetrics[studioState.shape] || studioMetrics.tote;
const activeUser = typeof getCurrentUserObject === 'function' ? getCurrentUserObject() : null;
const authorName = activeUser ? activeUser.displayName : 'นักสานออนไลน์';
const msg = document.getElementById('studioSaveMsg');

const payload = {
title: studioState.tag || 'My Krajood Design',
subtitle: `ออกแบบโดย ${authorName} • ${metric.label} (${studioState.pattern})`,
shape: studioState.shape,
pattern: studioState.pattern,
palette: studioState.palette,
customColors: { ...resolveCraftPalette(studioState) },
charm: studioState.charm,
tag: studioState.tag || 'CUSTOM',
authorUsername: activeUser ? appState.currentUser : '',
authorDisplayName: authorName,
authorAvatar: activeUser ? activeUser.avatar : '🧶'
};

if (typeof postOnlineDesign === 'function') {
const res = await postOnlineDesign(payload);
if (res && res.ok) {
if (msg) {
msg.innerHTML = '✨ เผยแพร่ผลงานขึ้น Community ออนไลน์แล้ว! (+15 XP) <a href="community.html" style="text-decoration:underline;font-weight:700;">ไปดู &amp; คอมเมนต์ที่ Community →</a>';
}
if (typeof celebrateWin === 'function') celebrateWin();
if (typeof refreshGlobalStats === 'function') refreshGlobalStats();
return;
}
}

/* Fallback offline local save */
const customItem = {
id: 'design_' + Date.now(),
...payload,
baseLikes: 1,
likedBy: [],
comments: [],
isUserCreated: true
};
appState.customDesigns.unshift(customItem);
if (typeof awardXp === 'function') {
awardXp(15);
} else {
appState.xp += 15;
saveAppState();
}

if (msg) {
msg.innerHTML = '✨ บันทึกผลงานลง Community แล้ว! (+15 XP) <a href="community.html" style="text-decoration:underline;font-weight:700;">ไปดูที่หน้า Community →</a>';
}

if (typeof celebrateWin === 'function') celebrateWin();
if (typeof refreshGlobalStats === 'function') refreshGlobalStats();
}

function downloadStudioImage() {
const stage = document.getElementById('studioSvgStage');
const svg = stage ? stage.querySelector('svg') : null;
if (!svg) return;
downloadSvgElementAsPng(svg, `krajood-${studioState.shape}.png`);
}

function downloadSvgElementAsPng(svg, filename = 'krajood-craft.png') {
if (!svg) return;
const serializer = new XMLSerializer();
const svgStr = serializer.serializeToString(svg);
const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
const url = URL.createObjectURL(svgBlob);

const img = new Image();
img.onload = () => {
const canvas = document.createElement('canvas');
canvas.width = 640;
canvas.height = 560;
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#fffaf2';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.drawImage(img, 60, 40, 520, 460);
ctx.fillStyle = '#201b2e';
ctx.font = 'bold 20px Kanit, sans-serif';
ctx.textAlign = 'center';
ctx.fillText('KRAJOOD CRAFT — DESIGN STUDIO', 320, 525);
URL.revokeObjectURL(url);

const a = document.createElement('a');
a.download = filename;
a.href = canvas.toDataURL('image/png');
a.click();
};
img.src = url;
}
