import { RelicDefinition } from './types';

export const ALL_RELICS: RelicDefinition[] = [
  {
    id: 'RELIC_PILLAR_OF_FIRE',
    name: '西奈火柱余烬',
    rarity: 'COVENANT',
    synergyTag: 'FIRE_PILLAR',
    description: '【火柱流核心】每当对敌人施加“灼烧”时，立即对所有灼烧中的敌人造成 6 点神圣真伤，并为全队提供 3 点圣盾。',
    trigger: 'ON_STATUS_APPLIED',
  },
  {
    id: 'RELIC_BRONZE_SERPENT',
    name: '摩西的青铜蛇',
    rarity: 'COVENANT',
    synergyTag: 'MARTYR_REFLECT',
    description: '【殉道反伤流】回合开始时，净化我方全员身上的“中毒/灼烧”，每净化 1 层便对敌方前排造成 12 点反噬伤害并恢复 2 点信力。',
    trigger: 'ON_TURN_START',
  },
  {
    id: 'RELIC_RAM_HORN',
    name: '耶利哥羊角号',
    rarity: 'RARE',
    synergyTag: 'SHOFAR_ECHO',
    description: '【号角共鸣流】每使用 3 次技能，自动吹响神圣号角：使敌方全体护盾归零，并安抚我方全员 12 点灵性压力。',
    trigger: 'ON_SKILL_USED',
  },
  {
    id: 'RELIC_AARON_BREASTPLATE',
    name: '大祭司十二宝石胸牌',
    rarity: 'RARE',
    synergyTag: 'SHOFAR_ECHO',
    description: '每当有英雄灵性压力突破 80 时，消耗 5 点信力为其抵消 25 点压力，防止灵魂崩溃。',
    trigger: 'ON_STRESS_SPIKE',
  },
  {
    id: 'RELIC_BUDDING_ROD',
    name: '亚伦发芽的杖',
    rarity: 'COVENANT',
    synergyTag: 'SHOFAR_ECHO',
    description: '【生机流核心】每回合开始时，全队恢复 5 点生命值，且约柜信力上限提升至 120。',
    trigger: 'ON_TURN_START',
  },
  {
    id: 'RELIC_GIDEON_TORCH',
    name: '基甸的瓦瓶火把',
    rarity: 'RARE',
    synergyTag: 'FIRE_PILLAR',
    description: '每场战斗第 1 回合，对敌方全体施加 2 层【灼烧】并震撼敌军（首回合我方全员获得 10 点圣盾）。',
    trigger: 'ON_TURN_START',
  },
  {
    id: 'RELIC_DAVID_SLING',
    name: '以拉谷投石索',
    rarity: 'RARE',
    synergyTag: 'MARTYR_REFLECT',
    description: '每使用 3 次技能，自动向生命值最高的敌人投掷飞石，造成 24 点无视护盾的精准打击。',
    trigger: 'ON_SKILL_USED',
  },
  {
    id: 'RELIC_MERCY_SEAT',
    name: '施恩座金翼残片',
    rarity: 'COVENANT',
    synergyTag: 'SHOFAR_ECHO',
    description: '每当触发“灵魂试炼”时，先知觉醒（圣灵充满）的基础概率额外提高 35%。',
    trigger: 'ON_STRESS_SPIKE',
  },
];

// 兼容初始默认圣物
export const COVENANT_RELICS: RelicDefinition[] = [ALL_RELICS[0]];
