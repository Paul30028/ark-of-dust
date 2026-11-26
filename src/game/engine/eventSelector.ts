import { GameEvent, CoreStats } from '../types/game';
import { WILDERNESS_EVENTS } from '../data/wildernessEvents';

export function pickNextEvent(usedEventIds: string[]): GameEvent {
  let candidates = WILDERNESS_EVENTS.filter((e) => !usedEventIds.includes(e.id));
  if (candidates.length === 0) {
    candidates = WILDERNESS_EVENTS;
  }
  const randomIndex = Math.floor(Math.random() * candidates.length);
  return candidates[randomIndex];
}

export function isChoiceAvailable(
  condition: GameEvent['choices'][0]['condition'],
  stats: CoreStats,
  historyFlags: string[]
): { available: boolean; reason?: string } {
  if (!condition) return { available: true };

  if (condition.stat) {
    const currentVal = stats[condition.stat];
    const statNames: Record<keyof CoreStats, string> = {
      food: '存粮',
      manna: '吗哪',
      morale: '民心',
      faith: '立约之光',
    };

    if (condition.min !== undefined && currentVal < condition.min) {
      return {
        available: false,
        reason: `需要 ${statNames[condition.stat]} ≥ ${condition.min}`,
      };
    }
    if (condition.max !== undefined && currentVal > condition.max) {
      return {
        available: false,
        reason: `需要 ${statNames[condition.stat]} ≤ ${condition.max}`,
      };
    }
  }

  if (condition.requiredFlag && !historyFlags.includes(condition.requiredFlag)) {
    return { available: false, reason: '缺少前置历史因果' };
  }

  return { available: true };
}
