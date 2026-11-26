import { BargainingCard } from '../types/game';

export const BARGAINING_DECK: BargainingCard[] = [
  {
    id: 'CARD_DUST_AND_ASHES',
    title: '灰尘与炉灰',
    scriptureQuote: '“我虽然是灰尘，还敢对主说话……”',
    description: '以极致的卑微俯伏在地，平息天空的震怒，恢复内心的笃定。',
    thresholdDrop: 0,
    wrathDelta: -25,
    dustCost: 1,
  },
  {
    id: 'CARD_JUSTICE_OF_JUDGE',
    title: '公义的质问',
    scriptureQuote: '“将义人与恶人同杀，这断不是你所行的！审判全地的主岂不行公义吗？”',
    description: '直击立约的核心逻辑，大幅降低赦免门槛，但会剧烈触动神圣威严。',
    thresholdDrop: 12,
    wrathDelta: +30,
    dustCost: 2,
  },
  {
    id: 'CARD_STEP_DOWN_FIVE',
    title: '试探性退让',
    scriptureQuote: '“假若五十个义人短了五个，你就因为短了五个毁灭全城吗？”',
    description: '步步为营的温和试探，稳妥地压低门槛，代价可控。',
    thresholdDrop: 5,
    wrathDelta: +10,
    dustCost: 1,
  },
  {
    id: 'CARD_FOR_THE_TEN',
    title: '最后的十人之请',
    scriptureQuote: '“求主不要动怒，我再说这一次，假若在那里见有十个呢？”',
    description: '孤注一掷的终极代求。只有在威严尚未失控时才能奏效。',
    thresholdDrop: 15,
    wrathDelta: +40,
    dustCost: 2,
  },
  {
    id: 'CARD_REMEMBER_COVENANT',
    title: '仰望星辰之约',
    scriptureQuote: '“你曾指着自己起誓，使我的后裔如同天上的星……”',
    description: '提醒古老的血约，同时降低门槛与威严，但消耗极大精力。',
    thresholdDrop: 8,
    wrathDelta: -10,
    dustCost: 2,
  },
];
