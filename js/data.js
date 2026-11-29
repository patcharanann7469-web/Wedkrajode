/* KRAJOOD CRAFT — Structured Data, Dynamic Lessons & Local Video Storage */

const STORAGE_KEY = 'krajood_craft_v4';

const defaultLessons = [
{
id: 'lesson_basic',
title: 'พื้นฐานการสาน',
icon: '🧵',
bg: 'purple-bg',
desc: 'รู้จักวัสดุ อุปกรณ์ และการเตรียมเส้นกระจูดก่อนเริ่มทำงาน',
tip: 'เคล็ดลับ: พรมน้ำให้เส้นกระจูดมีความชื้นพอดีก่อนสาน จะช่วยให้เส้นนิ่มโค้งงอง่ายและไม่แตกหัก',
visual: 'checker',
videoUrl: '',
videoFileId: '',
imageUrl: '',
imageFileId: '',
galleryImages: [],
steps: [
'ศึกษาลักษณะของต้นกระจูดและคุณสมบัติความเหนียวของเส้นใยธรรมชาติ',
'ทำความรู้จักอุปกรณ์สำหรับการจักสาน เช่น มีดตอก ไม้รีด และกรรไกร',
'เรียนรู้การตากแดด คลุกดินขาว และรีดเส้นกระจูดก่อนเริ่มใช้งาน',
'ทดลองสานลายขัดพื้นฐาน (1 ยก 1 ข่ม) ให้แนวเส้นชิดสม่ำเสมอ'
]
},
{
id: 'lesson_coaster',
title: 'ที่รองแก้ว',
icon: '☕',
bg: 'pink-bg',
desc: 'ฝึกสานลายพื้นฐานและสร้างที่รองแก้วด้วยตัวเอง',
tip: 'เคล็ดลับ: กดแนวเส้นให้ชิดกันทุกแถวเพื่อให้ฐานที่รองแก้วเรียบสนิท วางแก้วได้มั่นคง',
visual: 'coaster',
videoUrl: '',
videoFileId: '',
imageUrl: '',
imageFileId: '',
galleryImages: [],
steps: [
'เตรียมเส้นกระจูดขนาดสม่ำเสมอและเลือกคู่สีที่ชอบ',
'เริ่มสานจากจุดกึ่งกลางของชิ้นงานแบบลายขัด',
'สานต่อขยายขอบออกจนได้ขนาดประมาณ 10×10 ซม.',
'พับเก็บปลายเส้นตามแนวขอบและตรวจสอบความเรียบร้อย'
]
},
{
id: 'lesson_keychain',
title: 'พวงกุญแจ',
icon: '🔑',
bg: 'green-bg',
desc: 'สร้างของตกแต่งชิ้นเล็ก เพิ่มความน่ารักให้สิ่งของ',
tip: 'เคล็ดลับ: ใช้เศษเส้นกระจูดเหลือใช้มาสานต่อยอดและเพิ่มสติกเกอร์หรือลูกปัดให้น่ารักยิ่งขึ้น',
visual: 'mini',
videoUrl: '',
videoFileId: '',
imageUrl: '',
imageFileId: '',
galleryImages: [],
steps: [
'คัดเลือกเส้นกระจูดขนาดเล็กหรือเศษเส้นจากงานชิ้นใหญ่',
'เริ่มขึ้นรูปทรงสี่เหลี่ยมมินิหรือรูปหัวใจขนาดกะทัดรัด',
'เก็บปลายเส้นซ่อนเข้าด้านในให้แน่นหนา',
'คล้องห่วงพวงกุญแจและติดป้ายแท็กตกแต่ง'
]
},
{
id: 'lesson_minibag',
title: 'กระเป๋าจิ๋ว',
icon: '👜',
bg: 'blue-bg',
desc: 'เรียนรู้การสานและการประกอบกระเป๋าขนาดเล็ก',
tip: 'เคล็ดลับ: การพับมุมฐานกระเป๋าอย่างแม่นยำจะช่วยให้กระเป๋าตั้งทรงสวยโดยไม่ต้องใส่โครงแข็ง',
visual: 'tote',
videoUrl: '',
videoFileId: '',
imageUrl: '',
imageFileId: '',
galleryImages: [],
steps: [
'เตรียมเส้นกระจูดย้อมสีตามคู่สีที่ออกแบบไว้',
'สานแผ่นฐานกระเป๋าก่อนแล้วจึงหักมุมตั้งผนังทั้ง 4 ด้าน',
'สานลำตัวกระเป๋าขึ้นสูงตามต้องการด้วยลายทแยงหรือลายขัด',
'เย็บประกอบหูหิ้วและติดกระดุมตกแต่ง'
]
},
{
id: 'lesson_pencil',
title: 'ที่ใส่เครื่องเขียน',
icon: '📚',
bg: 'green-bg',
desc: 'ฝึกขึ้นรูปภาชนะสำหรับจัดเก็บเครื่องเขียน',
tip: 'เคล็ดลับ: ใช้แก้วหรือขวดทรงกระบอกเป็นแม่แบบด้านในขณะสานขึ้นรูป จะช่วยให้ทรงตั้งตรงเป๊ะ',
visual: 'basket',
videoUrl: '',
videoFileId: '',
imageUrl: '',
imageFileId: '',
galleryImages: [],
steps: [
'เตรียมเส้นกระจูดและแม่แบบทรงกระบอกหรือสี่เหลี่ยม',
'เริ่มสานส่วนฐานให้พอดีกับขนาดฐานของแม่แบบ',
'หักเส้นตั้งขึ้นรูปด้านข้างรอบแม่แบบ',
'ถักเก็บขอบปากภาชนะให้แข็งแรงและนำแม่แบบออก'
]
},
{
id: 'lesson_placemat',
title: 'แผ่นรองจาน',
icon: '🍽️',
bg: 'purple-bg',
desc: 'ต่อยอดลวดลายและขนาดเป็นของใช้และของตกแต่ง',
tip: 'เคล็ดลับ: หลังสานเสร็จควรผึ่งลมให้แห้งสนิทเพื่อป้องกันความชื้นและยืดอายุการใช้งาน',
visual: 'stripes',
videoUrl: '',
videoFileId: '',
imageUrl: '',
imageFileId: '',
galleryImages: [],
steps: [
'เตรียมเส้นกระจูดยาวพิเศษและคัดสีให้กลมกลืน',
'เริ่มสานจากจุดกึ่งกลางด้วยลายลูกแก้วหรือลายทางโมเดิร์น',
'ขยายลวดลายออกให้ได้ขนาดมาตรฐานสำหรับวางจานอาหาร',
'เก็บขอบรอบด้านด้วยเทคนิคการถักเปียริม'
]
}
];

function structuredCloneSafe(obj) {
return JSON.parse(JSON.stringify(obj));
}

function normalizeLessonStep(step) {
if (step && typeof step === 'object') {
return {
text: String(step.text || '').trim(),
tip: String(step.tip || '').trim(),
imageUrl: String(step.imageUrl || '').trim()
};
}
return {
text: String(step || '').trim(),
tip: '',
imageUrl: ''
};
}

function compressImageFileToDataUrl(file, maxWidth = 720, quality = 0.82) {
return new Promise((resolve, reject) => {
if (!file) {
reject(new Error('No file'));
return;
}
const reader = new FileReader();
reader.onload = () => {
const img = new Image();
img.onload = () => {
const scale = Math.min(1, maxWidth / Math.max(1, img.width));
const w = Math.max(1, Math.round(img.width * scale));
const h = Math.max(1, Math.round(img.height * scale));
const canvas = document.createElement('canvas');
canvas.width = w;
canvas.height = h;
const ctx = canvas.getContext('2d');
ctx.drawImage(img, 0, 0, w, h);
resolve(canvas.toDataURL('image/jpeg', quality));
};
img.onerror = () => resolve(typeof reader.result === 'string' ? reader.result : '');
img.src = reader.result;
};
reader.onerror = () => reject(reader.error || new Error('Read error'));
reader.readAsDataURL(file);
});
}

/* LEVEL SYSTEM HELPERS */
const LEVEL_THRESHOLDS = [0, 50, 120, 220, 350, 500];

function getLevelThreshold(level) {
const lv = Math.max(1, Math.floor(Number(level) || 1));
if (lv <= LEVEL_THRESHOLDS.length) {
return LEVEL_THRESHOLDS[lv - 1];
}
return 500 + (lv - 6) * 200;
}

function getLevelFromXp(xp) {
const safeXp = Math.max(0, Math.floor(Number(xp) || 0));
for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
if (safeXp >= LEVEL_THRESHOLDS[i]) {
if (i === LEVEL_THRESHOLDS.length - 1) {
return 6 + Math.floor((safeXp - 500) / 200);
}
return i + 1;
}
}
return 1;
}

function getLevelTitle(level) {
const lv = Number(level) || 1;
if (lv >= 10) return 'ตำนานแห่งกระจูด 👑';
if (lv >= 6) return 'มาสเตอร์งานสาน 🌟';
if (lv === 5) return 'ผู้เชี่ยวชาญกระจูด ✨';
if (lv === 4) return 'นักออกแบบรุ่นใหม่ 💜';
if (lv === 3) return 'นักสานสร้างสรรค์ 🎨';
if (lv === 2) return 'ช่างสานฝึกหัด 🧶';
return 'ผู้เริ่มต้น 🌱';
}

function getLevelProgress(xp) {
const safeXp = Math.max(0, Math.floor(Number(xp) || 0));
const level = getLevelFromXp(safeXp);
const levelMinXp = getLevelThreshold(level);
const nextLevelXp = getLevelThreshold(level + 1);
const span = Math.max(1, nextLevelXp - levelMinXp);
const xpIntoLevel = safeXp - levelMinXp;
const percent = Math.min(100, Math.max(0, Math.round((xpIntoLevel / span) * 100)));
return {
level,
currentXp: safeXp,
levelMinXp,
nextLevelXp,
xpIntoLevel,
xpNeededForNext: Math.max(0, nextLevelXp - safeXp),
percent,
title: getLevelTitle(level)
};
}

function normalizeUsername(name) {
return String(name || '').trim().toLowerCase();
}

function hashUserPassword(password) {
const str = 'krajood_salt_' + String(password || '');
let hash = 2166136261;
for (let i = 0; i < str.length; i++) {
hash ^= str.charCodeAt(i);
hash = Math.imul(hash, 16777619);
}
return (hash >>> 0).toString(16);
}

function createEmptyProfile(displayName, avatar = '🧶') {
return {
username: displayName || 'ผู้เยี่ยมชม',
displayName: displayName || 'ผู้เยี่ยมชม',
avatar: avatar || '🧶',
passwordHash: '',
xp: 0,
completedLessons: [],
bestScores: {},
wonGames: [],
likedTitles: [],
createdAt: new Date().toISOString()
};
}

const defaultState = {
xp: 0,
soundOn: true,
adminPin: '1234',
currentUser: '',
users: {},
guestProfile: createEmptyProfile('ผู้เยี่ยมชม', '🌱'),
lessons: structuredCloneSafe(defaultLessons),
completedLessons: [],
bestScores: {},
wonGames: [],
customDesigns: [],
localDesignComments: {},
likedTitles: [],
feedbacks: [
{ rating: 5, text: 'เกมสานลาย 5x5 กับสตูดิโอออกแบบกระเป๋าสนุกมาก!', time: 'รีวิวยอดนิยม' },
{ rating: 5, text: 'สีสันสดใส เล่นเพลิน ไม่น่าเบื่อเลยครับ', time: 'รีวิวยอดนิยม' }
],
cart: []
};

function getActiveProfile(stateObj = appState) {
if (stateObj.currentUser && stateObj.users && stateObj.users[stateObj.currentUser]) {
return stateObj.users[stateObj.currentUser];
}
if (!stateObj.guestProfile) {
stateObj.guestProfile = createEmptyProfile('ผู้เยี่ยมชม', '🌱');
}
return stateObj.guestProfile;
}

function syncAppStateFromActiveProfile(stateObj = appState) {
const prof = getActiveProfile(stateObj);
stateObj.xp = Math.max(0, Number(prof.xp) || 0);
stateObj.completedLessons = Array.isArray(prof.completedLessons) ? [...prof.completedLessons] : [];
stateObj.bestScores = { ...(prof.bestScores || {}) };
stateObj.wonGames = Array.isArray(prof.wonGames) ? [...prof.wonGames] : [];
stateObj.likedTitles = Array.isArray(prof.likedTitles) ? [...prof.likedTitles] : [];
}

function syncActiveProfileFromAppState(stateObj = appState) {
const prof = getActiveProfile(stateObj);
prof.xp = Math.max(0, Number(stateObj.xp) || 0);
prof.completedLessons = Array.isArray(stateObj.completedLessons) ? [...stateObj.completedLessons] : [];
prof.bestScores = { ...(stateObj.bestScores || {}) };
prof.wonGames = Array.isArray(stateObj.wonGames) ? [...stateObj.wonGames] : [];
prof.likedTitles = Array.isArray(stateObj.likedTitles) ? [...stateObj.likedTitles] : [];
}

function loadAppState() {
try {
const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('krajood_craft_v3');
if (!raw) return structuredCloneSafe(defaultState);
const parsed = JSON.parse(raw);
const merged = {
...structuredCloneSafe(defaultState),
...parsed,
users: { ...(parsed.users || {}) },
bestScores: { ...(parsed.bestScores || {}) }
};
if (!Array.isArray(merged.lessons) || merged.lessons.length === 0) {
merged.lessons = structuredCloneSafe(defaultLessons);
}
if (!parsed.guestProfile && !parsed.currentUser) {
merged.guestProfile = {
...createEmptyProfile('ผู้เยี่ยมชม', '🌱'),
xp: Math.max(0, Number(parsed.xp) || 0),
completedLessons: Array.isArray(parsed.completedLessons) ? [...parsed.completedLessons] : [],
bestScores: { ...(parsed.bestScores || {}) },
wonGames: Array.isArray(parsed.wonGames) ? [...parsed.wonGames] : [],
likedTitles: Array.isArray(parsed.likedTitles) ? [...parsed.likedTitles] : []
};
}
if (merged.currentUser && !merged.users[merged.currentUser]) {
merged.currentUser = '';
}
syncAppStateFromActiveProfile(merged);
return merged;
} catch (err) {
return structuredCloneSafe(defaultState);
}
}

let appState = loadAppState();
let isServerOnline = false;
let onlineDesigns = [];
let publicUsersMap = {};

function getActorId() {
if (appState.currentUser) return 'u:' + appState.currentUser;
try {
let aid = localStorage.getItem('krajood_actor_id');
if (!aid) {
aid = 'g:' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
localStorage.setItem('krajood_actor_id', aid);
}
return aid;
} catch (err) {
return 'g:anon';
}
}

async function apiRequest(path, method = 'GET', body = null, extraHeaders = {}) {
if (window.location.protocol === 'file:') return null;
try {
const opts = {
method,
headers: { ...extraHeaders }
};
if (body !== null) {
opts.headers['Content-Type'] = 'application/json';
opts.body = JSON.stringify(body);
}
const res = await fetch(path, opts);
const data = await res.json().catch(() => null);
if (!data) return { ok: res.ok, status: res.status };
return { ...data, status: res.status };
} catch (err) {
return null;
}
}

let progressSyncTimer = null;
function scheduleUserProgressSync() {
if (!isServerOnline || !appState.currentUser) return;
clearTimeout(progressSyncTimer);
progressSyncTimer = setTimeout(() => {
syncUserProgressToServer();
}, 150);
}

async function syncUserProgressToServer() {
if (!isServerOnline || !appState.currentUser) return null;
const res = await apiRequest('/api/user/progress', 'POST', {
username: appState.currentUser,
xp: appState.xp,
completedLessons: appState.completedLessons,
bestScores: appState.bestScores,
wonGames: appState.wonGames,
likedTitles: appState.likedTitles
});
if (res && res.ok && res.user) {
appState.users[appState.currentUser] = {
...(appState.users[appState.currentUser] || {}),
...res.user
};
}
return res;
}

async function syncWithOnlineServer() {
const query = appState.currentUser ? `?username=${encodeURIComponent(appState.currentUser)}` : '';
const res = await apiRequest(`/api/bootstrap${query}`, 'GET');
if (!res || !res.ok || !res.serverOnline) {
isServerOnline = false;
return false;
}
isServerOnline = true;
onlineDesigns = Array.isArray(res.designs) ? res.designs : [];
publicUsersMap = res.publicUsers && typeof res.publicUsers === 'object' ? res.publicUsers : {};
if (Array.isArray(res.feedbacks)) {
appState.feedbacks = res.feedbacks;
}
if (Array.isArray(res.lessons) && res.lessons.length) {
appState.lessons = res.lessons;
}
if (appState.currentUser) {
if (res.user) {
appState.users[appState.currentUser] = {
...(appState.users[appState.currentUser] || {}),
...res.user
};
syncAppStateFromActiveProfile(appState);
} else {
appState.currentUser = '';
syncAppStateFromActiveProfile(appState);
}
}
saveAppState(false);
return true;
}

function saveAppState(pushToServer = true) {
try {
syncActiveProfileFromAppState(appState);
localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
if (pushToServer) scheduleUserProgressSync();
} catch (err) {
/* Ignore storage quota issues */
}
}

function getCurrentUserObject() {
if (appState.currentUser && appState.users && appState.users[appState.currentUser]) {
return appState.users[appState.currentUser];
}
return null;
}

function registerUserAccount(username, password, displayName, avatar = '🧶') {
const key = normalizeUsername(username);
const cleanUsername = String(username || '').trim();
const cleanDisplay = String(displayName || '').trim() || cleanUsername;
if (key.length < 3) {
return { ok: false, error: 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร' };
}
if (!/^[a-z0-9_.-]+$/.test(key)) {
return { ok: false, error: 'ชื่อผู้ใช้ใช้ได้เฉพาะภาษาอังกฤษ ตัวเลข และ _ . -' };
}
if (String(password || '').length < 4) {
return { ok: false, error: 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร' };
}
if (appState.users[key]) {
return { ok: false, error: 'ชื่อผู้ใช้นี้มีคนใช้แล้ว กรุณาเลือกชื่ออื่น' };
}
const profile = createEmptyProfile(cleanDisplay, avatar);
profile.username = cleanUsername;
profile.passwordHash = hashUserPassword(password);
appState.users[key] = profile;
appState.currentUser = key;
syncAppStateFromActiveProfile(appState);
saveAppState();
return { ok: true, user: profile };
}

function loginUserAccount(username, password) {
const key = normalizeUsername(username);
const user = appState.users[key];
if (!user) {
return { ok: false, error: 'ไม่พบบัญชีผู้ใช้นี้ กรุณาตรวจสอบหรือสมัครสมาชิกใหม่' };
}
if (user.passwordHash !== hashUserPassword(password)) {
return { ok: false, error: 'รหัสผ่านไม่ถูกต้อง' };
}
appState.currentUser = key;
syncAppStateFromActiveProfile(appState);
saveAppState();
return { ok: true, user };
}

function logoutUserAccount() {
syncActiveProfileFromAppState(appState);
appState.currentUser = '';
syncAppStateFromActiveProfile(appState);
saveAppState(false);
}

async function registerUserOnline(username, password, displayName, avatar = '🧶') {
if (!isServerOnline) {
return registerUserAccount(username, password, displayName, avatar);
}
const res = await apiRequest('/api/auth/register', 'POST', {
username,
password,
displayName,
avatar
});
if (!res) {
return registerUserAccount(username, password, displayName, avatar);
}
if (!res.ok) {
return { ok: false, error: res.error || 'ไม่สามารถสมัครสมาชิกได้' };
}
const key = normalizeUsername(res.user.username);
appState.users[key] = res.user;
appState.currentUser = key;
publicUsersMap[key] = {
username: res.user.username,
displayName: res.user.displayName,
avatar: res.user.avatar,
xp: res.user.xp
};
syncAppStateFromActiveProfile(appState);
saveAppState(false);
return { ok: true, user: res.user };
}

async function loginUserOnline(username, password) {
if (!isServerOnline) {
return loginUserAccount(username, password);
}
const res = await apiRequest('/api/auth/login', 'POST', {
username,
password
});
if (!res) {
return loginUserAccount(username, password);
}
if (!res.ok) {
return { ok: false, error: res.error || 'เข้าสู่ระบบไม่สำเร็จ' };
}
const key = normalizeUsername(res.user.username);
appState.users[key] = res.user;
appState.currentUser = key;
syncAppStateFromActiveProfile(appState);
saveAppState(false);
return { ok: true, user: res.user };
}

async function postOnlineDesign(payload) {
if (!isServerOnline) return null;
const res = await apiRequest('/api/designs', 'POST', payload);
if (res && res.ok && res.design) {
onlineDesigns.unshift(res.design);
if (res.user && appState.currentUser) {
appState.users[appState.currentUser] = {
...(appState.users[appState.currentUser] || {}),
...res.user
};
syncAppStateFromActiveProfile(appState);
saveAppState(false);
}
}
return res;
}

async function toggleOnlineDesignLike(designId) {
if (!isServerOnline) return null;
const res = await apiRequest(`/api/designs/${encodeURIComponent(designId)}/like`, 'POST', {
actorId: getActorId(),
username: appState.currentUser || ''
});
if (res && res.ok && res.design) {
const idx = onlineDesigns.findIndex(d => d.id === designId);
if (idx >= 0) onlineDesigns[idx] = res.design;
if (res.user && appState.currentUser) {
appState.users[appState.currentUser] = {
...(appState.users[appState.currentUser] || {}),
...res.user
};
syncAppStateFromActiveProfile(appState);
saveAppState(false);
}
}
return res;
}

async function postOnlineDesignComment(designId, text) {
const activeUser = getCurrentUserObject();
if (!isServerOnline) {
const cmt = {
id: 'cmt_' + Date.now(),
authorName: activeUser ? activeUser.displayName : 'ผู้เยี่ยมชม',
authorUsername: appState.currentUser || '',
authorAvatar: activeUser ? activeUser.avatar : '💬',
text,
createdAt: 'เมื่อสักครู่'
};
appState.localDesignComments = appState.localDesignComments || {};
appState.localDesignComments[designId] = appState.localDesignComments[designId] || [];
appState.localDesignComments[designId].push(cmt);
if (appState.currentUser) {
appState.xp = Math.max(0, (appState.xp || 0) + 3);
}
saveAppState();
return { ok: true, comment: cmt };
}
const res = await apiRequest(`/api/designs/${encodeURIComponent(designId)}/comments`, 'POST', {
authorUsername: appState.currentUser || '',
authorName: activeUser ? activeUser.displayName : 'ผู้เยี่ยมชม',
authorAvatar: activeUser ? activeUser.avatar : '💬',
text
});
if (res && res.ok && res.design) {
const idx = onlineDesigns.findIndex(d => d.id === designId);
if (idx >= 0) onlineDesigns[idx] = res.design;
if (res.user && appState.currentUser) {
appState.users[appState.currentUser] = {
...(appState.users[appState.currentUser] || {}),
...res.user
};
syncAppStateFromActiveProfile(appState);
saveAppState(false);
}
}
return res;
}

async function postOnlineFeedback(rating, text) {
if (!isServerOnline) return null;
const activeUser = getCurrentUserObject();
const res = await apiRequest('/api/feedbacks', 'POST', {
rating,
text,
authorUsername: appState.currentUser || '',
authorName: activeUser ? activeUser.displayName : 'ผู้เยี่ยมชม'
});
if (res && res.ok && Array.isArray(res.feedbacks)) {
appState.feedbacks = res.feedbacks;
if (res.user && appState.currentUser) {
appState.users[appState.currentUser] = {
...(appState.users[appState.currentUser] || {}),
...res.user
};
syncAppStateFromActiveProfile(appState);
saveAppState(false);
}
}
return res;
}

function setUserLevelByAdmin(usernameKey, targetLevel) {
const user = appState.users && appState.users[usernameKey];
if (!user) return false;
const clampedLevel = Math.max(1, Math.min(99, Math.floor(Number(targetLevel) || 1)));
user.xp = getLevelThreshold(clampedLevel);
if (appState.currentUser === usernameKey) {
syncAppStateFromActiveProfile(appState);
}
saveAppState();
return true;
}

function adjustUserXpByAdmin(usernameKey, deltaXp) {
const user = appState.users && appState.users[usernameKey];
if (!user) return false;
user.xp = Math.max(0, Math.floor((Number(user.xp) || 0) + (Number(deltaXp) || 0)));
if (appState.currentUser === usernameKey) {
syncAppStateFromActiveProfile(appState);
}
saveAppState();
return true;
}

/* INDEXEDDB LOCAL VIDEO STORAGE (FOR UPLOADED MP4/WEBM CLIPS) */
const KrajoodVideoDB = {
dbPromise: null,
open() {
if (this.dbPromise) return this.dbPromise;
this.dbPromise = new Promise((resolve, reject) => {
if (!window.indexedDB) {
reject(new Error('IndexedDB not supported'));
return;
}
const req = indexedDB.open('krajood_videos_db', 1);
req.onupgradeneeded = e => {
const db = e.target.result;
if (!db.objectStoreNames.contains('videos')) {
db.createObjectStore('videos', { keyPath: 'id' });
}
};
req.onsuccess = e => resolve(e.target.result);
req.onerror = () => reject(req.error);
});
return this.dbPromise;
},
async save(id, file) {
const db = await this.open();
return new Promise((resolve, reject) => {
const tx = db.transaction('videos', 'readwrite');
tx.objectStore('videos').put({ id, blob: file, name: file.name, type: file.type });
tx.oncomplete = () => resolve(id);
tx.onerror = () => reject(tx.error);
});
},
async get(id) {
if (!id) return null;
const db = await this.open();
return new Promise((resolve, reject) => {
const tx = db.transaction('videos', 'readonly');
const req = tx.objectStore('videos').get(id);
req.onsuccess = () => resolve(req.result || null);
req.onerror = () => reject(req.error);
});
},
async remove(id) {
if (!id) return;
const db = await this.open();
return new Promise((resolve, reject) => {
const tx = db.transaction('videos', 'readwrite');
tx.objectStore('videos').delete(id);
tx.oncomplete = () => resolve();
tx.onerror = () => reject(tx.error);
});
}
};

const KrajoodMediaDB = KrajoodVideoDB;

function extractYouTubeEmbedUrl(url) {
if (!url) return '';
const trimmed = url.trim();
const match = trimmed.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
if (match && match[1]) {
return `https://www.youtube.com/embed/${match[1]}?rel=0`;
}
return '';
}

/* FUN CRAFT FACTS */
const funFacts = [
'ต้นกระจูดเติบโตในพื้นที่ชุ่มน้ำภาคใต้ เช่น ทะเลน้อย จ.พัทลุง และพรุควนเคร็ง จ.นครศรีธรรมราช',
'ก่อนนำมาสาน ต้องตากแดด คลุกดินขาว แล้วรีดเส้นด้วยลูกกลิ้งเพื่อให้เส้นแบนเหนียวไม่ขาดง่าย',
'ลายขัด ลายสอง และลายลูกแก้ว คือ 3 ลายสุดคลาสสิกที่นำไปผสมสีสันสไตล์ Gen Z ได้ไม่รู้จบ',
'เศษเส้นกระจูดที่เหลือจากการสานกระเป๋าใบใหญ่ สามารถเอามาทำพวงกุญแจหรือที่รองแก้วได้แบบ Zero Waste!',
'กระเป๋ากระจูด 1 ใบ ใช้เวลาสานด้วยมือตั้งแต่เริ่มขึ้นฐานจนเก็บขอบหลายชั่วโมง เป็นงานแฮนด์เมด 100%'
];

/* QUIZ & TRUE/FALSE DATA (EASY / MEDIUM / HARD) */
const quizQuestionBank = {
easy: [
{
q: 'กระจูดเป็นพืชประเภทใด และมักพบมากในพื้นที่ใดของภาคใต้?',
a: ['พืชล้มลุกในพื้นที่ชุ่มน้ำ (พรุ)', 'ไม้ยืนต้นบนภูเขาสูง', 'สาหร่ายทะเลน้ำลึก', 'พืชอวบน้ำในทะเลทราย'],
c: 0
},
{
q: 'ส่วนใดของต้นกระจูดที่นิยมนำมารีดและใช้จักสาน?',
a: ['ดอก', 'ลำต้น', 'ราก', 'เมล็ด'],
c: 1
},
{
q: 'ทำไมช่างสานจึงต้องพรมน้ำให้เส้นกระจูดก่อนเริ่มสาน?',
a: ['เพื่อให้เส้นนิ่มและไม่หักง่าย', 'เพื่อให้สีจางลง', 'เพื่อให้เส้นหนักขึ้น', 'เพื่อไล่แมลง'],
c: 0
},
{
q: 'ผลิตภัณฑ์ใดสามารถสร้างสรรค์จากกระจูดได้?',
a: ['กระเป๋าแฟชั่น', 'ที่รองแก้วและพวงกุญแจ', 'ตะกร้าและแผ่นรองจาน', 'ถูกทุกข้อ'],
c: 3
},
{
q: 'ข้อใดคือเสน่ห์ของงาน KRAJOOD CRAFT สไตล์คนรุ่นใหม่?',
a: ['นำภูมิปัญญาโบราณมาผสมสีและดีไซน์ร่วมสมัย', 'ใช้วัสดุธรรมชาติ 100%', 'ทำเป็นของใช้เก๋ๆ ได้จริงในชีวิตประจำวัน', 'ถูกทุกข้อ'],
c: 3
}
],
medium: [
{
q: 'แหล่งปลูกและจักสานกระจูดที่มีชื่อเสียงที่สุดในจังหวัดพัทลุงคือที่ใด?',
a: ['ทะเลน้อย', 'ดอยอินทนนท์', 'เกาะสมุย', 'ทุ่งกุลาร้องไห้'],
c: 0
},
{
q: 'การคลุก "ดินขาว" ก่อนตากแดดในขั้นตอนเตรียมเส้นกระจูดมีประโยชน์อย่างไร?',
a: ['ช่วยให้เส้นแห้งไว ลดความชื้นและป้องกันเชื้อรา', 'ทำให้เส้นเปลี่ยนเป็นสีดำสนิท', 'ทำให้เส้นละลายน้ำได้', 'เพิ่มกลิ่นหอมคล้ายดอกไม้'],
c: 0
},
{
q: 'ลายสานพื้นฐานที่ใช้หลักการ "ยก 1 ข่ม 1" สลับกันไปมาเรียกว่าลายอะไร?',
a: ['ลายขัด', 'ลายลูกแก้ว', 'ลายดอกพิกุล', 'ลายกนก'],
c: 0
},
{
q: 'อุปกรณ์ใดใช้สำหรับทุบหรือรีดเส้นกระจูดให้แบนเรียบสม่ำเสมอ?',
a: ['ลูกกลิ้งหรือไม้รีด', 'กบไสไม้', 'หัวแร้งบัดกรี', 'คีมตัดลวด'],
c: 0
},
{
q: 'แนวคิด Zero Waste ในงานจักสานกระจูดสามารถทำได้อย่างไร?',
a: ['นำเศษเส้นกระจูดเหลือใช้มาสานพวงกุญแจหรือที่รองแก้ว', 'ทิ้งเศษเส้นทั้งหมดลงแม่น้ำ', 'เผาเศษเส้นทุกวัน', 'เคลือบพลาสติกทับทั้งใบ'],
c: 0
},
{
q: 'จังหวัดใดในภาคใต้ที่มีพื้นที่ป่าพรุควนเคร็งซึ่งเป็นแหล่งกระจูดสำคัญ?',
a: ['นครศรีธรรมราช', 'เชียงราย', 'หนองคาย', 'กาญจนบุรี'],
c: 0
}
],
hard: [
{
q: 'ชื่อทางพฤกษศาสตร์ของต้นกระจูด (ตระกูลกก) อยู่ในวงศ์ใด?',
a: ['Cyperaceae (วงศ์กก)', 'Orchidaceae (วงศ์กล้วยไม้)', 'Poaceae (วงศ์หญ้า)', 'Fabaceae (วงศ์ถั่ว)'],
c: 0
},
{
q: 'เหตุใดการสานกระเป๋ากระจูดจึงมักเริ่มจาก "ฐานกระเป๋า" ก่อนแล้วจึงหักมุมตั้งผนัง?',
a: ['เพื่อให้ฐานรับน้ำหนักได้ดีและตั้งทรงได้โดยไม่ต้องมีโครงแข็ง', 'เพราะหักมุมทีหลังไม่ได้', 'เพื่อให้เส้นกระจูดหดตัวลงครึ่งหนึ่ง', 'เพื่อให้ประหยัดเวลาลงเหลือ 5 นาที'],
c: 0
},
{
q: 'การย้อมสีเส้นกระจูดเพื่อให้สีติดทนนาน นิยมทำในขั้นตอนใด?',
a: ['ต้มเส้นกระจูดแห้งในน้ำสีย้อมแล้วผึ่งลมให้แห้งสนิท', 'พ่นสีสเปรย์ทับหลังสานเสร็จเท่านั้น', 'แช่น้ำแข็งข้ามคืน', 'ทาด้วยน้ำมันพืชก่อนสาน'],
c: 0
},
{
q: 'ลาย "ลูกแก้ว" ในงานจักสานกระจูดมีเอกลักษณ์ทางเรขาคณิตแบบใด?',
a: ['รูปข้าวหลามตัดซ้อนกันอย่างสมมาตร', 'เส้นตรงแนวนอนล้วน', 'จุดวงกลมสุ่มไม่ซ้ำกัน', 'รูปคลื่นไร้ทิศทาง'],
c: 0
},
{
q: 'ในการขึ้นรูปที่ใส่เครื่องเขียนด้วยกระจูด เทคนิคใดช่วยให้ทรงตั้งตรงสม่ำเสมอ?',
a: ['ใช้ขวดหรือแก้วทรงกระบอกเป็นแม่แบบด้านในขณะสาน', 'ตากฝนขณะสาน', 'ไม่เก็บขอบปากภาชนะ', 'ใช้เส้นที่ยังไม่รีดมาสาน'],
c: 0
},
{
q: 'การเก็บรักษาผลิตภัณฑ์กระจูดไม่ให้ขึ้นราในฤดูฝนควรทำอย่างไร?',
a: ['เก็บในที่อากาศถ่ายเทและผึ่งแดดอ่อนๆ เป็นระยะ', 'แช่น้ำอุ่นทุกสัปดาห์', 'ห่อถุงพลาสติกปิดสนิทขณะยังเปียก', 'วางไว้ในห้องน้ำ'],
c: 0
},
{
q: 'ข้อใดเรียงลำดับกระบวนการเตรียมเส้นกระจูดแบบดั้งเดิมได้ถูกต้องที่สุด?',
a: ['ตัด/ถอนต้น → ตากแดด & คลุกดินขาว → คัดขนาด → รีดให้แบน → พรมน้ำก่อนสาน', 'รีดให้แบน → ตากแดด → ตัดต้น → พรมน้ำ', 'พรมน้ำ → คลุกดินขาว → ตัดต้น → เก็บขอบ', 'สานขึ้นรูป → รีดเส้น → คลุกดินขาว → ตากแดด'],
c: 0
}
]
};

const quizQuestions = quizQuestionBank.easy;

const trueFalseBank = {
easy: [
{ q: 'กระจูดเป็นวัสดุธรรมชาติที่ย่อยสลายได้และเป็นมิตรต่อสิ่งแวดล้อม', c: true },
{ q: 'งานจักสานกระจูดใช้เส้นโลหะเป็นวัตถุดิบหลักในการสาน', c: false },
{ q: 'การรีดเส้นกระจูดให้แบนช่วยให้งานสานเรียบเนียนและขึ้นรูปง่ายขึ้น', c: true },
{ q: 'กระจูดสามารถย้อมสีพาสเทลหรือสีสดใสเพื่อทำกระเป๋าแฟชั่นได้', c: true },
{ q: 'เศษเส้นกระจูดที่เหลือไม่สามารถนำไปทำพวงกุญแจได้เลย', c: false }
],
medium: [
{ q: 'ต้นกระจูดเจริญเติบโตได้ดีในพื้นที่ชุ่มน้ำหรือป่าพรุของภาคใต้', c: true },
{ q: 'ก่อนนำเส้นกระจูดมาสาน ควรปล่อยให้แห้งกรอบ 100% ห้ามพรมน้ำเด็ดขาด', c: false },
{ q: 'ดินขาวถูกนำมาใช้คลุกเส้นกระจูดเพื่อช่วยดูดความชื้นและป้องกันรา', c: true },
{ q: 'ลายขัดคือการสานเส้นแนวตั้งและแนวนอนสลับขึ้นลง 1 ต่อ 1', c: true },
{ q: 'กระเป๋ากระจูดสามารถใช้แม่แบบช่วยขึ้นรูปทรงให้เรียบร้อยสม่ำเสมอได้', c: true },
{ q: 'งานจักสานกระจูดสามารถทำได้เฉพาะเสื่อปูนอนเท่านั้น', c: false }
],
hard: [
{ q: 'พรุควนเคร็ง จ.นครศรีธรรมราช และทะเลน้อย จ.พัทลุง เป็นแหล่งกระจูดสำคัญของไทย', c: true },
{ q: 'ส่วนที่ใช้สานคือกิ่งก้านของไม้ยืนต้นขนาดใหญ่ในป่าดิบชื้น', c: false },
{ q: 'การรีดเส้นกระจูดช่วยไล่อากาศในลำต้น ทำให้เส้นแบนและเหนียวขึ้น', c: true },
{ q: 'ลายลูกแก้วมีลักษณะคล้ายรูปสี่เหลี่ยมข้าวหลามตัดเรียงต่อเนื่องกัน', c: true },
{ q: 'หลังสานชิ้นงานเสร็จ ควรนำไปแช่น้ำค้างคืนเพื่อให้ขอบแน่นขึ้น', c: false },
{ q: 'การถักเปียริมขอบภาชนะช่วยเพิ่มความแข็งแรงและป้องกันเส้นหลุดลุ่ย', c: true },
{ q: 'ย้อมสีกระจูดนิยมใช้ความร้อนจากการต้มเพื่อให้เม็ดสีซึมเข้าเนื้อเส้นใย', c: true },
{ q: 'เศษเส้นกระจูดสั้นๆ ไม่มีคุณค่าและไม่สามารถนำมารีไซเคิลในงานคราฟต์ได้', c: false }
]
};

const trueFalseQuestions = trueFalseBank.easy;

const weavingOrderBank = {
easy: [
'เตรียมวัสดุและอุปกรณ์',
'ตากแดดและรีดเส้นกระจูด',
'เริ่มสานขึ้นรูปทรง',
'เก็บขอบและตรวจสอบผลงาน'
],
medium: [
'คัดเลือกต้นกระจูดขนาดสม่ำเสมอ',
'ตากแดดและคลุกดินขาวลดความชื้น',
'รีดเส้นกระจูดให้แบนเรียบ',
'พรมน้ำให้เส้นนิ่มก่อนสาน',
'สานแผ่นฐานและหักมุมขึ้นรูปทรง',
'ถักเก็บขอบและผึ่งลมให้แห้ง'
],
hard: [
'เก็บต้นกระจูดจากพื้นที่ชุ่มน้ำ (พรุ)',
'คัดแยกความยาวและขนาดเส้นกระจูด',
'คลุกดินขาวและตากแดดจนแห้งสนิท',
'ต้มย้อมสีและผึ่งลมให้สีติดทนนาน',
'รีดเส้นกระจูดให้แบนเหนียวสม่ำเสมอ',
'พรมน้ำเพิ่มความยืดหยุ่นก่อนสาน',
'สานขึ้นรูปตามลวดลาย (ลายขัด/ลายลูกแก้ว)',
'ถักเปียเก็บขอบริมและตรวจสอบความเรียบร้อย'
]
};

/* PATTERN WEAVER GAME LEVELS BY DIFFICULTY */
const weaverLevelBank = {
easy: [
{
size: 5,
colors: [0, 1],
name: 'ด่าน 1 (ง่าย): ลายขัดพื้นฐาน',
hint: 'สานสีเขียวมรกตสลับช่องเว้นช่องแบบตารางหมากรุก',
target: [
1,0,1,0,1,
0,1,0,1,0,
1,0,1,0,1,
0,1,0,1,0,
1,0,1,0,1
]
},
{
size: 5,
colors: [0, 1],
name: 'ด่าน 2 (ง่าย): ลายกรอบสี่เหลี่ยม',
hint: 'วางเส้นสีเขียวมรกตล้อมเป็นกรอบรอบนอกและจุดกึ่งกลาง',
target: [
1,1,1,1,1,
1,0,0,0,1,
1,0,1,0,1,
1,0,0,0,1,
1,1,1,1,1
]
},
{
size: 5,
colors: [0, 1],
name: 'ด่าน 3 (ง่าย): ลายทางคู่ขนาน',
hint: 'สร้างลายทางสลับแถวเว้นแถวอย่างสม่ำเสมอ',
target: [
1,1,1,1,1,
0,0,0,0,0,
1,1,1,1,1,
0,0,0,0,0,
1,1,1,1,1
]
}
],
medium: [
{
size: 5,
colors: [0, 1, 2],
name: 'ด่าน 1 (กลาง): ลายลูกแก้ว (Diamond)',
hint: 'สร้างรูปข้าวหลามตัดสีเขียวมรกตตรงกลางและมุมสีดินเผา',
target: [
2,0,1,0,2,
0,1,2,1,0,
1,2,1,2,1,
0,1,2,1,0,
2,0,1,0,2
]
},
{
size: 5,
colors: [0, 1, 2],
name: 'ด่าน 2 (กลาง): ลายปักษ์ใต้โมเดิร์น',
hint: 'สานแนวทแยงสลับสีเขียวมรกตและสีดินเผาให้ครบทุกช่อง',
target: [
1,2,0,1,2,
2,0,1,2,1,
0,1,2,1,0,
1,2,1,0,2,
2,1,0,2,1
]
},
{
size: 5,
colors: [0, 1, 2],
name: 'ด่าน 3 (กลาง): ลายดอกพิกุล',
hint: 'สานกลีบดอกไม้สีดินเผารอบแกนกลางสีเขียวมรกต',
target: [
1,0,2,0,1,
0,2,1,2,0,
2,1,2,1,2,
0,2,1,2,0,
1,0,2,0,1
]
}
],
hard: [
{
size: 6,
colors: [0, 1, 2],
name: 'ด่าน 1 (ยาก 6×6): ลายลูกแก้วคู่สมมาตร',
hint: 'ตาราง 6×6! สานลายสมมาตร 4 มุมสีดินเผาและแกนเพชรสีมรกต',
target: [
2,1,0,0,1,2,
1,2,1,1,2,1,
0,1,2,2,1,0,
0,1,2,2,1,0,
1,2,1,1,2,1,
2,1,0,0,1,2
]
},
{
size: 6,
colors: [0, 1, 2],
name: 'ด่าน 2 (ยาก 6×6): ลายคลื่นทะเลน้อย',
hint: 'สานเส้นคลื่นทแยง 3 สีต่อเนื่องทั้งผืนผ้า 6×6',
target: [
1,2,0,1,2,0,
2,0,1,2,0,1,
0,1,2,0,1,2,
1,2,0,1,2,0,
2,0,1,2,0,1,
0,1,2,0,1,2
]
},
{
size: 6,
colors: [0, 1, 2],
name: 'ด่าน 3 (ยาก 6×6): ลายพรมมาสเตอร์',
hint: 'ด่านสุดท้าย! สานกรอบมรกตสลับแกนกลางดินเผาแบบ 6×6',
target: [
1,1,2,2,1,1,
1,0,1,1,0,1,
2,1,2,2,1,2,
2,1,2,2,1,2,
1,0,1,1,0,1,
1,1,2,2,1,1
]
}
]
};

const weaverLevels = weaverLevelBank.medium;

/* INITIAL COMMUNITY SHOWCASE */
const initialShowcase = [
{
title: 'My First Basket',
subtitle: 'ตัวอย่างผลงานจักสานสำหรับผู้เริ่มต้น',
shape: 'basket',
pattern: 'checker',
palette: 'natural',
charm: '🌸',
tag: 'STARTER',
baseLikes: 18
},
{
title: 'Gen Z Tote Bag',
subtitle: 'กระเป๋าถือกระจูดโทนสีม่วง-ไลม์ร่วมสมัย',
shape: 'tote',
pattern: 'diamond',
palette: 'genz',
charm: '✨',
tag: 'GEN Z',
baseLikes: 32
},
{
title: 'Pastel Coaster Set',
subtitle: 'ไอเดียที่รองแก้วสีหวานจากกระจูดธรรมชาติ',
shape: 'coaster',
pattern: 'stripes',
palette: 'pastel',
charm: '🦋',
tag: 'PASTEL',
baseLikes: 24
}
];
