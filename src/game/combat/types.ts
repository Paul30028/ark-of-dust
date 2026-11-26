export type StatusType = 'BURN' | 'POISON' | 'SHIELD' | 'BLESSING' | 'STUN';

export interface StatusEffect {
  type: StatusType;
  stacks: number;
  duration: number;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  faithCost: number;          // 消耗全队共享的“立约之光”
  validPositions: number[];   // 允许释放的站位 [1, 2, 3, 4] (1为最前排)
  targetType: 'ENEMY_SINGLE' | 'ENEMY_ALL' | 'ALLY_SINGLE' | 'ALLY_ALL' | 'SELF';
  damageMultiplier?: number;
  healAmount?: number;
  shieldAmount?: number;
  stressDelta?: number;       // 负数为安抚压力，正数为自我牺牲增加压力
  applyStatus?: { type: StatusType; stacks: number; duration: number };
  moveSelf?: number;          // 位移：正数向前冲锋，负数后撤
}

export interface Combatant {
  id: string;
  name: string;
  title: string;
  isPlayer: boolean;
  position: number;           // 1 - 4
  hp: number;
  maxHp: number;
  atk: number;
  stress: number;             // 0 - 100（仅我方英雄拥有灵性压力槽）
  state: 'NORMAL' | 'AFFLICTED' | 'VIRTUOUS'; // 正常 / 灵性崩溃 / 先知觉醒
  afflictionName?: string;
  statuses: StatusEffect[];
  skills: Skill[];
  nextIntent?: {              // 敌人意图预告（对标《杀戮尖塔》策略透明化）
    name: string;
    type: 'ATTACK' | 'STRESS_ATTACK' | 'BUFF' | 'HEAVY_STRIKE';
    value: number;
    targetPos?: number;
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

export interface CombatLogEntry {
  id: string;
  text: string;
  type: 'NORMAL' | 'SYNERGY' | 'MIRACLE' | 'CRISIS';
}
