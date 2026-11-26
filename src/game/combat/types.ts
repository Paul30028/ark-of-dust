export type StatusType = 'BURN' | 'POISON' | 'SHIELD' | 'BLESSING' | 'STUN';

export interface StatusEffect {
  type: StatusType;
  stacks: number;
  duration: number;
}

export interface Skill {
  id: string;
  heroId: string;             // 所属英雄 ID
  name: string;
  level: number;              // 0 = 基础版, 1 = +1 淬炼强化版
  isStarter: boolean;         // 是否为初始自带技能
  description: string;
  faithCost: number;
  validPositions: number[];   // 施法者站位限制 [1, 2, 3, 4]
  targetPositions?: number[]; // 目标站位限制（仅针对 ENEMY_SINGLE）
  targetType: 'ENEMY_SINGLE' | 'ENEMY_ALL' | 'ALLY_SINGLE' | 'ALLY_ALL' | 'SELF';
  damageMultiplier?: number;
  healAmount?: number;
  shieldAmount?: number;
  stressDelta?: number;
  applyStatus?: { type: StatusType; stacks: number; duration: number };
  partyStatus?: { type: StatusType; stacks: number; duration: number };
  faithGain?: number;         // 施放后凝聚的约柜信力
  detonateBurnPerStack?: number; // 引爆目标【灼烧】时每层造成的神圣真伤
  stripEnemyShield?: boolean; // 是否击碎敌方护盾
  displacement?: number;      // 目标位移：负数=拉拽向前(如 -2 表示拉近2格至1号位)，正数=击退向后
  moveSelf?: number;          // 自身位移：负数=向前冲锋至1号位，正数=向后撤退
}

export interface Combatant {
  id: string;
  name: string;
  title: string;
  isPlayer: boolean;
  position: number;           // 1 - 4 (1 为最靠中央交战线的前排)
  hp: number;
  maxHp: number;
  atk: number;
  stress: number;
  state: 'NORMAL' | 'AFFLICTED' | 'VIRTUOUS';
  afflictionName?: string;
  statuses: StatusEffect[];
  skills: Skill[];            // 当前装备的技能（上限 3 个）
  nextIntent?: {
    name: string;
    type: 'ATTACK' | 'STRESS_ATTACK' | 'KNOCKBACK_STRIKE' | 'GUARD_BUFF';
    value: number;
  };
}

export type CombatTrigger =
  | 'ON_TURN_START'
  | 'ON_SKILL_USED'
  | 'ON_DAMAGE_DEALT'
  | 'ON_STATUS_APPLIED'
  | 'ON_STRESS_SPIKE';

export interface RelicDefinition {
  id: string;
  name: string;
  rarity: 'COMMON' | 'RARE' | 'COVENANT';
  synergyTag: 'FIRE_PILLAR' | 'MARTYR_REFLECT' | 'SHOFAR_ECHO';
  description: string;
  trigger: CombatTrigger;
}

export type TabernacleEra = 1 | 2 | 3;

export type CampBuildingId =
  | 'BLD_TABERNACLE'
  | 'BLD_GRANARY'
  | 'BLD_FORGE_ALTAR'
  | 'BLD_BARRACKS';

export type AuxiliaryTroopId =
  | 'AUX_BENJAMIN_SLINGERS'
  | 'AUX_LEVITE_TRUMPETERS'
  | 'AUX_JUDAH_SPEARMEN';

export interface CombatRunModifiers {
  startFaithDelta: number;
  startShieldAll: number;
  atkBonusFlat: number;
  extraMaxHpFlat: number;
  starvingPenalty: boolean;
  eraSiegeAura: boolean;
  postVictoryStressDelta?: number;
  killFaithBonus?: number;
  startStressDelta?: number;
  auxiliary?: {
    id: AuxiliaryTroopId;
    tier: number;
  } | null;
}

export interface CombatLogEntry {
  id: string;
  text: string;
  type: 'NORMAL' | 'SYNERGY' | 'MIRACLE' | 'CRISIS';
}
