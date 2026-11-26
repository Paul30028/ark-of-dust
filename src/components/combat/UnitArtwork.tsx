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

  if (id === 'HERO_DEBORAH') {
    // 士师底波拉：青金长袍、金色先知冠冕、统帅权杖与棕榈圣叶
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        {/* 棕树枝光环背景 */}
        <path d="M26,56 Q16,28 38,16 Q28,36 36,54 Z" fill="#0d9488" opacity="0.65" />
        <path d="M94,56 Q104,28 82,16 Q92,36 84,54 Z" fill="#0d9488" opacity="0.65" />
        {/* 青金大氅与金色绶带 */}
        <path d="M36,44 L84,44 L94,138 L26,138 Z" fill="#115e59" stroke="#fbbf24" strokeWidth="1.5" />
        <path d="M48,44 L72,44 L64,138 L56,138 Z" fill="#0f766e" />
        <path d="M42,48 L78,96" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
        {/* 先知头纱与金冠 */}
        <path d="M42,26 Q60,12 78,26 L82,46 L38,46 Z" fill="#134e4a" />
        <circle cx="60" cy="29" r="12" fill="#fde68a" />
        <path d="M46,23 Q60,15 74,23 L70,18 L60,13 L50,18 Z" fill="#fbbf24" />
        {/* 统帅金杖与神谕卷轴 */}
        <rect x="28" y="64" width="16" height="22" rx="2" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
        <line x1="90" y1="22" x2="86" y2="132" stroke="#f59e0b" strokeWidth="3.5" />
        <circle cx="90" cy="20" r="6" fill="#fef08a" stroke="#d97706" strokeWidth="2" />
      </svg>
    );
  }

  if (id === 'HERO_ELIJAH') {
    // 先知以利亚：驼毛烈火斗篷、银白先知须发、擎天火杖
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        {/* 烈火外袍与暗红内衬 */}
        <path d="M34,46 L86,46 L96,138 L22,138 Z" fill="#431407" stroke="#ea580c" strokeWidth="1.5" />
        <path d="M44,46 L76,46 L82,138 L38,138 Z" fill="#7c2d12" />
        <path d="M36,46 Q20,76 26,112 L42,84 Z" fill="#c2410c" opacity="0.85" />
        {/* 银白须发与先知面容 */}
        <circle cx="58" cy="28" r="13" fill="#fed7aa" />
        <path d="M44,24 Q58,12 72,24 L74,38 L66,34 L58,48 L50,34 L42,38 Z" fill="#e7e5e4" />
        {/* 烈焰先知杖 */}
        <line x1="92" y1="34" x2="88" y2="136" stroke="#78350f" strokeWidth="4" />
        <path d="M92,6 Q108,22 92,38 Q76,22 92,6 Z" fill="#f97316" />
        <path d="M92,14 Q101,24 92,35 Q83,24 92,14 Z" fill="#fde047" />
        <circle cx="104" cy="14" r="2.5" fill="#fbbf24" />
        <circle cx="78" cy="18" r="2" fill="#fb923c" />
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

  if (id.includes('PRIEST') || id.includes('TASKMASTER')) {
    // 异教祭司/监工：暗紫猩红长袍、弯角诅咒法杖与猩红眼眸
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        <path d="M40,44 L80,44 L90,138 L30,138 Z" fill="#3b0764" stroke="#9333ea" strokeWidth="1.5" />
        <path d="M48,44 L72,44 L66,138 L54,138 Z" fill="#581c87" />
        <path d="M44,24 Q60,8 76,24 L74,40 L46,40 Z" fill="#1e1b4b" />
        <circle cx="55" cy="29" r="2.5" fill="#f43f5e" />
        <circle cx="65" cy="29" r="2.5" fill="#f43f5e" />
        <line x1="26" y1="24" x2="32" y2="134" stroke="#78350f" strokeWidth="3.5" />
        <path d="M16,20 Q26,8 36,20 Q26,28 16,20 Z" fill="#a855f7" stroke="#f43f5e" strokeWidth="1.5" />
      </svg>
    );
  }

  if (id.includes('PHALANX') || id.includes('SHIELD') || id.includes('ELITE')) {
    // 重盾方阵/重甲护卫：高耸青铜塔盾、羽饰铜盔与长戟
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        <path d="M36,44 L84,44 L94,138 L26,138 Z" fill="#451a03" />
        <path d="M46,24 Q60,10 74,24 L72,38 L48,38 Z" fill="#b45309" stroke="#f59e0b" strokeWidth="1.5" />
        <path d="M56,10 L64,10 L62,20 L58,20 Z" fill="#dc2626" />
        <circle cx="56" cy="30" r="2.5" fill="#fca5a5" />
        {/* 巨型青铜塔盾 */}
        <rect x="20" y="50" width="34" height="62" rx="4" fill="#78350f" stroke="#d97706" strokeWidth="2.5" />
        <line x1="88" y1="16" x2="84" y2="136" stroke="#a8a29e" strokeWidth="3" />
        <polygon points="88,6 82,22 94,22" fill="#e7e5e4" />
      </svg>
    );
  }

  if (id.includes('ARCHER')) {
    // 沙漠弓手/弩手：兜帽猎手与弯弓
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        <path d="M40,46 L80,46 L88,138 L32,138 Z" fill="#3f2e1d" />
        <path d="M44,24 Q60,10 76,24 L78,42 L42,42 Z" fill="#292524" />
        <circle cx="56" cy="29" r="2.5" fill="#f87171" />
        <path d="M30,44 Q10,74 30,104" fill="none" stroke="#d97706" strokeWidth="3.5" />
        <line x1="30" y1="44" x2="30" y2="104" stroke="#e7e5e4" strokeWidth="1" />
        <line x1="16" y1="74" x2="54" y2="74" stroke="#fca5a5" strokeWidth="2" />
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
