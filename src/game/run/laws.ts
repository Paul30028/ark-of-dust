import { TabernacleEra } from '../combat/types';

export type LawPath = 'MERCY_GRACE' | 'STRICT_COVENANT';

export interface LawPassiveSummary {
  startFaithDelta: number;
  atkBonus: number;
  startShieldAll: number;
  postBattleGoldBonus: number;
  postBattleFollowerBonus: number;
  campFreeRation: number;
  marchGoldBonus: number;
  marchFollowerBonus: number;
  combatStartStressDelta: number;
  altarHealBonusRatio: number;
  killFaithBonus: number;
}

export interface LawDefinition {
  id: string;
  title: string;
  titleEn: string;
  path: LawPath;
  eraRequired: TabernacleEra;
  advisorHeroId: string;
  advisorQuote: string;
  advisorQuoteEn: string;
  immediateEffect: {
    followersDelta?: number;
    rationsDelta?: number;
    templeGoldDelta?: number;
    hopeDelta?: number;
    murmuringDelta?: number;
  };
  passive: Partial<LawPassiveSummary>;
  passiveDesc: string;
  passiveDescEn: string;
}

export const MAX_ENACTED_LAWS = 4;

export const WILDERNESS_LAWS: LawDefinition[] = [
  // ================= MERCY_GRACE (恩典牧养路线) =================
  {
    id: 'LAW_MANNA_SHARING',
    title: '玛拿均分律',
    titleEn: 'Ordinance of Equal Manna',
    path: 'MERCY_GRACE',
    eraRequired: 1,
    advisorHeroId: 'HERO_LEVITE',
    advisorQuote: '不可多收，也不可少留——让孤寡与老弱每日都有足食。',
    advisorQuoteEn: 'Gather neither too much nor too little—ensure every household eats.',
    immediateEffect: { followersDelta: 45, hopeDelta: 10, murmuringDelta: -6 },
    passive: { campFreeRation: 1 },
    passiveDesc: '每次进入安息日大营免费获得 +1 份行军口粮',
    passiveDescEn: 'Gain +1 free Ration upon arriving at every Sabbath Camp.',
  },
  {
    id: 'LAW_CITIES_OF_REFUGE',
    title: '逃城庇护法',
    titleEn: 'Law of Cities of Refuge',
    path: 'MERCY_GRACE',
    eraRequired: 1,
    advisorHeroId: 'HERO_DEBORAH',
    advisorQuote: '凡逃避仇敌与压迫的流民，若归入圣所旌旗下便当庇护。',
    advisorQuoteEn: 'All fleeing oppression who gather under our banners shall find shelter.',
    immediateEffect: { followersDelta: 80, murmuringDelta: -10, hopeDelta: 6 },
    passive: { postBattleFollowerBonus: 20, startFaithDelta: -4 },
    passiveDesc: '每次战斗胜利额外收拢 +20 遗民（开局信力 -4）',
    passiveDescEn: '+20 extra Followers rescued per victory (-4 starting Faith).',
  },
  {
    id: 'LAW_JUBILEE_RELEASE',
    title: '安息豁免律',
    titleEn: 'Jubilee Rest Covenant',
    path: 'MERCY_GRACE',
    eraRequired: 2,
    advisorHeroId: 'HERO_BEZALEL',
    advisorQuote: '歇下苛重劳役吧，让疲惫的工匠与战马在安息日喘息。',
    advisorQuoteEn: 'Suspend heavy burdens on the Sabbath so artisans and host alike may heal.',
    immediateEffect: { rationsDelta: 2, templeGoldDelta: -15, murmuringDelta: -18, hopeDelta: 8 },
    passive: { altarHealBonusRatio: 0.15 },
    passiveDesc: '安息日疗愈与轮换休整额外回复 +15% 最大生命',
    passiveDescEn: 'Sabbath healing heals +15% extra Max HP.',
  },
  {
    id: 'LAW_MIXED_MULTITUDE',
    title: '闲杂归附接纳律',
    titleEn: 'Mixed Multitude Charter',
    path: 'MERCY_GRACE',
    eraRequired: 1,
    advisorHeroId: 'HERO_DAVID',
    advisorQuote: '旷野流离的外邦归顺者亦可同担薪火，只要一同持守立约。',
    advisorQuoteEn: 'Sojourners joining from the sands may march with us under the Covenant.',
    immediateEffect: { followersDelta: 90, murmuringDelta: 8, templeGoldDelta: 15 },
    passive: { marchFollowerBonus: 8, marchGoldBonus: 4 },
    passiveDesc: '每推进 1 层节点额外收拢 +8 遗民并获 +4 精金',
    passiveDescEn: 'Gain +8 Followers & +4 Temple Gold on every map tier marched.',
  },

  // ================= STRICT_COVENANT (圣洁严律路线) =================
  {
    id: 'LAW_SMASH_GOLDEN_IDOLS',
    title: '碎金除偶严令',
    titleEn: 'Purge of Golden Idols',
    path: 'STRICT_COVENANT',
    eraRequired: 1,
    advisorHeroId: 'HERO_JOSHUA',
    advisorQuote: '营中若有私藏异教金像者，当场砸碎熔入圣器以肃军威！',
    advisorQuoteEn: 'Smash every hidden idol into sacred bronze and gold to steel our vanguard!',
    immediateEffect: { templeGoldDelta: 65, murmuringDelta: 16, hopeDelta: -6 },
    passive: { atkBonus: 2 },
    passiveDesc: '全队英雄基础攻击力永久 +2，整军熔金威慑敌阵',
    passiveDescEn: 'Permanent +2 ATK for all frontline Champions.',
  },
  {
    id: 'LAW_SABBATH_ORDINANCE',
    title: '圣洁列阵军律',
    titleEn: 'Sanctified War Order',
    path: 'STRICT_COVENANT',
    eraRequired: 1,
    advisorHeroId: 'HERO_CALEB',
    advisorQuote: '宁可裁汰懈怠怯懦之辈，也要全营如磐石般整肃迎敌！',
    advisorQuoteEn: 'Cut away cowardice—our camp shall march as an iron sanctuary.',
    immediateEffect: { followersDelta: -30, hopeDelta: 10, murmuringDelta: 10 },
    passive: { startShieldAll: 8, startFaithDelta: 5 },
    passiveDesc: '每场战斗开局全队获得 +8 圣盾，初始信力 +5',
    passiveDescEn: 'Party begins every combat with +8 Shield and +5 Faith.',
  },
  {
    id: 'LAW_LEVITE_TITHE',
    title: '圣殿十一奉献律',
    titleEn: 'Mandatory Sanctuary Tithe',
    path: 'STRICT_COVENANT',
    eraRequired: 2,
    advisorHeroId: 'HERO_ELIJAH',
    advisorQuote: '若不将初熟与十分之一归给至圣所，炉火岂能焚烧敌人？',
    advisorQuoteEn: 'Without a strict tithe to the altar, how shall heavenly fire endure?',
    immediateEffect: { templeGoldDelta: 50, rationsDelta: 1, murmuringDelta: 14 },
    passive: { postBattleGoldBonus: 16, postBattleFollowerBonus: -10 },
    passiveDesc: '每场战斗胜利额外征收 +16 精金（战后少救 10 名遗民）',
    passiveDescEn: '+16 bonus Temple Gold per victory (-10 Followers rescued).',
  },
  {
    id: 'LAW_NAZARITE_VOW',
    title: '拿细耳苦修誓约',
    titleEn: 'Nazarite Austerity Vow',
    path: 'STRICT_COVENANT',
    eraRequired: 2,
    advisorHeroId: 'HERO_SAMSON',
    advisorQuote: '戒绝淡酒安逸，以苦行与重誓锻造破城之拳！',
    advisorQuoteEn: 'Forsake comfort and feast; forge wrathful strength through strict vows!',
    immediateEffect: { murmuringDelta: 12, hopeDelta: 8, templeGoldDelta: 20 },
    passive: { atkBonus: 3, killFaithBonus: 4, combatStartStressDelta: 5 },
    passiveDesc: '英雄攻击 +3、击杀敌人恢复 +4 信力（开局全员 +5 压力）',
    passiveDescEn: '+3 ATK & +4 Faith per enemy slain (+5 starting Stress).',
  },
];

export function getLawById(id: string): LawDefinition | undefined {
  return WILDERNESS_LAWS.find((l) => l.id === id);
}

export function summarizeLawPassives(activeLawIds: string[]): LawPassiveSummary {
  const summary: LawPassiveSummary = {
    startFaithDelta: 0,
    atkBonus: 0,
    startShieldAll: 0,
    postBattleGoldBonus: 0,
    postBattleFollowerBonus: 0,
    campFreeRation: 0,
    marchGoldBonus: 0,
    marchFollowerBonus: 0,
    combatStartStressDelta: 0,
    altarHealBonusRatio: 0,
    killFaithBonus: 0,
  };

  for (const id of activeLawIds) {
    const def = getLawById(id);
    if (!def) continue;
    summary.startFaithDelta += def.passive.startFaithDelta || 0;
    summary.atkBonus += def.passive.atkBonus || 0;
    summary.startShieldAll += def.passive.startShieldAll || 0;
    summary.postBattleGoldBonus += def.passive.postBattleGoldBonus || 0;
    summary.postBattleFollowerBonus += def.passive.postBattleFollowerBonus || 0;
    summary.campFreeRation += def.passive.campFreeRation || 0;
    summary.marchGoldBonus += def.passive.marchGoldBonus || 0;
    summary.marchFollowerBonus += def.passive.marchFollowerBonus || 0;
    summary.combatStartStressDelta += def.passive.combatStartStressDelta || 0;
    summary.altarHealBonusRatio += def.passive.altarHealBonusRatio || 0;
    summary.killFaithBonus += def.passive.killFaithBonus || 0;
  }

  return summary;
}

/**
 * Picks a balanced 2-option council debate pair (Mercy vs Strict Covenant where possible).
 */
export function pickNextLawChoices(
  activeLawIds: string[],
  era: TabernacleEra,
  rng: () => number
): [LawDefinition, LawDefinition] | null {
  if (activeLawIds.length >= MAX_ENACTED_LAWS) return null;
  const available = WILDERNESS_LAWS.filter(
    (l) => !activeLawIds.includes(l.id) && l.eraRequired <= era
  );
  if (available.length < 2) {
    const remaining = WILDERNESS_LAWS.filter((l) => !activeLawIds.includes(l.id));
    if (remaining.length < 2) return null;
    const idxA = Math.floor(rng() * remaining.length);
    const first = remaining[idxA];
    const rest = remaining.filter((l) => l.id !== first.id);
    const second = rest[Math.floor(rng() * rest.length)];
    return [first, second];
  }

  const mercyPool = available.filter((l) => l.path === 'MERCY_GRACE');
  const strictPool = available.filter((l) => l.path === 'STRICT_COVENANT');
  if (mercyPool.length > 0 && strictPool.length > 0) {
    const m = mercyPool[Math.floor(rng() * mercyPool.length)];
    const s = strictPool[Math.floor(rng() * strictPool.length)];
    return [s, m];
  }

  const idxA = Math.floor(rng() * available.length);
  const first = available[idxA];
  const rest = available.filter((l) => l.id !== first.id);
  const second = rest[Math.floor(rng() * rest.length)];
  return [first, second];
}
