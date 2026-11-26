export interface AchievementDefinition {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  rewardShards: number;
}

export const ALL_ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'ACH_FIRST_VICTORY',
    name: '应许之地先锋',
    nameEn: 'Vanguard of Promise',
    description: '首次通关完整三章远征。',
    descriptionEn: 'Complete a full 3-chapter campaign for the first time.',
    rewardShards: 50,
  },
  {
    id: 'ACH_PLAGUE_V',
    name: '灾疫行者',
    nameEn: 'Plague Walker',
    description: '在埃及十灾 Lv.5 或更高难度下赢得远征胜利。',
    descriptionEn: 'Win a campaign on Ten Plagues Ascension Lv.5 or higher.',
    rewardShards: 80,
  },
  {
    id: 'ACH_PLAGUE_IX',
    name: '长子之夜征服者',
    nameEn: 'Conqueror of the Ninth Plague',
    description: '征服终极难度十灾 Lv.9。',
    descriptionEn: 'Conquer the ultimate Ten Plagues Ascension Lv.9.',
    rewardShards: 150,
  },
  {
    id: 'ACH_COLLECTOR_HEROES',
    name: '十二支派集结',
    nameEn: 'Host of Twelve Tribes',
    description: '在圣殿中解锁全部 8 名立约英雄。',
    descriptionEn: 'Unlock all 8 Covenant Champions in the Sanctuary.',
    rewardShards: 60,
  },
  {
    id: 'ACH_RELIC_HOARDER',
    name: '约柜满溢',
    nameEn: 'Overflowing Ark',
    description: '在单场远征中收集至少 5 件圣物。',
    descriptionEn: 'Carry at least 5 Relics in a single expedition.',
    rewardShards: 50,
  },
  {
    id: 'ACH_FIRE_PROPHET',
    name: '迦密天火',
    nameEn: 'Fire of Mount Carmel',
    description: '累计在战斗中引爆【灼烧】或触发高额天火爆发。',
    descriptionEn: 'Trigger Burn detonation in combat.',
    rewardShards: 40,
  },
  {
    id: 'ACH_VIRTUE_AWAKENED',
    name: '圣灵充满',
    nameEn: 'Anointed Awakening',
    description: '在灵魂试炼中触发 1 次先知觉醒（圣灵充满）。',
    descriptionEn: 'Trigger Virtuous Awakening at 100 Stress.',
    rewardShards: 40,
  },
  {
    id: 'ACH_STUN_BREAKER',
    name: '破城号角',
    nameEn: 'Horn of Breach',
    description: '在战斗中成功对敌军施加【眩晕】打断攻势。',
    descriptionEn: 'Inflict Stun on an enemy in combat.',
    rewardShards: 35,
  },
];

export interface AchievementCheckInput {
  unlockedHeroCount: number;
  totalVictories: number;
  maxAscensionCleared: number;
  relicCountInRun?: number;
  burnDetonationsInRun?: number;
  virtuesInRun?: number;
  stunsInRun?: number;
}

export function evaluateNewAchievements(
  alreadyUnlocked: string[],
  input: AchievementCheckInput
): AchievementDefinition[] {
  const candidates: string[] = [];
  if (input.totalVictories >= 1) candidates.push('ACH_FIRST_VICTORY');
  if (input.maxAscensionCleared >= 5) candidates.push('ACH_PLAGUE_V');
  if (input.maxAscensionCleared >= 9) candidates.push('ACH_PLAGUE_IX');
  if (input.unlockedHeroCount >= 8) candidates.push('ACH_COLLECTOR_HEROES');
  if ((input.relicCountInRun || 0) >= 5) candidates.push('ACH_RELIC_HOARDER');
  if ((input.burnDetonationsInRun || 0) >= 1) candidates.push('ACH_FIRE_PROPHET');
  if ((input.virtuesInRun || 0) >= 1) candidates.push('ACH_VIRTUE_AWAKENED');
  if ((input.stunsInRun || 0) >= 1) candidates.push('ACH_STUN_BREAKER');

  return ALL_ACHIEVEMENTS.filter(
    (ach) => candidates.includes(ach.id) && !alreadyUnlocked.includes(ach.id)
  );
}
