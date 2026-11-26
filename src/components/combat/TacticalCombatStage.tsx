'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CombatEngine, CombatSnapshot, CombatMetrics, ArkMiracleType } from '@/game/combat/CombatEngine';
import { Combatant, Skill, RelicDefinition, CombatRunModifiers } from '@/game/combat/types';
import { AUXILIARY_TROOP_DEFS } from '@/game/run/caravan';
import { SupplyDefinition } from '@/game/combat/supplies';
import { UnitArtwork } from './UnitArtwork';
import { SkillEmblem, RelicEmblem } from './CardAndRelicEmblems';
import { combatAudio } from '@/game/audio/CombatAudio';
import { useGlobalLocale } from '@/game/i18n/LocaleContext';
import { getCombatantDisplay, getRelicText, getSkillText } from '@/game/i18n/gameCatalogEn';
import {
  Shield,
  Flame,
  Swords,
  RotateCcw,
  Eye,
  ScrollText,
  ChevronRight,
  Trophy,
  ArrowRightLeft,
  Zap,
  Cloud,
  Wand2,
  FlaskConical,
} from 'lucide-react';

interface FloatingText {
  id: string;
  xPercent: number;
  yPercent: number;
  text: string;
  color: string;
}

interface VisualEffect {
  id: string;
  type: 'FIRE_PILLAR' | 'HOLY_SLASH' | 'SHIELD_WAVE';
  targetSide: 'LEFT' | 'RIGHT';
}

interface TacticalCombatStageProps {
  encounterTitle: string;
  chapter?: 1 | 2 | 3;
  isRedSeaEncounter?: boolean;
  initialParty: Combatant[];
  initialEnemies: Combatant[];
  equippedRelics: RelicDefinition[];
  initialSupplies?: SupplyDefinition[];
  ascensionLevel?: number;
  runModifiers?: CombatRunModifiers;
  onVictory: (
    survivingParty: Combatant[],
    survivingSupplies?: SupplyDefinition[],
    metrics?: CombatMetrics
  ) => void;
  onDefeatRestart: () => void;
}

export default function TacticalCombatStage({
  encounterTitle,
  chapter = 1,
  isRedSeaEncounter = false,
  initialParty,
  initialEnemies,
  equippedRelics,
  initialSupplies = [],
  ascensionLevel = 0,
  runModifiers,
  onVictory,
  onDefeatRestart,
}: TacticalCombatStageProps) {
  const { t, locale } = useGlobalLocale();
  const engineRef = useRef<CombatEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new CombatEngine(
      initialParty,
      initialEnemies,
      equippedRelics,
      ascensionLevel,
      initialSupplies,
      runModifiers
    );
  }

  const [snap, setSnap] = useState<CombatSnapshot>(engineRef.current.state);
  const firstAliveHero = [...snap.party].sort((a, b) => a.position - b.position).find((p) => p.hp > 0)?.id || snap.party[0].id;
  const firstAliveEnemy = [...snap.enemies].sort((a, b) => a.position - b.position).find((e) => e.hp > 0)?.id || snap.enemies[0].id;

  const [selectedHeroId, setSelectedHeroId] = useState<string>(firstAliveHero);
  const [selectedEnemyId, setSelectedEnemyId] = useState<string>(firstAliveEnemy);
  const [pendingAllySkill, setPendingAllySkill] = useState<Skill | null>(null);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [showLogDrawer, setShowLogDrawer] = useState<boolean>(false);

  const [shake, setShake] = useState<boolean>(false);
  const [actingUnitId, setActingUnitId] = useState<string | null>(null);
  const [hitSide, setHitSide] = useState<'LEFT' | 'RIGHT' | null>(null);
  const [vfx, setVfx] = useState<VisualEffect | null>(null);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

  const triggerJuice = (
    vfxType: VisualEffect['type'],
    side: 'LEFT' | 'RIGHT',
    label: string,
    color: string
  ) => {
    setShake(true);
    setHitSide(side);
    setTimeout(() => {
      setShake(false);
      setHitSide(null);
    }, 320);

    const vfxId = `${Date.now()}-${Math.random()}`;
    setVfx({ id: vfxId, type: vfxType, targetSide: side });
    setTimeout(() => setVfx((prev) => (prev?.id === vfxId ? null : prev)), 550);

    const ftId = `${Date.now()}-${Math.random()}`;
    const baseX = side === 'RIGHT' ? 68 + (Math.random() - 0.5) * 14 : 28 + (Math.random() - 0.5) * 14;
    setFloatingTexts((prev) => [
      ...prev,
      { id: ftId, xPercent: baseX, yPercent: 38, text: label, color },
    ]);
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((item) => item.id !== ftId));
    }, 1100);
  };

  const handleUseSkill = (skill: Skill, explicitAllyId?: string) => {
    if (!engineRef.current) return;

    if (skill.targetType === 'ALLY_SINGLE' && !explicitAllyId) {
      setPendingAllySkill((prev) => (prev?.id === skill.id ? null : skill));
      return;
    }

    setPendingAllySkill(null);
    setActingUnitId(selectedHeroId);
    setTimeout(() => setActingUnitId((prev) => (prev === selectedHeroId ? null : prev)), 280);

    if (skill.applyStatus?.type === 'BURN' || skill.detonateBurnPerStack || skill.id === 'SK_BLINDING_GLORY') {
      combatAudio.playHolyFire();
      triggerJuice('FIRE_PILLAR', 'RIGHT', `🔥 ${skill.name}!`, 'text-amber-300');
    } else if (skill.targetType === 'ALLY_ALL' || skill.targetType === 'ALLY_SINGLE' || skill.targetType === 'SELF') {
      combatAudio.playShieldBlessing();
      triggerJuice('SHIELD_WAVE', 'LEFT', `✨ ${skill.name}`, 'text-sky-300');
    } else {
      combatAudio.playSlash();
      triggerJuice('HOLY_SLASH', 'RIGHT', skill.displacement ? `⚡ 强制位移!` : `⚔️ 斩击!`, 'text-red-400');
    }

    const targetId = skill.targetType === 'ALLY_SINGLE' ? explicitAllyId : selectedEnemyId;
    const next = engineRef.current.executePlayerSkill(selectedHeroId, skill, targetId);
    setSnap({ ...next });

    const currentTarget = next.enemies.find((e) => e.id === selectedEnemyId);
    if (!currentTarget || currentTarget.hp <= 0) {
      const nextAlive = [...next.enemies].sort((a, b) => a.position - b.position).find((e) => e.hp > 0);
      if (nextAlive) setSelectedEnemyId(nextAlive.id);
    }

    if (next.result === 'ONGOING' && next.actedHeroIds.includes(selectedHeroId)) {
      const nextReadyHero = [...next.party]
        .sort((a, b) => a.position - b.position)
        .find((p) => p.hp > 0 && !next.actedHeroIds.includes(p.id));
      if (nextReadyHero) setSelectedHeroId(nextReadyHero.id);
    }
  };

  const handleInvokeMiracle = (type: ArkMiracleType) => {
    if (!engineRef.current) return;
    setPendingAllySkill(null);
    combatAudio.playHolyFire();
    if (type === 'CLOUD_SHIELD') {
      triggerJuice('SHIELD_WAVE', 'LEFT', '☁️ 云柱蔽日！', 'text-sky-300');
    } else if (type === 'SINAI_THUNDER') {
      triggerJuice('FIRE_PILLAR', 'RIGHT', '⚡ 西奈雷火！', 'text-amber-300');
    } else {
      triggerJuice('SHIELD_WAVE', 'LEFT', '🪄 摩西举杖！', 'text-yellow-300');
    }
    const next = engineRef.current.invokeArkMiracle(type);
    setSnap({ ...next });
  };

  const handleReposition = () => {
    if (!engineRef.current) return;
    setPendingAllySkill(null);
    combatAudio.playShieldBlessing();
    const next = engineRef.current.swapHeroForward(selectedHeroId);
    setSnap({ ...next });
  };

  const handleUseSupply = (idx: number, supply: SupplyDefinition) => {
    if (!engineRef.current || snap.result !== 'ONGOING') return;
    setPendingAllySkill(null);
    combatAudio.playShieldBlessing();
    triggerJuice('SHIELD_WAVE', 'LEFT', `✨ ${locale === 'zh' ? supply.name : supply.nameEn}`, 'text-emerald-300');
    const next = engineRef.current.useSupply(idx);
    setSnap({ ...next });
  };

  const handleEndTurn = () => {
    if (!engineRef.current) return;
    setPendingAllySkill(null);
    combatAudio.playEnemyImpact();
    triggerJuice('HOLY_SLASH', 'LEFT', locale === 'zh' ? '敌军反扑！' : 'Enemy Turn!', 'text-purple-400');
    const next = engineRef.current.endPlayerTurn();
    setSnap({ ...next });

    const currentHero = next.party.find((p) => p.id === selectedHeroId);
    if (!currentHero || currentHero.hp <= 0) {
      const nextAliveHero = [...next.party].sort((a, b) => a.position - b.position).find((p) => p.hp > 0);
      if (nextAliveHero) setSelectedHeroId(nextAliveHero.id);
    }
  };

  const activeHero = snap.party.find((p) => p.id === selectedHeroId) || snap.party[0];
  const activeTarget = snap.enemies.find((e) => e.id === selectedEnemyId);
  const allHeroesActed = snap.party
    .filter((p) => p.hp > 0)
    .every((p) => snap.actedHeroIds.includes(p.id));

  const sortedPartyForRender = [...snap.party].sort((a, b) => b.position - a.position);
  const sortedEnemiesForRender = [...snap.enemies].sort((a, b) => a.position - b.position);

  const keyActionRef = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keyActionRef.current = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        if (pendingAllySkill) setPendingAllySkill(null);
        else if (showLogDrawer) setShowLogDrawer(false);
        return;
      }
      if (e.key === 'l' || e.key === 'L') {
        setShowLogDrawer((prev) => !prev);
        return;
      }
      if (snap.result !== 'ONGOING') return;

      if (e.key === ' ') {
        e.preventDefault();
        handleEndTurn();
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        if ((snap.canReposition || snap.freeRepositionAvailable) && activeHero.position > 1) {
          handleReposition();
        }
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        setPendingAllySkill(null);
        const alive = [...snap.party].sort((a, b) => a.position - b.position).filter((p) => p.hp > 0);
        if (alive.length > 0) {
          const curIdx = alive.findIndex((p) => p.id === selectedHeroId);
          const next = alive[(curIdx + 1) % alive.length];
          setSelectedHeroId(next.id);
        }
        return;
      }
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const sk = activeHero.skills[Number(e.key) - 1];
        if (!sk) return;
        const hasActed = snap.actedHeroIds.includes(activeHero.id);
        const isPosValid = sk.validPositions.includes(activeHero.position);
        const isTargetValid =
          sk.targetType !== 'ENEMY_SINGLE' ||
          !sk.targetPositions ||
          (activeTarget && sk.targetPositions.includes(activeTarget.position));
        if (!hasActed && snap.faith >= sk.faithCost && activeHero.hp > 0 && isPosValid && isTargetValid) {
          handleUseSkill(sk);
        }
      }
    };
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => keyActionRef.current(e);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const chapterBackdrop =
    chapter === 2
      ? 'radial-gradient(circle at 50% 35%, rgba(14, 116, 144, 0.22) 0%, rgba(20, 24, 30, 0.88) 55%, #08090c 100%)'
      : chapter === 3
      ? 'radial-gradient(circle at 50% 35%, rgba(153, 27, 27, 0.24) 0%, rgba(28, 20, 18, 0.88) 55%, #090606 100%)'
      : 'radial-gradient(circle at 50% 35%, rgba(180, 83, 9, 0.22) 0%, rgba(28, 25, 23, 0.85) 55%, #090706 100%)';

  const paintedBgSrc = isRedSeaEncounter
    ? '/art/battle/red-sea-escort.png'
    : chapter === 1 ? '/art/bg_ch1.png' : chapter === 2 ? '/art/bg_ch2.png' : null;
  const backdropOverlay = isRedSeaEncounter
    ? 'linear-gradient(180deg, rgba(10, 15, 24, 0.55), transparent 27%, transparent 52%, rgba(11, 9, 8, 0.45) 77%, #0c0907 100%)'
    : chapterBackdrop;

  return (
    <motion.div
      animate={shake ? { x: [-8, 8, -5, 5, 0], y: [3, -3, 2, -2, 0] } : {}}
      transition={{ duration: 0.3 }}
      className="relative w-screen h-screen overflow-hidden bg-[#0c0907] text-stone-200 font-serif select-none flex flex-col justify-between"
    >
      {paintedBgSrc && (
        <img
          src={paintedBgSrc}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none ${isRedSeaEncounter ? '' : 'opacity-55'}`}
        />
      )}
      <div className="absolute inset-0 pointer-events-none" style={{ background: backdropOverlay }} />
      {/* 章节地标剪影轮廓（无手绘大图时作为氛围衬底） */}
      {!paintedBgSrc && (
        <svg
          viewBox="0 0 1200 220"
          preserveAspectRatio="none"
          className="absolute bottom-44 inset-x-0 w-full h-36 opacity-20 pointer-events-none"
        >
          <path d="M0,220 L0,120 L90,120 L90,95 L130,95 L130,120 L260,120 L260,80 L330,80 L330,120 L860,120 L860,70 L950,70 L950,120 L1080,120 L1080,95 L1140,95 L1140,120 L1200,120 L1200,220 Z" fill="#ef4444" />
        </svg>
      )}
      <div className="absolute bottom-0 inset-x-0 h-56 bg-gradient-to-t from-black via-stone-950/95 to-transparent pointer-events-none" />

      {/* 顶部 HUD + 约柜主动神迹释放栏 */}
      <header className="relative z-20 px-6 pt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 bg-stone-950/80 backdrop-blur-md border border-amber-900/50 px-5 py-2.5 rounded-full shadow-2xl">
          <span className="text-xs font-bold tracking-widest text-amber-400">
            T{snap.turn} · {encounterTitle}
          </span>
          <div className="h-4 w-px bg-stone-800" />
          <div className="flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
            <span className="text-xs text-stone-400">{t.arkFaith}</span>
            <span className="text-base font-bold text-orange-300">{snap.faith}</span>
          </div>
          {snap.atkBonusFlat > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-950/80 border border-amber-600/60 text-amber-300 text-[10px] font-bold">
              +{snap.atkBonusFlat} ATK
            </span>
          )}
          {snap.auxiliary && (
            <span
              title={
                locale === 'zh'
                  ? AUXILIARY_TROOP_DEFS[snap.auxiliary.id].tierDesc(snap.auxiliary.tier).zh
                  : AUXILIARY_TROOP_DEFS[snap.auxiliary.id].tierDesc(snap.auxiliary.tier).en
              }
              className="px-2.5 py-0.5 rounded-full bg-sky-950/80 border border-sky-500/60 text-sky-200 text-[10px] font-bold cursor-help"
            >
              {locale === 'zh'
                ? AUXILIARY_TROOP_DEFS[snap.auxiliary.id].name
                : AUXILIARY_TROOP_DEFS[snap.auxiliary.id].nameEn}{' '}
              T{snap.auxiliary.tier}
            </span>
          )}
        </div>

        {/* 约柜三大主动神迹按钮（消耗积攒的信力逆转战局） */}
        <div className="flex items-center gap-2 bg-stone-950/85 border border-amber-800/40 px-3 py-1.5 rounded-full">
          <span className="text-[11px] text-amber-500/80 px-1.5 hidden xl:inline">
            {locale === 'zh' ? '约柜神迹：' : 'Ark Miracles:'}
          </span>
          <button
            disabled={snap.faith < 25 || snap.result !== 'ONGOING'}
            onClick={() => handleInvokeMiracle('CLOUD_SHIELD')}
            title={locale === 'zh' ? '消耗25信力：全队+18圣盾并净化毒素' : 'Cost 25 Faith: Party +18 Shield & Cleanse'}
            className="px-2.5 py-1 rounded-full bg-sky-950/70 hover:bg-sky-900/80 disabled:opacity-35 border border-sky-600/50 text-sky-300 text-xs flex items-center gap-1 transition cursor-pointer disabled:cursor-not-allowed"
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>{locale === 'zh' ? '云柱蔽日(25)' : 'Cloud(25)'}</span>
          </button>

          <button
            disabled={snap.faith < 35 || snap.result !== 'ONGOING'}
            onClick={() => handleInvokeMiracle('SINAI_THUNDER')}
            title={locale === 'zh' ? '消耗35信力：敌方全体28真伤+2层灼烧' : 'Cost 35 Faith: 28 True DMG + 2 Burn to All Enemies'}
            className="px-2.5 py-1 rounded-full bg-orange-950/70 hover:bg-orange-900/80 disabled:opacity-35 border border-orange-600/50 text-orange-300 text-xs flex items-center gap-1 transition cursor-pointer disabled:cursor-not-allowed"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{locale === 'zh' ? '西奈雷火(35)' : 'Thunder(35)'}</span>
          </button>

          <button
            disabled={snap.faith < 45 || snap.result !== 'ONGOING'}
            onClick={() => handleInvokeMiracle('MOSES_STAFF')}
            title={locale === 'zh' ? '消耗45信力：全队压力-50且攻击+25%' : 'Cost 45 Faith: Party Stress -50 & ATK +25%'}
            className="px-2.5 py-1 rounded-full bg-amber-950/70 hover:bg-amber-900/80 disabled:opacity-35 border border-amber-500/60 text-amber-300 text-xs flex items-center gap-1 transition cursor-pointer disabled:cursor-not-allowed"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>{locale === 'zh' ? '摩西举杖(45)' : 'Staff(45)'}</span>
          </button>
        </div>

        {/* 约柜圣物槽 + 战备物资 + 战报开关 */}
        <div className="flex items-center gap-2 flex-wrap">
          {snap.equippedSupplies.map((sup, idx) => (
            <button
              key={`${sup.id}-${idx}`}
              disabled={snap.result !== 'ONGOING'}
              onClick={() => handleUseSupply(idx, sup)}
              title={`${locale === 'zh' ? sup.name : sup.nameEn}：${locale === 'zh' ? sup.description : sup.descriptionEn}`}
              className="px-2.5 py-1.5 rounded-full bg-emerald-950/80 hover:bg-emerald-900/90 disabled:opacity-40 border border-emerald-500/60 text-emerald-200 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
            >
              <FlaskConical className="w-3.5 h-3.5 text-emerald-300" />
              <span>{locale === 'zh' ? sup.name : sup.nameEn}</span>
            </button>
          ))}

          {snap.equippedRelics.map((relic) => {
            const rText = getRelicText(relic, locale);
            return (
              <div
                key={relic.id}
                className="group relative w-9 h-9 rounded-full bg-gradient-to-b from-amber-900/60 to-stone-950 border border-amber-600/70 flex items-center justify-center cursor-help hover:scale-110 transition"
              >
                <RelicEmblem relic={relic} className="w-5 h-5" />
                <div className="hidden group-hover:block absolute top-full right-0 mt-3 w-72 p-3.5 rounded-xl bg-stone-950/95 border border-amber-500/70 text-xs text-stone-200 leading-relaxed shadow-2xl z-50">
                  <div className="font-bold text-amber-400 text-sm mb-1">{rText.name}</div>
                  {rText.description}
                </div>
              </div>
            );
          })}

          <button
            onClick={() => setShowLogDrawer(!showLogDrawer)}
            className="flex items-center gap-1.5 bg-stone-950/80 border border-stone-800 hover:border-amber-600/60 px-3.5 py-2 rounded-full text-xs text-stone-300 transition cursor-pointer"
          >
            <ScrollText className="w-3.5 h-3.5 text-amber-400" />
            <span>{t.battleLog} ({snap.logs.length})</span>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {showLogDrawer && (
          <motion.aside
            initial={{ x: 320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 320, opacity: 0 }}
            className="fixed top-20 right-6 w-80 max-h-96 overflow-y-auto bg-stone-950/95 border border-amber-900/50 rounded-xl p-4 z-40 shadow-2xl space-y-2 text-xs"
          >
            <div className="font-bold text-amber-400 border-b border-stone-800 pb-2">{t.battleLog}</div>
            {snap.logs.map((log) => (
              <div
                key={log.id}
                className={`border-l-2 pl-2 py-0.5 leading-relaxed ${
                  log.type === 'SYNERGY'
                    ? 'border-amber-400 text-amber-300'
                    : log.type === 'MIRACLE'
                    ? 'border-sky-400 text-sky-300'
                    : log.type === 'CRISIS'
                    ? 'border-red-500 text-red-400'
                    : 'border-stone-700 text-stone-300'
                }`}
              >
                {log.text}
              </div>
            ))}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* 中央横版战阵舞台 */}
      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-8 flex items-center justify-between">
        <AnimatePresence>
          {vfx && (
            <motion.div
              key={vfx.id}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1.15 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className={`pointer-events-none absolute top-1/4 ${
                vfx.targetSide === 'RIGHT' ? 'right-1/4' : 'left-1/4'
              } w-64 h-64 rounded-full blur-2xl ${
                vfx.type === 'FIRE_PILLAR'
                  ? 'bg-amber-500/40'
                  : vfx.type === 'SHIELD_WAVE'
                  ? 'bg-sky-400/35'
                  : 'bg-red-500/40'
              }`}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {floatingTexts.map((ft) => (
            <motion.div
              key={ft.id}
              initial={{ opacity: 1, y: 0, scale: 0.8 }}
              animate={{ opacity: 0, y: -75, scale: 1.25 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.0 }}
              style={{ left: `${ft.xPercent}%`, top: `${ft.yPercent}%` }}
              className={`pointer-events-none absolute z-30 font-bold text-xl drop-shadow-[0_4px_6px_rgba(0,0,0,0.95)] ${ft.color}`}
            >
              {ft.text}
            </motion.div>
          ))}
        </AnimatePresence>

        <div className="flex items-end gap-2 md:gap-4">
          {sortedPartyForRender.map((hero) => (
            <StageUnitSprite
              key={hero.id}
              unit={hero}
              isSelected={hero.id === selectedHeroId}
              hasActed={snap.actedHeroIds.includes(hero.id)}
              isActing={hero.id === actingUnitId}
              isHit={hitSide === 'LEFT' && hero.hp > 0}
              isAllyTargetable={Boolean(pendingAllySkill) && hero.hp > 0}
              onClick={() => {
                if (hero.hp <= 0) return;
                if (pendingAllySkill) {
                  handleUseSkill(pendingAllySkill, hero.id);
                } else {
                  setSelectedHeroId(hero.id);
                }
              }}
            />
          ))}
        </div>

        <div className="hidden md:flex flex-col items-center opacity-40 shrink-0 px-1">
          <Swords className="w-7 h-7 text-amber-600" />
        </div>

        <div className="flex items-end gap-2 md:gap-4">
          {sortedEnemiesForRender.map((enemy) => (
            <StageUnitSprite
              key={enemy.id}
              unit={enemy}
              isSelected={enemy.id === selectedEnemyId}
              isHit={hitSide === 'RIGHT' && enemy.hp > 0}
              onClick={() => enemy.hp > 0 && setSelectedEnemyId(enemy.id)}
            />
          ))}
        </div>
      </main>

      {/* 底部卡牌手牌区 */}
      <footer className="relative z-20 pb-14 pt-2 px-6 flex flex-col items-center">
        {snap.result !== 'ONGOING' ? (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-stone-950/95 border-2 border-amber-600/70 px-10 py-6 rounded-2xl text-center space-y-4 shadow-2xl"
          >
            <h2 className={`text-2xl font-bold ${snap.result === 'VICTORY' ? 'text-amber-400' : 'text-red-400'}`}>
              {snap.result === 'VICTORY'
                ? `${encounterTitle} · ${locale === 'zh' ? '荣耀得胜！' : 'Victory!'}`
                : locale === 'zh'
                ? '远征小队全军覆没'
                : 'Expedition Fallen'}
            </h2>
            {snap.result === 'VICTORY' ? (
              <button
                onClick={() => {
                  combatAudio.playHolyFire();
                  onVictory(snap.party, snap.equippedSupplies, snap.metrics);
                }}
                className="inline-flex items-center gap-2 px-7 py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm rounded-full shadow-lg transition cursor-pointer"
              >
                <Trophy className="w-4 h-4" /> {t.relicDraftTag}
              </button>
            ) : (
              <button
                onClick={onDefeatRestart}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-500 text-stone-950 font-bold text-sm rounded-full shadow-lg transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> {t.returnSanctuary}
              </button>
            )}
          </motion.div>
        ) : (
          <div className="max-w-5xl w-full flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-3 px-2">
              <div className="flex items-center gap-2.5">
                <span className="px-2 py-0.5 rounded bg-amber-950 border border-amber-700/60 text-amber-300 text-xs font-bold">
                  {activeHero.position}{t.slotBadge}
                </span>
                <span className="text-amber-400 font-bold text-base">
                  {getCombatantDisplay(activeHero, locale).name}
                </span>
                <span className="text-xs text-stone-400">
                  {getCombatantDisplay(activeHero, locale).title}
                </span>
                {activeHero.afflictionName && (
                  <span
                    className={`px-2 py-0.5 text-xs rounded-full ${
                      activeHero.state === 'VIRTUOUS'
                        ? 'bg-amber-900/70 text-amber-300 border border-amber-500'
                        : 'bg-red-950 text-red-400 border border-red-700'
                    }`}
                  >
                    {activeHero.afflictionName}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  disabled={(!snap.canReposition && !snap.freeRepositionAvailable) || activeHero.position <= 1}
                  onClick={handleReposition}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-900 hover:bg-stone-800 disabled:opacity-35 border border-stone-700 text-stone-300 text-xs rounded-full transition cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5 text-sky-400" />
                  <span>
                    {t.reposition}（
                    {snap.freeRepositionAvailable
                      ? locale === 'zh'
                        ? '立石免费'
                        : 'Stone Free'
                      : snap.canReposition
                      ? t.available
                      : t.used}
                    ）
                  </span>
                </button>

                <button
                  onClick={handleEndTurn}
                  className={`inline-flex items-center gap-1.5 px-6 py-2 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-stone-950 font-bold text-xs rounded-full shadow-lg transition cursor-pointer ${
                    allHeroesActed ? 'ring-2 ring-amber-300 animate-pulse' : ''
                  }`}
                >
                  {t.endTurn} <span className="text-[10px] opacity-75">[Space]</span> <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {pendingAllySkill && (
              <div className="mb-6 px-4 py-1.5 rounded-full bg-sky-950/90 border border-sky-400/80 text-sky-200 text-xs font-bold shadow-lg flex items-center gap-2">
                <span className="animate-pulse">
                  ✨ {t.allySelectPrompt}【{pendingAllySkill.name}】
                </span>
                <button
                  type="button"
                  onClick={() => setPendingAllySkill(null)}
                  className="px-2 py-0.5 rounded-full bg-sky-900/80 hover:bg-sky-800 text-[10px] text-sky-100 border border-sky-500/50 cursor-pointer"
                >
                  {locale === 'zh' ? '取消' : 'Cancel'}
                </button>
              </div>
            )}

            <div className="flex items-center justify-center gap-4">
              {activeHero.skills.map((sk, index) => {
                const hasActed = snap.actedHeroIds.includes(activeHero.id);
                const isPosValid = sk.validPositions.includes(activeHero.position);
                const isTargetValid =
                  sk.targetType !== 'ENEMY_SINGLE' ||
                  !sk.targetPositions ||
                  (activeTarget && sk.targetPositions.includes(activeTarget.position));
                const canAfford = !hasActed && snap.faith >= sk.faithCost && activeHero.hp > 0 && isPosValid && isTargetValid;

                const isHovered = hoveredCardId === sk.id;
                const isPendingAllyTarget = pendingAllySkill?.id === sk.id;
                const baseRotate = (index - (activeHero.skills.length - 1) / 2) * 3;

                let disabledReason = '';
                if (hasActed) disabledReason = t.actedThisTurn;
                else if (!isPosValid) disabledReason = locale === 'zh' ? `需站在 ${sk.validPositions.join('/')} 号位` : `Requires Pos ${sk.validPositions.join('/')}`;
                else if (!isTargetValid) disabledReason = locale === 'zh' ? `目标需在敌方 ${sk.targetPositions?.join('/')} 号位` : `Target Pos ${sk.targetPositions?.join('/')}`;
                else if (snap.faith < sk.faithCost) disabledReason = locale === 'zh' ? '信力不足' : 'Low Faith';

                const skText = getSkillText(sk, locale);
                return (
                  <motion.button
                    key={sk.id}
                    disabled={!canAfford}
                    onMouseEnter={() => setHoveredCardId(sk.id)}
                    onMouseLeave={() => setHoveredCardId(null)}
                    onClick={() => handleUseSkill(sk)}
                    animate={{
                      y: (isHovered || isPendingAllyTarget) && canAfford ? -18 : 0,
                      rotate: (isHovered || isPendingAllyTarget) && canAfford ? 0 : baseRotate,
                      scale: (isHovered || isPendingAllyTarget) && canAfford ? 1.05 : 1,
                    }}
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    className={`w-64 h-40 rounded-xl p-4 text-left flex flex-col justify-between border-2 transition-colors shadow-2xl ${
                      canAfford
                        ? isPendingAllyTarget
                          ? 'bg-gradient-to-b from-[#162936] to-[#0b151d] border-sky-400 cursor-pointer'
                          : sk.level > 0
                          ? 'bg-gradient-to-b from-[#2f2314] to-[#17110a] border-amber-400 cursor-pointer'
                          : 'bg-gradient-to-b from-[#261e17] to-[#14100c] border-amber-700/70 hover:border-amber-400 cursor-pointer'
                        : 'bg-stone-950/75 border-stone-800 opacity-45 cursor-not-allowed'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5 border-b border-amber-900/40 pb-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <SkillEmblem skill={sk} className="w-6 h-6 shrink-0" />
                          <span className={`font-bold text-sm truncate ${sk.level > 0 ? 'text-amber-300' : 'text-amber-100'}`}>
                            <span className="text-[10px] text-stone-400 mr-1">[{index + 1}]</span>
                            {skText.name}
                          </span>
                        </div>
                        <span className="w-6 h-6 shrink-0 rounded-full bg-orange-950 border border-orange-500/60 text-orange-300 text-xs font-bold flex items-center justify-center">
                          {sk.faithCost}
                        </span>
                      </div>
                      <p className="text-xs text-stone-300 mt-2 leading-relaxed">{skText.description}</p>
                    </div>

                    <div className="text-[10px] uppercase tracking-wider text-right">
                      {disabledReason ? (
                        <span className="text-red-400 font-bold">[{disabledReason}]</span>
                      ) : isPendingAllyTarget ? (
                        <span className="text-sky-300 font-bold">
                          {locale === 'zh' ? '点击队友释放 / 再次点击取消' : 'Click Ally / Again to Cancel'}
                        </span>
                      ) : sk.targetType === 'ALLY_SINGLE' ? (
                        <span className="text-sky-400/90">
                          {locale === 'zh' ? '点击选择队友' : 'Select Ally'}
                        </span>
                      ) : (
                        <span className="text-amber-500/80">
                          {locale === 'zh' ? '点击释放' : 'Cast'}
                        </span>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}
      </footer>
    </motion.div>
  );
}

function StageUnitSprite({
  unit,
  isSelected,
  hasActed = false,
  isActing = false,
  isHit = false,
  isAllyTargetable = false,
  onClick,
}: {
  unit: Combatant;
  isSelected: boolean;
  hasActed?: boolean;
  isActing?: boolean;
  isHit?: boolean;
  isAllyTargetable?: boolean;
  onClick: () => void;
}) {
  const { t, locale } = useGlobalLocale();
  const isDead = unit.hp <= 0;
  const shield = unit.statuses.filter((s) => s.type === 'SHIELD').reduce((sum, s) => sum + s.stacks, 0);
  const burn = unit.statuses.filter((s) => s.type === 'BURN').reduce((sum, s) => sum + s.stacks, 0);
  const poison = unit.statuses.filter((s) => s.type === 'POISON').reduce((sum, s) => sum + s.stacks, 0);
  const blessing = unit.statuses.filter((s) => s.type === 'BLESSING').reduce((sum, s) => sum + s.stacks, 0);
  const stun = unit.statuses.filter((s) => s.type === 'STUN').reduce((sum, s) => sum + s.stacks, 0);

  return (
    <motion.div
      layout
      onClick={onClick}
      animate={
        isDead
          ? { opacity: 0.2, y: 12, x: 0 }
          : {
              x: isActing ? (unit.isPlayer ? 24 : -24) : isHit ? (unit.isPlayer ? -8 : 8) : 0,
              y: [0, -4, 0],
              scale: isSelected ? 1.06 : 1,
            }
      }
      transition={{
        layout: { type: 'spring', stiffness: 280, damping: 25 },
        x: { duration: 0.18 },
        y: { repeat: Infinity, duration: 2.6 + unit.position * 0.3, ease: 'easeInOut' },
        scale: { duration: 0.2 },
      }}
      className={`relative flex flex-col items-center cursor-pointer group ${isDead ? 'pointer-events-none grayscale' : ''} ${
        isHit ? 'brightness-150' : ''
      }`}
    >
      <div className="mb-1 flex items-center gap-1">
        <span className="px-2 py-0.2 rounded bg-stone-950/90 border border-stone-700 text-[10px] text-stone-400 font-bold">
          {unit.position}{t.slotBadge}
        </span>
        {unit.isPlayer && !isDead && (
          <span
            className={`px-1.5 py-0.2 rounded text-[9px] font-bold border ${
              hasActed
                ? 'bg-stone-900/90 border-stone-700 text-stone-500'
                : 'bg-emerald-950/80 border-emerald-600/70 text-emerald-300'
            }`}
          >
            {hasActed ? (locale === 'zh' ? '✓已动' : '✓') : locale === 'zh' ? '⚡待命' : '⚡'}
          </span>
        )}
      </div>

      {!unit.isPlayer && !isDead && unit.nextIntent && (
        <div
          title={unit.nextIntent.name}
          className={`mb-1.5 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg animate-bounce ${
            unit.nextIntent.type === 'GUARD_BUFF'
              ? 'bg-sky-950/90 border border-sky-500/70 text-sky-200'
              : 'bg-red-950/90 border border-red-500/70 text-red-200'
          }`}
        >
          {unit.nextIntent.type === 'STRESS_ATTACK' ? (
            <Eye className="w-3.5 h-3.5 text-purple-400" />
          ) : unit.nextIntent.type === 'GUARD_BUFF' ? (
            <Shield className="w-3.5 h-3.5 text-sky-400" />
          ) : (
            <Swords className="w-3.5 h-3.5 text-red-400" />
          )}
          <span>{unit.nextIntent.value}</span>
        </div>
      )}

      <div className="flex gap-1 mb-1 min-h-[18px]">
        {shield > 0 && (
          <span className="px-1.5 py-0.2 text-[10px] rounded-full bg-sky-950 border border-sky-500 text-sky-300 flex items-center gap-0.5">
            <Shield className="w-2.5 h-2.5" /> {shield}
          </span>
        )}
        {blessing > 0 && (
          <span
            title={`祝福 x${blessing}：技能伤害/治疗/护盾 +${blessing * 15}%`}
            className="px-1.5 py-0.2 text-[10px] rounded-full bg-amber-950 border border-amber-400 text-amber-200 flex items-center gap-0.5"
          >
            ✨{blessing}
          </span>
        )}
        {burn > 0 && (
          <span className="px-1.5 py-0.2 text-[10px] rounded-full bg-orange-950 border border-orange-500 text-orange-300">
            🔥{burn}
          </span>
        )}
        {poison > 0 && (
          <span className="px-1.5 py-0.2 text-[10px] rounded-full bg-emerald-950 border border-emerald-500 text-emerald-300">
            ☠️{poison}
          </span>
        )}
        {stun > 0 && (
          <span className="px-1.5 py-0.2 text-[10px] rounded-full bg-yellow-950 border border-yellow-500 text-yellow-300">
            💫{stun}
          </span>
        )}
      </div>

      <div className="relative">
        <UnitArtwork id={unit.id} isPlayer={unit.isPlayer} />
        <div
          className={`mx-auto -mt-3 w-20 h-4 rounded-full blur-[1px] transition-all ${
            isAllyTargetable
              ? 'bg-sky-400/80 shadow-[0_0_20px_#38bdf8] animate-pulse'
              : isSelected
              ? unit.isPlayer
                ? 'bg-amber-400/70 shadow-[0_0_18px_#fbbf24]'
                : 'bg-red-500/80 shadow-[0_0_18px_#ef4444]'
              : 'bg-black/60 group-hover:bg-stone-600/50'
          }`}
        />
      </div>

      <div className="mt-2 w-24 text-center space-y-1">
        <div className={`text-xs font-bold truncate ${isSelected ? 'text-amber-300' : 'text-stone-300'}`}>
          {getCombatantDisplay(unit, locale).name}
        </div>
        <div className="w-full h-1.5 bg-stone-900 rounded-full overflow-hidden border border-stone-800">
          <div
            className="h-full bg-gradient-to-r from-red-700 to-red-500 transition-all duration-300"
            style={{ width: `${(unit.hp / unit.maxHp) * 100}%` }}
          />
        </div>
        {unit.isPlayer && (
          <div className="w-full h-1 bg-stone-900 rounded-full overflow-hidden">
            <div
              className="h-full bg-purple-500 transition-all duration-300"
              style={{ width: `${unit.stress}%` }}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}
