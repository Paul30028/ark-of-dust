import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CoreStats, GameEvent, EventChoice, Relic, ActId, BargainingCard } from '@/game/types/game';
import { pickNextEvent } from '@/game/engine/eventSelector';

interface Act1State {
  turn: number;
  maxTurns: number;
  righteousThreshold: number; // 初始 50，目标压低至 <= 10
  divineWrath: number;        // 初始 20，>= 100 谈判破裂
  dustPoints: number;         // 每回合 3 点行动力
  log: string;
  isFinished: boolean;
}

interface GameState {
  currentAct: ActId;
  act1: Act1State;
  
  // 第二幕状态
  day: number;
  distanceTraveled: number;
  stats: CoreStats;
  relics: Relic[];
  historyFlags: string[];
  usedEventIds: string[];
  currentEvent: GameEvent | null;
  lastOutcome: string | null;
  gameOverReason: string | null;
  isVictory: boolean;

  // 全局与第一幕动作
  resetToAct1: () => void;
  playBargainingCard: (card: BargainingCard) => void;
  endBargainingTurn: () => void;
  proceedToAct2: () => void;

  // 第二幕动作
  advanceDay: () => void;
  makeChoice: (choice: EventChoice) => void;
  distributeExtraManna: () => void;
  invokeMiracle: (type: 'STRIKE_ROCK') => void;
}

const INITIAL_ACT1: Act1State = {
  turn: 1,
  maxTurns: 5,
  righteousThreshold: 50,
  divineWrath: 20,
  dustPoints: 3,
  log: '幔利橡树下，三个人影站在烈日之中。索多玛的罪恶已达天庭，你决定开口为那城代求。',
  isFinished: false,
};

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
      currentAct: 'ACT_1_STARS',
      act1: { ...INITIAL_ACT1 },
      day: 1,
      distanceTraveled: 0,
      stats: { ...INITIAL_STATS },
      relics: [],
      historyFlags: [],
      usedEventIds: [],
      currentEvent: null,
      lastOutcome: null,
      gameOverReason: null,
      isVictory: false,

      resetToAct1: () =>
        set({
          currentAct: 'ACT_1_STARS',
          act1: { ...INITIAL_ACT1 },
          day: 1,
          distanceTraveled: 0,
          stats: { ...INITIAL_STATS },
          relics: [],
          historyFlags: [],
          usedEventIds: [],
          currentEvent: null,
          lastOutcome: null,
          gameOverReason: null,
          isVictory: false,
        }),

      playBargainingCard: (card) => {
        const { act1, historyFlags } = get();
        if (act1.isFinished || act1.dustPoints < card.dustCost) return;

        const newThreshold = Math.max(5, act1.righteousThreshold - card.thresholdDrop);
        const newWrath = clamp(act1.divineWrath + card.wrathDelta);
        const newDust = act1.dustPoints - card.dustCost;

        if (newWrath >= 100) {
          set({
            act1: {
              ...act1,
              righteousThreshold: newThreshold,
              divineWrath: 100,
              dustPoints: 0,
              log: '神圣的烈怒如火焰般升腾，天庭的大门轰然关闭。你再也无法开口，只剩下硫磺与火的审判。',
              isFinished: true,
            },
            historyFlags: [...historyFlags, 'SODOM_ASHES_SILENCE'],
          });
          return;
        }

        set({
          act1: {
            ...act1,
            righteousThreshold: newThreshold,
            divineWrath: newWrath,
            dustPoints: newDust,
            log: `${card.scriptureQuote} —— 赦免门槛降至 ${newThreshold} 名义人，神圣威严变为 ${newWrath}%。`,
          },
        });
      },

      endBargainingTurn: () => {
        const { act1, historyFlags } = get();
        if (act1.turn >= act1.maxTurns) {
          // 谈判时间耗尽，结算第一幕历史印记
          const flags = [...historyFlags];
          let endLog = '';
          if (act1.righteousThreshold <= 10) {
            flags.push('ABRAHAM_MERCY_SEAL');
            endLog = `【立约达成】你以惊人的勇气与谦卑，将赦免门槛压低至 ${act1.righteousThreshold} 人！虽城中最终连十个义人也未凑齐，但你的代求刻入了永恒的星辰。`;
          } else {
            flags.push('CAUTIOUS_INTERCESSOR');
            endLog = `【日落时分】三位使者转身向索多玛走去，门槛停留在 ${act1.righteousThreshold} 人。你保住了敬畏，却留下了对怜悯的遗憾。`;
          }
          set({
            act1: { ...act1, isFinished: true, log: endLog },
            historyFlags: flags,
          });
        } else {
          set({
            act1: {
              ...act1,
              turn: act1.turn + 1,
              dustPoints: 3,
              divineWrath: Math.max(0, act1.divineWrath - 5),
              log: `第 ${act1.turn + 1} 轮代求开始。日影西斜，你的心志重新凝聚（行动力恢复至 3）。`,
            },
          });
        }
      },

      // 跨越四百年，继承第一幕因果进入第二幕《旷野回响》
      proceedToAct2: () => {
        const { historyFlags } = get();
        const firstEvent = pickNextEvent([]);
        
        // 跨世代因果结算：第一幕的表现直接影响第二幕开局属性与初始圣物！
        const hasMercySeal = historyFlags.includes('ABRAHAM_MERCY_SEAL');
        const initialFaith = hasMercySeal ? 65 : 45;
        const initialRelics: Relic[] = hasMercySeal
          ? [
              {
                id: 'RELIC_STAR_PROMISE',
                name: '星辰立约残片',
                description: '先祖亚伯拉罕在幔利橡树下代求所留下的古老印记。',
                effectText: '第二幕初始立约之光 +15',
              },
            ]
          : [];

        set({
          currentAct: 'ACT_2_WILDERNESS',
          day: 1,
          distanceTraveled: 0,
          stats: { ...INITIAL_STATS, faith: initialFaith },
          relics: initialRelics,
          usedEventIds: [firstEvent.id],
          currentEvent: firstEvent,
          lastOutcome: hasMercySeal
            ? '四百年后，先祖的怜悯之约仍在庇佑着出埃及的队伍（初始立约之光提升至 65）。'
            : '四百年后，你带领着疲惫的队伍踏入西奈旷野。记住：不要留存今日的吗哪到明晨。',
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
    { name: 'ark-of-dust-save-v2' }
  )
);
