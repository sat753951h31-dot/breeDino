// お別れ・一括整理・虹レア結晶還元
export function createReleaseActions(ctx) {
  const {
    game,
    update,
    addLog,
    canAct,
    getBusyExpeditionDinoIds,
    getSelectedMale,
    getSelectedFemale,
    clearSelectedBreedParent,
    getIsRainbowSelectMode,
    setIsRainbowSelectMode,
    selectedRainbowIds
  } = ctx;

  // レア度とレベルに応じたお別れ報酬を計算
  function getReleaseReward(dino) {
    const levelBonus = Math.floor(dino.level / 5);

    switch (dino.rarityType) {
      case "rainbow":
        return { type: "premium", label: "✨ 極上肉", amount: 3 + levelBonus };
      case "purple":
        return { type: "premium", label: "✨ 極上肉", amount: 1 + levelBonus };
      case "blue":
        return { type: "good", label: "🥩 上質肉", amount: 2 + levelBonus };
      default:
        return { type: "raw", label: "🍖 生肉", amount: 2 + levelBonus };
    }
  }

  // 個別お別れ
  function handleRelease(dinoId) {
    if (game.dinos.length <= 1) {
      alert("最後の1体は逃がせません！");
      return;
    }

    if (dinoId === game.activeDinoId) {
      alert("育成中の恐竜は逃がせません！先に別の恐竜をメインに設定してください。");
      return;
    }

    if (dinoId === game.partnerDinoId) {
    alert("💕 つがいとして同行中の恐竜は逃がせません！先に解除してください。");
    return;
    }

    const index = game.dinos.findIndex(d => d.uid === dinoId);
    if (index === -1) return;

    const dino = game.dinos[index];

    if (dino.locked) {
      alert(`🔒「${dino.name}」は保護ロック中のためお別れできません！\n先に🔒ボタンを押してロックを解除してください。`);
      return;
    }

    if (getBusyExpeditionDinoIds().has(dino.uid)) {
      alert("🏕️ 遠征中の恐竜とはお別れできません！");
      return;
    }

    const reward = getReleaseReward(dino);
    const warning = (dino.mutant || dino.color !== "normal" || dino.rarityType === "rainbow")
      ? "⚠️ 【注意】レア個体・特殊個体の可能性があります！\n"
      : "";

    const ok = confirm(
      `${warning}「${dino.name}（Lv.${dino.level}）」とお別れしますか？\n` +
      `獲得アイテム：${reward.label} ×${reward.amount}`
    );
    if (!ok) return;

    clearSelectedBreedParent(dinoId);
    game.dinos.splice(index, 1);
    game.foods[reward.type] = (game.foods[reward.type] ?? 0) + reward.amount;

    addLog(`👋 ${dino.name}（Lv.${dino.level}）とお別れし、${reward.label} ×${reward.amount} を手に入れた`);
    game.stats.dinosReleased++;
    update();
  }

  // 一括お別れ
  function handleBulkRelease() {
    if (!canAct()) return;

    const condition = document.getElementById("bulkReleaseCondition")?.value ?? "white_f0";
    const isF0Only = condition.endsWith("_f0");

    const allowedRarities = condition.startsWith("purple")
      ? ["white", "blue", "purple"]
      : condition.startsWith("blue")
        ? ["white", "blue"]
        : ["white"];

    const busyIds = getBusyExpeditionDinoIds();
    const selectedMale = getSelectedMale();
    const selectedFemale = getSelectedFemale();

    const targets = game.dinos.filter(dino => {
      if (dino.uid === game.activeDinoId) return false;
      if (dino.locked) return false;
      if (busyIds.has(dino.uid)) return false;
      if (dino.uid === selectedMale || dino.uid === selectedFemale) return false;
      if (dino.mutant) return false;
      if (dino.color && dino.color !== "normal") return false;
      if (isF0Only && (dino.generation ?? 0) !== 0) return false;
      if (dino.uid === game.activeDinoId || dino.uid === game.partnerDinoId) return false;

      const r = dino.rarityType ?? "white";
      return allowedRarities.includes(r);
    });

    if (targets.length === 0) {
      alert("条件に合う整理対象の恐竜がいません。\n（育成中・遠征中・ロック中・ミュータント・特殊体色は保護されています）");
      return;
    }

    const labelMap = {
      white_f0: "⚪ 白レア ＆ F0のみ",
      white_all: "⚪ 白レアすべて（全世代）",
      blue_f0: "🔵 青レア以下 ＆ F0のみ",
      blue_all: "🔵 青レア以下すべて（全世代）",
      purple_f0: "🟣 紫レア以下 ＆ F0のみ",
      purple_all: "🟣 紫レア以下すべて（全世代）"
    };

    const ok = confirm(
      `🧹 【一括お別れ確認】\n` +
      `対象条件：${labelMap[condition]}\n` +
      `対象数：${targets.length} 体\n\n` +
      `本当にお別れしてエサ（お肉）に変換しますか？`
    );
    if (!ok) return;

    let rawGain = 0;
    let goodGain = 0;
    let premiumGain = 0;

    targets.forEach(dino => {
      const r = dino.rarityType ?? "white";
      if (r === "purple") premiumGain += 1;
      else if (r === "blue") goodGain += 1;
      else rawGain += 1;
    });

    const targetIds = new Set(targets.map(d => d.uid));
    game.dinos = game.dinos.filter(d => !targetIds.has(d.uid));

    game.foods.raw = (game.foods.raw ?? 0) + rawGain;
    game.foods.good = (game.foods.good ?? 0) + goodGain;
    game.foods.premium = (game.foods.premium ?? 0) + premiumGain;

    const gainTexts = [];
    if (rawGain > 0) gainTexts.push(`🍖 生肉×${rawGain}`);
    if (goodGain > 0) gainTexts.push(`🥩 上質肉×${goodGain}`);
    if (premiumGain > 0) gainTexts.push(`✨ 極上肉×${premiumGain}`);

    addLog(`👋 【一括お別れ】${targets.length} 体の恐竜とお別れし、${gainTexts.join("・")} を手に入れた！`);
    update();
  }

  // 虹レア結晶還元計算
  function getRainbowCrystalReturn(dino) {
    const gen = dino.generation ?? 0;
    return 5 + Math.min(10, gen);
  }

  function handleToggleRainbowMode() {
    setIsRainbowSelectMode(!getIsRainbowSelectMode());
    selectedRainbowIds.clear();
    update();
  }

  function handleToggleRainbowPick(dinoId) {
    if (!getIsRainbowSelectMode()) return;
    if (selectedRainbowIds.has(dinoId)) {
      selectedRainbowIds.delete(dinoId);
    } else {
      selectedRainbowIds.add(dinoId);
    }
    update();
  }

  function handleSelectAllFilteredRainbows(targetIds = []) {
    if (!getIsRainbowSelectMode()) return;
    targetIds.forEach(id => selectedRainbowIds.add(id));
    update();
  }

  function handleClearRainbowPicks() {
    if (!getIsRainbowSelectMode()) return;
    selectedRainbowIds.clear();
    update();
  }

  // 選択した虹レアを生命の結晶へ還元実行
  function handleExecuteRainbowConvert() {
    if (!canAct()) return;
    if (selectedRainbowIds.size === 0) return;

    const busyIds = getBusyExpeditionDinoIds();
    const selectedMale = getSelectedMale();
    const selectedFemale = getSelectedFemale();

    const validTargets = game.dinos.filter(d => {
      if (!selectedRainbowIds.has(d.uid)) return false;
      if ((d.rarityType ?? "white") !== "rainbow") return false;
      if (d.uid === game.activeDinoId) return false;
      if (d.locked || d.mutant) return false;
      if (d.color && d.color !== "normal") return false;
      if (busyIds.has(d.uid)) return false;
      if (d.uid === selectedMale || d.uid === selectedFemale) return false;
      if (d.uid === game.activeDinoId || d.uid === game.partnerDinoId) return false;
      return true;
    });

    if (validTargets.length === 0) {
      selectedRainbowIds.clear();
      update();
      return;
    }

    if (game.dinos.length - validTargets.length < 1) {
      alert("最後の1体は還元できません！");
      return;
    }

    const totalCrystals = validTargets.reduce((sum, d) => sum + getRainbowCrystalReturn(d), 0);
    const nameList = validTargets.map(d => `・${d.name}（F${d.generation ?? 0} / Lv.${d.level}）`).join("\n");

    const ok = confirm(
      `💎 【虹レア結晶還元の最終確認】\n` +
      `以下の ${validTargets.length}体 とお別れして「💎 生命の結晶 ×${totalCrystals}個」に還元しますか？\n\n` +
      `${nameList}`
    );
    if (!ok) return;

    const removeSet = new Set(validTargets.map(d => d.uid));
    game.dinos = game.dinos.filter(d => !removeSet.has(d.uid));

    game.items.breedCrystal = (game.items.breedCrystal ?? 0) + totalCrystals;
    game.stats.crystalsEarned = (game.stats.crystalsEarned ?? 0) + totalCrystals;
    game.stats.dinosReleased = (game.stats.dinosReleased ?? 0) + validTargets.length;

    selectedRainbowIds.clear();
    setIsRainbowSelectMode(false);

    addLog(`💎 【結晶還元】虹レア ${validTargets.length}体 を還元し、「💎 生命の結晶 ×${totalCrystals}個」を獲得した！`);
    alert(`💎 還元完了！\n「生命の結晶 ×${totalCrystals}個」を手に入れました！`);
    update();
  }

  return {
    handleRelease,
    handleBulkRelease,
    getRainbowCrystalReturn,
    handleToggleRainbowMode,
    handleToggleRainbowPick,
    handleSelectAllFilteredRainbows,
    handleClearRainbowPicks,
    handleExecuteRainbowConvert
  };
}
