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
.battle-stage.is-walking .stage-ground{animation:none}
.battle-stage .stage-cloud{position:absolute;width:74px;height:20px;border-radius:999px;background:rgba(255,255,255,.75);filter:blur(1px)}
.battle-stage .stage-cloud::before{content:"";position:absolute;left:14px;top:-10px;width:34px;height:24px;border-radius:50%;background:rgba(255,255,255,.75)}
.battle-stage .stage-cloud.c1{top:16px;left:12%}
.battle-stage .stage-cloud.c2{top:36px;left:58%;transform:scale(.7);opacity:.8}
.battle-stage .stage-namechip{position:absolute;bottom:96px;z-index:5;background:rgba(0,0,0,.55);color:#fff;font-size:11px;font-weight:800;padding:2px 9px;border-radius:999px;white-space:nowrap;pointer-events:none}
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
.battle-stage .stage-fog{position:absolute;bottom:8px;left:-20%;width:140%;height:38px;background:radial-gradient(ellipse,rgba(255,255,255,.30),transparent 70%);}
.battle-stage .stage-actor{bottom:14px;width:104px;z-index:4}
.battle-stage .stage-actor .dino-svg{width:96px;height:67px;filter:drop-shadow(0 8px 6px rgba(0,0,0,.35))}
.battle-stage .stage-banner{z-index:6}
.battle-stage .stage-damage{z-index:7}
`;
  document.head.appendChild(style);
}

// エリア別の空・山の色味（area-bg-N の背景グラデーションに重ねる）
const AREA_THEMES = {
  1: { sun: "radial-gradient(circle,#fffbe8,#f3df8e)", mtn: "linear-gradient(180deg,rgba(96,130,170,.65),rgba(70,100,140,.8))" },
  2: { sun: "radial-gradient(circle,#f4ffe8,#b9e39a)", mtn: "linear-gradient(180deg,rgba(38,92,52,.75),rgba(24,64,36,.9))" },
  3: { sun: "radial-gradient(circle,#ffe9c9,#ff9a3c)", mtn: "linear-gradient(180deg,rgba(110,58,44,.8),rgba(70,34,28,.92))" },
  4: { sun: "radial-gradient(circle,#f3eaff,#b39ddb)", mtn: "linear-gradient(180deg,rgba(74,70,110,.8),rgba(46,44,74,.92))" },
  5: { sun: "radial-gradient(circle,#ffffff,#ffe082)", mtn: "linear-gradient(180deg,rgba(106,27,154,.55),rgba(49,27,146,.8))" },
  6: { sun: "radial-gradient(circle,#e0f7ff,#4dd0e1)", mtn: "linear-gradient(180deg,rgba(0,90,110,.75),rgba(0,55,70,.92))" }
};

function applyTheme(stage, areaLevel) {
  const theme = AREA_THEMES[areaLevel] ?? AREA_THEMES[1];
  const sun = stage.querySelector(".stage-sun");
  if (sun) sun.style.background = theme.sun;
  stage.querySelectorAll(".stage-mtn").forEach((mtn) => { mtn.style.background = theme.mtn; });
}

// ステージに2.5Dレイヤーを用意する（初回のみ生成、視差はポインタ移動で）
function ensureLayers(stage) {
  injectStyle();
  if (stage.dataset.layersReady === "true") return;
  stage.dataset.layersReady = "true";
  const layers = [
    ["4", '<div class="stage-cloud c1"></div><div class="stage-cloud c2"></div>'],
    ["6", '<div class="stage-sun"></div>'],
    ["12", '<div class="stage-mtn"></div>'],
    ["20", '<div class="stage-mtn stage-mtn-near"></div>'],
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
    setNameChip(stage, "is-enemy", rec.enemy.name);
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
