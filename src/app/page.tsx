'use client';

import RoguelikeExpeditionManager from '@/components/run/RoguelikeExpeditionManager';
import { EmberParticles } from '@/components/ui/EmberParticles';
import { GlobalTopBar } from '@/components/ui/GlobalTopBar';
import { LocaleProvider, useGlobalLocale } from '@/game/i18n/LocaleContext';

function GameShell() {
  const { locale, toggleLocale } = useGlobalLocale();

  return (
    <>
      <EmberParticles />
      <RoguelikeExpeditionManager />
      <GlobalTopBar locale={locale} onToggleLocale={toggleLocale} />
    </>
  );
}

export default function Home() {
  return (
    <LocaleProvider>
      <GameShell />
    </LocaleProvider>
  );
}
