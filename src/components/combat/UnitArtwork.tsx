'use client';

import React from 'react';

export function UnitArtwork({ id, isPlayer }: { id: string; isPlayer: boolean }) {
  // 根据角色 ID 渲染具有暗黑厚涂史诗剪影风格的定制 SVG 角色造型
  if (id === 'HERO_JOSHUA') {
    // 约书亚：持青铜长剑与圆盾的先锋统帅
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        <defs>
          <linearGradient id="joshuaCloak" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#451a03" />
          </linearGradient>
        </defs>
        {/* 披风与身躯 */}
        <path d="M40,42 L78,42 L90,138 L28,138 Z" fill="url(#joshuaCloak)" />
        {/* 头盔与头巾 */}
        <circle cx="58" cy="28" r="14" fill="#d97706" />
        <path d="M44,26 Q58,12 72,26 L70,34 L46,34 Z" fill="#fef3c7" />
        {/* 青铜长剑（高举斜指前方） */}
        <path d="M78,80 L112,20 L116,23 L83,84 Z" fill="#fcd34d" />
        <rect x="73" y="76" width="16" height="4" transform="rotate(30 73 76)" fill="#92400e" />
        {/* 前臂圆盾 */}
        <ellipse cx="44" cy="82" rx="14" ry="22" fill="#78350f" stroke="#f59e0b" strokeWidth="2.5" />
      </svg>
    );
  }

  if (id === 'HERO_CALEB') {
    // 迦勒：双手巨斧狂战征服者
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        <path d="M34,45 L84,45 L94,138 L24,138 Z" fill="#7f1d1d" />
        <circle cx="59" cy="29" r="15" fill="#991b1b" />
        <path d="M45,24 L73,24 L69,36 L49,36 Z" fill="#fde68a" />
        {/* 重型战斧 */}
        <rect x="82" y="25" width="5" height="95" transform="rotate(15 82 25)" fill="#78350f" />
        <path d="M78,24 Q108,16 105,46 Q88,42 78,36 Z" fill="#e5e7eb" stroke="#f59e0b" strokeWidth="1.5" />
      </svg>
    );
  }

  if (id === 'HERO_LEVITE') {
    // 利未大祭司：头戴圣冠，手持冒着金色圣火的金香炉
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        <path d="M42,42 L76,42 L86,138 L32,138 Z" fill="#f8fafc" />
        {/* 胸牌金光 */}
        <rect x="50" y="52" width="18" height="22" rx="2" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.5" />
        <circle cx="59" cy="28" r="13" fill="#e2e8f0" />
        <rect x="49" y="13" width="20" height="7" fill="#fbbf24" />
        {/* 悬垂金香炉与圣火 */}
        <line x1="80" y1="62" x2="96" y2="85" stroke="#fbbf24" strokeWidth="2" />
        <circle cx="96" cy="90" r="8" fill="#d97706" />
        <circle cx="96" cy="80" r="7" fill="#38bdf8" opacity="0.8" />
      </svg>
    );
  }

  if (id === 'HERO_BEZALEL') {
    // 比撒列：肩扛施恩座金约柜的圣所工匠
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        <path d="M38,48 L80,48 L88,138 L30,138 Z" fill="#1e3a8a" />
        <circle cx="58" cy="34" r="13" fill="#93c5fd" />
        {/* 发光金约柜与基路伯翼影 */}
        <rect x="24" y="54" width="68" height="26" rx="3" fill="#f59e0b" stroke="#fef08a" strokeWidth="2" />
        <path d="M34,54 Q46,38 58,52 Q70,38 82,54" fill="none" stroke="#fef08a" strokeWidth="2.5" />
        <line x1="12" y1="74" x2="108" y2="74" stroke="#b45309" strokeWidth="4" />
      </svg>
    );
  }

  if (id === 'ENEMY_ANAK_GIANT') {
    // 亚衲族重装巨人（体型比普通单位大 35%，极具压迫感）
    return (
      <svg viewBox="0 0 150 180" className="w-32 h-40 drop-shadow-[0_14px_18px_rgba(0,0,0,0.95)]">
        <path d="M40,42 L110,42 L126,170 L24,170 Z" fill="#292524" stroke="#7f1d1d" strokeWidth="2" />
        {/* 铜盔与猩红双目 */}
        <path d="M52,38 Q75,8 98,38 Z" fill="#57534e" />
        <circle cx="67" cy="30" r="3" fill="#ef4444" />
        <circle cx="83" cy="30" r="3" fill="#ef4444" />
        {/* 织布机轴般的巨木重锤 */}
        <rect x="18" y="25" width="11" height="135" transform="rotate(-12 18 25)" fill="#44403c" />
        <rect x="8" y="18" width="32" height="24" rx="4" transform="rotate(-12 8 18)" fill="#7f1d1d" />
      </svg>
    );
  }

  if (id === 'ENEMY_AMALEK_RAIDER') {
    // 亚玛力劫掠先锋
    return (
      <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
        <path d="M38,44 L82,44 L92,138 L28,138 Z" fill="#450a0a" />
        <circle cx="60" cy="28" r="14" fill="#7f1d1d" />
        <circle cx="54" cy="27" r="2.5" fill="#fca5a5" />
        {/* 弯刀 */}
        <path d="M38,82 Q12,52 24,22 Q30,52 44,78 Z" fill="#d6d3d1" />
      </svg>
    );
  }

  // 巴力咒术祭司
  return (
    <svg viewBox="0 0 120 150" className="w-24 h-32 drop-shadow-[0_10px_12px_rgba(0,0,0,0.9)]">
      <path d="M42,42 L78,42 L90,138 L30,138 Z" fill="#3b0764" />
      {/* 牛角头冠 */}
      <path d="M46,24 Q36,8 48,14 M74,24 Q84,8 72,14" stroke="#a855f7" strokeWidth="3.5" fill="none" />
      <circle cx="60" cy="28" r="13" fill="#581c87" />
      {/* 邪眼法杖 */}
      <line x1="34" y1="30" x2="34" y2="136" stroke="#6b21a8" strokeWidth="4" />
      <circle cx="34" cy="26" r="8" fill="#c084fc" />
    </svg>
  );
}
