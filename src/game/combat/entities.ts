import { Combatant, Skill } from './types';

export const ALL_HERO_SKILLS: Skill[] = [
  // ================= 约书亚 (HERO_JOSHUA) =================
  {
    id: 'SK_SUN_STAND_STILL',
    heroId: 'HERO_JOSHUA',
    name: '基遍之刃',
    level: 0,
    isStarter: true,
    description: '【1-2号位→打敌1-2】造成 120% 伤害，自身获得 8 点圣盾。',
    faithCost: 0,
    validPositions: [1, 2],
    targetPositions: [1, 2],
    targetType: 'ENEMY_SINGLE',
    damageMultiplier: 1.2,
    shieldAmount: 8,
  },
  {
    id: 'SK_HOLY_CHARGE',
    heroId: 'HERO_JOSHUA',
    name: '烈火突袭',
    level: 0,
    isStarter: true,
    description: '【1-3号位→打敌1-2】向前冲锋 1 格，造成 145% 伤害并附加 2 层【灼烧】。',
    faithCost: 10,
    validPositions: [1, 2, 3],
    targetPositions: [1, 2],
    targetType: 'ENEMY_SINGLE',
    damageMultiplier: 1.45,
    applyStatus: { type: 'BURN', stacks: 2, duration: 3 },
    moveSelf: -1,
  },
  {
    id: 'SK_JERICHO_BREACH',
    heroId: 'HERO_JOSHUA',
    name: '破城震击',
    level: 0,
    isStarter: false,
    description: '【1号位→打敌1】造成 160% 伤害，并将目标向后【击退 2 格】打乱敌阵！',
    faithCost: 8,
    validPositions: [1],
    targetPositions: [1],
    targetType: 'ENEMY_SINGLE',
    damageMultiplier: 1.6,
    displacement: +2,
  },
  {
    id: 'SK_COMMANDER_RALLY',
    heroId: 'HERO_JOSHUA',
    name: '日头停住',
    level: 0,
    isStarter: false,
    description: '【1-4号位】消耗 15 信力，全队获得 14 点圣盾并安抚 12 点灵性压力。',
    faithCost: 15,
    validPositions: [1, 2, 3, 4],
    targetType: 'ALLY_ALL',
    shieldAmount: 14,
    stressDelta: -12,
  },

  // ================= 迦勒 (HERO_CALEB) =================
  {
    id: 'SK_GIANT_SLAYER',
    heroId: 'HERO_CALEB',
    name: '斩巨人重劈',
    level: 0,
    isStarter: true,
    description: '【1-2号位→打敌1-2】造成 140% 伤害；目标有异常状态时伤害额外 +50%。',
    faithCost: 0,
    validPositions: [1, 2],
    targetPositions: [1, 2],
    targetType: 'ENEMY_SINGLE',
    damageMultiplier: 1.4,
  },
  {
    id: 'SK_MARTYR_TAUNT',
    heroId: 'HERO_CALEB',
    name: '以身承毒（殉道）',
    level: 0,
    isStarter: true,
    description: '【1-3号位】主动承受 2 层【中毒】，换取全队 +15 信力与 +10 护盾。',
    faithCost: 0,
    validPositions: [1, 2, 3],
    targetType: 'SELF',
    shieldAmount: 10,
    applyStatus: { type: 'POISON', stacks: 2, duration: 2 },
  },
  {
    id: 'SK_GRAPE_HOOK',
    heroId: 'HERO_CALEB',
    name: '以实各锁链',
    level: 0,
    isStarter: false,
    description: '【1-2号位→打敌2-4】将敌方后排目标强行【拉拽 2 格】至前排，造成 110% 伤害！',
    faithCost: 5,
    validPositions: [1, 2],
    targetPositions: [2, 3, 4],
    targetType: 'ENEMY_SINGLE',
    damageMultiplier: 1.1,
    displacement: -2,
  },
  {
    id: 'SK_HEBRON_FURY',
    heroId: 'HERO_CALEB',
    name: '希伯仑血誓',
    level: 0,
    isStarter: false,
    description: '【1号位→打敌1-2】损失自身 8 点生命，对目标造成 210% 毁灭重击！',
    faithCost: 8,
    validPositions: [1],
    targetPositions: [1, 2],
    targetType: 'ENEMY_SINGLE',
    damageMultiplier: 2.1,
  },

  // ================= 以利亚撒 (HERO_LEVITE) =================
  {
    id: 'SK_INCENSE_PRAYER',
    heroId: 'HERO_LEVITE',
    name: '金香炉代求',
    level: 0,
    isStarter: true,
    description: '【3-4号位】消耗 12 信力，治疗全队 14 点生命并安抚 15 点压力。',
    faithCost: 12,
    validPositions: [3, 4],
    targetType: 'ALLY_ALL',
    healAmount: 14,
    stressDelta: -15,
  },
  {
    id: 'SK_PURIFYING_FLAME',
    heroId: 'HERO_LEVITE',
    name: '祭坛圣火',
    level: 0,
    isStarter: true,
    description: '【2-4号位】对敌方全体施加 2 层【灼烧】，并凝聚 8 点信力。',
    faithCost: 0,
    validPositions: [2, 3, 4],
    targetType: 'ENEMY_ALL',
    damageMultiplier: 0.6,
    applyStatus: { type: 'BURN', stacks: 2, duration: 3 },
  },
  {
    id: 'SK_URIM_JUDGMENT',
    heroId: 'HERO_LEVITE',
    name: '乌陵神谕',
    level: 0,
    isStarter: false,
    description: '【3-4号位→打敌2-4】精准打击敌方后排，造成 150% 神圣伤害并安抚自身 10 压力。',
    faithCost: 8,
    validPositions: [3, 4],
    targetPositions: [2, 3, 4],
    targetType: 'ENEMY_SINGLE',
    damageMultiplier: 1.5,
    stressDelta: -10,
  },
  {
    id: 'SK_ATONEMENT_BLOOD',
    heroId: 'HERO_LEVITE',
    name: '赎罪日洒血',
    level: 0,
    isStarter: false,
    description: '【3-4号位】消耗 18 信力，大幅治疗全队 24 点生命值。',
    faithCost: 18,
    validPositions: [3, 4],
    targetType: 'ALLY_ALL',
    healAmount: 24,
  },

  // ================= 比撒列 (HERO_BEZALEL) =================
  {
    id: 'SK_ARK_BARRIER',
    heroId: 'HERO_BEZALEL',
    name: '皂荚木圣盾',
    level: 0,
    isStarter: true,
    description: '【3-4号位】为全队提供 14 点圣盾，并凝聚 6 点信力。',
    faithCost: 0,
    validPositions: [3, 4],
    targetType: 'ALLY_ALL',
    shieldAmount: 14,
  },
  {
    id: 'SK_BLINDING_GLORY',
    heroId: 'HERO_BEZALEL',
    name: '施恩座荣光',
    level: 0,
    isStarter: true,
    description: '【4号位】消耗 20 信力，对敌方全体造成 180% 伤害并安抚全队 20 压力。',
    faithCost: 20,
    validPositions: [4],
    targetType: 'ENEMY_ALL',
    damageMultiplier: 1.8,
    stressDelta: -20,
  },
  {
    id: 'SK_CHERUBIM_GUST',
    heroId: 'HERO_BEZALEL',
    name: '基路伯旋风',
    level: 0,
    isStarter: false,
    description: '【2-4号位→打敌1-3】造成 110% 伤害，将目标【击退 1 格】并附加 1 层【灼烧】。',
    faithCost: 6,
    validPositions: [2, 3, 4],
    targetPositions: [1, 2, 3],
    targetType: 'ENEMY_SINGLE',
    damageMultiplier: 1.1,
    displacement: +1,
    applyStatus: { type: 'BURN', stacks: 1, duration: 2 },
  },
  {
    id: 'SK_MENORAH_LIGHT',
    heroId: 'HERO_BEZALEL',
    name: '金灯台长明',
    level: 0,
    isStarter: false,
    description: '【3-4号位】向后撤退 1 格，立即恢复 18 点约柜信力！',
    faithCost: 0,
    validPositions: [3, 4],
    targetType: 'SELF',
    moveSelf: +1,
  },

  // ================= [可解锁新英雄] 牧羊少年大卫 (HERO_DAVID) =================
  {
    id: 'SK_DAVID_SLING_SHOT',
    heroId: 'HERO_DAVID',
    name: '溪石飞蝗',
    level: 0,
    isStarter: true,
    description: '【3-4号位→打敌1-4】全射程精准狙击，造成 135% 伤害（无视站位限制）。',
    faithCost: 0,
    validPositions: [3, 4],
    targetPositions: [1, 2, 3, 4],
    targetType: 'ENEMY_SINGLE',
    damageMultiplier: 1.35,
  },
  {
    id: 'SK_DAVID_HARP_PSALM',
    heroId: 'HERO_DAVID',
    name: '伯利恒竖琴诗篇',
    level: 0,
    isStarter: true,
    description: '【2-4号位】安抚全队 18 点灵性压力，并凝聚 10 点约柜信力。',
    faithCost: 0,
    validPositions: [2, 3, 4],
    targetType: 'ALLY_ALL',
    stressDelta: -18,
  },
  {
    id: 'SK_DAVID_GOLIATH_FALL',
    heroId: 'HERO_DAVID',
    name: '歌利亚陨落',
    level: 0,
    isStarter: false,
    description: '【3-4号位→打敌1-4】消耗 14 信力，对目标造成 230% 致命额头重击！',
    faithCost: 14,
    validPositions: [3, 4],
    targetPositions: [1, 2, 3, 4],
    targetType: 'ENEMY_SINGLE',
    damageMultiplier: 2.3,
  },

  // ================= [可解锁新英雄] 拿细耳人参孙 (HERO_SAMSON) =================
  {
    id: 'SK_SAMSON_JAWBONE',
    heroId: 'HERO_SAMSON',
    name: '驴腮骨横扫',
    level: 0,
    isStarter: true,
    description: '【1-2号位】横扫敌方全体，造成 95% 物理伤害并向前冲锋 1 格。',
    faithCost: 5,
    validPositions: [1, 2],
    targetType: 'ENEMY_ALL',
    damageMultiplier: 0.95,
    moveSelf: -1,
  },
  {
    id: 'SK_SAMSON_LION_TEAR',
    heroId: 'HERO_SAMSON',
    name: '亭拿撕狮',
    level: 0,
    isStarter: true,
    description: '【1号位→打敌1】徒手撕裂敌方前排，造成 175% 巨力伤害（自身压力 +8）。',
    faithCost: 0,
    validPositions: [1],
    targetPositions: [1],
    targetType: 'ENEMY_SINGLE',
    damageMultiplier: 1.75,
    stressDelta: +8,
  },
  {
    id: 'SK_SAMSON_PILLAR_COLLAPSE',
    heroId: 'HERO_SAMSON',
    name: '大衮神庙倾覆',
    level: 0,
    isStarter: false,
    description: '【1号位】消耗 20 信力与自身 20 点生命，对敌方全体造成 240% 毁灭打击！',
    faithCost: 20,
    validPositions: [1],
    targetType: 'ENEMY_ALL',
    damageMultiplier: 2.4,
  },
];

export interface HeroCatalogEntry {
  id: string;
  name: string;
  title: string;
  roleDesc: string;
  unlockCost: number;
  baseHp: number;
  baseAtk: number;
  preferredPos: number;
}

export const HERO_CATALOG: HeroCatalogEntry[] = [
  { id: 'HERO_JOSHUA', name: '约书亚', title: '嫩的儿子 · 先锋统帅', roleDesc: '前排均衡重装 / 护盾与击退控制', unlockCost: 0, baseHp: 85, baseAtk: 16, preferredPos: 1 },
  { id: 'HERO_CALEB', name: '迦勒', title: '希伯仑征服者 · 狂信战士', roleDesc: '前排高攻处决 / 拉拽后排 / 殉道承毒', unlockCost: 0, baseHp: 75, baseAtk: 20, preferredPos: 2 },
  { id: 'HERO_LEVITE', name: '以利亚撒', title: '利未大祭司 · 圣言牧者', roleDesc: '后排群疗降压 / 圣火灼烧铺场', unlockCost: 0, baseHp: 55, baseAtk: 11, preferredPos: 3 },
  { id: 'HERO_BEZALEL', name: '比撒列', title: '圣所工匠 · 约柜守护者', roleDesc: '后排全队圣盾 / 施恩座AOE爆发', unlockCost: 0, baseHp: 60, baseAtk: 12, preferredPos: 4 },
  { id: 'HERO_DAVID', name: '大卫', title: '伯利恒牧羊人 · 圣咏狙击手', roleDesc: '后排全屏狙击 / 竖琴零消耗安抚压力', unlockCost: 100, baseHp: 58, baseAtk: 19, preferredPos: 4 },
  { id: 'HERO_SAMSON', name: '参孙', title: '拿细耳力士 · 狂暴毁灭者', roleDesc: '前排极致物理AOE / 舍身爆发输出', unlockCost: 150, baseHp: 95, baseAtk: 23, preferredPos: 1 },
];

export function upgradeSkill(skill: Skill): Skill {
  if (skill.level >= 1) return skill;
  const newFaithCost = Math.max(0, skill.faithCost - 3);
  const newMult = skill.damageMultiplier ? Number((skill.damageMultiplier + 0.35).toFixed(2)) : undefined;
  const newHeal = skill.healAmount ? skill.healAmount + 7 : undefined;
  const newShield = skill.shieldAmount ? skill.shieldAmount + 6 : undefined;

  return {
    ...skill,
    name: `${skill.name} +1`,
    level: 1,
    faithCost: newFaithCost,
    damageMultiplier: newMult,
    healAmount: newHeal,
    shieldAmount: newShield,
    description: `【淬炼强化】${skill.description}（威力提升，信力消耗降低）`,
  };
}

export function buildPartyFromSelection(selectedHeroIds: string[]): Combatant[] {
  return selectedHeroIds.map((heroId, index) => {
    const meta = HERO_CATALOG.find((h) => h.id === heroId)!;
    const starters = ALL_HERO_SKILLS.filter((s) => s.heroId === heroId && s.isStarter).map((s) => ({ ...s }));
    return {
      id: meta.id,
      name: meta.name,
      title: meta.title,
      isPlayer: true,
      position: index + 1,
      hp: meta.baseHp,
      maxHp: meta.baseHp,
      atk: meta.baseAtk,
      stress: 10,
      state: 'NORMAL',
      statuses: [],
      skills: starters,
    };
  });
}

export function createInitialParty(): Combatant[] {
  return buildPartyFromSelection(['HERO_JOSHUA', 'HERO_CALEB', 'HERO_LEVITE', 'HERO_BEZALEL']);
}

export function createAnakGiantEncounter(): Combatant[] {
  return [
    {
      id: 'ENEMY_AMALEK_RAIDER',
      name: '亚玛力劫掠先锋',
      title: '沙漠铁骑',
      isPlayer: false,
      position: 1,
      hp: 70,
      maxHp: 70,
      atk: 14,
      stress: 0,
      state: 'NORMAL',
      statuses: [],
      skills: [],
      nextIntent: {
        name: '战车冲撞（击退我方前排）',
        type: 'KNOCKBACK_STRIKE',
        value: 14,
      },
    },
    {
      id: 'ENEMY_ANAK_GIANT',
      name: '亚衲族重装巨人',
      title: '希伯仑守卫（精英）',
      isPlayer: false,
      position: 2,
      hp: 145,
      maxHp: 145,
      atk: 22,
      stress: 0,
      state: 'NORMAL',
      statuses: [],
      skills: [],
      nextIntent: {
        name: '巨人咆哮（心智震慑）',
        type: 'STRESS_ATTACK',
        value: 22,
      },
    },
    {
      id: 'ENEMY_BAAL_PRIEST',
      name: '巴力咒术祭司',
      title: '后排蛊惑者（3号位）',
      isPlayer: false,
      position: 3,
      hp: 65,
      maxHp: 65,
      atk: 12,
      stress: 0,
      state: 'NORMAL',
      statuses: [],
      skills: [],
      nextIntent: {
        name: '亵渎低语（需在后排吟唱）',
        type: 'STRESS_ATTACK',
        value: 16,
      },
    },
  ];
}
