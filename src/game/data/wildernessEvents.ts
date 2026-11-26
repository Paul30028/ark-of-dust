import { GameEvent } from '../types/game';

export const WILDERNESS_EVENTS: GameEvent[] = [
  {
    id: 'EVT_QUAIL_CRAVING',
    act: 'ACT_2_WILDERNESS',
    title: '营地里的哭号与肉香',
    description: '连续数周只吃清淡的吗哪，人群中开始出现骚动。几个长老围住你的帐篷：“我们在埃及的时候，不花钱就吃鱼，还有黄瓜、西瓜……现在我们的心血枯竭了！”',
    atmosphere: 'SANDSTORM',
    choices: [
      {
        id: 'C_PRAY_QUAIL',
        text: '【祷告求肉】向天空举手祈求，哪怕会招致烈怒',
        condition: { stat: 'faith', min: 30 },
        effects: { food: +25, morale: +15, faith: -20 },
        addFlags: ['GRAVES_OF_CRAVING'],
        outcomeText: '海风吹来了遮天蔽日的鹌鹑，百姓狂喜着捕食。但贪婪尚未吞下，瘟疫便在营地边缘悄然蔓延。',
      },
      {
        id: 'C_STRICT_DISCIPLINE',
        text: '【严厉训诫】重申立约的纪律，压制躁动的人群',
        effects: { morale: -15, faith: +10 },
        addFlags: ['IRON_FIST_LEADER'],
        outcomeText: '人群在你的威严下散去了，但帐篷阴影里投来的目光变得更加冰冷。',
      },
      {
        id: 'C_SHARE_RESERVE',
        text: '【分发私粮】拿出你个人储备的干粮安抚长老',
        condition: { stat: 'food', min: 15 },
        effects: { food: -15, morale: +10, faith: +5 },
        outcomeText: '你空着肚子回到了帐篷，但长老们羞愧地平息了众人的怨言。',
      },
    ],
  },
  {
    id: 'EVT_SPY_REPORT',
    act: 'ACT_2_WILDERNESS',
    title: '十二探子的回报',
    description: '派去窥探迦南地的探子回来了。十个人脸色惨白：“那地确实流奶与蜜，但城邑坚固宽大，我们在亚衲族巨人面前就像蚱蜢一样！”只有两个人站出来撕裂衣服。',
    atmosphere: 'PILLAR_OF_FIRE',
    choices: [
      {
        id: 'C_TRUST_TWO',
        text: '【力排众议】采纳那两人的报告，下令立刻进军',
        condition: { stat: 'faith', min: 55 },
        effects: { morale: -20, faith: +25 },
        addFlags: ['CALEB_SPIRIT'],
        outcomeText: '你的信心如火炬般燃烧，但恐惧已像毒液渗入骨髓，百姓拿起石头想要打死你。',
      },
      {
        id: 'C_DELAY_MARCH',
        text: '【妥协退让】顺应多数人的恐惧，调转方向退回旷野',
        effects: { morale: +10, faith: -25 },
        addFlags: ['FORTY_YEARS_WANDER'],
        outcomeText: '营地里响起了劫后余生般的欢呼，但云柱在那一刻悄然升高，变得模糊不清。',
      },
    ],
  },
  {
    id: 'EVT_BRONZE_SERPENT',
    act: 'ACT_2_WILDERNESS',
    title: '火蛇之灾与仰望',
    description: '队伍绕行以东地，路途极其难行。怨言再度爆发，火蛇从炙热的沙砾中窜出，咬伤了无数人，营地哀嚎遍野。',
    atmosphere: 'DIVINE_WRATH',
    choices: [
      {
        id: 'C_CAST_BRONZE',
        text: '【铸造铜蛇】融化随身铜器，高举在杆子上供众人仰望',
        condition: { stat: 'faith', min: 35 },
        effects: { faith: -10, morale: +20 },
        addFlags: ['BRONZE_SERPENT_RAISED'],
        grantRelic: {
          id: 'RELIC_BRONZE_SERPENT',
          name: '摩西的铜蛇',
          description: '高悬于木杆之上的青铜之蛇，见证过死荫幽谷中的救赎。',
          effectText: '每日立约之光自然流逝减缓（-1/日）',
        },
        outcomeText: '凡被咬的人一望这铜蛇，便活了过来。这根铜杆被小心翼翼地收入行囊，成为立约的见证。',
      },
      {
        id: 'C_HERBAL_TREATMENT',
        text: '【草药救治】消耗大量存粮与水源熬制解毒汤剂',
        condition: { stat: 'food', min: 20 },
        effects: { food: -20, morale: +5, faith: -5 },
        outcomeText: '医官们昼夜不息地救治伤员，保住了部分人的性命，但粮袋见底了。',
      },
    ],
  },
  {
    id: 'EVT_AARON_ROD',
    act: 'ACT_2_WILDERNESS',
    title: '会幕前的枯杖之争',
    description: '各支派的首领质疑祭司的权威：“全会众个个既是圣洁，你们为什么自高，超过耶和华的会众呢？”',
    atmosphere: 'PILLAR_OF_FIRE',
    choices: [
      {
        id: 'C_TEST_RODS',
        text: '【十二根手杖】将各支派首领的枯杖放入会幕过夜，交由神裁定',
        condition: { stat: 'faith', min: 40 },
        effects: { faith: +15, morale: +10 },
        grantRelic: {
          id: 'RELIC_BUDDING_ROD',
          name: '亚伦发芽的杖',
          description: '一根彻底枯死的杏木手杖，竟在一夜之间生芽、开花、结出熟杏。',
          effectText: '每日晨露降下的吗哪基础产量 +4',
        },
        outcomeText: '次日清晨，唯有代表利未支派的枯杖发了芽、开了花。纷争在神迹面前彻底平息。',
      },
      {
        id: 'C_COMPROMISE_COUNCIL',
        text: '【扩充议会】分封七十位长老共同分担管理权',
        effects: { morale: +15, faith: -10 },
        addFlags: ['ELDER_COUNCIL'],
        outcomeText: '各支派首领满意地散去了，营地的运转变得世俗而高效，但祷告的声音稀疏了许多。',
      },
    ],
  },
];
