import { Combatant, Skill, RelicDefinition, CombatLogEntry } from './types';

export interface CombatSnapshot {
  turn: number;
  faith: number;
  maxFaith: number;
  skillCounter: number;
  canReposition: boolean; // 每回合允许免费调位 1 次
  party: Combatant[];
  enemies: Combatant[];
  equippedRelics: RelicDefinition[];
  logs: CombatLogEntry[];
  result: 'ONGOING' | 'VICTORY' | 'DEFEAT';
}

export class CombatEngine {
  public state: CombatSnapshot;

  constructor(party: Combatant[], enemies: Combatant[], relics: RelicDefinition[]) {
    const hasBuddingRod = relics.some((r) => r.id === 'RELIC_BUDDING_ROD');
    // 规范化初始站位 1..N
    const normParty = JSON.parse(JSON.stringify(party)) as Combatant[];
    normParty.sort((a, b) => a.position - b.position).forEach((p, idx) => (p.position = idx + 1));

    const normEnemies = JSON.parse(JSON.stringify(enemies)) as Combatant[];
    normEnemies.sort((a, b) => a.position - b.position).forEach((e, idx) => (e.position = idx + 1));

    this.state = {
      turn: 1,
      faith: 35,
      maxFaith: hasBuddingRod ? 120 : 100,
      skillCounter: 0,
      canReposition: true,
      party: normParty,
      enemies: normEnemies,
      equippedRelics: relics,
      logs: [
        {
          id: 'INIT',
          text: '【遭遇战开始】注意技能的【站位限制】！善用拉拽/击退打乱敌方阵型。',
          type: 'NORMAL',
        },
      ],
      result: 'ONGOING',
    };

    if (this.hasRelic('RELIC_GIDEON_TORCH')) {
      this.state.enemies.forEach((e) => {
        if (e.hp > 0) e.statuses.push({ type: 'BURN', stacks: 2, duration: 3 });
      });
      this.state.party.forEach((p) => {
        if (p.hp > 0) this.grantShield(p, 10);
      });
      this.addLog('【圣物：基甸的瓦瓶火把】敌方全体陷入 2 层灼烧，我方全员获得 10 点圣盾！', 'SYNERGY');
    }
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

  // 核心阵型重排算法：处理拉拽、击退、冲锋
  private shiftUnitPosition(list: Combatant[], unitId: string, delta: number) {
    const ordered = [...list].sort((a, b) => a.position - b.position);
    const currentIndex = ordered.findIndex((u) => u.id === unitId);
    if (currentIndex === -1) return;

    const targetIndex = Math.max(0, Math.min(ordered.length - 1, currentIndex + delta));
    if (targetIndex === currentIndex) return;

    const [moved] = ordered.splice(currentIndex, 1);
    ordered.splice(targetIndex, 0, moved);
    ordered.forEach((u, idx) => {
      u.position = idx + 1;
    });
  }

  // 玩家手动战术调位（每回合限 1 次，将指定英雄向前移动 1 格）
  public swapHeroForward(heroId: string): CombatSnapshot {
    if (!this.state.canReposition || this.state.result !== 'ONGOING') return this.state;
    const hero = this.state.party.find((p) => p.id === heroId);
    if (!hero || hero.position <= 1) return this.state;

    this.shiftUnitPosition(this.state.party, heroId, -1);
    this.state.canReposition = false;
    this.addLog(`【战术整队】${hero.name} 向前跨步进入 ${hero.position} 号位！`);
    return { ...this.state };
  }

  private triggerRelicSynergies(event: 'ON_BURN_APPLIED' | 'ON_TURN_START' | 'ON_SKILL_USED') {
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
        this.addLog(`【连锁：西奈火柱余烬】引爆 ${totalBurnHits} 名敌人灼烧造成 6 点真伤，全队 +3 圣盾！`, 'SYNERGY');
      }
    }

    if (event === 'ON_TURN_START') {
      if (this.hasRelic('RELIC_BRONZE_SERPENT')) {
        let cleansedStacks = 0;
        this.state.party.forEach((p) => {
          if (p.hp <= 0) return;
          const negs = p.statuses.filter((s) => s.type === 'POISON' || s.type === 'BURN');
          negs.forEach((n) => (cleansedStacks += n.stacks));
          p.statuses = p.statuses.filter((s) => s.type !== 'POISON' && s.type !== 'BURN');
        });

        if (cleansedStacks > 0) {
          const frontEnemy = [...this.state.enemies].sort((a, b) => a.position - b.position).find((e) => e.hp > 0);
          const reflectDmg = cleansedStacks * 12;
          if (frontEnemy) frontEnemy.hp = Math.max(0, frontEnemy.hp - reflectDmg);
          this.state.faith = Math.min(this.state.maxFaith, this.state.faith + cleansedStacks * 2);
          this.addLog(`【连锁：摩西的青铜蛇】净化 ${cleansedStacks} 层毒素，反噬敌方前排 ${reflectDmg} 点伤害！`, 'SYNERGY');
        }
      }

      if (this.hasRelic('RELIC_BUDDING_ROD')) {
        this.state.party.forEach((p) => {
          if (p.hp > 0) p.hp = Math.min(p.maxHp, p.hp + 5);
        });
        this.addLog('【圣物：亚伦发芽的杖】生机涌流，我方全员恢复 5 点生命！', 'SYNERGY');
      }
    }

    if (event === 'ON_SKILL_USED' && this.state.skillCounter % 3 === 0) {
      if (this.hasRelic('RELIC_RAM_HORN')) {
        this.state.enemies.forEach((e) => {
          e.statuses = e.statuses.filter((s) => s.type !== 'SHIELD');
        });
        this.state.party.forEach((p) => {
          if (p.hp > 0) p.stress = Math.max(0, p.stress - 12);
        });
        this.addLog('【连锁：耶利哥羊角号】号角震天！敌方护盾归零，全队压力 -12！', 'SYNERGY');
      }

      if (this.hasRelic('RELIC_DAVID_SLING')) {
        const aliveEnemies = this.state.enemies.filter((e) => e.hp > 0);
        if (aliveEnemies.length > 0) {
          const highestHpEnemy = aliveEnemies.reduce((a, b) => (a.hp > b.hp ? a : b));
          highestHpEnemy.hp = Math.max(0, highestHpEnemy.hp - 24);
          this.addLog(`【连锁：以拉谷投石索】飞石命中 ${highestHpEnemy.name}，造成 24 点破甲重创！`, 'SYNERGY');
        }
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

    if (hero.stress >= 80 && this.hasRelic('RELIC_AARON_BREASTPLATE') && this.state.faith >= 5) {
      this.state.faith -= 5;
      hero.stress = Math.max(0, hero.stress - 25);
      this.addLog(`【胸牌庇佑】消耗 5 信力为 ${hero.name} 抵消 25 点灵魂重压！`, 'SYNERGY');
    }

    if (hero.stress >= 100 && hero.state === 'NORMAL') {
      const bonus = this.hasRelic('RELIC_MERCY_SEAT') ? 0.35 : 0;
      const virtueChance = 0.25 + (this.state.faith / 100) * 0.35 + bonus;
      if (Math.random() < virtueChance) {
        hero.state = 'VIRTUOUS';
        hero.afflictionName = '先知恩膏 · 烈火之心';
        hero.stress = 20;
        hero.atk = Math.round(hero.atk * 1.4);
        this.addLog(`【先知觉醒！】${hero.name} 被圣灵充满！攻击力暴涨 40%！`, 'MIRACLE');
      } else {
        hero.state = 'AFFLICTED';
        hero.afflictionName = '灵魂崩溃 · 旷野怨言';
        hero.stress = 70;
        this.addLog(`【信仰崩溃！】${hero.name} 陷入旷野怨言，军心剧烈动摇！`, 'CRISIS');
      }
    }
  }

  public executePlayerSkill(actorId: string, skill: Skill, targetId?: string): CombatSnapshot {
    if (this.state.result !== 'ONGOING') return this.state;

    const actor = this.state.party.find((p) => p.id === actorId);
    if (!actor || actor.hp <= 0 || this.state.faith < skill.faithCost) return this.state;

    // 站位合法性校验
    if (!skill.validPositions.includes(actor.position)) return this.state;

    if (skill.targetType === 'ENEMY_SINGLE') {
      const target = this.state.enemies.find((e) => e.id === targetId && e.hp > 0);
      if (!target) return this.state;
      if (skill.targetPositions && !skill.targetPositions.includes(target.position)) {
        return this.state;
      }
    }

    this.state.faith -= skill.faithCost;
    this.state.skillCounter += 1;

    if (actor.state === 'AFFLICTED' && Math.random() < 0.35) {
      this.state.party.forEach((p) => this.applyStress(p, 8));
      this.addLog(`【怨言蔓延】${actor.name} 发出哀叹，全队压力 +8！`, 'CRISIS');
    }

    if (skill.id === 'SK_HEBRON_FURY') {
      actor.hp = Math.max(1, actor.hp - 8);
    }

    if (skill.targetType === 'ENEMY_SINGLE') {
      const target = this.state.enemies.find((e) => e.id === targetId && e.hp > 0)!;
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

      // 执行目标强制位移（拉拽 / 击退）
      if (skill.displacement && target.hp > 0) {
        this.shiftUnitPosition(this.state.enemies, target.id, skill.displacement);
        this.addLog(
          `【阵型扰乱】${target.name} 被强行${skill.displacement < 0 ? '拉拽至前排' : '击退至后排'}（当前 ${target.position} 号位）！`,
          'SYNERGY'
        );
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
      if (skill.id === 'SK_MENORAH_LIGHT') {
        this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 18);
      }
      this.addLog(`${actor.name} 发动【${skill.name}】，圣光笼罩了队伍！`);
    }

    if (skill.shieldAmount && skill.targetType === 'ENEMY_SINGLE') {
      this.grantShield(actor, skill.shieldAmount);
    }

    // 执行施法者自身位移（冲锋 / 后撤）
    if (skill.moveSelf) {
      this.shiftUnitPosition(this.state.party, actor.id, skill.moveSelf);
    }

    this.triggerRelicSynergies('ON_SKILL_USED');
    this.checkBattleEnd();
    return { ...this.state };
  }

  public endPlayerTurn(): CombatSnapshot {
    if (this.state.result !== 'ONGOING') return this.state;

    const orderedEnemies = [...this.state.enemies].sort((a, b) => a.position - b.position);

    orderedEnemies.forEach((enemy) => {
      if (enemy.hp <= 0 || !enemy.nextIntent) return;
      const aliveParty = [...this.state.party].sort((a, b) => a.position - b.position).filter((p) => p.hp > 0);
      if (aliveParty.length === 0) return;

      // 特殊战术机制：后排巴力祭司如果被玩家“拉拽”到了 1 号位，本回合将陷入慌乱无法吟唱！
      if (enemy.id.includes('BAAL_PRIEST') && enemy.position === 1) {
        this.addLog(`【站位克制！】${enemy.name} 被暴露在 1 号前排，阵脚大乱，本回合无法施放咒术！`, 'MIRACLE');
        this.shiftUnitPosition(this.state.enemies, enemy.id, +2); // 仓皇逃回后排
        return;
      }

      if (enemy.nextIntent.type === 'ATTACK' || enemy.nextIntent.type === 'KNOCKBACK_STRIKE') {
        const target = aliveParty[0];
        this.applyDamage(target, enemy.nextIntent.value);
        this.addLog(`${enemy.name} 发动【${enemy.nextIntent.name}】，对前排 ${target.name} 造成 ${enemy.nextIntent.value} 点伤害！`, 'CRISIS');

        if (enemy.nextIntent.type === 'KNOCKBACK_STRIKE' && target.hp > 0) {
          this.shiftUnitPosition(this.state.party, target.id, +2);
          this.addLog(`【阵型冲击】${target.name} 被重锤击退至后排！`, 'CRISIS');
        }
      } else if (enemy.nextIntent.type === 'STRESS_ATTACK') {
        aliveParty.forEach((p) => this.applyStress(p, enemy.nextIntent!.value));
        this.addLog(`${enemy.name} 释放【${enemy.nextIntent.name}】，全队灵魂压力剧增！`, 'CRISIS');
      }

      if (enemy.id === 'ENEMY_ANAK_GIANT' || enemy.id === 'BOSS_JERICHO_COMMANDER') {
        enemy.nextIntent =
          enemy.nextIntent.type === 'STRESS_ATTACK'
            ? { name: '铁壁重锤（击退重击）', type: 'KNOCKBACK_STRIKE', value: 26 }
            : { name: '围城号角（心智震慑）', type: 'STRESS_ATTACK', value: 22 };
      }
    });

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

    this.state.turn += 1;
    this.state.canReposition = true;
    this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 10);
    this.triggerRelicSynergies('ON_TURN_START');
    this.checkBattleEnd();
    return { ...this.state };
  }

  private checkBattleEnd() {
    if (this.state.enemies.every((e) => e.hp <= 0)) {
      this.state.result = 'VICTORY';
      this.addLog('【荣耀得胜！】敌阵已溃散，神圣战利品正在前方显现！', 'MIRACLE');
    } else if (this.state.party.every((p) => p.hp <= 0)) {
      this.state.result = 'DEFEAT';
      this.addLog('【远征覆灭】先遣队全军覆没，旷野的黄沙掩埋了折断的旌旗。', 'CRISIS');
    }
  }
}
