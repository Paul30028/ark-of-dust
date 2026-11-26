'use client';

import React, { useState, useRef } from 'react';
import { CombatEngine, CombatSnapshot } from '@/game/combat/CombatEngine';
import { createInitialParty, createAnakGiantEncounter } from '@/game/combat/entities';
import { COVENANT_RELICS } from '@/game/combat/relics';
import { Combatant, Skill } from '@/game/combat/types';
import { Shield, Flame, Skull, Sparkles, Swords, Heart, RotateCcw, AlertTriangle } from 'lucide-react';

export default function TacticalCombatStage() {
  const engineRef = useRef<CombatEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new CombatEngine(
      createInitialParty(),
      createAnakGiantEncounter(),
      COVENANT_RELICS
    );
  }

  const [snap, setSnap] = useState<CombatSnapshot>(engineRef.current.state);
  const [selectedHeroId, setSelectedHeroId] = useState<string>('HERO_JOSHUA');
  const [selectedEnemyId, setSelectedEnemyId] = useState<string>('ENEMY_AMALEK_RAIDER');

  const resetBattle = () => {
    engineRef.current = new CombatEngine(
      createInitialParty(),
      createAnakGiantEncounter(),
      COVENANT_RELICS
    );
    setSnap({ ...engineRef.current.state });
    setSelectedHeroId('HERO_JOSHUA');
    setSelectedEnemyId('ENEMY_AMALEK_RAIDER');
  };

  const handleUseSkill = (skill: Skill) => {
    if (!engineRef.current) return;
    const next = engineRef.current.executePlayerSkill(selectedHeroId, skill, selectedEnemyId);
    setSnap({ ...next });
  };

  const handleEndTurn = () => {
    if (!engineRef.current) return;
    const next = engineRef.current.endPlayerTurn();
    setSnap({ ...next });
  };

  const activeHero = snap.party.find((p) => p.id === selectedHeroId) || snap.party[0];

  return (
    <div className="min-h-screen bg-[#0b0908] text-stone-200 font-serif flex flex-col justify-between p-5 select-none">
      {/* 顶部：约柜圣物架（构筑核心） + 全队共享“立约之光” */}
      <header className="max-w-6xl w-full mx-auto bg-stone-950/90 border border-amber-900/40 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="px-3 py-1 rounded bg-amber-950/80 border border-amber-600/50 text-amber-400 text-xs font-bold tracking-widest">
            第 {snap.turn} 回合 · 希伯仑隘口攻坚战
          </div>
          <div className="flex items-center gap-2 bg-stone-900 px-3.5 py-1.5 rounded-lg border border-orange-800/50">
            <Flame className="w-4 h-4 text-orange-400" />
            <span className="text-xs text-stone-400">约柜信力：</span>
            <span className="text-base font-bold text-orange-300">{snap.faith} / {snap.maxFaith}</span>
          </div>
        </div>

        {/* 装备中的约柜圣物（悬停查看连锁词条） */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-stone-500">已激活圣物词条：</span>
          {snap.equippedRelics.map((relic) => (
            <div
              key={relic.id}
              title={relic.description}
              className="group relative px-3 py-1 rounded-md bg-amber-950/50 border border-amber-700/60 text-amber-300 text-xs flex items-center gap-1.5 cursor-help hover:border-amber-400 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{relic.name}</span>
              {/* 悬停详细词条卡 */}
              <div className="hidden group-hover:block absolute top-full right-0 mt-2 w-72 p-3 rounded-lg bg-stone-900 border border-amber-500/60 text-stone-200 text-xs leading-relaxed shadow-2xl z-50">
                <div className="font-bold text-amber-400 mb-1">{relic.name}</div>
                {relic.description}
              </div>
            </div>
          ))}
        </div>
      </header>

      {/* 中央战场：左侧我方四维战阵 VS 右侧亚衲族巨人大阵 */}
      <main className="max-w-6xl w-full mx-auto my-6 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* 我方战阵（4 -> 3 -> 2 -> 1 前排在右，面向敌人） */}
        <div className="space-y-2">
          <div className="text-xs text-stone-500 uppercase tracking-widest flex justify-between px-1">
            <span>后排圣所 ←</span>
            <span>→ 前排锋线</span>
          </div>
          <div className="grid grid-cols-4 gap-2.5">
            {[...snap.party].reverse().map((hero) => (
              <UnitCard
                key={hero.id}
                unit={hero}
                isSelected={hero.id === selectedHeroId}
                onClick={() => hero.hp > 0 && setSelectedHeroId(hero.id)}
              />
            ))}
          </div>
        </div>

        {/* 敌方战阵（1 -> 2 -> 3 前排在左，面向我方） */}
        <div className="space-y-2">
          <div className="text-xs text-stone-500 uppercase tracking-widest flex justify-between px-1">
            <span>← 敌方前排（点击锁定集火目标）</span>
            <span>敌方后排 →</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {snap.enemies.map((enemy) => (
              <UnitCard
                key={enemy.id}
                unit={enemy}
                isSelected={enemy.id === selectedEnemyId}
                onClick={() => enemy.hp > 0 && setSelectedEnemyId(enemy.id)}
              />
            ))}
          </div>
        </div>
      </main>

      {/* 底部战术控制台：当前选中英雄的技能组 + 战斗连锁日志 */}
      <footer className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 技能指令面板 */}
        <div className="lg:col-span-2 bg-stone-950/90 border border-stone-800 rounded-xl p-4 flex flex-col justify-between space-y-4">
          {snap.result !== 'ONGOING' ? (
            <div className="flex items-center justify-between py-4 px-2">
              <div>
                <h3 className={`text-xl font-bold ${snap.result === 'VICTORY' ? 'text-amber-400' : 'text-red-400'}`}>
                  {snap.result === 'VICTORY' ? '希伯仑隘口已攻克！' : '远征小队全军覆没'}
                </h3>
                <p className="text-xs text-stone-400 mt-1">
                  商业原型验证：试试“迦勒【以身承毒】→ 触发【摩西的青铜蛇】反噬”或“祭司/约书亚叠加【灼烧】引爆【西奈火柱】”。
                </p>
              </div>
              <button
                onClick={resetBattle}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-sm rounded-lg transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> 重新演练本场战役
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-stone-800 pb-2.5">
                <div>
                  <span className="text-amber-400 font-bold text-base">{activeHero.name}</span>
                  <span className="text-xs text-stone-400 ml-2">{activeHero.title}</span>
                  {activeHero.afflictionName && (
                    <span className={`ml-2 px-2 py-0.5 text-xs rounded ${activeHero.state === 'VIRTUOUS' ? 'bg-amber-900/60 text-amber-300' : 'bg-red-950 text-red-400'}`}>
                      {activeHero.afflictionName}
                    </span>
                  )}
                </div>
                <button
                  onClick={handleEndTurn}
                  className="px-5 py-2 bg-stone-800 hover:bg-amber-600 hover:text-stone-950 border border-stone-600 text-stone-200 text-xs font-bold rounded-lg transition cursor-pointer"
                >
                  结束我方回合（结算敌军意图与圣物触发）
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeHero.skills.map((sk) => {
                  const canAfford = snap.faith >= sk.faithCost && activeHero.hp > 0;
                  return (
                    <button
                      key={sk.id}
                      disabled={!canAfford}
                      onClick={() => handleUseSkill(sk)}
                      className={`text-left p-3.5 rounded-lg border transition flex flex-col justify-between space-y-2 ${
                        canAfford
                          ? 'border-stone-700 bg-stone-900/90 hover:border-amber-500 hover:bg-stone-800 cursor-pointer'
                          : 'border-stone-800/50 bg-stone-950/40 opacity-40 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-sm text-stone-100">{sk.name}</span>
                        <span className="text-xs px-2 py-0.5 rounded bg-orange-950/80 border border-orange-800/50 text-orange-300">
                          {sk.faithCost > 0 ? `消耗 ${sk.faithCost} 信力` : '免费神术'}
                        </span>
                      </div>
                      <p className="text-xs text-stone-400 leading-relaxed">{sk.description}</p>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* 实时连锁战斗日志 */}
        <div className="bg-stone-950/90 border border-stone-800 rounded-xl p-4 h-48 overflow-y-auto space-y-2 text-xs">
          <div className="text-stone-500 font-bold uppercase tracking-wider mb-1">约柜圣言与连锁记录</div>
          {snap.logs.map((log) => (
            <div
              key={log.id}
              className={`leading-relaxed border-l-2 pl-2.5 py-0.5 ${
                log.type === 'SYNERGY'
                  ? 'border-amber-400 text-amber-300 font-medium'
                  : log.type === 'MIRACLE'
                  ? 'border-sky-400 text-sky-300 font-bold'
                  : log.type === 'CRISIS'
                  ? 'border-red-500 text-red-400'
                  : 'border-stone-700 text-stone-300'
              }`}
            >
              {log.text}
            </div>
          ))}
        </div>
      </footer>
    </div>
  );
}

function UnitCard({ unit, isSelected, onClick }: { unit: Combatant; isSelected: boolean; onClick: () => void }) {
  const isDead = unit.hp <= 0;
  const shield = unit.statuses.find((s) => s.type === 'SHIELD')?.stacks || 0;
  const burn = unit.statuses.find((s) => s.type === 'BURN')?.stacks || 0;
  const poison = unit.statuses.find((s) => s.type === 'POISON')?.stacks || 0;

  return (
    <div
      onClick={onClick}
      className={`p-3 rounded-xl border transition flex flex-col justify-between min-h-[210px] ${
        isDead
          ? 'border-stone-900 bg-stone-950/40 opacity-30 grayscale'
          : isSelected
          ? unit.isPlayer
            ? 'border-amber-400 bg-stone-900 shadow-[0_0_20px_rgba(245,158,11,0.2)] cursor-pointer'
            : 'border-red-500 bg-stone-900 shadow-[0_0_20px_rgba(239,68,68,0.25)] cursor-pointer'
          : 'border-stone-800 bg-stone-900/70 hover:border-stone-600 cursor-pointer'
      }`}
    >
      {/* 头部：站位与意图预告 */}
      <div>
        <div className="flex justify-between items-center text-[11px] text-stone-500 mb-1">
          <span>{unit.position}号位</span>
          {!unit.isPlayer && !isDead && unit.nextIntent && (
            <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-950/90 border border-red-700/60 text-red-300 font-bold">
              {unit.nextIntent.type === 'STRESS_ATTACK' ? <AlertTriangle className="w-3 h-3" /> : <Swords className="w-3 h-3" />}
              {unit.nextIntent.value}
            </span>
          )}
        </div>
        <div className="font-bold text-sm text-stone-100">{unit.name}</div>
        <div className="text-[11px] text-stone-400 truncate">{unit.title}</div>
      </div>

      {/* 异常状态与圣盾标签 */}
      <div className="flex flex-wrap gap-1 my-2">
        {shield > 0 && (
          <span className="px-1.5 py-0.5 text-[10px] rounded bg-sky-950 border border-sky-700 text-sky-300 flex items-center gap-0.5">
            <Shield className="w-2.5 h-2.5" /> {shield}
          </span>
        )}
        {burn > 0 && (
          <span className="px-1.5 py-0.5 text-[10px] rounded bg-orange-950 border border-orange-700 text-orange-300">
            灼烧 {burn}
          </span>
        )}
        {poison > 0 && (
          <span className="px-1.5 py-0.5 text-[10px] rounded bg-emerald-950 border border-emerald-700 text-emerald-300">
            中毒 {poison}
          </span>
        )}
      </div>

      {/* 底部双轨数值条：HP 生命 + 灵性压力 */}
      <div className="space-y-1.5 pt-2 border-t border-stone-800/80">
        <div>
          <div className="flex justify-between text-[11px] mb-0.5">
            <span className="text-stone-400 flex items-center gap-1"><Heart className="w-3 h-3 text-red-500" /> 生命</span>
            <span className="text-stone-200 font-bold">{unit.hp}/{unit.maxHp}</span>
          </div>
          <div className="w-full h-1.5 bg-stone-950 rounded-full overflow-hidden">
            <div className="h-full bg-red-600 transition-all" style={{ width: `${(unit.hp / unit.maxHp) * 100}%` }} />
          </div>
        </div>

        {unit.isPlayer && (
          <div>
            <div className="flex justify-between text-[11px] mb-0.5">
              <span className="text-stone-400 flex items-center gap-1"><Skull className="w-3 h-3 text-purple-400" /> 灵性压力</span>
              <span className={`font-bold ${unit.stress >= 75 ? 'text-purple-400' : 'text-stone-300'}`}>{unit.stress}%</span>
            </div>
            <div className="w-full h-1.5 bg-stone-950 rounded-full overflow-hidden">
              <div className="h-full bg-purple-500 transition-all" style={{ width: `${unit.stress}%` }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
