// 卵ガチャの孵化演出モーダル（縦画面・横画面でも高さに収まる）
import { renderDinoAvatar } from "./dinoVisual.js";

const RARITY = {
  white:   { rank: 0, label: "白レア", color: "#e8e4ff", egg: "#f3e6cb", spot: "#d9c49a", glow: "rgba(255,255,255,.28)" },
  blue:    { rank: 1, label: "青レア", color: "#7cc7ff", egg: "#a8d8ff", spot: "#4da3ff", glow: "rgba(90,180,255,.55)" },
  purple:  { rank: 2, label: "紫レア", color: "#d8a8ff", egg: "#c99aff", spot: "#8a3ffc", glow: "rgba(196,77,255,.6)" },
  rainbow: { rank: 3, label: "虹レア", color: "#ff8ae0", egg: "url(#gm-rainbow)", spot: "rgba(255,255,255,.55)", glow: "rgba(255,90,210,.75)" }
};


function eggSvg(r) {
  return `<svg class="gm-egg" viewBox="0 0 120 150" aria-hidden="true">
<defs><linearGradient id="gm-rainbow" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#ff5a5a"/><stop offset=".25" stop-color="#ffb03a"/><stop offset=".5" stop-color="#ffe14d"/>
<stop offset=".7" stop-color="#4dd06a"/><stop offset=".88" stop-color="#4da3ff"/><stop offset="1" stop-color="#c44dff"/>
</linearGradient></defs>
<path d="M60 8 C92 8 108 62 108 96 C108 126 88 142 60 142 C32 142 12 126 12 96 C12 62 28 8 60 8Z" fill="${r.egg}"/>
<g fill="${r.spot}" opacity=".85"><circle cx="40" cy="52" r="7"/><circle cx="80" cy="74" r="9"/><circle cx="52" cy="104" r="6"/></g>
<ellipse cx="44" cy="42" rx="12" ry="20" fill="rgba(255,255,255,.45)" transform="rotate(-18 44 42)"/>
<path class="gm-crack c1" d="M34 66 L48 76 L42 86 L56 94" fill="none" stroke="rgba(90,60,20,.8)" stroke-width="3" stroke-linejoin="round"/>
<path class="gm-crack c2" d="M86 58 L74 70 L84 80 L70 92" fill="none" stroke="rgba(90,60,20,.8)" stroke-width="3" stroke-linejoin="round"/>
</svg>`;
}

export function playGachaReveal(results, { isPremium = false } = {}) {
  return new Promise((resolve) => {
    const single = results.length === 1;
    const overlay = document.createElement("div");
    overlay.className = "gm-overlay";
    overlay.innerHTML = `
<div class="gm-phone">
  <div class="gm-title">${isPremium ? "👑 高級ガチャ" : "🥚 卵ガチャ"}${single ? "" : ` ${results.length}連`}</div>
  <div class="gm-sub">卵をタップして孵化させよう</div>
  <div class="gm-stage"></div>
  <div class="gm-result"><div class="gm-rarity"></div><div class="gm-name"></div></div>
  <div class="gm-flash"></div>
  <div class="gm-btns">
    <button class="gm-all">全部孵化</button>
    <button class="gm-close main" style="display:none">閉じる</button>
  </div>
</div>`;
    document.body.appendChild(overlay);
    const $ = (sel) => overlay.querySelector(sel);
    const stage = $(".gm-stage");

    const states = results.map((dino) => {
      const r = RARITY[dino.rarityType] ?? RARITY.white;
      const el = document.createElement("div");
      el.className = `${single ? "gm-big" : "gm-cell"} r${r.rank}`;
      el.style.setProperty("--glow", r.glow);
      const sparks = r.rank === 3
        ? `<span class="gm-spark" style="left:6px;top:4px">✦</span><span class="gm-spark" style="right:6px;top:20px;animation-delay:-.6s">✦</span>`
        : "";
      el.innerHTML = `<div class="gm-glow"></div>${sparks}${eggSvg(r)}
        <div class="gm-dino">${renderDinoAvatar(dino.speciesId, { color: dino.color, size: dino.size, mutant: dino.mutant, compact: true })}</div>
        ${single ? "" : `<div class="gm-label"></div>`}`;
      return { dino, r, el, taps: 0, done: false };
    });

    if (single) {
      stage.appendChild(states[0].el);
    } else {
      const grid = document.createElement("div");
      grid.className = "gm-grid";
      states.forEach((s) => grid.appendChild(s.el));
      stage.appendChild(grid);
    }

    function hatch(s) {
      if (s.done) return;
      s.done = true;
      s.el.classList.add("hatched");
      s.el.querySelectorAll(".gm-spark").forEach((el) => el.remove());
      if (single) {
        $(".gm-rarity").textContent = s.r.label;
        $(".gm-rarity").style.color = s.r.color;
        $(".gm-name").textContent = `${s.dino.name}（F${s.dino.generation}）が生まれた！`;
        $(".gm-sub").textContent = "孵化した！";
      } else {
        const label = s.el.querySelector(".gm-label");
        label.innerHTML = `${s.r.label}<br>${s.dino.name}`;
        label.style.color = s.r.color;
      }
      checkDone();
    }

    function checkDone() {
      if (!states.every((s) => s.done)) return;
      const best = Math.max(...states.map((s) => s.r.rank));
      if (!single) {
        states.forEach((s) => { if (s.r.rank === best && best > 0) s.el.classList.add("best"); });
        $(".gm-sub").textContent = best === 3 ? "🌈 虹色の卵があった！"
          : best === 2 ? "🟣 紫色の卵があった！"
          : best === 1 ? "🔵 青色の卵があった！" : "孵化完了！";
      }
      $(".gm-all").style.display = "none";
      $(".gm-close").style.display = "";
    }

    states.forEach((s) => {
      s.el.addEventListener("click", () => {
        if (s.done) return;
        s.taps++;
        s.el.classList.remove("shake");
        void s.el.offsetWidth;
        s.el.classList.add("shake");
        if (s.taps === 1) s.el.querySelector(".c1")?.classList.add("on");
        if (s.taps === 2) s.el.querySelector(".c2")?.classList.add("on");
        if (s.taps >= 3) {
          if (single) {
            const flash = $(".gm-flash");
            flash.classList.remove("on");
            void flash.offsetWidth;
            flash.classList.add("on");
          }
          setTimeout(() => hatch(s), single ? 240 : 60);
        }
      });
    });

    $(".gm-all").addEventListener("click", () => {
      const flash = $(".gm-flash");
      flash.classList.remove("on");
      void flash.offsetWidth;
      flash.classList.add("on");
      states.forEach((s, i) => setTimeout(() => hatch(s), 120 + i * 90));
    });
    $(".gm-close").addEventListener("click", () => {
      overlay.remove();
      resolve();
    });
  });
}
