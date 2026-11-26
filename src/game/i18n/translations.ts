'use client';

import { useState, useEffect } from 'react';

export type Locale = 'zh' | 'en';

export const DICTIONARY = {
  zh: {
    gameTitle: '应许之尘 · 约柜与星辰',
    gameSubtitle: '跨越三大历史章节的黑暗策略生存 Roguelike',
    starShards: '永恒星辰残页',
    totalVictories: '累计通关',
    step1Title: '第一步：选择 4 名立约英雄编组远征队（按选择顺序排列 1→4 号位）',
    step2Title: '第二步：选择埃及十灾试炼难度',
    unlockedUpTo: '已解锁至',
    unlockCost: '残页解锁',
    slotBadge: '号位',
    startExpedition: '启程出埃及（开启三章完整远征）',
    mapTitle: '程序化随机路线图 · 选择当前高亮层的行军路线',
    layerProgress: '推进层数',
    plagueLevel: '十灾难度',
    relicDraftTag: '约柜圣物发掘',
    relicDraftTitle: '选择一件立约圣物融入你的远征构筑',
    relicPickBtn: '点击收入约柜 →',
    skillDraftTag: '发现古老先知卷轴',
    skillDraftTitle: '选择一位英雄研习新神术（最多装备 3 项）',
    skillPickBtn: '点击研习此神术 →',
    altarTitle: '安息日神圣祭坛',
    altarHealTitle: '膏油疗伤',
    altarCalmTitle: '晚祭祷告',
    altarUpgradeTitle: '淬炼神术 (+1)',
    victoryTitle: '三章史诗远征圆满达成！',
    returnSanctuary: '返回圣殿（编排新英雄与更高难度）',
    endTurn: '结束回合',
    reposition: '前进 1 格',
    available: '本回合可用',
    used: '已用',
    arkFaith: '约柜信力',
    battleLog: '战报卷轴',
    victoryChronicleBtn: '历代远征碑文',
    victoryChronicleTitle: '历代得胜碑文 · 应许之地编年史',
    victoryChronicleSubtitle: '圣殿石碑镌刻了历次征服埃及十灾试炼与迦南诸城的英雄阵容',
    victoryChronicleEmpty: '石碑尚待铭刻 —— 完成三章史诗远征后，将在此永久记录通关日期、十灾试炼等级、英雄阵容与圣物数量。',
    allySelectPrompt: '请点击我方战阵中的一名英雄以施放',
    defeatTitle: '远征折戟于旷野',
    defeatDesc: '星辰的残光依然铭记先遣队的牺牲，已收集残存圣卷返还圣殿。',
    actedThisTurn: '本回合已行动',
    readyThisTurn: '待命',
    runSeedLabel: '远征种子',
    randomSeedBtn: '随机生成',
    resumeRunTitle: '检测到未竟的远征进度',
    resumeRunBtn: '继续上次远征',
    abandonRunBtn: '开启新局',
  },
  en: {
    gameTitle: 'DUST OF PROMISE: ARK & STARS',
    gameSubtitle: 'A Dark Biblical Tactical-Survival Roguelike Across Three Eras',
    starShards: 'Star Shards',
    totalVictories: 'Victories',
    step1Title: 'STEP I: Assemble 4 Covenant Champions (Ordered Pos 1 → 4)',
    step2Title: 'STEP II: Select Ten Plagues Ascension',
    unlockedUpTo: 'Unlocked up to',
    unlockCost: 'Shards to Unlock',
    slotBadge: 'Pos',
    startExpedition: 'Begin the Exodus (3-Chapter Campaign)',
    mapTitle: 'Procedural Expedition Chart · Choose Your Path on the Lit Tier',
    layerProgress: 'Tier',
    plagueLevel: 'Plague Lv.',
    relicDraftTag: 'ARK RELIC UNEARTHED',
    relicDraftTitle: 'Bind a Sacred Relic to Your Covenant Build',
    relicPickBtn: 'Enshrine in Ark →',
    skillDraftTag: 'ANCIENT PROPHET SCROLL',
    skillDraftTitle: 'Bestow a New Scripture Rite (Max 3 Equipped)',
    skillPickBtn: 'Inscribe Rite →',
    altarTitle: 'Sabbath Sanctuary Altar',
    altarHealTitle: 'Anointing Oil',
    altarCalmTitle: 'Evening Incense',
    altarUpgradeTitle: 'Refine Rite (+1)',
    victoryTitle: 'THE PROMISED LAND REACHED!',
    returnSanctuary: 'Return to Sanctuary',
    endTurn: 'End Turn',
    reposition: 'Advance 1 Pos',
    available: 'Ready',
    used: 'Spent',
    arkFaith: 'Ark Faith',
    battleLog: 'Chronicle',
    victoryChronicleBtn: 'Victory Chronicle',
    victoryChronicleTitle: 'Hall of Victories · Promised Land Chronicle',
    victoryChronicleSubtitle: 'Stone tablets commemorating every completed 3-chapter campaign across the Ten Plagues',
    victoryChronicleEmpty: 'No tablets inscribed yet — complete a 3-chapter campaign to record your date, Ascension, party, and relic count.',
    allySelectPrompt: 'Click an ally in your formation to cast',
    defeatTitle: 'EXPEDITION FALLEN IN THE WILDERNESS',
    defeatDesc: 'The stars still remember your march. Salvaged Star Shards have been returned to the Sanctuary.',
    actedThisTurn: 'Acted',
    readyThisTurn: 'Ready',
    runSeedLabel: 'Run Seed',
    randomSeedBtn: 'Randomize',
    resumeRunTitle: 'In-Progress Expedition Saved',
    resumeRunBtn: 'Resume Run',
    abandonRunBtn: 'Discard',
  },
};

export function useLocale() {
  const [locale, setLocale] = useState<Locale>('zh');

  useEffect(() => {
    const saved = localStorage.getItem('ark-locale') as Locale | null;
    if (saved === 'zh' || saved === 'en') setLocale(saved);
  }, []);

  const toggleLocale = () => {
    const next: Locale = locale === 'zh' ? 'en' : 'zh';
    setLocale(next);
    localStorage.setItem('ark-locale', next);
  };

  return { locale, toggleLocale, t: DICTIONARY[locale] };
}
