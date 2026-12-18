// 卵ガチャの孵化演出モーダル（縦画面・横画面でも高さに収まる）
import { renderDinoAvatar } from "./dinoVisual.js";

const RARITY = {
  white:   { rank: 0, label: "白レア", color: "#e8e4ff", egg: "#f3e6cb", spot: "#d9c49a", glow: "rgba(255,255,255,.28)" },
  blue:    { rank: 1, label: "青レア", color: "#7cc7ff", egg: "#a8d8ff", spot: "#4da3ff", glow: "rgba(90,180,255,.55)" },
  purple:  { rank: 2, label: "紫レア", color: "#d8a8ff", egg: "#c99aff", spot: "#8a3ffc", glow: "rgba(196,77,255,.6)" },
  rainbow: { rank: 3, label: "虹レア", color: "#ff8ae0", egg: "url(#gm-rainbow)", spot: "rgba(255,255,255,.55)", glow: "rgba(255,90,210,.75)" }
};

const CSS = `
.gm-overlay{position:fixed;inset:0;background:rgba(8,6,20,.78);z-index:9998;display:flex;align-items:center;justify-content:center;padding:10px}
.gm-phone{width:min(430px,96vw);height:min(92dvh,760px);background:radial-gradient(ellipse at 50% 30%,#2c2757,#141126 75%);color:#fff;border-radius:22px;padding:16px 14px;display:flex;flex-direction:column;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.6);position:relative;overflow:hidden}
.gm-title{font-weight:900;font-size:17px;letter-spacing:.08em}
.gm-sub{font-size:12px;opacity:.78;margin-top:3px;min-height:16px}
.gm-stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;position:relative}
.gm-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;width:100%}
.gm-cell{position:relative;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:6px 2px 5px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.gm-cell .gm-glow{position:absolute;inset:2px;border-radius:50%;background:radial-gradient(circle,var(--glow),transparent 68%);pointer-events:none}
.gm-cell.r1 .gm-glow,.gm-cell.r2 .gm-glow{animation:gm-pulse 1.6s ease-in-out infinite}
.gm-cell.r3 .gm-glow{animation:gm-pulse 1.1s ease-in-out infinite}
@keyframes gm-pulse{0%,100%{opacity:.55;transform:scale(.92)}50%{opacity:1;transform:scale(1.08)}}
.gm-egg{width:100%;max-width:56px;position:relative;display:block;margin:0 auto}
.gm-cell.r3 .gm-egg{animation:gm-hue 2.4s linear infinite}
@keyframes gm-hue{to{filter:hue-rotate(360deg)}}
.gm-cell.shake .gm-egg,.gm-big.shake .gm-egg{animation:gm-shk .4s}
.gm-cell.r3.shake .gm-egg{animation:gm-shk .4s,gm-hue 2.4s linear infinite}
@keyframes gm-shk{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}55%{transform:rotate(7deg)}80%{transform:rotate(-4deg)}}
.gm-crack{opacity:0;transition:opacity .15s}
.gm-crack.on{opacity:1}
.gm-dino{display:none}
.gm-cell.hatched .gm-egg{display:none}
.gm-cell.hatched .gm-dino{display:block;animation:gm-pop .5s cubic-bezier(.16,1.4,.3,1)}
@keyframes gm-pop{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}
.gm-cell .dino-avatar-box{background:none!important;border:0!important;margin:0;height:auto}
.gm-cell .dino-svg{width:100%;height:auto}
.gm-label{font-size:10px;font-weight:800;margin-top:2px;min-height:26px;line-height:1.3;position:relative}
.gm-cell.best{border-color:#ffd14d;box-shadow:0 0 12px rgba(255,209,77,.55)}
.gm-spark{position:absolute;font-size:11px;color:#ffe9a8;pointer-events:none;animation:gm-tw 1.3s ease-in-out infinite;z-index:2}
@keyframes gm-tw{0%,100%{opacity:.15;transform:scale(.7)}50%{opacity:1;transform:scale(1.15)}}
.gm-big{position:relative;cursor:pointer;-webkit-tap-highlight-color:transparent}
.gm-big .gm-glow{position:absolute;inset:-40px;border-radius:50%;background:radial-gradient(circle,var(--glow),transparent 68%);pointer-events:none}
.gm-big .gm-egg{max-width:min(180px,44vw);max-height:44dvh}
.gm-big.r3 .gm-egg{animation:gm-hue 2.4s linear infinite}
.gm-big.r3.shake .gm-egg{animation:gm-shk .4s,gm-hue 2.4s linear infinite}
.gm-big .gm-dino{width:min(260px,70vw)}
.gm-big.hatched .gm-egg{display:none}
.gm-big.hatched .gm-dino{display:block;animation:gm-pop .6s cubic-bezier(.16,1.4,.3,1)}
.gm-big .dino-avatar-box{background:none!important;border:0!important;margin:0;height:auto}
.gm-big .dino-svg{width:100%;height:auto}
.gm-result{min-height:48px}
.gm-rarity{font-weight:900;font-size:20px;letter-spacing:.14em}
.gm-name{font-weight:800;font-size:15px;margin-top:2px}
.gm-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:5}
.gm-flash.on{animation:gm-fl .5s}
@keyframes gm-fl{0%{opacity:0}25%{opacity:.9}100%{opacity:0}}
.gm-btns{display:flex;gap:8px;justify-content:center;margin-top:10px}
.gm-btns button{border:0;border-radius:999px;padding:11px 22px;font-weight:800;font-size:14px;cursor:pointer;background:#3a3470;color:#fff}
.gm-btns button.main{background:linear-gradient(90deg,#c44dff,#ff5ad2)}
`;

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
    if (!document.getElementById("gm-style")) {
      const style = document.createElement("style");
      style.id = "gm-style";
      style.textContent = CSS;
      document.head.appendChild(style);
    }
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
