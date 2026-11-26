'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LawDefinition } from '@/game/run/laws';
import { HERO_CATALOG } from '@/game/combat/entities';
import { getHeroText } from '@/game/i18n/gameCatalogEn';
import { Locale } from '@/game/i18n/translations';
import { UnitArtwork } from '@/components/combat/UnitArtwork';
import { Flame, ScrollText, ShieldAlert, Skull, Sparkles } from 'lucide-react';

export function WildernessLawCouncilCard({
  choices,
  enactedCount,
  locale,
  onSelectLaw,
}: {
  choices: [LawDefinition, LawDefinition];
  enactedCount: number;
  locale: Locale;
  onSelectLaw: (law: LawDefinition) => void;
}) {
  const formatDelta = (label: string, val?: number, positiveGood = true) => {
    if (!val) return null;
    const sign = val > 0 ? `+${val}` : `${val}`;
    const isGood = positiveGood ? val > 0 : val < 0;
    return (
      <span
        key={label}
        className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
          isGood
            ? 'bg-emerald-950/60 border-emerald-600/50 text-emerald-300'
            : 'bg-red-950/60 border-red-600/50 text-red-300'
        }`}
      >
        {label} {sign}
      </span>
    );
  };

  return (
    <div className="max-w-4xl w-full mx-auto bg-stone-950/92 border border-amber-700/60 p-7 rounded-2xl space-y-6 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest">
          <ScrollText className="w-4 h-4" />
          <span>
            {locale === 'zh'
              ? `会幕长老议会 · 颁布不可逆《旷野律法典》 (${enactedCount}/4)`
              : `Wilderness Council · Enact Irrevocable Law (${enactedCount}/4)`}
          </span>
        </div>
        <span className="text-[11px] text-stone-400">
          {locale === 'zh' ? '法典一经刻石颁布，整局永久生效且不可撤销' : 'Signed laws are carved in stone for the rest of the run.'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {choices.map((law) => {
          const heroBase = HERO_CATALOG.find((h) => h.id === law.advisorHeroId) || HERO_CATALOG[0];
          const advisor = getHeroText(heroBase, locale);
          const isStrict = law.path === 'STRICT_COVENANT';
          const eff = law.immediateEffect;

          return (
            <motion.button
              key={law.id}
              whileHover={{ y: -5, scale: 1.01 }}
              onClick={() => onSelectLaw(law)}
              className={`p-5 rounded-2xl border-2 text-left flex flex-col justify-between gap-4 transition cursor-pointer shadow-xl ${
                isStrict
                  ? 'bg-gradient-to-b from-[#251513] to-[#120b0a] border-red-800/70 hover:border-amber-400'
                  : 'bg-gradient-to-b from-[#132125] to-[#0b1114] border-sky-800/70 hover:border-amber-400'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      isStrict
                        ? 'bg-red-950 text-red-300 border border-red-700/60'
                        : 'bg-sky-950 text-sky-300 border border-sky-700/60'
                    }`}
                  >
                    {isStrict
                      ? locale === 'zh'
                        ? '圣洁严律'
                        : 'Strict Covenant'
                      : locale === 'zh'
                      ? '恩典牧养'
                      : 'Mercy & Grace'}
                  </span>
                  <span className="text-[10px] text-amber-400 font-bold">
                    {locale === 'zh' ? `建言：${advisor.name}` : `Counsel: ${advisor.name}`}
                  </span>
                </div>

                <div className="flex items-center gap-3 bg-stone-950/60 border border-stone-800/80 rounded-xl p-2.5">
                  <div className="w-12 h-14 shrink-0 flex items-center justify-center">
                    <UnitArtwork id={heroBase.id} />
                  </div>
                  <p className="text-xs italic text-stone-300 leading-relaxed">
                    “{locale === 'zh' ? law.advisorQuote : law.advisorQuoteEn}”
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-amber-200">
                    {locale === 'zh' ? law.title : law.titleEn}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {formatDelta(locale === 'zh' ? '遗民' : 'Host', eff.followersDelta, true)}
                    {formatDelta(locale === 'zh' ? '口粮' : 'Rations', eff.rationsDelta, true)}
                    {formatDelta(locale === 'zh' ? '精金' : 'Gold', eff.templeGoldDelta, true)}
                    {formatDelta(locale === 'zh' ? '盼望' : 'Hope', eff.hopeDelta, true)}
                    {formatDelta(locale === 'zh' ? '怨言' : 'Unrest', eff.murmuringDelta, false)}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-stone-950/80 border border-amber-800/50 space-y-1">
                <div className="text-[10px] text-amber-400 font-bold uppercase flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  {locale === 'zh' ? '整局常驻国策效果' : 'Permanent Campaign Passive'}
                </div>
                <div className="text-xs text-stone-200 leading-snug">
                  {locale === 'zh' ? law.passiveDesc : law.passiveDescEn}
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export function KorahRebellionCard({
  murmuring,
  locale,
  onResolve,
}: {
  murmuring: number;
  locale: Locale;
  onResolve: (choice: 'PURGE' | 'APPEASE') => void;
}) {
  return (
    <div className="max-w-2xl w-full mx-auto bg-stone-950/95 border-2 border-red-600 p-8 rounded-2xl space-y-5 shadow-2xl">
      <div className="flex items-center gap-2 text-red-400 text-xs font-bold uppercase tracking-widest">
        <ShieldAlert className="w-5 h-5" />
        <span>
          {locale === 'zh'
            ? `营地爆发危机 · 怨言达 ${murmuring}%`
            : `Camp Crisis · Unrest Reached ${murmuring}%`}
        </span>
      </div>
      <h2 className="text-2xl font-bold text-red-200">
        {locale === 'zh' ? '可拉党叛乱：营前的质疑风波' : "Korah's Uprising in the Camp"}
      </h2>
      <p className="text-sm text-stone-300 leading-relaxed">
        {locale === 'zh'
          ? '长久的严苛军律与饥渴动摇了营中族长，大坍与亚比兰率众聚于会幕前质问统帅权柄。此刻必须即刻平息风波，否则全营将陷分裂！'
          : 'Sustained harsh decrees and hunger have sparked open defiance outside the Tabernacle. Decisive leadership is needed before the host splinters.'}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        <button
          onClick={() => onResolve('PURGE')}
          className="p-4 rounded-xl border border-red-700 bg-red-950/40 hover:bg-red-900/50 text-left space-y-1.5 cursor-pointer transition"
        >
          <div className="font-bold text-sm text-red-200 flex items-center gap-1.5">
            <Skull className="w-4 h-4 text-red-400" />
            {locale === 'zh' ? '【铁腕肃清叛乱】' : '[Iron Purge of Rebels]'}
          </div>
          <p className="text-xs text-stone-400">
            {locale === 'zh'
              ? '强行清除叛党首恶：遗民 -75，充公精金 +25，怨言压回至 35%。'
              : 'Followers -75, confiscate +25 Gold, reset Unrest to 35%.'}
          </p>
        </button>
        <button
          onClick={() => onResolve('APPEASE')}
          className="p-4 rounded-xl border border-amber-600/70 bg-amber-950/30 hover:bg-amber-900/40 text-left space-y-1.5 cursor-pointer transition"
        >
          <div className="font-bold text-sm text-amber-200 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-400" />
            {locale === 'zh' ? '【开仓抚恤安民】' : '[Open Stores to Appease]'}
          </div>
          <p className="text-xs text-stone-400">
            {locale === 'zh'
              ? '分发储备安抚各支派：口粮 -3、精金 -35，怨言回落至 30%，盼望 +8。'
              : 'Rations -3, Gold -35, calm Unrest to 30% & Hope +8.'}
          </p>
        </button>
      </div>
    </div>
  );
}
