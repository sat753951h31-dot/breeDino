import { renderDinoAvatar } from "./dinoVisual.js";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 2.5Dステージ用のレイヤーCSS（多層背景・霧・視差）
let styleInjected = false;
function injectStyle() {
  if (styleInjected) return;
  styleInjected = true;
  const style = document.createElement("style");
  style.textContent = `
.battle-stage{height:168px;border-radius:14px}
.battle-stage.area-bg-1{background:linear-gradient(180deg,#8fd4f7 0%,#cdeffd 55%,#eaf9ff 100%)}
.battle-stage.area-bg-2{background:linear-gradient(180deg,#9fd8a8 0%,#cdeecf 55%,#eefbe9 100%)}
.battle-stage.area-bg-3{background:linear-gradient(180deg,#ffb08a 0%,#ffd2b0 55%,#fff0dd 100%)}
.battle-stage.area-bg-4{background:linear-gradient(180deg,#3d3a55 0%,#5a5578 55%,#7d76a0 100%)}
.battle-stage.area-bg-5{background:linear-gradient(180deg,#fff3c4 0%,#fff8dd 55%,#ffffff 100%)}
.battle-stage.area-bg-6{background:linear-gradient(180deg,#063a5e 0%,#0a527a 55%,#0e6b8f 100%)}
.battle-stage.area-bg-1 .stage-ground{background-color:#5da854}
.battle-stage.area-bg-2 .stage-ground{background-color:#2e7d32}
.battle-stage.area-bg-3 .stage-ground{background-color:#6d4c41}
.battle-stage.area-bg-4 .stage-ground{background-color:#546e7a}
.battle-stage.area-bg-5 .stage-ground{background-color:#7b1fa2}
.battle-stage.area-bg-6 .stage-ground{background-color:#006978}
.battle-stage.is-walking .stage-ground{animation:none}
.battle-stage .stage-ground{height:34px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.10) 0 26px,rgba(0,0,0,.05) 26px 52px),linear-gradient(180deg,rgba(0,0,0,.10),rgba(0,0,0,.30))}
.battle-stage .stage-cloud{position:absolute;width:74px;height:20px;border-radius:999px;background:rgba(255,255,255,.75)}
.battle-stage .stage-cloud.c1{top:16px;left:12%}
.battle-stage .stage-cloud.c2{top:36px;left:58%;transform:scale(.7);opacity:.8}
.battle-stage .stage-namechip{position:absolute;top:38px;z-index:5;background:rgba(0,0,0,.55);color:#fff;font-size:11px;font-weight:800;padding:2px 9px;border-radius:999px;white-space:nowrap;pointer-events:none}
.battle-stage .stage-namechip.is-player{left:12%}
.battle-stage .stage-namechip.is-enemy{right:12%}
.battle-stage .stage-slash{position:absolute;top:44px;width:74px;height:74px;z-index:7;pointer-events:none;opacity:0}
.battle-stage .stage-slash.show{opacity:1;animation:stage-slash-pop .32s ease-out forwards}
.battle-stage .stage-slash::before,.battle-stage .stage-slash::after{content:"";position:absolute;left:50%;top:0;width:5px;height:100%;border-radius:999px;background:linear-gradient(180deg,transparent,#fff,#ffe14d,transparent);box-shadow:0 0 12px rgba(255,225,77,.9)}
.battle-stage .stage-slash::before{transform:translateX(-50%) rotate(38deg)}
.battle-stage .stage-slash::after{transform:translateX(-50%) rotate(-38deg)}
@keyframes stage-slash-pop{0%{transform:scale(.4) rotate(-14deg);opacity:0}35%{opacity:1}100%{transform:scale(1.25) rotate(10deg);opacity:0}}
.battle-stage .stage-particle{position:absolute;width:7px;height:7px;border-radius:50%;z-index:7;pointer-events:none;animation:stage-particle-fly .55s ease-out forwards}
@keyframes stage-particle-fly{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.3);opacity:0}}
.battle-stage .stage-vignette{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.18),transparent 30%,transparent 74%,rgba(0,0,0,.28));pointer-events:none;z-index:2}
.battle-stage .stage-layer{position:absolute;inset:0;pointer-events:none;will-change:transform}
.battle-stage .stage-sun{position:absolute;top:10px;right:26px;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle,#fffbe8,#f3df8e);box-shadow:0 0 24px 8px rgba(255,246,190,.55)}
.battle-stage .stage-mtn{position:absolute;bottom:34px;left:-12%;width:124%;height:74px;background:linear-gradient(180deg,rgba(74,95,138,.75),rgba(51,65,94,.85));clip-path:polygon(0 100%,12% 45%,24% 78%,38% 30%,52% 72%,66% 38%,80% 75%,92% 48%,100% 100%)}
.battle-stage .stage-mtn-near{bottom:26px;background:linear-gradient(180deg,rgba(47,74,52,.8),rgba(30,51,34,.9));clip-path:polygon(0 100%,16% 55%,30% 84%,46% 42%,62% 80%,78% 50%,100% 88%,100% 100%)}
.battle-stage .stage-skyfx{position:absolute;inset:0;pointer-events:none;z-index:1}
.battle-stage .stage-skyfx svg{width:100%;height:100%;display:block}
.battle-stage .stage-scene{position:absolute;bottom:24px;left:0;width:100%;height:92px;pointer-events:none}
.battle-stage .stage-scene svg{width:100%;height:100%;display:block}
.battle-stage .stage-fog{position:absolute;bottom:8px;left:-20%;width:140%;height:38px;background:radial-gradient(ellipse,rgba(255,255,255,.30),transparent 70%);}
.battle-stage .stage-actor{bottom:14px;width:104px;z-index:4}
.battle-stage .stage-actor .dino-avatar-box{overflow:visible;height:auto}
.battle-stage .stage-actor .dino-svg{width:96px;height:67px;overflow:visible;filter:drop-shadow(0 8px 6px rgba(0,0,0,.35))}
.battle-stage .stage-banner{z-index:6}
.battle-stage .stage-damage{z-index:7}
`;
  document.head.appendChild(style);
}

// エリア別の空・山の色味（area-bg-N の背景グラデーションに重ねる）
const AREA_THEMES = {
  1: { sun: "radial-gradient(circle,#fffbe8,#f3df8e)", far: "linear-gradient(180deg,rgba(148,190,205,.55),rgba(120,168,185,.7))", near: "linear-gradient(180deg,rgba(96,160,84,.85),rgba(64,122,54,.95))" },
  2: { sun: "radial-gradient(circle,#f4ffe8,#b9e39a)", far: "linear-gradient(180deg,rgba(90,150,110,.6),rgba(60,120,85,.75))", near: "linear-gradient(180deg,rgba(38,92,52,.9),rgba(24,64,36,.95))" },
  3: { sun: "radial-gradient(circle,#ffe9c9,#ff9a3c)", far: "linear-gradient(180deg,rgba(190,120,90,.6),rgba(160,90,65,.75))", near: "linear-gradient(180deg,rgba(110,58,44,.9),rgba(70,34,28,.95))" },
  4: { sun: "radial-gradient(circle,#f3eaff,#b39ddb)", far: "linear-gradient(180deg,rgba(150,145,190,.55),rgba(120,115,165,.7))", near: "linear-gradient(180deg,rgba(74,70,110,.9),rgba(46,44,74,.95))" },
  5: { sun: "radial-gradient(circle,#ffffff,#ffe082)", far: "linear-gradient(180deg,rgba(190,160,230,.5),rgba(160,130,215,.65))", near: "linear-gradient(180deg,rgba(106,27,154,.75),rgba(49,27,146,.9))" },
  6: { sun: "radial-gradient(circle,#e0f7ff,#4dd0e1)", far: "linear-gradient(180deg,rgba(110,190,205,.55),rgba(80,160,180,.7))", near: "linear-gradient(180deg,rgba(0,90,110,.9),rgba(0,55,70,.95))" }
};

function applyTheme(stage, areaLevel) {
  const theme = AREA_THEMES[areaLevel] ?? AREA_THEMES[1];
  const sun = stage.querySelector(".stage-sun");
  if (sun) sun.style.background = theme.sun;
  const scene = stage.querySelector(".stage-scene");
  if (scene) scene.innerHTML = sceneSvg(areaLevel);
  const skyfx = stage.querySelector(".stage-skyfx");
  if (skyfx) skyfx.innerHTML = skyFxSvg(areaLevel);
  const showSunClouds = areaLevel !== 4 && areaLevel !== 6;
  stage.querySelectorAll(".stage-sun,.stage-cloud").forEach((el) => {
    el.style.display = showSunClouds ? "" : "none";
  });
}

const SCENE_COLORS = {
  1: ["#9fc6d4", "#5f9e54"],
  2: ["#6fae86", "#27663c"],
  3: ["#c98a68", "#7a4632"],
  4: ["#a79cc4", "#5d5680"],
  5: ["#c4a8e6", "#7e3fb8"],
  6: ["#6fc3d4", "#0b6e80"]
};

function sceneSvg(areaLevel) {
  const [far, near] = SCENE_COLORS[areaLevel] ?? SCENE_COLORS[1];
  const wrap = (inner) => `<svg viewBox="0 0 400 92" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;
  const tree = (x, y, r, color) => `<g fill="${color}"><rect x="${x - 2}" y="${y}" width="4" height="${92 - y}"/><circle cx="${x}" cy="${y - r * 0.4}" r="${r}"/><circle cx="${x - r * 0.7}" cy="${y}" r="${r * 0.7}"/><circle cx="${x + r * 0.7}" cy="${y}" r="${r * 0.7}"/></g>`;
  const pine = (x, h, color) => `<path fill="${color}" d="M${x} ${92 - h} L${x + h * 0.32} ${92 - h * 0.45} L${x + h * 0.18} ${92 - h * 0.45} L${x + h * 0.38} 92 L${x - h * 0.38} 92 L${x - h * 0.18} ${92 - h * 0.45} L${x - h * 0.32} ${92 - h * 0.45} Z"/>`;
  switch (areaLevel) {
    case 2: // 密林: 木々の森
      return wrap(`<path fill="${far}" d="M0 92 L0 58 Q60 34 120 52 Q190 30 260 50 Q330 32 400 54 L400 92 Z"/>`
        + [30, 90, 160, 235, 310, 375].map((x) => tree(x, 62, 17, far)).join("")
        + [58, 128, 200, 275, 345].map((x) => tree(x, 72, 20, near)).join(""));
    case 3: // 峡谷と火山
      return wrap(`<path fill="${far}" d="M0 92 L0 62 L52 62 L66 44 L128 44 L142 62 L210 62 L238 18 L266 62 L330 62 L344 48 L400 48 L400 92 Z"/>`
        + `<path fill="${near}" d="M0 92 L0 74 L70 74 L86 58 L150 58 L166 74 L252 74 L268 60 L400 60 L400 92 Z"/>`
        + `<path fill="#ff7a2f" opacity=".85" d="M232 30 L238 18 L244 30 L241 44 L235 44 Z"/>`);
    case 4: // 神殿の遺跡
      return wrap(`<path fill="${far}" d="M0 92 L0 70 L400 70 L400 92 Z"/>`
        + [46, 96, 146, 246, 296, 346].map((x) => `<rect x="${x}" y="34" width="12" height="58" fill="${far}"/>`).join("")
        + `<path fill="${far}" d="M30 34 L200 12 L370 34 L370 42 L30 42 Z"/>`
        + [70, 196, 322].map((x) => `<rect x="${x}" y="48" width="14" height="44" fill="${near}"/>`).join("")
        + `<rect x="56" y="40" width="288" height="9" fill="${near}"/>`);
    case 5: // 天界: 浮島
      return wrap([[70, 30, 52], [200, 18, 64], [330, 34, 48]].map(([x, y, w]) =>
          `<path fill="${far}" d="M${x - w} ${y} L${x + w} ${y} L${x + w * 0.3} ${y + 30} L${x} ${y + 44} L${x - w * 0.3} ${y + 30} Z"/>`).join("")
        + [[130, 58, 40], [272, 64, 46]].map(([x, y, w]) =>
          `<path fill="${near}" d="M${x - w} ${y} L${x + w} ${y} L${x + w * 0.3} ${y + 24} L${x} ${y + 36} L${x - w * 0.3} ${y + 24} Z"/>`).join("")
        + `<path fill="${near}" opacity=".5" d="M0 92 L0 84 Q100 74 200 84 Q300 94 400 84 L400 92 Z"/>`);
    case 6: // 深海: サンゴと海藻
      return wrap(`<path fill="${far}" d="M0 92 L0 66 Q70 50 140 64 Q220 48 300 62 Q360 52 400 64 L400 92 Z"/>`
        + [40, 120, 210, 300, 370].map((x) => `<path fill="none" stroke="${far}" stroke-width="6" stroke-linecap="round" d="M${x} 92 Q${x - 10} 66 ${x + 4} 44 Q${x + 14} 28 ${x + 2} 16"/>`).join("")
        + [76, 168, 256, 338].map((x) => `<g stroke="${near}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M${x} 92 L${x} 64 M${x} 76 L${x - 13} 62 M${x} 70 L${x + 13} 56 M${x - 13} 62 L${x - 18} 50 M${x + 13} 56 L${x + 19} 45"/></g>`).join(""));
    default: // 1 草原: 丘と木
      return wrap(`<path fill="${far}" d="M0 92 L0 60 Q70 36 150 54 Q230 34 310 52 Q365 42 400 56 L400 92 Z"/>`
        + `<path fill="${near}" d="M0 92 L0 76 Q90 58 190 72 Q300 58 400 74 L400 92 Z"/>`
        + tree(52, 66, 15, near) + tree(348, 62, 17, near) + pine(300, 44, near));
  }
}

function skyFxSvg(areaLevel) {
  const wrap = (inner) => `<svg viewBox="0 0 400 168" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;
  if (areaLevel === 4) { // 魔境: 嵐雲・雨・稲妻
    const rain = Array.from({ length: 26 }, (_, i) => {
      const x = (i * 37) % 400;
      const y = 30 + ((i * 53) % 110);
      return `<line x1="${x}" y1="${y}" x2="${x - 5}" y2="${y + 13}" stroke="rgba(200,210,240,.5)" stroke-width="1.6"/>`;
    }).join("");
    return wrap(`<g fill="#2c2942"><ellipse cx="70" cy="14" rx="95" ry="26"/><ellipse cx="215" cy="6" rx="110" ry="28"/><ellipse cx="350" cy="16" rx="95" ry="25"/></g>`
      + `<g fill="#454166"><ellipse cx="130" cy="24" rx="80" ry="20"/><ellipse cx="300" cy="26" rx="85" ry="20"/></g>`
      + rain
      + `<path fill="#ffe14d" opacity=".9" d="M322 34 L306 66 L318 66 L302 96 L332 60 L319 60 L334 34 Z"/>`);
  }
  if (areaLevel === 5) { // 聖域: 光の筋と煌めき
    const rays = [40, 110, 190, 270, 345].map((x) =>
      `<path fill="rgba(255,224,130,.30)" d="M${x} 0 L${x + 26} 0 L${x + 66} 168 L${x + 6} 168 Z"/>`).join("");
    const sparkles = [[52, 44], [128, 26], [206, 58], [284, 34], [352, 66], [92, 84], [318, 100]].map(([x, y]) =>
      `<path fill="#ffcf4d" d="M${x} ${y - 8} L${x + 2.4} ${y - 2.4} L${x + 8} ${y} L${x + 2.4} ${y + 2.4} L${x} ${y + 8} L${x - 2.4} ${y + 2.4} L${x - 8} ${y} L${x - 2.4} ${y - 2.4} Z"/>`).join("");
    return wrap(rays + sparkles);
  }
  if (areaLevel === 6) { // 深海: 水面の光と泡
    const rays = [60, 170, 285].map((x) =>
      `<path fill="rgba(150,225,255,.16)" d="M${x} 0 L${x + 34} 0 L${x + 84} 168 L${x + 16} 168 Z"/>`).join("");
    const bubbles = [[46, 120, 5], [88, 84, 4], [150, 132, 6], [226, 96, 4], [292, 126, 5], [348, 76, 4], [368, 138, 6], [196, 52, 3]].map(([x, y, r]) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="rgba(210,245,255,.28)" stroke="rgba(220,250,255,.65)" stroke-width="1.2"/>`).join("");
    return wrap(rays + bubbles);
  }
  return "";
}

// ステージに2.5Dレイヤーを用意する（初回のみ生成、視差はポインタ移動で）
function ensureLayers(stage) {
  injectStyle();
  if (stage.dataset.layersReady === "true") return;
  stage.dataset.layersReady = "true";
  const layers = [
    ["4", '<div class="stage-cloud c1"></div><div class="stage-cloud c2"></div>'],
    ["6", '<div class="stage-sun"></div>'],
    ["8", '<div class="stage-skyfx"></div>'],
    ["14", '<div class="stage-scene"></div>'],
    ["42", '<div class="stage-fog"></div>']
  ];
  for (const [depth, html] of layers) {
    const layer = document.createElement("div");
    layer.className = "stage-layer";
    layer.dataset.depth = depth;
    layer.innerHTML = html;
    stage.insertBefore(layer, stage.firstChild);
  }
  const vignette = document.createElement("div");
  vignette.className = "stage-vignette";
  stage.appendChild(vignette);
  for (const side of ["is-player", "is-enemy"]) {
    const chip = document.createElement("div");
    chip.className = `stage-namechip ${side}`;
    chip.style.display = "none";
    stage.appendChild(chip);
  }
  const slash = document.createElement("div");
  slash.className = "stage-slash";
  stage.appendChild(slash);
}

function setNameChip(stage, side, text) {
  const chip = stage.querySelector(`.stage-namechip.${side}`);
  if (!chip) return;
  chip.textContent = text ?? "";
  chip.style.display = text ? "" : "none";
}

function playHitFx(stage, side) {
  const slash = stage.querySelector(".stage-slash");
  if (slash) {
    slash.style.left = side === "is-enemy" ? "auto" : "14%";
    slash.style.right = side === "is-enemy" ? "14%" : "auto";
    slash.classList.remove("show");
    void slash.offsetWidth;
    slash.classList.add("show");
    setTimeout(() => slash.classList.remove("show"), 360);
  }
  const colors = ["#ffe14d", "#ff9a3c", "#ffffff", "#ff5a3c"];
  for (let i = 0; i < 14; i++) {
    const particle = document.createElement("div");
    particle.className = "stage-particle";
    particle.style.background = colors[i % colors.length];
    particle.style.left = side === "is-enemy" ? "76%" : "24%";
    particle.style.top = "72px";
    const angle = Math.random() * Math.PI * 2;
    const dist = 26 + Math.random() * 42;
    particle.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    particle.style.setProperty("--dy", `${Math.sin(angle) * dist - 14}px`);
    stage.appendChild(particle);
    setTimeout(() => particle.remove(), 600);
  }
}

// 待機状態（相棒の恐竜が道の上で待機している表示）を更新
export function updateIdleStage(activeDino, areaLevel = 1) {
  const stage = document.getElementById("battleStage");
  const playerEl = document.getElementById("stagePlayer");
  const enemyEl = document.getElementById("stageEnemy");
  const bannerEl = document.getElementById("stageBanner");
  if (!stage || !playerEl || !enemyEl) return;
  ensureLayers(stage);

  // アニメーション実行中は上書きしない
  if (stage.dataset.animating === "true") return;

  stage.className = `battle-stage area-bg-${areaLevel}`;
  applyTheme(stage, areaLevel);
  setNameChip(stage, "is-enemy", "");
  enemyEl.innerHTML = "";
  enemyEl.className = "stage-actor is-enemy";
  if (bannerEl) bannerEl.textContent = "🧭 出発準備OK";

  if (!activeDino) {
    playerEl.innerHTML = "";
    return;
  }

  playerEl.className = "stage-actor is-player";
  setNameChip(stage, "is-player", activeDino.name);
  playerEl.innerHTML = renderDinoAvatar(activeDino.speciesId, {
    color: activeDino.color,
    size: activeDino.size,
    mutant: activeDino.mutant,
    compact: true
  });
}

// 探索〜連戦バトルのアニメーションを再生する
export async function playExploreSequence(activeDino, areaLevel, battleRecords) {
  const stage = document.getElementById("battleStage");
  const playerEl = document.getElementById("stagePlayer");
  const enemyEl = document.getElementById("stageEnemy");
  const bannerEl = document.getElementById("stageBanner");
  const dmgEl = document.getElementById("stageDamage");
  if (!stage || !playerEl || !enemyEl || !activeDino) return;
  ensureLayers(stage);

  applyTheme(stage, areaLevel);
  setNameChip(stage, "is-player", activeDino.name);
  setNameChip(stage, "is-enemy", "");
  stage.dataset.animating = "true";
  stage.className = `battle-stage area-bg-${areaLevel} is-walking`;
  enemyEl.innerHTML = "";
  enemyEl.className = "stage-actor is-enemy";

  playerEl.className = "stage-actor is-player anim-walk";
  playerEl.innerHTML = renderDinoAvatar(activeDino.speciesId, {
    color: activeDino.color,
    size: activeDino.size,
    mutant: activeDino.mutant,
    compact: true
  });

  if (bannerEl) bannerEl.textContent = "👣 フィールドを探索中…";
  await wait(750);

  // 遭遇した敵（1〜3戦、またはボス戦）ごとにバトル演出を再生
  for (let idx = 0; idx < battleRecords.length; idx++) {
    const rec = battleRecords[idx];
    stage.classList.remove("is-walking");
    playerEl.classList.remove("anim-walk");

    if (bannerEl) {
      bannerEl.textContent = rec.isBoss
        ? `🔥 BOSS：${rec.enemy.name} 出現！`
        : `⚔️ ${idx + 1}戦目：${rec.enemy.name} と遭遇！`;
    }

    // 敵の登場
    enemyEl.className = "stage-actor is-enemy anim-appear";
    enemyEl.innerHTML = renderDinoAvatar(rec.enemy.speciesId ?? rec.enemy.id ?? "", {
      enemyName: rec.enemy.name ?? "",
      size: rec.isBoss ? "giant" : (rec.enemy.size ?? "normal"),
      isEnemy: true,
      mutant: rec.isBoss,
      compact: true
    });
    await wait(350);

    // プレイヤーの攻撃突進
    playerEl.classList.add("anim-attack-right");
    await wait(160);
    enemyEl.classList.add("anim-hit");
    playHitFx(stage, "is-enemy");
    showPopup(dmgEl, "💥 HIT!", "is-enemy-hit");
    await wait(240);
    playerEl.classList.remove("anim-attack-right");
    enemyEl.classList.remove("anim-hit");

    if (rec.win) {
      // 勝利：敵が吹き飛ぶ演出
      enemyEl.classList.add("anim-defeat");
      if (bannerEl) bannerEl.textContent = `✅ ${rec.enemy.name} を撃破！`;
      await wait(450);
      enemyEl.innerHTML = "";
      enemyEl.className = "stage-actor is-enemy";
      setNameChip(stage, "is-enemy", "");

      // 次の連戦がある場合は少し歩く
      if (idx < battleRecords.length - 1) {
        stage.classList.add("is-walking");
        playerEl.classList.add("anim-walk");
        if (bannerEl) bannerEl.textContent = "👣 さらに奥へ進む…";
        await wait(450);
      }
    } else {
      // 敗北：敵の反撃を受けてプレイヤーが倒れる演出
      enemyEl.classList.add("anim-attack-left");
      await wait(160);
      playerEl.classList.add("anim-hit", "anim-defeat");
      playHitFx(stage, "is-player");
      showPopup(dmgEl, "☠️ 敗北…", "is-player-hit");
      if (bannerEl) bannerEl.textContent = `⚠️ ${rec.enemy.name} に敗れた…`;
      await wait(550);
      break;
    }
  }

  // 演出終了後、待機状態に戻す
  stage.dataset.animating = "false";
  updateIdleStage(activeDino, areaLevel);
}

function showPopup(el, text, cls) {
  if (!el) return;
  el.textContent = text;
  el.className = `stage-damage show ${cls}`;
  setTimeout(() => {
    el.className = "stage-damage";
  }, 450);
}
