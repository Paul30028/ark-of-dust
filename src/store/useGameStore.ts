import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CoreStats, GameEvent, EventChoice, Relic, ActId } from '@/game/types/game';
import { pickNextEvent } from '@/game/engine/eventSelector';

interface GameState {
  day: number;
  distanceTraveled: number;
  currentAct: ActId;
  stats: CoreStats;
  relics: Relic[];
  historyFlags: string[];
  usedEventIds: string[];
  currentEvent: GameEvent | null;
  lastOutcome: string | null;
  gameOverReason: string | null;
  isVictory: boolean;

  startGame: () => void;
  advanceDay: () => void;
  makeChoice: (choice: EventChoice) => void;
  distributeExtraManna: () => void;
  invokeMiracle: (type: 'STRIKE_ROCK') => void;
}

const INITIAL_STATS: CoreStats = {
  food: 45,
  manna: 18,
  morale: 55,
  faith: 50,
};

const clamp = (val: number) => Math.max(0, Math.min(100, val));

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      day: 1,
      distanceTraveled: 0,
      currentAct: 'ACT_2_WILDERNESS',
      stats: { ...INITIAL_STATS },
      relics: [],
      historyFlags: [],
      usedEventIds: [],
      currentEvent: null,
      lastOutcome: '云柱升起，新的迁徙开始了。记住：不要留存今日的吗哪到明晨。',
      gameOverReason: null,
      isVictory: false,

      startGame: () => {
        const firstEvent = pickNextEvent([]);
        set({
          day: 1,
          distanceTraveled: 0,
          stats: { ...INITIAL_STATS },
          relics: [],
          historyFlags: [],
          usedEventIds: [firstEvent.id],
          currentEvent: firstEvent,
          lastOutcome: '云柱升起，新的迁徙开始了。记住：不要留存今日的吗哪到明晨。',
          gameOverReason: null,
          isVictory: false,
        });
      },

      distributeExtraManna: () => {
        const { stats } = get();
        if (stats.manna <= 5) return;
        const usable = stats.manna - 5;
        set({
          stats: {
            ...stats,
            manna: 5,
            morale: clamp(stats.morale + Math.floor(usable * 0.6)),
          },
          lastOutcome: `你将多余的 ${usable} 份今日吗哪全部分发给营地边缘的孤寡者，营地中响起了感恩的赞美。`,
        });
      },

      advanceDay: () => {
        const { stats, day, distanceTraveled, historyFlags, usedEventIds, relics } = get();

        if (distanceTraveled + 10 >= 100) {
          return set({
            distanceTraveled: 100,
            isVictory: true,
            gameOverReason: '约旦河的水在你们脚前停住，历经四十年的试炼，你们终于踏上了应许之地。',
          });
        }

        const isSabbathEve = day % 6 === 0;
        let moralePenalty = 0;
        if (stats.manna > 5 && !isSabbathEve) {
          moralePenalty = -12;
        }

        const hasBuddingRod = relics.some((r) => r.id === 'RELIC_BUDDING_ROD');
        const hasBronzeSerpent = relics.some((r) => r.id === 'RELIC_BRONZE_SERPENT');

        const foodDeficit = Math.max(0, 10 - Math.min(5, stats.manna));
        const mannaBonus = hasBuddingRod ? 4 : 0;
        const freshManna = isSabbathEve ? 0 : Math.floor(Math.random() * 8) + 14 + mannaBonus;

        const faithDecay = hasBronzeSerpent ? 2 : 3;

        const newFood = clamp(stats.food - foodDeficit);
        const newMorale = clamp(stats.morale + moralePenalty - 2);
        const newFaith = clamp(stats.faith - faithDecay);

        if (newFood <= 0 && freshManna <= 0) {
          return set({ gameOverReason: '粮草断绝，旷野的烈日吞噬了最后一批掉队者。' });
        }
        if (newMorale <= 0) {
          return set({ gameOverReason: '绝望演变为哗变，百姓用石头打死了首领，转身向埃及走去。' });
        }
        if (newMorale >= 100 && newFaith < 35) {
          return set({
            gameOverReason: '极度的安逸与低迷的信仰催生了偶像，百姓在营中铸造了金牛犊。',
            historyFlags: [...historyFlags, 'GOLDEN_CALF_FALL'],
          });
        }

        const nextEvent = pickNextEvent(usedEventIds);

        let systemLog = isSabbathEve
          ? '【安息日】今日天上不降吗哪，营地全族休整，静候云柱的指引。'
          : `第 ${day + 1} 日清晨，露水散去，地面上留下了 ${freshManna} 份新鲜的吗哪。`;

        if (moralePenalty < 0) {
          systemLog = `【腐烂警告】昨日留存的吗哪在夜里生虫发臭，恶臭引发了营地的恐慌（民心 -12）！` + systemLog;
        }

        set({
          day: day + 1,
          distanceTraveled: distanceTraveled + 10,
          stats: {
            food: newFood,
            manna: freshManna,
            morale: newMorale,
            faith: newFaith,
          },
          usedEventIds: [...usedEventIds, nextEvent.id],
          currentEvent: nextEvent,
          lastOutcome: systemLog,
        });
      },

      makeChoice: (choice) => {
        const { stats, historyFlags, relics } = get();
        const updatedRelics =
          choice.grantRelic && !relics.some((r) => r.id === choice.grantRelic!.id)
            ? [...relics, choice.grantRelic]
            : relics;

        set({
          stats: {
            food: clamp(stats.food + (choice.effects.food || 0)),
            manna: clamp(stats.manna + (choice.effects.manna || 0)),
            morale: clamp(stats.morale + (choice.effects.morale || 0)),
            faith: clamp(stats.faith + (choice.effects.faith || 0)),
          },
          relics: updatedRelics,
          historyFlags: choice.addFlags
            ? Array.from(new Set([...historyFlags, ...choice.addFlags]))
            : historyFlags,
          lastOutcome: choice.outcomeText,
          currentEvent: null,
        });
      },

      invokeMiracle: (type) => {
        const { stats } = get();
        if (type === 'STRIKE_ROCK' && stats.faith >= 25) {
          set({
            stats: {
              ...stats,
              faith: clamp(stats.faith - 25),
              food: clamp(stats.food + 22),
              morale: clamp(stats.morale + 8),
            },
            lastOutcome: '【神迹：磐石出水】你举杖击打磐石，清泉喷涌而出，干渴的百姓发出了欢呼。',
          });
        }
      },
    }),
    { name: 'ark-of-dust-save-v1' }
  )
);
