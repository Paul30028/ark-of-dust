'use client';

import React, { useEffect, useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { isChoiceAvailable } from '@/game/engine/eventSelector';
import Act1Bargaining from '@/components/acts/Act1Bargaining';
import { Flame, Wheat, Sparkles, Users, Compass, RotateCcw, HandHeart, ShieldAlert } from 'lucide-react';

export default function GameMainPage() {
  const [mounted, setMounted] = useState(false);
  const {
    currentAct,
    day,
    distanceTraveled,
    stats,
    relics,
    historyFlags,
    currentEvent,
    lastOutcome,
    gameOverReason,
    isVictory,
    resetToAct1,
    proceedToAct2,
    advanceDay,
    makeChoice,
    distributeExtraManna,
    invokeMiracle,
  } = useGameStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // 渲染第一幕《星辰之赌》
  if (currentAct === 'ACT_1_STARS') {
    return (
      <main className="min-h-screen bg-stone-950 text-stone-200 flex flex-col items-center justify-center p-6 font-serif selection:bg-amber-900">
        <Act1Bargaining />
      </main>
    );
  }

  // 渲染第二幕《旷野回响》
  const isSabbathEve = day % 6 === 0;

  return (
    <main className="min-h-screen bg-stone-950 text-stone-200 flex flex-col items-center justify-between p-6 font-serif selection:bg-amber-900">
      <header className="w-full max-w-2xl border border-stone-800 bg-stone-900/80 p-4 rounded-lg shadow-xl space-y-3">
        <div className="flex items-center justify-between text-xs text-stone-400">
          <span className="flex items-center gap-1.5 text-amber-400 font-bold">
            <Compass className="w-4 h-4" /> 第二幕：旷野第 {day} 日 {isSabbathEve && '（安息日前夜：可留存吗哪）'}
          </span>
          <div className="flex items-center gap-3">
            <span>距离应许之地：{distanceTraveled}%</span>
            <button onClick={resetToAct1} className="text-stone-500 hover:text-stone-300 underline">
              返回第一幕
            </button>
          </div>
        </div>

        <div className="w-full h-1.5 bg-stone-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-amber-500 transition-all duration-500"
            style={{ width: `${distanceTraveled}%` }}
          />
        </div>

        <div className="grid grid-cols-4 gap-3 text-center">
          <StatBox icon={<Wheat className="w-4 h-4 text-amber-600" />} label="存粮" value={stats.food} warn={stats.food <= 15} />
          <StatBox icon={<Sparkles className="w-4 h-4 text-sky-400" />} label="今日吗哪" value={stats.manna} warn={stats.manna > 5 && !isSabbathEve} />
          <StatBox icon={<Users className="w-4 h-4 text-emerald-400" />} label="民心" value={stats.morale} warn={stats.morale <= 20 || (stats.morale >= 90 && stats.faith < 35)} />
          <StatBox icon={<Flame className="w-4 h-4 text-orange-400" />} label="立约之光" value={stats.faith} warn={stats.faith <= 20} />
        </div>

        {relics.length > 0 && (
          <div className="pt-2 border-t border-stone-800/80 flex flex-wrap gap-2 items-center">
            <span className="text-xs text-stone-500 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-500" /> 约柜圣物：
            </span>
            {relics.map((relic) => (
              <span
                key={relic.id}
                title={`${relic.description}（${relic.effectText}）`}
                className="px-2 py-0.5 text-xs bg-amber-950/60 border border-amber-700/50 text-amber-300 rounded cursor-help"
              >
                {relic.name}
              </span>
            ))}
          </div>
        )}
      </header>

      <section className="w-full max-w-2xl my-6 flex-1 flex flex-col justify-center">
        {lastOutcome && (
          <div className="mb-4 p-3.5 rounded border border-amber-900/50 bg-amber-950/20 text-amber-200/90 text-sm leading-relaxed">
            {lastOutcome}
          </div>
        )}

        {gameOverReason ? (
          <div className="border border-stone-700 bg-stone-900 p-8 rounded-lg text-center space-y-5">
            <h2 className={`text-2xl font-bold ${isVictory ? 'text-amber-400' : 'text-red-400'}`}>
              {isVictory ? '应许达成' : '立约中断'}
            </h2>
            <p className="text-stone-300 leading-relaxed">{gameOverReason}</p>
            {historyFlags.length > 0 && (
              <div className="pt-3 border-t border-stone-800">
                <p className="text-xs text-stone-500 mb-2">刻入古卷的跨世代因果印记：</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {historyFlags.map((flag) => (
                    <span key={flag} className="px-2.5 py-1 text-xs bg-stone-800 text-amber-300 rounded border border-amber-800/40">
                      {flag}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className="flex justify-center gap-3">
              <button
                onClick={proceedToAct2}
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-stone-600 hover:bg-stone-800 text-stone-200 text-sm rounded transition"
              >
                重走旷野
              </button>
              <button
                onClick={resetToAct1}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-sm rounded transition"
              >
                <RotateCcw className="w-4 h-4" /> 从第一幕重新开启世代
              </button>
            </div>
          </div>
        ) : currentEvent ? (
          <div className="border border-stone-700 bg-stone-900 p-6 rounded-lg shadow-2xl space-y-5">
            <div className="border-b border-stone-800 pb-3">
              <span className="text-xs tracking-widest text-stone-500 uppercase">旷野遭遇</span>
              <h1 className="text-xl font-bold text-stone-100 mt-1">{currentEvent.title}</h1>
            </div>
            <p className="text-stone-300 leading-relaxed text-base">{currentEvent.description}</p>

            <div className="space-y-2.5 pt-2">
              {currentEvent.choices.map((choice) => {
                const check = isChoiceAvailable(choice.condition, stats, historyFlags);
                return (
                  <button
                    key={choice.id}
                    disabled={!check.available}
                    onClick={() => makeChoice(choice)}
                    className={`w-full text-left p-3.5 rounded border transition flex items-center justify-between ${
                      check.available
                        ? 'border-stone-700 bg-stone-800/60 hover:border-amber-500 hover:bg-stone-800 text-stone-100'
                        : 'border-stone-800/60 bg-stone-950/50 text-stone-600 cursor-not-allowed'
                    }`}
                  >
                    <span className="text-sm font-medium">{choice.text}</span>
                    {!check.available && (
                      <span className="text-xs text-red-400/80 ml-2 shrink-0">[{check.reason}]</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="border border-stone-800 bg-stone-900/50 p-6 rounded-lg text-center space-y-4">
            <p className="text-stone-400 text-sm">今日的纷争暂告一段落。夜幕降临，火柱在营地中央升起。</p>
            <button
              onClick={advanceDay}
              className="px-8 py-3 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded shadow-lg transition"
            >
              拔营前行（进入第 {day + 1} 日）
            </button>
          </div>
        )}
      </section>

      {!gameOverReason && (
        <footer className="w-full max-w-2xl border-t border-stone-800 pt-4 flex flex-wrap gap-3 justify-between items-center text-xs">
          <button
            onClick={distributeExtraManna}
            disabled={stats.manna <= 5}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded border border-sky-800/60 bg-sky-950/30 text-sky-300 hover:bg-sky-900/40 disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            <HandHeart className="w-4 h-4" />
            分发多余吗哪（消耗 {Math.max(0, stats.manna - 5)} 份换民心，防隔夜腐烂）
          </button>

          <button
            onClick={() => invokeMiracle('STRIKE_ROCK')}
            disabled={stats.faith < 25}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded border border-orange-800/60 bg-orange-950/30 text-orange-300 hover:bg-orange-900/40 disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            <Flame className="w-4 h-4" />
            神迹：击打磐石（消耗 25 立约之光 → +22 存粮）
          </button>
        </footer>
      )}
    </main>
  );
}

function StatBox({ icon, label, value, warn }: { icon: React.ReactNode; label: string; value: number; warn?: boolean }) {
  return (
    <div className={`p-2 rounded border ${warn ? 'border-red-500/60 bg-red-950/20' : 'border-stone-800 bg-stone-950/60'}`}>
      <div className="flex items-center justify-center gap-1 text-xs text-stone-400 mb-1">
        {icon}
        <span>{label}</span>
      </div>
      <div className={`text-lg font-bold ${warn ? 'text-red-400' : 'text-stone-100'}`}>{value}</div>
    </div>
  );
}
