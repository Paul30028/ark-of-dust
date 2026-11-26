export type ActId = 'ACT_1_STARS' | 'ACT_2_WILDERNESS' | 'ACT_3_CROWN';

export interface CoreStats {
  food: number;
  manna: number;
  morale: number;
  faith: number;
}

export interface Relic {
  id: string;
  name: string;
  description: string;
  effectText: string;
}

export interface EventChoice {
  id: string;
  text: string;
  condition?: {
    stat?: keyof CoreStats;
    min?: number;
    max?: number;
    requiredFlag?: string;
  };
  effects: Partial<CoreStats>;
  addFlags?: string[];
  grantRelic?: Relic;
  outcomeText: string;
}

export interface GameEvent {
  id: string;
  act: ActId;
  title: string;
  description: string;
  atmosphere: 'SANDSTORM' | 'PILLAR_OF_FIRE' | 'OASIS' | 'DIVINE_WRATH';
  choices: EventChoice[];
}
