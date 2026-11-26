'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ALL_HERO_SKILLS,
  HERO_CATALOG,
  buildPartyFromSelection,
  upgradeSkill,
} from '@/game/combat/entities';
import { ALL_RELICS } from '@/game/combat/relics';
import { Combatant, RelicDefinition, Skill } from '@/game/combat/types';
import { createChapterEncounter } from '@/game/run/encounters';
import {
  generateProceduralChapterMap,
  CHAPTER_METADATA,
  DECREE_EVENTS,
  MapNode,
  DecreeEvent,
} from '@/game/run/expeditionMap';
import {
  loadMetaSave,
  saveMetaData,
  MetaSaveData,
  PLAGUE_ASCENSIONS,
} from '@/game/meta/progression';
import TacticalCombatStage from '@/components/combat/TacticalCombatStage';
import { UnitArtwork } from '@/components/combat/UnitArtwork';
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
  BookOpen,
  ArrowUpCircle,
  Lock,
  CheckCircle2,
  Play,
} from 'lucide-react';

type RunPhase =
  | 'SANCTUARY_SETUP' // 战前圣殿：英雄解锁、4人编队、十灾进阶难度选择
  | 'MAP'
  | 'COMBAT'
  | 'RELIC_DRAFT'
  | 'SKILL_DRAFT'
  | 'ALTAR'
  | 'DECREE'
  | 'CAMPAIGN_VICTORY';

export default function RoguelikeExpeditionManager() {
  const [meta, setMeta] = useState<MetaSaveData>(() => loadMetaSave());
  const [selectedRoster, setSelectedRoster] = useState<string[]>([
    'HERO_JOSHUA',
    'HERO_CALEB',
    'HERO_LEVITE',
    'HERO_BEZALEL',
  ]);

  const [phase, setPhase] = useState<RunPhase>('SANCTUARY_SETUP');
  const [chapter, setChapter] = useState<1 | 2 | 3>(1);
  const [mapLayers, setMapLayers] = useState<MapNode[][]>(() => generateProceduralChapterMap(1));
  const [currentLayer, setCurrentLayer] = useState<number>(1);
  const [activeNode, setActiveNode] = useState<MapNode | null>(null);
  const [activeDecree, setActiveDecree] = useState<DecreeEvent>(DECREE_EVENTS[0]);

  const [party, setParty] = useState<Combatant[]>([]);
  const [equippedRelics, setEquippedRelics] = useState<RelicDefinition[]>([ALL_RELICS[0]]);
  const [draftRelics, setDraftRelics] = useState<RelicDefinition[]>([]);
  const [draftSkills, setDraftSkills] = useState<Skill[]>([]);
  const [currentEnemies, setCurrentEnemies] = useState<Combatant[]>([]);
  const [altarUpgradeMode, setAltarUpgradeMode] = useState<boolean>(false);

  useEffect(() => {
    setMeta(loadMetaSave());
  }, []);

  const updateMeta = (next: MetaSaveData) => {
    setMeta(next);
    saveMetaData(next);
  };

  const handleUnlockHero = (heroId: string, cost: number) => {
    if (meta.starShards < cost || meta.unlockedHeroIds.includes(heroId)) return;
    combatAudio.playHolyFire();
    updateMeta({
      ...meta,
      starShards: meta.starShards - cost,
      unlockedHeroIds: [...meta.unlockedHeroIds, heroId],
    });
  };

  const toggleRosterHero = (heroId: string) => {
    if (!meta.unlockedHeroIds.includes(heroId)) return;
    if (selectedRoster.includes(heroId)) {
      if (selectedRoster.length > 1) {
        setSelectedRoster(selectedRoster.filter((id) => id !== heroId));
      }
    } else if (selectedRoster.length < 4) {
      setSelectedRoster([...selectedRoster, heroId]);
    }
  };

  const startNewExpedition = () => {
    if (selectedRoster.length !== 4) return;
    combatAudio.playHolyFire();
    setParty(buildPartyFromSelection(selectedRoster));
    setEquippedRelics([ALL_RELICS[0]]);
    setChapter(1);
    setMapLayers(generateProceduralChapterMap(1));
    setCurrentLayer(1);
    setActiveNode(null);
    setPhase('MAP');
  };

  const handleSelectNode = (node: MapNode) => {
    if (node.layer !== currentLayer) return;
    setActiveNode(node);

    if (node.type === 'COMBAT' || node.type === 'ELITE' || node.type === 'BOSS') {
      combatAudio.playSlash();
      const tier = node.type === 'COMBAT' ? 'NORMAL' : node.type === 'ELITE' ? 'ELITE' : 'BOSS';
      setCurrentEnemies(createChapterEncounter(chapter, tier, meta.selectedAscension));
      setPhase('COMBAT');
    } else if (node.type === 'ALTAR') {
      combatAudio.playShieldBlessing();
      setAltarUpgradeMode(false);
      setPhase('ALTAR');
    } else if (node.type === 'DECREE') {
      combatAudio.playHolyFire();
      const randomEvent = DECREE_EVENTS[Math.floor(Math.random() * DECREE_EVENTS.length)];
      setActiveDecree(randomEvent);
      setPhase('DECREE');
    }
  };

  const advanceMapLayerOrChapter = () => {
    if (currentLayer < 6) {
      setCurrentLayer((prev) => prev + 1);
      setPhase('MAP');
    } else if (chapter < 3) {
      const nextChapter = (chapter + 1) as 2 | 3;
      setChapter(nextChapter);
      setMapLayers(generateProceduralChapterMap(nextChapter));
      setCurrentLayer(1);
      setPhase('MAP');
    } else {
      // 通关三大完整章节，结算永久星辰残页与解锁更高十灾难度！
      const earnedShards = 65 + meta.selectedAscension * 25;
      updateMeta({
        ...meta,
        starShards: meta.starShards + earnedShards,
        totalVictories: meta.totalVictories + 1,
        maxAscensionUnlocked: Math.min(9, Math.max(meta.maxAscensionUnlocked, meta.selectedAscension + 1)),
      });
      setPhase('CAMPAIGN_VICTORY');
    }
  };

  const handleCombatVictory = (survivingParty: Combatant[]) => {
    const cleanedParty = survivingParty.map((p) => ({
      ...p,
      statuses: [],
    }));
    setParty(cleanedParty);

    if (activeNode?.type === 'BOSS') {
      if (chapter === 3) {
        advanceMapLayerOrChapter();
        return;
      }
      // 第一、二章 Boss 战胜利必得稀有圣物并迈入下一章
      const unowned = ALL_RELICS.filter((r) => !equippedRelics.some((eq) => eq.id === r.id));
      const shuffled = [...unowned].sort(() => Math.random() - 0.5).slice(0, 3);
      if (shuffled.length > 0) {
        setDraftRelics(shuffled);
        setPhase('RELIC_DRAFT');
      } else {
        advanceMapLayerOrChapter();
      }
      return;
    }

    if (activeNode?.type === 'ELITE') {
      const unowned = ALL_RELICS.filter((r) => !equippedRelics.some((eq) => eq.id === r.id));
      const shuffled = [...unowned].sort(() => Math.random() - 0.5).slice(0, 3);
      if (shuffled.length > 0) {
        setDraftRelics(shuffled);
        setPhase('RELIC_DRAFT');
        return;
      }
    }

    // 仅从当前出战 4 名英雄的未学习技能池中抽取
    const unlearned = ALL_HERO_SKILLS.filter(
      (sk) =>
        !sk.isStarter &&
        selectedRoster.includes(sk.heroId) &&
        !cleanedParty.some((h) => h.skills.some((owned) => owned.id === sk.id))
    );
    const shuffledSkills = [...unlearned].sort(() => Math.random() - 0.5).slice(0, 3);
    if (shuffledSkills.length > 0) {
      setDraftSkills(shuffledSkills);
      setPhase('SKILL_DRAFT');
    } else {
      advanceMapLayerOrChapter();
    }
  };

  const handlePickRelic = (relic: RelicDefinition) => {
    combatAudio.playShieldBlessing();
    setEquippedRelics((prev) => [...prev, relic]);
    advanceMapLayerOrChapter();
  };

  const handleLearnSkill = (skill: Skill) => {
    combatAudio.playHolyFire();
    setParty((prev) =>
      prev.map((hero) => {
        if (hero.id !== skill.heroId) return hero;
        const nextSkills =
          hero.skills.length < 3 ? [...hero.skills, { ...skill }] : [hero.skills[0], hero.skills[1], { ...skill }];
        return { ...hero, skills: nextSkills };
      })
    );
    advanceMapLayerOrChapter();
  };

  const handleAltarAction = (mode: 'HEAL' | 'CALM') => {
    combatAudio.playShieldBlessing();
    const healRatio = meta.selectedAscension >= 4 ? 0.25 : 0.4;
    setParty((prev) =>
      prev.map((p) => {
        if (p.hp <= 0) return p;
        return mode === 'HEAL'
          ? { ...p, hp: Math.min(p.maxHp, p.hp + Math.round(p.maxHp * healRatio)) }
          : { ...p, stress: Math.max(0, p.stress - 45), state: 'NORMAL', afflictionName: undefined };
      })
    );
    advanceMapLayerOrChapter();
  };

  const handleUpgradeHeroSkill = (heroId: string, skillId: string) => {
    combatAudio.playHolyFire();
    setParty((prev) =>
      prev.map((h) => {
        if (h.id !== heroId) return h;
        return {
          ...h,
          skills: h.skills.map((s) => (s.id === skillId ? upgradeSkill(s) : s)),
        };
      })
    );
    advanceMapLayerOrChapter();
  };

  const handleDecreeAction = (hpDelta: number, stressDelta: number, grantRelic?: boolean) => {
    combatAudio.playHolyFire();
    const finalHpDelta = hpDelta < 0 && meta.selectedAscension >= 7 ? hpDelta * 2 : hpDelta;
    setParty((prev) =>
      prev.map((p) => {
        if (p.hp <= 0) return p;
        return {
          ...p,
          hp: Math.max(1, Math.min(p.maxHp, p.hp + finalHpDelta)),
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
    advanceMapLayerOrChapter();
  };

  // ================= 阶段 0：局外圣殿备战与英雄解锁大厅 =================
  if (phase === 'SANCTUARY_SETUP') {
    const currentPlague = PLAGUE_ASCENSIONS[meta.selectedAscension] || PLAGUE_ASCENSIONS[0];

    return (
      <div className="min-h-screen bg-[#0b0907] text-stone-200 font-serif p-6 flex flex-col justify-between select-none">
        <header className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 border-b border-amber-900/40 pb-4">
          <div>
            <h1 className="text-3xl font-bold text-amber-400 tracking-widest">应许之尘 · 约柜与星辰</h1>
            <p className="text-xs text-stone-400 mt-1">跨越三大历史章节的黑暗策略生存 Roguelike</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-4 py-2 rounded-full bg-amber-950/70 border border-amber-500/60 text-amber-300 text-xs font-bold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>永恒星辰残页：{meta.starShards}</span>
            </div>
            <div className="text-xs text-stone-400">累计通关：{meta.totalVictories} 次</div>
          </div>
        </header>

        <main className="max-w-5xl w-full mx-auto my-6 space-y-6">
          {/* 1. 英雄招募与 4 人先遣编队 */}
          <section className="space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-amber-200">
                第一步：选择 4 名立约英雄编组远征队（已选 {selectedRoster.length} / 4，按选择顺序排列 1→4 号位）
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {HERO_CATALOG.map((hero) => {
                const isUnlocked = meta.unlockedHeroIds.includes(hero.id);
                const rosterIndex = selectedRoster.indexOf(hero.id);
                const isSelected = rosterIndex !== -1;

                return (
                  <div
                    key={hero.id}
                    onClick={() => isUnlocked && toggleRosterHero(hero.id)}
                    className={`p-4 rounded-xl border-2 transition flex items-center gap-4 ${
                      !isUnlocked
                        ? 'bg-stone-950/60 border-stone-800/80 opacity-80'
                        : isSelected
                        ? 'bg-gradient-to-br from-[#291f16] to-[#14100c] border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.18)] cursor-pointer'
                        : 'bg-stone-900/70 border-stone-800 hover:border-stone-600 cursor-pointer'
                    }`}
                  >
                    <div className="w-16 h-20 shrink-0 flex items-center justify-center">
                      <UnitArtwork id={hero.id} />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-stone-100">{hero.name}</span>
                        {isSelected && (
                          <span className="px-2 py-0.5 text-[10px] rounded-full bg-amber-500 text-stone-950 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> {rosterIndex + 1}号位
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-amber-400/90 truncate">{hero.title}</div>
                      <p className="text-[11px] text-stone-400 line-clamp-2">{hero.roleDesc}</p>

                      {!isUnlocked && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUnlockHero(hero.id, hero.unlockCost);
                          }}
                          disabled={meta.starShards < hero.unlockCost}
                          className="mt-2 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-600 hover:bg-amber-500 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-bold text-xs cursor-pointer"
                        >
                          <Lock className="w-3 h-3" /> 消耗 {hero.unlockCost} 残页解锁
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 2. 十灾进阶难度选择器 (Ascension) */}
          <section className="bg-stone-950/90 border border-stone-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-red-400 font-bold uppercase tracking-widest">
                第二步：选择埃及十灾试炼难度（已解锁至 Lv.{meta.maxAscensionUnlocked}）
              </div>
              <div className="text-base font-bold text-stone-100">{currentPlague.name}</div>
              <div className="text-xs text-stone-400">{currentPlague.desc}</div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {PLAGUE_ASCENSIONS.map((asc) => {
                const locked = asc.level > meta.maxAscensionUnlocked;
                const active = asc.level === meta.selectedAscension;
                return (
                  <button
                    key={asc.level}
                    disabled={locked}
                    onClick={() => updateMeta({ ...meta, selectedAscension: asc.level })}
                    className={`w-9 h-9 rounded-lg border text-xs font-bold transition ${
                      locked
                        ? 'border-stone-900 bg-stone-950 text-stone-700 cursor-not-allowed'
                        : active
                        ? 'border-red-500 bg-red-950/80 text-red-200 shadow-lg cursor-pointer'
                        : 'border-stone-700 bg-stone-900 text-stone-300 hover:border-stone-500 cursor-pointer'
                    }`}
                  >
                    {asc.level}
                  </button>
                );
              })}
            </div>
          </section>
        </main>

        <footer className="max-w-5xl w-full mx-auto flex justify-end pt-2">
          <button
            disabled={selectedRoster.length !== 4}
            onClick={startNewExpedition}
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:opacity-40 text-stone-950 font-bold text-sm rounded-full shadow-2xl transition cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" /> 启程出埃及（开启三章完整远征）
          </button>
        </footer>
      </div>
    );
  }

  if (phase === 'COMBAT' && activeNode) {
    return (
      <TacticalCombatStage
        encounterTitle={`[第${chapter}章] ${activeNode.title}`}
        initialParty={party}
        initialEnemies={currentEnemies}
        equippedRelics={equippedRelics}
        ascensionLevel={meta.selectedAscension}
        onVictory={handleCombatVictory}
        onDefeatRestart={() => setPhase('SANCTUARY_SETUP')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0c0907] text-stone-200 font-serif flex flex-col justify-between p-6 select-none relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, rgba(217, 119, 6, 0.14) 0%, rgba(12, 10, 9, 0.96) 70%)',
        }}
      />

      <header className="relative z-10 max-w-5xl w-full mx-auto bg-stone-950/85 border border-amber-900/50 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-2xl">
        <div className="flex items-center gap-3">
          <Compass className="w-5 h-5 text-amber-400" />
          <div>
            <div className="text-sm font-bold text-amber-300 tracking-wider">
              {CHAPTER_METADATA[chapter].name}
            </div>
            <div className="text-xs text-stone-400">
              推进层数：第 {currentLayer} / 6 层 · 十灾难度 Lv.{meta.selectedAscension}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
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

        <div className="flex items-center gap-2 flex-wrap">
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

      <main className="relative z-10 max-w-4xl w-full mx-auto my-6 flex-1 flex flex-col justify-center">
        {phase === 'MAP' && (
          <div className="space-y-4">
            <div className="text-center space-y-1">
              <h1 className="text-xl font-bold text-amber-300 tracking-widest">
                {CHAPTER_METADATA[chapter].subtitle}
              </h1>
              <p className="text-xs text-stone-400">程序化随机路线图 · 选择当前高亮层的行军路线</p>
            </div>

            <div className="space-y-3">
              {mapLayers.map((layerNodes, idx) => {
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
                        className={`w-80 p-3.5 rounded-xl border text-left transition flex items-center gap-3.5 ${
                          isCurrent
                            ? 'bg-gradient-to-r from-[#241b14] to-[#17120e] border-amber-500 shadow-[0_0_25px_rgba(245,158,11,0.2)] cursor-pointer'
                            : isPast
                            ? 'bg-stone-950/40 border-stone-800/50 opacity-35'
                            : 'bg-stone-950/70 border-stone-800 opacity-65 cursor-not-allowed'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-full bg-stone-900 border border-amber-700/50 flex items-center justify-center shrink-0">
                          {node.type === 'COMBAT' && <Swords className="w-4 h-4 text-stone-300" />}
                          {node.type === 'ELITE' && <Skull className="w-4 h-4 text-red-400" />}
                          {node.type === 'ALTAR' && <Flame className="w-4 h-4 text-sky-400" />}
                          {node.type === 'DECREE' && <ScrollText className="w-4 h-4 text-amber-400" />}
                          {node.type === 'BOSS' && <Crown className="w-5 h-5 text-amber-300" />}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-stone-100">{node.title}</div>
                          <div className="text-[11px] text-stone-400 mt-0.5 leading-snug">{node.subtitle}</div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {phase === 'RELIC_DRAFT' && (
          <div className="space-y-6 text-center">
            <div className="space-y-1">
              <span className="text-xs tracking-widest text-amber-400 uppercase">约柜圣物发掘</span>
              <h2 className="text-2xl font-bold text-stone-100">选择一件立约圣物融入你的远征构筑</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {draftRelics.map((relic) => (
                <motion.button
                  key={relic.id}
                  whileHover={{ y: -8, scale: 1.03 }}
                  onClick={() => handlePickRelic(relic)}
                  className="p-6 rounded-2xl bg-gradient-to-b from-[#261d15] to-[#120e0b] border-2 border-amber-700/70 hover:border-amber-400 text-left flex flex-col justify-between space-y-4 shadow-2xl cursor-pointer"
                >
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-amber-200">{relic.name}</h3>
                    <p className="text-xs text-stone-300 leading-relaxed">{relic.description}</p>
                  </div>
                  <div className="text-xs text-amber-400 font-bold text-right">点击收入约柜 →</div>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {phase === 'SKILL_DRAFT' && (
          <div className="space-y-6 text-center">
            <div className="space-y-1">
              <span className="text-xs tracking-widest text-sky-400 uppercase flex items-center justify-center gap-1">
                <BookOpen className="w-4 h-4" /> 发现古老先知卷轴
              </span>
              <h2 className="text-2xl font-bold text-stone-100">选择一位英雄研习新神术（最多装备 3 项）</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {draftSkills.map((sk) => {
                const owner = party.find((h) => h.id === sk.heroId);
                return (
                  <motion.button
                    key={sk.id}
                    whileHover={{ y: -8, scale: 1.03 }}
                    onClick={() => handleLearnSkill(sk)}
                    className="p-6 rounded-2xl bg-gradient-to-b from-[#1c222d] to-[#0f131a] border-2 border-sky-700/70 hover:border-sky-400 text-left flex flex-col justify-between space-y-4 shadow-2xl cursor-pointer"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-700/50">
                          专属：{owner?.name}
                        </span>
                        <span className="text-orange-300 font-bold">消耗 {sk.faithCost} 信力</span>
                      </div>
                      <h3 className="text-lg font-bold text-sky-200">{sk.name}</h3>
                      <p className="text-xs text-stone-300 leading-relaxed">{sk.description}</p>
                    </div>
                    <div className="text-xs text-sky-400 font-bold text-right">点击研习此神术 →</div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {phase === 'ALTAR' && (
          <div className="max-w-2xl mx-auto bg-stone-950/90 border border-amber-800/50 p-8 rounded-2xl text-center space-y-6 shadow-2xl">
            <Flame className="w-10 h-10 text-sky-400 mx-auto animate-pulse" />
            <h2 className="text-2xl font-bold text-stone-100">安息日神圣祭坛</h2>

            {!altarUpgradeMode ? (
              <>
                <p className="text-sm text-stone-400 leading-relaxed">
                  云柱停驻在营地上空。你可以疗愈肉体创伤、举行献祭安抚灵魂，或耗费安息日圣火淬炼一位英雄的神术。
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button
                    onClick={() => handleAltarAction('HEAL')}
                    className="p-4 rounded-xl border border-red-800/60 bg-red-950/20 hover:bg-red-900/30 text-left space-y-1 cursor-pointer"
                  >
                    <div className="font-bold text-red-300 text-sm">膏油疗伤</div>
                    <div className="text-xs text-stone-400">
                      全队恢复 {meta.selectedAscension >= 4 ? '25%' : '40%'} 生命
                    </div>
                  </button>
                  <button
                    onClick={() => handleAltarAction('CALM')}
                    className="p-4 rounded-xl border border-purple-800/60 bg-purple-950/20 hover:bg-purple-900/30 text-left space-y-1 cursor-pointer"
                  >
                    <div className="font-bold text-purple-300 text-sm">晚祭祷告</div>
                    <div className="text-xs text-stone-400">全队压力 -45，解除崩溃</div>
                  </button>
                  <button
                    onClick={() => setAltarUpgradeMode(true)}
                    className="p-4 rounded-xl border border-amber-600/70 bg-amber-950/30 hover:bg-amber-900/40 text-left space-y-1 cursor-pointer"
                  >
                    <div className="font-bold text-amber-300 text-sm flex items-center gap-1">
                      <ArrowUpCircle className="w-4 h-4" /> 淬炼神术 (+1)
                    </div>
                    <div className="text-xs text-stone-400">永久强化任意一项技能</div>
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-4 text-left">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-amber-300">选择一项神术进行 +1 淬炼强化：</span>
                  <button onClick={() => setAltarUpgradeMode(false)} className="text-xs text-stone-400 underline cursor-pointer">
                    返回祭坛选项
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                  {party.flatMap((hero) =>
                    hero.skills
                      .filter((s) => s.level === 0)
                      .map((sk) => (
                        <button
                          key={sk.id}
                          onClick={() => handleUpgradeHeroSkill(hero.id, sk.id)}
                          className="p-3 rounded-xl border border-stone-700 bg-stone-900/90 hover:border-amber-400 text-left space-y-1 cursor-pointer"
                        >
                          <div className="flex justify-between text-xs">
                            <span className="text-amber-400 font-bold">{hero.name} · {sk.name}</span>
                            <span className="text-emerald-400">→ 升至 +1</span>
                          </div>
                          <p className="text-[11px] text-stone-400 line-clamp-2">{sk.description}</p>
                        </button>
                      ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {phase === 'DECREE' && (
          <div className="max-w-xl mx-auto bg-stone-950/90 border border-amber-800/50 p-8 rounded-2xl space-y-6 shadow-2xl">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest">
              <ScrollText className="w-4 h-4" /> 旷野律法颁布
            </div>
            <h2 className="text-2xl font-bold text-stone-100">{activeDecree.title}</h2>
            <p className="text-sm text-stone-300 leading-relaxed">{activeDecree.description}</p>
            <div className="space-y-3">
              {activeDecree.options.map((opt, i) => (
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

        {phase === 'CAMPAIGN_VICTORY' && (
          <div className="max-w-xl mx-auto bg-stone-950/95 border-2 border-amber-500 p-10 rounded-2xl text-center space-y-6 shadow-2xl">
            <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
            <h2 className="text-3xl font-bold text-amber-300">三章史诗远征圆满达成！</h2>
            <p className="text-sm text-stone-300 leading-relaxed">
              从红海裂谷到西奈旷野，再到耶利哥高墙崩塌，你率领立约之民攻克了十灾试炼（Lv.{meta.selectedAscension}），解锁了更高阶的灾难挑战并赢取了永恒星辰残页！
            </p>
            <button
              onClick={() => setPhase('SANCTUARY_SETUP')}
              className="inline-flex items-center gap-2 px-8 py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm rounded-full shadow-lg transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> 返回圣殿（编排新英雄与更高难度）
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
