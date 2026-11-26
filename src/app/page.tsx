'use client';

import RoguelikeExpeditionManager from '@/components/run/RoguelikeExpeditionManager';
import { EmberParticles } from '@/components/ui/EmberParticles';
import { GlobalTopBar } from '@/components/ui/GlobalTopBar';
import { useLocale } from '@/game/i18n/translations';

export default function Home() {
  const { locale, toggleLocale } = useLocale();

  return (
    <>
      <EmberParticles />
      <RoguelikeExpeditionManager />
      <GlobalTopBar locale={locale} onToggleLocale={toggleLocale} />
    </>
  );
}
