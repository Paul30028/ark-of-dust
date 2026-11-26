export type NodeType = 'COMBAT' | 'ELITE' | 'ALTAR' | 'DECREE' | 'BOSS';

export interface MapNode {
  id: string;
  layer: number; // 1 - 5
  title: string;
  subtitle: string;
  type: NodeType;
}

export interface DecreeEvent {
  title: string;
  description: string;
  options: {
    label: string;
    effectDesc: string;
    hpDelta: number;
    stressDelta: number;
    grantRandomRelic?: boolean;
  }[];
}

export const EXPEDITION_LAYERS: MapNode[][] = [
  [
    { id: 'L1_A', layer: 1, title: '利非订外围哨站', subtitle: '遭遇战 · 击溃亚玛力前锋并夺取首件圣物', type: 'COMBAT' },
  ],
  [
    { id: 'L2_A', layer: 2, title: '西奈山麓神圣祭坛', subtitle: '安息日休整 · 恢复全队生命或安抚灵魂压力', type: 'ALTAR' },
    { id: 'L2_B', layer: 2, title: '摩西律法颁布处', subtitle: '道德抉择 · 颁布旷野法典以换取神圣遗物', type: 'DECREE' },
  ],
  [
    { id: 'L3_A', layer: 3, title: '希伯仑巨人隘口', subtitle: '精英战 · 迎战亚衲族重装巨人（高风险高回报）', type: 'ELITE' },
    { id: 'L3_B', layer: 3, title: '以东绕行沙谷', subtitle: '遭遇战 · 稳健推进，积累圣物协同', type: 'COMBAT' },
  ],
  [
    { id: 'L4_A', layer: 4, title: '吉甲立石圣所', subtitle: '战前最后休整 · 净化一切怨言与伤痛', type: 'ALTAR' },
    { id: 'L4_B', layer: 4, title: '约旦河渡口立约', subtitle: '道德抉择 · 献上重祭换取终极祝福', type: 'DECREE' },
  ],
  [
    { id: 'L5_BOSS', layer: 5, title: '耶利哥巨石城门', subtitle: '章节首领 · 迎战迦南诸王联军统帅！', type: 'BOSS' },
  ],
];

export const DECREE_EVENTS: DecreeEvent[] = [
  {
    title: '颁布《安息日禁令》与《十诫军法》',
    description: '营地边缘出现了私自囤积金饰与抱怨的声浪。作为远征统帅，你决定立下严苛的圣约军规：',
    options: [
      {
        label: '【铁血圣洁】焚毁一切偶像金饰，严惩懈怠者',
        effectDesc: '全队灵魂压力 -30，并额外获得 1 件约柜圣物（全队生命 -10）',
        hpDelta: -10,
        stressDelta: -30,
        grantRandomRelic: true,
      },
      {
        label: '【恩典怀柔】宽恕初犯者，分发祭坛剩余的安息日饼',
        effectDesc: '全队恢复 25 点生命，灵魂压力 -15',
        hpDelta: +25,
        stressDelta: -15,
      },
    ],
  },
];
