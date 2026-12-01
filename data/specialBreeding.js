export const SPECIAL_BREEDS = [
  // 1. 小型スピード特化（回避アタッカー向け）
  {
    parents: ["raptor", "compy"],
    result: {
      id: "shadowraptor",
      name: "シャドウラプトル",
      type: "carnivore",
      archetype: "theropod",
      size: "small",
      rarity: 3,
      baseAtk: 42,
      baseHp: 85,
      baseSpd: 65
    }
  },

  // 2. 中型重装甲タイプ（高HP・高攻撃の安定型）
  {
    parents: ["triceratops", "stego"],
    result: {
      id: "aegistops",
      name: "イージストプス",
      type: "herbivore",
      archetype: "ceratopsian",
      size: "normal",
      rarity: 3,
      baseAtk: 68,
      baseHp: 190,
      baseSpd: 22
    }
  },

  // 3. 定番ハイブリッド（ラプトル × ティラノサウルス）
  {
    parents: ["raptor", "trex"],
    result: {
      id: "dragonraptor",
      name: "ドラゴンラプター",
      type: "carnivore",
      archetype: "dragon",
      size: "large",
      rarity: 4,
      baseAtk: 105,
      baseHp: 195,
      baseSpd: 52
    }
  },

  // 4. 大型肉食ハイブリッド（ティラノ × スピノ）
  {
    parents: ["trex", "spino"],
    result: {
      id: "tyrannospino",
      name: "ティラノスピノ",
      type: "carnivore",
      archetype: "theropod",
      size: "large",
      rarity: 4,
      baseAtk: 130,
      baseHp: 250,
      baseSpd: 48
    }
  },

  // 5. 巨大種ハイブリッド（ブラキオ × ギガノト）
  {
    parents: ["brachio", "giganoto"],
    result: {
      id: "gigabrachio",
      name: "ギガブラキオ",
      type: "herbivore",
      archetype: "sauropod",
      size: "giant",
      rarity: 5,
      baseAtk: 155,
      baseHp: 460,
      baseSpd: 26
    }
  },

  // 6. 2段階目の特殊交配（ドラゴンラプター × ギガノトサウルス）
  {
    parents: ["dragonraptor", "giganoto"],
    result: {
      id: "chaosdragon",
      name: "カオスドラゴン",
      type: "carnivore",
      archetype: "dragon",
      size: "giant",
      rarity: 5,
      baseAtk: 190,
      baseHp: 380,
      baseSpd: 60
    }
  },

  // 7. エリアLv.4ハイブリッド（アンキロサウルス × アロサウルス）
  {
    parents: ["ankylo", "allo"],
    result: {
      id: "armored_allo",
      name: "アーマードアロ",
      type: "herbivore",
      archetype: "armored",
      size: "large",
      rarity: 5,
      baseAtk: 175,
      baseHp: 520,
      baseSpd: 42
    }
  },

  // 8. 究極の超耐久ハイブリッド（アンキロサウルス × ギガブラキオ）
  {
    parents: ["ankylo", "gigabrachio"],
    result: {
      id: "fortress_titan",
      name: "フォートレスタイタン",
      type: "herbivore",
      archetype: "armored",
      size: "giant",
      rarity: 5,
      baseAtk: 210,
      baseHp: 850,
      baseSpd: 25
    }
  },

  // 9. エリアLv.5頂点ハイブリッド（ケツァルコアトルス × オメガレックス）
  {
    parents: ["quetzal", "omega_rex"],
    result: {
      id: "sky_overlord",
      name: "スカイオーバーロード",
      type: "pterosaur",
      archetype: "dragon",
      size: "giant",
      rarity: 5,
      baseAtk: 280,
      baseHp: 780,
      baseSpd: 75
    }
  },

  // 10. 全交配ツリーの最終到達点（カオスドラゴン × オメガレックス）
  {
    parents: ["chaosdragon", "omega_rex"],
    result: {
      id: "genesis_dragon",
      name: "ジェネシスドラゴン",
      type: "carnivore",
      archetype: "dragon",
      size: "giant",
      rarity: 6,
      baseAtk: 350,
      baseHp: 980,
      baseSpd: 85
    }
  },

  // 11. 草食突撃ハイブリッド（パキケファロ × トリケラトプス）
  {
    parents: ["pachy", "triceratops"],
    result: {
      id: "ceratops_king",
      name: "ケラトプスキング",
      type: "herbivore",
      archetype: "ceratopsian",
      size: "large",
      rarity: 4,
      baseAtk: 135,
      baseHp: 340,
      baseSpd: 36
    }
  },

  // 12. 翼竜ハイブリッド（プテラノドン × ケツァルコアトルス）
  {
    parents: ["pteranodon", "quetzal"],
    result: {
      id: "storm_wyvern",
      name: "ストームワイバーン",
      type: "pterosaur",
      archetype: "pterosaur",
      size: "giant",
      rarity: 5,
      baseAtk: 215,
      baseHp: 490,
      baseSpd: 82
    }
  },

  // 13. 鋭爪の草食ハイブリッド（テリジノサウルス × アンキロサウルス）
  {
    parents: ["therizino", "ankylo"],
    result: {
      id: "scythe_titan",
      name: "サイスタイタン",
      type: "herbivore",
      archetype: "armored",
      size: "giant",
      rarity: 5,
      baseAtk: 245,
      baseHp: 680,
      baseSpd: 44
    }
  },

  // 14. 高速肉食ハイブリッド（カルノタウルス × スピノサウルス）
  {
    parents: ["carno", "spino"],
    result: {
      id: "inferno_rex",
      name: "インフェルノレックス",
      type: "carnivore",
      archetype: "theropod",
      size: "giant",
      rarity: 5,
      baseAtk: 230,
      baseHp: 470,
      baseSpd: 68
    }
  },

  // 15. 海生ハイブリッド第1段階（プレシオサウルス × モササウルス）
  {
    parents: ["plesio", "mosasaurus"],
    result: {
      id: "kronosaurus",
      name: "クロノサウルス",
      type: "marine",
      archetype: "theropod",
      size: "giant",
      rarity: 5,
      baseAtk: 185,
      baseHp: 560,
      baseSpd: 52
    }
  },

  // 16. 海生ハイブリッド頂点（クロノサウルス × リヴァイアサン）
  {
    parents: ["kronosaurus", "leviathan"],
    result: {
      id: "abyss_leviathan",
      name: "アビスリヴァイアサン",
      type: "marine",
      archetype: "dragon",
      size: "giant",
      rarity: 6,
      baseAtk: 310,
      baseHp: 890,
      baseSpd: 76
    }
  },

  // 17. 天空の翼竜頂点（ストームワイバーン × スカイオーバーロード）
  {
    parents: ["storm_wyvern", "sky_overlord"],
    result: {
      id: "tempest_dragon",
      name: "テンペストドラゴン",
      type: "pterosaur",
      archetype: "dragon",
      size: "giant",
      rarity: 6,
      baseAtk: 335,
      baseHp: 860,
      baseSpd: 95
    }
  },
  // 18. 毒牙の小型スピードハイブリッド（ディロフォサウルス × ラプトル）
  {
    parents: ["dilopho", "raptor"],
    result: {
      id: "venom_raptor",
      name: "ヴェノムラプター",
      type: "carnivore",
      archetype: "theropod",
      size: "small",
      rarity: 3,
      baseAtk: 48,
      baseHp: 80,
      baseSpd: 62
    }
  },

  // 19. 共鳴の角竜ハイブリッド（パラサウロロフス × トリケラトプス）
  {
    parents: ["parasaur", "triceratops"],
    result: {
      id: "sonic_horn",
      name: "ソニックホーン",
      type: "herbivore",
      archetype: "ceratopsian",
      size: "normal",
      rarity: 3,
      baseAtk: 64,
      baseHp: 175,
      baseSpd: 40
    }
  },

  // 20. 水陸両用の高速肉食ハイブリッド（バリオニクス × スピノサウルス）
  {
    parents: ["baryonyx", "spino"],
    result: {
      id: "swamp_drake",
      name: "スワンプドレイク",
      type: "carnivore",
      archetype: "theropod",
      size: "large",
      rarity: 4,
      baseAtk: 125,
      baseHp: 245,
      baseSpd: 55
    }
  },

  // 21. 超巨大雷竜ハイブリッド（ディプロドクス × ブラキオサウルス）
  {
    parents: ["diplodocus", "brachio"],
    result: {
      id: "thunder_sauropod",
      name: "サンダーブロント",
      type: "herbivore",
      archetype: "sauropod",
      size: "giant",
      rarity: 5,
      baseAtk: 165,
      baseHp: 580,
      baseSpd: 30
    }
  },

  // 22. 紅蓮の暴君ハイブリッド（カルカロドントサウルス × ギガノトサウルス）
  {
    parents: ["carcharo", "giganoto"],
    result: {
      id: "crimson_emperor",
      name: "クリムゾンエンペラー",
      type: "carnivore",
      archetype: "theropod",
      size: "giant",
      rarity: 5,
      baseAtk: 245,
      baseHp: 510,
      baseSpd: 48
    }
  },

  // 23. 蒼穹の巨翼ハイブリッド（ハツェゴプテリクス × ケツァルコアトルス）
  {
    parents: ["hatzegopteryx", "quetzal"],
    result: {
      id: "sky_emperor",
      name: "スカイエンペラー",
      type: "pterosaur",
      archetype: "pterosaur",
      size: "giant",
      rarity: 5,
      baseAtk: 260,
      baseHp: 620,
      baseSpd: 84
    }
  },

  // 24. 異種交配：重装甲海亀ハイブリッド（アーケロン × アンキロサウルス）
  {
    parents: ["archelon", "ankylo"],
    result: {
      id: "fortress_turtle",
      name: "フォートレスタートル",
      type: "marine",
      archetype: "armored",
      size: "large",
      rarity: 5,
      baseAtk: 140,
      baseHp: 480,
      baseSpd: 32
    }
  },

  // 25. 深淵の海神ハイブリッド（エラスモサウルス × アビスリヴァイアサン）
  {
    parents: ["elasmosaurus", "abyss_leviathan"],
    result: {
      id: "poseidon_dragon",
      name: "ポセイドンドラゴン",
      type: "marine",
      archetype: "dragon",
      size: "giant",
      rarity: 6,
      baseAtk: 345,
      baseHp: 960,
      baseSpd: 82
    }
  },

  // 26. 角牙の暴君ハイブリッド（ケラトサウルス × ティラノサウルス）
  {
    parents: ["cerato", "trex"],
    result: {
      id: "horned_tyrant",
      name: "ホーンタイラント",
      type: "carnivore",
      archetype: "theropod",
      size: "large",
      rarity: 4,
      baseAtk: 135,
      baseHp: 260,
      baseSpd: 46
    }
  },

  // 27. 背棘の巨獣ハイブリッド（アクロカントサウルス × スピノサウルス）
  {
    parents: ["acrocantho", "spino"],
    result: {
      id: "spine_colossus",
      name: "スパインコロッサス",
      type: "carnivore",
      archetype: "theropod",
      size: "giant",
      rarity: 5,
      baseAtk: 240,
      baseHp: 530,
      baseSpd: 45
    }
  },

  // 28. 剣棘の重装ハイブリッド（ケントロサウルス × ステゴサウルス）
  {
    parents: ["kentrosaurus", "stego"],
    result: {
      id: "spike_fortress",
      name: "スパイクフォートレス",
      type: "herbivore",
      archetype: "armored",
      size: "large",
      rarity: 4,
      baseAtk: 110,
      baseHp: 290,
      baseSpd: 30
    }
  },

  // 29. 大地の超巨神ハイブリッド（アルゼンチノサウルス × サンダーブロント）
  {
    parents: ["argentinosaurus", "thunder_sauropod"],
    result: {
      id: "gaia_titan",
      name: "ガイアタイタン",
      type: "herbivore",
      archetype: "sauropod",
      size: "giant",
      rarity: 6,
      baseAtk: 290,
      baseHp: 1050,
      baseSpd: 36
    }
  },

  // 30. 疾風の小型翼竜ハイブリッド（アヌログナトゥス × ディモルフォドン）
  {
    parents: ["anurognathus", "dimorphodon"],
    result: {
      id: "fairy_wing",
      name: "フェアリーウィング",
      type: "pterosaur",
      archetype: "pterosaur",
      size: "small",
      rarity: 3,
      baseAtk: 62,
      baseHp: 135,
      baseSpd: 74
    }
  },

  // 31. 彩冠の翼竜ハイブリッド（トゥパンダクティルス × タペヤラ）
  {
    parents: ["tupandactylus", "tapejara"],
    result: {
      id: "crest_sovereign",
      name: "クレストソブリン",
      type: "pterosaur",
      archetype: "pterosaur",
      size: "large",
      rarity: 4,
      baseAtk: 145,
      baseHp: 320,
      baseSpd: 78
    }
  },

  // 32. 烈風の翼竜王ハイブリッド（オルニトケイルス × スカイエンペラー）
  {
    parents: ["ornithocheirus", "sky_emperor"],
    result: {
      id: "gale_emperor",
      name: "ゲイルエンペラー",
      type: "pterosaur",
      archetype: "dragon",
      size: "giant",
      rarity: 6,
      baseAtk: 315,
      baseHp: 790,
      baseSpd: 96
    }
  },

  // 33. 螺旋刃の古代魚ハイブリッド（ヘリコプリオン × ダンクルオステウス）
  {
    parents: ["helicoprion", "dunkle"],
    result: {
      id: "sawblade_shark",
      name: "ソーブレイドシャーク",
      type: "marine",
      archetype: "theropod",
      size: "large",
      rarity: 4,
      baseAtk: 155,
      baseHp: 360,
      baseSpd: 58
    }
  },

  // 34. 巨鯨の深海王ハイブリッド（バシロサウルス × ショニサウルス）
  {
    parents: ["basilosaurus", "shonisaurus"],
    result: {
      id: "ocean_titan",
      name: "オーシャンタイタン",
      type: "marine",
      archetype: "sauropod",
      size: "giant",
      rarity: 5,
      baseAtk: 215,
      baseHp: 640,
      baseSpd: 50
    }
  },

  // 35. 陸海の神話融合（ジェネシスドラゴン × ポセイドンドラゴン）
  {
    parents: ["genesis_dragon", "poseidon_dragon"],
    result: {
      id: "astral_hydra",
      name: "アストラルヒドラ",
      type: "carnivore",
      archetype: "dragon",
      size: "giant",
      rarity: 6,
      baseAtk: 390,
      baseHp: 1120,
      baseSpd: 92
    }
  },
  // 36. 疾風の鉤爪ハイブリッド（デイノニクス × シャドウラプトル）
  {
    parents: ["deinonychus", "shadowraptor"],
    result: {
      id: "claw_assassin",
      name: "クロウアサシン",
      type: "carnivore",
      archetype: "theropod",
      size: "small",
      rarity: 4,
      baseAtk: 75,
      baseHp: 125,
      baseSpd: 78
    }
  },

  // 37. 深紅の覇王ハイブリッド（タルボサウルス × ティラノサウルス）
  {
    parents: ["tarbosaurus", "trex"],
    result: {
      id: "crimson_tyrant",
      name: "クリムゾンタイラント",
      type: "carnivore",
      archetype: "theropod",
      size: "giant",
      rarity: 5,
      baseAtk: 225,
      baseHp: 480,
      baseSpd: 44
    }
  },

  // 38. 王冠の角竜ハイブリッド（スティラコサウルス × ケラトプスキング）
  {
    parents: ["styracosaurus", "ceratops_king"],
    result: {
      id: "crown_ceratops",
      name: "クラウンケラトプス",
      type: "herbivore",
      archetype: "ceratopsian",
      size: "large",
      rarity: 5,
      baseAtk: 180,
      baseHp: 460,
      baseSpd: 40
    }
  },

  // 39. 響鳴の冠竜ハイブリッド（コリトサウルス × ソニックホーン）
  {
    parents: ["corythosaurus", "sonic_horn"],
    result: {
      id: "echo_singer",
      name: "エコーシンガー",
      type: "herbivore",
      archetype: "theropod",
      size: "large",
      rarity: 4,
      baseAtk: 120,
      baseHp: 310,
      baseSpd: 52
    }
  },

  // 40. 震天の雷竜ハイブリッド（アパトサウルス × ディプロドクス）
  {
    parents: ["apatosaurus", "diplodocus"],
    result: {
      id: "quake_bronto",
      name: "クエイクブロント",
      type: "herbivore",
      archetype: "sauropod",
      size: "giant",
      rarity: 5,
      baseAtk: 185,
      baseHp: 650,
      baseSpd: 28
    }
  },

  // 41. 剃刀の極小翼竜ハイブリッド（ニクトサウルス × フェアリーウィング）
  {
    parents: ["nyctosaurus", "fairy_wing"],
    result: {
      id: "blade_wing",
      name: "ブレイドウィング",
      type: "pterosaur",
      archetype: "pterosaur",
      size: "small",
      rarity: 4,
      baseAtk: 85,
      baseHp: 170,
      baseSpd: 88
    }
  },

  // 42. 鋼嘴の翼竜ハイブリッド（ズンガリプテルス × アンハングエラ）
  {
    parents: ["dsungaripterus", "anhanguera"],
    result: {
      id: "iron_beak",
      name: "アイアンビーク",
      type: "pterosaur",
      archetype: "pterosaur",
      size: "large",
      rarity: 4,
      baseAtk: 150,
      baseHp: 340,
      baseSpd: 72
    }
  },

  // 43. 深淵の巨鮫ハイブリッド（メガロドン × ソーブレイドシャーク）
  {
    parents: ["megalodon", "sawblade_shark"],
    result: {
      id: "abyss_shark",
      name: "アビスシャーク",
      type: "marine",
      archetype: "theropod",
      size: "giant",
      rarity: 5,
      baseAtk: 245,
      baseHp: 560,
      baseSpd: 64
    }
  },

  // 44. 大海嘯の海竜ハイブリッド（ティロサウルス × オーシャンタイタン）
  {
    parents: ["tylosa", "ocean_titan"],
    result: {
      id: "tidal_serpent",
      name: "タイダルサーペント",
      type: "marine",
      archetype: "sauropod",
      size: "giant",
      rarity: 6,
      baseAtk: 295,
      baseHp: 820,
      baseSpd: 62
    }
  },

  // 45. 陸・海・空の究極神話融合（アストラルヒドラ × テンペストドラゴン）
  {
    parents: ["astral_hydra", "tempest_dragon"],
    result: {
      id: "omega_bahamut",
      name: "オメガバハムート",
      type: "carnivore",
      archetype: "dragon",
      size: "giant",
      rarity: 6,
      baseAtk: 430,
      baseHp: 1250,
      baseSpd: 105
    }
  }

];
