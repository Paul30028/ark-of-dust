'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CombatEngine, CombatSnapshot } from '@/game/combat/CombatEngine';
import { Combatant, Skill, RelicDefinition } from '@/game/combat/types';
import { UnitArtwork } from './UnitArtwork';
import { combatAudio } from '@/game/audio/CombatAudio';
import {
  Shield,
  Flame,
  Skull,
  Sparkles,
  Swords,
  RotateCcw,
  Eye,
  ScrollText,
  ChevronRight,
  Trophy,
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
  initialParty: Combatant[];
  initialEnemies: Combatant[];
  equippedRelics: RelicDefinition[];
  onVictory: (survivingParty: Combatant[]) => void;
  onDefeatRestart: () => void;
}

export default function TacticalCombatStage({
  encounterTitle,
  initialParty,
  initialEnemies,
  equippedRelics,
  onVictory,
  onDefeatRestart,
}: TacticalCombatStageProps) {
  const engineRef = useRef<CombatEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new CombatEngine(initialParty, initialEnemies, equippedRelics);
  }

  const [snap, setSnap] = useState<CombatSnapshot>(engineRef.current.state);
  const firstAliveHero = snap.party.find((p) => p.hp > 0)?.id || snap.party[0].id;
  const firstAliveEnemy = snap.enemies.find((e) => e.hp > 0)?.id || snap.enemies[0].id;

  const [selectedHeroId, setSelectedHeroId] = useState<string>(firstAliveHero);
  const [selectedEnemyId, setSelectedEnemyId] = useState<string>(firstAliveEnemy);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [showLogDrawer, setShowLogDrawer] = useState<boolean>(false);

  const [shake, setShake] = useState<boolean>(false);
  const [vfx, setVfx] = useState<VisualEffect | null>(null);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

  const triggerJuice = (
    vfxType: VisualEffect['type'],
    side: 'LEFT' | 'RIGHT',
    label: string,
    color: string
  ) => {
    setShake(true);
    setTimeout(() => setShake(false), 320);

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

  const handleUseSkill = (skill: Skill) => {
    if (!engineRef.current) return;

    if (skill.applyStatus?.type === 'BURN' || skill.id === 'SK_BLINDING_GLORY') {
      combatAudio.playHolyFire();
      triggerJuice('FIRE_PILLAR', 'RIGHT', `🔥 ${skill.name}!`, 'text-amber-300');
    } else if (skill.targetType === 'ALLY_ALL' || skill.targetType === 'SELF') {
      combatAudio.playShieldBlessing();
      triggerJuice('SHIELD_WAVE', 'LEFT', `✨ 圣约庇佑`, 'text-sky-300');
    } else {
      combatAudio.playSlash();
      triggerJuice('HOLY_SLASH', 'RIGHT', `⚔️ 斩击!`, 'text-red-400');
    }

    const next = engineRef.current.executePlayerSkill(selectedHeroId, skill, selectedEnemyId);
    setSnap({ ...next });

    const currentTarget = next.enemies.find((e) => e.id === selectedEnemyId);
    if (!currentTarget || currentTarget.hp <= 0) {
      const nextAlive = next.enemies.find((e) => e.hp > 0);
      if (nextAlive) setSelectedEnemyId(nextAlive.id);
    }
  };

  const handleEndTurn = () => {
    if (!engineRef.current) return;
    combatAudio.playEnemyImpact();
    triggerJuice('HOLY_SLASH', 'LEFT', '敌军反扑！', 'text-purple-400');
    const next = engineRef.current.endPlayerTurn();
    setSnap({ ...next });

    const currentHero = next.party.find((p) => p.id === selectedHeroId);
    if (!currentHero || currentHero.hp <= 0) {
      const nextAliveHero = next.party.find((p) => p.hp > 0);
      if (nextAliveHero) setSelectedHeroId(nextAliveHero.id);
    }
  };

  const activeHero = snap.party.find((p) => p.id === selectedHeroId) || snap.party[0];

  return (
    <motion.div
      animate={shake ? { x: [-8, 8, -5, 5, 0], y: [3, -3, 2, -2, 0] } : {}}
      transition={{ duration: 0.3 }}
      className="relative w-screen h-screen overflow-hidden bg-[#0c0907] text-stone-200 font-serif select-none flex flex-col justify-between"
    >
      {/* 史诗荒野背景 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(180, 83, 9, 0.22) 0%, rgba(28, 25, 23, 0.85) 55%, #090706 100%)',
        }}
      />
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        className="absolute bottom-24 left-0 w-full h-64 opacity-25 pointer-events-none"
      >
        <path
          fill="#292524"
          d="M0,224L120,192C240,160,480,96,720,112C960,128,1200,224,1320,272L1440,320L1440,320L0,320Z"
        />
      </svg>
      <div className="absolute bottom-0 inset-x-0 h-56 bg-gradient-to-t from-black via-stone-950/95 to-transparent pointer-events-none" />

      {/* 顶部极简石板 HUD */}
      <header className="relative z-20 px-6 pt-4 flex items-center justify-between">
        <div className="flex items-center gap-4 bg-stone-950/80 backdrop-blur-md border border-amber-900/50 px-5 py-2.5 rounded-full shadow-2xl">
          <span className="text-xs font-bold tracking-widest text-amber-400">
            第 {snap.turn} 回合 · {encounterTitle}
          </span>
          <div className="h-4 w-px bg-stone-800" />
          <div className="flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
            <span className="text-xs text-stone-400">约柜信力</span>
            <span className="text-base font-bold text-orange-300">{snap.faith}</span>
          </div>
        </div>

        {/* 约柜圣物浮雕槽 */}
        <div className="flex items-center gap-2.5">
          {snap.equippedRelics.map((relic) => (
            <div
              key={relic.id}
              className="group relative w-11 h-11 rounded-full bg-gradient-to-b from-amber-900/60 to-stone-950 border-2 border-amber-600/70 flex items-center justify-center shadow-[0_0_15px_rgba(217,119,6,0.3)] cursor-help hover:scale-110 transition"
            >
              <Sparkles className="w-5 h-5 text-amber-300" />
              <div className="hidden group-hover:block absolute top-full mt-3 w-72 p-3.5 rounded-xl bg-stone-950/95 border border-amber-500/70 text-xs text-stone-200 leading-relaxed shadow-2xl z-50">
                <div className="font-bold text-amber-400 text-sm mb-1">{relic.name}</div>
                {relic.description}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={() => setShowLogDrawer(!showLogDrawer)}
          className="flex items-center gap-1.5 bg-stone-950/80 border border-stone-800 hover:border-amber-600/60 px-4 py-2 rounded-full text-xs text-stone-300 transition cursor-pointer"
        >
          <ScrollText className="w-4 h-4 text-amber-400" />
          <span>战报卷轴 ({snap.logs.length})</span>
        </button>
      </header>

      <AnimatePresence>
        {showLogDrawer && (
          <motion.aside
            initial={{ x: 320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 320, opacity: 0 }}
            className="fixed top-20 right-6 w-80 max-h-96 overflow-y-auto bg-stone-950/95 border border-amber-900/50 rounded-xl p-4 z-40 shadow-2xl space-y-2 text-xs"
          >
            <div className="font-bold text-amber-400 border-b border-stone-800 pb-2">圣言与连锁实录</div>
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

      {/* 中央横版 2.5D 活体战阵舞台 */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-6 flex items-center justify-between">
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

        <div className="flex items-end gap-4">
          {[...snap.party].reverse().map((hero) => (
            <StageUnitSprite
              key={hero.id}
              unit={hero}
              isSelected={hero.id === selectedHeroId}
              onClick={() => hero.hp > 0 && setSelectedHeroId(hero.id)}
            />
          ))}
        </div>

        <div className="hidden md:flex flex-col items-center opacity-40">
          <Swords className="w-7 h-7 text-amber-600" />
        </div>

        <div className="flex items-end gap-5">
          {snap.enemies.map((enemy) => (
            <StageUnitSprite
              key={enemy.id}
              unit={enemy}
              isSelected={enemy.id === selectedEnemyId}
              onClick={() => enemy.hp > 0 && setSelectedEnemyId(enemy.id)}
            />
          ))}
        </div>
      </main>

      {/* 底部卡牌手牌区 或 战利品入口 */}
      <footer className="relative z-20 pb-5 pt-2 px-6 flex flex-col items-center">
        {snap.result !== 'ONGOING' ? (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-stone-950/95 border-2 border-amber-600/70 px-10 py-6 rounded-2xl text-center space-y-4 shadow-2xl"
          >
            <h2 className={`text-2xl font-bold ${snap.result === 'VICTORY' ? 'text-amber-400' : 'text-red-400'}`}>
              {snap.result === 'VICTORY' ? `${encounterTitle} · 荣耀得胜！` : '远征小队全军覆没'}
            </h2>
            <p className="text-xs text-stone-400">
              {snap.result === 'VICTORY'
                ? '约柜的荣光驱散了仇敌，从废墟中发掘出一批古老的立约圣物。'
                : '旷野的黄沙掩埋了折断的旌旗，唯有重启新的世代远征。'}
            </p>
            {snap.result === 'VICTORY' ? (
              <button
                onClick={() => {
                  combatAudio.playHolyFire();
                  onVictory(snap.party);
                }}
                className="inline-flex items-center gap-2 px-7 py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm rounded-full shadow-lg transition cursor-pointer"
              >
                <Trophy className="w-4 h-4" /> 开启约柜战利品（圣物三选一）
              </button>
            ) : (
              <button
                onClick={onDefeatRestart}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-500 text-stone-950 font-bold text-sm rounded-full shadow-lg transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> 重新开启远征
              </button>
            )}
          </motion.div>
        ) : (
          <div className="max-w-4xl w-full flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-3 px-2">
              <div className="flex items-center gap-2">
                <span className="text-amber-400 font-bold text-base">{activeHero.name}</span>
                <span className="text-xs text-stone-400">{activeHero.title}</span>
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

              <button
                onClick={handleEndTurn}
                className="inline-flex items-center gap-1.5 px-6 py-2 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-stone-950 font-bold text-xs rounded-full shadow-lg transition cursor-pointer"
              >
                结束回合 <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-5">
              {activeHero.skills.map((sk, index) => {
                const canAfford = snap.faith >= sk.faithCost && activeHero.hp > 0;
                const isHovered = hoveredCardId === sk.id;
                const baseRotate = index === 0 ? -3 : 3;

                return (
                  <motion.button
                    key={sk.id}
                    disabled={!canAfford}
                    onMouseEnter={() => setHoveredCardId(sk.id)}
                    onMouseLeave={() => setHoveredCardId(null)}
                    onClick={() => handleUseSkill(sk)}
                    animate={{
                      y: isHovered && canAfford ? -18 : 0,
                      rotate: isHovered && canAfford ? 0 : baseRotate,
                      scale: isHovered && canAfford ? 1.06 : 1,
                    }}
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    className={`w-64 h-40 rounded-xl p-4 text-left flex flex-col justify-between border-2 transition-colors shadow-2xl ${
                      canAfford
                        ? 'bg-gradient-to-b from-[#261e17] to-[#14100c] border-amber-700/70 hover:border-amber-400 cursor-pointer'
                        : 'bg-stone-950/70 border-stone-800 opacity-40 cursor-not-allowed'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-amber-900/40 pb-1.5">
                        <span className="font-bold text-sm text-amber-200">{sk.name}</span>
                        <span className="w-6 h-6 rounded-full bg-orange-950 border border-orange-500/60 text-orange-300 text-xs font-bold flex items-center justify-center">
                          {sk.faithCost}
                        </span>
                      </div>
                      <p className="text-xs text-stone-300 mt-2.5 leading-relaxed">{sk.description}</p>
                    </div>

                    <div className="text-[10px] text-amber-500/80 uppercase tracking-widest text-right">
                      {sk.targetType === 'ENEMY_SINGLE'
                        ? '点击释放 · 锁定单体'
                        : sk.targetType === 'ENEMY_ALL'
                        ? '点击释放 · 全体神罚'
                        : '点击释放 · 圣约祝福'}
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
  onClick,
}: {
  unit: Combatant;
  isSelected: boolean;
  onClick: () => void;
}) {
  const isDead = unit.hp <= 0;
  const shield = unit.statuses.find((s) => s.type === 'SHIELD')?.stacks || 0;
  const burn = unit.statuses.find((s) => s.type === 'BURN')?.stacks || 0;
  const poison = unit.statuses.find((s) => s.type === 'POISON')?.stacks || 0;

  return (
    <motion.div
      onClick={onClick}
      animate={
        isDead
          ? { opacity: 0.2, y: 12 }
          : {
              y: [0, -4, 0],
              scale: isSelected ? 1.06 : 1,
            }
      }
      transition={{
        y: { repeat: Infinity, duration: 2.6 + unit.position * 0.3, ease: 'easeInOut' },
        scale: { duration: 0.2 },
      }}
      className={`relative flex flex-col items-center cursor-pointer group ${isDead ? 'pointer-events-none grayscale' : ''}`}
    >
      {!unit.isPlayer && !isDead && unit.nextIntent && (
        <div
          title={unit.nextIntent.name}
          className="mb-1.5 px-2.5 py-1 rounded-full bg-red-950/90 border border-red-500/70 text-red-200 text-xs font-bold flex items-center gap-1 shadow-lg animate-bounce"
        >
          {unit.nextIntent.type === 'STRESS_ATTACK' ? (
            <Eye className="w-3.5 h-3.5 text-purple-400" />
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
      </div>

      <div className="relative">
        <UnitArtwork id={unit.id} isPlayer={unit.isPlayer} />
        <div
          className={`mx-auto -mt-3 w-20 h-4 rounded-full blur-[1px] transition-all ${
            isSelected
              ? unit.isPlayer
                ? 'bg-amber-400/70 shadow-[0_0_18px_#fbbf24]'
                : 'bg-red-500/80 shadow-[0_0_18px_#ef4444]'
              : 'bg-black/60 group-hover:bg-stone-600/50'
          }`}
        />
      </div>

      <div className="mt-2 w-24 text-center space-y-1">
        <div className={`text-xs font-bold truncate ${isSelected ? 'text-amber-300' : 'text-stone-300'}`}>
          {unit.name}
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
