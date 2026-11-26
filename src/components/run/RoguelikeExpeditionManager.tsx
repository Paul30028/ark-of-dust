'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ALL_HERO_SKILLS,
  HERO_CATALOG,
  buildPartyFromSelection,
  upgradeSkill,
} from '@/game/combat/entities';
import { ALL_RELICS } from '@/game/combat/relics';
import { ALL_SUPPLIES, MAX_SUPPLIES, SupplyDefinition } from '@/game/combat/supplies';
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
  DEFAULT_META_SAVE,
  loadMetaSave,
  saveMetaData,
  MetaSaveData,
  PLAGUE_ASCENSIONS,
  ActiveRunSave,
  loadActiveRun,
  saveActiveRun,
  clearActiveRun,
} from '@/game/meta/progression';
import {
  ALL_ACHIEVEMENTS,
  AchievementDefinition,
  evaluateNewAchievements,
} from '@/game/meta/achievements';
import { createSeededRng, generateRunSeed, normalizeRunSeed, shuffleWithRng } from '@/game/run/rng';
import { CombatMetrics } from '@/game/combat/CombatEngine';
import { useGlobalLocale } from '@/game/i18n/LocaleContext';
import {
  getChapterText,
  getDecreeText,
  getHeroText,
  getNodeText,
  getPlagueText,
  getRelicText,
  getSkillText,
} from '@/game/i18n/gameCatalogEn';
import TacticalCombatStage from '@/components/combat/TacticalCombatStage';
import { UnitArtwork } from '@/components/combat/UnitArtwork';
import { SkillEmblem, RelicEmblem } from '@/components/combat/CardAndRelicEmblems';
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
  Library,
  X,
  FlaskConical,
  Award,
  Dices,
} from 'lucide-react';

type RunPhase =
  | 'SANCTUARY_SETUP'
  | 'MAP'
  | 'COMBAT'
  | 'RELIC_DRAFT'
  | 'SKILL_DRAFT'
  | 'ALTAR'
  | 'DECREE'
  | 'CAMPAIGN_VICTORY'
  | 'CAMPAIGN_DEFEAT';

export default function RoguelikeExpeditionManager() {
  const { t, locale } = useGlobalLocale();
  const [meta, setMeta] = useState<MetaSaveData>(DEFAULT_META_SAVE);
  const [selectedRoster, setSelectedRoster] = useState<string[]>([
    'HERO_JOSHUA',
    'HERO_CALEB',
    'HERO_LEVITE',
    'HERO_BEZALEL',
  ]);
  const [showCompendium, setShowCompendium] = useState<boolean>(false);
  const [compendiumTab, setCompendiumTab] = useState<'RELICS' | 'HEROES' | 'ACHIEVEMENTS'>('RELICS');
  const [showVictoryChronicle, setShowVictoryChronicle] = useState<boolean>(false);
  const [salvagedShards, setSalvagedShards] = useState<number>(0);
  const [runSeed, setRunSeed] = useState<string>('ARK-EXODUS');
  const [savedRun, setSavedRun] = useState<ActiveRunSave | null>(null);
  const [achievementToast, setAchievementToast] = useState<AchievementDefinition | null>(null);
  const [runMetrics, setRunMetrics] = useState<CombatMetrics>({
    stunsInflicted: 0,
    virtuesTriggered: 0,
    burnDetonations: 0,
  });

  const [phase, setPhase] = useState<RunPhase>('SANCTUARY_SETUP');
  const [chapter, setChapter] = useState<1 | 2 | 3>(1);
  const [mapLayers, setMapLayers] = useState<MapNode[][]>([]);
  const [currentLayer, setCurrentLayer] = useState<number>(1);
  const [activeNode, setActiveNode] = useState<MapNode | null>(null);
  const [activeDecree, setActiveDecree] = useState<DecreeEvent>(DECREE_EVENTS[0]);

  const [party, setParty] = useState<Combatant[]>([]);
  const [equippedRelics, setEquippedRelics] = useState<RelicDefinition[]>([ALL_RELICS[0]]);
  const [supplies, setSupplies] = useState<SupplyDefinition[]>([ALL_SUPPLIES[0], ALL_SUPPLIES[1]]);
  const [draftRelics, setDraftRelics] = useState<RelicDefinition[]>([]);
  const [draftSkills, setDraftSkills] = useState<Skill[]>([]);
  const [currentEnemies, setCurrentEnemies] = useState<Combatant[]>([]);
  const [altarUpgradeMode, setAltarUpgradeMode] = useState<boolean>(false);

  useEffect(() => {
    setMeta(loadMetaSave());
    setSavedRun(loadActiveRun());
    setRunSeed(generateRunSeed());
  }, []);

  const updateMeta = (next: MetaSaveData) => {
    setMeta(next);
    saveMetaData(next);
  };

  const applyAchievements = (
    baseMeta: MetaSaveData,
    extra?: { relicCount?: number; metrics?: CombatMetrics; clearedAscension?: number }
  ): MetaSaveData => {
    const newAchs = evaluateNewAchievements(baseMeta.unlockedAchievementIds || [], {
      unlockedHeroCount: baseMeta.unlockedHeroIds.length,
      totalVictories: baseMeta.totalVictories,
      maxAscensionCleared: extra?.clearedAscension ?? (baseMeta.totalVictories > 0 ? baseMeta.maxAscensionUnlocked - 1 : -1),
      relicCountInRun: extra?.relicCount,
      burnDetonationsInRun: extra?.metrics?.burnDetonations,
      virtuesInRun: extra?.metrics?.virtuesTriggered,
      stunsInRun: extra?.metrics?.stunsInflicted,
    });
    if (newAchs.length === 0) return baseMeta;
    const bonus = newAchs.reduce((sum, a) => sum + a.rewardShards, 0);
    setAchievementToast(newAchs[0]);
    setTimeout(() => setAchievementToast(null), 4500);
    return {
      ...baseMeta,
      starShards: baseMeta.starShards + bonus,
      unlockedAchievementIds: [...(baseMeta.unlockedAchievementIds || []), ...newAchs.map((a) => a.id)],
    };
  };

  const handleUnlockHero = (heroId: string, cost: number) => {
    if (meta.starShards < cost || meta.unlockedHeroIds.includes(heroId)) return;
    combatAudio.playHolyFire();
    const next = applyAchievements({
      ...meta,
      starShards: meta.starShards - cost,
      unlockedHeroIds: [...meta.unlockedHeroIds, heroId],
    });
    updateMeta(next);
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

  const persistRunSnapshot = (
    nextSeed: string,
    nextChapter: 1 | 2 | 3,
    nextLayer: number,
    nextLayers: MapNode[][],
    nextParty: Combatant[],
    nextRelics: RelicDefinition[],
    nextSupplies: SupplyDefinition[],
    nextRoster: string[]
  ) => {
    const payload: ActiveRunSave = {
      seed: nextSeed,
      chapter: nextChapter,
      currentLayer: nextLayer,
      mapLayers: nextLayers,
      party: nextParty,
      equippedRelics: nextRelics,
      supplies: nextSupplies,
      selectedRoster: nextRoster,
      ascension: meta.selectedAscension,
    };
    saveActiveRun(payload);
    setSavedRun(payload);
  };

  const startNewExpedition = () => {
    if (selectedRoster.length !== 4) return;
    combatAudio.playHolyFire();
    const activeSeed = normalizeRunSeed(runSeed);
    setRunSeed(activeSeed);
    const ch1Rng = createSeededRng(`${activeSeed}-C1-MAP`);
    const initialParty = buildPartyFromSelection(selectedRoster);
    const initialRelics = [ALL_RELICS[0]];
    const initialSupplies = [ALL_SUPPLIES[0], ALL_SUPPLIES[1]];
    const initialMap = generateProceduralChapterMap(1, ch1Rng);
    setParty(initialParty);
    setEquippedRelics(initialRelics);
    setSupplies(initialSupplies);
    setRunMetrics({ stunsInflicted: 0, virtuesTriggered: 0, burnDetonations: 0 });
    setChapter(1);
    setMapLayers(initialMap);
    setCurrentLayer(1);
    setActiveNode(null);
    persistRunSnapshot(activeSeed, 1, 1, initialMap, initialParty, initialRelics, initialSupplies, selectedRoster);
    setPhase('MAP');
  };

  const handleResumeRun = () => {
    if (!savedRun) return;
    combatAudio.playHolyFire();
    setRunSeed(savedRun.seed);
    setChapter(savedRun.chapter);
    setCurrentLayer(savedRun.currentLayer);
    setMapLayers(savedRun.mapLayers);
    setParty(savedRun.party);
    setEquippedRelics(savedRun.equippedRelics);
    setSupplies(savedRun.supplies);
    setSelectedRoster(savedRun.selectedRoster);
    setActiveNode(null);
    setPhase('MAP');
  };

  const handleSelectNode = (node: MapNode) => {
    if (node.layer !== currentLayer) return;
    setActiveNode(node);
    const nodeRng = createSeededRng(`${runSeed}-C${chapter}-L${currentLayer}-${node.id}`);

    if (node.type === 'COMBAT' || node.type === 'ELITE' || node.type === 'BOSS') {
      combatAudio.playSlash();
      const tier = node.type === 'COMBAT' ? 'NORMAL' : node.type === 'ELITE' ? 'ELITE' : 'BOSS';
      setCurrentEnemies(createChapterEncounter(chapter, tier, meta.selectedAscension, nodeRng));
      setPhase('COMBAT');
    } else if (node.type === 'ALTAR') {
      combatAudio.playShieldBlessing();
      setAltarUpgradeMode(false);
      setPhase('ALTAR');
    } else if (node.type === 'DECREE') {
      combatAudio.playHolyFire();
      const randomEvent = DECREE_EVENTS[Math.floor(nodeRng() * DECREE_EVENTS.length)];
      setActiveDecree(randomEvent);
      setPhase('DECREE');
    }
  };

  const advanceMapLayerOrChapter = (override?: {
    nextParty?: Combatant[];
    nextRelics?: RelicDefinition[];
    nextSupplies?: SupplyDefinition[];
  }) => {
    const p = override?.nextParty || party;
    const r = override?.nextRelics || equippedRelics;
    const s = override?.nextSupplies || supplies;

    if (currentLayer < 6) {
      const nextLayer = currentLayer + 1;
      setCurrentLayer(nextLayer);
      persistRunSnapshot(runSeed, chapter, nextLayer, mapLayers, p, r, s, selectedRoster);
      setPhase('MAP');
    } else if (chapter < 3) {
      const nextChapter = (chapter + 1) as 2 | 3;
      const nextMap = generateProceduralChapterMap(nextChapter, createSeededRng(`${runSeed}-C${nextChapter}-MAP`));
      setChapter(nextChapter);
      setMapLayers(nextMap);
      setCurrentLayer(1);
      persistRunSnapshot(runSeed, nextChapter, 1, nextMap, p, r, s, selectedRoster);
      setPhase('MAP');
    } else {
      const earnedShards = 65 + meta.selectedAscension * 25;
      clearActiveRun();
      setSavedRun(null);
      const nextMeta = applyAchievements(
        {
          ...meta,
          starShards: meta.starShards + earnedShards,
          totalVictories: meta.totalVictories + 1,
          maxAscensionUnlocked: Math.min(9, Math.max(meta.maxAscensionUnlocked, meta.selectedAscension + 1)),
          victoryHistory: [
            {
              id: String(Date.now()),
              date: new Date().toLocaleDateString(),
              ascension: meta.selectedAscension,
              heroNames: p.map((h) => h.name),
              relicCount: r.length,
              seed: runSeed,
            },
            ...(meta.victoryHistory || []).slice(0, 9),
          ],
        },
        { relicCount: r.length, metrics: runMetrics, clearedAscension: meta.selectedAscension }
      );
      updateMeta(nextMeta);
      setPhase('CAMPAIGN_VICTORY');
    }
  };

  const handleCombatVictory = (
    survivingParty: Combatant[],
    survivingSupplies?: SupplyDefinition[],
    combatMetrics?: CombatMetrics
  ) => {
    const cleanedParty = survivingParty.map((p) => ({
      ...p,
      statuses: [],
    }));
    setParty(cleanedParty);

    const mergedMetrics: CombatMetrics = {
      stunsInflicted: runMetrics.stunsInflicted + (combatMetrics?.stunsInflicted || 0),
      virtuesTriggered: runMetrics.virtuesTriggered + (combatMetrics?.virtuesTriggered || 0),
      burnDetonations: runMetrics.burnDetonations + (combatMetrics?.burnDetonations || 0),
    };
    setRunMetrics(mergedMetrics);

    const rewardRng = createSeededRng(`${runSeed}-C${chapter}-L${currentLayer}-REWARD`);
    const baseSupplies = survivingSupplies ? [...survivingSupplies] : [...supplies];
    if (baseSupplies.length < MAX_SUPPLIES) {
      const randSup = ALL_SUPPLIES[Math.floor(rewardRng() * ALL_SUPPLIES.length)];
      baseSupplies.push(randSup);
    }
    setSupplies(baseSupplies);

    const nextMeta = applyAchievements(meta, { relicCount: equippedRelics.length, metrics: mergedMetrics });
    if (nextMeta !== meta) updateMeta(nextMeta);

    if (activeNode?.type === 'BOSS') {
      if (chapter === 3) {
        advanceMapLayerOrChapter({ nextParty: cleanedParty, nextSupplies: baseSupplies });
        return;
      }
      const unowned = ALL_RELICS.filter((r) => !equippedRelics.some((eq) => eq.id === r.id));
      const shuffled = shuffleWithRng(unowned, rewardRng).slice(0, 3);
      if (shuffled.length > 0) {
        setDraftRelics(shuffled);
        setPhase('RELIC_DRAFT');
      } else {
        advanceMapLayerOrChapter({ nextParty: cleanedParty, nextSupplies: baseSupplies });
      }
      return;
    }

    if (activeNode?.type === 'ELITE') {
      const unowned = ALL_RELICS.filter((r) => !equippedRelics.some((eq) => eq.id === r.id));
      const shuffled = shuffleWithRng(unowned, rewardRng).slice(0, 3);
      if (shuffled.length > 0) {
        setDraftRelics(shuffled);
        setPhase('RELIC_DRAFT');
        return;
      }
    }

    const unlearned = ALL_HERO_SKILLS.filter(
      (sk) =>
        !sk.isStarter &&
        selectedRoster.includes(sk.heroId) &&
        !cleanedParty.some((h) => h.skills.some((owned) => owned.id === sk.id))
    );
    const shuffledSkills = shuffleWithRng(unlearned, rewardRng).slice(0, 3);
    if (shuffledSkills.length > 0) {
      setDraftSkills(shuffledSkills);
      setPhase('SKILL_DRAFT');
    } else {
      advanceMapLayerOrChapter({ nextParty: cleanedParty, nextSupplies: baseSupplies });
    }
  };

  const handlePickRelic = (relic: RelicDefinition) => {
    combatAudio.playShieldBlessing();
    const nextRelics = [...equippedRelics, relic];
    setEquippedRelics(nextRelics);
    const nextMeta = applyAchievements(meta, { relicCount: nextRelics.length, metrics: runMetrics });
    if (nextMeta !== meta) updateMeta(nextMeta);
    advanceMapLayerOrChapter({ nextRelics });
  };

  const handleLearnSkill = (skill: Skill) => {
    combatAudio.playHolyFire();
    const nextParty = party.map((hero) => {
      if (hero.id !== skill.heroId) return hero;
      const nextSkills =
        hero.skills.length < 3 ? [...hero.skills, { ...skill }] : [hero.skills[0], hero.skills[1], { ...skill }];
      return { ...hero, skills: nextSkills };
    });
    setParty(nextParty);
    advanceMapLayerOrChapter({ nextParty });
  };

  const handleAltarAction = (mode: 'HEAL' | 'CALM' | 'SUPPLY') => {
    combatAudio.playShieldBlessing();
    if (mode === 'SUPPLY') {
      const nextSupplies = [...supplies];
      while (nextSupplies.length < MAX_SUPPLIES && nextSupplies.length - supplies.length < 2) {
        nextSupplies.push(ALL_SUPPLIES[Math.floor(Math.random() * ALL_SUPPLIES.length)]);
      }
      setSupplies(nextSupplies);
      advanceMapLayerOrChapter({ nextSupplies });
      return;
    }
    const healRatio = meta.selectedAscension >= 4 ? 0.25 : 0.4;
    const nextParty = party.map((p) => {
      if (p.hp <= 0) return p;
      return mode === 'HEAL'
        ? { ...p, hp: Math.min(p.maxHp, p.hp + Math.round(p.maxHp * healRatio)) }
        : { ...p, stress: Math.max(0, p.stress - 45), state: 'NORMAL' as const, afflictionName: undefined };
    });
    setParty(nextParty);
    advanceMapLayerOrChapter({ nextParty });
  };

  const handleUpgradeHeroSkill = (heroId: string, skillId: string) => {
    combatAudio.playHolyFire();
    const nextParty = party.map((h) => {
      if (h.id !== heroId) return h;
      return {
        ...h,
        skills: h.skills.map((s) => (s.id === skillId ? upgradeSkill(s) : s)),
      };
    });
    setParty(nextParty);
    advanceMapLayerOrChapter({ nextParty });
  };

  const handleCombatDefeat = () => {
    clearActiveRun();
    setSavedRun(null);
    const earned = Math.max(10, (chapter - 1) * 20 + (currentLayer - 1) * 5);
    setSalvagedShards(earned);
    updateMeta({
      ...meta,
      starShards: meta.starShards + earned,
    });
    setPhase('CAMPAIGN_DEFEAT');
  };

  const handleDecreeAction = (opt: DecreeEvent['options'][number]) => {
    combatAudio.playHolyFire();
    const finalHpDelta = opt.hpDelta < 0 && meta.selectedAscension >= 7 ? opt.hpDelta * 2 : opt.hpDelta;
    let nextParty = party.map((p) => {
      if (p.hp <= 0) return p;
      return {
        ...p,
        hp: Math.max(1, Math.min(p.maxHp, p.hp + finalHpDelta)),
        stress: Math.max(0, Math.min(100, p.stress + opt.stressDelta)),
        atk: opt.atkBonus ? p.atk + opt.atkBonus : p.atk,
      };
    });
    if (opt.upgradeRandomSkill) {
      const candidates: { heroId: string; skillId: string }[] = [];
      nextParty.forEach((h) => {
        if (h.hp <= 0) return;
        h.skills.forEach((s) => {
          if (s.level === 0) candidates.push({ heroId: h.id, skillId: s.id });
        });
      });
      if (candidates.length > 0) {
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        nextParty = nextParty.map((h) =>
          h.id !== pick.heroId
            ? h
            : { ...h, skills: h.skills.map((s) => (s.id === pick.skillId ? upgradeSkill(s) : s)) }
        );
      }
    }
    setParty(nextParty);

    let nextRelics = equippedRelics;
    if (opt.grantRandomRelic) {
      const unowned = ALL_RELICS.filter((r) => !equippedRelics.some((eq) => eq.id === r.id));
      if (unowned.length > 0) {
        const randomRelic = unowned[Math.floor(Math.random() * unowned.length)];
        nextRelics = [...equippedRelics, randomRelic];
        setEquippedRelics(nextRelics);
      }
    }
    advanceMapLayerOrChapter({ nextParty, nextRelics });
  };

  if (phase === 'SANCTUARY_SETUP') {
    const rawPlague = PLAGUE_ASCENSIONS[meta.selectedAscension] || PLAGUE_ASCENSIONS[0];
    const currentPlague = getPlagueText(meta.selectedAscension, rawPlague, locale);

    return (
      <div className="min-h-screen bg-[#0b0907] text-stone-200 font-serif p-6 flex flex-col justify-between select-none relative">
        <header className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 border-b border-amber-900/40 pb-4">
          <div>
            <h1 className="text-3xl font-bold text-amber-400 tracking-widest">{t.gameTitle}</h1>
            <p className="text-xs text-stone-400 mt-1">{t.gameSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowCompendium(true)}
              className="px-4 py-2 rounded-full bg-stone-900 hover:border-amber-400 border border-stone-700 text-amber-200 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Library className="w-4 h-4 text-amber-400" />
              <span>{locale === 'zh' ? '圣约图鉴（圣物与流派）' : 'Covenant Compendium'}</span>
            </button>

            <button
              onClick={() => setShowVictoryChronicle(true)}
              className="px-4 py-2 rounded-full bg-stone-900 hover:border-amber-400 border border-stone-700 text-amber-200 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>
                {t.victoryChronicleBtn} ({meta.victoryHistory.length})
              </span>
            </button>

            <div className="px-4 py-2 rounded-full bg-amber-950/70 border border-amber-500/60 text-amber-300 text-xs font-bold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{t.starShards}：{meta.starShards}</span>
            </div>
            <div className="text-xs text-stone-400">{t.totalVictories}：{meta.totalVictories}</div>
          </div>
        </header>

        {/* 历代得胜碑文弹窗 */}
        <AnimatePresence>
          {showVictoryChronicle && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowVictoryChronicle(false)}
              className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-6"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="max-w-3xl w-full max-h-[85vh] overflow-y-auto bg-stone-950 border-2 border-amber-700/70 rounded-2xl p-6 space-y-5 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                  <div>
                    <h2 className="text-xl font-bold text-amber-300 flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-amber-400" />
                      <span>{t.victoryChronicleTitle}</span>
                    </h2>
                    <p className="text-xs text-stone-400 mt-0.5">{t.victoryChronicleSubtitle}</p>
                  </div>
                  <button
                    onClick={() => setShowVictoryChronicle(false)}
                    className="p-2 rounded-full bg-stone-900 hover:bg-stone-800 text-stone-400 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="px-3 py-1 rounded-full bg-amber-950/70 border border-amber-700/50 text-amber-300 font-bold">
                    {t.totalVictories}：{meta.totalVictories}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-stone-900 border border-stone-700 text-stone-300">
                    {t.unlockedUpTo} Lv.{meta.maxAscensionUnlocked}
                  </span>
                </div>

                {meta.victoryHistory.length === 0 ? (
                  <div className="p-8 rounded-xl border border-stone-800 bg-stone-900/50 text-center space-y-2">
                    <ScrollText className="w-8 h-8 text-amber-600/70 mx-auto" />
                    <p className="text-sm text-stone-400 leading-relaxed">{t.victoryChronicleEmpty}</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {meta.victoryHistory.map((record, idx) => {
                      const plague = PLAGUE_ASCENSIONS[record.ascension];
                      return (
                        <div
                          key={record.id}
                          className="p-4 rounded-xl bg-gradient-to-r from-stone-900/95 to-[#17120d] border border-amber-800/50 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/50 text-amber-300 text-xs font-bold">
                                #{idx + 1}
                              </span>
                              <span className="text-sm font-bold text-amber-200">
                                {locale === 'zh' ? `十灾 Lv.${record.ascension}` : `Plague Lv.${record.ascension}`}
                                {plague ? ` · ${plague.name}` : ''}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              {record.seed && (
                                <span className="px-2 py-0.5 rounded bg-stone-900 border border-stone-700 text-[10px] text-amber-400/90 font-mono">
                                  {record.seed}
                                </span>
                              )}
                              <span className="text-xs text-stone-400">{record.date}</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {record.heroNames.map((heroName, hIdx) => (
                                <span
                                  key={`${record.id}-${hIdx}-${heroName}`}
                                  className="px-2.5 py-1 rounded-full bg-stone-950 border border-stone-700 text-xs text-stone-200"
                                >
                                  {hIdx + 1}
                                  {t.slotBadge} · {heroName}
                                </span>
                              ))}
                            </div>
                            <span className="px-3 py-1 rounded-full bg-amber-950/60 border border-amber-700/50 text-xs text-amber-300 flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                              {locale === 'zh'
                                ? `圣物 ${record.relicCount} 件`
                                : `${record.relicCount} Relics`}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 圣约图鉴馆弹窗 */}
        <AnimatePresence>
          {showCompendium && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCompendium(false)}
              className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-6"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="max-w-4xl w-full max-h-[85vh] overflow-y-auto bg-stone-950 border-2 border-amber-700/70 rounded-2xl p-6 space-y-6 shadow-2xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-3">
                  <div>
                    <h2 className="text-xl font-bold text-amber-300">
                      {locale === 'zh' ? '圣约图鉴 · 圣物与英雄殿堂' : 'Covenant Compendium'}
                    </h2>
                    <p className="text-xs text-stone-400 mt-0.5">
                      {locale === 'zh'
                        ? `查阅 ${ALL_RELICS.length} 件约柜圣物、${HERO_CATALOG.length} 名立约英雄神术与圣殿成就`
                        : `Inspect ${ALL_RELICS.length} Ark Relics, ${HERO_CATALOG.length} Champions, and Covenant Deeds.`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => setCompendiumTab('RELICS')}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                        compendiumTab === 'RELICS'
                          ? 'bg-amber-500 text-stone-950 border-amber-400'
                          : 'bg-stone-900 text-stone-300 border-stone-700 hover:border-amber-500/60'
                      }`}
                    >
                      {locale === 'zh' ? `约柜圣物 (${ALL_RELICS.length})` : `Relics (${ALL_RELICS.length})`}
                    </button>
                    <button
                      onClick={() => setCompendiumTab('HEROES')}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                        compendiumTab === 'HEROES'
                          ? 'bg-amber-500 text-stone-950 border-amber-400'
                          : 'bg-stone-900 text-stone-300 border-stone-700 hover:border-amber-500/60'
                      }`}
                    >
                      {locale === 'zh' ? `立约英雄 (${HERO_CATALOG.length})` : `Heroes (${HERO_CATALOG.length})`}
                    </button>
                    <button
                      onClick={() => setCompendiumTab('ACHIEVEMENTS')}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                        compendiumTab === 'ACHIEVEMENTS'
                          ? 'bg-amber-500 text-stone-950 border-amber-400'
                          : 'bg-stone-900 text-stone-300 border-stone-700 hover:border-amber-500/60'
                      }`}
                    >
                      {locale === 'zh'
                        ? `圣殿成就 (${(meta.unlockedAchievementIds || []).length}/${ALL_ACHIEVEMENTS.length})`
                        : `Deeds (${(meta.unlockedAchievementIds || []).length}/${ALL_ACHIEVEMENTS.length})`}
                    </button>
                    <button
                      onClick={() => setShowCompendium(false)}
                      className="p-2 rounded-full bg-stone-900 hover:bg-stone-800 text-stone-400 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {compendiumTab === 'RELICS' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {ALL_RELICS.map((r) => {
                      const rText = getRelicText(r, locale);
                      return (
                        <div key={r.id} className="p-4 rounded-xl bg-stone-900/90 border border-amber-900/50 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <RelicEmblem relic={r} className="w-5 h-5 shrink-0" />
                              <span className="font-bold text-amber-200 text-sm">{rText.name}</span>
                            </div>
                            <span className="text-[11px] px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800/60">
                              {r.synergyTag === 'FIRE_PILLAR'
                                ? locale === 'zh' ? '🔥 火柱灼烧流' : '🔥 Fire Pillar'
                                : r.synergyTag === 'MARTYR_REFLECT'
                                ? locale === 'zh' ? '🐍 殉道反伤流' : '🐍 Martyr Reflect'
                                : locale === 'zh' ? '📯 号角圣咏流' : '📯 Shofar Echo'}
                            </span>
                          </div>
                          <p className="text-xs text-stone-300 leading-relaxed">{rText.description}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : compendiumTab === 'HEROES' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {HERO_CATALOG.map((rawHero) => {
                      const hero = getHeroText(rawHero, locale);
                      const heroSkills = ALL_HERO_SKILLS.filter((s) => s.heroId === hero.id);
                      return (
                        <div
                          key={hero.id}
                          className="p-4 rounded-xl bg-stone-900/90 border border-amber-900/50 space-y-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-16 shrink-0 flex items-center justify-center">
                              <UnitArtwork id={hero.id} />
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-sm text-amber-200">
                                {hero.name} · <span className="text-stone-400 font-normal text-xs">{hero.title}</span>
                              </div>
                              <div className="text-[11px] text-stone-400">{hero.roleDesc}</div>
                              <div className="text-[10px] text-amber-400/80 mt-0.5">
                                HP {hero.baseHp} · ATK {hero.baseAtk} · {locale === 'zh' ? `推荐 ${hero.preferredPos}号位` : `Pref Pos ${hero.preferredPos}`}
                              </div>
                            </div>
                          </div>
                          <div className="space-y-1.5 border-t border-stone-800 pt-2">
                            {heroSkills.map((sk) => {
                              const skText = getSkillText(sk, locale);
                              return (
                                <div key={sk.id} className="text-[11px] leading-snug">
                                  <span className="font-bold text-stone-200">{skText.name}</span>{' '}
                                  <span
                                    className={`px-1.5 py-0.2 rounded text-[9px] ${
                                      sk.isStarter
                                        ? 'bg-stone-800 text-stone-300'
                                        : 'bg-sky-950 text-sky-300 border border-sky-700/50'
                                    }`}
                                  >
                                    {sk.isStarter ? (locale === 'zh' ? '初始' : 'Starter') : locale === 'zh' ? '卷轴研习' : 'Scroll'}
                                  </span>{' '}
                                  <span className="text-orange-300 font-bold">({sk.faithCost} Faith)</span>
                                  <div className="text-stone-400">{skText.description}</div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {ALL_ACHIEVEMENTS.map((ach) => {
                      const unlocked = (meta.unlockedAchievementIds || []).includes(ach.id);
                      return (
                        <div
                          key={ach.id}
                          className={`p-4 rounded-xl border flex items-start justify-between gap-3 ${
                            unlocked
                              ? 'bg-gradient-to-r from-[#241b11] to-stone-900 border-amber-500/70'
                              : 'bg-stone-950/70 border-stone-800 opacity-65'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Award className={`w-4 h-4 ${unlocked ? 'text-amber-400' : 'text-stone-600'}`} />
                              <span className={`font-bold text-sm ${unlocked ? 'text-amber-200' : 'text-stone-300'}`}>
                                {locale === 'zh' ? ach.name : ach.nameEn}
                              </span>
                            </div>
                            <p className="text-xs text-stone-400">
                              {locale === 'zh' ? ach.description : ach.descriptionEn}
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                              unlocked
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-600/60'
                                : 'bg-stone-900 text-amber-400 border border-stone-700'
                            }`}
                          >
                            {unlocked
                              ? locale === 'zh' ? '✓ 已达成' : '✓ Done'
                              : `+${ach.rewardShards} ${locale === 'zh' ? '残页' : 'Shards'}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="max-w-6xl w-full mx-auto my-6 space-y-6">
          {savedRun && (
            <div className="bg-gradient-to-r from-[#241b12] to-stone-950 border border-amber-500/70 rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-3 shadow-lg">
              <div className="text-xs space-y-0.5">
                <div className="font-bold text-amber-300">{t.resumeRunTitle}</div>
                <div className="text-stone-400">
                  {getChapterText(savedRun.chapter, CHAPTER_METADATA[savedRun.chapter], locale).name} · {t.layerProgress} {savedRun.currentLayer}/6 · {t.runSeedLabel}: {savedRun.seed}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleResumeRun}
                  className="px-4 py-1.5 rounded-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs cursor-pointer"
                >
                  {t.resumeRunBtn}
                </button>
                <button
                  onClick={() => {
                    clearActiveRun();
                    setSavedRun(null);
                  }}
                  className="px-3 py-1.5 rounded-full bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-400 text-xs cursor-pointer"
                >
                  {t.abandonRunBtn}
                </button>
              </div>
            </div>
          )}

          <section className="space-y-3">
            <h2 className="text-base font-bold text-amber-200">{t.step1Title}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {HERO_CATALOG.map((rawHero) => {
                const hero = getHeroText(rawHero, locale);
                const isUnlocked = meta.unlockedHeroIds.includes(hero.id);
                const rosterIndex = selectedRoster.indexOf(hero.id);
                const isSelected = rosterIndex !== -1;

                return (
                  <div
                    key={hero.id}
                    onClick={() => isUnlocked && toggleRosterHero(hero.id)}
                    className={`p-3.5 rounded-xl border-2 transition flex items-center gap-3 ${
                      !isUnlocked
                        ? 'bg-stone-950/60 border-stone-800/80 opacity-80'
                        : isSelected
                        ? 'bg-gradient-to-br from-[#291f16] to-[#14100c] border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.18)] cursor-pointer'
                        : 'bg-stone-900/70 border-stone-800 hover:border-stone-600 cursor-pointer'
                    }`}
                  >
                    <div className="w-14 h-20 shrink-0 flex items-center justify-center">
                      <UnitArtwork id={hero.id} />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-sm text-stone-100 truncate">{hero.name}</span>
                        {isSelected && (
                          <span className="px-2 py-0.5 text-[10px] rounded-full bg-amber-500 text-stone-950 font-bold flex items-center gap-1 shrink-0">
                            <CheckCircle2 className="w-3 h-3" /> {rosterIndex + 1}{t.slotBadge}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-amber-400/90 truncate">{hero.title}</div>
                      <p className="text-[11px] text-stone-400 line-clamp-2">{hero.roleDesc}</p>
                      <div className="text-[10px] text-stone-500">
                        HP {hero.baseHp} · ATK {hero.baseAtk} · {locale === 'zh' ? `推荐 ${hero.preferredPos}号位` : `Pref Pos ${hero.preferredPos}`}
                      </div>

                      {!isUnlocked && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUnlockHero(hero.id, hero.unlockCost);
                          }}
                          disabled={meta.starShards < hero.unlockCost}
                          className="mt-1.5 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-600 hover:bg-amber-500 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-bold text-xs cursor-pointer"
                        >
                          <Lock className="w-3 h-3" /> {hero.unlockCost} {t.unlockCost}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-stone-950/90 border border-stone-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-red-400 font-bold uppercase tracking-widest">
                {t.step2Title}（{t.unlockedUpTo} Lv.{meta.maxAscensionUnlocked}）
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

        <footer className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 pt-2 pb-12">
          <div className="flex items-center gap-2 bg-stone-950/90 border border-stone-800 px-3.5 py-2 rounded-full">
            <Dices className="w-4 h-4 text-amber-400" />
            <span className="text-xs text-stone-400">{t.runSeedLabel}:</span>
            <input
              type="text"
              value={runSeed}
              onChange={(e) => setRunSeed(e.target.value.toUpperCase())}
              maxLength={14}
              className="w-28 bg-transparent text-xs font-mono font-bold text-amber-300 outline-none border-b border-stone-700 focus:border-amber-400"
            />
            <button
              type="button"
              onClick={() => setRunSeed(generateRunSeed())}
              className="px-2 py-0.5 rounded-full bg-stone-900 hover:bg-stone-800 border border-stone-700 text-[10px] text-stone-300 cursor-pointer"
            >
              {t.randomSeedBtn}
            </button>
          </div>

          <button
            disabled={selectedRoster.length !== 4}
            onClick={startNewExpedition}
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:opacity-40 text-stone-950 font-bold text-sm rounded-full shadow-2xl transition cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" /> {t.startExpedition}
          </button>
        </footer>

        <AnimatePresence>
          {achievementToast && (
            <motion.div
              initial={{ y: -30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -30, opacity: 0 }}
              className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-stone-950/95 border border-amber-400 shadow-2xl flex items-center gap-2 text-xs"
            >
              <Award className="w-4 h-4 text-amber-400" />
              <span className="font-bold text-amber-300">
                {locale === 'zh' ? `成就解锁：${achievementToast.name}` : `Deed Unlocked: ${achievementToast.nameEn}`}
              </span>
              <span className="text-emerald-300 font-bold">+{achievementToast.rewardShards}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (phase === 'COMBAT' && activeNode) {
    const nodeText = getNodeText(activeNode, locale);
    return (
      <TacticalCombatStage
        encounterTitle={`[Ch.${chapter}] ${nodeText.title}`}
        chapter={chapter}
        initialParty={party}
        initialEnemies={currentEnemies}
        equippedRelics={equippedRelics}
        initialSupplies={supplies}
        ascensionLevel={meta.selectedAscension}
        onVictory={handleCombatVictory}
        onDefeatRestart={handleCombatDefeat}
      />
    );
  }

  const chapterText = getChapterText(chapter, CHAPTER_METADATA[chapter], locale);
  const decreeText = getDecreeText(activeDecree, locale);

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
              {chapterText.name}
            </div>
            <div className="text-xs text-stone-400">
              {t.layerProgress}：{currentLayer} / 6 · {t.plagueLevel} {meta.selectedAscension}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {party.map((hero) => (
            <div key={hero.id} className="text-xs bg-stone-900/90 border border-stone-800 px-3 py-1.5 rounded-lg">
              <div className="font-bold text-stone-200">
                {getHeroText({ ...hero, roleDesc: '', unlockCost: 0, baseHp: hero.maxHp, baseAtk: hero.atk, preferredPos: hero.position }, locale).name}
              </div>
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
          {supplies.map((sup, idx) => (
            <span
              key={`${sup.id}-${idx}`}
              title={locale === 'zh' ? sup.description : sup.descriptionEn}
              className="px-2.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-600/50 text-emerald-300 text-xs flex items-center gap-1 cursor-help"
            >
              <FlaskConical className="w-3 h-3" /> {locale === 'zh' ? sup.name : sup.nameEn}
            </span>
          ))}
          {equippedRelics.map((r) => {
            const rText = getRelicText(r, locale);
            return (
              <span
                key={r.id}
                title={rText.description}
                className="px-2.5 py-1 rounded-full bg-amber-950/70 border border-amber-600/50 text-amber-300 text-xs flex items-center gap-1 cursor-help"
              >
                <Sparkles className="w-3 h-3" /> {rText.name}
              </span>
            );
          })}
        </div>
      </header>

      <main className="relative z-10 max-w-4xl w-full mx-auto my-6 flex-1 flex flex-col justify-center">
        {phase === 'MAP' && (
          <div className="space-y-4">
            <div className="text-center space-y-1">
              <h1 className="text-xl font-bold text-amber-300 tracking-widest">
                {chapterText.subtitle}
              </h1>
              <p className="text-xs text-stone-400">{t.mapTitle}</p>
            </div>

            <div className="space-y-3">
              {mapLayers.map((layerNodes, idx) => {
                const layerNum = idx + 1;
                const isCurrent = layerNum === currentLayer;
                const isPast = layerNum < currentLayer;

                return (
                  <div key={layerNum} className="flex items-center justify-center gap-5">
                    {layerNodes.map((node) => {
                      const nText = getNodeText(node, locale);
                      return (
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
                            <div className="font-bold text-sm text-stone-100">{nText.title}</div>
                            <div className="text-[11px] text-stone-400 mt-0.5 leading-snug">{nText.subtitle}</div>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {phase === 'RELIC_DRAFT' && (
          <div className="space-y-6 text-center">
            <div className="space-y-1">
              <span className="text-xs tracking-widest text-amber-400 uppercase">{t.relicDraftTag}</span>
              <h2 className="text-2xl font-bold text-stone-100">{t.relicDraftTitle}</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {draftRelics.map((relic) => {
                const rText = getRelicText(relic, locale);
                return (
                  <motion.button
                    key={relic.id}
                    whileHover={{ y: -8, scale: 1.03 }}
                    onClick={() => handlePickRelic(relic)}
                    className="p-6 rounded-2xl bg-gradient-to-b from-[#261d15] to-[#120e0b] border-2 border-amber-700/70 hover:border-amber-400 text-left flex flex-col justify-between space-y-4 shadow-2xl cursor-pointer"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2.5">
                        <RelicEmblem relic={relic} className="w-6 h-6 shrink-0" />
                        <h3 className="text-lg font-bold text-amber-200">{rText.name}</h3>
                      </div>
                      <p className="text-xs text-stone-300 leading-relaxed">{rText.description}</p>
                    </div>
                    <div className="text-xs text-amber-400 font-bold text-right">{t.relicPickBtn}</div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {phase === 'SKILL_DRAFT' && (
          <div className="space-y-6 text-center">
            <div className="space-y-1">
              <span className="text-xs tracking-widest text-sky-400 uppercase flex items-center justify-center gap-1">
                <BookOpen className="w-4 h-4" /> {t.skillDraftTag}
              </span>
              <h2 className="text-2xl font-bold text-stone-100">{t.skillDraftTitle}</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {draftSkills.map((sk) => {
                const owner = party.find((h) => h.id === sk.heroId);
                const skText = getSkillText(sk, locale);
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
                          {owner ? getHeroText({ ...owner, roleDesc: '', unlockCost: 0, baseHp: owner.maxHp, baseAtk: owner.atk, preferredPos: owner.position }, locale).name : ''}
                        </span>
                        <span className="text-orange-300 font-bold">{sk.faithCost} Faith</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <SkillEmblem skill={sk} className="w-8 h-8 shrink-0" />
                        <h3 className="text-lg font-bold text-sky-200">{skText.name}</h3>
                      </div>
                      <p className="text-xs text-stone-300 leading-relaxed">{skText.description}</p>
                    </div>
                    <div className="text-xs text-sky-400 font-bold text-right">{t.skillPickBtn}</div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {phase === 'ALTAR' && (
          <div className="max-w-3xl mx-auto bg-stone-950/90 border border-amber-800/50 p-8 rounded-2xl text-center space-y-6 shadow-2xl">
            <Flame className="w-10 h-10 text-sky-400 mx-auto animate-pulse" />
            <h2 className="text-2xl font-bold text-stone-100">{t.altarTitle}</h2>

            {!altarUpgradeMode ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  onClick={() => handleAltarAction('HEAL')}
                  className="p-4 rounded-xl border border-red-800/60 bg-red-950/20 hover:bg-red-900/30 text-left space-y-1 cursor-pointer"
                >
                  <div className="font-bold text-red-300 text-sm">{t.altarHealTitle}</div>
                  <div className="text-xs text-stone-400">
                    +{meta.selectedAscension >= 4 ? '25%' : '40%'} Max HP
                  </div>
                </button>
                <button
                  onClick={() => handleAltarAction('CALM')}
                  className="p-4 rounded-xl border border-purple-800/60 bg-purple-950/20 hover:bg-purple-900/30 text-left space-y-1 cursor-pointer"
                >
                  <div className="font-bold text-purple-300 text-sm">{t.altarCalmTitle}</div>
                  <div className="text-xs text-stone-400">-45 Stress & Cleanse</div>
                </button>
                <button
                  onClick={() => setAltarUpgradeMode(true)}
                  className="p-4 rounded-xl border border-amber-600/70 bg-amber-950/30 hover:bg-amber-900/40 text-left space-y-1 cursor-pointer"
                >
                  <div className="font-bold text-amber-300 text-sm flex items-center gap-1">
                    <ArrowUpCircle className="w-4 h-4" /> {t.altarUpgradeTitle}
                  </div>
                  <div className="text-xs text-stone-400">Upgrade Any Skill</div>
                </button>
                <button
                  disabled={supplies.length >= MAX_SUPPLIES}
                  onClick={() => handleAltarAction('SUPPLY')}
                  className="p-4 rounded-xl border border-emerald-700/60 bg-emerald-950/20 hover:bg-emerald-900/30 disabled:opacity-40 text-left space-y-1 cursor-pointer disabled:cursor-not-allowed"
                >
                  <div className="font-bold text-emerald-300 text-sm flex items-center gap-1">
                    <FlaskConical className="w-4 h-4" /> {locale === 'zh' ? '战备补给' : 'Provisioning'}
                  </div>
                  <div className="text-xs text-stone-400">
                    {supplies.length >= MAX_SUPPLIES
                      ? locale === 'zh'
                        ? '物资已满 (3/3)'
                        : 'Supplies Full (3/3)'
                      : locale === 'zh'
                      ? '补充至多 2 份圣殿物资'
                      : '+2 Supplies (Max 3)'}
                  </div>
                </button>
              </div>
            ) : (
              <div className="space-y-4 text-left">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-amber-300">{t.altarUpgradeTitle}</span>
                  <button onClick={() => setAltarUpgradeMode(false)} className="text-xs text-stone-400 underline cursor-pointer">
                    ← Back
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                  {party.flatMap((hero) =>
                    hero.skills
                      .filter((s) => s.level === 0)
                      .map((sk) => {
                        const skText = getSkillText(sk, locale);
                        return (
                          <button
                            key={sk.id}
                            onClick={() => handleUpgradeHeroSkill(hero.id, sk.id)}
                            className="p-3 rounded-xl border border-stone-700 bg-stone-900/90 hover:border-amber-400 text-left space-y-1 cursor-pointer"
                          >
                            <div className="flex justify-between text-xs">
                              <span className="text-amber-400 font-bold">{hero.name} · {skText.name}</span>
                              <span className="text-emerald-400">→ +1</span>
                            </div>
                            <p className="text-[11px] text-stone-400 line-clamp-2">{skText.description}</p>
                          </button>
                        );
                      })
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {phase === 'DECREE' && (
          <div className="max-w-xl mx-auto bg-stone-950/90 border border-amber-800/50 p-8 rounded-2xl space-y-6 shadow-2xl">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest">
              <ScrollText className="w-4 h-4" /> {locale === 'zh' ? '旷野律法颁布' : 'Wilderness Law Decree'}
            </div>
            <h2 className="text-2xl font-bold text-stone-100">{decreeText.title}</h2>
            <p className="text-sm text-stone-300 leading-relaxed">{decreeText.description}</p>
            <div className="space-y-3">
              {decreeText.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleDecreeAction(opt)}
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
            <h2 className="text-3xl font-bold text-amber-300">{t.victoryTitle}</h2>
            <p className="text-sm text-stone-300 leading-relaxed">
              十灾试炼（Lv.{meta.selectedAscension}）已征服，获得永久星辰残页并解锁更高难度挑战！
            </p>
            <button
              onClick={() => setPhase('SANCTUARY_SETUP')}
              className="inline-flex items-center gap-2 px-8 py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm rounded-full shadow-lg transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> {t.returnSanctuary}
            </button>
          </div>
        )}

        {phase === 'CAMPAIGN_DEFEAT' && (
          <div className="max-w-xl mx-auto bg-stone-950/95 border-2 border-red-700/70 p-10 rounded-2xl text-center space-y-5 shadow-2xl">
            <Skull className="w-12 h-12 text-red-400 mx-auto" />
            <h2 className="text-3xl font-bold text-red-300">{t.defeatTitle}</h2>
            <p className="text-sm text-stone-300 leading-relaxed">{t.defeatDesc}</p>
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
              <span className="px-3 py-1 rounded-full bg-stone-900 border border-stone-700 text-stone-300">
                {CHAPTER_METADATA[chapter].name} · {t.layerProgress} {currentLayer}/6
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-950/70 border border-amber-500/60 text-amber-300 font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> +{salvagedShards} {t.starShards}
              </span>
            </div>
            <button
              onClick={() => setPhase('SANCTUARY_SETUP')}
              className="inline-flex items-center gap-2 px-8 py-3 bg-red-600 hover:bg-red-500 text-stone-950 font-bold text-sm rounded-full shadow-lg transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> {t.returnSanctuary}
            </button>
          </div>
        )}
      </main>

      <AnimatePresence>
        {achievementToast && (
          <motion.div
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -30, opacity: 0 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-stone-950/95 border border-amber-400 shadow-2xl flex items-center gap-2 text-xs"
          >
            <Award className="w-4 h-4 text-amber-400" />
            <span className="font-bold text-amber-300">
              {locale === 'zh' ? `成就解锁：${achievementToast.name}` : `Deed Unlocked: ${achievementToast.nameEn}`}
            </span>
            <span className="text-emerald-300 font-bold">+{achievementToast.rewardShards}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
