'use client';

import React, { useState } from 'react';
import { Globe, Volume2, VolumeX } from 'lucide-react';
import { combatAudio } from '@/game/audio/CombatAudio';
import { Locale } from '@/game/i18n/translations';

export function GlobalTopBar({
  locale,
  onToggleLocale,
}: {
  locale: Locale;
  onToggleLocale: () => void;
}) {
  const [bgmOn, setBgmOn] = useState<boolean>(combatAudio.isBgmPlaying);

  const handleToggleBgm = () => {
    const active = combatAudio.toggleAmbientBgm();
    setBgmOn(active);
  };

  return (
    <div className="fixed bottom-4 right-5 z-50 flex items-center gap-2">
      <button
        onClick={handleToggleBgm}
        title={locale === 'zh' ? '开启/关闭史诗氛围配乐' : 'Toggle Ambient Music'}
        className={`px-3 py-1.5 rounded-full border text-xs flex items-center gap-1.5 backdrop-blur-md transition cursor-pointer ${
          bgmOn
            ? 'bg-amber-950/85 border-amber-500/70 text-amber-300 shadow-lg'
            : 'bg-stone-950/80 border-stone-800 text-stone-400 hover:border-stone-600'
        }`}
      >
        {bgmOn ? <Volume2 className="w-3.5 h-3.5 text-amber-400" /> : <VolumeX className="w-3.5 h-3.5" />}
        <span>{bgmOn ? 'BGM ON' : 'BGM OFF'}</span>
      </button>

      <button
        onClick={onToggleLocale}
        className="px-3 py-1.5 rounded-full bg-stone-950/80 hover:border-amber-500/70 border border-stone-800 text-stone-300 text-xs flex items-center gap-1.5 backdrop-blur-md transition cursor-pointer"
      >
        <Globe className="w-3.5 h-3.5 text-amber-400" />
        <span>{locale === 'zh' ? 'EN / 中文' : '中文 / EN'}</span>
      </button>
    </div>
  );
}
