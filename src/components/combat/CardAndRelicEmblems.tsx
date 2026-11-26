'use client';

import React from 'react';
import { RelicDefinition, Skill } from '@/game/combat/types';

export function SkillEmblem({ skill, className = 'w-8 h-8' }: { skill: Skill; className?: string }) {
  if (skill.detonateBurnPerStack) {
    // 烈火引爆徽章
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="#1c0d07" stroke="#f97316" strokeWidth="1.5" />
        <path d="M20,6 Q29,15 24,25 Q28,22 29,19 Q31,29 20,34 Q9,29 11,19 Q13,23 16,25 Q11,15 20,6 Z" fill="#f97316" stroke="#090705" strokeWidth="1.2" />
        <path d="M20,14 Q24,20 20,29 Q16,20 20,14 Z" fill="#fde047" />
      </svg>
    );
  }

  if (skill.applyStatus?.type === 'BURN' || skill.id === 'SK_BLINDING_GLORY') {
    // 圣火与荣光徽章
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="#1f1208" stroke="#f59e0b" strokeWidth="1.5" />
        <path d="M20,7 L23,16 L32,16 L25,21 L27,31 L20,25 L13,31 L15,21 L8,16 L17,16 Z" fill="#fbbf24" stroke="#090705" strokeWidth="1.2" />
        <circle cx="20" cy="20" r="4" fill="#fef3c7" />
      </svg>
    );
  }

  if (skill.applyStatus?.type === 'STUN' || (skill.displacement && skill.displacement > 0)) {
    // 破城震击 / 击退徽章
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="#1c140a" stroke="#eab308" strokeWidth="1.5" />
        <path d="M10,12 L24,12 L24,20 L10,20 Z" fill="#d97706" stroke="#090705" strokeWidth="1.3" />
        <line x1="17" y1="20" x2="17" y2="33" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M26,18 L33,14 L29,22 L34,25 L26,28" fill="none" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (skill.displacement && skill.displacement < 0) {
    // 拉拽/调遣徽章
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="#0d1d24" stroke="#38bdf8" strokeWidth="1.5" />
        <path d="M29,20 L13,20 M19,13 L12,20 L19,27" fill="none" stroke="#7dd3fc" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="29" cy="20" r="3" fill="#fbbf24" />
      </svg>
    );
  }

  if (skill.applyStatus?.type === 'BLESSING' || skill.stressDelta) {
    // 祝福 / 竖琴安抚徽章
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="#111d1c" stroke="#2dd4bf" strokeWidth="1.5" />
        <path d="M20,8 L23,17 L32,20 L23,23 L20,32 L17,23 L8,20 L17,17 Z" fill="#fde68a" stroke="#090705" strokeWidth="1.2" />
        <circle cx="20" cy="20" r="3" fill="#2dd4bf" />
      </svg>
    );
  }

  if (skill.healAmount || skill.shieldAmount) {
    // 圣盾 / 膏油治疗徽章
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="#0e1726" stroke="#60a5fa" strokeWidth="1.5" />
        <path d="M12,11 L28,11 L27,23 Q20,32 20,32 Q20,32 13,23 Z" fill="#1d4ed8" stroke="#fbbf24" strokeWidth="1.6" />
        <path d="M20,15 L20,25 M15,20 L25,20" stroke="#fef3c7" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  // 利刃/狙击/物理爆发徽章
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#211010" stroke="#ef4444" strokeWidth="1.5" />
      <path d="M12,29 L26,11 L29,14 L15,31 Z" fill="#e5e7eb" stroke="#090705" strokeWidth="1.2" />
      <line x1="11" y1="24" x2="18" y2="31" stroke="#f59e0b" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

export function RelicEmblem({ relic, className = 'w-5 h-5' }: { relic: RelicDefinition; className?: string }) {
  if (relic.synergyTag === 'FIRE_PILLAR') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M12,2 Q19,9 15,16 Q18,14 19,12 Q20,19 12,22 Q4,19 5,12 Q7,15 9,16 Q6,9 12,2 Z" fill="#f97316" stroke="#fde047" strokeWidth="1" />
        <path d="M12,9 Q15,14 12,20 Q9,14 12,9 Z" fill="#fef08a" />
      </svg>
    );
  }

  if (relic.synergyTag === 'MARTYR_REFLECT') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M12,3 L12,21" stroke="#d97706" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M7,8 Q17,6 15,12 Q9,15 16,18" fill="none" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="8" cy="7.5" r="1.4" fill="#fde047" />
      </svg>
    );
  }

  // SHOFAR_ECHO
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4,16 Q9,15 13,10 Q16,6 20,5 L19,12 Q14,15 6,19 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" />
      <path d="M19,4 L21,13" stroke="#fef3c7" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
