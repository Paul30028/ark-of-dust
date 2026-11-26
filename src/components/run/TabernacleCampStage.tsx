'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AUXILIARY_TROOP_DEFS,
  CAMP_BUILDING_DEFS,
  CaravanState,
  ERA_DEFS,
  canAdvanceEra,
} from '@/game/run/caravan';
import { AuxiliaryTroopId, CampBuildingId, Combatant, Skill } from '@/game/combat/types';
import { WILDERNESS_LAWS } from '@/game/run/laws';
import { getHeroText, getSkillText } from '@/game/i18n/gameCatalogEn';
import { Locale } from '@/game/i18n/translations';
import {
  ArrowLeftRight,
  ArrowUpCircle,
  CheckCircle2,
  Coins,
  Crown,
  Flame,
  Hammer,
  Heart,
  ScrollText,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Users,
  Wheat,
  Zap,
} from 'lucide-react';

export function CaravanStatusStrip({
  caravan,
  locale,
}: {
  caravan: CaravanState;
  locale: Locale;
}) {
  const [showLaws, setShowLaws] = useState(false);
  const eraInfo = ERA_DEFS[caravan.era];

  return (
    <div className="relative z-20 max-w-6xl w-full mx-auto bg-stone-950/90 border border-amber-900/50 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-xl text-xs">
      <div className="flex flex-wrap items-center gap-3">
        <div
          title={locale === 'zh' ? '同行遗民数量：降至 0 则远征失败；影响结业星辰与结局称号' : 'Followers: Run fails if 0; scales ending legacy'}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${
            caravan.followers < 200
              ? 'bg-red-950/70 border-red-600/60 text-red-200'
              : 'bg-stone-900 border-stone-700 text-stone-200'
          }`}
        >
          <Users className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-stone-400">{locale === 'zh' ? '遗民' : 'Host'}</span>
          <span className="font-bold text-amber-300">{caravan.followers}</span>
        </div>

        <div
          title={locale === 'zh' ? '行军干粮：每推进 1 层消耗 1 份，归零将进入饥渴行军' : 'Rations: -1 per tier marched; 0 inflicts Starvation'}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${
            caravan.rations === 0
              ? 'bg-red-950/80 border-red-500 text-red-200 animate-pulse'
              : caravan.rations <= 2
              ? 'bg-orange-950/60 border-orange-500/70 text-orange-200'
              : 'bg-stone-900 border-stone-700 text-stone-200'
          }`}
        >
          <Wheat className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-stone-400">{locale === 'zh' ? '口粮' : 'Rations'}</span>
          <span className="font-bold">
            {caravan.rations}/{caravan.maxRations}
          </span>
        </div>

        <div
          title={locale === 'zh' ? '圣殿精金（木石金合一）：用于大营建造、购粮、辅兵与时代跃迁' : 'Temple Gold: Used for Camp structures, Rations, Auxiliaries & Eras'}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-stone-900 border border-amber-700/50 text-amber-200"
        >
          <Coins className="w-3.5 h-3.5 text-yellow-400" />
          <span className="text-stone-400">{locale === 'zh' ? '精金' : 'Gold'}</span>
          <span className="font-bold text-yellow-300">{caravan.templeGold}</span>
        </div>

        <div
          title={locale === 'zh' ? '盼望>=75开局信力+10；怨言>=80将触发可拉党哗变危机' : 'Hope>=75 grants +10 start Faith; Murmuring>=80 triggers Rebellion'}
          className="flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 border border-stone-700"
        >
          <span className="flex items-center gap-1 text-sky-300 font-bold">
            <Flame className="w-3.5 h-3.5 text-sky-400" />
            {locale === 'zh' ? '盼望' : 'Hope'} {caravan.hope}
          </span>
          <span className="text-stone-600">/</span>
          <span
            className={`font-bold ${
              caravan.murmuring >= 65 ? 'text-red-400 animate-pulse' : 'text-purple-300'
            }`}
          >
            {locale === 'zh' ? '怨言' : 'Unrest'} {caravan.murmuring}%
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="px-2.5 py-1 rounded-full bg-amber-950/70 border border-amber-600/60 text-amber-200 font-bold flex items-center gap-1">
          <Crown className="w-3.5 h-3.5 text-amber-400" />
          {locale === 'zh' ? eraInfo.name : eraInfo.nameEn}
        </span>

        {caravan.auxiliary && (
          <span className="px-2.5 py-1 rounded-full bg-sky-950/70 border border-sky-600/60 text-sky-200 font-bold flex items-center gap-1">
            <Swords className="w-3.5 h-3.5 text-sky-400" />
            {locale === 'zh'
              ? AUXILIARY_TROOP_DEFS[caravan.auxiliary.id].name
              : AUXILIARY_TROOP_DEFS[caravan.auxiliary.id].nameEn}{' '}
            T{caravan.auxiliary.tier}
          </span>
        )}

        <div className="relative">
          <button
            onClick={() => setShowLaws((p) => !p)}
            className="px-2.5 py-1 rounded-full bg-stone-900 hover:border-amber-500 border border-stone-700 text-stone-300 flex items-center gap-1 cursor-pointer"
          >
            <ScrollText className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {locale === 'zh' ? `法典 (${caravan.activeLaws.length}/4)` : `Laws (${caravan.activeLaws.length}/4)`}
            </span>
          </button>

          {showLaws && (
            <div className="absolute right-0 top-full mt-2 w-72 p-3 rounded-xl bg-stone-950/95 border border-amber-600/70 shadow-2xl z-50 space-y-2">
              <div className="font-bold text-amber-300 border-b border-stone-800 pb-1">
                {locale === 'zh' ? '本局已颁布《旷野律法典》' : 'Active Wilderness Laws'}
              </div>
              {caravan.activeLaws.length === 0 ? (
                <p className="text-stone-500 text-[11px]">
                  {locale === 'zh' ? '尚未颁布不可逆律法（探索律法节点即可立约）。' : 'No permanent laws enacted yet.'}
                </p>
              ) : (
                caravan.activeLaws.map((lawId) => {
                  const def = WILDERNESS_LAWS.find((l) => l.id === lawId);
                  if (!def) return null;
                  return (
                    <div key={def.id} className="text-[11px] border-l-2 border-amber-500 pl-2">
                      <div className="font-bold text-amber-200">
                        {locale === 'zh' ? def.title : def.titleEn}
                      </div>
                      <div className="text-stone-400">
                        {locale === 'zh' ? def.passiveDesc : def.passiveDescEn}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface TabernacleCampStageProps {
  chapter: 1 | 2 | 3;
  caravan: CaravanState;
  party: Combatant[];
  reserveParty: Combatant[];
  suppliesCount: number;
  ascensionLevel: number;
  locale: Locale;
  lastFeedback: string | null;
  onUpgradeBuilding: (buildingId: CampBuildingId) => void;
  onAdvanceEra: () => void;
  onBuyRations: () => void;
  onRecruitAuxiliary: (auxId: AuxiliaryTroopId) => void;
  onAssignDuty: (heroId: string, buildingId: CampBuildingId) => void;
  onSwapRoster: (activeHeroId: string, reserveHeroId: string) => void;
  onSabbathHeal: () => void;
  onSabbathCalm: () => void;
  onUpgradeSkill: (heroId: string, skillId: string) => void;
  onLeaveCamp: () => void;
}

export default function TabernacleCampStage({
  chapter,
  caravan,
  party,
  reserveParty,
  suppliesCount,
  ascensionLevel,
  locale,
  lastFeedback,
  onUpgradeBuilding,
  onAdvanceEra,
  onBuyRations,
  onRecruitAuxiliary,
  onAssignDuty,
  onSwapRoster,
  onSabbathHeal,
  onSabbathCalm,
  onUpgradeSkill,
  onLeaveCamp,
}: TabernacleCampStageProps) {
  const [selectedBuilding, setSelectedBuilding] = useState<CampBuildingId>('BLD_TABERNACLE');
  const [selectedDutyHeroId, setSelectedDutyHeroId] = useState<string>(
    reserveParty[0]?.id || party[0]?.id || 'HERO_JOSHUA'
  );
  const [swapOutHeroId, setSwapOutHeroId] = useState<string | null>(null);
  const [showUpgradeSkills, setShowUpgradeSkills] = useState<boolean>(false);
  const [usedAltarRite, setUsedAltarRite] = useState<boolean>(false);

  const eraCheck = canAdvanceEra(caravan, chapter);
  const buildingOrder: CampBuildingId[] = [
    'BLD_GRANARY',
    'BLD_TABERNACLE',
    'BLD_FORGE_ALTAR',
    'BLD_BARRACKS',
  ];

  const allCompanionHeroes = [...reserveParty, ...party];
  const buildingDef = CAMP_BUILDING_DEFS[selectedBuilding];
  const curLv = caravan.buildings[selectedBuilding] || 0;
  const nextLv = curLv + 1;
  const upgradeCost = nextLv <= 3 ? buildingDef.levelCosts[nextLv - 1] : 0;
  const canBuildUpgrade = nextLv <= caravan.era && nextLv <= 3 && caravan.templeGold >= upgradeCost;

  const buildingIcon = (id: CampBuildingId) => {
    if (id === 'BLD_TABERNACLE') return <Crown className="w-6 h-6 text-amber-400" />;
    if (id === 'BLD_GRANARY') return <Wheat className="w-6 h-6 text-emerald-400" />;
    if (id === 'BLD_FORGE_ALTAR') return <Hammer className="w-6 h-6 text-orange-400" />;
    return <Shield className="w-6 h-6 text-sky-400" />;
  };

  const healPercent = ascensionLevel >= 4 ? 25 : 40;
  const selectedHeroMeta = allCompanionHeroes.find((h) => h.id === selectedDutyHeroId);
  const isSpecialistSelected = buildingDef.specialtyHeroes.includes(selectedDutyHeroId);

  return (
    <div className="max-w-5xl w-full mx-auto bg-stone-950/90 border border-amber-800/50 rounded-2xl overflow-hidden shadow-2xl">
      {/* 2.5D 横版会幕营地全景视窗（外观随纪元 I → III 演化） */}
      <div className="relative px-6 pt-5 pb-4 bg-gradient-to-b from-[#17110b] via-[#120d09] to-stone-950 border-b border-amber-900/40 overflow-hidden">
        {/* 动态纪元夜景剪影背景 */}
        <svg
          viewBox="0 0 1000 180"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full opacity-30 pointer-events-none"
        >
          <path d="M0,180 L0,130 Q180,100 360,132 T720,126 T1000,135 L1000,180 Z" fill="#291d12" />
          {/* 中央圣所 / 会幕随时代进化剪影 */}
          {caravan.era === 1 && (
            <path d="M430,145 L465,105 L500,145 Z M495,145 L530,96 L565,145 Z" fill="#92400e" />
          )}
          {caravan.era >= 2 && (
            <>
              <rect x="440" y="92" width="120" height="55" fill="#78350f" />
              <polygon points="430,92 500,56 570,92" fill="#d97706" />
              <rect x="492" y="10" width="16" height="82" fill="#f59e0b" opacity="0.45" />
            </>
          )}
          {caravan.era >= 3 && (
            <>
              <path d="M180,145 L180,75 L205,90 L180,104 M820,145 L820,75 L795,90 L820,104" stroke="#fbbf24" strokeWidth="4" fill="none" />
              <rect x="380" y="108" width="44" height="39" fill="#451a03" />
              <rect x="576" y="108" width="44" height="39" fill="#451a03" />
            </>
          )}
        </svg>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <div className="text-[11px] text-amber-400 font-bold tracking-widest uppercase flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-sky-400" />
              {locale === 'zh' ? '安息日会幕大营 · 停驻建营与调度' : 'Sabbath Tabernacle Camp'}
            </div>
            <h2 className="text-xl font-bold text-stone-100 mt-0.5">
              {locale === 'zh' ? ERA_DEFS[caravan.era].name : ERA_DEFS[caravan.era].nameEn}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/60 text-amber-300 font-bold text-xs flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              {locale === 'zh'
                ? `营地分工点：${caravan.campActionPointsLeft}/2`
                : `Camp AP: ${caravan.campActionPointsLeft}/2`}
            </span>
            {lastFeedback && (
              <span className="px-3 py-1 rounded-full bg-emerald-950/90 border border-emerald-500/60 text-emerald-200 text-xs">
                {lastFeedback}
              </span>
            )}
          </div>
        </div>

        {/* 4 座可点击横版建筑 */}
        <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-3">
          {buildingOrder.map((bId) => {
            const def = CAMP_BUILDING_DEFS[bId];
            const lv = caravan.buildings[bId] || 0;
            const selected = selectedBuilding === bId;
            return (
              <motion.button
                key={bId}
                whileHover={{ y: -3 }}
                onClick={() => {
                  setSelectedBuilding(bId);
                  setShowUpgradeSkills(false);
                }}
                className={`p-3.5 rounded-xl border-2 text-left transition cursor-pointer flex flex-col justify-between gap-2 ${
                  selected
                    ? 'bg-gradient-to-b from-[#2b1f14] to-[#140f0a] border-amber-400 shadow-[0_0_24px_rgba(245,158,11,0.22)]'
                    : lv === 0
                    ? 'bg-stone-950/70 border-stone-800 hover:border-stone-600 opacity-85'
                    : 'bg-stone-900/80 border-stone-700 hover:border-amber-600/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-lg bg-stone-950 border border-stone-800 flex items-center justify-center">
                    {buildingIcon(bId)}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      lv > 0
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                        : 'bg-stone-800 text-stone-400'
                    }`}
                  >
                    {lv > 0 ? `Lv.${lv}` : locale === 'zh' ? '未建造' : 'Unbuilt'}
                  </span>
                </div>
                <div>
                  <div className="font-bold text-sm text-stone-100">
                    {locale === 'zh' ? def.name : def.nameEn}
                  </div>
                  <div className="text-[10px] text-amber-500/80">
                    {locale === 'zh' ? def.aosRef : def.aosRefEn}
                  </div>
                  <div className="text-[11px] text-stone-400 mt-1 line-clamp-2">
                    {locale === 'zh' ? def.effectDesc(lv).zh : def.effectDesc(lv).en}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* 中间：前锋 4 人 vs 留守英雄分工调度 bar */}
      <div className="px-6 py-3 bg-stone-900/60 border-b border-stone-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-stone-400 font-bold">
            {locale === 'zh' ? '派遣英雄执行分工：' : 'Duty Assignee:'}
          </span>
          {allCompanionHeroes.map((h) => {
            const isReserve = reserveParty.some((r) => r.id === h.id);
            const selected = selectedDutyHeroId === h.id;
            const specialist = buildingDef.specialtyHeroes.includes(h.id);
            const hName = getHeroText(
              { ...h, roleDesc: '', unlockCost: 0, baseHp: h.maxHp, baseAtk: h.atk, preferredPos: h.position },
              locale
            ).name;
            return (
              <button
                key={h.id}
                onClick={() => setSelectedDutyHeroId(h.id)}
                className={`px-2.5 py-1 rounded-full border flex items-center gap-1 cursor-pointer transition ${
                  selected
                    ? 'bg-amber-500 text-stone-950 border-amber-300 font-bold'
                    : 'bg-stone-950 text-stone-300 border-stone-700 hover:border-stone-500'
                }`}
              >
                <span>{hName}</span>
                {isReserve && (
                  <span className="text-[9px] opacity-80">
                    ({locale === 'zh' ? '留守' : 'Camp'})
                  </span>
                )}
                {specialist && (
                  <Sparkles className={`w-3 h-3 ${selected ? 'text-stone-900' : 'text-amber-400'}`} />
                )}
              </button>
            );
          })}
        </div>

        {/* 前锋与留守自由换阵条（解锁>=5英雄时生效） */}
        {reserveParty.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sky-300 font-bold flex items-center gap-1">
              <ArrowLeftRight className="w-3.5 h-3.5" />
              {locale === 'zh' ? '前锋换防（免费）：' : 'Swap Vanguard:'}
            </span>
            {!swapOutHeroId ? (
              party.map((h) => (
                <button
                  key={h.id}
                  onClick={() => setSwapOutHeroId(h.id)}
                  className="px-2 py-0.5 rounded bg-stone-950 border border-stone-700 hover:border-sky-400 text-[11px] text-stone-300 cursor-pointer flex items-center gap-1"
                >
                  <span>
                    {getHeroText({ ...h, roleDesc: '', unlockCost: 0, baseHp: h.maxHp, baseAtk: h.atk, preferredPos: h.position }, locale).name}
                  </span>
                  <span className="text-red-400">{h.hp}/{h.maxHp}</span>
                </button>
              ))
            ) : (
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-amber-300 text-[11px]">
                  {locale === 'zh' ? '选留守替补上阵：' : 'Pick Camp sub:'}
                </span>
                {reserveParty.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      onSwapRoster(swapOutHeroId, r.id);
                      setSwapOutHeroId(null);
                    }}
                    className="px-2.5 py-0.5 rounded bg-sky-950 border border-sky-500 text-sky-200 text-[11px] font-bold cursor-pointer hover:bg-sky-900"
                  >
                    {getHeroText({ ...r, roleDesc: '', unlockCost: 0, baseHp: r.maxHp, baseAtk: r.atk, preferredPos: r.position }, locale).name}{' '}
                    ({r.hp}/{r.maxHp})
                  </button>
                ))}
                <button
                  onClick={() => setSwapOutHeroId(null)}
                  className="text-[11px] text-stone-400 underline cursor-pointer ml-1"
                >
                  {locale === 'zh' ? '取消' : 'Cancel'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 底部交互卡片区：依据当前选中的建筑呈递清晰动作卡片 */}
      <div className="p-6 space-y-4">
        {showUpgradeSkills ? (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-bold text-amber-300">
                {locale === 'zh' ? '选择 1 项神术进行 +1 圣焰淬炼' : 'Select a Scripture Rite to Refine (+1)'}
              </span>
              <button
                onClick={() => setShowUpgradeSkills(false)}
                className="text-xs text-stone-400 underline cursor-pointer"
              >
                ← {locale === 'zh' ? '返回营地选项' : 'Back'}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-44 overflow-y-auto pr-1">
              {party.flatMap((hero) =>
                hero.skills
                  .filter((s) => s.level === 0)
                  .map((sk: Skill) => {
                    const skText = getSkillText(sk, locale);
                    return (
                      <button
                        key={sk.id}
                        onClick={() => {
                          onUpgradeSkill(hero.id, sk.id);
                          setShowUpgradeSkills(false);
                          setUsedAltarRite(true);
                        }}
                        className="p-3 rounded-xl border border-stone-700 bg-stone-900/90 hover:border-amber-400 text-left space-y-1 cursor-pointer"
                      >
                        <div className="flex justify-between text-xs">
                          <span className="text-amber-400 font-bold">
                            {hero.name} · {skText.name}
                          </span>
                          <span className="text-emerald-400">→ +1</span>
                        </div>
                        <p className="text-[11px] text-stone-400 line-clamp-2">{skText.description}</p>
                      </button>
                    );
                  })
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {/* 卡 1：建造 / 扩建当前选中建筑 */}
            <button
              disabled={!canBuildUpgrade}
              onClick={() => onUpgradeBuilding(selectedBuilding)}
              className="p-4 rounded-xl border border-amber-700/60 bg-amber-950/20 hover:bg-amber-900/30 disabled:opacity-40 text-left space-y-1.5 cursor-pointer disabled:cursor-not-allowed transition"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-amber-300 flex items-center gap-1.5">
                  <ArrowUpCircle className="w-4 h-4" />
                  {curLv >= 3
                    ? locale === 'zh'
                      ? '建筑已满级'
                      : 'Max Level'
                    : curLv === 0
                    ? locale === 'zh'
                      ? `建造 ${buildingDef.name}`
                      : `Build ${buildingDef.nameEn}`
                    : locale === 'zh'
                    ? `扩建至 Lv.${nextLv}`
                    : `Upgrade Lv.${nextLv}`}
                </span>
                {curLv < 3 && (
                  <span className="text-xs font-bold text-yellow-300">{upgradeCost} 🪙</span>
                )}
              </div>
              <p className="text-xs text-stone-400">
                {curLv >= 3
                  ? locale === 'zh'
                    ? '已臻圣殿巅峰规模。'
                    : 'Facility at maximum potency.'
                  : nextLv > caravan.era
                  ? locale === 'zh'
                    ? `需先升级圣约纪元至 Era ${nextLv}`
                    : `Requires Tabernacle Era ${nextLv}`
                  : locale === 'zh'
                  ? buildingDef.effectDesc(nextLv).zh
                  : buildingDef.effectDesc(nextLv).en}
              </p>
            </button>

            {/* 卡 2：派遣当前选定英雄到此建筑执行分工（消耗 1 Camp AP） */}
            <button
              disabled={caravan.campActionPointsLeft <= 0}
              onClick={() => onAssignDuty(selectedDutyHeroId, selectedBuilding)}
              className="p-4 rounded-xl border border-sky-700/60 bg-sky-950/20 hover:bg-sky-900/30 disabled:opacity-40 text-left space-y-1.5 cursor-pointer disabled:cursor-not-allowed transition"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-sky-300 flex items-center gap-1.5">
                  <Zap className="w-4 h-4" />
                  {locale === 'zh'
                    ? `派遣 ${selectedHeroMeta?.name || ''}`
                    : `Assign ${selectedHeroMeta?.name || ''}`}
                </span>
                <span className="text-[11px] font-bold text-amber-300">
                  1 AP {isSpecialistSelected ? (locale === 'zh' ? '★ 专长加成' : '★ Match') : ''}
                </span>
              </div>
              <p className="text-xs text-stone-400">
                {selectedBuilding === 'BLD_TABERNACLE'
                  ? locale === 'zh'
                    ? '主持祈祷：大幅降低全营怨言并提升盼望'
                    : 'Lead prayer: calm Unrest & raise Hope'
                  : selectedBuilding === 'BLD_GRANARY'
                  ? locale === 'zh'
                    ? '外出觅泉：带回 +2~3 份口粮与精金'
                    : 'Forage oasis: recover +2-3 Rations & Gold'
                  : selectedBuilding === 'BLD_FORGE_ALTAR'
                  ? locale === 'zh'
                    ? `炉火锻造：打造战备物资（当前 ${suppliesCount}/3）并获精金`
                    : `Craft 1 Supply (${suppliesCount}/3) & salvage Gold`
                  : locale === 'zh'
                  ? '整编哨探：收拢 +35~55 名失散遗民'
                  : 'Scout sands: rally +35-55 stranded Followers'}
              </p>
            </button>

            {/* 卡 3：依据所选建筑呈递独有核心功能卡 */}
            {selectedBuilding === 'BLD_TABERNACLE' && (
              <button
                disabled={!eraCheck.ok}
                onClick={onAdvanceEra}
                className="p-4 rounded-xl border border-yellow-500/70 bg-yellow-950/25 hover:bg-yellow-900/35 disabled:opacity-40 text-left space-y-1.5 cursor-pointer disabled:cursor-not-allowed transition"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-yellow-300 flex items-center gap-1.5">
                    <Crown className="w-4 h-4" />
                    {caravan.era >= 3
                      ? locale === 'zh'
                        ? '已入纪元 III'
                        : 'Era III Active'
                      : locale === 'zh'
                      ? `跃迁纪元 Era ${caravan.era + 1}`
                      : `Advance to Era ${caravan.era + 1}`}
                  </span>
                  {caravan.era < 3 && (
                    <span className="text-xs font-bold text-yellow-300">{eraCheck.cost} 🪙</span>
                  )}
                </div>
                <p className="text-xs text-stone-400">
                  {caravan.era >= 3
                    ? locale === 'zh'
                      ? ERA_DEFS[3].bonusDesc
                      : ERA_DEFS[3].bonusDescEn
                    : eraCheck.ok
                    ? locale === 'zh'
                      ? ERA_DEFS[(caravan.era + 1) as 2 | 3].bonusDesc
                      : ERA_DEFS[(caravan.era + 1) as 2 | 3].bonusDescEn
                    : locale === 'zh'
                    ? eraCheck.reasonZh
                    : eraCheck.reasonEn}
                </p>
              </button>
            )}

            {selectedBuilding === 'BLD_GRANARY' && (
              <button
                disabled={caravan.templeGold < 20 || caravan.rations >= caravan.maxRations}
                onClick={onBuyRations}
                className="p-4 rounded-xl border border-emerald-700/60 bg-emerald-950/25 hover:bg-emerald-900/35 disabled:opacity-40 text-left space-y-1.5 cursor-pointer disabled:cursor-not-allowed transition"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-emerald-300">
                    {locale === 'zh' ? '购置行军干粮 (+2)' : 'Purchase Rations (+2)'}
                  </span>
                  <span className="text-xs font-bold text-yellow-300">20 🪙</span>
                </div>
                <p className="text-xs text-stone-400">
                  {locale === 'zh'
                    ? `立即补充 2 份干粮并消除饥渴战损（上限 ${caravan.maxRations}）。`
                    : `Restore +2 Rations and clear starvation penalty.`}
                </p>
              </button>
            )}

            {selectedBuilding === 'BLD_FORGE_ALTAR' && (
              <div className="flex flex-col gap-2">
                <button
                  disabled={usedAltarRite}
                  onClick={() => setShowUpgradeSkills(true)}
                  className="flex-1 p-3 rounded-xl border border-amber-500/70 bg-amber-950/30 hover:bg-amber-900/40 disabled:opacity-40 text-left cursor-pointer disabled:cursor-not-allowed"
                >
                  <div className="font-bold text-xs text-amber-300 flex items-center justify-between">
                    <span>{locale === 'zh' ? '祭坛神术淬炼 (+1)' : 'Refine Hero Rite (+1)'}</span>
                    <span>{usedAltarRite ? '✓' : locale === 'zh' ? '每次停驻限 1 次' : '1/Camp'}</span>
                  </div>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    disabled={usedAltarRite}
                    onClick={() => {
                      onSabbathHeal();
                      setUsedAltarRite(true);
                    }}
                    className="p-2.5 rounded-xl border border-red-800/60 bg-red-950/20 hover:bg-red-900/30 disabled:opacity-40 text-left text-xs cursor-pointer"
                  >
                    <div className="font-bold text-red-300 flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5" /> {locale === 'zh' ? '膏油疗伤' : 'Heal'}
                    </div>
                    <div className="text-[10px] text-stone-400">+{healPercent}% HP</div>
                  </button>
                  <button
                    disabled={usedAltarRite}
                    onClick={() => {
                      onSabbathCalm();
                      setUsedAltarRite(true);
                    }}
                    className="p-2.5 rounded-xl border border-purple-800/60 bg-purple-950/20 hover:bg-purple-900/30 disabled:opacity-40 text-left text-xs cursor-pointer"
                  >
                    <div className="font-bold text-purple-300 flex items-center gap-1">
                      <Skull className="w-3.5 h-3.5" /> {locale === 'zh' ? '晚祭安抚' : 'Calm'}
                    </div>
                    <div className="text-[10px] text-stone-400">-45 Stress</div>
                  </button>
                </div>
              </div>
            )}

            {selectedBuilding === 'BLD_BARRACKS' && (
              <div className="space-y-2">
                {(['AUX_BENJAMIN_SLINGERS', 'AUX_LEVITE_TRUMPETERS', 'AUX_JUDAH_SPEARMEN'] as AuxiliaryTroopId[]).map(
                  (auxId) => {
                    const def = AUXILIARY_TROOP_DEFS[auxId];
                    const isCurrent = caravan.auxiliary?.id === auxId;
                    const tier = isCurrent ? caravan.auxiliary!.tier : 0;
                    const barracksLv = caravan.buildings.BLD_BARRACKS || 0;
                    const cost = isCurrent
                      ? tier < 3
                        ? def.upgradeCosts[tier - 1]
                        : 0
                      : def.hireGold;
                    const disabled =
                      barracksLv < 1 ||
                      (isCurrent ? tier >= 3 || barracksLv < tier + 1 : caravan.followers <= def.hireFollowersCost) ||
                      caravan.templeGold < cost;
                    return (
                      <button
                        key={auxId}
                        disabled={disabled}
                        onClick={() => onRecruitAuxiliary(auxId)}
                        className={`w-full p-2.5 rounded-xl border text-left transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          isCurrent
                            ? 'border-sky-400 bg-sky-950/40'
                            : 'border-stone-700 bg-stone-900/80 hover:border-sky-500/60'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-sky-200 flex items-center gap-1">
                            {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" />}
                            {locale === 'zh' ? def.name : def.nameEn}
                            {tier > 0 ? ` T${tier}` : ''}
                          </span>
                          <span className="text-yellow-300">
                            {tier >= 3 ? 'MAX' : `${cost}🪙${!isCurrent ? ` · -${def.hireFollowersCost}👥` : ''}`}
                          </span>
                        </div>
                        <div className="text-[10px] text-stone-400 mt-0.5">
                          {locale === 'zh'
                            ? def.tierDesc(Math.min(3, tier + 1)).zh
                            : def.tierDesc(Math.min(3, tier + 1)).en}
                        </div>
                      </button>
                    );
                  }
                )}
              </div>
            )}
          </div>
        )}

        {/* 圣安息日传统祈祷兜底条 + 起行按钮 */}
        <div className="pt-3 border-t border-stone-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-stone-500">
              {locale === 'zh' ? '圣祭神恩（每次大营选 1 项）：' : 'Sabbath Altar Rite (1/Camp):'}
            </span>
            <button
              disabled={usedAltarRite}
              onClick={() => {
                onSabbathHeal();
                setUsedAltarRite(true);
              }}
              className="px-3 py-1 rounded-full bg-red-950/50 hover:bg-red-900/60 disabled:opacity-35 border border-red-700/60 text-red-200 cursor-pointer"
            >
              +{healPercent}% HP
            </button>
            <button
              disabled={usedAltarRite}
              onClick={() => {
                onSabbathCalm();
                setUsedAltarRite(true);
              }}
              className="px-3 py-1 rounded-full bg-purple-950/50 hover:bg-purple-900/60 disabled:opacity-35 border border-purple-700/60 text-purple-200 cursor-pointer"
            >
              -45 Stress
            </button>
            <button
              disabled={usedAltarRite}
              onClick={() => setShowUpgradeSkills(true)}
              className="px-3 py-1 rounded-full bg-amber-950/50 hover:bg-amber-900/60 disabled:opacity-35 border border-amber-700/60 text-amber-200 cursor-pointer"
            >
              {locale === 'zh' ? '+1 淬炼神术' : '+1 Rite'}
            </button>
          </div>

          <button
            onClick={onLeaveCamp}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-stone-950 font-bold text-xs shadow-xl cursor-pointer transition"
          >
            {locale === 'zh' ? '拔营起行 · 继续迁徙 →' : 'Break Camp & March →'}
          </button>
        </div>
      </div>
    </div>
  );
}
