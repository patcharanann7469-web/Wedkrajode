/* KRAJOOD CRAFT — 6 Interactive Mini-Games with Easy / Medium / Hard Modes */

let currentDifficulty = 'easy';
let gameType = '';
let gameIndex = 0;
let gameScore = 0;
let gameAnswered = false;
let orderItems = [];
let matchedCount = 0;
let flippedCards = [];
let lockCards = false;
let matchMoves = 0;

/* Weaver state */
let weaverLevelIndex = 0;
let weaverSelectedBrush = 1;
let weaverBoard = [];

/* Catcher & question timers */
let catcherRafId = null;
let catcherKeyHandler = null;
let questionTimerId = null;

const difficultyMeta = {
easy: { label: '🌱 ง่าย', name: 'ง่าย', multLabel: 'XP ×1', badgeClass: 'diff-easy' },
medium: { label: '🔥 กลาง', name: 'กลาง', multLabel: 'XP ×1.5', badgeClass: 'diff-medium' },
hard: { label: '⚡ ยาก', name: 'ยาก', multLabel: 'XP ×2', badgeClass: 'diff-hard' }
};

function createEl(tag, className, text) {
const element = document.createElement(tag);
if (className) element.className = className;
if (text !== undefined) element.textContent = text;
return element;
}

function setProgress(current, total) {
const bar = document.getElementById('progressBar');
if (!bar) return;
const percent = total > 0 ? Math.min(100, (current / total) * 100) : 0;
bar.style.width = percent + '%';
}

function stopActiveGameLoops() {
if (catcherRafId !== null) {
cancelAnimationFrame(catcherRafId);
catcherRafId = null;
}
if (catcherKeyHandler) {
window.removeEventListener('keydown', catcherKeyHandler);
catcherKeyHandler = null;
}
if (questionTimerId !== null) {
clearInterval(questionTimerId);
questionTimerId = null;
}
}

function setGameDifficulty(diff, shouldRestartActive = false) {
if (!difficultyMeta[diff]) return;
currentDifficulty = diff;

document.querySelectorAll('.diff-btn').forEach(btn => {
btn.classList.toggle('active', btn.dataset.diff === diff);
});

updateGameBadges();
if (typeof playTone === 'function') playTone(600, 0.05);

const gamePanel = document.getElementById('gamePanel');
if (shouldRestartActive && gamePanel && gamePanel.classList.contains('show') && gameType) {
startGame(gameType);
}
}

function recordGameCompletion(type, scoreValue, xpEarned, won) {
if (won && !appState.wonGames.includes(type)) {
appState.wonGames.push(type);
}

const diffKey = `${type}_${currentDifficulty}`;
const isLowerBetter = type === 'match';

const prevDiff = appState.bestScores[diffKey];
if (prevDiff === undefined || (isLowerBetter ? scoreValue < prevDiff : scoreValue > prevDiff)) {
appState.bestScores[diffKey] = scoreValue;
}

const prevOverall = appState.bestScores[type];
if (prevOverall === undefined || (isLowerBetter ? scoreValue < prevOverall : scoreValue > prevOverall)) {
appState.bestScores[type] = scoreValue;
}

if (typeof awardXp === 'function') {
awardXp(xpEarned);
} else {
appState.xp += xpEarned;
saveAppState();
if (typeof refreshGlobalStats === 'function') refreshGlobalStats();
}
updateGameBadges();
}

function updateGameBadges() {
const diffName = difficultyMeta[currentDifficulty].name;
const quizTotal = (quizQuestionBank[currentDifficulty] || quizQuestions).length;
const tfTotal = (trueFalseBank[currentDifficulty] || trueFalseQuestions).length;
const weaverTotal = (weaverLevelBank[currentDifficulty] || weaverLevels).length;

const labels = {
quiz: v => `Best (${diffName}): ${v}/${quizTotal}`,
order: () => `Best (${diffName}): ผ่านแล้ว`,
match: v => `Best (${diffName}): ${v} ครั้ง`,
truefalse: v => `Best (${diffName}): ${v}/${tfTotal}`,
weaver: v => `Best (${diffName}): ${v}/${weaverTotal}`,
catcher: v => `Best (${diffName}): ${v} คะแนน`
};

Object.keys(labels).forEach(key => {
const el = document.getElementById(`best-${key}`);
if (!el) return;
const val = appState.bestScores[`${key}_${currentDifficulty}`];
if (val !== undefined) {
el.textContent = labels[key](val);
} else {
el.textContent = `ระดับ${diffName} • Best: -`;
}
});
}

function updatePanelDifficultyBadge() {
const badge = document.getElementById('gameDifficultyBadge');
if (!badge) return;
const meta = difficultyMeta[currentDifficulty];
badge.textContent = `${meta.label} (${meta.multLabel})`;
badge.className = `game-diff-pill ${meta.badgeClass}`;

document.querySelectorAll('.panel-diff-switcher .diff-btn').forEach(btn => {
btn.classList.toggle('active', btn.dataset.diff === currentDifficulty);
});
}

function startGame(type) {
stopActiveGameLoops();
gameType = type;
gameIndex = 0;
gameScore = 0;
gameAnswered = false;

const gamePanel = document.getElementById('gamePanel');
const gameTitle = document.getElementById('gameTitle');
gamePanel.classList.add('show');
updatePanelDifficultyBadge();

if (type === 'quiz') {
gameTitle.textContent = '🧠 Craft Quiz';
renderQuiz();
} else if (type === 'truefalse') {
gameTitle.textContent = '💡 True or False';
renderTrueFalse();
} else if (type === 'order') {
gameTitle.textContent = '🔢 Weaving Order';
renderOrder();
} else if (type === 'match') {
gameTitle.textContent = '🎨 Pattern Match';
renderMatch();
} else if (type === 'weaver') {
gameTitle.textContent = '🧶 Pattern Weaver';
weaverLevelIndex = 0;
weaverSelectedBrush = 1;
renderWeaver();
} else if (type === 'catcher') {
gameTitle.textContent = '🌿 Krajood Catcher';
renderCatcher();
}

gamePanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function closeGame() {
stopActiveGameLoops();
const gamePanel = document.getElementById('gamePanel');
const gameContent = document.getElementById('gameContent');
gamePanel.classList.remove('show');
gameContent.replaceChildren();
}

function showResult(title, emoji, message, scoreLabel, xpEarned) {
stopActiveGameLoops();
const gameContent = document.getElementById('gameContent');
gameContent.replaceChildren();
setProgress(1, 1);

if (typeof celebrateWin === 'function') celebrateWin();

const result = createEl('div', 'score-result');
result.appendChild(createEl('div', 'big', emoji));
result.appendChild(createEl('h2', '', title));
result.appendChild(createEl('p', '', `ระดับความยาก: ${difficultyMeta[currentDifficulty].label}`));
result.appendChild(createEl('p', '', message));
result.appendChild(createEl('p', '', scoreLabel));

if (xpEarned > 0) {
result.appendChild(createEl('div', 'score-xp-tag', `+${xpEarned} XP สะสมเข้าโปรไฟล์!`));
}

const retry = createEl('button', 'next-btn', 'เล่นอีกครั้ง ↻');
retry.style.display = 'inline-block';
retry.style.marginTop = '18px';
retry.onclick = () => startGame(gameType);

result.appendChild(document.createElement('br'));
result.appendChild(retry);
gameContent.appendChild(result);
}

/* GAME 1: CRAFT QUIZ */
function renderQuiz() {
stopActiveGameLoops();
const gameContent = document.getElementById('gameContent');
const pool = quizQuestionBank[currentDifficulty] || quizQuestions;
const total = pool.length;
const xpPerQuestion = currentDifficulty === 'hard' ? 20 : currentDifficulty === 'medium' ? 15 : 10;
const timeLimit = currentDifficulty === 'hard' ? 12 : currentDifficulty === 'medium' ? 20 : 0;

if (gameIndex >= total) {
const passThreshold = Math.ceil(total * 0.6);
const won = gameScore >= passThreshold;
const xp = gameScore * xpPerQuestion;
recordGameCompletion('quiz', gameScore, xp, won);
showResult(
'จบเกมแล้ว!',
gameScore >= total - 1 ? '🏆' : '👏',
won ? 'ยอดเยี่ยม! คุณมีความรู้เรื่องกระจูดดีมาก' : 'เก่งมาก! ลองเล่นอีกครั้งเพื่อเก็บคะแนนเต็ม',
`คะแนนของคุณ ${gameScore} / ${total}`,
xp
);
return;
}

gameAnswered = false;
const item = pool[gameIndex];
const shuffledOptions = item.a
.map((txt, idx) => ({ txt, isCorrect: idx === item.c }))
.sort(() => Math.random() - 0.5);

gameContent.replaceChildren();
setProgress(gameIndex, total);

const topRow = createEl('div', 'game-meta-bar');
topRow.appendChild(createEl('span', 'question-counter', `คำถามที่ ${gameIndex + 1}/${total} • +${xpPerQuestion} XP/ข้อ`));
const timerPill = createEl('span', 'game-timer-pill', timeLimit > 0 ? `⏱️ ${timeLimit}s` : '⏳ ไม่จำกัดเวลา');
topRow.appendChild(timerPill);

gameContent.appendChild(topRow);
gameContent.appendChild(createEl('p', 'question', item.q));

const list = createEl('div', 'answer-list');
const msg = createEl('p', 'game-message', '');
msg.id = 'quizMessage';

const next = createEl('button', 'next-btn', 'คำถามถัดไป →');
next.style.display = 'none';
next.onclick = () => {
gameIndex++;
renderQuiz();
};

function revealAnswer(selectedIdx, timedOut = false) {
if (gameAnswered) return;
gameAnswered = true;
stopActiveGameLoops();

const buttons = list.querySelectorAll('button');
buttons.forEach((b, i) => {
b.disabled = true;
if (shuffledOptions[i].isCorrect) b.classList.add('correct');
});

const correctOpt = shuffledOptions.find(o => o.isCorrect);
if (!timedOut && selectedIdx >= 0 && shuffledOptions[selectedIdx].isCorrect) {
gameScore++;
if (typeof playTone === 'function') playTone(740, 0.08);
msg.textContent = `✓ ถูกต้อง! (+${xpPerQuestion} XP)`;
msg.style.color = '#419b52';
} else {
if (typeof playTone === 'function') playTone(240, 0.12, 'sawtooth');
if (selectedIdx >= 0 && buttons[selectedIdx]) buttons[selectedIdx].classList.add('wrong');
msg.textContent = (timedOut ? '⏰ หมดเวลา! ' : 'ยังไม่ถูกนะ ') + 'คำตอบที่ถูกคือ ' + (correctOpt ? correctOpt.txt : '');
msg.style.color = '#d45b70';
}

next.style.display = 'inline-block';
}

shuffledOptions.forEach((opt, index) => {
const button = createEl('button', 'answer-btn', opt.txt);
button.onclick = () => revealAnswer(index, false);
list.appendChild(button);
});

gameContent.append(list, msg, next);

if (timeLimit > 0) {
let remain = timeLimit;
questionTimerId = setInterval(() => {
remain--;
timerPill.textContent = `⏱️ ${remain}s`;
if (remain <= 4) timerPill.classList.add('urgent');
if (remain <= 0) {
revealAnswer(-1, true);
}
}, 1000);
}
}

/* GAME 2: TRUE OR FALSE */
function renderTrueFalse() {
stopActiveGameLoops();
const gameContent = document.getElementById('gameContent');
const pool = trueFalseBank[currentDifficulty] || trueFalseQuestions;
const total = pool.length;
const xpPerQuestion = currentDifficulty === 'hard' ? 16 : currentDifficulty === 'medium' ? 12 : 8;
const timeLimit = currentDifficulty === 'hard' ? 10 : currentDifficulty === 'medium' ? 15 : 0;

if (gameIndex >= total) {
const passThreshold = Math.ceil(total * 0.6);
const won = gameScore >= passThreshold;
const xp = gameScore * xpPerQuestion;
recordGameCompletion('truefalse', gameScore, xp, won);
showResult(
'จบเกมแล้ว!',
'🌟',
won ? 'ยอดเยี่ยม! คุณรู้จักภูมิปัญญากระจูดเป็นอย่างดี' : 'ลองทบทวนความรู้แล้วกลับมาเล่นใหม่นะ',
`คะแนนของคุณ ${gameScore} / ${total}`,
xp
);
return;
}

gameAnswered = false;
const item = pool[gameIndex];

gameContent.replaceChildren();
setProgress(gameIndex, total);

const topRow = createEl('div', 'game-meta-bar');
topRow.appendChild(createEl('span', 'question-counter', `ข้อที่ ${gameIndex + 1}/${total} • +${xpPerQuestion} XP/ข้อ`));
const timerPill = createEl('span', 'game-timer-pill', timeLimit > 0 ? `⏱️ ${timeLimit}s` : '⏳ ไม่จำกัดเวลา');
topRow.appendChild(timerPill);

gameContent.appendChild(topRow);
gameContent.appendChild(createEl('p', 'question', item.q));

const list = createEl('div', 'answer-list');
const msg = createEl('p', 'game-message', '');
const next = createEl('button', 'next-btn', 'ข้อต่อไป →');
next.style.display = 'none';
next.onclick = () => {
gameIndex++;
renderTrueFalse();
};

const choices = [
{ label: '✓ จริง', value: true },
{ label: '✕ เท็จ', value: false }
];

function revealTF(chosenVal, buttonEl, timedOut = false) {
if (gameAnswered) return;
gameAnswered = true;
stopActiveGameLoops();

const buttons = list.querySelectorAll('button');
const correct = !timedOut && chosenVal === item.c;

if (correct) {
gameScore++;
if (buttonEl) buttonEl.classList.add('correct');
if (typeof playTone === 'function') playTone(740, 0.08);
} else {
if (buttonEl) buttonEl.classList.add('wrong');
buttons.forEach((b, i) => {
if (choices[i].value === item.c) b.classList.add('correct');
});
if (typeof playTone === 'function') playTone(240, 0.12, 'sawtooth');
}

msg.textContent = correct
? `✓ ถูกต้อง! (+${xpPerQuestion} XP)`
: (timedOut ? '⏰ หมดเวลา! ' : '') + 'คำตอบที่ถูกคือ ' + (item.c ? 'จริง' : 'เท็จ');
msg.style.color = correct ? '#419b52' : '#d45b70';
next.style.display = 'inline-block';
buttons.forEach(b => b.disabled = true);
}

choices.forEach(choice => {
const button = createEl('button', 'answer-btn', choice.label);
button.onclick = () => revealTF(choice.value, button, false);
list.appendChild(button);
});

gameContent.append(list, msg, next);

if (timeLimit > 0) {
let remain = timeLimit;
questionTimerId = setInterval(() => {
remain--;
timerPill.textContent = `⏱️ ${remain}s`;
if (remain <= 4) timerPill.classList.add('urgent');
if (remain <= 0) {
revealTF(null, null, true);
}
}, 1000);
}
}

/* GAME 3: WEAVING ORDER */
function renderOrder() {
stopActiveGameLoops();
const gameContent = document.getElementById('gameContent');
const correctOrder = weavingOrderBank[currentDifficulty] || weavingOrderBank.easy;
const xpReward = currentDifficulty === 'hard' ? 70 : currentDifficulty === 'medium' ? 45 : 25;

orderItems = [...correctOrder].sort(() => Math.random() - 0.5);
if (correctOrder.every((item, idx) => orderItems[idx] === item)) {
[orderItems[0], orderItems[1]] = [orderItems[1], orderItems[0]];
}

gameContent.replaceChildren();
setProgress(0, 1);

gameContent.appendChild(createEl('p', 'question', `เรียงลำดับ ${correctOrder.length} ขั้นตอนการสานให้ถูกต้อง`));
gameContent.appendChild(createEl('p', '', `ใช้ปุ่ม ↑ และ ↓ เพื่อสลับตำแหน่งขั้นตอน (รางวัล +${xpReward} XP)`));

const list = createEl('div', 'order-list');

function drawOrder() {
list.replaceChildren();
orderItems.forEach((item, index) => {
const row = createEl('div', 'order-item');
row.appendChild(createEl('span', '', `${index + 1}. ${item}`));

const controls = createEl('div', 'order-controls');
const up = createEl('button', '', '↑');
up.disabled = index === 0;
up.onclick = () => {
[orderItems[index - 1], orderItems[index]] = [orderItems[index], orderItems[index - 1]];
drawOrder();
};

const down = createEl('button', '', '↓');
down.disabled = index === orderItems.length - 1;
down.onclick = () => {
[orderItems[index + 1], orderItems[index]] = [orderItems[index], orderItems[index + 1]];
drawOrder();
};

controls.append(up, down);
row.appendChild(controls);
list.appendChild(row);
});
}

drawOrder();
const message = createEl('p', 'game-message', '');

const check = createEl('button', 'next-btn', 'ตรวจคำตอบ ✓');
check.onclick = () => {
const correct = correctOrder.every((item, index) => orderItems[index] === item);
if (correct) {
setProgress(1, 1);
recordGameCompletion('order', 1, xpReward, true);
showResult(
'เรียงลำดับถูกต้อง!',
'🔢',
'คุณเข้าใจลำดับขั้นตอนการผลิตงานจักสานกระจูดครบถ้วนแล้ว',
`เรียงครบ ${correctOrder.length} ขั้นตอน (100%)`,
xpReward
);
} else {
message.textContent = 'ยังไม่ถูกต้อง ลองสลับตำแหน่งอีกครั้งนะ';
message.style.color = '#d45b70';
}
};

const reset = createEl('button', 'next-btn alt', 'สุ่มใหม่ ↻');
reset.style.marginLeft = '10px';
reset.onclick = renderOrder;

gameContent.append(list, message, check, reset);
}

/* GAME 4: MEMORY PATTERN MATCH */
function renderMatch() {
stopActiveGameLoops();
const gameContent = document.getElementById('gameContent');
const allSymbols = ['🧺', '🌼', '🧵', '👜', '☕', '🌿', '👒', '🔑'];
const pairCount = currentDifficulty === 'hard' ? 8 : currentDifficulty === 'medium' ? 6 : 4;
const symbols = allSymbols.slice(0, pairCount);
const cards = [...symbols, ...symbols].sort(() => Math.random() - 0.5);

matchedCount = 0;
matchMoves = 0;
flippedCards = [];
lockCards = false;

gameContent.replaceChildren();
setProgress(0, pairCount);

gameContent.appendChild(createEl('p', 'question', `จับคู่สัญลักษณ์ที่เหมือนกันให้ครบทั้ง ${pairCount} คู่`));
const info = createEl('p', '', 'จำนวนครั้งที่เปิด: 0');
const grid = createEl('div', 'memory-grid');

cards.forEach((symbol, index) => {
const button = createEl('button', 'memory-card', '?');
button.dataset.symbol = symbol;
button.dataset.index = index;
button.setAttribute('aria-label', 'การ์ดปิดอยู่');

button.onclick = () => {
if (lockCards || button.classList.contains('matched') || button.classList.contains('flipped')) return;

button.textContent = symbol;
button.classList.add('flipped');
button.setAttribute('aria-label', symbol);
flippedCards.push(button);

if (flippedCards.length === 2) {
matchMoves++;
info.textContent = 'จำนวนครั้งที่เปิด: ' + matchMoves;
const [first, second] = flippedCards;

if (first.dataset.symbol === second.dataset.symbol) {
first.classList.add('matched');
second.classList.add('matched');
flippedCards = [];
matchedCount++;
setProgress(matchedCount, pairCount);

if (matchedCount === pairCount) {
const baseMax = currentDifficulty === 'hard' ? 80 : currentDifficulty === 'medium' ? 55 : 36;
const baseMin = currentDifficulty === 'hard' ? 35 : currentDifficulty === 'medium' ? 22 : 15;
const xp = Math.max(baseMin, baseMax - matchMoves);
recordGameCompletion('match', matchMoves, xp, true);
setTimeout(() => {
showResult(
'จับคู่ครบแล้ว!',
'🎉',
'ความจำดีเยี่ยม! พร้อมลุยงานสานจริงแล้ว',
`คุณจับคู่ ${pairCount} คู่สำเร็จใน ${matchMoves} ครั้ง`,
xp
);
}, 320);
}
} else {
lockCards = true;
const flipDelay = currentDifficulty === 'hard' ? 480 : 650;
setTimeout(() => {
first.textContent = '?';
second.textContent = '?';
first.classList.remove('flipped');
second.classList.remove('flipped');
first.setAttribute('aria-label', 'การ์ดปิดอยู่');
second.setAttribute('aria-label', 'การ์ดปิดอยู่');
flippedCards = [];
lockCards = false;
}, flipDelay);
}
}
};

grid.appendChild(button);
});

const reset = createEl('button', 'next-btn alt', 'เริ่มใหม่ ↻');
reset.onclick = renderMatch;

gameContent.append(info, grid, reset);
}

/* GAME 5: PATTERN WEAVER (INTERACTIVE 5x5 / 6x6 LOOM) */
function renderWeaver() {
stopActiveGameLoops();
const gameContent = document.getElementById('gameContent');
const levels = weaverLevelBank[currentDifficulty] || weaverLevels;
const total = levels.length;
const levelXp = currentDifficulty === 'hard' ? 45 : currentDifficulty === 'medium' ? 30 : 20;
const clearBonusXp = currentDifficulty === 'hard' ? 80 : currentDifficulty === 'medium' ? 50 : 30;

if (weaverLevelIndex >= total) {
recordGameCompletion('weaver', total, clearBonusXp, true);
showResult(
'ช่างสานระดับมาสเตอร์!',
'🧶',
`คุณสานลวดลายกระจูดระดับ${difficultyMeta[currentDifficulty].name}ครบทั้ง ${total} ด่านได้อย่างแม่นยำ!`,
`พิชิตครบ ${total} / ${total} ด่าน`,
clearBonusXp
);
return;
}

const level = levels[weaverLevelIndex];
const gridSize = level.size || 5;
const cellCount = gridSize * gridSize;
const availableColors = level.colors || [0, 1, 2];
if (!availableColors.includes(weaverSelectedBrush)) {
weaverSelectedBrush = 1;
}
weaverBoard = new Array(cellCount).fill(0);

gameContent.replaceChildren();
setProgress(weaverLevelIndex, total);

gameContent.appendChild(createEl('p', 'question', level.name));
gameContent.appendChild(createEl('p', '', `${level.hint} (+${levelXp} XP/ด่าน)`));

const layout = createEl('div', 'weaver-layout');

const playBox = createEl('div', 'weaver-board-box');
playBox.appendChild(createEl('h4', '', `กระดานสานของคุณ (${gridSize}×${gridSize})`));
const playGrid = createEl('div', 'weaver-grid');
playGrid.style.gridTemplateColumns = `repeat(${gridSize}, ${gridSize === 6 ? 42 : 48}px)`;

const targetBox = createEl('div', 'weaver-board-box');
targetBox.appendChild(createEl('h4', '', 'ต้นแบบลวดลาย'));
const targetGrid = createEl('div', 'weaver-grid mini');
targetGrid.style.gridTemplateColumns = `repeat(${gridSize}, ${gridSize === 6 ? 22 : 26}px)`;

level.target.forEach(val => {
const cell = createEl('div', `weaver-cell${val ? ' weave-' + val : ''}`, '');
targetGrid.appendChild(cell);
});
targetBox.appendChild(targetGrid);

const matchMeter = createEl('p', 'game-message', 'ความตรงกับต้นแบบ: 0%');
matchMeter.style.color = '#245c4f';

let levelCleared = false;
function updateMatchMeter() {
let same = 0;
for (let i = 0; i < cellCount; i++) {
if (weaverBoard[i] === level.target[i]) same++;
}
const pct = Math.round((same / cellCount) * 100);
matchMeter.textContent = `ความตรงกับต้นแบบ: ${pct}%`;

if (same === cellCount && !levelCleared) {
levelCleared = true;
matchMeter.textContent = `🎉 สานลายสำเร็จ 100%! (+${levelXp} XP) กำลังไปด่านถัดไป...`;
matchMeter.style.color = '#3b8b42';
recordGameCompletion('weaver', weaverLevelIndex + 1, levelXp, false);
setTimeout(() => {
weaverLevelIndex++;
renderWeaver();
}, 750);
}
}

for (let i = 0; i < cellCount; i++) {
const cellBtn = createEl('button', 'weaver-cell', '');
cellBtn.type = 'button';
if (gridSize === 6) {
cellBtn.style.width = '42px';
cellBtn.style.height = '42px';
}
cellBtn.setAttribute('aria-label', `ช่องที่ ${i + 1}`);
cellBtn.onclick = () => {
if (levelCleared) return;
const nextVal = weaverBoard[i] === weaverSelectedBrush ? 0 : weaverSelectedBrush;
weaverBoard[i] = nextVal;
cellBtn.className = `weaver-cell${nextVal ? ' weave-' + nextVal : ''}`;
updateMatchMeter();
};
playGrid.appendChild(cellBtn);
}

playBox.appendChild(playGrid);

const infoCol = createEl('div', 'weaver-info');
infoCol.appendChild(targetBox);

const brushLabel = createEl('p', '', 'เลือกสีเส้นกระจูด:');
brushLabel.style.marginTop = '16px';
brushLabel.style.fontWeight = '600';
infoCol.appendChild(brushLabel);

const palette = createEl('div', 'weaver-palette');
const allBrushes = [
{ id: 1, label: '🌿 เขียวมรกต (Signature)' },
{ id: 2, label: '🧡 ดินเผาปักษ์ใต้ (Craft)' },
{ id: 0, label: '🌾 ยางลบ / สีธรรมชาติ' }
].filter(b => availableColors.includes(b.id));

allBrushes.forEach(b => {
const btn = createEl('button', `swatch-btn${weaverSelectedBrush === b.id ? ' active' : ''}`, b.label);
btn.type = 'button';
btn.onclick = () => {
weaverSelectedBrush = b.id;
palette.querySelectorAll('.swatch-btn').forEach(el => el.classList.remove('active'));
btn.classList.add('active');
};
palette.appendChild(btn);
});

const clearBtn = createEl('button', 'next-btn alt', 'ล้างกระดาน ↻');
clearBtn.type = 'button';
clearBtn.onclick = () => renderWeaver();

infoCol.append(palette, matchMeter, clearBtn);
layout.append(playBox, infoCol);
gameContent.appendChild(layout);
updateMatchMeter();
}

/* GAME 6: KRAJOOD CATCHER (ARCADE GAME WITH DIFFICULTY) */
function renderCatcher() {
stopActiveGameLoops();
const gameContent = document.getElementById('gameContent');
gameContent.replaceChildren();

const cfg = currentDifficulty === 'hard'
? { duration: 35, spawnEvery: 0.40, speedMult: 1.5, bugChance: 0.34, winScore: 150, xpDivisor: 2.5, minXp: 25 }
: currentDifficulty === 'medium'
? { duration: 30, spawnEvery: 0.56, speedMult: 1.15, bugChance: 0.25, winScore: 100, xpDivisor: 3, minXp: 15 }
: { duration: 30, spawnEvery: 0.80, speedMult: 0.82, bugChance: 0.16, winScore: 60, xpDivisor: 4, minXp: 10 };

setProgress(1, 1);

gameContent.appendChild(createEl('p', 'question', `เก็บเส้นกระจูดคุณภาพดีภายใน ${cfg.duration} วินาที! (${difficultyMeta[currentDifficulty].label})`));
gameContent.appendChild(createEl('p', '', 'หลบแมลง 🪲 เพื่อรักษาคอมโบ! ใช้เมาส์/นิ้วลากบนจอ หรือปุ่ม ← →'));

const hud = createEl('div', 'catcher-hud');
const scoreEl = createEl('span', '', 'คะแนน: 0');
const comboEl = createEl('span', '', 'คอมโบ: x1');
const timeEl = createEl('span', '', `เวลา: ${cfg.duration}s`);
hud.append(scoreEl, comboEl, timeEl);

const arena = createEl('div', 'catcher-arena');
const basket = createEl('div', 'catcher-basket', '🧺');
arena.appendChild(basket);

const controls = createEl('div', 'catcher-touch-controls');
const leftBtn = createEl('button', '', '⬅️ ซ้าย');
const rightBtn = createEl('button', '', 'ขวา ➡️');
leftBtn.type = 'button';
rightBtn.type = 'button';
controls.append(leftBtn, rightBtn);

gameContent.append(hud, arena, controls);

let basketX = 50;
let score = 0;
let combo = 1;
let timeLeft = cfg.duration;
let items = [];
let spawnAccumulator = 0;
let lastTimestamp = performance.now();
let holdDir = 0;

function updateBasketPos() {
basketX = Math.max(8, Math.min(92, basketX));
basket.style.left = basketX + '%';
}
updateBasketPos();

const goodItems = [
{ emoji: '🌿', points: 10, good: true, speed: 120 },
{ emoji: '🧶', points: 20, good: true, speed: 155 },
{ emoji: '🌸', points: 15, good: true, speed: 140 }
];
if (currentDifficulty === 'hard') {
goodItems.push({ emoji: '👑', points: 35, good: true, speed: 185 });
}
const badItems = [
{ emoji: '🪲', points: -15, good: false, speed: 150 },
{ emoji: '🕷️', points: -25, good: false, speed: 170 }
];

function spawnItem() {
const isBad = Math.random() < cfg.bugChance;
const pool = isBad ? (currentDifficulty === 'easy' ? [badItems[0]] : badItems) : goodItems;
const tpl = pool[Math.floor(Math.random() * pool.length)];
const el = createEl('div', 'catcher-item', tpl.emoji);
const x = 8 + Math.random() * 84;
el.style.left = x + '%';
el.style.top = '-20px';
arena.appendChild(el);
items.push({
el,
x,
y: -20,
points: tpl.points,
good: tpl.good,
speed: (tpl.speed + Math.random() * 45) * cfg.speedMult
});
}

arena.addEventListener('pointermove', e => {
const rect = arena.getBoundingClientRect();
if (!rect.width) return;
basketX = ((e.clientX - rect.left) / rect.width) * 100;
updateBasketPos();
});

leftBtn.addEventListener('pointerdown', () => { holdDir = -1; });
rightBtn.addEventListener('pointerdown', () => { holdDir = 1; });
window.addEventListener('pointerup', () => { holdDir = 0; });

catcherKeyHandler = e => {
if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
basketX -= 7;
updateBasketPos();
} else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
basketX += 7;
updateBasketPos();
}
};
window.addEventListener('keydown', catcherKeyHandler);

function endCatcher() {
stopActiveGameLoops();
const xp = Math.max(cfg.minXp, Math.round(score / cfg.xpDivisor));
const won = score >= cfg.winScore;
recordGameCompletion('catcher', score, xp, won);
showResult(
'หมดเวลา!',
won ? '🌿' : '🧺',
won ? 'มือไวสุดยอด! คัดเกรดเส้นกระจูดได้เพียบเลย' : `ลองเก็บคอมโบต่อเนื่องให้ถึง ${cfg.winScore}+ คะแนนเพื่อพิชิตด่านนี้`,
`คะแนนรวม ${score} คะแนน`,
xp
);
}

function tick(now) {
const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
lastTimestamp = now;

if (holdDir !== 0) {
basketX += holdDir * 95 * dt;
updateBasketPos();
}

timeLeft -= dt;
if (timeLeft <= 0) {
timeEl.textContent = 'เวลา: 0s';
setProgress(0, cfg.duration);
endCatcher();
return;
}

timeEl.textContent = `เวลา: ${Math.ceil(timeLeft)}s`;
setProgress(timeLeft, cfg.duration);

spawnAccumulator += dt;
if (spawnAccumulator >= cfg.spawnEvery) {
spawnAccumulator = 0;
spawnItem();
}

const arenaHeight = arena.clientHeight || 310;
const catchTop = arenaHeight - 54;
const catchBottom = arenaHeight - 6;

for (let i = items.length - 1; i >= 0; i--) {
const it = items[i];
it.y += it.speed * dt;
it.el.style.top = it.y + 'px';

const hitY = it.y >= catchTop && it.y <= catchBottom;
const hitX = Math.abs(it.x - basketX) <= 11;

if (hitY && hitX) {
if (it.good) {
score += it.points * combo;
combo = Math.min(4, combo + 1);
if (typeof playTone === 'function') playTone(520 + combo * 90, 0.06);
} else {
score = Math.max(0, score + it.points);
combo = 1;
if (typeof playTone === 'function') playTone(200, 0.12, 'sawtooth');
}
scoreEl.textContent = `คะแนน: ${score}`;
comboEl.textContent = `คอมโบ: x${combo}`;
it.el.remove();
items.splice(i, 1);
} else if (it.y > arenaHeight + 25) {
it.el.remove();
items.splice(i, 1);
}
}

catcherRafId = requestAnimationFrame(tick);
}

catcherRafId = requestAnimationFrame(tick);
}
