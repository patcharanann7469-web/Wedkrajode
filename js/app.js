/* KRAJOOD CRAFT — Multi-Page Application Logic */

let currentOpenLesson = '';
let currentOpenLessonObj = null;
let lessonViewMode = 'step';
let currentLessonStepIndex = 0;
let lessonStepCompletedFlags = [];
let selectedRating = 0;
let currentFactIndex = 0;
let currentShowcaseFilter = 'all';
let heroCraftIndex = 0;
let audioCtx = null;
let lessonVideoObjectUrl = '';
let lessonGridObjectUrls = [];
let lessonModalObjectUrls = [];

const heroCraftThemes = [
{ emoji: '🧺', label: 'ตะกร้าสานกระจูด • คลิกเปลี่ยนไอเดีย!', bg: '#e8be62' },
{ emoji: '👜', label: 'กระเป๋า Tote ปักษ์ใต้ • คลิกเปลี่ยนไอเดีย!', bg: '#f2c9b8' },
{ emoji: '☕', label: 'ที่รองแก้ว Zero Waste • คลิกเปลี่ยนไอเดีย!', bg: '#d5e6e1' },
{ emoji: '🔑', label: 'พวงกุญแจแฮนด์เมด • คลิกเปลี่ยนไอเดีย!', bg: '#f4ebd0' }
];

/* SOUND EFFECTS (WEB AUDIO API) */
function playTone(freq = 580, duration = 0.08, type = 'sine') {
if (!appState.soundOn) return;
try {
const Ctx = window.AudioContext || window.webkitAudioContext;
if (!Ctx) return;
if (!audioCtx) audioCtx = new Ctx();
const osc = audioCtx.createOscillator();
const gain = audioCtx.createGain();
osc.type = type;
osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
osc.connect(gain);
gain.connect(audioCtx.destination);
osc.start();
osc.stop(audioCtx.currentTime + duration);
} catch (err) {
/* Ignore audio restrictions */
}
}

function toggleSound() {
appState.soundOn = !appState.soundOn;
saveAppState();
updateSoundButton();
if (appState.soundOn) playTone(660, 0.09);
}

function updateSoundButton() {
const btn = document.getElementById('soundToggleBtn');
if (!btn) return;
btn.textContent = appState.soundOn ? '🔊' : '🔇';
btn.setAttribute('aria-label', appState.soundOn ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์');
}

/* CONFETTI CELEBRATION */
function celebrateWin() {
playTone(523, 0.08);
setTimeout(() => playTone(659, 0.08), 75);
setTimeout(() => playTone(784, 0.14), 150);

if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

const colors = ['#245c4f', '#e8be62', '#d46842', '#82b39b', '#f2c9b8'];
for (let i = 0; i < 24; i++) {
const piece = document.createElement('div');
piece.className = 'confetti-piece';
piece.style.left = Math.random() * 100 + 'vw';
piece.style.background = colors[i % colors.length];
piece.style.animationDelay = (Math.random() * 0.25) + 's';
document.body.appendChild(piece);
setTimeout(() => piece.remove(), 1700);
}
}

/* NAVIGATION */
const menuToggle = document.getElementById('menuToggle');
const menu = document.getElementById('menu');

if (menuToggle && menu) {
menuToggle.addEventListener('click', () => {
const opened = menu.classList.toggle('open');
menuToggle.setAttribute('aria-expanded', String(opened));
});

menu.querySelectorAll('a').forEach(link => {
link.addEventListener('click', () => {
menu.classList.remove('open');
menuToggle.setAttribute('aria-expanded', 'false');
});
});
}

window.addEventListener('keydown', e => {
if (e.key === 'Escape') {
closeLesson();
closeAuthModal();
closeDesignModal();
}
});

/* LEVEL UP TOAST & XP AWARD */
function showLevelUpToast(newLevel) {
const title = typeof getLevelTitle === 'function' ? getLevelTitle(newLevel) : '';
const existing = document.getElementById('levelUpToast');
if (existing) existing.remove();

const toast = document.createElement('div');
toast.id = 'levelUpToast';
toast.className = 'level-up-toast';
toast.innerHTML = `<div class="level-up-badge">⬆️ LEVEL UP!</div><div><strong>เลื่อนขั้นสู่ Lv.${newLevel}</strong><span>${title}</span></div>`;
document.body.appendChild(toast);
setTimeout(() => toast.classList.add('show'), 20);
setTimeout(() => {
toast.classList.remove('show');
setTimeout(() => toast.remove(), 350);
}, 3200);
}

function awardXp(amount) {
const gain = Math.floor(Number(amount) || 0);
if (gain === 0) return { leveledUp: false, level: getLevelFromXp(appState.xp) };
const prevLevel = getLevelFromXp(appState.xp);
appState.xp = Math.max(0, appState.xp + gain);
saveAppState();
const newLevel = getLevelFromXp(appState.xp);
refreshGlobalStats();
if (newLevel > prevLevel) {
showLevelUpToast(newLevel);
celebrateWin();
return { leveledUp: true, level: newLevel };
}
return { leveledUp: false, level: newLevel };
}

/* GLOBAL HUD & STATS */
function getPlayerRank(xp) {
const lv = typeof getLevelFromXp === 'function' ? getLevelFromXp(xp) : 1;
const title = typeof getLevelTitle === 'function' ? getLevelTitle(lv) : 'ผู้เริ่มต้น 🌱';
return `Lv.${lv} • ${title}`;
}

function getAverageRatingText() {
if (!appState.feedbacks || !appState.feedbacks.length) return '-';
const sum = appState.feedbacks.reduce((acc, f) => acc + Number(f.rating || 0), 0);
return (sum / appState.feedbacks.length).toFixed(1) + ' ★';
}

function refreshGlobalStats() {
const totalLessons = (appState.lessons || []).length;
const progress = typeof getLevelProgress === 'function'
? getLevelProgress(appState.xp)
: { level: 1, currentXp: appState.xp, percent: 0, xpNeededForNext: 50, title: 'ผู้เริ่มต้น 🌱' };
const activeUser = typeof getCurrentUserObject === 'function' ? getCurrentUserObject() : null;

const xpText = `${appState.xp} XP`;
const lessonsText = `${appState.completedLessons.length}/${totalLessons}`;
const gamesWonText = `${appState.wonGames.length}/6`;
const totalDesigns = (typeof isServerOnline !== 'undefined' && isServerOnline && Array.isArray(onlineDesigns))
? onlineDesigns.length
: (initialShowcase.length + appState.customDesigns.length);

const setTxt = (id, txt) => {
const el = document.getElementById(id);
if (el) el.textContent = txt;
};

setTxt('navXpPill', `Lv.${progress.level} • ⚡ ${xpText}`);
const navUserBtn = document.getElementById('navUserBtn');
if (navUserBtn) {
if (activeUser) {
navUserBtn.textContent = `${activeUser.avatar || '🧶'} ${activeUser.displayName}`;
navUserBtn.classList.add('logged-in');
} else {
navUserBtn.textContent = '👤 เข้าสู่ระบบ';
navUserBtn.classList.remove('logged-in');
}
}

setTxt('heroXp', xpText);
setTxt('heroLevel', `Lv.${progress.level}`);
setTxt('heroLevelTitle', progress.title);
setTxt('heroLessonsDone', lessonsText);
setTxt('heroDesignsCount', String(totalDesigns));

setTxt('hudPlayerName', activeUser ? `${activeUser.avatar || '🧶'} ${activeUser.displayName}` : 'ผู้เยี่ยมชม (ยังไม่ล็อกอิน)');
setTxt('hudXp', xpText);
setTxt('hudGamesWon', gamesWonText);
setTxt('playerRank', `Lv.${progress.level} • ${progress.title}`);
setTxt('hudLevelNextText', `อีก ${progress.xpNeededForNext} XP ถึง Lv.${progress.level + 1}`);
const hudBar = document.getElementById('hudLevelProgressFill');
if (hudBar) hudBar.style.width = `${progress.percent}%`;

const heroBar = document.getElementById('heroLevelProgressFill');
if (heroBar) heroBar.style.width = `${progress.percent}%`;
setTxt('heroLevelNextText', `อีก ${progress.xpNeededForNext} XP → Lv.${progress.level + 1}`);

if (document.getElementById('lessonGrid')) {
renderLessonGrid();
}
if (typeof updateGameBadges === 'function' && document.getElementById('best-quiz')) {
updateGameBadges();
}
if (document.getElementById('communityGrid')) {
renderCommunityShowcase();
}
}

/* USER AUTH & PROFILE MODAL */
let authModalTab = 'login';
let selectedRegisterAvatar = '🧶';

function ensureAuthModal() {
if (document.getElementById('authModal')) return;
const modal = document.createElement('div');
modal.id = 'authModal';
modal.className = 'modal';
modal.setAttribute('role', 'dialog');
modal.setAttribute('aria-modal', 'true');
modal.setAttribute('aria-labelledby', 'authModalTitle');
modal.onclick = e => {
if (e.target === modal) closeAuthModal();
};

const content = document.createElement('div');
content.className = 'modal-content auth-modal-content';
content.id = 'authModalBody';
modal.appendChild(content);
document.body.appendChild(modal);
}

function openAuthModal(defaultTab = 'login') {
ensureAuthModal();
authModalTab = defaultTab;
renderAuthModalBody();
document.getElementById('authModal').classList.add('show');
document.body.style.overflow = 'hidden';
playTone(520, 0.06);
}

function closeAuthModal() {
const modal = document.getElementById('authModal');
if (!modal) return;
modal.classList.remove('show');
if (!document.getElementById('lessonModal')?.classList.contains('show')) {
document.body.style.overflow = '';
}
}

function switchAuthTab(tab) {
authModalTab = tab;
renderAuthModalBody();
}

function selectRegisterAvatar(emoji, btnEl) {
selectedRegisterAvatar = emoji;
document.querySelectorAll('#registerAvatarPicker .emoji-btn').forEach(b => b.classList.remove('active'));
if (btnEl) btnEl.classList.add('active');
}

function renderAuthModalBody() {
const body = document.getElementById('authModalBody');
if (!body) return;
const user = typeof getCurrentUserObject === 'function' ? getCurrentUserObject() : null;

if (user) {
const progress = getLevelProgress(user.xp);
const totalLessons = (appState.lessons || []).length;
body.innerHTML = `
<div class="modal-header">
<h2 id="authModalTitle">โปรไฟล์นักสาน</h2>
<button type="button" class="close-btn" onclick="closeAuthModal()" aria-label="ปิด">✕</button>
</div>
<div class="profile-card-hero">
<div class="profile-avatar-big">${user.avatar || '🧶'}</div>
<div>
<h3>${escapeHtmlSimple(user.displayName)}</h3>
<p class="profile-username">@${escapeHtmlSimple(user.username)}</p>
<span class="profile-level-badge">Lv.${progress.level} • ${progress.title}</span>
</div>
</div>
<div class="level-progress-card">
<div class="level-progress-top">
<span>⚡ ${user.xp} XP</span>
<span>อีก ${progress.xpNeededForNext} XP ถึง Lv.${progress.level + 1}</span>
</div>
<div class="level-progress-track">
<div class="level-progress-fill" style="width:${progress.percent}%"></div>
</div>
</div>
<div class="profile-stats-grid">
<div class="profile-stat-box"><strong>${user.completedLessons.length}/${totalLessons}</strong><span>บทเรียนที่จบ</span></div>
<div class="profile-stat-box"><strong>${user.wonGames.length}/6</strong><span>เกมที่พิชิต</span></div>
<div class="profile-stat-box"><strong>Lv.${progress.level}</strong><span>เลเวลปัจจุบัน</span></div>
</div>
<div class="modal-footer-actions" style="justify-content:space-between;">
<button type="button" class="clear-cart" style="margin-top:0;" onclick="handleUserLogout()">ออกจากระบบ</button>
<button type="button" class="card-btn" onclick="closeAuthModal()">ตกลง</button>
</div>
`;
return;
}

const combinedAccounts = { ...(typeof publicUsersMap !== 'undefined' ? publicUsersMap : {}), ...(appState.users || {}) };
const existingKeys = Object.keys(combinedAccounts);
const quickSwitchHtml = existingKeys.length ? `
<div class="quick-accounts-box">
<p>บัญชีสมาชิกในระบบ (คลิกเพื่อกรอกชื่อ):</p>
<div class="quick-accounts-chips">
${existingKeys.map(k => {
const u = combinedAccounts[k];
const lv = getLevelFromXp(u.xp);
return `<button type="button" class="chip" onclick="prefillLoginUsername('${escapeHtmlSimple(u.username)}')">${u.avatar || '🧶'} ${escapeHtmlSimple(u.displayName)} (Lv.${lv})</button>`;
}).join('')}
</div>
</div>
` : '';

const avatars = ['🧶', '🌿', '🧺', '👜', '✨', '🌸', '🎨', '🦊'];

body.innerHTML = `
<div class="modal-header">
<h2 id="authModalTitle">${authModalTab === 'login' ? '🔐 เข้าสู่ระบบสมาชิก' : '✨ สมัครสมาชิกใหม่'}</h2>
<button type="button" class="close-btn" onclick="closeAuthModal()" aria-label="ปิด">✕</button>
</div>
<p class="auth-subtext">เข้าสู่ระบบเพื่อบันทึก XP เลเวล และสถิติเกมแยกเฉพาะบัญชีของคุณ</p>
<div class="auth-tabs">
<button type="button" class="auth-tab-btn ${authModalTab === 'login' ? 'active' : ''}" onclick="switchAuthTab('login')">เข้าสู่ระบบ</button>
<button type="button" class="auth-tab-btn ${authModalTab === 'register' ? 'active' : ''}" onclick="switchAuthTab('register')">สมัครสมาชิก</button>
</div>
${authModalTab === 'login' ? `
<form class="auth-form" onsubmit="submitUserLogin(event)">
<div class="admin-field">
<label for="loginUsernameInput">ชื่อผู้ใช้ (Username)</label>
<input type="text" id="loginUsernameInput" placeholder="เช่น kanya01" required autocomplete="username">
</div>
<div class="admin-field">
<label for="loginPasswordInput">รหัสผ่าน</label>
<input type="password" id="loginPasswordInput" placeholder="กรอกรหัสผ่าน" required autocomplete="current-password">
</div>
<p id="authErrorMsg" class="auth-error"></p>
<button type="submit" class="card-btn" style="width:100%;margin-top:4px;">เข้าสู่ระบบ →</button>
</form>
${quickSwitchHtml}
` : `
<form class="auth-form" onsubmit="submitUserRegister(event)">
<div class="admin-field">
<label>เลือกไอคอนประจำตัว</label>
<div class="emoji-picker" id="registerAvatarPicker">
${avatars.map(av => `<button type="button" class="emoji-btn ${selectedRegisterAvatar === av ? 'active' : ''}" onclick="selectRegisterAvatar('${av}', this)">${av}</button>`).join('')}
</div>
</div>
<div class="admin-field">
<label for="regUsernameInput">ชื่อผู้ใช้ (ภาษาอังกฤษ/ตัวเลข 3 ตัวขึ้นไป) *</label>
<input type="text" id="regUsernameInput" maxlength="24" placeholder="เช่น somchai_craft" required autocomplete="username">
</div>
<div class="admin-field">
<label for="regDisplayNameInput">ชื่อเล่นที่แสดงในเว็บ</label>
<input type="text" id="regDisplayNameInput" maxlength="24" placeholder="เช่น น้องสมชาย">
</div>
<div class="admin-field">
<label for="regPasswordInput">รหัสผ่าน (4 ตัวขึ้นไป) *</label>
<input type="password" id="regPasswordInput" maxlength="32" placeholder="ตั้งรหัสผ่าน" required autocomplete="new-password">
</div>
<p id="authErrorMsg" class="auth-error"></p>
<button type="submit" class="card-btn" style="width:100%;margin-top:4px;">สมัครสมาชิก &amp; เริ่มเก็บ XP →</button>
</form>
`}
`;
}

function escapeHtmlSimple(str) {
return String(str || '')
.replace(/&/g, '&amp;')
.replace(/</g, '&lt;')
.replace(/>/g, '&gt;')
.replace(/"/g, '&quot;')
.replace(/'/g, '&#39;');
}

function prefillLoginUsername(username) {
const el = document.getElementById('loginUsernameInput');
const pw = document.getElementById('loginPasswordInput');
if (el) el.value = username;
if (pw) pw.focus();
}

async function submitUserLogin(e) {
if (e) e.preventDefault();
const uEl = document.getElementById('loginUsernameInput');
const pEl = document.getElementById('loginPasswordInput');
const errEl = document.getElementById('authErrorMsg');
if (!uEl || !pEl || !errEl) return;

const res = typeof loginUserOnline === 'function'
? await loginUserOnline(uEl.value, pEl.value)
: loginUserAccount(uEl.value, pEl.value);
if (!res.ok) {
errEl.textContent = res.error;
playTone(220, 0.12, 'sawtooth');
return;
}
errEl.textContent = '';
refreshGlobalStats();
celebrateWin();
closeAuthModal();
}

async function submitUserRegister(e) {
if (e) e.preventDefault();
const uEl = document.getElementById('regUsernameInput');
const dEl = document.getElementById('regDisplayNameInput');
const pEl = document.getElementById('regPasswordInput');
const errEl = document.getElementById('authErrorMsg');
if (!uEl || !pEl || !errEl) return;

const res = typeof registerUserOnline === 'function'
? await registerUserOnline(uEl.value, pEl.value, dEl ? dEl.value : '', selectedRegisterAvatar)
: registerUserAccount(uEl.value, pEl.value, dEl ? dEl.value : '', selectedRegisterAvatar);
if (!res.ok) {
errEl.textContent = res.error;
playTone(220, 0.12, 'sawtooth');
return;
}
errEl.textContent = '';
refreshGlobalStats();
celebrateWin();
closeAuthModal();
}

function handleUserLogout() {
logoutUserAccount();
refreshGlobalStats();
renderAuthModalBody();
playTone(420, 0.08);
}

/* HOME INTERACTIONS */
function cycleHeroCraft() {
const btn = document.getElementById('heroCraftBtn');
const emojiEl = document.getElementById('heroArtEmoji');
const hintEl = document.getElementById('heroArtHint');
if (!btn || !emojiEl || !hintEl) return;

heroCraftIndex = (heroCraftIndex + 1) % heroCraftThemes.length;
const theme = heroCraftThemes[heroCraftIndex];
emojiEl.textContent = theme.emoji;
hintEl.textContent = theme.label;
btn.style.background = theme.bg;
playTone(620, 0.06);
}

function nextFunFact() {
const factEl = document.getElementById('funFactText');
if (!factEl || !funFacts.length) return;
currentFactIndex = (currentFactIndex + 1) % funFacts.length;
factEl.textContent = funFacts[currentFactIndex];
playTone(540, 0.05);
}

/* DYNAMIC LESSONS GRID & LESSON MODAL */
async function resolveLessonCoverSrc(lesson, urlPool) {
if (lesson.imageUrl) return lesson.imageUrl;
if (lesson.imageFileId && typeof KrajoodMediaDB !== 'undefined') {
try {
const stored = await KrajoodMediaDB.get(lesson.imageFileId);
if (stored && stored.blob) {
const objUrl = URL.createObjectURL(stored.blob);
urlPool.push(objUrl);
return objUrl;
}
} catch (err) {
/* Ignore */
}
}
return '';
}

async function renderLessonGrid() {
const grid = document.getElementById('lessonGrid');
if (!grid) return;

lessonGridObjectUrls.forEach(u => URL.revokeObjectURL(u));
lessonGridObjectUrls = [];
grid.replaceChildren();

const lessons = appState.lessons || [];
if (!lessons.length) {
const p = document.createElement('p');
p.style.color = 'var(--muted)';
p.textContent = 'ยังไม่มีบทเรียน สามารถเพิ่มได้ที่หน้า Admin ครับ';
grid.appendChild(p);
return;
}

for (const lesson of lessons) {
const card = document.createElement('div');
card.className = 'card';

const iconBox = document.createElement('div');
iconBox.className = `card-icon ${lesson.bg || 'purple-bg'}`;

const coverSrc = await resolveLessonCoverSrc(lesson, lessonGridObjectUrls);
if (coverSrc) {
const img = document.createElement('img');
img.className = 'lesson-cover-img';
img.src = coverSrc;
img.alt = lesson.title;
iconBox.appendChild(img);
} else {
iconBox.textContent = lesson.icon || '🧵';
}

const meta = document.createElement('div');
meta.className = 'card-meta';

const done = appState.completedLessons.includes(lesson.title);
const statusPill = document.createElement('span');
statusPill.className = `badge-pill${done ? ' done' : ''}`;
statusPill.textContent = done ? '✓ เรียนจบแล้ว' : 'ยังไม่เรียน';

const clipPill = document.createElement('span');
const hasVideo = Boolean(lesson.videoUrl || lesson.videoFileId);
const hasImages = Boolean(coverSrc || (lesson.galleryImages && lesson.galleryImages.length));
clipPill.className = 'badge-pill';
if (hasVideo && hasImages) {
clipPill.textContent = '🎬 คลิป + 🖼️ รูป';
} else if (hasVideo) {
clipPill.textContent = '🎬 มีคลิปสอน';
} else if (hasImages) {
clipPill.textContent = '🖼️ มีรูปภาพ';
} else {
clipPill.textContent = `${(lesson.steps || []).length} ขั้นตอน`;
}

meta.append(statusPill, clipPill);

const h3 = document.createElement('h3');
h3.textContent = lesson.title;

const desc = document.createElement('p');
desc.textContent = lesson.desc || '';

const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'card-btn';
btn.textContent = hasVideo ? 'ดูคลิป & เริ่มเรียน →' : 'เริ่มเรียน →';
btn.onclick = () => openLesson(lesson.id);

card.append(iconBox, meta, h3, desc, btn);
grid.appendChild(card);
}
}

async function openLesson(idOrTitle) {
const lessons = appState.lessons || [];
const data = lessons.find(l => l.id === idOrTitle || l.title === idOrTitle);
if (!data) return;

currentOpenLesson = data.title;
currentOpenLessonObj = data;
lessonViewMode = 'step';
currentLessonStepIndex = 0;
const normalizedSteps = (data.steps || []).map(s => (typeof normalizeLessonStep === 'function' ? normalizeLessonStep(s) : { text: String(s || ''), tip: '', imageUrl: '' })).filter(s => s.text);
const alreadyCompleted = appState.completedLessons.includes(data.title);
lessonStepCompletedFlags = normalizedSteps.map(() => alreadyCompleted);

document.getElementById('lessonTitle').textContent = data.title;
document.getElementById('lessonTip').textContent = data.tip || '';

const videoBox = document.getElementById('lessonVideo');
const galleryBox = document.getElementById('lessonGallery');
videoBox.replaceChildren();
if (galleryBox) {
galleryBox.replaceChildren();
galleryBox.style.display = 'none';
}

if (lessonVideoObjectUrl) {
URL.revokeObjectURL(lessonVideoObjectUrl);
lessonVideoObjectUrl = '';
}
lessonModalObjectUrls.forEach(u => URL.revokeObjectURL(u));
lessonModalObjectUrls = [];

let renderedVideo = false;

if (data.videoFileId && typeof KrajoodMediaDB !== 'undefined') {
try {
const stored = await KrajoodMediaDB.get(data.videoFileId);
if (stored && stored.blob) {
lessonVideoObjectUrl = URL.createObjectURL(stored.blob);
const wrap = document.createElement('div');
wrap.className = 'video-player-wrap';
const vid = document.createElement('video');
vid.controls = true;
vid.playsInline = true;
vid.src = lessonVideoObjectUrl;
wrap.appendChild(vid);
videoBox.appendChild(wrap);
renderedVideo = true;
}
} catch (err) {
/* Fallback below */
}
}

if (!renderedVideo && data.videoUrl) {
const ytEmbed = typeof extractYouTubeEmbedUrl === 'function' ? extractYouTubeEmbedUrl(data.videoUrl) : '';
const wrap = document.createElement('div');
wrap.className = 'video-player-wrap';
if (ytEmbed) {
const iframe = document.createElement('iframe');
iframe.src = ytEmbed;
iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
iframe.allowFullscreen = true;
wrap.appendChild(iframe);
} else {
const vid = document.createElement('video');
vid.controls = true;
vid.playsInline = true;
vid.src = data.videoUrl;
wrap.appendChild(vid);
}
videoBox.appendChild(wrap);
renderedVideo = true;
}

const coverSrc = await resolveLessonCoverSrc(data, lessonModalObjectUrls);

if (!renderedVideo && coverSrc) {
const coverImg = document.createElement('img');
coverImg.className = 'lesson-cover-modal-img';
coverImg.src = coverSrc;
coverImg.alt = data.title;
videoBox.appendChild(coverImg);
renderedVideo = true;
}

if (!renderedVideo && typeof generateCraftSvgMarkup === 'function') {
const previewConfig = {
shape: data.visual === 'coaster' ? 'coaster' : data.visual === 'basket' ? 'basket' : data.visual === 'mini' ? 'mini' : 'tote',
pattern: data.visual === 'stripes' ? 'stripes' : data.visual === 'checker' ? 'checker' : 'diamond',
palette: 'genz',
charm: '✨',
tag: data.title.slice(0, 10)
};
videoBox.innerHTML = generateCraftSvgMarkup(previewConfig, 175, 145) +
`<p style="font-size:12px;margin-top:6px;">แผนภาพตัวอย่างโครงสร้าง: <strong>${data.title}</strong></p>`;
}

/* Render gallery images (and cover image if video took main slot) */
if (galleryBox) {
const gallerySrcs = [];
if (coverSrc && (data.videoFileId || data.videoUrl)) {
gallerySrcs.push(coverSrc);
}
for (const g of (data.galleryImages || [])) {
if (g.type === 'url' && g.url) {
gallerySrcs.push(g.url);
} else if (g.type === 'id' && g.id && typeof KrajoodMediaDB !== 'undefined') {
try {
const stored = await KrajoodMediaDB.get(g.id);
if (stored && stored.blob) {
const objUrl = URL.createObjectURL(stored.blob);
lessonModalObjectUrls.push(objUrl);
gallerySrcs.push(objUrl);
}
} catch (err) {
/* Skip */
}
}
}
if (gallerySrcs.length) {
galleryBox.style.display = 'grid';
gallerySrcs.forEach((src, i) => {
const item = document.createElement('div');
item.className = 'lesson-gallery-item';
const img = document.createElement('img');
img.src = src;
img.alt = `${data.title} ภาพประกอบ ${i + 1}`;
item.appendChild(img);
galleryBox.appendChild(item);
});
}
}

renderLessonStepsArea();

const completeBtn = document.getElementById('completeLessonBtn');
if (completeBtn) {
const alreadyDone = appState.completedLessons.includes(data.title);
completeBtn.textContent = alreadyDone ? '✓ เรียนจบบทนี้แล้ว' : '✓ เรียนจบบทนี้ (+20 XP)';
completeBtn.disabled = alreadyDone;
}

document.getElementById('lessonModal').classList.add('show');
document.body.style.overflow = 'hidden';
playTone(500, 0.06);
}

function setLessonViewMode(mode) {
lessonViewMode = mode === 'all' ? 'all' : 'step';
renderLessonStepsArea();
if (typeof playTone === 'function') playTone(560, 0.05);
}

function goToLessonStep(idx) {
if (!currentOpenLessonObj) return;
const steps = (currentOpenLessonObj.steps || []).map(s => (typeof normalizeLessonStep === 'function' ? normalizeLessonStep(s) : { text: String(s || ''), tip: '', imageUrl: '' })).filter(s => s.text);
if (!steps.length) return;
currentLessonStepIndex = Math.max(0, Math.min(steps.length - 1, idx));
renderLessonStepsArea();
if (typeof playTone === 'function') playTone(520, 0.05);
}

function completeCurrentLessonStep() {
if (!currentOpenLessonObj) return;
const steps = (currentOpenLessonObj.steps || []).map(s => (typeof normalizeLessonStep === 'function' ? normalizeLessonStep(s) : { text: String(s || ''), tip: '', imageUrl: '' })).filter(s => s.text);
if (!steps.length) return;
lessonStepCompletedFlags[currentLessonStepIndex] = true;
if (currentLessonStepIndex < steps.length - 1) {
currentLessonStepIndex++;
if (typeof playTone === 'function') playTone(660, 0.07);
} else {
if (typeof playTone === 'function') playTone(780, 0.1);
}
renderLessonStepsArea();
}

function renderLessonStepsArea() {
const container = document.getElementById('lessonSteps');
const stepBtn = document.getElementById('lessonModeStepBtn');
const allBtn = document.getElementById('lessonModeAllBtn');
if (!container || !currentOpenLessonObj) return;

if (stepBtn) stepBtn.classList.toggle('active', lessonViewMode === 'step');
if (allBtn) allBtn.classList.toggle('active', lessonViewMode === 'all');

const steps = (currentOpenLessonObj.steps || [])
.map(s => (typeof normalizeLessonStep === 'function' ? normalizeLessonStep(s) : { text: String(s || ''), tip: '', imageUrl: '' }))
.filter(s => s.text);

container.replaceChildren();
if (!steps.length) {
const p = document.createElement('p');
p.style.color = 'var(--muted)';
p.textContent = 'ยังไม่มีขั้นตอนในบทเรียนนี้';
container.appendChild(p);
return;
}

if (lessonViewMode === 'step') {
const idx = Math.max(0, Math.min(steps.length - 1, currentLessonStepIndex));
const step = steps[idx];
const doneCount = lessonStepCompletedFlags.filter(Boolean).length;
const pct = Math.round(((idx + 1) / steps.length) * 100);

const wrap = document.createElement('div');
wrap.className = 'step-wizard-box';

const progHeader = document.createElement('div');
progHeader.className = 'step-wizard-header';
progHeader.innerHTML = `<span>ขั้นตอนที่ <strong>${idx + 1} / ${steps.length}</strong></span><span>ทำแล้ว ${doneCount}/${steps.length} ขั้น</span>`;

const progTrack = document.createElement('div');
progTrack.className = 'step-wizard-track';
const progFill = document.createElement('div');
progFill.className = 'step-wizard-fill';
progFill.style.width = `${pct}%`;
progTrack.appendChild(progFill);

const dotsRow = document.createElement('div');
dotsRow.className = 'step-wizard-dots';
steps.forEach((_, i) => {
const dot = document.createElement('button');
dot.type = 'button';
dot.className = `step-dot-btn${i === idx ? ' active' : ''}${lessonStepCompletedFlags[i] ? ' done' : ''}`;
dot.textContent = lessonStepCompletedFlags[i] ? `✓ ${i + 1}` : String(i + 1);
dot.onclick = () => goToLessonStep(i);
dotsRow.appendChild(dot);
});

const card = document.createElement('div');
card.className = 'step-wizard-card';

const badge = document.createElement('div');
badge.className = 'step-wizard-badge';
badge.textContent = `STEP ${idx + 1}${lessonStepCompletedFlags[idx] ? ' • เสร็จแล้ว ✓' : ''}`;
card.appendChild(badge);

if (step.imageUrl) {
const img = document.createElement('img');
img.className = 'lesson-step-img';
img.src = step.imageUrl;
img.alt = `ภาพประกอบขั้นตอนที่ ${idx + 1}`;
card.appendChild(img);
}

const bodyTxt = document.createElement('p');
bodyTxt.className = 'step-wizard-text';
bodyTxt.textContent = step.text;
card.appendChild(bodyTxt);

if (step.tip) {
const tipEl = document.createElement('div');
tipEl.className = 'step-wizard-tip';
tipEl.textContent = `💡 ${step.tip}`;
card.appendChild(tipEl);
}

const navRow = document.createElement('div');
navRow.className = 'step-wizard-nav';

const prevBtn = document.createElement('button');
prevBtn.type = 'button';
prevBtn.className = 'secondary-action-btn';
prevBtn.style.marginTop = '0';
prevBtn.textContent = '← ก่อนหน้า';
prevBtn.disabled = idx === 0;
prevBtn.onclick = () => goToLessonStep(idx - 1);

const nextStepBtn = document.createElement('button');
nextStepBtn.type = 'button';
nextStepBtn.className = 'card-btn';
nextStepBtn.style.marginTop = '0';
nextStepBtn.textContent = idx < steps.length - 1 ? '✓ ทำขั้นนี้เสร็จ → ถัดไป' : (lessonStepCompletedFlags[idx] ? '✓ ทำครบทุกขั้นตอนแล้ว' : '✓ เสร็จสิ้นขั้นตอนสุดท้าย');
nextStepBtn.onclick = () => completeCurrentLessonStep();

navRow.append(prevBtn, nextStepBtn);
wrap.append(progHeader, progTrack, dotsRow, card, navRow);
container.appendChild(wrap);
return;
}

steps.forEach((step, index) => {
const label = document.createElement('label');
label.className = 'lesson-step';
label.style.flexDirection = 'column';

const topLine = document.createElement('div');
topLine.style.display = 'flex';
topLine.style.alignItems = 'flex-start';
topLine.style.gap = '10px';
topLine.style.width = '100%';

const cb = document.createElement('input');
cb.type = 'checkbox';
cb.checked = Boolean(lessonStepCompletedFlags[index]);
cb.onchange = () => {
lessonStepCompletedFlags[index] = cb.checked;
};

const span = document.createElement('span');
span.style.flex = '1';
span.textContent = `STEP ${index + 1} : ${step.text}`;

const focusStepBtn = document.createElement('button');
focusStepBtn.type = 'button';
focusStepBtn.className = 'step-mini-btn';
focusStepBtn.textContent = 'ดูขั้นนี้';
focusStepBtn.onclick = e => {
e.preventDefault();
lessonViewMode = 'step';
currentLessonStepIndex = index;
renderLessonStepsArea();
};

topLine.append(cb, span, focusStepBtn);
label.appendChild(topLine);

if (step.imageUrl) {
const img = document.createElement('img');
img.className = 'lesson-step-img';
img.src = step.imageUrl;
img.alt = `ภาพขั้นตอนที่ ${index + 1}`;
label.appendChild(img);
}
if (step.tip) {
const tipEl = document.createElement('div');
tipEl.className = 'step-wizard-tip';
tipEl.style.width = '100%';
tipEl.textContent = `💡 ${step.tip}`;
label.appendChild(tipEl);
}

container.appendChild(label);
});
}

function markLessonCompleted() {
if (!currentOpenLesson) return;
if (!appState.completedLessons.includes(currentOpenLesson)) {
appState.completedLessons.push(currentOpenLesson);
awardXp(20);
celebrateWin();
}
closeLesson();
}

function closeLesson() {
const modal = document.getElementById('lessonModal');
if (!modal) return;
modal.classList.remove('show');
document.body.style.overflow = '';
const videoBox = document.getElementById('lessonVideo');
if (videoBox) videoBox.replaceChildren();
const galleryBox = document.getElementById('lessonGallery');
if (galleryBox) galleryBox.replaceChildren();
if (lessonVideoObjectUrl) {
URL.revokeObjectURL(lessonVideoObjectUrl);
lessonVideoObjectUrl = '';
}
lessonModalObjectUrls.forEach(u => URL.revokeObjectURL(u));
lessonModalObjectUrls = [];
}

/* COMMUNITY SHOWCASE (ONLINE MULTI-USER + SEARCH + COMMENTS) */
let currentOpenDesignId = '';

function updateCommunityOnlineBadge() {
const badge = document.getElementById('communityOnlineBadge');
if (!badge) return;
if (typeof isServerOnline !== 'undefined' && isServerOnline) {
badge.textContent = `🟢 ออนไลน์ • ${onlineDesigns.length} ผลงาน`;
badge.classList.add('online');
} else {
badge.textContent = '🟡 โหมดออฟไลน์ (เครื่องนี้)';
badge.classList.remove('online');
}
}

function getAllCommunityDesigns() {
if (typeof isServerOnline !== 'undefined' && isServerOnline && Array.isArray(onlineDesigns)) {
return onlineDesigns;
}
const localCmtMap = appState.localDesignComments || {};
const customWithLocalCmts = (appState.customDesigns || []).map(it => ({
...it,
comments: [...(it.comments || []), ...(localCmtMap[it.id] || [])]
}));
const starterWithIds = initialShowcase.map((it, idx) => {
const sid = `showcase_${idx + 1}`;
return {
id: sid,
...it,
authorDisplayName: 'Krajood Studio',
authorAvatar: '🧺',
comments: [...(it.comments || []), ...(localCmtMap[sid] || [])],
isStarter: true
};
});
return [...customWithLocalCmts, ...starterWithIds];
}

function getDesignLikesCount(item) {
const base = Number(item.baseLikes || 0);
if (typeof isServerOnline !== 'undefined' && isServerOnline && Array.isArray(item.likedBy)) {
return base + item.likedBy.length;
}
return base + (isDesignLikedByMe(item) ? 1 : 0);
}

function isDesignLikedByMe(item) {
if (typeof isServerOnline !== 'undefined' && isServerOnline && Array.isArray(item.likedBy) && typeof getActorId === 'function') {
return item.likedBy.includes(getActorId());
}
return appState.likedTitles.includes(item.id || item.title);
}

function setShowcaseFilter(filter, btnEl) {
currentShowcaseFilter = filter;
if (btnEl && btnEl.parentElement) {
btnEl.parentElement.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
btnEl.classList.add('active');
}
renderCommunityShowcase();
}

async function refreshOnlineCommunity() {
if (typeof syncWithOnlineServer === 'function') {
await syncWithOnlineServer();
}
renderCommunityShowcase();
refreshGlobalStats();
if (currentOpenDesignId && document.getElementById('designModal')?.classList.contains('show')) {
renderDesignModalContent(currentOpenDesignId);
}
}

async function toggleLikeCraft(designId) {
if (typeof isServerOnline !== 'undefined' && isServerOnline && typeof toggleOnlineDesignLike === 'function') {
const prevLv = getLevelFromXp(appState.xp);
const res = await toggleOnlineDesignLike(designId);
if (res && res.ok) {
const newLv = getLevelFromXp(appState.xp);
if (res.added) {
playTone(720, 0.07);
if (newLv > prevLv) {
showLevelUpToast(newLv);
celebrateWin();
}
} else {
playTone(420, 0.05);
}
refreshGlobalStats();
if (currentOpenDesignId === designId && document.getElementById('designModal')?.classList.contains('show')) {
renderDesignModalContent(designId);
}
return;
}
}

const idx = appState.likedTitles.indexOf(designId);
if (idx >= 0) {
appState.likedTitles.splice(idx, 1);
saveAppState();
refreshGlobalStats();
playTone(420, 0.05);
} else {
appState.likedTitles.push(designId);
awardXp(2);
playTone(720, 0.07);
}
renderCommunityShowcase();
if (currentOpenDesignId === designId && document.getElementById('designModal')?.classList.contains('show')) {
renderDesignModalContent(designId);
}
}

function renderCommunityShowcase() {
const grid = document.getElementById('communityGrid');
if (!grid || typeof generateCraftSvgMarkup !== 'function') return;
grid.replaceChildren();
updateCommunityOnlineBadge();

const searchEl = document.getElementById('communitySearchInput');
const sortEl = document.getElementById('communitySortSelect');
const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
const sortMode = sortEl ? sortEl.value : 'newest';

let allItems = [...getAllCommunityDesigns()];

if (currentShowcaseFilter === 'community') {
allItems = allItems.filter(it => !it.isStarter);
} else if (currentShowcaseFilter === 'mine') {
const me = appState.currentUser;
allItems = allItems.filter(it => (me ? it.authorUsername === me : it.isUserCreated));
} else if (currentShowcaseFilter === 'ideas') {
allItems = allItems.filter(it => it.isStarter || !it.authorUsername || it.authorUsername === 'krajood_studio');
}

if (q) {
allItems = allItems.filter(it => {
const hay = [
it.title,
it.subtitle,
it.tag,
it.shape,
it.pattern,
it.authorDisplayName,
it.authorUsername
].join(' ').toLowerCase();
return hay.includes(q);
});
}

if (sortMode === 'likes') {
allItems.sort((a, b) => getDesignLikesCount(b) - getDesignLikesCount(a));
} else if (sortMode === 'comments') {
allItems.sort((a, b) => (b.comments || []).length - (a.comments || []).length);
}

if (!allItems.length) {
const emptyMsg = document.createElement('p');
emptyMsg.style.color = 'var(--muted)';
emptyMsg.textContent = q
? `ไม่พบผลงานที่ตรงกับ "${q}" ลองคำค้นหาอื่นหรือดูทั้งหมดได้เลย`
: 'ยังไม่มีผลงานในหมวดนี้ ลองไปออกแบบชิ้นแรกที่หน้า DESIGN ได้เลย!';
grid.appendChild(emptyMsg);
return;
}

allItems.forEach((item, idx) => {
const designId = item.id || `${item.title}_${idx}`;
const card = document.createElement('div');
card.className = 'card community-design-card';

const preview = document.createElement('div');
preview.className = 'card-icon purple-bg';
preview.style.cursor = 'pointer';
preview.innerHTML = generateCraftSvgMarkup({
shape: item.shape,
pattern: item.pattern,
palette: item.palette,
customColors: item.customColors || null,
charm: item.charm || '',
tag: item.tag
}, 145, 132);
preview.onclick = () => openDesignModal(designId);

const meta = document.createElement('div');
meta.className = 'card-meta';
const pill = document.createElement('span');
const isMine = (appState.currentUser && item.authorUsername === appState.currentUser) || item.isUserCreated;
pill.className = `badge-pill${isMine ? ' done' : ''}`;
if (item.isStarter) {
pill.textContent = '💡 ไอเดียแนะนำ';
} else {
pill.textContent = `${item.authorAvatar || '🧶'} ${item.authorDisplayName || 'นักสานออนไลน์'}`;
}

const isLiked = isDesignLikedByMe(item);
const likesCount = getDesignLikesCount(item);
const cmtCount = (item.comments || []).length;

const actionPills = document.createElement('div');
actionPills.style.display = 'flex';
actionPills.style.gap = '6px';
actionPills.style.alignItems = 'center';

const cmtPill = document.createElement('button');
cmtPill.type = 'button';
cmtPill.className = 'like-btn';
cmtPill.textContent = `💬 ${cmtCount}`;
cmtPill.onclick = () => openDesignModal(designId);

const likeBtn = document.createElement('button');
likeBtn.type = 'button';
likeBtn.className = `like-btn${isLiked ? ' liked' : ''}`;
likeBtn.textContent = `${isLiked ? '❤️' : '🤍'} ${likesCount}`;
likeBtn.onclick = () => toggleLikeCraft(designId);

actionPills.append(cmtPill, likeBtn);
meta.append(pill, actionPills);

const title = document.createElement('h3');
title.textContent = item.title;
title.style.cursor = 'pointer';
title.onclick = () => openDesignModal(designId);

const sub = document.createElement('p');
sub.textContent = item.subtitle;

const pal = typeof resolveCraftPalette === 'function' ? resolveCraftPalette(item) : null;
const swatchRow = document.createElement('div');
swatchRow.className = 'design-swatch-strip';
if (pal) {
[pal.base, pal.accent, pal.trim].forEach(hex => {
const dot = document.createElement('span');
dot.className = 'design-swatch-dot';
dot.style.background = hex;
swatchRow.appendChild(dot);
});
}

const openBtn = document.createElement('button');
openBtn.type = 'button';
openBtn.className = 'card-btn';
openBtn.textContent = `ดูแบบ & คอมเมนต์ (${cmtCount}) →`;
openBtn.onclick = () => openDesignModal(designId);

card.append(preview, meta, title, sub, swatchRow, openBtn);
grid.appendChild(card);
});
}

function openDesignModal(designId) {
const modal = document.getElementById('designModal');
if (!modal) return;
currentOpenDesignId = designId;
renderDesignModalContent(designId);
modal.classList.add('show');
document.body.style.overflow = 'hidden';
playTone(540, 0.06);
}

function closeDesignModal() {
const modal = document.getElementById('designModal');
if (!modal) return;
modal.classList.remove('show');
currentOpenDesignId = '';
if (!document.getElementById('lessonModal')?.classList.contains('show') && !document.getElementById('authModal')?.classList.contains('show')) {
document.body.style.overflow = '';
}
}

function renderDesignModalContent(designId) {
const body = document.getElementById('designModalBody');
if (!body) return;
const item = getAllCommunityDesigns().find((d, i) => (d.id || `${d.title}_${i}`) === designId);
if (!item) {
closeDesignModal();
return;
}
const pal = typeof resolveCraftPalette === 'function' ? resolveCraftPalette(item) : { base: '#e5cb9a', accent: '#c9a66b', trim: '#704b24' };
const isLiked = isDesignLikedByMe(item);
const likesCount = getDesignLikesCount(item);
const comments = item.comments || [];
const authorLabel = item.isStarter ? 'Krajood Studio (ไอเดียแนะนำ)' : `${item.authorAvatar || '🧶'} ${item.authorDisplayName || 'นักสานออนไลน์'}`;

body.innerHTML = `
<div class="modal-header">
<h2 id="designModalTitle">${escapeHtmlSimple(item.title)}</h2>
<button type="button" class="close-btn" onclick="closeDesignModal()" aria-label="ปิด">✕</button>
</div>
<p style="font-size:13px;color:var(--muted);margin-top:4px;">สร้างโดย: <strong>${escapeHtmlSimple(authorLabel)}</strong> • ${escapeHtmlSimple(item.subtitle)}</p>

<div class="design-modal-stage" id="designModalSvgStage">
${generateCraftSvgMarkup({
shape: item.shape,
pattern: item.pattern,
palette: item.palette,
customColors: item.customColors || null,
charm: item.charm || '',
tag: item.tag
}, 220, 200)}
</div>

<div class="design-modal-actions">
<div class="design-swatch-strip" style="margin-top:0;">
<span class="design-swatch-dot" style="background:${escapeHtmlSimple(pal.base)}" title="สีพื้น"></span>
<span class="design-swatch-dot" style="background:${escapeHtmlSimple(pal.accent)}" title="สีลาย"></span>
<span class="design-swatch-dot" style="background:${escapeHtmlSimple(pal.trim)}" title="สีขอบ"></span>
<span style="font-size:12px;color:var(--muted);margin-left:4px;">${escapeHtmlSimple(item.shape)} • ${escapeHtmlSimple(item.pattern)}</span>
</div>
<div style="display:flex;gap:8px;flex-wrap:wrap;">
<button type="button" class="like-btn ${isLiked ? 'liked' : ''}" onclick="toggleLikeCraft('${escapeHtmlSimple(designId)}')">${isLiked ? '❤️' : '🤍'} ถูกใจ (${likesCount})</button>
<button type="button" class="step-mini-btn" onclick="downloadModalDesignPng('${escapeHtmlSimple(item.shape || 'craft')}')">⬇️ PNG</button>
</div>
</div>

<div class="design-comments-section">
<h4>💬 คอมเมนต์ใต้ดีไซน์ (${comments.length})</h4>
<div class="design-comments-list" id="designCommentsList">
${comments.length ? comments.map(c => `
<div class="design-comment-item">
<div class="design-comment-head">
<span>${c.authorAvatar || '💬'} <strong>${escapeHtmlSimple(c.authorName || 'ผู้เยี่ยมชม')}</strong></span>
<span>${escapeHtmlSimple(c.createdAt || '')}</span>
</div>
<p>${escapeHtmlSimple(c.text)}</p>
</div>
`).join('') : '<p style="font-size:13px;color:var(--muted);">ยังไม่มีคอมเมนต์ เป็นคนแรกที่คอมเมนต์ดีไซน์นี้ได้เลย!</p>'}
</div>

<form class="design-comment-form" onsubmit="submitDesignComment(event, '${escapeHtmlSimple(designId)}')">
<input type="text" id="designCommentInput" maxlength="250" placeholder="พิมพ์ความคิดเห็นเกี่ยวกับดีไซน์นี้... (+3 XP)" required>
<button type="submit" class="card-btn" style="margin-top:0;white-space:nowrap;">ส่งคอมเมนต์</button>
</form>
<p id="designCommentStatus" class="result-text" style="margin-top:6px;"></p>
</div>
`;
}

function downloadModalDesignPng(shape) {
const stage = document.getElementById('designModalSvgStage');
const svg = stage ? stage.querySelector('svg') : null;
if (svg && typeof downloadSvgElementAsPng === 'function') {
downloadSvgElementAsPng(svg, `krajood-community-${shape}.png`);
}
}

async function submitDesignComment(e, designId) {
if (e) e.preventDefault();
const input = document.getElementById('designCommentInput');
const statusEl = document.getElementById('designCommentStatus');
if (!input) return;
const text = input.value.trim();
if (!text) return;

const prevLv = getLevelFromXp(appState.xp);
const res = typeof postOnlineDesignComment === 'function' ? await postOnlineDesignComment(designId, text) : null;
if (!res || !res.ok) {
if (statusEl) {
statusEl.style.color = '#d45b70';
statusEl.textContent = (res && res.error) || 'ไม่สามารถส่งคอมเมนต์ได้ในขณะนี้';
}
return;
}

input.value = '';
const newLv = getLevelFromXp(appState.xp);
if (newLv > prevLv) {
showLevelUpToast(newLv);
celebrateWin();
} else {
playTone(680, 0.07);
}
refreshGlobalStats();
renderDesignModalContent(designId);
const newStatus = document.getElementById('designCommentStatus');
if (newStatus) {
newStatus.style.color = '#3b8b42';
newStatus.textContent = appState.currentUser ? '✓ ส่งคอมเมนต์แล้ว! (+3 XP)' : '✓ ส่งคอมเมนต์แล้ว!';
}
}

/* FEEDBACK SYSTEM */
function rate(score) {
selectedRating = score;
document.querySelectorAll('#stars button').forEach((star, index) => {
star.classList.toggle('active', index < score);
});
document.getElementById('ratingText').textContent = `คุณให้คะแนน ${score} / 5 ดาว`;
playTone(460 + score * 65, 0.06);
}

function renderFeedbackWall() {
const list = document.getElementById('feedbackList');
const avgBadge = document.getElementById('feedbackAvgBadge');
if (!list || !avgBadge) return;

avgBadge.textContent = `เฉลี่ย ${getAverageRatingText()} (${appState.feedbacks.length} รีวิว)`;
list.replaceChildren();

appState.feedbacks.slice(0, 8).forEach(entry => {
const card = document.createElement('div');
card.className = 'feedback-entry';

const top = document.createElement('div');
top.className = 'feedback-entry-top';
const starsStr = '★'.repeat(entry.rating) + '☆'.repeat(5 - entry.rating);
const starSpan = document.createElement('span');
starSpan.textContent = starsStr;

const timeSpan = document.createElement('span');
timeSpan.style.color = 'var(--muted)';
timeSpan.style.fontWeight = '400';
timeSpan.style.fontSize = '11px';
timeSpan.textContent = `${entry.authorName ? entry.authorName + ' • ' : ''}${entry.time || ''}`;

top.append(starSpan, timeSpan);

const body = document.createElement('p');
body.textContent = entry.text || '(ให้คะแนนอย่างเดียว)';

card.append(top, body);
list.appendChild(card);
});
}

async function sendFeedback() {
const commentEl = document.getElementById('comment');
const resultEl = document.getElementById('feedbackResult');
if (!commentEl || !resultEl) return;

const comment = commentEl.value.trim();
if (selectedRating === 0) {
resultEl.style.color = '#d45b70';
resultEl.textContent = 'กรุณาเลือกคะแนนดาวก่อนส่ง';
return;
}

if (typeof isServerOnline !== 'undefined' && isServerOnline && typeof postOnlineFeedback === 'function') {
const prevLv = getLevelFromXp(appState.xp);
const res = await postOnlineFeedback(selectedRating, comment || 'สนุกมาก ชอบเลย!');
if (res && res.ok) {
const newLv = getLevelFromXp(appState.xp);
if (newLv > prevLv) showLevelUpToast(newLv);
resultEl.style.color = '#3b8b42';
resultEl.textContent = 'ขอบคุณสำหรับคะแนนและความคิดเห็นของคุณ! (+10 XP) 💜';
commentEl.value = '';
selectedRating = 0;
document.querySelectorAll('#stars button').forEach(star => star.classList.remove('active'));
document.getElementById('ratingText').textContent = 'ยังไม่ได้ให้คะแนน';
renderFeedbackWall();
refreshGlobalStats();
celebrateWin();
return;
}
}

const nowStr = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
const activeUser = typeof getCurrentUserObject === 'function' ? getCurrentUserObject() : null;
appState.feedbacks.unshift({
id: 'fb_' + Date.now(),
rating: selectedRating,
text: comment || 'สนุกมาก ชอบเลย!',
authorName: activeUser ? activeUser.displayName : 'ผู้เยี่ยมชม',
time: `วันนี้ ${nowStr}`
});
awardXp(10);

resultEl.style.color = '#3b8b42';
resultEl.textContent = 'ขอบคุณสำหรับคะแนนและความคิดเห็นของคุณ! (+10 XP) 💜';

commentEl.value = '';
selectedRating = 0;
document.querySelectorAll('#stars button').forEach(star => star.classList.remove('active'));
document.getElementById('ratingText').textContent = 'ยังไม่ได้ให้คะแนน';

renderFeedbackWall();
refreshGlobalStats();
celebrateWin();
}

/* SHOPPING CART */
function addCart(name, price) {
const existing = appState.cart.find(item => item.name === name);
if (existing) {
existing.quantity++;
} else {
appState.cart.push({ name, price, quantity: 1 });
}
saveAppState();
updateCart();
playTone(680, 0.07);
}

function changeQuantity(name, change) {
const item = appState.cart.find(item => item.name === name);
if (!item) return;

item.quantity += change;
if (item.quantity <= 0) {
appState.cart = appState.cart.filter(i => i.name !== name);
}
saveAppState();
updateCart();
}

function removeItem(name) {
appState.cart = appState.cart.filter(item => item.name !== name);
saveAppState();
updateCart();
}

function clearCart() {
appState.cart = [];
const msg = document.getElementById('orderSummaryMsg');
if (msg) msg.textContent = '';
saveAppState();
updateCart();
}

function previewOrderSummary() {
const msg = document.getElementById('orderSummaryMsg');
if (!msg) return;
if (!appState.cart.length) {
msg.style.color = '#d45b70';
msg.textContent = 'กรุณาเลือกชุด DIY Kit ลงตะกร้าก่อนดูใบสรุป';
return;
}
const total = appState.cart.reduce((s, it) => s + it.price * it.quantity, 0);
const qty = appState.cart.reduce((s, it) => s + it.quantity, 0);
msg.style.color = '#3b8b42';
msg.textContent = `🧾 สรุปรายการทดลอง: ${qty} ชิ้น | ยอดรวม ฿${total} (พร้อมลุยงานสานแล้ว!)`;
celebrateWin();
}

function updateCart() {
const container = document.getElementById('cartItems');
const empty = document.getElementById('cartEmpty');
const totalEl = document.getElementById('cartTotal');
if (!container || !empty || !totalEl) return;

container.replaceChildren();
empty.style.display = appState.cart.length ? 'none' : 'block';

let total = 0;
appState.cart.forEach(item => {
total += item.price * item.quantity;

const row = document.createElement('div');
row.className = 'cart-row';

const label = document.createElement('span');
label.textContent = `${item.name} — ฿${item.price * item.quantity}`;

const controls = document.createElement('div');
controls.className = 'quantity-controls';

const minus = document.createElement('button');
minus.textContent = '−';
minus.onclick = () => changeQuantity(item.name, -1);

const quantity = document.createElement('span');
quantity.textContent = String(item.quantity);

const plus = document.createElement('button');
plus.textContent = '+';
plus.onclick = () => changeQuantity(item.name, 1);

const remove = document.createElement('button');
remove.className = 'remove-btn';
remove.textContent = 'ลบ';
remove.onclick = () => removeItem(item.name);

controls.append(minus, quantity, plus, remove);
row.append(label, controls);
container.appendChild(row);
});

totalEl.textContent = '฿' + total;
}

/* INIT ONLY WHAT EXISTS ON CURRENT PAGE */
document.addEventListener('DOMContentLoaded', async () => {
updateSoundButton();
refreshGlobalStats();

if (typeof updateStudioPreview === 'function' && document.getElementById('studioSvgStage')) {
updateStudioPreview();
}
if (document.getElementById('communityGrid')) {
renderCommunityShowcase();
}
if (document.getElementById('feedbackList')) {
renderFeedbackWall();
}
if (document.getElementById('cartItems')) {
updateCart();
}
if (typeof updateGameBadges === 'function' && document.getElementById('best-quiz')) {
updateGameBadges();
}

if (typeof syncWithOnlineServer === 'function') {
const online = await syncWithOnlineServer();
if (online) {
refreshGlobalStats();
if (document.getElementById('feedbackList')) {
renderFeedbackWall();
}
if (typeof renderAdminGate === 'function' && document.getElementById('adminLoginView')) {
renderAdminGate();
}
if (document.getElementById('communityGrid')) {
setInterval(() => {
refreshOnlineCommunity();
}, 8000);
}
}
}
});
