'use client';

import React from 'react';

export function UnitArtwork({ id }: { id: string; isPlayer?: boolean }) {
  if (id === 'HERO_JOSHUA') {
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        <path d="M40,42 L78,42 L90,138 L28,138 Z" fill="#b45309" />
        <circle cx="58" cy="28" r="14" fill="#d97706" />
        <path d="M44,26 Q58,12 72,26 L70,34 L46,34 Z" fill="#fef3c7" />
        <path d="M78,80 L112,20 L116,23 L83,84 Z" fill="#fcd34d" />
        <ellipse cx="44" cy="82" rx="14" ry="22" fill="#78350f" stroke="#f59e0b" strokeWidth="2.5" />
      </svg>
    );
  }

  if (id === 'HERO_CALEB') {
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        <path d="M34,45 L84,45 L94,138 L24,138 Z" fill="#7f1d1d" />
        <circle cx="59" cy="29" r="15" fill="#991b1b" />
        <path d="M45,24 L73,24 L69,36 L49,36 Z" fill="#fde68a" />
        <rect x="82" y="25" width="5" height="95" transform="rotate(15 82 25)" fill="#78350f" />
        <path d="M78,24 Q108,16 105,46 Q88,42 78,36 Z" fill="#e5e7eb" stroke="#f59e0b" strokeWidth="1.5" />
      </svg>
    );
  }

  if (id === 'HERO_LEVITE') {
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        <path d="M42,42 L76,42 L86,138 L32,138 Z" fill="#f8fafc" />
        <rect x="50" y="52" width="18" height="22" rx="2" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.5" />
        <circle cx="59" cy="28" r="13" fill="#e2e8f0" />
        <rect x="49" y="13" width="20" height="7" fill="#fbbf24" />
        <line x1="80" y1="62" x2="96" y2="85" stroke="#fbbf24" strokeWidth="2" />
        <circle cx="96" cy="90" r="8" fill="#d97706" />
        <circle cx="96" cy="80" r="7" fill="#38bdf8" opacity="0.8" />
      </svg>
    );
  }

  if (id === 'HERO_BEZALEL') {
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        <path d="M38,48 L80,48 L88,138 L30,138 Z" fill="#1e3a8a" />
        <circle cx="58" cy="34" r="13" fill="#93c5fd" />
        <rect x="24" y="54" width="68" height="26" rx="3" fill="#f59e0b" stroke="#fef08a" strokeWidth="2" />
        <path d="M34,54 Q46,38 58,52 Q70,38 82,54" fill="none" stroke="#fef08a" strokeWidth="2.5" />
        <line x1="12" y1="74" x2="108" y2="74" stroke="#b45309" strokeWidth="4" />
      </svg>
    );
  }

  if (id === 'HERO_DAVID') {
    // 牧羊少年大卫：背负金色竖琴，手持投石索
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        <path d="M42,44 L76,44 L86,138 L32,138 Z" fill="#065f46" />
        <circle cx="59" cy="28" r="13" fill="#fde68a" />
        <path d="M46,24 Q59,14 72,24" stroke="#d97706" strokeWidth="4" fill="none" />
        {/* 金色竖琴轮廓 */}
        <path d="M24,48 Q16,74 34,84 L38,52 Z" fill="none" stroke="#fbbf24" strokeWidth="3" />
        {/* 投石索飞旋 */}
        <path d="M80,68 Q108,42 96,26" fill="none" stroke="#d6d3d1" strokeWidth="2" />
        <circle cx="96" cy="26" r="4" fill="#38bdf8" />
      </svg>
    );
  }

  if (id === 'HERO_SAMSON') {
    // 拿细耳人参孙：披散长发，高举驴腮骨巨棒
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        <path d="M30,44 L88,44 L98,138 L20,138 Z" fill="#4c1d95" />
        {/* 标志性七绺长发 */}
        <path d="M40,22 L32,64 M46,20 L40,68 M72,20 L78,68 M78,22 L86,64" stroke="#1c1917" strokeWidth="4" />
        <circle cx="59" cy="28" r="15" fill="#d97706" />
        {/* 巨型骨棒 */}
        <path d="M84,78 L106,18 L114,24 L92,84 Z" fill="#f5f5f4" stroke="#a8a29e" strokeWidth="1.5" />
      </svg>
    );
  }

  if (id.includes('GIANT') || id.includes('BOSS')) {
    return (
      <svg viewBox="0 0 150 180" className="w-32 h-40 drop-shadow-[0_14px_18px_rgba(0,0,0,0.95)]">
        <path d="M40,42 L110,42 L126,170 L24,170 Z" fill="#292524" stroke="#b91c1c" strokeWidth="2.5" />
        <path d="M52,38 Q75,8 98,38 Z" fill="#57534e" />
        <circle cx="67" cy="30" r="3.5" fill="#ef4444" />
        <circle cx="83" cy="30" r="3.5" fill="#ef4444" />
        <rect x="18" y="25" width="11" height="135" transform="rotate(-12 18 25)" fill="#44403c" />
        <rect x="8" y="18" width="32" height="24" rx="4" transform="rotate(-12 8 18)" fill="#991b1b" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
      <path d="M38,44 L82,44 L92,138 L28,138 Z" fill="#450a0a" />
      <circle cx="60" cy="28" r="14" fill="#7f1d1d" />
      <circle cx="54" cy="27" r="2.5" fill="#fca5a5" />
      <path d="M38,82 Q12,52 24,22 Q30,52 44,78 Z" fill="#d6d3d1" />
    </svg>
  );
}
