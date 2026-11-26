import {
  AuxiliaryTroopId,
  CampBuildingId,
  CombatRunModifiers,
  TabernacleEra,
} from '../combat/types';
import { ALL_SUPPLIES, MAX_SUPPLIES, SupplyDefinition } from '../combat/supplies';
import { getLawById, MAX_ENACTED_LAWS, summarizeLawPassives } from './laws';

export interface CaravanState {
  era: TabernacleEra;
  followers: number;
  maxFollowersReached: number;
  rations: number;
  maxRations: number;
  templeGold: number;
  hope: number;
  murmuring: number;
  buildings: Record<CampBuildingId, number>;
  activeLaws: string[];
  auxiliary: {
    id: AuxiliaryTroopId;
    tier: number;
  } | null;
  campActionPointsLeft: number;
  fatiguePenaltyNextFight: boolean;
  rebellionPending: boolean;
}

export type CaravanDomainEvent =
  | { type: 'MARCH_CONSUMED'; rationsSpent: number; starved: boolean }
  | { type: 'ERA_ADVANCED'; newEra: TabernacleEra }
  | { type: 'BUILDING_UPGRADED'; buildingId: CampBuildingId; newLevel: number }
  | { type: 'AUXILIARY_UPDATED'; auxId: AuxiliaryTroopId; tier: number }
  | { type: 'LAW_ENACTED'; lawId: string }
  | { type: 'DUTY_COMPLETED'; heroId: string; buildingId: CampBuildingId; summaryZh: string; summaryEn: string }
  | { type: 'REBELLION_TRIGGERED' }
  | { type: 'CARAVAN_COLLAPSED' };

export interface CampMutationResult {
  caravan: CaravanState;
  events: CaravanDomainEvent[];
  supplies?: SupplyDefinition[];
  grantedExtraMaxHp?: number;
  partyHealRatio?: number;
  partyStressDelta?: number;
  messageZh?: string;
  messageEn?: string;
}

export interface EraMetadata {
  era: TabernacleEra;
  name: string;
  nameEn: string;
  subtitle: string;
  subtitleEn: string;
  upgradeCostGold: number;
  bonusDesc: string;
  bonusDescEn: string;
}

export const ERA_DEFS: Record<TabernacleEra, EraMetadata> = {
  1: {
    era: 1,
    name: '纪元 I · 旷野流民营',
    nameEn: 'Era I · Exodus Refuge',
    subtitle: '以粗布帐篷与火堆维系逃难遗民的初始秩序',
    subtitleEn: 'Canvas tents and watchfires holding together fleeing households.',
    upgradeCostGold: 0,
    bonusDesc: '建筑上限 Lv.1 · 解锁基础辅兵',
    bonusDescEn: 'Buildings capped at Lv.1 · Basic Auxiliaries.',
  },
  2: {
    era: 2,
    name: '纪元 II · 西奈会幕圣所',
    nameEn: 'Era II · Sinai Tabernacle',
    subtitle: '铜祭坛与云柱立起，全营跨入立约圣所时代',
    subtitleEn: 'Bronze altar and pillar of cloud rise over a sanctified camp.',
    upgradeCostGold: 70,
    bonusDesc: '全英雄最大生命 +10 · 建筑上限 Lv.2 · 辅兵可升 Tier 2',
    bonusDescEn: 'Party Max HP +10 · Buildings Lv.2 · Tier 2 Auxiliaries.',
  },
  3: {
    era: 3,
    name: '纪元 III · 约旦攻城圣殿',
    nameEn: 'Era III · Jordan Siege Temple',
    subtitle: '十二支派金旗迎风而立，攻城号角震撼迦南诸邦',
    subtitleEn: 'Golden banners of twelve tribes rally against Jericho.',
    upgradeCostGold: 110,
    bonusDesc: '全战触发【约柜攻城号角】(+2 攻 / +6 盾) · 建筑上限 Lv.3',
    bonusDescEn: 'Siege Horn Aura (+2 ATK / +6 Shield) · Buildings Lv.3.',
  },
};

export interface CampBuildingDef {
  id: CampBuildingId;
  name: string;
  nameEn: string;
  aosRef: string;
  aosRefEn: string;
  levelCosts: [number, number, number];
  specialtyHeroes: string[];
  effectDesc: (level: number) => { zh: string; en: string };
}

export const CAMP_BUILDING_DEFS: Record<CampBuildingId, CampBuildingDef> = {
  BLD_TABERNACLE: {
    id: 'BLD_TABERNACLE',
    name: '约柜会幕中枢',
    nameEn: 'Ark Tabernacle Hub',
    aosRef: '城镇中心 / 时代跃迁',
    aosRefEn: 'Town Center / Era Advancement',
    levelCosts: [40, 75, 110],
    specialtyHeroes: ['HERO_LEVITE', 'HERO_ELIJAH'],
    effectDesc: (lv) => ({
      zh: lv >= 3
        ? 'Lv.3：每推进 1 层自动凝聚 +12 精金、盼望 +2，开局信力 +6'
        : lv === 2
        ? 'Lv.2：每推进 1 层自动安放圣物产出 +6 精金，开局信力 +3'
        : 'Lv.1：可在此推进【圣约纪元升级】，并指派祭司安抚全营怨言',
      en: lv >= 3
        ? 'Lv.3: +12 Gold & +2 Hope per march step; +6 start Faith.'
        : lv === 2
        ? 'Lv.2: +6 Gold per march step; +3 start Faith.'
        : 'Lv.1: Advance Tabernacle Era here and soothe camp murmuring.',
    }),
  },
  BLD_GRANARY: {
    id: 'BLD_GRANARY',
    name: '玛拿粮棚',
    nameEn: 'Manna Granary',
    aosRef: '磨坊 / 人口粮仓',
    aosRefEn: 'Mill / Provisions Store',
    levelCosts: [40, 75, 110],
    specialtyHeroes: ['HERO_DAVID', 'HERO_CALEB'],
    effectDesc: (lv) => ({
      zh: lv >= 3
        ? 'Lv.3：口粮上限 20，30% 概率行军不耗粮'
        : lv === 2
        ? 'Lv.2：口粮上限 16，饥荒减员减轻 40%'
        : lv === 1
        ? 'Lv.1：口粮上限 16，可购粮并派遣斥候外出觅泉找粮'
        : '未建造（Lv.0）：口粮上限仅 12，建造成立后开放粮棚扩充与觅粮',
      en: lv >= 3
        ? 'Lv.3: Max Rations 20; 30% chance to march ration-free.'
        : lv === 2
        ? 'Lv.2: Max Rations 16; -40% starvation losses.'
        : lv === 1
        ? 'Lv.1: Max Rations 16; buy rations & dispatch scouts.'
        : 'Unbuilt: Cap 12 Rations. Build to expand storage and foraging.',
    }),
  },
  BLD_FORGE_ALTAR: {
    id: 'BLD_FORGE_ALTAR',
    name: '比撒列金工坊',
    nameEn: "Bezalel's Bronze Forge",
    aosRef: '铁匠铺 / 攻防淬炼',
    aosRefEn: 'Blacksmith / Gear Tempering',
    levelCosts: [40, 75, 110],
    specialtyHeroes: ['HERO_BEZALEL', 'HERO_SAMSON'],
    effectDesc: (lv) => ({
      zh: lv >= 3
        ? 'Lv.3：全军永久攻击 +4、开局护盾 +10，支持神术 +1 淬炼'
        : lv === 2
        ? 'Lv.2：全军永久攻击 +2、开局护盾 +6，可打造战备物资'
        : lv === 1
        ? 'Lv.1：全军永久攻击 +1、开局护盾 +4，可打造圣殿物资'
        : '未建造（Lv.0）：建造后永久提升全队面板并在大营锻造战备物资',
      en: lv >= 3
        ? 'Lv.3: Party +4 ATK, +10 start Shield & Rite +1 tempering.'
        : lv === 2
        ? 'Lv.2: Party +2 ATK, +6 start Shield & supply crafting.'
        : lv === 1
        ? 'Lv.1: Party +1 ATK, +4 start Shield & supply crafting.'
        : 'Unbuilt: Build to grant permanent ATK/Shield & craft supplies.',
    }),
  },
  BLD_BARRACKS: {
    id: 'BLD_BARRACKS',
    name: '支派角楼营房',
    nameEn: 'Tribal Bastion Barracks',
    aosRef: '兵营 / 助战辅兵',
    aosRefEn: 'Barracks / Auxiliary Squads',
    levelCosts: [40, 75, 110],
    specialtyHeroes: ['HERO_JOSHUA', 'HERO_DEBORAH'],
    effectDesc: (lv) => ({
      zh: lv >= 3
        ? 'Lv.3：解锁满阶 Tier 3 助战辅兵（并强化每回合自动支援倍率）'
        : lv === 2
        ? 'Lv.2：解锁 Tier 2 助战辅兵（战斗支援效力提升 50%）'
        : lv === 1
        ? 'Lv.1：解锁招募随军辅兵（投石队 / 利未角手 / 犹大盾矛阵）'
        : '未建造（Lv.0）：建造后可将部分遗民整编为战阵助战辅兵',
      en: lv >= 3
        ? 'Lv.3: Unlocks Tier 3 Auxiliaries with peak turn support.'
        : lv === 2
        ? 'Lv.2: Unlocks Tier 2 Auxiliaries (+50% support potency).'
        : lv === 1
        ? 'Lv.1: Recruit an automatic combat Auxiliary squad.'
        : 'Unbuilt: Build to muster Auxiliary troops from followers.',
    }),
  },
};

export interface AuxiliaryTroopDef {
  id: AuxiliaryTroopId;
  name: string;
  nameEn: string;
  hireGold: number;
  hireFollowersCost: number;
  upgradeCosts: [number, number]; // Tier 1->2, Tier 2->3
  tierDesc: (tier: number) => { zh: string; en: string };
}

export const AUXILIARY_TROOP_DEFS: Record<AuxiliaryTroopId, AuxiliaryTroopDef> = {
  AUX_BENJAMIN_SLINGERS: {
    id: 'AUX_BENJAMIN_SLINGERS',
    name: '便雅悯投石小队',
    nameEn: 'Benjamin Slingers',
    hireGold: 45,
    hireFollowersCost: 25,
    upgradeCosts: [60, 90],
    tierDesc: (tier) => ({
      zh: `每回合末自动破除敌方前排护盾并造成 ${8 + tier * 6} 点远程打击（Tier ${tier}）`,
      en: `End of turn: strip front enemy shields & deal ${8 + tier * 6} ranged DMG (Tier ${tier}).`,
    }),
  },
  AUX_LEVITE_TRUMPETERS: {
    id: 'AUX_LEVITE_TRUMPETERS',
    name: '利未圣咏号手',
    nameEn: 'Levite Trumpeters',
    hireGold: 45,
    hireFollowersCost: 25,
    upgradeCosts: [60, 90],
    tierDesc: (tier) => ({
      zh: `每回合初吹响银号：回复 +${3 + tier * 2} 约柜信力并安抚全队 ${2 + tier * 2} 点压力（Tier ${tier}）`,
      en: `Start of turn: +${3 + tier * 2} Ark Faith & calm Party -${2 + tier * 2} Stress (Tier ${tier}).`,
    }),
  },
  AUX_JUDAH_SPEARMEN: {
    id: 'AUX_JUDAH_SPEARMEN',
    name: '犹大青铜盾卫',
    nameEn: 'Judah Shieldbearers',
    hireGold: 45,
    hireFollowersCost: 25,
    upgradeCosts: [60, 90],
    tierDesc: (tier) => ({
      zh: `每回合初列盾护卫前排：前排 1–2 号位英雄获得 +${5 + tier * 4} 点圣盾（Tier ${tier}）`,
      en: `Start of turn: Frontline (Pos 1-2) gains +${5 + tier * 4} Shield (Tier ${tier}).`,
    }),
  },
};

function clampMeter(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function createInitialCaravanState(): CaravanState {
  return {
    era: 1,
    followers: 600,
    maxFollowersReached: 600,
    rations: 8,
    maxRations: 12,
    templeGold: 45,
    hope: 55,
    murmuring: 15,
    buildings: {
      BLD_TABERNACLE: 1,
      BLD_GRANARY: 0,
      BLD_FORGE_ALTAR: 0,
      BLD_BARRACKS: 0,
    },
    activeLaws: [],
    auxiliary: null,
    campActionPointsLeft: 2,
    fatiguePenaltyNextFight: false,
    rebellionPending: false,
  };
}

/** Ensures old saves missing `caravan` seamlessly hydrate into Milestone 9 schema. */
export function normalizeCaravanState(raw?: Partial<CaravanState> | null): CaravanState {
  const base = createInitialCaravanState();
  if (!raw) return base;
  return {
    ...base,
    ...raw,
    buildings: {
      ...base.buildings,
      ...(raw.buildings || {}),
    },
    activeLaws: Array.isArray(raw.activeLaws) ? raw.activeLaws : [],
    auxiliary: raw.auxiliary ?? null,
  };
}

export function advanceMarchStep(
  caravan: CaravanState,
  _chapter: 1 | 2 | 3,
  rng: () => number = Math.random
): CampMutationResult {
  const events: CaravanDomainEvent[] = [];
  const next = normalizeCaravanState(caravan);
  const lawPassives = summarizeLawPassives(next.activeLaws);

  let rationFree = false;
  if (next.buildings.BLD_GRANARY >= 3 && rng() < 0.3) {
    rationFree = true;
  }

  let starved = false;
  let rationsSpent = 0;
  if (!rationFree) {
    if (next.rations > 0) {
      next.rations -= 1;
      rationsSpent = 1;
      next.fatiguePenaltyNextFight = false;
    } else {
      starved = true;
      next.fatiguePenaltyNextFight = true;
      const lossBase = next.buildings.BLD_GRANARY >= 2 ? 21 : 35;
      next.followers = Math.max(0, next.followers - lossBase);
      next.hope = clampMeter(next.hope - 8);
      next.murmuring = clampMeter(next.murmuring + 10);
    }
  } else {
    next.fatiguePenaltyNextFight = false;
  }

  events.push({ type: 'MARCH_CONSUMED', rationsSpent, starved });

  // Tabernacle Lv.2+ passive yields from consecrated relics
  if (next.buildings.BLD_TABERNACLE >= 3) {
    next.templeGold += 12;
    next.hope = clampMeter(next.hope + 2);
  } else if (next.buildings.BLD_TABERNACLE === 2) {
    next.templeGold += 6;
  }

  // Enacted Law march bonuses
  if (lawPassives.marchFollowerBonus) {
    next.followers += lawPassives.marchFollowerBonus;
  }
  if (lawPassives.marchGoldBonus) {
    next.templeGold += lawPassives.marchGoldBonus;
  }

  next.maxFollowersReached = Math.max(next.maxFollowersReached, next.followers);

  if (next.murmuring >= 80 && !next.rebellionPending) {
    next.rebellionPending = true;
    events.push({ type: 'REBELLION_TRIGGERED' });
  }
  if (next.followers <= 0) {
    events.push({ type: 'CARAVAN_COLLAPSED' });
  }

  return { caravan: next, events };
}

export function applyCombatVictoryToCaravan(
  caravan: CaravanState,
  nodeType: 'COMBAT' | 'ELITE' | 'BOSS',
  chapter: 1 | 2 | 3,
  _ascensionLevel: number
): CaravanState {
  const next = normalizeCaravanState(caravan);
  const lawPassives = summarizeLawPassives(next.activeLaws);

  const goldReward =
    (nodeType === 'BOSS' ? 100 : nodeType === 'ELITE' ? 60 : 28) +
    (chapter - 1) * 6 +
    lawPassives.postBattleGoldBonus;

  const followerRescue = Math.max(
    0,
    (nodeType === 'BOSS' ? 85 : nodeType === 'ELITE' ? 65 : 35) +
      lawPassives.postBattleFollowerBonus
  );

  next.templeGold += goldReward;
  next.followers += followerRescue;
  next.maxFollowersReached = Math.max(next.maxFollowersReached, next.followers);
  next.hope = clampMeter(next.hope + (nodeType === 'BOSS' ? 10 : 4));
  next.murmuring = clampMeter(next.murmuring - (nodeType === 'BOSS' ? 8 : 3));
  next.fatiguePenaltyNextFight = false;

  if (nodeType === 'ELITE' || nodeType === 'BOSS') {
    next.rations = Math.min(next.maxRations, next.rations + 1);
  }

  return next;
}

export function openCampSession(caravan: CaravanState): CaravanState {
  const next = normalizeCaravanState(caravan);
  const lawPassives = summarizeLawPassives(next.activeLaws);
  next.campActionPointsLeft = 2;
  if (lawPassives.campFreeRation > 0) {
    next.rations = Math.min(next.maxRations, next.rations + lawPassives.campFreeRation);
  }
  return next;
}

export function canAdvanceEra(
  caravan: CaravanState,
  chapter: 1 | 2 | 3
): { ok: boolean; cost: number; reasonZh: string; reasonEn: string } {
  if (caravan.era >= 3) {
    return {
      ok: false,
      cost: 0,
      reasonZh: '已达最高圣约纪元',
      reasonEn: 'Maximum Era Reached',
    };
  }
  const targetEra = (caravan.era + 1) as TabernacleEra;
  const cost = ERA_DEFS[targetEra].upgradeCostGold;
  const totalBuildingLevels = Object.values(caravan.buildings).reduce((a, b) => a + b, 0);

  if (targetEra === 2 && chapter < 2 && totalBuildingLevels < 2) {
    return {
      ok: false,
      cost,
      reasonZh: '需进入第 2 章，或先将大营设施总计升至 Lv.2',
      reasonEn: 'Reach Ch.2 or hold 2+ total camp building levels',
    };
  }
  if (targetEra === 3 && chapter < 3 && caravan.activeLaws.length < 2) {
    return {
      ok: false,
      cost,
      reasonZh: '需进入第 3 章，或先颁布至少 2 条旷野律法',
      reasonEn: 'Reach Ch.3 or enact 2+ Wilderness Laws',
    };
  }
  if (caravan.templeGold < cost) {
    return {
      ok: false,
      cost,
      reasonZh: `需要 ${cost} 精金（当前 ${caravan.templeGold}）`,
      reasonEn: `Needs ${cost} Gold (Have ${caravan.templeGold})`,
    };
  }
  return { ok: true, cost, reasonZh: '可跃迁时代', reasonEn: 'Ready to Advance' };
}

export function advanceTabernacleEra(
  caravan: CaravanState,
  chapter: 1 | 2 | 3
): CampMutationResult {
  const check = canAdvanceEra(caravan, chapter);
  if (!check.ok) return { caravan, events: [] };

  const next = normalizeCaravanState(caravan);
  next.templeGold -= check.cost;
  next.era = (next.era + 1) as TabernacleEra;
  next.hope = clampMeter(next.hope + 10);
  next.murmuring = clampMeter(next.murmuring - 8);

  return {
    caravan: next,
    events: [{ type: 'ERA_ADVANCED', newEra: next.era }],
    grantedExtraMaxHp: next.era === 2 ? 10 : 0,
    messageZh: `${ERA_DEFS[next.era].name} 建成！`,
    messageEn: `${ERA_DEFS[next.era].nameEn} Established!`,
  };
}

export function upgradeCampBuilding(
  caravan: CaravanState,
  buildingId: CampBuildingId
): CampMutationResult {
  const def = CAMP_BUILDING_DEFS[buildingId];
  const curLevel = caravan.buildings[buildingId] || 0;
  const nextLevel = curLevel + 1;
  if (nextLevel > caravan.era || nextLevel > 3) {
    return { caravan, events: [] };
  }
  const cost = def.levelCosts[nextLevel - 1];
  if (caravan.templeGold < cost) {
    return { caravan, events: [] };
  }

  const next = normalizeCaravanState(caravan);
  next.templeGold -= cost;
  next.buildings[buildingId] = nextLevel;
  if (buildingId === 'BLD_GRANARY') {
    next.maxRations = nextLevel >= 3 ? 20 : 16;
    if (curLevel === 0) next.rations = Math.min(next.maxRations, next.rations + 2);
  }

  return {
    caravan: next,
    events: [{ type: 'BUILDING_UPGRADED', buildingId, newLevel: nextLevel }],
    messageZh: `${def.name} 升至 Lv.${nextLevel}！`,
    messageEn: `${def.nameEn} upgraded to Lv.${nextLevel}!`,
  };
}

export function buyCampRations(caravan: CaravanState): CampMutationResult {
  if (caravan.templeGold < 20 || caravan.rations >= caravan.maxRations) {
    return { caravan, events: [] };
  }
  const next = normalizeCaravanState(caravan);
  next.templeGold -= 20;
  next.rations = Math.min(next.maxRations, next.rations + 2);
  next.fatiguePenaltyNextFight = false;
  return {
    caravan: next,
    events: [],
    messageZh: '购置行军干粮 +2',
    messageEn: 'Purchased +2 Rations',
  };
}

export function recruitOrUpgradeAuxiliary(
  caravan: CaravanState,
  auxId: AuxiliaryTroopId
): CampMutationResult {
  const barracksLv = caravan.buildings.BLD_BARRACKS || 0;
  if (barracksLv < 1) return { caravan, events: [] };

  const def = AUXILIARY_TROOP_DEFS[auxId];
  const next = normalizeCaravanState(caravan);

  if (!caravan.auxiliary || caravan.auxiliary.id !== auxId) {
    if (caravan.templeGold < def.hireGold || caravan.followers <= def.hireFollowersCost) {
      return { caravan, events: [] };
    }
    next.templeGold -= def.hireGold;
    next.followers -= def.hireFollowersCost;
    next.auxiliary = { id: auxId, tier: 1 };
    return {
      caravan: next,
      events: [{ type: 'AUXILIARY_UPDATED', auxId, tier: 1 }],
      messageZh: `整编辅兵：${def.name}（Tier 1）`,
      messageEn: `Recruited ${def.nameEn} (Tier 1)`,
    };
  }

  const nextTier = caravan.auxiliary.tier + 1;
  if (nextTier > 3 || barracksLv < nextTier) {
    return { caravan, events: [] };
  }
  const upgCost = def.upgradeCosts[nextTier - 2];
  if (caravan.templeGold < upgCost) return { caravan, events: [] };

  next.templeGold -= upgCost;
  next.auxiliary = { id: auxId, tier: nextTier };
  return {
    caravan: next,
    events: [{ type: 'AUXILIARY_UPDATED', auxId, tier: nextTier }],
    messageZh: `${def.name} 升阶至 Tier ${nextTier}`,
    messageEn: `${def.nameEn} promoted to Tier ${nextTier}`,
  };
}

/**
 * Executes a Sabbath Camp hero duty consuming 1 Camp Action Point.
 * Grants extra potency when assigning a hero whose role matches the facility.
 */
export function assignStewardDuty(
  caravan: CaravanState,
  heroId: string,
  buildingId: CampBuildingId,
  supplies: SupplyDefinition[],
  rng: () => number = Math.random
): CampMutationResult {
  if (caravan.campActionPointsLeft <= 0) return { caravan, events: [] };

  const def = CAMP_BUILDING_DEFS[buildingId];
  const isSpecialist = def.specialtyHeroes.includes(heroId);
  const next = normalizeCaravanState(caravan);
  next.campActionPointsLeft -= 1;

  const nextSupplies = [...supplies];
  let summaryZh = '';
  let summaryEn = '';

  if (buildingId === 'BLD_TABERNACLE') {
    const calm = isSpecialist ? 18 : 12;
    const hopeUp = isSpecialist ? 10 : 6;
    next.murmuring = clampMeter(next.murmuring - calm);
    next.hope = clampMeter(next.hope + hopeUp);
    summaryZh = `会幕祈祷：怨言 -${calm}，盼望 +${hopeUp}`;
    summaryEn = `Sanctuary prayer: Murmuring -${calm}, Hope +${hopeUp}`;
  } else if (buildingId === 'BLD_GRANARY') {
    const rationsGain = isSpecialist ? 3 : 2;
    const goldGain = isSpecialist ? 18 : 10;
    next.rations = Math.min(next.maxRations, next.rations + rationsGain);
    next.templeGold += goldGain;
    next.fatiguePenaltyNextFight = false;
    summaryZh = `外出觅泉找粮：口粮 +${rationsGain}，精金 +${goldGain}`;
    summaryEn = `Foraging run: +${rationsGain} Rations, +${goldGain} Gold`;
  } else if (buildingId === 'BLD_FORGE_ALTAR') {
    const goldGain = isSpecialist ? 24 : 15;
    next.templeGold += goldGain;
    if (nextSupplies.length < MAX_SUPPLIES) {
      const crafted = ALL_SUPPLIES[Math.floor(rng() * ALL_SUPPLIES.length)];
      nextSupplies.push(crafted);
      summaryZh = `锻造战备：【${crafted.name}】入手，精金 +${goldGain}`;
      summaryEn = `Crafted [${crafted.nameEn}] & +${goldGain} Gold`;
    } else {
      next.hope = clampMeter(next.hope + 6);
      summaryZh = `物资已满，转锻圣器：精金 +${goldGain}，盼望 +6`;
      summaryEn = `Supplies full: +${goldGain} Gold & +6 Hope`;
    }
  } else {
    const rallied = isSpecialist ? 55 : 35;
    next.followers += rallied;
    next.maxFollowersReached = Math.max(next.maxFollowersReached, next.followers);
    next.hope = clampMeter(next.hope + (isSpecialist ? 8 : 4));
    summaryZh = `营防收拢失散族众：遗民 +${rallied}`;
    summaryEn = `Rallied stragglers: +${rallied} Followers`;
  }

  return {
    caravan: next,
    supplies: nextSupplies,
    events: [{ type: 'DUTY_COMPLETED', heroId, buildingId, summaryZh, summaryEn }],
    messageZh: summaryZh,
    messageEn: summaryEn,
  };
}

export function enactWildernessLaw(
  caravan: CaravanState,
  lawId: string
): CampMutationResult {
  const law = getLawById(lawId);
  if (!law || caravan.activeLaws.includes(lawId) || caravan.activeLaws.length >= MAX_ENACTED_LAWS) {
    return { caravan, events: [] };
  }
  const next = normalizeCaravanState(caravan);
  const eff = law.immediateEffect;
  next.followers = Math.max(1, next.followers + (eff.followersDelta || 0));
  next.maxFollowersReached = Math.max(next.maxFollowersReached, next.followers);
  next.rations = Math.max(0, Math.min(next.maxRations, next.rations + (eff.rationsDelta || 0)));
  next.templeGold = Math.max(0, next.templeGold + (eff.templeGoldDelta || 0));
  next.hope = clampMeter(next.hope + (eff.hopeDelta || 0));
  next.murmuring = clampMeter(next.murmuring + (eff.murmuringDelta || 0));
  next.activeLaws = [...next.activeLaws, lawId];

  const events: CaravanDomainEvent[] = [{ type: 'LAW_ENACTED', lawId }];
  if (next.murmuring >= 80 && !next.rebellionPending) {
    next.rebellionPending = true;
    events.push({ type: 'REBELLION_TRIGGERED' });
  }

  return {
    caravan: next,
    events,
    messageZh: `已颁布法典：【${law.title}】`,
    messageEn: `Enacted Law: [${law.titleEn}]`,
  };
}

export function quellKorahRebellion(
  caravan: CaravanState,
  choice: 'PURGE' | 'APPEASE'
): CampMutationResult {
  const next = normalizeCaravanState(caravan);
  next.rebellionPending = false;
  if (choice === 'PURGE') {
    next.followers = Math.max(1, next.followers - 75);
    next.murmuring = 35;
    next.templeGold += 25;
    return {
      caravan: next,
      events: [],
      messageZh: '严厉平定可拉党哗变：遗民 -75，怨言降至 35，充公精金 +25',
      messageEn: 'Purged Korah rebellion: -75 Followers, Murmuring -> 35, +25 Gold',
    };
  }
  next.rations = Math.max(0, next.rations - 3);
  next.templeGold = Math.max(0, next.templeGold - 35);
  next.murmuring = 30;
  next.hope = clampMeter(next.hope + 8);
  return {
    caravan: next,
    events: [],
    messageZh: '开仓抚恤安民：消耗口粮 3、精金 35，怨言平息至 30',
    messageEn: 'Appeased camp: -3 Rations, -35 Gold, Murmuring -> 30',
  };
}

export function computeCombatRunModifiers(caravan: CaravanState): CombatRunModifiers {
  const norm = normalizeCaravanState(caravan);
  const laws = summarizeLawPassives(norm.activeLaws);
  const forgeLv = norm.buildings.BLD_FORGE_ALTAR || 0;
  const tabLv = norm.buildings.BLD_TABERNACLE || 1;

  const forgeAtk = forgeLv >= 3 ? 4 : forgeLv === 2 ? 2 : forgeLv === 1 ? 1 : 0;
  const forgeShield = forgeLv >= 3 ? 10 : forgeLv === 2 ? 6 : forgeLv === 1 ? 4 : 0;
  const tabFaith = tabLv >= 3 ? 6 : tabLv === 2 ? 3 : 0;
  const hopeFaith = norm.hope >= 75 ? 10 : norm.hope <= 25 ? -8 : 0;
  const eraSiegeAura = norm.era >= 3;

  return {
    startFaithDelta: hopeFaith + tabFaith + laws.startFaithDelta,
    startShieldAll: forgeShield + laws.startShieldAll + (eraSiegeAura ? 6 : 0),
    atkBonusFlat: forgeAtk + laws.atkBonus + (eraSiegeAura ? 2 : 0),
    extraMaxHpFlat: norm.era >= 2 ? 10 : 0,
    starvingPenalty: norm.fatiguePenaltyNextFight,
    eraSiegeAura,
    killFaithBonus: laws.killFaithBonus,
    startStressDelta: laws.combatStartStressDelta,
    auxiliary: norm.auxiliary,
  };
}
