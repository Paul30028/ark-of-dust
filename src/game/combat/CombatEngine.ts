import { Combatant, Skill, RelicDefinition, CombatLogEntry, StatusEffect, StatusType, CombatRunModifiers, AuxiliaryTroopId } from './types';
import { SupplyDefinition } from './supplies';

export type ArkMiracleType = 'CLOUD_SHIELD' | 'SINAI_THUNDER' | 'MOSES_STAFF';

export interface CombatMetrics {
  stunsInflicted: number;
  virtuesTriggered: number;
  burnDetonations: number;
}

export interface CombatSnapshot {
  turn: number;
  faith: number;
  maxFaith: number;
  skillCounter: number;
  canReposition: boolean;
  freeRepositionAvailable: boolean;
  actedHeroIds: string[];
  party: Combatant[];
  enemies: Combatant[];
  equippedRelics: RelicDefinition[];
  equippedSupplies: SupplyDefinition[];
  auxiliary: { id: AuxiliaryTroopId; tier: number } | null;
  atkBonusFlat: number;
  logs: CombatLogEntry[];
  metrics: CombatMetrics;
  result: 'ONGOING' | 'VICTORY' | 'DEFEAT';
}

export class CombatEngine {
  public state: CombatSnapshot;
  private runModifiers?: CombatRunModifiers;

  constructor(
    party: Combatant[],
    enemies: Combatant[],
    relics: RelicDefinition[],
    ascensionLevel: number = 0,
    supplies: SupplyDefinition[] = [],
    runModifiers?: CombatRunModifiers
  ) {
    this.runModifiers = runModifiers;
    const hasBuddingRod = relics.some((r) => r.id === 'RELIC_BUDDING_ROD');
    const hasJordanStones = relics.some((r) => r.id === 'RELIC_JORDAN_STONES');
    const maxFaith = hasBuddingRod ? 120 : 100;
    const normParty = JSON.parse(JSON.stringify(party)) as Combatant[];
    normParty.sort((a, b) => a.position - b.position).forEach((p, idx) => (p.position = idx + 1));

    const normEnemies = JSON.parse(JSON.stringify(enemies)) as Combatant[];
    normEnemies.sort((a, b) => a.position - b.position).forEach((e, idx) => (e.position = idx + 1));

    const baseFaith = ascensionLevel >= 3 ? 25 : 35;
    const startFaith = Math.max(5, Math.min(maxFaith, baseFaith + (runModifiers?.startFaithDelta || 0)));

    this.state = {
      turn: 1,
      faith: startFaith,
      maxFaith,
      skillCounter: 0,
      canReposition: true,
      freeRepositionAvailable: hasJordanStones,
      actedHeroIds: [],
      party: normParty,
      enemies: normEnemies,
      equippedRelics: relics,
      equippedSupplies: [...supplies],
      auxiliary: runModifiers?.auxiliary ?? null,
      atkBonusFlat: runModifiers?.atkBonusFlat || 0,
      logs: [
        {
          id: 'INIT',
          text: `【遭遇战开始】${ascensionLevel > 0 ? `[十灾进阶 Lv.${ascensionLevel}] ` : ''}善用站位拉拽、圣物连锁与约柜主动神迹击溃强敌！`,
          type: 'NORMAL',
        },
      ],
      metrics: {
        stunsInflicted: 0,
        virtuesTriggered: 0,
        burnDetonations: 0,
      },
      result: 'ONGOING',
    };

    if (ascensionLevel >= 6) {
      this.state.party.forEach((p) => {
        if (p.hp > 0) this.applyStress(p, 8);
      });
      this.addLog('【六灾词缀：冰雹烈火】开局阴霾笼罩，我方全员灵魂压力 +8！', 'CRISIS');
    }

    if (runModifiers) {
      if (runModifiers.starvingPenalty) {
        this.state.party.forEach((p) => {
          if (p.hp > 0) this.applyStress(p, 12);
        });
        this.addLog('【饥渴行军】断粮疲惫拖累前锋，我方全员开局灵魂压力 +12！', 'CRISIS');
      }
      if (runModifiers.startStressDelta) {
        this.state.party.forEach((p) => {
          if (p.hp > 0) this.applyStress(p, runModifiers.startStressDelta!);
        });
      }
      if (runModifiers.startShieldAll > 0) {
        this.state.party.forEach((p) => {
          if (p.hp > 0) this.grantShield(p, runModifiers.startShieldAll);
        });
        this.addLog(`【会幕工坊 & 军律庇佑】全队开局获得 +${runModifiers.startShieldAll} 点圣盾！`, 'SYNERGY');
      }
      if (runModifiers.eraSiegeAura) {
        this.addLog('【纪元 III · 约柜攻城号角】全军攻击额外 +2、护盾强化！', 'MIRACLE');
      }
      this.triggerAuxiliarySupport('TURN_START');
    }

    if (this.hasRelic('RELIC_GIDEON_TORCH')) {
      this.state.enemies.forEach((e) => {
        if (e.hp > 0) e.statuses.push({ type: 'BURN', stacks: 2, duration: 3 });
      });
      this.state.party.forEach((p) => {
        if (p.hp > 0) this.grantShield(p, 10);
      });
      this.addLog('【圣物：基甸的瓦瓶火把】敌方全体陷入 2 层灼烧，我方全员获得 10 点圣盾！', 'SYNERGY');
    }

    if (this.hasRelic('RELIC_JORDAN_STONES')) {
      this.state.party.forEach((p) => {
        if (p.hp > 0) this.grantShield(p, 15);
      });
      this.addLog('【圣物：约旦河十二块立石】立石庇佑！我方全员开局获得 15 点圣盾！', 'SYNERGY');
    }

    if (this.hasRelic('RELIC_CAPTURED_ARK')) {
      this.state.enemies.forEach((e) => {
        if (e.id.includes('BOSS') || e.id.includes('GIANT') || e.id.includes('ELITE')) {
          e.atk = Math.round(e.atk * 0.85);
        }
      });
    }

    if (this.hasRelic('RELIC_MANNA_JAR')) {
      this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 12);
      this.addLog('【圣物：金罐盛装的玛拿】开局约柜信力 +12！', 'SYNERGY');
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

  public swapHeroForward(heroId: string): CombatSnapshot {
    if ((!this.state.canReposition && !this.state.freeRepositionAvailable) || this.state.result !== 'ONGOING') {
      return this.state;
    }
    const hero = this.state.party.find((p) => p.id === heroId);
    if (!hero || hero.position <= 1) return this.state;

    this.shiftUnitPosition(this.state.party, heroId, -1);
    if (this.state.freeRepositionAvailable) {
      this.state.freeRepositionAvailable = false;
      this.addLog(`【约旦河立石】${hero.name} 免费前跨进入 ${hero.position} 号位（不消耗本回合调位）！`, 'SYNERGY');
    } else {
      this.state.canReposition = false;
      this.addLog(`【战术整队】${hero.name} 向前跨步进入 ${hero.position} 号位！`);
    }
    if (this.hasRelic('RELIC_DEBORAH_PALM')) {
      this.state.party.forEach((p) => {
        if (p.hp > 0) this.addStatus(p, { type: 'BLESSING', stacks: 1, duration: 2 });
      });
      this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 4);
      this.addLog('【圣物：棕树下的审断冠冕】全队获得 1 层【祝福】并恢复 4 信力！', 'SYNERGY');
    }
    return { ...this.state };
  }

  public invokeArkMiracle(miracle: ArkMiracleType): CombatSnapshot {
    if (this.state.result !== 'ONGOING') return this.state;

    if (miracle === 'CLOUD_SHIELD' && this.state.faith >= 25) {
      this.state.faith -= 25;
      this.state.party.forEach((p) => {
        if (p.hp <= 0) return;
        this.grantShield(p, 18);
        p.statuses = p.statuses.filter((s) => s.type !== 'POISON' && s.type !== 'STUN');
      });
      this.addLog('【约柜神迹：云柱蔽日】神圣云彩遮蔽全军！全队获得 18 点圣盾并净化毒素！', 'MIRACLE');
    } else if (miracle === 'SINAI_THUNDER' && this.state.faith >= 35) {
      this.state.faith -= 35;
      this.state.enemies.forEach((e) => {
        if (e.hp <= 0) return;
        e.hp = Math.max(0, e.hp - 28);
        e.statuses.push({ type: 'BURN', stacks: 2, duration: 3 });
      });
      this.addLog('【约柜神迹：西奈雷火】天火降临！对敌方全体造成 28 点神圣真伤并附加 2 层灼烧！', 'MIRACLE');
      this.triggerRelicSynergies('ON_BURN_APPLIED');
    } else if (miracle === 'MOSES_STAFF' && this.state.faith >= 45) {
      this.state.faith -= 45;
      this.state.party.forEach((p) => {
        if (p.hp <= 0) return;
        p.stress = Math.max(0, p.stress - 50);
        p.atk = Math.round(p.atk * 1.25);
      });
      this.addLog('【约柜神迹：摩西举杖】全军士气如虹！全队压力 -50，攻击力永久提升 25%！', 'MIRACLE');
    }

    if (this.hasRelic('RELIC_ELIJAH_CHARIOT')) {
      this.state.enemies.forEach((e) => {
        if (e.hp > 0) e.hp = Math.max(0, e.hp - 18);
      });
      this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 10);
      this.addLog('【圣物：以利亚烈火战车】神迹余波横扫敌阵，额外造成 18 点真伤并返还 10 信力！', 'SYNERGY');
    }

    this.checkBattleEnd();
    return { ...this.state };
  }

  public useSupply(supplyIndex: number): CombatSnapshot {
    if (this.state.result !== 'ONGOING') return this.state;
    const supply = this.state.equippedSupplies[supplyIndex];
    if (!supply) return this.state;

    const nextSupplies = [...this.state.equippedSupplies];
    nextSupplies.splice(supplyIndex, 1);
    this.state.equippedSupplies = nextSupplies;

    if (supply.faithGain) {
      this.state.faith = Math.min(this.state.maxFaith, this.state.faith + supply.faithGain);
    }

    this.state.party.forEach((p) => {
      if (p.hp <= 0) return;
      if (supply.healAmount) p.hp = Math.min(p.maxHp, p.hp + supply.healAmount);
      if (supply.shieldAmount) this.grantShield(p, supply.shieldAmount);
      if (supply.stressDelta) this.applyStress(p, supply.stressDelta);
      if (supply.blessingStacks) {
        this.addStatus(p, { type: 'BLESSING', stacks: supply.blessingStacks, duration: 3 });
      }
      if (supply.cleanseDots) {
        p.statuses = p.statuses.filter((s) => s.type !== 'POISON' && s.type !== 'BURN');
      }
    });

    this.addLog(`【战备供给：${supply.name}】${supply.description}`, 'MIRACLE');
    if (this.hasRelic('RELIC_MANNA_JAR')) {
      this.state.party.forEach((p) => {
        if (p.hp <= 0) return;
        this.grantShield(p, 10);
        this.applyStress(p, -10);
      });
      this.addLog('【圣物：金罐盛装的玛拿】物资共振！全队额外 +10 圣盾并安抚 10 压力！', 'SYNERGY');
    }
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

      if (this.hasRelic('RELIC_SCARLET_CORD')) {
        this.state.party.forEach((p) => {
          if (p.hp > 0 && p.hp / p.maxHp < 0.35) {
            this.grantShield(p, 8);
          }
        });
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

  private triggerAuxiliarySupport(phase: 'TURN_START' | 'TURN_END') {
    const aux = this.state.auxiliary;
    if (!aux) return;
    const tier = Math.max(1, aux.tier);

    if (phase === 'TURN_START') {
      if (aux.id === 'AUX_LEVITE_TRUMPETERS') {
        const faithGain = 3 + tier * 2;
        const stressCalm = 2 + tier * 2;
        this.state.faith = Math.min(this.state.maxFaith, this.state.faith + faithGain);
        this.state.party.forEach((p) => {
          if (p.hp > 0) this.applyStress(p, -stressCalm);
        });
        this.addLog(
          `【随军辅兵：利未圣咏号手 T${tier}】银号响彻战阵！信力 +${faithGain}，全队压力 -${stressCalm}！`,
          'SYNERGY'
        );
      } else if (aux.id === 'AUX_JUDAH_SPEARMEN') {
        const shieldAmt = 5 + tier * 4;
        this.state.party.forEach((p) => {
          if (p.hp > 0 && p.position <= 2) this.grantShield(p, shieldAmt);
        });
        this.addLog(
          `【随军辅兵：犹大青铜盾卫 T${tier}】列盾护阵！前排 1–2 号位获得 +${shieldAmt} 圣盾！`,
          'SYNERGY'
        );
      }
      return;
    }

    if (aux.id === 'AUX_BENJAMIN_SLINGERS') {
      const frontEnemy = [...this.state.enemies]
        .sort((a, b) => a.position - b.position)
        .find((e) => e.hp > 0);
      if (!frontEnemy) return;
      frontEnemy.statuses = frontEnemy.statuses.filter((s) => s.type !== 'SHIELD');
      const dmg = 8 + tier * 6;
      this.applyDamage(frontEnemy, dmg, true);
      this.addLog(
        `【随军辅兵：便雅悯投石小队 T${tier}】回合末破盾齐射！击碎 ${frontEnemy.name} 护盾并造成 ${dmg} 点穿刺伤害！`,
        'SYNERGY'
      );
    }
  }

  private getStatusStacks(unit: Combatant, type: StatusType): number {
    return unit.statuses
      .filter((s) => s.type === type)
      .reduce((sum, s) => sum + s.stacks, 0);
  }

  private addStatus(unit: Combatant, status: StatusEffect) {
    const existing = unit.statuses.find((s) => s.type === status.type);
    if (existing && (status.type === 'BLESSING' || status.type === 'SHIELD')) {
      existing.stacks += status.stacks;
      existing.duration = Math.max(existing.duration, status.duration);
    } else {
      unit.statuses.push({ ...status });
    }
  }

  private grantShield(unit: Combatant, amount: number) {
    const existing = unit.statuses.find((s) => s.type === 'SHIELD');
    if (existing) existing.stacks += amount;
    else unit.statuses.push({ type: 'SHIELD', stacks: amount, duration: 2 });
  }

  private applyDamage(target: Combatant, rawDamage: number, ignoreShield: boolean = false) {
    let dmg = rawDamage;
    if (target.isPlayer && target.position >= 3 && this.hasRelic('RELIC_MOSES_VEIL')) {
      dmg = Math.round(dmg * 0.75);
    }
    if (!ignoreShield) {
      const shield = target.statuses.find((s) => s.type === 'SHIELD');
      if (shield && shield.stacks > 0) {
        const absorbed = Math.min(shield.stacks, dmg);
        shield.stacks -= absorbed;
        dmg -= absorbed;
        if (shield.stacks <= 0) {
          target.statuses = target.statuses.filter((s) => s.type !== 'SHIELD');
        }
      }
    }
    const wasAlive = target.hp > 0;
    target.hp = Math.max(0, target.hp - dmg);

    // 击杀触发【米利暗的得胜手鼓】与律法【拿细耳苦修誓约】
    if (!target.isPlayer && wasAlive && target.hp === 0) {
      if (this.hasRelic('RELIC_MIRIAM_TIMBREL')) {
        this.state.party.forEach((p) => {
          if (p.hp > 0) p.stress = Math.max(0, p.stress - 15);
        });
        this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 12);
        this.addLog(`【圣物：米利暗手鼓】击溃 ${target.name}！全队压力 -15，信力 +12！`, 'SYNERGY');
      }
      if (this.runModifiers?.killFaithBonus) {
        this.state.faith = Math.min(this.state.maxFaith, this.state.faith + this.runModifiers.killFaithBonus);
        this.addLog(`【军律回响】斩敌凝聚信力 +${this.runModifiers.killFaithBonus}！`, 'SYNERGY');
      }
    }
  }

  private applyStress(hero: Combatant, amount: number) {
    if (!hero.isPlayer || hero.hp <= 0) return;
    let delta = amount;
    if (delta > 0 && hero.position >= 3 && this.hasRelic('RELIC_MOSES_VEIL')) {
      delta = Math.round(delta * 0.75);
    }
    hero.stress = Math.max(0, Math.min(100, hero.stress + delta));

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
        this.state.metrics.virtuesTriggered += 1;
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
    if (this.state.actedHeroIds.includes(actorId)) return this.state;

    const actor = this.state.party.find((p) => p.id === actorId);
    if (!actor || actor.hp <= 0 || this.state.faith < skill.faithCost) return this.state;
    if (this.getStatusStacks(actor, 'STUN') > 0) return this.state;
    if (!skill.validPositions.includes(actor.position)) return this.state;

    if (skill.targetType === 'ENEMY_SINGLE') {
      const target = this.state.enemies.find((e) => e.id === targetId && e.hp > 0);
      if (!target) return this.state;
      if (skill.targetPositions && !skill.targetPositions.includes(target.position)) {
        return this.state;
      }
    }

    if (skill.targetType === 'ALLY_SINGLE') {
      const allyTarget = this.state.party.find((p) => p.id === targetId && p.hp > 0);
      if (!allyTarget) return this.state;
    }

    this.state.faith -= skill.faithCost;
    this.state.actedHeroIds = [...this.state.actedHeroIds, actorId];
    if (skill.faithCost >= 15 && this.hasRelic('RELIC_SOLOMON_RING')) {
      this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 6);
    }
    this.state.skillCounter += 1;

    if (actor.state === 'AFFLICTED' && Math.random() < 0.35) {
      this.state.party.forEach((p) => this.applyStress(p, 8));
      this.addLog(`【怨言蔓延】${actor.name} 发出哀叹，全队压力 +8！`, 'CRISIS');
    }

    if (skill.id === 'SK_HEBRON_FURY') actor.hp = Math.max(1, actor.hp - 8);
    if (skill.id === 'SK_SAMSON_PILLAR_COLLAPSE') actor.hp = Math.max(1, actor.hp - 20);

    const effectiveAtk = actor.atk + (this.runModifiers?.atkBonusFlat || 0);
    const lowHpBonus =
      this.hasRelic('RELIC_SCARLET_CORD') && actor.hp / actor.maxHp < 0.35 ? 0.4 : 0;
    const blessingStacks = this.getStatusStacks(actor, 'BLESSING');
    const blessingMult = 1 + blessingStacks * 0.15;

    if (skill.targetType === 'ENEMY_SINGLE') {
      const target = this.state.enemies.find((e) => e.id === targetId && e.hp > 0)!;
      const hadBurnBeforeHit = this.getStatusStacks(target, 'BURN') > 0;
      let mult = ((skill.damageMultiplier || 1) + lowHpBonus) * blessingMult;
      if (skill.id === 'SK_GIANT_SLAYER' && target.statuses.length > 0) {
        mult += 0.5;
      }
      const dmg = Math.round(effectiveAtk * mult);
      this.applyDamage(target, dmg);
      this.addLog(`${actor.name} 施展【${skill.name}】，对 ${target.name} 造成 ${dmg} 点伤害！`);

      if (hadBurnBeforeHit && this.hasRelic('RELIC_CARMEL_ALTAR')) {
        this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 4);
        if (target.hp > 0) this.addStatus(target, { type: 'BURN', stacks: 1, duration: 3 });
        this.addLog(`【圣物：迦密山十二石祭坛】灼炎共鸣！信力 +4 并追加 1 层灼烧！`, 'SYNERGY');
      }

      if (skill.detonateBurnPerStack && target.hp > 0) {
        const burnStacks = this.getStatusStacks(target, 'BURN');
        if (burnStacks > 0) {
          const extraBurn = this.hasRelic('RELIC_CHERUBIM_SWORD') ? 4 : 0;
          const burstDmg = burnStacks * (skill.detonateBurnPerStack + extraBurn);
          target.statuses = target.statuses.filter((s) => s.type !== 'BURN');
          this.applyDamage(target, burstDmg, true);
          this.state.metrics.burnDetonations += 1;
          this.addLog(
            `【天火引爆！】${actor.name} 引爆 ${target.name} 身上 ${burnStacks} 层灼烧，造成 ${burstDmg} 点神圣真伤！`,
            'SYNERGY'
          );
          if (this.hasRelic('RELIC_CARMEL_ALTAR')) {
            this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 4);
            if (target.hp > 0) this.addStatus(target, { type: 'BURN', stacks: 1, duration: 3 });
            this.addLog(`【圣物：迦密山十二石祭坛】引爆余焰再燃！信力 +4！`, 'SYNERGY');
          }
        }
      }

      if (skill.applyStatus && target.hp > 0) {
        this.addStatus(target, { ...skill.applyStatus });
        if (skill.applyStatus.type === 'BURN') this.triggerRelicSynergies('ON_BURN_APPLIED');
        if (skill.applyStatus.type === 'STUN') {
          this.state.metrics.stunsInflicted += 1;
          if (this.hasRelic('RELIC_SAMSON_CHAINS')) {
            this.applyDamage(target, 18, true);
            this.state.party.forEach((p) => this.applyStress(p, -8));
            this.addLog(`【圣物：以坦磐石断索】震慑破招！对 ${target.name} 造成 18 点真伤，全队压力 -8！`, 'SYNERGY');
          }
        }
      }

      if (skill.stressDelta) {
        this.applyStress(actor, skill.stressDelta);
      }

      if (skill.displacement && target.hp > 0) {
        this.shiftUnitPosition(this.state.enemies, target.id, skill.displacement);
        this.addLog(
          `【阵型扰乱】${target.name} 被强行${skill.displacement < 0 ? '拉拽至前排' : '击退至后排'}（当前 ${target.position} 号位）！`,
          'SYNERGY'
        );
        if (skill.displacement > 1 && this.hasRelic('RELIC_SAMSON_CHAINS') && skill.applyStatus?.type !== 'STUN') {
          this.applyDamage(target, 18, true);
          this.state.party.forEach((p) => this.applyStress(p, -8));
          this.addLog(`【圣物：以坦磐石断索】强力击退碎甲！对 ${target.name} 造成 18 点真伤，全队压力 -8！`, 'SYNERGY');
        }
      }
    } else if (skill.targetType === 'ENEMY_ALL') {
      let carmelProcced = false;
      this.state.enemies.forEach((e) => {
        if (e.hp <= 0) return;
        const hadBurn = this.getStatusStacks(e, 'BURN') > 0;
        if (skill.stripEnemyShield) {
          e.statuses = e.statuses.filter((s) => s.type !== 'SHIELD');
        }
        if (skill.damageMultiplier) {
          const dmg = Math.round(effectiveAtk * (skill.damageMultiplier + lowHpBonus) * blessingMult);
          this.applyDamage(e, dmg);
          if (hadBurn && this.hasRelic('RELIC_CARMEL_ALTAR')) {
            carmelProcced = true;
            if (e.hp > 0) this.addStatus(e, { type: 'BURN', stacks: 1, duration: 3 });
          }
        }
        if (skill.applyStatus && e.hp > 0) {
          this.addStatus(e, { ...skill.applyStatus });
          if (skill.applyStatus.type === 'STUN') this.state.metrics.stunsInflicted += 1;
        }
      });
      if (carmelProcced) {
        this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 4);
        this.addLog(`【圣物：迦密山十二石祭坛】群体烈焰共鸣！信力 +4 并追加灼烧！`, 'SYNERGY');
      }
      if (skill.stressDelta) {
        this.state.party.forEach((p) => this.applyStress(p, skill.stressDelta!));
      }
      if (skill.partyStatus) {
        this.state.party.forEach((p) => {
          if (p.hp > 0) this.addStatus(p, { ...skill.partyStatus! });
        });
      }
      if (skill.id === 'SK_PURIFYING_FLAME') {
        this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 8);
      }
      this.addLog(`${actor.name} 释放范围神术【${skill.name}】，神威席卷敌阵！`);
      if (skill.applyStatus?.type === 'BURN') this.triggerRelicSynergies('ON_BURN_APPLIED');
    } else if (skill.targetType === 'ALLY_SINGLE') {
      const target = this.state.party.find((p) => p.id === targetId && p.hp > 0)!;
      if (skill.healAmount) {
        const heal = Math.round(skill.healAmount * blessingMult);
        target.hp = Math.min(target.maxHp, target.hp + heal);
      }
      if (skill.shieldAmount) {
        this.grantShield(target, Math.round(skill.shieldAmount * blessingMult));
      }
      if (skill.stressDelta) {
        this.applyStress(target, skill.stressDelta);
      }
      if (skill.applyStatus) {
        this.addStatus(target, { ...skill.applyStatus });
      }
      if (skill.displacement) {
        this.shiftUnitPosition(this.state.party, target.id, skill.displacement);
      }
      this.addLog(
        `【圣约号令】${actor.name} 施展【${skill.name}】调遣 ${target.name}（当前 ${target.position} 号位）并赐予祝福！`,
        'SYNERGY'
      );
      if (skill.displacement && this.hasRelic('RELIC_DEBORAH_PALM')) {
        this.state.party.forEach((p) => {
          if (p.hp > 0) this.addStatus(p, { type: 'BLESSING', stacks: 1, duration: 2 });
        });
        this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 4);
        this.addLog('【圣物：棕树下的审断冠冕】调遣共鸣！全队 +1【祝福】并 +4 信力！', 'SYNERGY');
      }
    } else if (skill.targetType === 'ALLY_ALL' || skill.targetType === 'SELF') {
      const targets = skill.targetType === 'SELF' ? [actor] : this.state.party.filter((p) => p.hp > 0);
      targets.forEach((t) => {
        if (skill.healAmount) {
          t.hp = Math.min(t.maxHp, t.hp + Math.round(skill.healAmount * blessingMult));
        }
        if (skill.shieldAmount) {
          this.grantShield(t, Math.round(skill.shieldAmount * blessingMult));
        }
        if (skill.stressDelta) this.applyStress(t, skill.stressDelta);
        if (skill.applyStatus && skill.targetType === 'ALLY_ALL') {
          this.addStatus(t, { ...skill.applyStatus });
        }
      });
      if (skill.id === 'SK_ARK_BARRIER') this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 6);
      if (skill.id === 'SK_DAVID_HARP_PSALM') this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 10);
      if (skill.id === 'SK_MARTYR_TAUNT' && skill.applyStatus) {
        this.addStatus(actor, { ...skill.applyStatus });
        this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 15);
      }
      if (skill.id === 'SK_MENORAH_LIGHT') this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 18);
      this.addLog(`${actor.name} 发动【${skill.name}】，圣光笼罩了队伍！`);
    }

    if (skill.faithGain) {
      this.state.faith = Math.min(this.state.maxFaith, this.state.faith + skill.faithGain);
    }

    if (skill.shieldAmount && skill.targetType === 'ENEMY_SINGLE') {
      this.grantShield(actor, Math.round(skill.shieldAmount * blessingMult));
    }

    if (skill.moveSelf) {
      this.shiftUnitPosition(this.state.party, actor.id, skill.moveSelf);
    }

    this.triggerRelicSynergies('ON_SKILL_USED');
    this.checkBattleEnd();
    return { ...this.state };
  }

  private rotateEnemyIntent(enemy: Combatant) {
    if (enemy.id.includes('BOSS_')) {
      if (enemy.hp < enemy.maxHp * 0.5 && this.state.turn % 2 === 0) {
        this.grantShield(enemy, 18);
        enemy.nextIntent = { name: '狂暴天罚（毁灭重锤）', type: 'KNOCKBACK_STRIKE', value: Math.round(enemy.atk * 1.35) };
        this.addLog(`【首领狂暴！】${enemy.name} 血量跌破半数，举起重盾蓄积毁灭一击！`, 'CRISIS');
      } else {
        enemy.nextIntent =
          enemy.nextIntent?.type === 'STRESS_ATTACK'
            ? { name: '统帅重锤（击退重击）', type: 'KNOCKBACK_STRIKE', value: Math.round(enemy.atk * 1.1) }
            : { name: '全军压境（心智震慑）', type: 'STRESS_ATTACK', value: 22 };
      }
      return;
    }

    if (enemy.id.includes('PRIEST') || enemy.id.includes('TASKMASTER')) {
      enemy.nextIntent =
        enemy.nextIntent?.type === 'STRESS_ATTACK'
          ? { name: '异教仪式（护盾祈福）', type: 'GUARD_BUFF', value: 12 }
          : { name: '亵渎咒言（灵魂震慑）', type: 'STRESS_ATTACK', value: Math.max(14, Math.round(enemy.atk * 1.25)) };
      return;
    }

    if (enemy.id.includes('PHALANX') || enemy.id.includes('GUARD') || enemy.id.includes('SHIELD') || enemy.id.includes('ELITE')) {
      enemy.nextIntent =
        enemy.nextIntent?.type === 'GUARD_BUFF'
          ? { name: '重盾突击（击退前排）', type: 'KNOCKBACK_STRIKE', value: Math.round(enemy.atk * 1.05) }
          : { name: '青铜壁垒（举盾固守）', type: 'GUARD_BUFF', value: 14 };
      return;
    }

    enemy.nextIntent =
      enemy.nextIntent?.type === 'ATTACK'
        ? { name: '疾风猛冲（压迫防线）', type: 'KNOCKBACK_STRIKE', value: enemy.atk }
        : { name: '利刃追击', type: 'ATTACK', value: Math.round(enemy.atk * 1.1) };
  }

  public endPlayerTurn(): CombatSnapshot {
    if (this.state.result !== 'ONGOING') return this.state;

    this.triggerAuxiliarySupport('TURN_END');
    this.checkBattleEnd();
    if (this.state.result !== 'ONGOING') return { ...this.state };

    const orderedEnemies = [...this.state.enemies].sort((a, b) => a.position - b.position);

    orderedEnemies.forEach((enemy) => {
      if (enemy.hp <= 0 || !enemy.nextIntent) return;
      const aliveParty = [...this.state.party].sort((a, b) => a.position - b.position).filter((p) => p.hp > 0);
      if (aliveParty.length === 0) return;

      if (this.getStatusStacks(enemy, 'STUN') > 0) {
        this.addLog(`【神圣眩晕！】${enemy.name} 陷入晕眩，本回合无法行动！`, 'MIRACLE');
        return;
      }

      if (enemy.id.includes('PRIEST') && enemy.position === 1) {
        this.addLog(`【站位克制！】${enemy.name} 被暴露在 1 号前排，阵脚大乱，本回合无法施放咒术！`, 'MIRACLE');
        this.shiftUnitPosition(this.state.enemies, enemy.id, +2);
        return;
      }

      if (enemy.nextIntent.type === 'ATTACK' || enemy.nextIntent.type === 'KNOCKBACK_STRIKE') {
        const target = aliveParty[0];
        this.applyDamage(target, enemy.nextIntent.value);
        this.addLog(`${enemy.name} 发动【${enemy.nextIntent.name}】，对前排 ${target.name} 造成 ${enemy.nextIntent.value} 点伤害！`, 'CRISIS');

        if (enemy.nextIntent.type === 'KNOCKBACK_STRIKE' && target.hp > 0) {
          this.shiftUnitPosition(this.state.party, target.id, +2);
          this.addLog(`【阵型冲击】${target.name} 被重击击退至后排！`, 'CRISIS');
        }
      } else if (enemy.nextIntent.type === 'STRESS_ATTACK') {
        aliveParty.forEach((p) => this.applyStress(p, enemy.nextIntent!.value));
        this.addLog(`${enemy.name} 释放【${enemy.nextIntent.name}】，全队灵魂压力剧增！`, 'CRISIS');
        if (this.hasRelic('RELIC_CAPTURED_ARK')) {
          enemy.hp = Math.max(0, enemy.hp - 15);
          this.addLog(`【圣物：大衮神像碎块】亵渎诅咒遭神圣反噬，${enemy.name} 承受 15 点真伤！`, 'SYNERGY');
        }
      } else if (enemy.nextIntent.type === 'GUARD_BUFF') {
        this.grantShield(enemy, enemy.nextIntent.value);
        enemy.atk += 2;
        this.addLog(`${enemy.name} 施展【${enemy.nextIntent.name}】，获得 ${enemy.nextIntent.value} 点护盾且攻击提升！`, 'CRISIS');
      }

      this.rotateEnemyIntent(enemy);
    });

    // 结算持续伤害与【伊甸旋转火剑】加成
    const extraBurnDmg = this.hasRelic('RELIC_CHERUBIM_SWORD') ? 4 : 0;
    [...this.state.party, ...this.state.enemies].forEach((unit) => {
      if (unit.hp <= 0) return;
      unit.statuses.forEach((st) => {
        if (st.type === 'BURN') {
          const dot = st.stacks * (4 + (!unit.isPlayer ? extraBurnDmg : 0));
          unit.hp = Math.max(0, unit.hp - dot);
        } else if (st.type === 'POISON') {
          const dot = st.stacks * 4;
          unit.hp = Math.max(0, unit.hp - dot);
        }
        st.duration -= 1;
      });
      unit.statuses = unit.statuses.filter((st) => st.duration > 0);
    });

    this.state.turn += 1;
    this.state.canReposition = true;
    this.state.actedHeroIds = [];
    this.state.faith = Math.min(this.state.maxFaith, this.state.faith + 10);
    this.triggerRelicSynergies('ON_TURN_START');
    this.triggerAuxiliarySupport('TURN_START');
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
