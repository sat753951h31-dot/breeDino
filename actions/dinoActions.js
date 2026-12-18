import { calculateStats } from "../systems/stats.js";
import { addExp } from "../systems/level.js";
import * as traitModule from "../data/traits.js";
import { getFacilityBonuses } from "../data/facilities.js";
import { getDinoType, getTypePassive } from "../data/types.js";

const { getTraitData } = traitModule;

export function createDinoActions(ctx) {
  const { game, update, addLog, canAct, getDefaultSpeciesName, getBusyExpeditionDinoIds } = ctx;

  // エサやり
  function handleFeed(dinoId, foodType) {
    if (!canAct()) return;

    const dino = game.dinos.find(d => d.uid === dinoId);
    if (!dino) return;
    if ((game.foods[foodType] ?? 0) <= 0) return;

    const foodConfig = {
      raw: { healRate: 0.20, minHeal: 10, exp: 10 },
      good: { healRate: 0.50, minHeal: 30, exp: 30 },
      premium: { healRate: 1.00, minHeal: 0, exp: 100 }
    };

    const config = foodConfig[foodType];
    if (!config) return;

    const stats = calculateStats(dino);
    const fBonus = getFacilityBonuses(game.facility);
    const dinoTypeId = getDinoType(dino.speciesId, dino.name).id;
    const foodHealTypeBonus = getTypePassive(dinoTypeId).foodHealBonus ?? 0;

    const finalHealRate = Math.min(1.0, config.healRate + fBonus.healBonus + foodHealTypeBonus);
    const healAmount = finalHealRate >= 1.0
      ? stats.hp
      : Math.max(config.minHeal, Math.floor(stats.hp * finalHealRate));

    dino.currentHp = Math.min(stats.hp, dino.currentHp + healAmount);

    const traitEffect = getTraitData(dino.trait).effect;
    const expMult = (traitEffect.feedExpMult ?? 1) * (traitEffect.allExpMult ?? 1) * (1 + fBonus.foodExpMult);
    const finalExp = Math.floor(config.exp * expMult);

    game.foods[foodType]--;
    dino.affection = Math.min(100, (dino.affection ?? 0) + 1);

    addExp(dino, finalExp);
    update();
  }

  // 名前変更
  function handleRename(dinoId) {
    const dino = game.dinos.find(d => d.uid === dinoId);
    if (!dino) return;

    const defaultName = getDefaultSpeciesName(dino.speciesId);
    const input = prompt(
      `新しいニックネームを入力してください（最大15文字）\n※空欄でOKを押すと「${defaultName}」に戻ります`,
      dino.name
    );
    if (input === null) return;

    const trimmed = input.trim();
    dino.name = trimmed === "" ? defaultName : trimmed.slice(0, 15);
    update();
  }

  // 保護ロック切り替え
  function handleToggleLock(dinoId) {
    const dino = game.dinos.find(d => d.uid === dinoId);
    if (!dino) return;

    dino.locked = !dino.locked;
    update();
  }

  // 💕 つがい（パートナー）設定
  function handleSetPartner(partnerId) {
    if (!partnerId) {
      game.partnerDinoId = null;
      update();
      return;
    }

    const activeDino = game.dinos.find(d => d.uid === game.activeDinoId);
    const partnerDino = game.dinos.find(d => d.uid === partnerId);
    if (!activeDino || !partnerDino) return;
    if (getBusyExpeditionDinoIds().has(partnerId)) return;

    if (
      partnerDino.speciesId !== activeDino.speciesId ||
      (partnerDino.generation ?? 0) !== (activeDino.generation ?? 0) ||
      partnerDino.sex === activeDino.sex
    ) {
      return;
    }

    if (game.expeditionDraft?.memberIds) {
      game.expeditionDraft.memberIds = game.expeditionDraft.memberIds.filter(id => id !== partnerId);
    }
    game.partnerDinoId = partnerId;
    addLog(`💕 「${partnerDino.name}」をつがい（パートナー）に設定した！`);
    update();
  }

  // 血統書表示
  function handleShowPedigree(dinoId) {
    const dino = game.dinos.find(d => d.uid === dinoId);
    if (!dino) return;

    const gen = dino.generation ?? 0;

    if (!dino.parents) {
      if (gen === 0) {
        alert(`📜 【血統書】${dino.name}（F0）\n\n野生の卵（またはスターター卵）から生まれた初代個体です。`);
      } else {
        alert(`📜 【血統書】${dino.name}（F${gen}）\n\n交配で誕生した個体です（※血統記録機能より前に誕生したため両親データは残っていません）。`);
      }
      return;
    }

    const f = dino.parents.father;
    const m = dino.parents.mother;

    alert(
      `📜 【血統書】${dino.name}（F${dino.generation ?? 0}）\n` +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `♂️ 父：${f.name}（${f.speciesName} / F${f.generation}）\n` +
      `♀️ 母：${m.name}（${m.speciesName} / F${m.generation}）`
    );
  }

  // 📊 努力値の増減処理
  function handleAdjustEv(statKey, delta) {
    const activeDino = game.dinos.find(d => d.uid === game.activeDinoId);
    if (!activeDino) return;

    activeDino.evEarned = Math.min(100, activeDino.evEarned ?? 0);
    activeDino.ev ??= { atk: 0, hp: 0, spd: 0 };

    const used = (activeDino.ev.atk ?? 0) + (activeDino.ev.hp ?? 0) + (activeDino.ev.spd ?? 0);
    const remaining = Math.max(0, activeDino.evEarned - used);
    const currentVal = activeDino.ev[statKey] ?? 0;

    if (delta > 0) {
      const add = Math.min(delta, remaining);
      if (add <= 0) return;
      activeDino.ev[statKey] = currentVal + add;
    } else if (delta < 0) {
      const sub = Math.min(-delta, currentVal);
      if (sub <= 0) return;
      activeDino.ev[statKey] = currentVal - sub;
    }

    const newStats = calculateStats(activeDino);
    activeDino.currentHp = Math.min(newStats.hp, activeDino.currentHp);

    update();
  }

  // 📊 努力値振り分けのリセット（確認ポップアップ付き）
  function handleResetEv() {
    const activeDino = game.dinos.find(d => d.uid === game.activeDinoId);
    if (!activeDino || !activeDino.ev) return;

    const used = (activeDino.ev.atk ?? 0) + (activeDino.ev.hp ?? 0) + (activeDino.ev.spd ?? 0);
    if (used === 0) return;

    const ok = confirm(
      `↺ ${activeDino.name} の努力値振り分け（計 ${used}pt）をリセットしますか？\n` +
      `※獲得済みのポイントはすべて手元に戻ります`
    );
    if (!ok) return;

    activeDino.ev = { atk: 0, hp: 0, spd: 0 };
    const newStats = calculateStats(activeDino);
    activeDino.currentHp = Math.min(newStats.hp, activeDino.currentHp);

    update();
  }

  return {
    handleFeed,
    handleRename,
    handleToggleLock,
    handleSetPartner,
    handleShowPedigree,
    handleAdjustEv,
    handleResetEv
  };
}
