import { Combatant } from '../combat/types';
import { createAnakGiantEncounter } from '../combat/entities';

export function createEncounterByTier(tier: 'NORMAL' | 'ELITE' | 'BOSS'): Combatant[] {
  if (tier === 'NORMAL') {
    return [
      {
        id: 'ENEMY_AMALEK_SCOUT_1',
        name: '亚玛力沙漠斥候',
        title: '荒野劫掠者',
        isPlayer: false,
        position: 1,
        hp: 62,
        maxHp: 62,
        atk: 12,
        stress: 0,
        state: 'NORMAL',
        statuses: [],
        skills: [],
        nextIntent: { name: '弯刀突袭', type: 'ATTACK', value: 12 },
      },
      {
        id: 'ENEMY_BAAL_PRIEST_1',
        name: '摩押咒术祭司',
        title: '偶像蛊惑者',
        isPlayer: false,
        position: 2,
        hp: 58,
        maxHp: 58,
        atk: 11,
        stress: 0,
        state: 'NORMAL',
        statuses: [],
        skills: [],
        nextIntent: { name: '诅咒低语', type: 'STRESS_ATTACK', value: 16 },
      },
    ];
  }

  if (tier === 'ELITE') {
    return createAnakGiantEncounter();
  }

  // 终极章节 Boss：耶利哥铁壁统帅
  return [
    {
      id: 'BOSS_JERICHO_GUARD',
      name: '迦南青铜禁卫',
      title: '城门重盾手',
      isPlayer: false,
      position: 1,
      hp: 95,
      maxHp: 95,
      atk: 15,
      stress: 0,
      state: 'NORMAL',
      statuses: [{ type: 'SHIELD', stacks: 20, duration: 99 }],
      skills: [],
      nextIntent: { name: '重盾猛击', type: 'ATTACK', value: 15 },
    },
    {
      id: 'BOSS_JERICHO_COMMANDER',
      name: '耶利哥铁壁大统帅',
      title: '迦南诸王联军统帅（首领）',
      isPlayer: false,
      position: 2,
      hp: 210,
      maxHp: 210,
      atk: 26,
      stress: 0,
      state: 'NORMAL',
      statuses: [],
      skills: [],
      nextIntent: { name: '围城号角（心智震慑）', type: 'STRESS_ATTACK', value: 24 },
    },
  ];
}
