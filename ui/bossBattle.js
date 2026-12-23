// ボス戦専用コマンドバトル（縦画面モーダル）
// フィールド戦闘（systems/battle.js のオート戦闘）はそのまま残し、
// エリアボス戦だけをこのモジュールで進行する。
// ダメージ計算は battle() と同じ補正（タイプ相性・体格・地形・親密度・
// つがい連携・世代軽減・特性）を流用する。

import { getSizeDamageMultiplier, getDodgeChance} from "../systems/battle.js";
import { getDinoType, getTypeMatchupMultiplier, getTerrainMultiplier, getTypePassive, getFoodLabelsForType} from "../data/types.js";
import { getTraitData} from "../data/traits.js";
import { getFacilityBonuses} from "../data/facilities.js";
import { getActiveFacility} from "../systems/stats.js";
import { DINO_SPECIES} from "../data/dinos.js";

const BOSS_IMAGES = {
boss_1: new URL("../assets/pixel_boss_1.webp", import.meta.url).href,
boss_2: new URL("../assets/pixel_boss_2.webp", import.meta.url).href,
boss_3: new URL("../assets/pixel_boss_3.webp", import.meta.url).href,
boss_4: new URL("../assets/pixel_boss_4.webp", import.meta.url).href,
boss_5: new URL("../assets/pixel_boss_5.webp", import.meta.url).href,
boss_6: new URL("../assets/pixel_boss_6.webp", import.meta.url).href
};

// タイプ別スキル／必殺技（全種族共通）
const TYPE_SKILLS = {
carnivore: { skill: "噛み砕き", skillIcon: "🍖", ult: "メテオバイト"},
herbivore: { skill: "大地の踏みつけ", skillIcon: "🌿", ult: "ガイアスタンプ"},
pterosaur: { skill: "急降下", skillIcon: "🦅", ult: "スカイダイブ"},
marine: { skill: "大波", skillIcon: "🌊", ult: "深淵の渦"}
};

const FOOD_HEAL = { raw: 0.2, good: 0.5, premium: 1.0};
const MAX_ITEM_USES = 3;
const SKILL_MULT = 1.7;
const SKILL_COOLDOWN = 3;
const ULT_MULT = 2.8;
const BOSS_ULT_MULT = 2.4;
const GUARD_REDUCTION = 0.7; // ぼうぎょで70%軽減

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (min, max) => min + Math.random() * (max - min);

function getDinoSize(dino) {
if (dino.size) return dino.size;
const species = DINO_SPECIES.find((d) => d.id === dino.speciesId);
return species? species.size: "normal";
}

const SIZE_RANK = { small: 1, normal: 2, large: 3, giant: 4};

// 戻り値: { win, playerHp}。player.currentHp の更新と報酬処理は呼び出し側で行う。
// どうぐ使用分は game.foods から直接減算する。
export function playBossBattle({ game, player, playerStats, boss, isSeaArea = false, partnerBonusRate = 0, isCritical = false, addLog = () => {}}) {

// ---- battle() と同じ補正で攻撃力を算出 ----
const pType = getDinoType(player.speciesId, player.name);
const eType = getDinoType(boss.speciesId?? boss.id, boss.name);
const pMatchup = getTypeMatchupMultiplier(pType.id, eType.id);
const eMatchup = getTypeMatchupMultiplier(eType.id, pType.id);
const pTerrain = getTerrainMultiplier(pType.id, isSeaArea);
const eTerrain = Math.min(1.0, getTerrainMultiplier(eType.id, isSeaArea));

const trait = getTraitData(player.trait);
const typePassive = getTypePassive(pType.id);
const playerDodgeBonus = (trait.effect.dodgeBonus?? 0) + (typePassive.dodgeBonus?? 0);
const damageTakenMult = trait.effect.damageTakenMult?? 1.0;
const regenRate = trait.effect.regenRate?? 0;
const reflectRate = trait.effect.reflectRate?? 0;
const damageReduction = trait.effect.damageReduction?? 0;

const playerSize = getDinoSize(player);
const enemySize = getDinoSize(boss);
const pRank = SIZE_RANK[playerSize]?? 2;
const eRank = SIZE_RANK[enemySize]?? 2;
const playerSizeDodge = Math.max(0, (eRank - pRank) * 0.05);
const enemySizeDodge = Math.max(0, (pRank - eRank) * 0.05);

const affectionMult = 1 + Math.min(100, player.affection?? 0) * 0.002;
let playerAtk = Math.max(1, Math.floor(
playerStats.atk * getSizeDamageMultiplier(playerSize, enemySize) * pMatchup * pTerrain * affectionMult * (1 + partnerBonusRate)
));
if (isCritical) playerAtk = Math.max(1, Math.floor(playerAtk * 0.7));

let enemyAtk = Math.max(1, Math.floor(
boss.baseAtk * getSizeDamageMultiplier(enemySize, playerSize) * eMatchup * eTerrain * (1 - damageReduction)
));
const monDefReduction = getFacilityBonuses(getActiveFacility()).monumentDefReduction?? 0;
if (monDefReduction > 0) enemyAtk = Math.max(1, Math.floor(enemyAtk * (1 - monDefReduction)));
const genDefReduction = Math.min(0.75, (player.generation?? 0) * 0.02);
enemyAtk = Math.max(1, Math.floor(enemyAtk * (1 - genDefReduction)));

const playerSpd = playerStats.spd * pTerrain;
const enemySpd = boss.baseSpd * eTerrain;

// 素早さ優位の追撃（battle() と同じ段階）
const spdRatio = enemySpd > 0? playerSpd / enemySpd: 1;
const followUpRate = spdRatio >= 8? 0.85: spdRatio >= 5.5? 0.6: spdRatio >= 3? 0.35: spdRatio >= 1.5? 0.2: 0;

const skills = TYPE_SKILLS[pType.id]?? TYPE_SKILLS.carnivore;
const foodLabels = getFoodLabelsForType(pType.id);

// ---- 状態 ----
let playerHp = Number(player.currentHp);
if (Number.isNaN(playerHp)) playerHp = playerStats.hp;
const playerMaxHp = Math.floor(playerStats.hp);
let bossHp = boss.baseHp;
const bossMaxHp = boss.baseHp;
let gauge = 0;
let turn = 0;
let skillCd = 0;
let itemLeft = MAX_ITEM_USES;
let charging = false;
let chargeDmg = 0;
let endureUsed = false;
let busy = false;
let actRef = null;
const breakThreshold = Math.max(1, Math.floor(bossMaxHp * 0.12));

// ---- DOM ----
const overlay = document.createElement("div");
overlay.className = "bb-overlay";
overlay.innerHTML = `
<div class="bb-phone">
<div class="bb-stage">
<img class="bb-bossimg" alt="">
<div class="bb-vignette"></div>
<div class="bb-bossname"></div>
<div class="bb-bbar"><i></i></div><div class="bb-bhpnum"></div>
<div class="bb-warn">⚠️ 力を溜めている…！<small>大ダメージを与えるとブレイクできる！</small></div>
<canvas class="bb-fx" width="360" height="430"></canvas>
<div class="bb-flash"></div>
<div class="bb-cutin"><div class="band"></div></div>
</div>
<div class="bb-panel">
<div class="bb-prow"><span class="bb-pname"></span><div class="bb-pbar"><i></i></div><span class="bb-phpnum"></span></div>
<div class="bb-gauge"><i></i></div>
<div class="bb-logrow"><div class="bb-log"></div><button class="bb-logbtn" title="戦闘ログ">📜</button></div>
<div class="bb-grid">
<button class="bb-atk">⚔️ たたかう</button>
<button class="bb-skill"></button>
<button class="bb-guard">🛡️ ぼうぎょ</button>
<button class="bb-item">🎒 どうぐ</button>
<button class="bb-ult"></button>
</div>
</div>
<div class="bb-popup bb-logpopup">
<div class="bb-popcard">
<h5>📜 戦闘ログ</h5>
<div class="bb-loglist"></div>
<button class="bb-close bb-logclose">とじる</button>
</div>
</div>
<div class="bb-popup bb-itempopup">
<div class="bb-popcard">
<h5>🎒 どうぐ</h5>
<p class="bb-itemnote"></p>
<div class="bb-foods"></div>
<button class="bb-close bb-itemclose">とじる</button>
</div>
</div>
</div>`;
document.body.appendChild(overlay);

const $ = (sel) => overlay.querySelector(sel);
const stage = $(".bb-stage");
const bossImg = $(".bb-bossimg");
bossImg.src = BOSS_IMAGES[boss.id]?? "";
$(".bb-bossname").innerHTML = `${boss.name}<small>BOSS Lv.${boss.huntLevel}</small>`;
$(".bb-pname").innerHTML = `${player.name}<small>Lv.${player.level}</small>`;
$(".bb-skill").textContent = `${skills.skillIcon} ${skills.skill}`;
$(".bb-ult").textContent = `💜 必殺技：${skills.ult}`;
$(".bb-cutin .band").textContent = `必殺！${skills.ult}！`;

const battleLog = [];
const pushBattleLog = (text) => {
if (text && battleLog[battleLog.length - 1] !== text) battleLog.push(text);
};
const gameAddLog = addLog;
addLog = (text) => { pushBattleLog(text); gameAddLog(text); };
const logEl = $(".bb-log");
const setLog = (text) => { logEl.textContent = text; pushBattleLog(text); };

function refresh() {
$(".bb-bbar i").style.width = `${Math.max(0, (bossHp / bossMaxHp) * 100)}%`;
$(".bb-bhpnum").textContent = `HP ${Math.max(0, Math.floor(bossHp))} / ${bossMaxHp}`;
const pbar = $(".bb-pbar");
pbar.firstElementChild.style.width = `${Math.max(0, (playerHp / playerMaxHp) * 100)}%`;
pbar.classList.toggle("low", playerHp < playerMaxHp * 0.3);
$(".bb-phpnum").textContent = `HP ${Math.max(0, Math.floor(playerHp))} / ${playerMaxHp}`;
$(".bb-gauge i").style.width = `${gauge}%`;
$(".bb-ult").disabled = gauge < 100 || busy;
const skillBtn = $(".bb-skill");
skillBtn.disabled = skillCd > 0 || busy;
skillBtn.textContent = skillCd > 0
? `${skills.skillIcon} ${skills.skill}（あと${skillCd}）`
: `${skills.skillIcon} ${skills.skill}`;
$(".bb-item").disabled = itemLeft <= 0 || busy;
$(".bb-atk").disabled = busy;
$(".bb-guard").disabled = busy;
$(".bb-itemnote").textContent = `使うと1ターン消費（残り${itemLeft}回）`;
renderFoods();
}

function renderFoods() {
const wrap = $(".bb-foods");
wrap.innerHTML = "";
for (const key of ["raw", "good", "premium"]) {
const label = foodLabels[key];
const count = game.foods?.[key]?? 0;
const btn = document.createElement("button");
btn.className = "bb-food";
btn.disabled = count <= 0;
btn.innerHTML = `${label.icon} ${label.name}<small>HP${Math.round(FOOD_HEAL[key] * 100)}%回復・所持${count}</small>`;
btn.onclick = () => {
$(".bb-itempopup").classList.remove("on");
actRef && actRef("item", key);
};
wrap.appendChild(btn);
}
}

function dmgNum(text, cls = "") {
const d = document.createElement("div");
d.className = `bb-dmg ${cls}`;
d.textContent = text;
d.style.left = `${110 + Math.random() * 80}px`;
d.style.top = "150px";
stage.appendChild(d);
setTimeout(() => d.remove(), 880);
}

// パーティクル
const ctx = $(".bb-fx").getContext("2d");
let parts = [];
let rafId = 0;
function burst(x, y, colors, n, spd) {
for (let i = 0; i < n; i++) {
const a = Math.random() * Math.PI * 2;
const s = (Math.random() * 0.8 + 0.3) * spd;
parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2.4, life: 1, c: colors[i % colors.length], r: Math.random() * 5 + 2});
}
}
(function loop() {
ctx.clearRect(0, 0, 360, 430);
parts = parts.filter((p) => p.life > 0);
for (const p of parts) {
p.x += p.vx; p.y += p.vy; p.vy += 0.3; p.life -= 0.03;
ctx.globalAlpha = Math.max(p.life, 0);
ctx.fillStyle = p.c;
ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
}
ctx.globalAlpha = 1;
rafId = requestAnimationFrame(loop);
})();

function shakeFlash() {
stage.classList.remove("shake"); void stage.offsetWidth; stage.classList.add("shake");
const flash = $(".bb-flash");
flash.classList.remove("on"); void flash.offsetWidth; flash.classList.add("on");
}

async function hitBoss(amount, crit, colors, big = false) {
bossImg.classList.add("hitflash");
stage.classList.remove("shake"); void stage.offsetWidth; stage.classList.add("shake");
burst(180, 240, colors, big? 80: 38, big? 7.5: 4.8);
dmgNum(`${crit? "CRITICAL ": ""}${amount}`, crit? "crit": "");
if (charging) chargeDmg += amount;
await wait(big? 450: 320);
bossImg.classList.remove("hitflash");
}

// プレイヤーの攻撃1回分（回避・会心・追撃込み）。与えた合計ダメージを返す。
async function playerAttack(mult, colors, big = false, canCrit = true) {
if (Math.random() < getDodgeChance(enemySpd, playerSpd, 0, enemySizeDodge)) {
dmgNum("MISS", "miss");
setLog(`${boss.name} は素早く攻撃を回避した！`);
await wait(520);
return 0;
}
const crit = canCrit && Math.random() < 0.15;
let dmg = Math.max(1, Math.floor(playerAtk * mult * rand(0.9, 1.1) * (crit? 1.6: 1)));
bossHp -= dmg;
await hitBoss(dmg, crit, colors, big);
let total = dmg;
if (followUpRate > 0 && bossHp > 0) {
const bonus = Math.max(1, Math.floor(dmg * followUpRate));
bossHp -= bonus;
total += bonus;
await wait(180);
dmgNum(`追撃 ${bonus}`);
if (charging) chargeDmg += bonus;
addLog(`⚡ 追撃でさらに ${bonus}ダメージ！`);
await wait(320);
}
refresh();
return total;
}

async function bossTurn(guarded) {
if (bossHp <= 0) return;
await wait(430);

if (charging) {
charging = false;
bossImg.classList.remove("charge");
$(".bb-warn").classList.remove("on");
if (chargeDmg >= breakThreshold) {
setLog("ブレイク！ ボスの必殺技を止めた！");
addLog(`💥 ブレイク！ ${boss.name} の必殺技を止めた！`);
burst(180, 210, ["#ffe14d", "#fff", "#4dc3ff"], 60, 6);
gauge = Math.min(100, gauge + 20);
await wait(700);
} else {
shakeFlash();
burst(180, 340, ["#ff5a3c", "#ffe14d", "#fff"], 70, 7);
let dmg = Math.max(1, Math.floor(enemyAtk * BOSS_ULT_MULT * rand(0.9, 1.1) * damageTakenMult));
if (guarded) {
dmg = Math.max(1, Math.floor(dmg * (1 - GUARD_REDUCTION)));
setLog(`ボスの必殺技！ ぼうぎょで ${dmg} ダメージに抑えた！`);
gauge = Math.min(100, gauge + 30);
} else {
setLog(`ボスの必殺技が直撃！ ${dmg} ダメージ！`);
gauge = Math.min(100, gauge + 15);
}
addLog(`🔥 ${boss.name} の必殺技！ ${player.name} に ${dmg}ダメージ`);
playerHp -= dmg;
await afterPlayerDamaged(dmg);
}
chargeDmg = 0;
} else if (turn % 3 === 2) {
charging = true;
chargeDmg = 0;
bossImg.classList.add("charge");
$(".bb-warn").classList.add("on");
setLog(`${boss.name} は力を溜めている…！ ${breakThreshold}以上与えればブレイク！`);
addLog(`⚠️ ${boss.name} は力を溜めている…！`);
await wait(650);
} else {
if (Math.random() < getDodgeChance(playerSpd, enemySpd, playerDodgeBonus, playerSizeDodge)) {
setLog(`${player.name} は素早く攻撃を回避した！`);
addLog(`💨 ${player.name} は素早く攻撃を回避した！`);
gauge = Math.min(100, gauge + 10);
await wait(520);
} else {
let dmg = Math.max(1, Math.floor(enemyAtk * rand(0.9, 1.1) * damageTakenMult));
if (guarded) {
dmg = Math.max(1, Math.floor(dmg * (1 - GUARD_REDUCTION)));
setLog(`ぼうぎょで ${dmg} ダメージに抑えた`);
gauge = Math.min(100, gauge + 20);
} else {
setLog(`ボスの攻撃！ ${dmg} ダメージ`);
}
addLog(`💥 ${boss.name} の攻撃！ ${player.name} に ${dmg}ダメージ`);
playerHp -= dmg;
await afterPlayerDamaged(dmg);
}
}

// 特性「再生」
if (playerHp > 0 && bossHp > 0 && regenRate > 0 && playerHp < playerMaxHp) {
const heal = Math.max(1, Math.floor(playerMaxHp * regenRate));
playerHp = Math.min(playerMaxHp, playerHp + heal);
addLog(`💚 特性でHPが ${heal} 回復した！`);
}
refresh();
}

// 被ダメージ後の反射・不屈チェック
async function afterPlayerDamaged(takenDmg) {
refresh();
if (takenDmg > 0 && reflectRate > 0 && bossHp > 0) {
const reflectDmg = Math.max(1, Math.floor(takenDmg * reflectRate));
bossHp -= reflectDmg;
addLog(`🦔 特性で ${reflectDmg} の反射ダメージを与えた！`);
dmgNum(`反射 ${reflectDmg}`);
if (charging) chargeDmg += reflectDmg;
refresh();
await wait(420);
}
if (playerHp <= 0 && trait.effect.endure &&!endureUsed) {
playerHp = Math.max(1, Math.floor(playerMaxHp * 0.3));
endureUsed = true;
setLog(`❤️‍🔥 ${player.name} は特性で踏みとどまった！`);
addLog(`❤️‍🔥 ${player.name} は特性で踏みとどまり、HPを ${Math.floor(playerHp)}（30%）まで回復した！`);
refresh();
await wait(650);
}
}

return new Promise((resolve) => {
async function finish(win) {
await wait(900);
cancelAnimationFrame(rafId);
overlay.remove();
resolve({ win, playerHp: Math.max(0, Math.floor(playerHp))});
}

actRef = act;
async function act(kind, foodKey = null) {
try { await actInner(kind, foodKey); } catch (err) {
console.error("boss battle error", err);
busy = false;
setLog("エラーが発生したため操作を戻したよ");
refresh();
}
}
async function actInner(kind, foodKey = null) {
if (busy) return;
busy = true;
turn++;
let guarded = false;
refresh();

if (kind === "guard") {
guarded = true;
setLog("身構えた！");
await wait(420);
} else if (kind === "item") {
itemLeft--;
game.foods[foodKey] = Math.max(0, (game.foods[foodKey]?? 0) - 1);
const before = playerHp;
playerHp = Math.min(playerMaxHp, playerHp + Math.floor(playerMaxHp * FOOD_HEAL[foodKey]));
const healed = Math.floor(playerHp - before);
dmgNum(`+${healed}`, "heal");
burst(180, 350, ["#37e05a", "#b6ffb6", "#fff"], 36, 4);
setLog(`${foodLabels[foodKey].name}を食べた！ HPが ${healed} 回復`);
addLog(`🎒 ${player.name} は${foodLabels[foodKey].name}を食べ、HPが ${healed} 回復した`);
await wait(600);
} else if (kind === "ult") {
gauge = 0;
$(".bb-cutin").classList.add("on");
await wait(850);
$(".bb-cutin").classList.remove("on");
shakeFlash();
const total = await playerAttack(ULT_MULT, ["#ffe14d", "#ff5a3c", "#c44dff", "#fff"], true, false);
if (total > 0) {
setLog(`必殺技「${skills.ult}」が炸裂！ ${total} ダメージ！`);
addLog(`💜 ${player.name} の必殺技「${skills.ult}」！ ${total}ダメージ`);
}
} else if (kind === "skill") {
skillCd = SKILL_COOLDOWN;
const total = await playerAttack(SKILL_MULT, ["#ff9a3c", "#ff5a3c", "#ffe14d"], true);
gauge = Math.min(100, gauge + 30);
if (total > 0) {
setLog(`${skills.skill}！ ${total} ダメージ！`);
addLog(`✨ ${player.name} の「${skills.skill}」！ ${total}ダメージ`);
}
} else {
const total = await playerAttack(1, ["#fff", "#ffd94d", "#8fd07a"]);
gauge = Math.min(100, gauge + 25);
if (total > 0) {
setLog(`通常攻撃！ ${total} ダメージ`);
addLog(`💥 ${player.name} の攻撃！ ${total}ダメージ`);
}
}

refresh();
if (skillCd > 0 && kind!== "skill") skillCd--;

if (bossHp <= 0) {
setLog(`👑 ${boss.name} を打ち倒した！`);
burst(180, 220, ["#ffe14d", "#37e05a", "#ff5ad2", "#4dc3ff"], 100, 6.5);
refresh();
await finish(true);
return;
}

await bossTurn(guarded);

if (bossHp <= 0) {
setLog(`👑 ${boss.name} を打ち倒した！`);
refresh();
await finish(true);
return;
}
if (playerHp <= 0) {
setLog(`💀 ${player.name} は力尽きた…`);
refresh();
await finish(false);
return;
}

busy = false;
refresh();
}

$(".bb-atk").addEventListener("click", () => act("atk"));
$(".bb-skill").addEventListener("click", () => act("skill"));
$(".bb-guard").addEventListener("click", () => act("guard"));
$(".bb-ult").addEventListener("click", () => act("ult"));
$(".bb-item").addEventListener("click", () => { if (!busy) $(".bb-itempopup").classList.add("on"); });
$(".bb-itemclose").addEventListener("click", () => $(".bb-itempopup").classList.remove("on"));
$(".bb-logbtn").addEventListener("click", () => {
const list = $(".bb-loglist");
list.innerHTML = "";
for (const line of battleLog) {
const row = document.createElement("div");
row.textContent = line;
list.appendChild(row);
}
$(".bb-logpopup").classList.add("on");
list.scrollTop = list.scrollHeight;
});
$(".bb-logclose").addEventListener("click", () => $(".bb-logpopup").classList.remove("on"));

const matchupNote = pMatchup > 1
? `🔥 タイプ有利！（攻撃1.3倍 ＆ 被ダメ40%軽減）`
: pMatchup < 1
? `💧 タイプ不利…（攻撃0.6倍 ＆ 被ダメ1.3倍）`
: "";
setLog(`${boss.name} が現れた！ ${matchupNote}`);
if (matchupNote) addLog(matchupNote);
refresh();
});
}
