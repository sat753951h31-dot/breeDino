import { DINO_SPECIES } from "../data/dinos.js";
import { SPECIAL_BREEDS } from "../data/specialBreeding.js";
import { AREA_BOSSES } from "../data/bosses.js";

// IDからシルエットタイプを自動判定する
function resolveArchetype(speciesId = "") {
  const normal = DINO_SPECIES.find((d) => d.id === speciesId);
  if (normal?.archetype) return normal.archetype;
  const special = SPECIAL_BREEDS.find((b) => b.result.id === speciesId);
  if (special?.result?.archetype) return special.result.archetype;
  const boss = AREA_BOSSES.find((b) => b.id === speciesId);
  if (boss?.archetype) return boss.archetype;
  return "theropod";
}

// タイプ別のSVGシルエットパス（viewBox="0 0 100 70"）
const ARCHETYPE_SVGS = {
  theropod: "M12,48 Q26,46 38,34 L48,22 Q54,12 68,12 L84,15 L84,21 L72,22 L76,26 L66,27 L60,36 L66,42 L61,44 L56,39 L52,56 L58,60 L46,60 L47,46 L38,46 L39,60 L29,60 L33,47 Q20,52 10,50 Z",
  sauropod: "M10,52 Q24,50 32,38 L44,12 Q47,6 54,8 L58,12 L50,15 L44,36 Q56,34 66,40 L68,60 L60,60 L59,46 L44,46 L43,60 L35,60 L36,45 Q22,55 10,54 Z",
  ceratopsian: "M14,48 L24,38 Q38,32 54,34 L62,22 L68,26 L66,34 L84,28 L82,33 L68,38 L82,42 L80,45 L64,44 L62,60 L54,60 L54,48 L36,48 L35,60 L27,60 L28,48 Z",
  armored: "M10,48 L22,42 L26,32 L32,38 L37,26 L43,36 L49,26 L55,36 L61,30 L65,38 L78,42 L76,48 L64,48 L63,60 L55,60 L55,50 L37,50 L36,60 L28,60 L29,48 L14,52 L8,54 Z",
  pterosaur: "M8,32 Q32,14 48,30 L64,22 L88,28 L66,33 L56,38 L76,54 L48,42 L24,54 L38,38 Z",
  dragon: "M8,54 Q22,48 34,36 L22,14 L42,24 L52,12 L48,8 L56,10 L62,6 L60,13 L78,16 L76,22 L64,23 L60,34 L68,42 L62,44 L56,39 L54,58 L60,62 L48,62 L49,47 L38,47 L38,62 L28,62 L32,48 Q18,56 8,56 Z"
};

// 種族カラー（未指定はタイプ色）
const TYPE_COLORS = {
  carnivore: "#7a9e43",
  herbivore: "#5b8c5a",
  pterosaur: "#4a90c4",
  marine: "#2e7d9e"
};
const SPECIES_COLORS = {
  spino: "#2e7d6b", trex: "#8a5a33", carno: "#a63f2a", dilopho: "#c46a9e",
  triceratops: "#c9573f", styracosaurus: "#7a5fc0", stego: "#7a9e43",
  ankylo: "#6b7c8c", parasaur: "#8a6fc9", pachy: "#c49a3f",
  brachio: "#5b8c7a", pteranodon: "#d97b3f", quetzal: "#3fae8a",
  mosasaurus: "#2e5f9e", megalodon: "#5a6e7f", leviathan: "#274b8f",
  omega_rex: "#5b2e8a"
};

// 種族ごとの特徴パーツ（{accent} は差し色に置換）
const SPECIES_PARTS = {
  spino: '<path fill="{accent}" opacity="0.85" d="M30,38 Q38,10 52,12 Q60,22 56,36 Q44,30 30,38 Z" />',
  dilopho: '<path fill="{accent}" opacity="0.8" d="M58,14 Q50,4 42,10 Q50,16 56,24 Z" /><path fill="{accent}" opacity="0.8" d="M64,12 Q58,2 50,7 Q58,14 62,22 Z" />',
  carno: '<path fill="#f3e2c7" d="M66,13 L58,4 L72,10 Z" /><path fill="#f3e2c7" d="M76,12 L72,2 L82,10 Z" />',
  cerato: '<path fill="#f3e2c7" d="M74,14 L70,4 L80,11 Z" />',
  parasaur: '<path fill="{accent}" d="M62,14 Q44,2 30,8 Q46,12 58,20 Z" />',
  corythosaurus: '<path fill="{accent}" d="M60,16 Q58,4 68,6 Q74,12 68,18 Z" />',
  pachy: '<circle cx="66" cy="14" r="7" fill="{accent}" opacity="0.9" />',
  triceratops: '<path fill="#f3e2c7" d="M78,30 L92,22 L84,34 Z" /><path fill="#f3e2c7" d="M70,24 L78,12 L80,26 Z" /><path fill="{accent}" opacity="0.85" d="M56,20 Q66,14 70,24 Q62,28 56,26 Z" />',
  styracosaurus: '<path fill="#f3e2c7" d="M78,30 L94,24 L84,34 Z" /><path fill="{accent}" d="M54,22 L44,8 L58,16 L54,4 L64,16 L66,6 L70,20 Q62,26 54,26 Z" />',
  stego: '<path fill="{accent}" d="M24,34 L28,22 L33,34 Z M36,30 L41,17 L46,30 Z M49,30 L54,18 L58,31 Z" /><path fill="{accent}" d="M10,46 L0,38 L4,50 L-2,54 L10,54 Z" />',
  kentrosaurus: '<path fill="{accent}" d="M26,36 L24,24 L32,34 Z M40,32 L40,20 L47,31 Z M54,34 L57,23 L62,34 Z" /><path fill="{accent}" d="M12,44 L2,34 L6,48 L0,52 L12,52 Z" />',
  ankylo: '<circle cx="12" cy="46" r="7" fill="{accent}" /><path fill="{accent}" opacity="0.7" d="M30,38 L38,30 L46,38 L54,31 L62,39 L58,44 L34,44 Z" />',
  therizino: '<path fill="#f3e2c7" d="M64,38 L78,50 L66,44 Z M60,42 L72,56 L58,47 Z" />',
  iguanodon: '<path fill="#f3e2c7" d="M62,38 L72,32 L64,44 Z" />',
  pteranodon: '<path fill="{accent}" d="M62,24 Q50,12 40,14 Q52,20 58,28 Z" />',
  tapejara: '<path fill="{accent}" d="M60,26 Q56,8 70,8 Q76,18 66,28 Z" />',
  tupandactylus: '<path fill="{accent}" d="M58,28 Q52,6 68,6 Q74,18 64,30 Z" />',
  nyctosaurus: '<path fill="{accent}" d="M62,24 L52,4 L60,20 L66,6 L66,24 Z" />',
  rhampho: '<path fill="{accent}" d="M14,40 L2,34 L8,46 Z" />',
  archelon: '<path fill="{accent}" opacity="0.8" d="M28,40 Q48,26 70,40 Q48,48 28,40 Z" />',
  helicoprion: '<circle cx="76" cy="30" r="7" fill="none" stroke="{accent}" stroke-width="3" />',
  dunkle: '<path fill="{accent}" d="M58,20 L84,24 L82,36 L58,40 Z" opacity="0.85" />'
};

// アーキタイプ共通パーツ（種族パーツがない場合）
const ARCHETYPE_PARTS = {
  ceratopsian: '<path fill="#f3e2c7" d="M78,30 L92,22 L84,34 Z" /><path fill="{accent}" opacity="0.8" d="M56,20 Q66,14 70,24 Q62,28 56,26 Z" />',
  armored: '<path fill="{accent}" opacity="0.8" d="M26,34 L31,23 L36,34 Z M42,31 L47,20 L52,32 Z" />',
  pterosaur: '<path fill="{accent}" opacity="0.85" d="M62,24 Q52,14 44,16 Q54,21 59,28 Z" />',
  dragon: '<path fill="#f3e2c7" d="M58,10 L52,1 L64,7 Z" /><path fill="#f3e2c7" d="M68,11 L66,1 L75,9 Z" />'
};

// 目の位置（アーキタイプ別）
const EYE_POS = {
  theropod: [70, 17], sauropod: [52, 11], ceratopsian: [72, 31],
  armored: [70, 43], pterosaur: [68, 27], dragon: [66, 17]
};

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}

// Viteのglobで assets/pixel_*.webp をまとめて読む（1枚ずつimportを書かずに済む）
// ファイル名 pixel_<id>.webp の <id> 部分で引ける表に変換する
const PIXEL_FILES = import.meta.glob("../assets/pixel_*.webp", {
  eager: true,
  query: "?url",
  import: "default"
});
const PIXEL_BY_ID = {};
for (const [path, url] of Object.entries(PIXEL_FILES)) {
  const match = path.match(/pixel_(.+)\.webp$/);
  if (match) PIXEL_BY_ID[match[1]] = url;
}
// アーキタイプ別画像（特殊配合・ボス等、55種にないIDのフォールバック用）
// dragonは専用のアーキタイプ画像がないため、種別画像（リヴァイアサン）か従来SVGになる
const PIXEL_ARCHETYPES = {
  theropod: PIXEL_BY_ID.theropod,
  sauropod: PIXEL_BY_ID.sauropod,
  ceratopsian: PIXEL_BY_ID.ceratopsian,
  armored: PIXEL_BY_ID.armored,
  pterosaur: PIXEL_BY_ID.pterosaur
};

// 55種・特殊配合・ボスのどれかに登録されているIDか（未知IDに勝手に絵を付けないため）
function isKnownSpeciesId(speciesId = "") {
  return DINO_SPECIES.some((d) => d.id === speciesId)
    || SPECIAL_BREEDS.some((b) => b.result.id === speciesId)
    || AREA_BOSSES.some((b) => b.id === speciesId);
}

// ドット絵のimgタグを組み立てる（色違い・未発見・敵の見た目はCSS filter側で付ける）
function pixelImgHtml(src, { mutant = false, isUnknown = false, lazy = false } = {}) {
  return `
      <img class="dino-pixel-img" src="${src}" alt="" draggable="false"${lazy ? ' loading="lazy"' : ""} />
      ${mutant && !isUnknown ? `<span class="avatar-mutant-spark">🧬</span>` : ""}`;
}

let gradientSeq = 0;

/**
 * 恐竜のビジュアルHTMLを生成する（FF6風ドット絵優先、画像がなければ従来SVG）
 * @param {string} speciesId 種族ID
 * @param {object} options { color, size, mutant, isUnknown, isEnemy, compact }
 */
export function renderDinoAvatar(speciesId, options = {}) {
  const {
    color = "normal",
    size = "normal",
    mutant = false,
    isUnknown = false,
    isEnemy = false,
    compact = false
  } = options;

  const archetype = resolveArchetype(speciesId);
  const species = DINO_SPECIES.find((d) => d.id === speciesId);

  let base = SPECIES_COLORS[speciesId] ?? TYPE_COLORS[species?.type] ?? "#4e6e58";
  if (isUnknown) base = "#adb5bd";
  else if (isEnemy) base = shade(base, 0.82);
  else if (color === "blue") base = "#1565c0";
  else if (color === "gold") base = "#f9a825";
  else if (color === "rainbow") base = "#e040fb";

  const gid = `dino-grad-${++gradientSeq}`;
  const accent = shade(base, 1.45);
  const parts = (SPECIES_PARTS[speciesId] ?? ARCHETYPE_PARTS[archetype] ?? "")
    .split("{accent}").join(accent);
  const [ex, ey] = EYE_POS[archetype] ?? [70, 17];

  const classes = [
    "dino-avatar-box",
    compact ? "is-compact" : "",
    isUnknown ? "is-silhouette" : isEnemy ? "is-enemy-wild" : `color-${color}`,
    `size-${size}`,
    mutant && !isUnknown ? "is-mutant-aura" : ""
  ].filter(Boolean).join(" ");

  // ドット絵優先: 種別画像 →（特殊配合等は）アーキタイプ画像 → 従来SVG
  const pixelSrc = PIXEL_BY_ID[speciesId]
    ?? (isKnownSpeciesId(speciesId) ? PIXEL_ARCHETYPES[archetype] : undefined);
  if (pixelSrc) {
    return `
    <div class="${classes} dino-pixel-box" style="overflow:visible">${pixelImgHtml(pixelSrc, { mutant, isUnknown, lazy: true })}
    </div>
  `;
  }

  return `
    <div class="${classes}" style="overflow:visible">
      <svg class="dino-svg" style="overflow:visible" viewBox="0 0 100 70" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="${shade(base, 1.35)}" />
            <stop offset="0.55" stop-color="${base}" />
            <stop offset="1" stop-color="${shade(base, 0.62)}" />
          </linearGradient>
        </defs>
        <ellipse cx="50" cy="63" rx="34" ry="5" fill="rgba(0,0,0,0.28)" />
        ${parts}
        <path d="${ARCHETYPE_SVGS[archetype]}" fill="url(#${gid})" />
        <path d="M24,40 Q40,30 58,32 L52,37 Q38,36 28,44 Z" fill="#ffffff" opacity="0.22" />
        ${isUnknown ? "" : `<circle cx="${ex}" cy="${ey}" r="1.9" fill="#1a1a1a" /><circle cx="${ex + 0.6}" cy="${ey - 0.6}" r="0.7" fill="#ffffff" />`}
      </svg>
      ${mutant && !isUnknown ? `<span class="avatar-mutant-spark">🧬</span>` : ""}
    </div>
  `;
}

/**
 * バトルステージ用のドット絵HTMLを生成する
 * 種別画像を優先し、なければアーキタイプ画像、それもなければ従来SVG
 * （ボス遭遇など55種外の敵でもステージの見た目が崩れないようにするため）
 * @param {string} speciesId 種族ID
 * @param {object} options { color, size, mutant, isEnemy, compact }
 */
export function renderPixelDinoAvatar(speciesId, options = {}) {
  const {
    color = "normal",
    size = "normal",
    mutant = false,
    isEnemy = false,
    compact = false
  } = options;
  const archetype = resolveArchetype(speciesId);
  const src = PIXEL_BY_ID[speciesId] ?? PIXEL_ARCHETYPES[archetype];
  if (!src) return renderDinoAvatar(speciesId, options); // 画像がない場合は従来表示
  const classes = [
    "dino-avatar-box",
    "dino-pixel-box",
    compact ? "is-compact" : "",
    isEnemy ? "is-enemy-wild" : `color-${color}`,
    `size-${size}`,
    mutant ? "is-mutant-aura" : ""
  ].filter(Boolean).join(" ");
  return `
    <div class="${classes}" style="overflow:visible">${pixelImgHtml(src, { mutant })}
    </div>
  `;
}
