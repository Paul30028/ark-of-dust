import { Combatant } from '../combat/types';

export function createChapterEncounter(
  chapter: 1 | 2 | 3,
  tier: 'NORMAL' | 'ELITE' | 'BOSS',
  ascensionLevel: number
): Combatant[] {
  const hpMult = 1 + (ascensionLevel >= 5 && tier !== 'NORMAL' ? 0.25 : 0) + (ascensionLevel >= 8 && tier === 'NORMAL' ? 0.25 : 0) + (ascensionLevel >= 9 && tier === 'BOSS' ? 0.15 : 0);
  const atkMult = 1 + (ascensionLevel >= 1 ? 0.15 : 0) + (ascensionLevel >= 9 && tier === 'BOSS' ? 0.1 : 0);
  const stressMult = 1 + (ascensionLevel >= 2 ? 0.2 : 0);

  const scale = (list: Combatant[]): Combatant[] =>
    list.map((e, idx) => ({
      ...e,
      position: idx + 1,
      hp: Math.round(e.hp * hpMult),
      maxHp: Math.round(e.maxHp * hpMult),
      atk: Math.round(e.atk * atkMult),
      statuses: ascensionLevel >= 8 && tier === 'NORMAL' ? [{ type: 'SHIELD', stacks: 8, duration: 99 }] : e.statuses,
      nextIntent: e.nextIntent
        ? {
            ...e.nextIntent,
            value: Math.round(
              e.nextIntent.value * (e.nextIntent.type === 'STRESS_ATTACK' ? stressMult : atkMult)
            ),
          }
        : undefined,
    }));

  // 第一章：出埃及与红海隘口
  if (chapter === 1) {
    if (tier === 'NORMAL') {
      return scale([
        {
          id: 'ENEMY_EGYPT_SPEARMAN',
          name: '法老追击矛兵',
          title: '埃及禁卫军',
          isPlayer: false,
          position: 1,
          hp: 58,
          maxHp: 58,
          atk: 11,
          stress: 0,
          state: 'NORMAL',
          statuses: [],
          skills: [],
          nextIntent: { name: '青铜长矛突刺', type: 'ATTACK', value: 11 },
        },
        {
          id: 'ENEMY_EGYPT_TASKMASTER',
          name: '埃及监工鞭挞者',
          title: '奴役恐吓者',
          isPlayer: false,
          position: 2,
          hp: 52,
          maxHp: 52,
          atk: 10,
          stress: 0,
          state: 'NORMAL',
          statuses: [],
          skills: [],
          nextIntent: { name: '重演为奴恐惧', type: 'STRESS_ATTACK', value: 15 },
        },
      ]);
    }
    if (tier === 'ELITE') {
      return scale([
        {
          id: 'ENEMY_CHARIOT_VANGUARD',
          name: '精锐铁轮战车手',
          title: '冲击先锋',
          isPlayer: false,
          position: 1,
          hp: 85,
          maxHp: 85,
          atk: 16,
          stress: 0,
          state: 'NORMAL',
          statuses: [],
          skills: [],
          nextIntent: { name: '战车冲撞（击退）', type: 'KNOCKBACK_STRIKE', value: 16 },
        },
        {
          id: 'ENEMY_BAAL_PRIEST_CH1',
          name: '赫利奥波利斯术士',
          title: '法老宫廷巫师',
          isPlayer: false,
          position: 2,
          hp: 72,
          maxHp: 72,
          atk: 13,
          stress: 0,
          state: 'NORMAL',
          statuses: [],
          skills: [],
          nextIntent: { name: '黑暗秘法诅咒', type: 'STRESS_ATTACK', value: 18 },
        },
      ]);
    }
    return scale([
      {
        id: 'BOSS_PHARAOH_GENERAL',
        name: '法老铁骑追兵大统帅',
        title: '第一章首领 · 红海拦截者',
        isPlayer: false,
        position: 1,
        hp: 165,
        maxHp: 165,
        atk: 20,
        stress: 0,
        state: 'NORMAL',
        statuses: [{ type: 'SHIELD', stacks: 15, duration: 99 }],
        skills: [],
        nextIntent: { name: '皇家战车碾压', type: 'KNOCKBACK_STRIKE', value: 20 },
      },
      {
        id: 'ENEMY_BAAL_PRIEST_GUARD',
        name: '王室太阳神祭司',
        title: '首领护卫',
        isPlayer: false,
        position: 2,
        hp: 75,
        maxHp: 75,
        atk: 14,
        stress: 0,
        state: 'NORMAL',
        statuses: [],
        skills: [],
        nextIntent: { name: '绝望低语', type: 'STRESS_ATTACK', value: 16 },
      },
    ]);
  }

  // 第二章：西奈旷野试炼
  if (chapter === 2) {
    if (tier === 'NORMAL') {
      return scale([
        {
          id: 'ENEMY_AMALEK_RAIDER',
          name: '亚玛力沙漠劫掠者',
          title: '荒野游骑',
          isPlayer: false,
          position: 1,
          hp: 72,
          maxHp: 72,
          atk: 14,
          stress: 0,
          state: 'NORMAL',
          statuses: [],
          skills: [],
          nextIntent: { name: '弯刀突袭', type: 'ATTACK', value: 14 },
        },
        {
          id: 'ENEMY_BAAL_PRIEST',
          name: '巴力咒术祭司',
          title: '偶像蛊惑者',
          isPlayer: false,
          position: 2,
          hp: 68,
          maxHp: 68,
          atk: 12,
          stress: 0,
          state: 'NORMAL',
          statuses: [],
          skills: [],
          nextIntent: { name: '金牛犊诱惑', type: 'STRESS_ATTACK', value: 18 },
        },
      ]);
    }
    return scale([
      {
        id: 'ENEMY_AMALEK_ELITE',
        name: '亚玛力重甲护卫',
        title: '荒野死士',
        isPlayer: false,
        position: 1,
        hp: 85,
        maxHp: 85,
        atk: 15,
        stress: 0,
        state: 'NORMAL',
        statuses: [],
        skills: [],
        nextIntent: { name: '盾击冲撞', type: 'KNOCKBACK_STRIKE', value: 15 },
      },
      {
        id: 'BOSS_ANAK_KING',
        name: '亚衲族重装巨人王',
        title: '第二章首领 · 希伯仑巨擘',
        isPlayer: false,
        position: 2,
        hp: 210,
        maxHp: 210,
        atk: 24,
        stress: 0,
        state: 'NORMAL',
        statuses: [],
        skills: [],
        nextIntent: { name: '巨人咆哮（全队压力）', type: 'STRESS_ATTACK', value: 24 },
      },
    ]);
  }

  // 第三章：约旦河与迦南诸城
  if (tier === 'NORMAL') {
    return scale([
      {
        id: 'ENEMY_CANAAN_PHALANX',
        name: '迦南重盾方阵兵',
        title: '城邦守军',
        isPlayer: false,
        position: 1,
        hp: 85,
        maxHp: 85,
        atk: 16,
        stress: 0,
        state: 'NORMAL',
        statuses: [{ type: 'SHIELD', stacks: 12, duration: 99 }],
        skills: [],
        nextIntent: { name: '长戟刺击', type: 'ATTACK', value: 16 },
      },
      {
        id: 'ENEMY_BAAL_HIGH_PRIEST',
        name: '亚舍拉神庙大祭司',
        title: '精神腐化者',
        isPlayer: false,
        position: 2,
        hp: 78,
        maxHp: 78,
        atk: 15,
        stress: 0,
        state: 'NORMAL',
        statuses: [],
        skills: [],
        nextIntent: { name: '异教狂乱咒言', type: 'STRESS_ATTACK', value: 20 },
      },
    ]);
  }

  return scale([
    {
      id: 'BOSS_JERICHO_GUARD',
      name: '耶利哥青铜巨盾卫',
      title: '内城近卫',
      isPlayer: false,
      position: 1,
      hp: 110,
      maxHp: 110,
      atk: 18,
      stress: 0,
      state: 'NORMAL',
      statuses: [{ type: 'SHIELD', stacks: 25, duration: 99 }],
      skills: [],
      nextIntent: { name: '重盾猛击', type: 'KNOCKBACK_STRIKE', value: 18 },
    },
    {
      id: 'BOSS_JERICHO_COMMANDER',
      name: '耶利哥铁壁大统帅',
      title: '终章首领 · 迦南诸王盟主',
      isPlayer: false,
      position: 2,
      hp: 260,
      maxHp: 260,
      atk: 28,
      stress: 0,
      state: 'NORMAL',
      statuses: [],
      skills: [],
      nextIntent: { name: '围城号角（心智震慑）', type: 'STRESS_ATTACK', value: 26 },
    },
  ]);
}
