export type NodeType = 'COMBAT' | 'ELITE' | 'ALTAR' | 'DECREE' | 'BOSS';

export interface MapNode {
  id: string;
  layer: number; // 1 - 6
  title: string;
  subtitle: string;
  type: NodeType;
}

export interface DecreeEvent {
  id: string;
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

export const CHAPTER_METADATA: Record<1 | 2 | 3, { name: string; subtitle: string; bossTitle: string }> = {
  1: { name: '第一章：出埃及与红海隘口', subtitle: '逃离为奴之家，在法老铁骑追击下立约', bossTitle: '红海拦截防线 · 法老追兵大统帅' },
  2: { name: '第二章：西奈旷野试炼', subtitle: '穿越饥渴、怨言与亚衲族巨人的试炼之地', bossTitle: '希伯仑巨石要塞 · 亚衲族巨人王' },
  3: { name: '第三章：约旦河与迦南诸城', subtitle: '吹响羊角号，攻克应许之地的最后壁垒', bossTitle: '耶利哥重城内殿 · 迦南诸王盟主' },
};

// 程序化生成每一章的 6 层分支地图（每次进入新章节都会动态随机生成不同路径组合）
export function generateProceduralChapterMap(chapter: 1 | 2 | 3): MapNode[][] {
  const layers: MapNode[][] = [];

  // 第 1 层：固定遭遇战热身
  layers.push([
    {
      id: `C${chapter}_L1_0`,
      layer: 1,
      title: chapter === 1 ? '疏割外围哨卡' : chapter === 2 ? '利非订荒原前哨' : '吉甲渡口先锋营',
      subtitle: '遭遇战 · 击溃敌军先遣队并研习新神术卷轴',
      type: 'COMBAT',
    },
  ]);

  // 第 2-5 层：程序化生成 2 条平行分支路线
  const pool: { type: NodeType; titles: string[]; sub: string }[] = [
    { type: 'COMBAT', titles: ['沙暴巡逻队', '峡谷伏击圈', '荒野异教营地'], sub: '遭遇战 · 赢得新神术卷轴' },
    { type: 'ELITE', titles: ['精锐战车方阵', '亚衲族巨灵斥候', '重装青铜卫队'], sub: '精英战 · 必得稀有立约圣物' },
    { type: 'ALTAR', titles: ['安息日云柱营地', '磐石清泉祭坛', '会幕祷告圣所'], sub: '神圣祭坛 · 疗伤 / 降压 / +1淬炼技能' },
    { type: 'DECREE', titles: ['摩西律法颁布处', '长老会争端裁决', '先知启示石碑'], sub: '律法抉择 · 以代价换取圣约祝福' },
  ];

  for (let l = 2; l <= 5; l++) {
    // 保证第 5 层必有至少一个祭坛供战前休整
    const leftPick = pool[Math.floor(Math.random() * pool.length)];
    let rightPick = l === 5 ? pool[2] : pool[Math.floor(Math.random() * pool.length)];
    if (rightPick.type === leftPick.type && l !== 5) {
      rightPick = pool[(pool.indexOf(leftPick) + 1) % pool.length];
    }

    layers.push([
      {
        id: `C${chapter}_L${l}_0`,
        layer: l,
        title: leftPick.titles[Math.floor(Math.random() * leftPick.titles.length)],
        subtitle: leftPick.sub,
        type: leftPick.type,
      },
      {
        id: `C${chapter}_L${l}_1`,
        layer: l,
        title: rightPick.titles[Math.floor(Math.random() * rightPick.titles.length)],
        subtitle: rightPick.sub,
        type: rightPick.type,
      },
    ]);
  }

  // 第 6 层：章节终极 Boss
  layers.push([
    {
      id: `C${chapter}_L6_BOSS`,
      layer: 6,
      title: CHAPTER_METADATA[chapter].bossTitle,
      subtitle: '章节首领决战 · 击败首领迈向下一历史篇章！',
      type: 'BOSS',
    },
  ]);

  return layers;
}

export const DECREE_EVENTS: DecreeEvent[] = [
  {
    id: 'DEC_GOLDEN_CALF',
    title: '西奈山下的金牛犊躁动',
    description: '长时间的等待让部分族人陷入恐慌，有人暗中收集金耳环准备铸造偶像。作为统帅，你如何裁决？',
    options: [
      {
        label: '【焚毁偶像】磨碎金像撒在水里，严整军纪',
        effectDesc: '全队灵魂压力 -35，获得 1 件随机约柜圣物（全队生命 -10）',
        hpDelta: -10,
        stressDelta: -35,
        grantRandomRelic: true,
      },
      {
        label: '【代求宽恕】俯伏禁食代求，平息全营恐慌',
        effectDesc: '全队恢复 22 点生命值，压力 -15',
        hpDelta: +22,
        stressDelta: -15,
      },
    ],
  },
  {
    id: 'DEC_QUAIL_FEAST',
    title: '鹌鹑肉香与贪欲的试探',
    description: '海风吹来遮天蔽日的鹌鹑，饥饿已久的士兵们疯狂捕食，几乎忘记了行军戒律。',
    options: [
      {
        label: '【节制分粮】严格限量分发，余粮充作军备',
        effectDesc: '全队恢复 18 点生命，灵魂压力 -20',
        hpDelta: +18,
        stressDelta: -20,
      },
      {
        label: '【献祭初熟之物】将最好的猎物献于祭坛换取神圣祝福',
        effectDesc: '获得 1 件随机约柜圣物（全队压力 +12）',
        hpDelta: 0,
        stressDelta: +12,
        grantRandomRelic: true,
      },
    ],
  },
  {
    id: 'DEC_GIBEON_TREATY',
    title: '基遍使者的破旧皮袋',
    description: '一群穿着破烂草鞋、背着发霉干饼的使者来到营前，声称从极远之地而来，请求与以色列立下和平之约。',
    options: [
      {
        label: '【接纳盟约】让他们在圣所劈柴挑水，分担全军后勤',
        effectDesc: '全队恢复 28 点生命，压力 -10',
        hpDelta: +28,
        stressDelta: -10,
      },
      {
        label: '【求问乌陵】在约柜前求问神谕识破伪装，夺取其秘藏圣物',
        effectDesc: '获得 1 件随机约柜圣物，全队压力 -15',
        hpDelta: -6,
        stressDelta: -15,
        grantRandomRelic: true,
      },
    ],
  },
];
