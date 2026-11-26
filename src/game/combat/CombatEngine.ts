import { Combatant, Skill, RelicDefinition, CombatLogEntry } from './types';

export interface CombatSnapshot {
  turn: number;
  faith: number;
  maxFaith: number;
  skillCounter: number;
  party: Combatant[];
  enemies: Combatant[];
  equippedRelics: RelicDefinition[];
  logs: CombatLogEntry[];
  result: 'ONGOING' | 'VICTORY' | 'DEFEAT';
}

export class CombatEngine {
  public state: CombatSnapshot;

  constructor(party: Combatant[], enemies: Combatant[], relics: RelicDefinition[]) {
    this.state = {
      turn: 1,
      faith: 30,
      maxFaith: 100,
      skillCounter: 0,
      party: JSON.parse(JSON.stringify(party)),
      enemies: JSON.parse(JSON.stringify(enemies)),
      equippedRelics: relics,
      logs: [
        {
          id: 'INIT',
          text: '【遭遇战开始】亚衲族巨人挡住了通往希伯仑的隘口！注意敌人的意图预告与我方灵性压力。',
          type: 'NORMAL',
        },
      ],
      result: 'ONGOING',
    };
  }

  private addLog(text: string, type: CombatLogEntry['type'] = 'NORMAL') {
    this.state.logs = [
      { id: `${Date.now()}-${Math.random()}`, text, type },
      ...this.state.logs.slice(0, 18),
    ];
  }

  private hasRelic(id: string): boolean {
    return this.state.equippedRelics.some((r) => r.id === id);
  }

  // 核心协同触发器：处理圣物之间的化学反应
  private triggerRelicSynergies(event: 'ON_BURN_APPLIED' | 'ON_TURN_START' | 'ON_SKILL_USED') {
    // 1. 【西奈火柱余烬】连锁：施加灼烧时引爆全场灼烧真伤 + 护盾
    if (event === 'ON_BURN_APPLIED' && this.hasRelic('RELIC_PILLAR_OF_FIRE')) {
      let totalBurnHits = 0;
      this.state.enemies.forEach((e) => {
        if (e.hp > 0 && e.statuses.some((s) => s.type === 'BURN')) {
          e.hp = Math.max(0, e.hp - 6);
          totalBurnHits++;
        }
      });
      if (totalBurnHits > 0) {
        this.state.party.forEach((p) => {
          if (p.hp > 0) this.grantShield(p, 3);
        });
        this.addLog(
          `【圣物连锁：西奈火柱余烬】烈焰共鸣！引爆 ${totalBurnHits} 名敌人身上的灼烧造成 6 点真伤，全队获得 3 点圣盾！`,
          'SYNERGY'
        );
      }
    }

    // 2. 【摩西的青铜蛇】连锁：回合开始净化我方中毒/灼烧，转化为反噬伤害 + 信力
    if (event === 'ON_TURN_START' && this.hasRelic('RELIC_BRONZE_SERPENT')) {
      let cleansedStacks = 0;
      this.state.party.forEach((p) => {
        if (p.hp <= 0) return;
        const negs = p.statuses.filter((s) => s.type === 'POISON' || s.type === 'BURN');
        negs.forEach((n) => (cleansedStacks += n.stacks));
        p.statuses = p.statuses.filter((s) => s.type !== 'POISON' && s.type !== 'BURN');
      });

      if (cleansedStacks > 0) {
        const frontEnemy = this.state.enemies.find((e) => e.hp > 0);
        const reflectDmg = cleansedStacks * 12;
        if (frontEnemy) {
          frontEnemy.hp = Math.max(0, frontEnemy.hp - reflectDmg);
        }
        this.state.faith = Math.min(this.state.maxFaith, this.state.faith + cleansedStacks * 2);
        this.addLog(
          `【圣物连锁：摩西的铜蛇】净化全队 ${cleansedStacks} 层毒素，反噬敌方前排 ${reflectDmg} 点神圣伤害，恢复 ${cleansedStacks * 2} 信力！`,
          'SYNERGY'
        );
      }
    }

    // 3. 【耶利哥羊角号】连锁：每 3 次技能吹响号角
    if (event === 'ON_SKILL_USED' && this.hasRelic('RELIC_RAM_HORN')) {
      if (this.state.skillCounter % 3 === 0) {
        this.state.enemies.forEach((e) => {
          e.statuses = e.statuses.filter((s) => s.type !== 'SHIELD');
        });
        this.state.party.forEach((p) => {
          if (p.hp > 0) p.stress = Math.max(0, p.stress - 12);
        });
        this.addLog(
          `【圣物连锁：耶利哥羊角号】第七日号角响起！震碎敌方全部护盾，并安抚我方全员 12 点压力！`,
          'SYNERGY'
        );
      }
    }
  }

  private grantShield(unit: Combatant, amount: number) {
    const existing = unit.statuses.find((s) => s.type === 'SHIELD');
    if (existing) existing.stacks += amount;
    else unit.statuses.push({ type: 'SHIELD', stacks: amount, duration: 2 });
  }

  private applyDamage(target: Combatant, rawDamage: number) {
    let dmg = rawDamage;
    const shield = target.statuses.find((s) => s.type === 'SHIELD');
    if (shield && shield.stacks > 0) {
      const absorbed = Math.min(shield.stacks, dmg);
      shield.stacks -= absorbed;
      dmg -= absorbed;
      if (shield.stacks <= 0) {
        target.statuses = target.statuses.filter((s) => s.type !== 'SHIELD');
      }
    }
    target.hp = Math.max(0, target.hp - dmg);
  }

  private applyStress(hero: Combatant, amount: number) {
    if (!hero.isPlayer || hero.hp <= 0) return;
    hero.stress = Math.max(0, Math.min(100, hero.stress + amount));

    // 圣物【大祭司十二宝石胸牌】救场
    if (hero.stress >= 80 && this.hasRelic('RELIC_AARON_BREASTPLATE') && this.state.faith >= 5) {
      this.state.faith -= 5;
      hero.stress = Math.max(0, hero.stress - 25);
      this.addLog(`【胸牌庇佑】宝石发出微光，消耗 5 信力为 ${hero.name} 抵消了 25 点灵魂重压！`, 'SYNERGY');
    }

    // 压力满 100 触发《暗黑地牢》式【灵魂试炼】
    if (hero.stress >= 100 && hero.state === 'NORMAL') {
      const virtueChance = 0.25 + (this.state.faith / 100) * 0.35; // 信力越高，先知觉醒概率越高！
      if (Math.random() < virtueChance) {
        hero.state = 'VIRTUOUS';
        hero.afflictionName = '先知恩膏 · 烈火之心';
        hero.stress = 25;
        hero.atk = Math.round(hero.atk * 1.4);
        this.addLog(
          `【灵魂试炼：先知觉醒！】${hero.name} 在绝境中仰望星空，被圣灵充满！攻击力暴涨 40%！`,
          'MIRACLE'
        );
      } else {
        hero.state = 'AFFLICTED';
        hero.afflictionName = '灵魂崩溃 · 旷野怨言';
        hero.stress = 70;
        this.addLog(
          `【灵魂试炼：信仰崩溃！】${hero.name} 陷入绝望与怨言，开始动摇全队军心！`,
          'CRISIS'
        );
      }
    }
  }

  // 玩家释放技能
  public executePlayerSkill(actorId: string, skill: Skill, targetId?: string): CombatSnapshot {
    if (this.state.result !== 'ONGOING') return this.state;

    const actor = this.state.party.find((p) => p.id === actorId);
    if (!actor || actor.hp <= 0 || this.state.faith < skill.faithCost) return this.state;

    this.state.faith -= skill.faithCost;
    this.state.skillCounter += 1;

    // 灵性崩溃状态下的负面副作用
    if (actor.state === 'AFFLICTED' && Math.random() < 0.35) {
      this.state.party.forEach((p) => this.applyStress(p, 8));
      this.addLog(`【怨言蔓延】处于崩溃中的 ${actor.name} 发出哀叹，全队压力 +8！`, 'CRISIS');
    }

    if (skill.targetType === 'ENEMY_SINGLE') {
      const target =
        this.state.enemies.find((e) => e.id === targetId && e.hp > 0) ||
        this.state.enemies.find((e) => e.hp > 0);
      if (target) {
        let mult = skill.damageMultiplier || 1;
        if (skill.id === 'SK_GIANT_SLAYER' && target.statuses.length > 0) {
          mult += 0.5;
        }
        const dmg = Math.round(actor.atk * mult);
        this.applyDamage(target, dmg);
        this.addLog(`${actor.name} 施展【${skill.name}】，对 ${target.name} 造成 ${dmg} 点伤害！`);

        if (skill.applyStatus) {
          target.statuses.push({ ...skill.applyStatus });
          if (skill.applyStatus.type === 'BURN') this.triggerRelicSynergies('ON_BURN_APPLIED');
        }
      }
    } else if (skill.targetType === 'ENEMY_ALL') {
      this.state.enemies.forEach((e) => {
        if (e.hp <= 0) return;
        if (skill.damageMultiplier) {
          const dmg = Math.round(actor.atk * skill.damageMultiplier);
          this.applyDamage(e, dmg);
        }
        if (skill.applyStatus) {
          e.statuses.push({ ...skill.applyStatus });
        }
      });
      if (skill.id === 'SK_PURIFYING_FLAME') {
        this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 8);
      }
      this.addLog(`${actor.name} 释放范围神术【${skill.name}】，烈火席卷敌阵！`);
      if (skill.applyStatus?.type === 'BURN') this.triggerRelicSynergies('ON_BURN_APPLIED');
    } else if (skill.targetType === 'ALLY_ALL' || skill.targetType === 'SELF') {
      const targets = skill.targetType === 'SELF' ? [actor] : this.state.party.filter((p) => p.hp > 0);
      targets.forEach((t) => {
        if (skill.healAmount) t.hp = Math.min(t.maxHp, t.hp + skill.healAmount);
        if (skill.shieldAmount) this.grantShield(t, skill.shieldAmount);
        if (skill.stressDelta) this.applyStress(t, skill.stressDelta);
      });
      if (skill.id === 'SK_ARK_BARRIER') {
        this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 6);
      }
      if (skill.id === 'SK_MARTYR_TAUNT' && skill.applyStatus) {
        actor.statuses.push({ ...skill.applyStatus });
        this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 15);
      }
      this.addLog(`${actor.name} 发动【${skill.name}】，圣光笼罩了队伍！`);
    }

    if (skill.shieldAmount && skill.targetType === 'ENEMY_SINGLE') {
      this.grantShield(actor, skill.shieldAmount);
    }

    this.triggerRelicSynergies('ON_SKILL_USED');
    this.checkBattleEnd();
    return { ...this.state };
  }

  // 结束玩家回合，结算异常状态与敌人行动
  public endPlayerTurn(): CombatSnapshot {
    if (this.state.result !== 'ONGOING') return this.state;

    // 1. 敌人行动
    this.state.enemies.forEach((enemy) => {
      if (enemy.hp <= 0 || !enemy.nextIntent) return;
      const aliveParty = this.state.party.filter((p) => p.hp > 0);
      if (aliveParty.length === 0) return;

      if (enemy.nextIntent.type === 'ATTACK') {
        const target = aliveParty[0]; // 攻击最前排
        this.applyDamage(target, enemy.nextIntent.value);
        this.addLog(`${enemy.name} 发动【${enemy.nextIntent.name}】，对前排 ${target.name} 造成 ${enemy.nextIntent.value} 点伤害！`, 'CRISIS');
      } else if (enemy.nextIntent.type === 'STRESS_ATTACK') {
        aliveParty.forEach((p) => this.applyStress(p, enemy.nextIntent!.value));
        this.addLog(`${enemy.name} 释放【${enemy.nextIntent.name}】，全队灵魂压力剧增！`, 'CRISIS');
      }

      // 切换下一回合意图
      if (enemy.id === 'ENEMY_ANAK_GIANT') {
        enemy.nextIntent =
          enemy.nextIntent.type === 'STRESS_ATTACK'
            ? { name: '巨木重锤（毁灭重击）', type: 'ATTACK', value: 28 }
            : { name: '巨人咆哮（心智震慑）', type: 'STRESS_ATTACK', value: 20 };
      }
    });

    // 2. 结算持续伤害（灼烧/中毒）
    [...this.state.party, ...this.state.enemies].forEach((unit) => {
      if (unit.hp <= 0) return;
      unit.statuses.forEach((st) => {
        if (st.type === 'BURN' || st.type === 'POISON') {
          const dot = st.stacks * 4;
          unit.hp = Math.max(0, unit.hp - dot);
        }
        st.duration -= 1;
      });
      unit.statuses = unit.statuses.filter((st) => st.duration > 0);
    });

    // 3. 进入新回合
    this.state.turn += 1;
    this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 10);
    this.triggerRelicSynergies('ON_TURN_START');
    this.checkBattleEnd();
    return { ...this.state };
  }

  private checkBattleEnd() {
    if (this.state.enemies.every((e) => e.hp <= 0)) {
      this.state.result = 'VICTORY';
      this.addLog('【荣耀得胜！】亚衲族巨人在约柜的荣光前倒下，希伯仑的道路已敞开！', 'MIRACLE');
    } else if (this.state.party.every((p) => p.hp <= 0)) {
      this.state.result = 'DEFEAT';
      this.addLog('【远征覆灭】先遣队全军覆没，旷野的黄沙掩埋了折断的旌旗。', 'CRISIS');
    }
  }
}
