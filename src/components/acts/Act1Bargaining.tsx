'use client';

import React from 'react';
import { useGameStore } from '@/store/useGameStore';
import { BARGAINING_DECK } from '@/game/data/bargainingCards';
import { Scale, Flame, Sparkles, ArrowRight, RotateCcw } from 'lucide-react';

export default function Act1Bargaining() {
  const { act1, playBargainingCard, endBargainingTurn, proceedToAct2, resetToAct1 } = useGameStore();

  return (
    <div className="w-full max-w-2xl space-y-6">
      {/* 顶部博弈天平面板 */}
      <header className="border border-stone-800 bg-stone-900/90 p-5 rounded-lg shadow-xl space-y-4">
        <div className="flex justify-between items-center text-xs text-stone-400">
          <span className="text-amber-400 font-bold tracking-wider">第一幕：星辰之赌 · 索多玛门前</span>
          <span>代求轮次：{act1.turn} / {act1.maxTurns}</span>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="p-3 rounded bg-stone-950 border border-stone-800">
            <div className="text-xs text-stone-400 flex items-center justify-center gap-1 mb-1">
              <Scale className="w-3.5 h-3.5 text-amber-400" /> 赦免义人门槛
            </div>
            <div className="text-2xl font-bold text-amber-300">{act1.righteousThreshold} 人</div>
            <div className="text-[11px] text-stone-500 mt-0.5">目标：压低至 ≤ 10 人</div>
          </div>

          <div className={`p-3 rounded bg-stone-950 border ${act1.divineWrath >= 75 ? 'border-red-500/70' : 'border-stone-800'}`}>
            <div className="text-xs text-stone-400 flex items-center justify-center gap-1 mb-1">
              <Flame className="w-3.5 h-3.5 text-orange-500" /> 神圣威严
            </div>
            <div className={`text-2xl font-bold ${act1.divineWrath >= 75 ? 'text-red-400' : 'text-orange-300'}`}>
              {act1.divineWrath}%
            </div>
            <div className="text-[11px] text-stone-500 mt-0.5">达到 100% 谈判破裂</div>
          </div>

          <div className="p-3 rounded bg-stone-950 border border-stone-800">
            <div className="text-xs text-stone-400 flex items-center justify-center gap-1 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" /> 尘埃行动力
            </div>
            <div className="text-2xl font-bold text-sky-300">{act1.dustPoints} / 3</div>
            <div className="text-[11px] text-stone-500 mt-0.5">每轮恢复</div>
          </div>
        </div>
      </header>

      {/* 中央对白反馈区 */}
      <div className="p-4 rounded-lg border border-amber-900/50 bg-amber-950/20 text-amber-200/95 text-sm leading-relaxed min-h-[84px] flex items-center">
        {act1.log}
      </div>

      {/* 手牌操作区 或 跨世代传承按钮 */}
      {act1.isFinished ? (
        <div className="border border-stone-700 bg-stone-900 p-6 rounded-lg text-center space-y-4">
          <p className="text-stone-300 text-sm">
            幔利橡树下的辩论已化作星辰间的古老契约。你的抉择将跨越四百年的时空，影响后代出埃及的命运。
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={resetToAct1}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-stone-700 hover:bg-stone-800 text-stone-300 text-sm rounded transition"
            >
              <RotateCcw className="w-4 h-4" /> 重演第一幕
            </button>
            <button
              onClick={proceedToAct2}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-sm rounded shadow-lg transition"
            >
              跨越四百年：进入第二幕《旷野回响》 <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BARGAINING_DECK.map((card) => {
              const canPlay = act1.dustPoints >= card.dustCost;
              return (
                <button
                  key={card.id}
                  disabled={!canPlay}
                  onClick={() => playBargainingCard(card)}
                  className={`text-left p-4 rounded-lg border transition flex flex-col justify-between space-y-2 ${
                    canPlay
                      ? 'border-stone-700 bg-stone-900 hover:border-amber-500 hover:bg-stone-800/80'
                      : 'border-stone-800/50 bg-stone-950/40 opacity-40 cursor-not-allowed'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-stone-100 text-sm">{card.title}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800/50">
                        消耗 {card.dustCost} 尘埃
                      </span>
                    </div>
                    <p className="text-xs text-amber-300/80 italic mt-1">{card.scriptureQuote}</p>
                    <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">{card.description}</p>
                  </div>
                  <div className="pt-2 border-t border-stone-800/80 flex gap-3 text-[11px]">
                    {card.thresholdDrop > 0 && (
                      <span className="text-emerald-400">门槛 -{card.thresholdDrop}人</span>
                    )}
                    <span className={card.wrathDelta > 0 ? 'text-red-400' : 'text-sky-400'}>
                      威严 {card.wrathDelta > 0 ? `+${card.wrathDelta}%` : `${card.wrathDelta}%`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              onClick={endBargainingTurn}
              className="px-6 py-2.5 bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-200 text-sm font-medium rounded transition"
            >
              结束本轮代求（进入第 {act1.turn + 1} 轮）
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
