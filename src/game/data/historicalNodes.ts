export interface SpatialBranch {
  label: string;
  subtext: string;
  lane: 'NORTH' | 'SOUTH';
  faithDelta: number;
  peopleDelta: number;
  foodDelta: number;
  eraTag: string;
}

export interface HistoricalMilestone {
  distance: number;
  era: '创世星辰' | '出埃及记' | '旷野试炼' | '征服迦南' | '士师与王国';
  title: string;
  subtitle: string;
  type: 'SPLIT_PATH' | 'HOLD_STAFF_SIEGE' | 'JERICHO_ORBIT';
  branches?: [SpatialBranch, SpatialBranch];
  siegeEnemyName?: string;
}

export const HISTORICAL_TIMELINE: HistoricalMilestone[] = [
  {
    distance: 450,
    era: '创世星辰',
    title: '幔利橡树下的抉择 · 索多玛烟柱',
    subtitle: '控制火柱向北或向南移动，切入你选择的命运支流',
    type: 'SPLIT_PATH',
    branches: [
      {
        label: '北路：为十个义人代求',
        subtext: '消耗信力换取怜悯印记（族人 +15，信力 -10）',
        lane: 'NORTH',
        faithDelta: -10,
        peopleDelta: +15,
        foodDelta: 0,
        eraTag: '怜悯之印',
      },
      {
        label: '南路：沉默退回帐篷',
        subtext: '保全自身敬畏与粮草（信力 +15，族人 -5）',
        lane: 'SOUTH',
        faithDelta: +15,
        peopleDelta: -5,
        foodDelta: +15,
        eraTag: '敬畏之印',
      },
    ],
  },
  {
    distance: 1100,
    era: '出埃及记',
    title: '红海绝境 · 追兵铁骑逼近',
    subtitle: '【按住鼠标左键 / 空格键】高举木杖劈开海浪，直到通道完全开启！',
    type: 'HOLD_STAFF_SIEGE',
    siegeEnemyName: '法老追兵战车阵',
  },
  {
    distance: 1850,
    era: '旷野试炼',
    title: '加低斯巴尼亚 · 十二探子的分歧',
    subtitle: '队伍在巨人阴影前动摇，引导火柱切入行进路线',
    type: 'SPLIT_PATH',
    branches: [
      {
        label: '北路：迎向巨人（迦勒之灵）',
        subtext: '险峻高地，大幅提振信力（信力 +25，存粮 -15）',
        lane: 'NORTH',
        faithDelta: +25,
        peopleDelta: 0,
        foodDelta: -15,
        eraTag: '迦勒之灵',
      },
      {
        label: '南路：退入西奈深处',
        subtext: '沿绿洲休整，补充粮草与人口（存粮 +25，信力 -15）',
        lane: 'SOUTH',
        faithDelta: -15,
        peopleDelta: +10,
        foodDelta: +25,
        eraTag: '旷野四十年',
      },
    ],
  },
  {
    distance: 2550,
    era: '旷野试炼',
    title: '利非订山谷 · 亚玛力人伏击',
    subtitle: '【按住鼠标左键 / 空格键】举杖祈祷压制敌军，一旦松手战线将反扑！',
    type: 'HOLD_STAFF_SIEGE',
    siegeEnemyName: '亚玛力劫掠者先锋',
  },
  {
    distance: 3250,
    era: '征服迦南',
    title: '耶利哥巨石城墙 · 七日绕行号角',
    subtitle: '【上下移动火柱绕城行军】积蓄号角共鸣至 100%，随后【按住左键/空格】震碎城墙！',
    type: 'JERICHO_ORBIT',
  },
  {
    distance: 3950,
    era: '士师与王国',
    title: '拉玛山岗 · 立王还是立约',
    subtitle: '非利士铁车压境，长老要求立王，选择国度的最终形态',
    type: 'SPLIT_PATH',
    branches: [
      {
        label: '北路：以便以谢之石（单单仰望）',
        subtext: '维持支派圣约，信力达到巅峰（信力 +30，存粮 -10）',
        lane: 'NORTH',
        faithDelta: +30,
        peopleDelta: +5,
        foodDelta: -10,
        eraTag: '圣约联盟',
      },
      {
        label: '南路：膏立王权（建立常备军）',
        subtext: '物资充盈但约法受损（存粮 +30，族人 +20，信力 -20）',
        lane: 'SOUTH',
        faithDelta: -20,
        peopleDelta: +20,
        foodDelta: +30,
        eraTag: '扫罗王冠',
      },
    ],
  },
];
