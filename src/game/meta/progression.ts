import { Combatant, RelicDefinition, TabernacleEra } from '../combat/types';
import { SupplyDefinition } from '../combat/supplies';
import { MapNode } from '../run/expeditionMap';
import { CaravanState } from '../run/caravan';
import { getStorageAdapter } from './storageAdapter';

export interface VictoryRecord {
  id: string;
  date: string;
  ascension: number;
  heroNames: string[];
  relicCount: number;
  seed?: string;
  followersSaved?: number;
  eraReached?: TabernacleEra;
  enactedLawCount?: number;
}

export interface MetaSaveData {
  starShards: number;
  unlockedHeroIds: string[];
  maxAscensionUnlocked: number;
  selectedAscension: number;
  totalVictories: number;
  victoryHistory: VictoryRecord[];
  unlockedAchievementIds: string[];
}

export interface ActiveRunSave {
  seed: string;
  chapter: 1 | 2 | 3;
  currentLayer: number;
  mapLayers: MapNode[][];
  party: Combatant[];
  reserveParty?: Combatant[];
  equippedRelics: RelicDefinition[];
  supplies: SupplyDefinition[];
  selectedRoster: string[];
  ascension: number;
  caravan?: CaravanState;
}

export const PLAGUE_ASCENSIONS: { level: number; name: string; desc: string }[] = [
  { level: 0, name: '标准立约（无灾难词缀）', desc: '常规难度，适合熟悉四大支派英雄与圣物连锁机制。' },
  { level: 1, name: '一灾：尼罗河血水', desc: '所有敌人攻击力提升 15%。' },
  { level: 2, name: '二灾：蛙群遍地', desc: '敌人精神压迫增强，所有灵性压力伤害提升 20%。' },
  { level: 3, name: '三灾：虱子与蝇灾', desc: '全队初始约柜信力减少 10 点（开局 25 信力）。' },
  { level: 4, name: '四灾：畜疫之灾', desc: '安息日祭坛的“膏油疗伤”恢复量从 40% 降至 25%。' },
  { level: 5, name: '五灾：起泡之疮', desc: '所有精英与首领敌人最大生命值提升 25%。' },
  { level: 6, name: '六灾：冰雹烈火', desc: '每场战斗第 1 回合，我方全员承受 8 点灵魂压力。' },
  { level: 7, name: '七灾：遮天蝗虫', desc: '律法事件的负面生命代价翻倍。' },
  { level: 8, name: '八灾：三日黑暗', desc: '普通敌人最大生命值提升 25%，且自带 8 点初始护盾。' },
  { level: 9, name: '九灾：长子之夜（终极试炼）', desc: '全灾叠加：首领生命 +40%、攻击 +25%，考验极致圣物构筑！' },
];

const STORAGE_KEY = 'ark-of-dust-meta-v2';
const ACTIVE_RUN_KEY = 'ark-of-dust-active-run-v1';

export const DEFAULT_META_SAVE: MetaSaveData = {
  starShards: 120,
  unlockedHeroIds: ['HERO_JOSHUA', 'HERO_CALEB', 'HERO_LEVITE', 'HERO_BEZALEL'],
  maxAscensionUnlocked: 1,
  selectedAscension: 0,
  totalVictories: 0,
  victoryHistory: [],
  unlockedAchievementIds: [],
};

export function loadMetaSave(): MetaSaveData {
  try {
    const raw = getStorageAdapter().getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_META_SAVE,
        ...parsed,
        victoryHistory: parsed.victoryHistory || [],
        unlockedAchievementIds: parsed.unlockedAchievementIds || [],
      };
    }
  } catch {}
  return DEFAULT_META_SAVE;
}

export function saveMetaData(data: MetaSaveData) {
  try {
    getStorageAdapter().setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

export function loadActiveRun(): ActiveRunSave | null {
  try {
    const raw = getStorageAdapter().getItem(ACTIVE_RUN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveRunSave;
    if (parsed && Array.isArray(parsed.party) && parsed.party.length > 0 && Array.isArray(parsed.mapLayers)) {
      return parsed;
    }
  } catch {}
  return null;
}

export function saveActiveRun(run: ActiveRunSave) {
  try {
    getStorageAdapter().setItem(ACTIVE_RUN_KEY, JSON.stringify(run));
  } catch {}
}

export function clearActiveRun() {
  try {
    getStorageAdapter().removeItem(ACTIVE_RUN_KEY);
  } catch {}
}
