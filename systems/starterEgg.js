import { DINO_SPECIES } from "../data/dinos.js";
import { AREAS } from "../data/areas.js";
import { getDinoType } from "../data/types.js";
import { calculateStats } from "./stats.js";
import { rollTrait } from "../data/traits.js";

export function hatchStarterEgg(egg) {
  let pool = DINO_SPECIES;

  // エリア指定がある野生卵は、そのエリアの出現タイプに一致する種族から抽選
  if (egg.areaLevel) {
    const area = AREAS.find(a => a.level === egg.areaLevel);
    if (area) {
      const allowedTypes = area.enemyTypes ?? ["carnivore", "herbivore", "pterosaur"];
      const typeMatched = DINO_SPECIES.filter(d =>
        allowedTypes.includes(getDinoType(d.id, d.name).id)
      );
      pool = typeMatched.length > 0 ? typeMatched : DINO_SPECIES;
    }
  }

  // 候補の中に卵と同じ体格の種族がいれば優先（なければエリア候補全体から選出）
  const sizeMatched = pool.filter(d => d.size === egg.size);
  const candidates = sizeMatched.length > 0 ? sizeMatched : pool;

  const species = candidates[Math.floor(Math.random() * candidates.length)];

  // ボス報酬などの「巨大・大型」確定卵は体格を維持
  const sizeRank = { small: 1, normal: 2, large: 3, giant: 4 };
  const finalSize = (egg.forceSize && (sizeRank[egg.size] ?? 2) > (sizeRank[species.size] ?? 2))
    ? egg.size
    : species.size;

  const dino = {
    uid: crypto.randomUUID(),
    speciesId: species.id,
    name: species.name,
    size: finalSize,
    rarityType: egg.rarity,
    level: 1,
    maxLevel: 20,
    exp: 0,
    sex: Math.random() < 0.5 ? "male" : "female",
    generation: 0,
    mutant: false,
    baseAtk: species.baseAtk,
    baseHp: species.baseHp,
    baseSpd: species.baseSpd,
    atkIv: Math.floor(Math.random() * 101),
    hpIv: Math.floor(Math.random() * 101),
    spdIv: Math.floor(Math.random() * 101),
    color: "normal",
    trait: rollTrait()
  };

  const stats = calculateStats(dino);
  dino.currentHp = stats.hp;

  return dino;
}

export function rollStarterEgg() {
  return {
    size: rollSize(),
    rarity: rollRarity()
  };
}

function rollSize() {
  const r = Math.random();
  if (r < 0.40) return "small";
  if (r < 0.75) return "normal";
  if (r < 0.95) return "large";
  return "giant";
}

function rollRarity() {
  const r = Math.random();
  if (r < 0.70) return "white";
  if (r < 0.90) return "blue";
  if (r < 0.98) return "purple";
  return "rainbow";
}

export function createWildEgg(size, rarity, timeMult = 1.0, areaLevel = null, forceSize = false) {
  const hatchTimeMap = {
    white: 15000,
    blue: 30000,
    purple: 60000,
    rainbow: 120000
  };

  const baseTime = hatchTimeMap[rarity] ?? 15000;
  const finalTime = Math.floor(baseTime * timeMult);

  return {
    id: crypto.randomUUID(),
    size,
    rarity,
    areaLevel,
    forceSize,
    createdAt: Date.now(),
    hatchAt: Date.now() + finalTime
  };
}
