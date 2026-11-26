'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { createInitialParty } from '@/game/combat/entities';
import { ALL_RELICS } from '@/game/combat/relics';
import { Combatant, RelicDefinition } from '@/game/combat/types';
import { createEncounterByTier } from '@/game/run/encounters';
import { EXPEDITION_LAYERS, DECREE_EVENTS, MapNode } from '@/game/run/expeditionMap';
import TacticalCombatStage from '@/components/combat/TacticalCombatStage';
import { combatAudio } from '@/game/audio/CombatAudio';
import {
  Swords,
  Flame,
  ScrollText,
  Crown,
  Sparkles,
  Heart,
  Skull,
  RotateCcw,
  Compass,
  Trophy,
} from 'lucide-react';

type RunPhase = 'MAP' | 'COMBAT' | 'RELIC_DRAFT' | 'ALTAR' | 'DECREE' | 'CAMPAIGN_VICTORY';

export default function RoguelikeExpeditionManager() {
  const [phase, setPhase] = useState<RunPhase>('MAP');
  const [currentLayer, setCurrentLayer] = useState<number>(1);
  const [activeNode, setActiveNode] = useState<MapNode | null>(null);
  const [party, setParty] = useState<Combatant[]>(() => createInitialParty());
  const [equippedRelics, setEquippedRelics] = useState<RelicDefinition[]>([ALL_RELICS[0]]);
  const [draftChoices, setDraftChoices] = useState<RelicDefinition[]>([]);
  const [currentEnemies, setCurrentEnemies] = useState<Combatant[]>([]);

  const restartEntireRun = () => {
    combatAudio.playHolyFire();
    setParty(createInitialParty());
    setEquippedRelics([ALL_RELICS[0]]);
    setCurrentLayer(1);
    setActiveNode(null);
    setPhase('MAP');
  };

  // 点击地图节点
  const handleSelectNode = (node: MapNode) => {
    if (node.layer !== currentLayer) return;
    setActiveNode(node);

    if (node.type === 'COMBAT' || node.type === 'ELITE' || node.type === 'BOSS') {
      combatAudio.playSlash();
      const tier = node.type === 'COMBAT' ? 'NORMAL' : node.type === 'ELITE' ? 'ELITE' : 'BOSS';
      setCurrentEnemies(createEncounterByTier(tier));
      setPhase('COMBAT');
    } else if (node.type === 'ALTAR') {
      combatAudio.playShieldBlessing();
      setPhase('ALTAR');
    } else if (node.type === 'DECREE') {
      combatAudio.playHolyFire();
      setPhase('DECREE');
    }
  };

  // 战斗胜利后抽取 3 件未拥有的圣物供玩家构筑选择
  const handleCombatVictory = (survivingParty: Combatant[]) => {
    // 清理战斗临时状态，保留血量与压力
    const cleanedParty = survivingParty.map((p) => ({
      ...p,
      statuses: [],
    }));
    setParty(cleanedParty);

    if (activeNode?.type === 'BOSS') {
      setPhase('CAMPAIGN_VICTORY');
      return;
    }

    const unowned = ALL_RELICS.filter((r) => !equippedRelics.some((eq) => eq.id === r.id));
    const shuffled = [...unowned].sort(() => Math.random() - 0.5).slice(0, 3);
    if (shuffled.length > 0) {
      setDraftChoices(shuffled);
      setPhase('RELIC_DRAFT');
    } else {
      setCurrentLayer((prev) => prev + 1);
      setPhase('MAP');
    }
  };

  const handlePickRelic = (relic: RelicDefinition) => {
    combatAudio.playShieldBlessing();
    setEquippedRelics((prev) => [...prev, relic]);
    setCurrentLayer((prev) => prev + 1);
    setPhase('MAP');
  };

  // 祭坛休整选择
  const handleAltarAction = (mode: 'HEAL' | 'CALM') => {
    combatAudio.playShieldBlessing();
    setParty((prev) =>
      prev.map((p) => {
        if (p.hp <= 0) return p;
        return mode === 'HEAL'
          ? { ...p, hp: Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.4)) }
          : { ...p, stress: Math.max(0, p.stress - 45), state: 'NORMAL', afflictionName: undefined };
      })
    );
    setCurrentLayer((prev) => prev + 1);
    setPhase('MAP');
  };

  // 律法抉择选择
  const handleDecreeAction = (hpDelta: number, stressDelta: number, grantRelic?: boolean) => {
    combatAudio.playHolyFire();
    setParty((prev) =>
      prev.map((p) => {
        if (p.hp <= 0) return p;
        return {
          ...p,
          hp: Math.max(1, Math.min(p.maxHp, p.hp + hpDelta)),
          stress: Math.max(0, Math.min(100, p.stress + stressDelta)),
        };
      })
    );
    if (grantRelic) {
      const unowned = ALL_RELICS.filter((r) => !equippedRelics.some((eq) => eq.id === r.id));
      if (unowned.length > 0) {
        setEquippedRelics((prev) => [...prev, unowned[0]]);
      }
    }
    setCurrentLayer((prev) => prev + 1);
    setPhase('MAP');
  };

  // ================= 阶段渲染分支 =================

  if (phase === 'COMBAT' && activeNode) {
    return (
      <TacticalCombatStage
        encounterTitle={activeNode.title}
        initialParty={party}
        initialEnemies={currentEnemies}
        equippedRelics={equippedRelics}
        onVictory={handleCombatVictory}
        onDefeatRestart={restartEntireRun}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0c0907] text-stone-200 font-serif flex flex-col justify-between p-6 select-none relative overflow-hidden">
      {/* 羊皮纸暗金背景光晕 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, rgba(217, 119, 6, 0.14) 0%, rgba(12, 10, 9, 0.96) 70%)',
        }}
      />

      {/* 顶部远征队伍状态与已组装圣物栏 */}
      <header className="relative z-10 max-w-5xl w-full mx-auto bg-stone-950/85 border border-amber-900/50 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-2xl">
        <div className="flex items-center gap-3">
          <Compass className="w-5 h-5 text-amber-400" />
          <div>
            <div className="text-sm font-bold text-amber-300 tracking-wider">应许之尘 · 迦南远征志</div>
            <div className="text-xs text-stone-400">当前推进深度：第 {currentLayer} / 5 阶段</div>
          </div>
        </div>

        {/* 队伍实时血量与压力缩略 */}
        <div className="flex items-center gap-4">
          {party.map((hero) => (
            <div key={hero.id} className="text-xs bg-stone-900/90 border border-stone-800 px-3 py-1.5 rounded-lg">
              <div className="font-bold text-stone-200">{hero.name}</div>
              <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                <span className="text-red-400 flex items-center gap-0.5">
                  <Heart className="w-3 h-3" /> {hero.hp}/{hero.maxHp}
                </span>
                <span className="text-purple-400 flex items-center gap-0.5">
                  <Skull className="w-3 h-3" /> {hero.stress}%
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* 已装备圣物 */}
        <div className="flex items-center gap-2">
          {equippedRelics.map((r) => (
            <span
              key={r.id}
              title={r.description}
              className="px-2.5 py-1 rounded-full bg-amber-950/70 border border-amber-600/50 text-amber-300 text-xs flex items-center gap-1 cursor-help"
            >
              <Sparkles className="w-3 h-3" /> {r.name}
            </span>
          ))}
        </div>
      </header>

      {/* 中央主交互区 */}
      <main className="relative z-10 max-w-4xl w-full mx-auto my-8 flex-1 flex flex-col justify-center">
        {/* 1. 远征分支地图 */}
        {phase === 'MAP' && (
          <div className="space-y-6">
            <div className="text-center space-y-1">
              <h1 className="text-2xl font-bold text-amber-300 tracking-widest">古羊皮纸远征路线图</h1>
              <p className="text-xs text-stone-400">选择当前高亮层的行军节点（精英战掉落稀有圣物，祭坛可休整伤痛）</p>
            </div>

            <div className="space-y-4">
              {EXPEDITION_LAYERS.map((layerNodes, idx) => {
                const layerNum = idx + 1;
                const isCurrent = layerNum === currentLayer;
                const isPast = layerNum < currentLayer;

                return (
                  <div key={layerNum} className="flex items-center justify-center gap-5">
                    {layerNodes.map((node) => (
                      <motion.button
                        key={node.id}
                        disabled={!isCurrent}
                        whileHover={isCurrent ? { scale: 1.03 } : {}}
                        onClick={() => handleSelectNode(node)}
                        className={`w-80 p-4 rounded-xl border text-left transition flex items-center gap-4 ${
                          isCurrent
                            ? 'bg-gradient-to-r from-[#241b14] to-[#17120e] border-amber-500 shadow-[0_0_25px_rgba(245,158,11,0.2)] cursor-pointer'
                            : isPast
                            ? 'bg-stone-950/40 border-stone-800/50 opacity-40'
                            : 'bg-stone-950/70 border-stone-800 opacity-65 cursor-not-allowed'
                        }`}
                      >
                        <div className="w-11 h-11 rounded-full bg-stone-900 border border-amber-700/50 flex items-center justify-center shrink-0">
                          {node.type === 'COMBAT' && <Swords className="w-5 h-5 text-stone-300" />}
                          {node.type === 'ELITE' && <Skull className="w-5 h-5 text-red-400" />}
                          {node.type === 'ALTAR' && <Flame className="w-5 h-5 text-sky-400" />}
                          {node.type === 'DECREE' && <ScrollText className="w-5 h-5 text-amber-400" />}
                          {node.type === 'BOSS' && <Crown className="w-6 h-6 text-amber-300" />}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-stone-100">{node.title}</div>
                          <div className="text-xs text-stone-400 mt-0.5 leading-snug">{node.subtitle}</div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. 战后圣物三选一构筑（Relic Drafting） */}
        {phase === 'RELIC_DRAFT' && (
          <div className="space-y-6 text-center">
            <div className="space-y-1">
              <span className="text-xs tracking-widest text-amber-400 uppercase">约柜圣物发掘</span>
              <h2 className="text-2xl font-bold text-stone-100">选择一件立约圣物融入你的远征构筑</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {draftChoices.map((relic) => (
                <motion.button
                  key={relic.id}
                  whileHover={{ y: -8, scale: 1.03 }}
                  onClick={() => handlePickRelic(relic)}
                  className="p-6 rounded-2xl bg-gradient-to-b from-[#261d15] to-[#120e0b] border-2 border-amber-700/70 hover:border-amber-400 text-left flex flex-col justify-between space-y-4 shadow-2xl cursor-pointer"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-700/50">
                        {relic.synergyTag === 'FIRE_PILLAR'
                          ? '火柱灼烧流'
                          : relic.synergyTag === 'MARTYR_REFLECT'
                          ? '殉道反伤流'
                          : '号角圣咏流'}
                      </span>
                      <Sparkles className="w-4 h-4 text-amber-400" />
                    </div>
                    <h3 className="text-lg font-bold text-amber-200">{relic.name}</h3>
                    <p className="text-xs text-stone-300 leading-relaxed">{relic.description}</p>
                  </div>
                  <div className="text-xs text-amber-400 font-bold text-right">点击收入约柜 →</div>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* 3. 祭坛安息日休整 */}
        {phase === 'ALTAR' && (
          <div className="max-w-xl mx-auto bg-stone-950/90 border border-amber-800/50 p-8 rounded-2xl text-center space-y-6 shadow-2xl">
            <Flame className="w-10 h-10 text-sky-400 mx-auto animate-pulse" />
            <h2 className="text-2xl font-bold text-stone-100">西奈山麓神圣祭坛</h2>
            <p className="text-sm text-stone-400 leading-relaxed">
              云柱停驻在营地上空，今日是安息之日。你可以选择疗愈肉体的创伤，或举行献祭礼安抚动摇的灵魂。
            </p>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleAltarAction('HEAL')}
                className="p-4 rounded-xl border border-red-800/60 bg-red-950/20 hover:bg-red-900/30 text-left space-y-1 cursor-pointer"
              >
                <div className="font-bold text-red-300 text-sm">膏油疗伤</div>
                <div className="text-xs text-stone-400">全队恢复 40% 最大生命值</div>
              </button>
              <button
                onClick={() => handleAltarAction('CALM')}
                className="p-4 rounded-xl border border-purple-800/60 bg-purple-950/20 hover:bg-purple-900/30 text-left space-y-1 cursor-pointer"
              >
                <div className="font-bold text-purple-300 text-sm">晚祭祷告</div>
                <div className="text-xs text-stone-400">全队灵性压力 -45%，解除崩溃状态</div>
              </button>
            </div>
          </div>
        )}

        {/* 4. 摩西律法道德抉择事件 */}
        {phase === 'DECREE' && (
          <div className="max-w-xl mx-auto bg-stone-950/90 border border-amber-800/50 p-8 rounded-2xl space-y-6 shadow-2xl">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest">
              <ScrollText className="w-4 h-4" /> 旷野律法颁布
            </div>
            <h2 className="text-2xl font-bold text-stone-100">{DECREE_EVENTS[0].title}</h2>
            <p className="text-sm text-stone-300 leading-relaxed">{DECREE_EVENTS[0].description}</p>
            <div className="space-y-3">
              {DECREE_EVENTS[0].options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleDecreeAction(opt.hpDelta, opt.stressDelta, opt.grantRandomRelic)}
                  className="w-full p-4 rounded-xl border border-stone-700 bg-stone-900/80 hover:border-amber-500 text-left space-y-1 transition cursor-pointer"
                >
                  <div className="font-bold text-sm text-amber-200">{opt.label}</div>
                  <div className="text-xs text-stone-400">{opt.effectDesc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 5. 完整远征通关史诗结算 */}
        {phase === 'CAMPAIGN_VICTORY' && (
          <div className="max-w-xl mx-auto bg-stone-950/95 border-2 border-amber-500 p-10 rounded-2xl text-center space-y-6 shadow-2xl">
            <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
            <h2 className="text-3xl font-bold text-amber-300">耶利哥城墙崩塌 · 应许达成！</h2>
            <p className="text-sm text-stone-300 leading-relaxed">
              号角声震碎了迦南最后的铁壁防线。你凭借智谋、牺牲与神圣圣物的协同，带领远征军踏上了流奶与蜜之地。
            </p>
            <div className="pt-2 border-t border-stone-800">
              <div className="text-xs text-stone-500 mb-2">本局通关最终构筑圣物：</div>
              <div className="flex flex-wrap justify-center gap-2">
                {equippedRelics.map((r) => (
                  <span key={r.id} className="px-3 py-1 rounded-full bg-amber-950 border border-amber-600/60 text-amber-300 text-xs">
                    {r.name}
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={restartEntireRun}
              className="inline-flex items-center gap-2 px-8 py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm rounded-full shadow-lg transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> 开启下一周目高难度远征
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
