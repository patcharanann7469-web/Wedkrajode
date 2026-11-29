/* KRAJOOD CRAFT — Admin Management System (Video Clips, Images & How-To Steps) */

const ADMIN_SESSION_KEY = 'krajood_admin_auth';
const ADMIN_PIN_SESSION_KEY = 'krajood_admin_pin_session';

function getAdminPinHeader() {
try {
return sessionStorage.getItem(ADMIN_PIN_SESSION_KEY) || '';
} catch (err) {
return '';
}
}

function setAdminPinSession(pin) {
try {
if (pin) sessionStorage.setItem(ADMIN_PIN_SESSION_KEY, pin);
else sessionStorage.removeItem(ADMIN_PIN_SESSION_KEY);
} catch (err) {
/* Ignore */
}
}

let editingLessonId = '';
let selectedIcon = '🧵';
let formSteps = [
{ text: 'เตรียมเส้นกระจูดและอุปกรณ์', tip: '', imageUrl: '' },
{ text: 'เริ่มสานขึ้นรูปตามแบบ', tip: '', imageUrl: '' },
{ text: 'เก็บขอบให้เรียบร้อย', tip: '', imageUrl: '' }
];

let pendingVideoFile = null;
let existingVideoFileId = '';
let previewVideoObjectUrl = '';

let pendingImageFile = null;
let existingImageFileId = '';
let previewImageObjectUrl = '';

/* galleryDraft items: { type: 'url', url } | { type: 'id', id } | { type: 'file', file, tempUrl } */
let galleryDraft = [];
let adminListObjectUrls = [];

function isAdminLoggedIn() {
try {
return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
} catch (err) {
return false;
}
}

function setAdminLoggedIn(flag) {
try {
if (flag) sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
else sessionStorage.removeItem(ADMIN_SESSION_KEY);
} catch (err) {
/* Ignore */
}
}

async function refreshAdminOverviewFromServer() {
if (typeof isServerOnline === 'undefined' || !isServerOnline || typeof apiRequest !== 'function') {
renderAdminStats();
renderAdminUsersList();
renderAdminCommentsList();
return;
}
const res = await apiRequest('/api/admin/overview', 'GET', null, { 'X-Admin-Pin': getAdminPinHeader() });
if (!res || !res.ok) {
if (res && res.status === 401) {
logoutAdmin();
}
return;
}
appState.users = res.users || {};
if (Array.isArray(res.designs)) onlineDesigns = res.designs;
if (Array.isArray(res.feedbacks)) appState.feedbacks = res.feedbacks;
if (Array.isArray(res.lessons) && res.lessons.length) appState.lessons = res.lessons;
if (appState.currentUser && appState.users[appState.currentUser]) {
syncAppStateFromActiveProfile(appState);
}
saveAppState(false);
renderAdminStats();
renderAdminUsersList();
renderAdminCommentsList();
renderAdminLessonList();
if (typeof refreshGlobalStats === 'function') refreshGlobalStats();
}

function renderAdminGate() {
const loginSection = document.getElementById('adminLoginView');
const dashSection = document.getElementById('adminDashboardView');
if (!loginSection || !dashSection) return;

const authed = isAdminLoggedIn();
loginSection.style.display = authed ? 'none' : 'block';
dashSection.style.display = authed ? 'block' : 'none';

if (authed) {
renderAdminStats();
renderAdminUsersList();
renderAdminCommentsList();
renderAdminLessonList();
renderStepBuilder();
updateImagePreviewBox();
renderAdminGallery();
updateVideoPreviewBox();
if (typeof isServerOnline !== 'undefined' && isServerOnline) {
refreshAdminOverviewFromServer();
}
}
}

async function submitAdminLogin(e) {
if (e) e.preventDefault();
const pinInput = document.getElementById('adminPinInput');
const errEl = document.getElementById('adminLoginError');
if (!pinInput || !errEl) return;

const entered = pinInput.value.trim();

if (typeof isServerOnline !== 'undefined' && isServerOnline && typeof apiRequest === 'function') {
const res = await apiRequest('/api/admin/login', 'POST', { pin: entered });
if (!res || !res.ok) {
errEl.textContent = (res && res.error) || 'รหัสผ่านแอดมินไม่ถูกต้อง ลองใหม่อีกครั้ง';
if (typeof playTone === 'function') playTone(220, 0.12, 'sawtooth');
return;
}
errEl.textContent = '';
pinInput.value = '';
setAdminPinSession(entered);
setAdminLoggedIn(true);
if (typeof playTone === 'function') playTone(680, 0.08);
renderAdminGate();
return;
}

const currentPin = appState.adminPin || '1234';
if (entered === currentPin) {
errEl.textContent = '';
pinInput.value = '';
setAdminPinSession(entered);
setAdminLoggedIn(true);
if (typeof playTone === 'function') playTone(680, 0.08);
renderAdminGate();
} else {
errEl.textContent = 'รหัสผ่านแอดมินไม่ถูกต้อง ลองใหม่อีกครั้ง';
if (typeof playTone === 'function') playTone(220, 0.12, 'sawtooth');
}
}

function logoutAdmin() {
setAdminLoggedIn(false);
setAdminPinSession('');
renderAdminGate();
}

async function changeAdminPin() {
const input = document.getElementById('newAdminPinInput');
const msg = document.getElementById('adminPinMsg');
if (!input || !msg) return;
const val = input.value.trim();
if (val.length < 4) {
msg.style.color = '#d45b70';
msg.textContent = 'กรุณาตั้งรหัสอย่างน้อย 4 ตัว';
return;
}
if (typeof isServerOnline !== 'undefined' && isServerOnline && typeof apiRequest === 'function') {
const res = await apiRequest('/api/admin/pin', 'POST', { newPin: val }, { 'X-Admin-Pin': getAdminPinHeader() });
if (!res || !res.ok) {
msg.style.color = '#d45b70';
msg.textContent = (res && res.error) || 'ไม่สามารถเปลี่ยนรหัสได้';
return;
}
setAdminPinSession(val);
}
appState.adminPin = val;
saveAppState(false);
input.value = '';
msg.style.color = '#3b8b42';
msg.textContent = '✓ เปลี่ยนรหัสผ่านแอดมินเรียบร้อยแล้ว';
}

function selectAdminEmoji(emoji, btnEl) {
selectedIcon = emoji;
document.querySelectorAll('#adminEmojiPicker .emoji-btn').forEach(b => b.classList.remove('active'));
if (btnEl) btnEl.classList.add('active');
}

function toStepObj(s) {
return typeof normalizeLessonStep === 'function'
? normalizeLessonStep(s)
: (s && typeof s === 'object' ? { text: s.text || '', tip: s.tip || '', imageUrl: s.imageUrl || '' } : { text: String(s || ''), tip: '', imageUrl: '' });
}

function renderStepBuilder() {
const list = document.getElementById('stepBuilderList');
if (!list) return;
list.replaceChildren();

formSteps.forEach((rawStep, idx) => {
const stepObj = toStepObj(rawStep);
formSteps[idx] = stepObj;

const card = document.createElement('div');
card.className = 'step-builder-card';

const topRow = document.createElement('div');
topRow.className = 'step-builder-row';

const num = document.createElement('span');
num.textContent = `#${idx + 1}`;

const input = document.createElement('input');
input.type = 'text';
input.value = stepObj.text;
input.placeholder = `ระบุวิธีทำขั้นตอนที่ ${idx + 1}...`;
input.oninput = () => {
formSteps[idx].text = input.value;
};

const upBtn = document.createElement('button');
upBtn.type = 'button';
upBtn.className = 'step-mini-btn';
upBtn.textContent = '↑';
upBtn.disabled = idx === 0;
upBtn.onclick = () => {
[formSteps[idx - 1], formSteps[idx]] = [formSteps[idx], formSteps[idx - 1]];
renderStepBuilder();
};

const downBtn = document.createElement('button');
downBtn.type = 'button';
downBtn.className = 'step-mini-btn';
downBtn.textContent = '↓';
downBtn.disabled = idx === formSteps.length - 1;
downBtn.onclick = () => {
[formSteps[idx + 1], formSteps[idx]] = [formSteps[idx], formSteps[idx + 1]];
renderStepBuilder();
};

const delBtn = document.createElement('button');
delBtn.type = 'button';
delBtn.className = 'step-mini-btn danger';
delBtn.textContent = '✕';
delBtn.disabled = formSteps.length <= 1;
delBtn.onclick = () => {
formSteps.splice(idx, 1);
renderStepBuilder();
};

topRow.append(num, input, upBtn, downBtn, delBtn);

const tipInput = document.createElement('input');
tipInput.type = 'text';
tipInput.className = 'step-sub-input';
tipInput.value = stepObj.tip || '';
tipInput.placeholder = `💡 เคล็ดลับสำหรับขั้นตอนที่ ${idx + 1} (ไม่บังคับ)`;
tipInput.oninput = () => {
formSteps[idx].tip = tipInput.value;
};

const imgRow = document.createElement('div');
imgRow.className = 'step-img-row';

const imgUrlInput = document.createElement('input');
imgUrlInput.type = 'url';
imgUrlInput.className = 'step-sub-input';
imgUrlInput.value = stepObj.imageUrl && !stepObj.imageUrl.startsWith('data:') ? stepObj.imageUrl : '';
imgUrlInput.placeholder = '🖼️ ลิงก์รูปประกอบขั้นตอนนี้ (ถ้ามี)';
imgUrlInput.oninput = () => {
formSteps[idx].imageUrl = imgUrlInput.value.trim();
renderStepImgPreview();
};

const imgFileBtn = document.createElement('label');
imgFileBtn.className = 'step-mini-btn step-upload-label';
imgFileBtn.textContent = '📷 อัปโหลดรูปขั้นนี้';

const imgFileInput = document.createElement('input');
imgFileInput.type = 'file';
imgFileInput.accept = 'image/*';
imgFileInput.style.display = 'none';
imgFileInput.onchange = async e => {
const file = e.target.files && e.target.files[0];
if (!file) return;
try {
const dataUrl = typeof compressImageFileToDataUrl === 'function'
? await compressImageFileToDataUrl(file, 720, 0.82)
: '';
if (dataUrl) {
formSteps[idx].imageUrl = dataUrl;
imgUrlInput.value = '';
renderStepImgPreview();
}
} catch (err) {
/* Ignore */
}
};
imgFileBtn.appendChild(imgFileInput);

const clearStepImgBtn = document.createElement('button');
clearStepImgBtn.type = 'button';
clearStepImgBtn.className = 'step-mini-btn danger';
clearStepImgBtn.textContent = 'ลบรูป';
clearStepImgBtn.style.display = stepObj.imageUrl ? 'inline-block' : 'none';
clearStepImgBtn.onclick = () => {
formSteps[idx].imageUrl = '';
imgUrlInput.value = '';
renderStepImgPreview();
};

imgRow.append(imgUrlInput, imgFileBtn, clearStepImgBtn);

const previewWrap = document.createElement('div');
previewWrap.className = 'step-img-preview';

function renderStepImgPreview() {
previewWrap.replaceChildren();
const src = formSteps[idx].imageUrl;
clearStepImgBtn.style.display = src ? 'inline-block' : 'none';
if (src) {
const im = document.createElement('img');
im.src = src;
im.alt = `พรีวิวรูปขั้นตอนที่ ${idx + 1}`;
previewWrap.appendChild(im);
}
}
renderStepImgPreview();

card.append(topRow, tipInput, imgRow, previewWrap);
list.appendChild(card);
});
}

function addAdminStep() {
formSteps.push({ text: '', tip: '', imageUrl: '' });
renderStepBuilder();
}

/* COVER IMAGE HANDLERS (REAL TEACHING PROFILE PHOTO) */
async function handleAdminImageFileChange(event) {
const file = event.target.files && event.target.files[0];
if (!file) return;
try {
if (typeof compressImageFileToDataUrl === 'function') {
const dataUrl = await compressImageFileToDataUrl(file, 720, 0.84);
if (dataUrl) {
pendingImageFile = null;
existingImageFileId = '';
const urlInput = document.getElementById('lessonImageUrlInput');
if (urlInput) urlInput.value = dataUrl;
updateImagePreviewBox(file.name);
return;
}
}
} catch (err) {
/* Fallback to file object */
}
pendingImageFile = file;
updateImagePreviewBox();
}

function clearAdminCoverImage() {
pendingImageFile = null;
existingImageFileId = '';
const fileInput = document.getElementById('lessonImageFileInput');
const urlInput = document.getElementById('lessonImageUrlInput');
if (fileInput) fileInput.value = '';
if (urlInput) urlInput.value = '';
updateImagePreviewBox();
}

async function updateImagePreviewBox() {
const preview = document.getElementById('adminImagePreview');
const fileBadge = document.getElementById('adminImageFileBadge');
const urlInput = document.getElementById('lessonImageUrlInput');
if (!preview || !fileBadge) return;

if (previewImageObjectUrl) {
URL.revokeObjectURL(previewImageObjectUrl);
previewImageObjectUrl = '';
}

preview.replaceChildren();
const urlVal = urlInput ? urlInput.value.trim() : '';

const showImg = src => {
const wrap = document.createElement('div');
wrap.className = 'admin-image-preview';
const img = document.createElement('img');
img.src = src;
img.alt = 'พรีวิวรูปปก';
wrap.appendChild(img);
preview.appendChild(wrap);
};

if (pendingImageFile) {
fileBadge.style.display = 'flex';
fileBadge.firstElementChild.textContent = `🖼️ รูปใหม่พร้อมบันทึก: ${pendingImageFile.name}`;
previewImageObjectUrl = URL.createObjectURL(pendingImageFile);
showImg(previewImageObjectUrl);
return;
}

if (existingImageFileId) {
try {
const stored = await KrajoodMediaDB.get(existingImageFileId);
if (stored && stored.blob) {
fileBadge.style.display = 'flex';
fileBadge.firstElementChild.textContent = `🖼️ รูปในระบบ: ${stored.name || 'รูปปกบทเรียน'}`;
previewImageObjectUrl = URL.createObjectURL(stored.blob);
showImg(previewImageObjectUrl);
return;
}
} catch (err) {
/* Fallback below */
}
}

fileBadge.style.display = 'none';

if (urlVal) {
showImg(urlVal);
} else {
const empty = document.createElement('p');
empty.style.fontSize = '12px';
empty.style.color = 'var(--muted)';
empty.textContent = 'ยังไม่ได้ใส่รูปปก (ถ้าไม่ใส่จะใช้อีโมจิไอคอนแทน)';
preview.appendChild(empty);
}
}

/* GALLERY IMAGES HANDLERS (MULTIPLE IMAGES) */
function addGalleryImageUrl() {
const input = document.getElementById('galleryUrlInput');
if (!input) return;
const url = input.value.trim();
if (!url) return;
galleryDraft.push({ type: 'url', url });
input.value = '';
renderAdminGallery();
}

async function handleGalleryFilesChange(event) {
const files = Array.from(event.target.files || []);
for (const file of files) {
try {
if (typeof compressImageFileToDataUrl === 'function') {
const dataUrl = await compressImageFileToDataUrl(file, 720, 0.82);
if (dataUrl) {
galleryDraft.push({ type: 'url', url: dataUrl });
continue;
}
}
} catch (err) {
/* Fallback */
}
galleryDraft.push({
type: 'file',
file,
tempUrl: URL.createObjectURL(file)
});
}
event.target.value = '';
renderAdminGallery();
}

async function renderAdminGallery() {
const grid = document.getElementById('adminGalleryGrid');
if (!grid) return;
grid.replaceChildren();

for (let i = 0; i < galleryDraft.length; i++) {
const item = galleryDraft[i];
const cell = document.createElement('div');
cell.className = 'admin-gallery-item';

const img = document.createElement('img');
img.alt = `รูปประกอบ ${i + 1}`;

if (item.type === 'url') {
img.src = item.url;
} else if (item.type === 'file') {
img.src = item.tempUrl;
} else if (item.type === 'id') {
try {
const stored = await KrajoodMediaDB.get(item.id);
if (stored && stored.blob) {
const objUrl = URL.createObjectURL(stored.blob);
item.tempUrl = objUrl;
img.src = objUrl;
}
} catch (err) {
/* Ignore */
}
}

const delBtn = document.createElement('button');
delBtn.type = 'button';
delBtn.className = 'admin-gallery-remove';
delBtn.textContent = '✕';
delBtn.setAttribute('aria-label', 'ลบรูปนี้');
delBtn.onclick = () => {
if (item.tempUrl) URL.revokeObjectURL(item.tempUrl);
galleryDraft.splice(i, 1);
renderAdminGallery();
};

cell.append(img, delBtn);
grid.appendChild(cell);
}
}

/* VIDEO CLIP HANDLERS */
function handleAdminVideoFileChange(event) {
const file = event.target.files && event.target.files[0];
if (!file) return;
pendingVideoFile = file;
updateVideoPreviewBox();
}

function clearAdminVideo() {
pendingVideoFile = null;
existingVideoFileId = '';
const fileInput = document.getElementById('lessonVideoFileInput');
const urlInput = document.getElementById('lessonVideoUrlInput');
if (fileInput) fileInput.value = '';
if (urlInput) urlInput.value = '';
updateVideoPreviewBox();
}

async function updateVideoPreviewBox() {
const preview = document.getElementById('adminVideoPreview');
const fileBadge = document.getElementById('adminVideoFileBadge');
const urlInput = document.getElementById('lessonVideoUrlInput');
if (!preview || !fileBadge) return;

if (previewVideoObjectUrl) {
URL.revokeObjectURL(previewVideoObjectUrl);
previewVideoObjectUrl = '';
}

preview.replaceChildren();
const urlVal = urlInput ? urlInput.value.trim() : '';

if (pendingVideoFile) {
fileBadge.style.display = 'flex';
fileBadge.firstElementChild.textContent = `🎬 ไฟล์ใหม่พร้อมบันทึก: ${pendingVideoFile.name}`;
previewVideoObjectUrl = URL.createObjectURL(pendingVideoFile);
const vid = document.createElement('video');
vid.controls = true;
vid.playsInline = true;
vid.src = previewVideoObjectUrl;
const wrap = document.createElement('div');
wrap.className = 'video-player-wrap';
wrap.appendChild(vid);
preview.appendChild(wrap);
return;
}

if (existingVideoFileId) {
try {
const stored = await KrajoodMediaDB.get(existingVideoFileId);
if (stored && stored.blob) {
fileBadge.style.display = 'flex';
fileBadge.firstElementChild.textContent = `🎬 ไฟล์ในระบบ: ${stored.name || 'คลิปวิดีโอ'}`;
previewVideoObjectUrl = URL.createObjectURL(stored.blob);
const vid = document.createElement('video');
vid.controls = true;
vid.playsInline = true;
vid.src = previewVideoObjectUrl;
const wrap = document.createElement('div');
wrap.className = 'video-player-wrap';
wrap.appendChild(vid);
preview.appendChild(wrap);
return;
}
} catch (err) {
/* Fallback below */
}
}

fileBadge.style.display = 'none';

if (urlVal) {
const ytEmbed = extractYouTubeEmbedUrl(urlVal);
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
vid.src = urlVal;
wrap.appendChild(vid);
}
preview.appendChild(wrap);
} else {
const empty = document.createElement('p');
empty.style.fontSize = '12px';
empty.style.color = 'var(--muted)';
empty.textContent = 'ยังไม่ได้ใส่คลิปวิดีโอ';
preview.appendChild(empty);
}
}

/* SAVE / EDIT / DELETE LESSONS */
async function saveAdminLesson(e) {
if (e) e.preventDefault();

const titleEl = document.getElementById('lessonTitleInput');
const bgEl = document.getElementById('lessonBgInput');
const descEl = document.getElementById('lessonDescInput');
const tipEl = document.getElementById('lessonTipInput');
const imageUrlEl = document.getElementById('lessonImageUrlInput');
const videoUrlEl = document.getElementById('lessonVideoUrlInput');
const msgEl = document.getElementById('adminSaveMsg');

const title = titleEl.value.trim();
const desc = descEl.value.trim();
const tip = tipEl.value.trim() || 'เคล็ดลับ: ค่อยๆ จัดแนวเส้นให้ชิดและสม่ำเสมอจะได้ชิ้นงานที่สวยงาม';
const imageUrl = imageUrlEl ? imageUrlEl.value.trim() : '';
const videoUrl = videoUrlEl ? videoUrlEl.value.trim() : '';
const cleanSteps = formSteps
.map(toStepObj)
.filter(s => s.text.length > 0);

if (!title || !desc || cleanSteps.length === 0) {
msgEl.style.color = '#d45b70';
msgEl.textContent = 'กรุณากรอกชื่อบทเรียน คำอธิบาย และขั้นตอนอย่างน้อย 1 ข้อ';
return;
}

const lessonId = editingLessonId || ('lesson_' + Date.now());
let finalVideoFileId = existingVideoFileId;
let finalImageFileId = existingImageFileId;

if (pendingVideoFile) {
const newVidId = 'vid_' + lessonId;
try {
await KrajoodMediaDB.save(newVidId, pendingVideoFile);
finalVideoFileId = newVidId;
} catch (err) {
msgEl.style.color = '#d45b70';
msgEl.textContent = 'ไม่สามารถบันทึกไฟล์วิดีโอในเบราว์เซอร์นี้ได้';
return;
}
} else if (!existingVideoFileId && editingLessonId) {
try {
await KrajoodMediaDB.remove('vid_' + editingLessonId);
} catch (err) {
/* Ignore */
}
}

if (pendingImageFile) {
const newImgId = 'img_' + lessonId;
try {
await KrajoodMediaDB.save(newImgId, pendingImageFile);
finalImageFileId = newImgId;
} catch (err) {
msgEl.style.color = '#d45b70';
msgEl.textContent = 'ไม่สามารถบันทึกไฟล์รูปภาพในเบราว์เซอร์นี้ได้';
return;
}
} else if (!existingImageFileId && editingLessonId) {
try {
await KrajoodMediaDB.remove('img_' + editingLessonId);
} catch (err) {
/* Ignore */
}
}

/* Save gallery images */
const finalGallery = [];
for (let i = 0; i < galleryDraft.length; i++) {
const g = galleryDraft[i];
if (g.type === 'url') {
finalGallery.push({ type: 'url', url: g.url });
} else if (g.type === 'id') {
finalGallery.push({ type: 'id', id: g.id });
} else if (g.type === 'file' && g.file) {
const gId = `gimg_${lessonId}_${Date.now()}_${i}`;
try {
await KrajoodMediaDB.save(gId, g.file);
finalGallery.push({ type: 'id', id: gId });
} catch (err) {
/* Skip failed item */
}
}
}

const payload = {
id: lessonId,
title,
icon: selectedIcon,
bg: bgEl.value || 'purple-bg',
desc,
tip,
visual: 'tote',
videoUrl,
videoFileId: finalVideoFileId,
imageUrl,
imageFileId: finalImageFileId,
galleryImages: finalGallery,
steps: cleanSteps
};

const existingIdx = appState.lessons.findIndex(l => l.id === lessonId);
let savedLessonObj = payload;
if (existingIdx >= 0) {
const oldTitle = appState.lessons[existingIdx].title;
if (oldTitle !== title) {
appState.completedLessons = appState.completedLessons.map(t => (t === oldTitle ? title : t));
}
savedLessonObj = { ...appState.lessons[existingIdx], ...payload };
appState.lessons[existingIdx] = savedLessonObj;
} else {
appState.lessons.unshift(payload);
}

if (typeof isServerOnline !== 'undefined' && isServerOnline && typeof apiRequest === 'function') {
const res = await apiRequest('/api/lessons', 'POST', { lesson: savedLessonObj }, { 'X-Admin-Pin': getAdminPinHeader() });
if (res && res.ok && Array.isArray(res.lessons)) {
appState.lessons = res.lessons;
}
}

saveAppState();
renderAdminStats();
renderAdminLessonList();
resetAdminForm(false);

msgEl.style.color = '#3b8b42';
msgEl.innerHTML = '✓ บันทึกบทเรียน คลิป และรูปภาพเรียบร้อยแล้ว! <a href="learn.html" style="text-decoration:underline;font-weight:700;">ไปดูที่หน้า LEARN →</a>';
if (typeof celebrateWin === 'function') celebrateWin();
}

function editAdminLesson(lessonId) {
const lesson = appState.lessons.find(l => l.id === lessonId);
if (!lesson) return;

editingLessonId = lesson.id;
selectedIcon = lesson.icon || '🧵';
existingVideoFileId = lesson.videoFileId || '';
pendingVideoFile = null;
existingImageFileId = lesson.imageFileId || '';
pendingImageFile = null;

galleryDraft.forEach(g => {
if (g.tempUrl) URL.revokeObjectURL(g.tempUrl);
});
galleryDraft = (lesson.galleryImages || []).map(g => ({ ...g }));

formSteps = (lesson.steps && lesson.steps.length ? lesson.steps : ['เตรียมอุปกรณ์']).map(toStepObj);

document.getElementById('adminFormTitle').textContent = `✏️ แก้ไขบทเรียน: ${lesson.title}`;
document.getElementById('lessonTitleInput').value = lesson.title;
document.getElementById('lessonBgInput').value = lesson.bg || 'purple-bg';
document.getElementById('lessonDescInput').value = lesson.desc || '';
document.getElementById('lessonTipInput').value = lesson.tip || '';
document.getElementById('lessonImageUrlInput').value = lesson.imageUrl || '';
document.getElementById('lessonImageFileInput').value = '';
document.getElementById('lessonVideoUrlInput').value = lesson.videoUrl || '';
document.getElementById('lessonVideoFileInput').value = '';
document.getElementById('adminCancelEditBtn').style.display = 'inline-block';
document.getElementById('adminSaveMsg').textContent = '';

document.querySelectorAll('#adminEmojiPicker .emoji-btn').forEach(btn => {
btn.classList.toggle('active', btn.textContent === selectedIcon);
});

renderStepBuilder();
updateImagePreviewBox();
renderAdminGallery();
updateVideoPreviewBox();
window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetAdminForm(clearMsg = true) {
editingLessonId = '';
selectedIcon = '🧵';
existingVideoFileId = '';
pendingVideoFile = null;
existingImageFileId = '';
pendingImageFile = null;

galleryDraft.forEach(g => {
if (g.tempUrl) URL.revokeObjectURL(g.tempUrl);
});
galleryDraft = [];

formSteps = [
{ text: 'เตรียมเส้นกระจูดและอุปกรณ์', tip: '', imageUrl: '' },
{ text: 'เริ่มสานขึ้นรูปตามแบบ', tip: '', imageUrl: '' },
{ text: 'เก็บขอบให้เรียบร้อย', tip: '', imageUrl: '' }
];

document.getElementById('adminFormTitle').textContent = '➕ เพิ่มบทเรียน คลิป & รูปภาพใหม่';
document.getElementById('lessonTitleInput').value = '';
document.getElementById('lessonBgInput').value = 'purple-bg';
document.getElementById('lessonDescInput').value = '';
document.getElementById('lessonTipInput').value = '';
document.getElementById('lessonImageUrlInput').value = '';
document.getElementById('lessonImageFileInput').value = '';
document.getElementById('lessonVideoUrlInput').value = '';
document.getElementById('lessonVideoFileInput').value = '';
document.getElementById('adminCancelEditBtn').style.display = 'none';
if (clearMsg) document.getElementById('adminSaveMsg').textContent = '';

document.querySelectorAll('#adminEmojiPicker .emoji-btn').forEach(btn => {
btn.classList.toggle('active', btn.textContent === '🧵');
});

renderStepBuilder();
updateImagePreviewBox();
renderAdminGallery();
updateVideoPreviewBox();
}

async function deleteAdminLesson(lessonId) {
const lesson = appState.lessons.find(l => l.id === lessonId);
if (!lesson) return;
try {
if (lesson.videoFileId) await KrajoodMediaDB.remove(lesson.videoFileId);
if (lesson.imageFileId) await KrajoodMediaDB.remove(lesson.imageFileId);
for (const g of (lesson.galleryImages || [])) {
if (g.type === 'id' && g.id) await KrajoodMediaDB.remove(g.id);
}
} catch (err) {
/* Ignore */
}
appState.lessons = appState.lessons.filter(l => l.id !== lessonId);
if (typeof isServerOnline !== 'undefined' && isServerOnline && typeof apiRequest === 'function') {
const res = await apiRequest(`/api/lessons/${encodeURIComponent(lessonId)}`, 'DELETE', null, { 'X-Admin-Pin': getAdminPinHeader() });
if (res && res.ok && Array.isArray(res.lessons)) {
appState.lessons = res.lessons;
}
}
saveAppState();
if (editingLessonId === lessonId) resetAdminForm();
renderAdminStats();
renderAdminLessonList();
}

async function resetDefaultLessons() {
if (typeof isServerOnline !== 'undefined' && isServerOnline && typeof apiRequest === 'function') {
const res = await apiRequest('/api/lessons/reset', 'POST', {}, { 'X-Admin-Pin': getAdminPinHeader() });
if (res && res.ok && Array.isArray(res.lessons)) {
appState.lessons = res.lessons;
}
} else {
appState.lessons = structuredCloneSafe(defaultLessons);
}
saveAppState();
resetAdminForm();
renderAdminStats();
renderAdminLessonList();
}

function renderAdminStats() {
const total = appState.lessons.length;
const withMedia = appState.lessons.filter(l =>
Boolean(l.videoUrl || l.videoFileId || l.imageUrl || l.imageFileId || (l.galleryImages && l.galleryImages.length))
).length;
const totalSteps = appState.lessons.reduce((sum, l) => sum + (l.steps ? l.steps.length : 0), 0);
const totalUsers = Object.keys(appState.users || {}).length;

const setTxt = (id, val) => {
const el = document.getElementById(id);
if (el) el.textContent = String(val);
};
setTxt('adminStatLessons', total);
setTxt('adminStatMedia', withMedia);
setTxt('adminStatSteps', totalSteps);
setTxt('adminStatUsers', totalUsers);
}

/* USER LEVEL & XP MANAGEMENT */
function setAdminUserMsg(text, isError = false) {
const msg = document.getElementById('adminUserActionMsg');
if (!msg) return;
msg.style.color = isError ? '#d45b70' : '#3b8b42';
msg.textContent = text;
}

function renderAdminUsersList() {
const list = document.getElementById('adminUsersList');
if (!list) return;
list.replaceChildren();

const userKeys = Object.keys(appState.users || {});
if (!userKeys.length) {
const empty = document.createElement('p');
empty.style.color = 'var(--muted)';
empty.style.fontSize = '13px';
empty.textContent = 'ยังไม่มีสมาชิกในระบบ สามารถสร้างสมาชิกใหม่ด้านบน หรือให้ผู้เล่นสมัครผ่านปุ่ม "เข้าสู่ระบบ" ที่แถบเมนูครับ';
list.appendChild(empty);
return;
}

userKeys.sort((a, b) => (appState.users[b].xp || 0) - (appState.users[a].xp || 0));

userKeys.forEach(key => {
const u = appState.users[key];
const progress = typeof getLevelProgress === 'function' ? getLevelProgress(u.xp) : { level: 1, title: '', percent: 0 };
const isCurrent = appState.currentUser === key;

const row = document.createElement('div');
row.className = 'admin-user-row';

const info = document.createElement('div');
info.className = 'admin-user-info';

const avatar = document.createElement('div');
avatar.className = 'admin-user-avatar';
avatar.textContent = u.avatar || '🧶';

const metaWrap = document.createElement('div');
const nameLine = document.createElement('div');
nameLine.className = 'admin-user-name';
nameLine.textContent = `${u.displayName} (@${u.username})${isCurrent ? ' • กำลังใช้งาน' : ''}`;

const statsLine = document.createElement('div');
statsLine.className = 'admin-user-stats';
statsLine.textContent = `Lv.${progress.level} (${progress.title}) • ⚡ ${u.xp} XP • บทเรียน ${(u.completedLessons || []).length} • เกม ${(u.wonGames || []).length}/6`;

metaWrap.append(nameLine, statsLine);
info.append(avatar, metaWrap);

const controls = document.createElement('div');
controls.className = 'admin-user-controls';

const lvDownBtn = document.createElement('button');
lvDownBtn.type = 'button';
lvDownBtn.className = 'step-mini-btn';
lvDownBtn.textContent = '−1 Lv';
lvDownBtn.disabled = progress.level <= 1;
lvDownBtn.onclick = () => adminChangeUserLevel(key, progress.level - 1);

const lvUpBtn = document.createElement('button');
lvUpBtn.type = 'button';
lvUpBtn.className = 'step-mini-btn';
lvUpBtn.textContent = '+1 Lv';
lvUpBtn.onclick = () => adminChangeUserLevel(key, progress.level + 1);

const lvInput = document.createElement('input');
lvInput.type = 'number';
lvInput.min = '1';
lvInput.max = '99';
lvInput.value = String(progress.level);
lvInput.className = 'admin-level-input';
lvInput.setAttribute('aria-label', `กำหนดเลเวลของ ${u.displayName}`);

const setLvBtn = document.createElement('button');
setLvBtn.type = 'button';
setLvBtn.className = 'step-mini-btn';
setLvBtn.textContent = 'ตั้ง Lv.';
setLvBtn.onclick = () => adminChangeUserLevel(key, Number(lvInput.value));

const xpMinusBtn = document.createElement('button');
xpMinusBtn.type = 'button';
xpMinusBtn.className = 'step-mini-btn';
xpMinusBtn.textContent = '−50 XP';
xpMinusBtn.onclick = () => adminChangeUserXp(key, -50);

const xpPlusBtn = document.createElement('button');
xpPlusBtn.type = 'button';
xpPlusBtn.className = 'step-mini-btn';
xpPlusBtn.textContent = '+50 XP';
xpPlusBtn.onclick = () => adminChangeUserXp(key, 50);

const delBtn = document.createElement('button');
delBtn.type = 'button';
delBtn.className = 'step-mini-btn danger';
delBtn.textContent = '🗑️';
delBtn.title = 'ลบบัญชี';
delBtn.onclick = () => adminDeleteUser(key);

controls.append(lvDownBtn, lvUpBtn, lvInput, setLvBtn, xpMinusBtn, xpPlusBtn, delBtn);
row.append(info, controls);
list.appendChild(row);
});
}

async function adminChangeUserLevel(key, targetLevel) {
const lv = Math.max(1, Math.min(99, Math.floor(Number(targetLevel) || 1)));
if (typeof isServerOnline !== 'undefined' && isServerOnline && typeof apiRequest === 'function') {
const res = await apiRequest(`/api/admin/users/${encodeURIComponent(key)}/level`, 'POST', { level: lv }, { 'X-Admin-Pin': getAdminPinHeader() });
if (!res || !res.ok) {
setAdminUserMsg((res && res.error) || 'ไม่สามารถปรับเลเวลได้', true);
return;
}
appState.users = res.users || appState.users;
if (appState.currentUser === key) syncAppStateFromActiveProfile(appState);
saveAppState(false);
} else {
if (!setUserLevelByAdmin(key, lv)) return;
}
const user = appState.users[key];
renderAdminStats();
renderAdminUsersList();
if (typeof refreshGlobalStats === 'function') refreshGlobalStats();
if (typeof playTone === 'function') playTone(680, 0.07);
setAdminUserMsg(`✓ ปรับเลเวลของ ${user.displayName} เป็น Lv.${lv} (${user.xp} XP) เรียบร้อยแล้ว`);
}

async function adminChangeUserXp(key, delta) {
if (typeof isServerOnline !== 'undefined' && isServerOnline && typeof apiRequest === 'function') {
const res = await apiRequest(`/api/admin/users/${encodeURIComponent(key)}/xp`, 'POST', { delta }, { 'X-Admin-Pin': getAdminPinHeader() });
if (!res || !res.ok) {
setAdminUserMsg((res && res.error) || 'ไม่สามารถปรับ XP ได้', true);
return;
}
appState.users = res.users || appState.users;
if (appState.currentUser === key) syncAppStateFromActiveProfile(appState);
saveAppState(false);
} else {
if (!adjustUserXpByAdmin(key, delta)) return;
}
const user = appState.users[key];
const lv = getLevelFromXp(user.xp);
renderAdminStats();
renderAdminUsersList();
if (typeof refreshGlobalStats === 'function') refreshGlobalStats();
if (typeof playTone === 'function') playTone(delta >= 0 ? 640 : 420, 0.06);
setAdminUserMsg(`✓ ปรับ XP ของ ${user.displayName} เป็น ${user.xp} XP (Lv.${lv}) เรียบร้อยแล้ว`);
}

async function adminCreateUser(e) {
if (e) e.preventDefault();
const uEl = document.getElementById('adminNewUsername');
const dEl = document.getElementById('adminNewDisplayName');
const pEl = document.getElementById('adminNewUserPass');
const lvEl = document.getElementById('adminNewUserLevel');
if (!uEl || !pEl) return;

const startLevel = Math.max(1, Math.min(99, Math.floor(Number(lvEl ? lvEl.value : 1) || 1)));
let createdName = '';

if (typeof isServerOnline !== 'undefined' && isServerOnline && typeof apiRequest === 'function') {
const res = await apiRequest('/api/admin/users', 'POST', {
username: uEl.value,
displayName: dEl ? dEl.value : '',
password: pEl.value,
level: startLevel,
avatar: '🧶'
}, { 'X-Admin-Pin': getAdminPinHeader() });
if (!res || !res.ok) {
setAdminUserMsg((res && res.error) || 'ไม่สามารถสร้างสมาชิกได้', true);
return;
}
appState.users = res.users || appState.users;
createdName = res.user.displayName;
saveAppState(false);
} else {
const prevActiveUser = appState.currentUser;
const res = registerUserAccount(uEl.value, pEl.value, dEl ? dEl.value : '', '🧶');
if (!res.ok) {
setAdminUserMsg(res.error, true);
return;
}
const newKey = normalizeUsername(uEl.value);
if (startLevel > 1) setUserLevelByAdmin(newKey, startLevel);
appState.currentUser = prevActiveUser;
syncAppStateFromActiveProfile(appState);
saveAppState(false);
createdName = res.user.displayName;
}

uEl.value = '';
if (dEl) dEl.value = '';
pEl.value = '';
if (lvEl) lvEl.value = '1';

renderAdminStats();
renderAdminUsersList();
if (typeof refreshGlobalStats === 'function') refreshGlobalStats();
if (typeof playTone === 'function') playTone(720, 0.08);
setAdminUserMsg(`✓ สร้างสมาชิก ${createdName} (Lv.${startLevel}) เรียบร้อยแล้ว`);
}

async function adminDeleteUser(key) {
const user = appState.users && appState.users[key];
if (!user) return;
if (typeof isServerOnline !== 'undefined' && isServerOnline && typeof apiRequest === 'function') {
const res = await apiRequest(`/api/admin/users/${encodeURIComponent(key)}`, 'DELETE', null, { 'X-Admin-Pin': getAdminPinHeader() });
if (!res || !res.ok) {
setAdminUserMsg((res && res.error) || 'ไม่สามารถลบบัญชีได้', true);
return;
}
appState.users = res.users || {};
} else {
delete appState.users[key];
}
if (appState.currentUser === key) {
appState.currentUser = '';
syncAppStateFromActiveProfile(appState);
}
saveAppState(false);
renderAdminStats();
renderAdminUsersList();
if (typeof refreshGlobalStats === 'function') refreshGlobalStats();
setAdminUserMsg(`🗑️ ลบบัญชี ${user.displayName} แล้ว`);
}

/* COMMENT & FEEDBACK MODERATION */
function setAdminCommentMsg(text, isError = false) {
const el = document.getElementById('adminCommentActionMsg');
if (!el) return;
el.style.color = isError ? '#d45b70' : '#3b8b42';
el.textContent = text;
}

function renderAdminCommentsList() {
const designCmtList = document.getElementById('adminDesignCommentsList');
const fbList = document.getElementById('adminFeedbacksList');
if (!designCmtList || !fbList) return;

designCmtList.replaceChildren();
const designs = typeof getAllCommunityDesigns === 'function' ? getAllCommunityDesigns() : [];
const flatComments = [];
designs.forEach(d => {
(d.comments || []).forEach(c => {
flatComments.push({ design: d, comment: c });
});
});

if (!flatComments.length) {
const p = document.createElement('p');
p.style.fontSize = '13px';
p.style.color = 'var(--muted)';
p.textContent = 'ยังไม่มีคอมเมนต์ใต้ดีไซน์ใน Community';
designCmtList.appendChild(p);
} else {
flatComments.forEach(({ design, comment }) => {
const row = document.createElement('div');
row.className = 'admin-mod-item';

const body = document.createElement('div');
body.style.flex = '1';
const head = document.createElement('div');
head.className = 'admin-mod-meta';
head.textContent = `${comment.authorAvatar || '💬'} ${comment.authorName || 'ผู้เยี่ยมชม'} • ดีไซน์ "${design.title}" • ${comment.createdAt || ''}`;

const txt = document.createElement('p');
txt.className = 'admin-mod-text';
txt.textContent = comment.text;

body.append(head, txt);

const delBtn = document.createElement('button');
delBtn.type = 'button';
delBtn.className = 'step-mini-btn danger';
delBtn.textContent = '🗑️ ลบคอมเมนต์';
delBtn.onclick = () => adminDeleteDesignComment(design.id, comment.id);

row.append(body, delBtn);
designCmtList.appendChild(row);
});
}

fbList.replaceChildren();
const feedbacks = appState.feedbacks || [];
if (!feedbacks.length) {
const p = document.createElement('p');
p.style.fontSize = '13px';
p.style.color = 'var(--muted)';
p.textContent = 'ยังไม่มีรีวิวบน Feedback Wall';
fbList.appendChild(p);
} else {
feedbacks.forEach((fb, idx) => {
const row = document.createElement('div');
row.className = 'admin-mod-item';

const body = document.createElement('div');
body.style.flex = '1';
const head = document.createElement('div');
head.className = 'admin-mod-meta';
const stars = '★'.repeat(fb.rating || 5);
head.textContent = `${stars} • ${fb.authorName || 'ผู้เยี่ยมชม'} • ${fb.time || ''}`;

const txt = document.createElement('p');
txt.className = 'admin-mod-text';
txt.textContent = fb.text || '';

body.append(head, txt);

const delBtn = document.createElement('button');
delBtn.type = 'button';
delBtn.className = 'step-mini-btn danger';
delBtn.textContent = '🗑️ ลบรีวิว';
delBtn.onclick = () => adminDeleteFeedback(fb.id, idx);

row.append(body, delBtn);
fbList.appendChild(row);
});
}
}

async function adminDeleteDesignComment(designId, commentId) {
if (typeof isServerOnline !== 'undefined' && isServerOnline && typeof apiRequest === 'function') {
const res = await apiRequest(`/api/admin/designs/${encodeURIComponent(designId)}/comments/${encodeURIComponent(commentId)}`, 'DELETE', null, { 'X-Admin-Pin': getAdminPinHeader() });
if (!res || !res.ok) {
setAdminCommentMsg((res && res.error) || 'ไม่สามารถลบคอมเมนต์ได้', true);
return;
}
onlineDesigns = res.designs || onlineDesigns;
} else {
const target = appState.customDesigns.find(d => d.id === designId);
if (target && Array.isArray(target.comments)) {
target.comments = target.comments.filter(c => c.id !== commentId);
}
if (appState.localDesignComments && Array.isArray(appState.localDesignComments[designId])) {
appState.localDesignComments[designId] = appState.localDesignComments[designId].filter(c => c.id !== commentId);
}
saveAppState(false);
}
renderAdminCommentsList();
if (typeof playTone === 'function') playTone(460, 0.06);
setAdminCommentMsg('🗑️ ลบคอมเมนต์เรียบร้อยแล้ว');
}

async function adminDeleteFeedback(fbId, fallbackIdx) {
if (typeof isServerOnline !== 'undefined' && isServerOnline && fbId && typeof apiRequest === 'function') {
const res = await apiRequest(`/api/admin/feedbacks/${encodeURIComponent(fbId)}`, 'DELETE', null, { 'X-Admin-Pin': getAdminPinHeader() });
if (!res || !res.ok) {
setAdminCommentMsg((res && res.error) || 'ไม่สามารถลบรีวิวได้', true);
return;
}
appState.feedbacks = res.feedbacks || [];
saveAppState(false);
} else {
appState.feedbacks.splice(fallbackIdx, 1);
saveAppState(false);
}
renderAdminCommentsList();
if (typeof playTone === 'function') playTone(460, 0.06);
setAdminCommentMsg('🗑️ ลบรีวิวจาก Feedback Wall เรียบร้อยแล้ว');
}

async function renderAdminLessonList() {
const list = document.getElementById('adminLessonList');
if (!list) return;

adminListObjectUrls.forEach(u => URL.revokeObjectURL(u));
adminListObjectUrls = [];
list.replaceChildren();

if (!appState.lessons.length) {
const p = document.createElement('p');
p.style.color = 'var(--muted)';
p.textContent = 'ยังไม่มีบทเรียน กดเพิ่มบทเรียนใหม่ทางซ้ายหรือกดรีเซ็ตบทเรียนตั้งต้นได้ครับ';
list.appendChild(p);
return;
}

for (const lesson of appState.lessons) {
const row = document.createElement('div');
row.className = 'admin-lesson-row';

const top = document.createElement('div');
top.className = 'admin-lesson-top';

const ico = document.createElement('div');
ico.className = `admin-lesson-emoji ${lesson.bg || 'purple-bg'}`;

let coverSrc = lesson.imageUrl || '';
if (!coverSrc && lesson.imageFileId) {
try {
const stored = await KrajoodMediaDB.get(lesson.imageFileId);
if (stored && stored.blob) {
coverSrc = URL.createObjectURL(stored.blob);
adminListObjectUrls.push(coverSrc);
}
} catch (err) {
/* Fallback to emoji */
}
}

if (coverSrc) {
const img = document.createElement('img');
img.src = coverSrc;
img.alt = lesson.title;
ico.appendChild(img);
} else {
ico.textContent = lesson.icon || '🧵';
}

const info = document.createElement('div');
info.style.flex = '1';

const h4 = document.createElement('h4');
h4.textContent = lesson.title;

const meta = document.createElement('p');
meta.style.fontSize = '12px';
meta.style.color = 'var(--muted)';
const hasVideo = Boolean(lesson.videoUrl || lesson.videoFileId);
const imgCount = (coverSrc ? 1 : 0) + (lesson.galleryImages ? lesson.galleryImages.length : 0);
const tags = [];
if (hasVideo) tags.push('🎬 มีคลิป');
if (imgCount > 0) tags.push(`🖼️ ${imgCount} รูป`);
tags.push(`${(lesson.steps || []).length} ขั้นตอน`);
meta.textContent = tags.join(' • ');

info.append(h4, meta);
top.append(ico, info);

const actions = document.createElement('div');
actions.className = 'admin-lesson-actions';

const editBtn = document.createElement('button');
editBtn.type = 'button';
editBtn.className = 'step-mini-btn';
editBtn.textContent = '✏️ แก้ไข / เพิ่มขั้นตอน';
editBtn.onclick = () => editAdminLesson(lesson.id);

const quickAddStepBtn = document.createElement('button');
quickAddStepBtn.type = 'button';
quickAddStepBtn.className = 'step-mini-btn';
quickAddStepBtn.textContent = '➕ เพิ่มขั้น';
quickAddStepBtn.onclick = () => {
editAdminLesson(lesson.id);
addAdminStep();
const listEl = document.getElementById('stepBuilderList');
if (listEl) listEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
};

const quickPhotoLabel = document.createElement('label');
quickPhotoLabel.className = 'step-mini-btn step-upload-label';
quickPhotoLabel.textContent = '🖼️ เปลี่ยนรูปโปรไฟล์';
const quickPhotoInput = document.createElement('input');
quickPhotoInput.type = 'file';
quickPhotoInput.accept = 'image/*';
quickPhotoInput.style.display = 'none';
quickPhotoInput.onchange = async e => {
const file = e.target.files && e.target.files[0];
if (!file) return;
await quickUpdateLessonProfilePhoto(lesson.id, file);
};
quickPhotoLabel.appendChild(quickPhotoInput);

const delBtn = document.createElement('button');
delBtn.type = 'button';
delBtn.className = 'step-mini-btn danger';
delBtn.textContent = '🗑️ ลบ';
delBtn.onclick = () => deleteAdminLesson(lesson.id);

actions.append(editBtn, quickAddStepBtn, quickPhotoLabel, delBtn);
row.append(top, actions);
list.appendChild(row);
}
}

async function quickUpdateLessonProfilePhoto(lessonId, file) {
const idx = appState.lessons.findIndex(l => l.id === lessonId);
if (idx < 0 || !file) return;
try {
let finalUrl = '';
if (typeof compressImageFileToDataUrl === 'function') {
finalUrl = await compressImageFileToDataUrl(file, 720, 0.84);
}
if (!finalUrl) return;
const updated = {
...appState.lessons[idx],
imageUrl: finalUrl,
imageFileId: ''
};
appState.lessons[idx] = updated;
if (typeof isServerOnline !== 'undefined' && isServerOnline && typeof apiRequest === 'function') {
const res = await apiRequest('/api/lessons', 'POST', { lesson: updated }, { 'X-Admin-Pin': getAdminPinHeader() });
if (res && res.ok && Array.isArray(res.lessons)) {
appState.lessons = res.lessons;
}
}
saveAppState();
if (editingLessonId === lessonId) {
const urlInput = document.getElementById('lessonImageUrlInput');
if (urlInput) urlInput.value = finalUrl;
updateImagePreviewBox();
}
renderAdminStats();
renderAdminLessonList();
const msgEl = document.getElementById('adminSaveMsg');
if (msgEl) {
msgEl.style.color = '#3b8b42';
msgEl.textContent = `✓ เปลี่ยนรูปโปรไฟล์จริงของ "${updated.title}" เรียบร้อยแล้ว!`;
}
if (typeof playTone === 'function') playTone(700, 0.08);
} catch (err) {
/* Ignore */
}
}

document.addEventListener('DOMContentLoaded', () => {
if (document.getElementById('adminLoginView')) {
renderAdminGate();
}
});
