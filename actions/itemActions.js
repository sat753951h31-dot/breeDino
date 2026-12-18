import { calculateStats } from "../systems/stats.js";
import { getSizeLabel } from "../ui/labels.js";
import * as traitModule from "../data/traits.js";

const { getTraitData } = traitModule;

// 貴重アイテムの使用（特性変更の果実・個体値強化の秘薬・体格変化の薬）
export function createItemActions(ctx) {
  const { game, update, addLog, canAct } = ctx;

  // 🎲 特性変更の果実を使用
  function handleUseTraitFruit(targetDinoId = game.activeDinoId) {
    if (!canAct()) return;
    if ((game.items?.traitFruit ?? 0) <= 0) return;

    const targetDino = game.dinos.find(d => d.uid === targetDinoId);
    if (!targetDino) return;

    const rawTraits = traitModule.TRAITS ?? traitModule.default ?? {};
    const traitList = Array.isArray(rawTraits) ? rawTraits : Object.values(rawTraits);
    const candidates = traitList.filter(t => t.id !== targetDino.trait);
    if (candidates.length === 0) return;

    const oldTrait = getTraitData(targetDino.trait);
    const nextTrait = candidates[Math.floor(Math.random() * candidates.length)];

    const ok = confirm(
      `⚠️ 【貴重品の使用確認】\n` +
      `「🎲 特性変更の果実」を 1個 消費して、${targetDino.name} の特性を変更しますか？\n\n` +
      `現在の特性：${oldTrait.icon} ${oldTrait.name}（${oldTrait.desc}）\n` +
      `※別のランダムな特性へ上書きされます`
    );
    if (!ok) return;

    game.items.traitFruit--;
    game.stats.itemsUsed = (game.stats.itemsUsed ?? 0) + 1;
    targetDino.trait = nextTrait.id;

    const newStats = calculateStats(targetDino);
    targetDino.currentHp = Math.min(newStats.hp, targetDino.currentHp);

    addLog(`🎲 【特性変化】${targetDino.name} の特性が「${oldTrait.name}」から「${nextTrait.icon} ${nextTrait.name}」に変化した！`);
    alert(`🎲 特性が変化しました！\n\n新しい特性：${nextTrait.icon} ${nextTrait.name}\n効果：${nextTrait.desc}`);

    const activeEl = document.getElementById("activeDino");
    if (activeEl) activeEl.dataset.renderedUid = "";
    update();
  }

  // 💉 個体値強化の秘薬を使用（通常100 / 変異150 / 超過IV切り下げ防止）
  function handleUseIvElixir(targetDinoId = game.activeDinoId) {
    if (!canAct()) return;
    if ((game.items?.ivElixir ?? 0) <= 0) return;

    const targetDino = game.dinos.find(d => d.uid === targetDinoId);
    if (!targetDino) return;

    const maxIv = targetDino.mutant ? 150 : 100;
    const curAtk = targetDino.atkIv ?? 0;
    const curHp = targetDino.hpIv ?? 0;
    const curSpd = targetDino.spdIv ?? 0;

    if (curAtk >= maxIv && curHp >= maxIv && curSpd >= maxIv) {
      const extraHint = !targetDino.mutant ? "\n（※突然変異個体【MUTANT】のみ上限150まで強化できます）" : "";
      alert(`${targetDino.name} の個体値（IV）はすでに上限（${maxIv}）に達しています！${extraHint}`);
      return;
    }

    const ok = confirm(
      `⚠️ 【貴重品の使用確認】\n` +
      `「💉 個体値強化の秘薬」を 1個 消費して、${targetDino.name} を強化しますか？\n\n` +
      `現在の個体値：ATK ${curAtk} / HP ${curHp} / SPD ${curSpd}\n` +
      `※上限（${maxIv}）未満の個体値が +10 上昇します（すでに${maxIv}以上の数値は維持されます）`
    );
    if (!ok) return;

    game.items.ivElixir--;
    game.stats.itemsUsed = (game.stats.itemsUsed ?? 0) + 1;

    targetDino.atkIv = Math.max(curAtk, Math.min(maxIv, curAtk + 10));
    targetDino.hpIv = Math.max(curHp, Math.min(maxIv, curHp + 10));
    targetDino.spdIv = Math.max(curSpd, Math.min(maxIv, curSpd + 10));

    const newStats = calculateStats(targetDino);
    targetDino.currentHp = Math.min(newStats.hp, targetDino.currentHp + 50);

    addLog(`💉 【個体値強化】${targetDino.name} のIVが上昇！（ATK:${targetDino.atkIv} / HP:${targetDino.hpIv} / SPD:${targetDino.spdIv}）`);
    alert(`💉 個体値が強化されました！\n\nATK IV: ${targetDino.atkIv} / HP IV: ${targetDino.hpIv} / SPD IV: ${targetDino.spdIv}`);

    const activeEl = document.getElementById("activeDino");
    if (activeEl) activeEl.dataset.renderedUid = "";
    update();
  }

  // 📏 体格変化の薬を使用
  function handleUseSizePotion(targetDinoId = game.activeDinoId) {
    if (!canAct()) return;
    if ((game.items?.sizePotion ?? 0) <= 0) return;

    const targetDino = game.dinos.find(d => d.uid === targetDinoId);
    if (!targetDino) return;

    const allSizes = ["small", "normal", "large", "giant"];
    const candidates = allSizes.filter(s => s !== targetDino.size);
    const nextSize = candidates[Math.floor(Math.random() * candidates.length)];

    const currentLabel = getSizeLabel(targetDino.size);
    const nextLabel = getSizeLabel(nextSize);

    const ok = confirm(
      `⚠️ 【貴重品の使用確認】\n` +
      `「📏 体格変化の薬」を 1個 消費して、${targetDino.name} の体格を変化させますか？\n\n` +
      `現在の体格：${currentLabel}\n` +
      `※小型・中型・大型・巨大の中からランダムで別のサイズに変化します`
    );
    if (!ok) return;

    game.items.sizePotion--;
    game.stats.itemsUsed = (game.stats.itemsUsed ?? 0) + 1;
    targetDino.size = nextSize;

    const newStats = calculateStats(targetDino);
    targetDino.currentHp = Math.min(newStats.hp, targetDino.currentHp);

    addLog(`📏 【体格変化】${targetDino.name} の体格が「${currentLabel}」から「${nextLabel}」に変化した！`);
    alert(`📏 体格が変化しました！\n\n新しい体格：${nextLabel}`);

    const activeEl = document.getElementById("activeDino");
    if (activeEl) activeEl.dataset.renderedUid = "";
    update();
  }

  return {
    handleUseTraitFruit,
    handleUseIvElixir,
    handleUseSizePotion
  };
}
