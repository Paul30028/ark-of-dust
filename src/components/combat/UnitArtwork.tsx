'use client';

import React, { useId } from 'react';

// 若 public/art/ 下存在对应高精手绘立绘则优先采用，缺省使用暗黑哥特墨线矢量立绘兜底
const PAINTED_SPRITE_MAP: Record<string, string> = {
  HERO_LEVITE: '/art/hero_levite.png',
};

export function UnitArtwork({ id }: { id: string; isPlayer?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const spriteSrc = PAINTED_SPRITE_MAP[id];

  if (spriteSrc) {
    return (
      <img
        src={spriteSrc}
        alt={id}
        draggable={false}
        className="w-28 h-36 max-w-full max-h-full object-contain object-bottom drop-shadow-[0_12px_16px_rgba(0,0,0,0.95)] select-none pointer-events-none"
      />
    );
  }

  if (id === 'HERO_JOSHUA') {
    // 约书亚：暗黑青铜鳞甲、猩红战盔翎羽、日轮重盾与青铜长剑（面朝右侧战线）
    return (
      <svg viewBox="0 0 130 165" className="w-28 h-36 max-w-full max-h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.95)]">
        <defs>
          <linearGradient id={`${uid}-cloak`} x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#991b1b" />
            <stop offset="55%" stopColor="#450a0a" />
            <stop offset="100%" stopColor="#140404" />
          </linearGradient>
          <linearGradient id={`${uid}-bronze`} x1="0.8" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="45%" stopColor="#92400e" />
            <stop offset="100%" stopColor="#271204" />
          </linearGradient>
          <linearGradient id={`${uid}-blade`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
        </defs>
        <ellipse cx="64" cy="157" rx="34" ry="5" fill="#090705" opacity="0.65" />
        {/* 破损披风 */}
        <path d="M46,48 L14,142 L24,136 L30,148 L44,138 L50,146 L58,52 Z" fill={`url(#${uid}-cloak)`} stroke="#090705" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M44,58 L26,130 M49,64 L36,132" stroke="#090705" strokeWidth="1.6" opacity="0.7" />
        {/* 战靴与护腿 */}
        <path d="M48,116 L40,154 L55,154 L59,122 Z" fill="#1c1917" stroke="#090705" strokeWidth="2.2" />
        <path d="M72,114 L82,154 L96,154 L84,116 Z" fill="#292524" stroke="#090705" strokeWidth="2.2" />
        <path d="M44,130 L57,130 M76,128 L89,128" stroke="#b45309" strokeWidth="2.2" />
        {/* 胸甲与皮甲战裙 */}
        <path d="M45,50 L85,48 L92,118 L40,120 Z" fill={`url(#${uid}-bronze)`} stroke="#090705" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M44,96 L88,96 L92,120 L78,114 L68,122 L58,113 L42,120 Z" fill="#451a03" stroke="#090705" strokeWidth="2" />
        <path d="M48,62 Q66,68 83,60 M47,74 Q66,80 84,72 M46,86 Q66,92 86,84" fill="none" stroke="#090705" strokeWidth="1.8" />
        <path d="M42,50 L86,48 L88,58 L40,60 Z" fill="#78350f" stroke="#090705" strokeWidth="2" />
        {/* 右臂持剑前指 */}
        <path d="M80,54 L100,72 L92,82 L75,64 Z" fill="#78350f" stroke="#090705" strokeWidth="2.2" />
        <path d="M90,74 L122,18 L125,25 L96,80 Z" fill={`url(#${uid}-blade)`} stroke="#090705" strokeWidth="2.1" strokeLinejoin="round" />
        <line x1="95" y1="73" x2="120" y2="25" stroke="#090705" strokeWidth="1.1" opacity="0.6" />
        <path d="M84,68 L100,82" stroke="#fbbf24" strokeWidth="4.2" strokeLinecap="round" />
        {/* 羽冠青铜战盔与深邃眼影 */}
        <path d="M42,16 Q60,4 74,20 L58,24 Q52,16 42,16 Z" fill="#b91c1c" stroke="#090705" strokeWidth="2" />
        <path d="M51,24 Q65,12 79,24 L80,45 L50,45 Z" fill={`url(#${uid}-bronze)`} stroke="#090705" strokeWidth="2.4" />
        <path d="M56,28 L77,28 L75,44 L55,44 Z" fill="#090705" />
        <line x1="65" y1="22" x2="65" y2="44" stroke="#d97706" strokeWidth="2.2" />
        <path d="M59,34 L63,33 M68,33 L73,34" stroke="#fef08a" strokeWidth="2" strokeLinecap="round" />
        {/* 日轮重盾（略微破损缺口） */}
        <path d="M22,52 L55,49 L53,104 L38,118 L22,102 L26,84 L20,78 Z" fill="#291509" stroke="#f59e0b" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M26,56 L50,54 L49,100 L38,112 L26,99 Z" fill="none" stroke="#090705" strokeWidth="2" />
        <circle cx="38" cy="79" r="7" fill="#d97706" stroke="#090705" strokeWidth="1.8" />
        <path d="M38,66 L38,72 M38,86 L38,92 M27,79 L31,79 M45,79 L49,79" stroke="#fbbf24" strokeWidth="1.6" />
      </svg>
    );
  }

  if (id === 'HERO_CALEB') {
    // 迦勒：狼裘猩红披风、狂战头巾、双手重型裂颅战斧
    return (
      <svg viewBox="0 0 130 165" className="w-28 h-36 max-w-full max-h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.95)]">
        <defs>
          <linearGradient id={`${uid}-cloak`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#b91c1c" />
            <stop offset="60%" stopColor="#450a0a" />
            <stop offset="100%" stopColor="#0f0404" />
          </linearGradient>
          <linearGradient id={`${uid}-steel`} x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f5f5f4" />
            <stop offset="50%" stopColor="#78716c" />
            <stop offset="100%" stopColor="#1c1917" />
          </linearGradient>
        </defs>
        <ellipse cx="64" cy="157" rx="35" ry="5" fill="#090705" opacity="0.65" />
        {/* 猩红撕裂战袍与头巾飘带 */}
        <path d="M36,46 L16,144 L34,136 L44,148 L56,140 L60,50 Z" fill={`url(#${uid}-cloak)`} stroke="#090705" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M46,24 Q24,22 14,34 L28,34 L20,42 L46,31 Z" fill="#991b1b" stroke="#090705" strokeWidth="1.8" />
        {/* 双足扎腿站桩 */}
        <path d="M42,114 L34,154 L50,154 L56,118 Z" fill="#1c1917" stroke="#090705" strokeWidth="2.3" />
        <path d="M72,114 L84,154 L100,154 L86,112 Z" fill="#292524" stroke="#090705" strokeWidth="2.3" />
        <path d="M39,132 L52,136 M78,132 L92,130" stroke="#78350f" strokeWidth="3" />
        {/* 重革胸铠与兽皮肩裘 */}
        <path d="M38,48 L88,46 L90,118 L40,118 Z" fill="#292524" stroke="#090705" strokeWidth="2.5" />
        <path d="M42,52 L84,96 M84,52 L42,96" stroke="#78350f" strokeWidth="4.2" />
        <path d="M42,52 L84,96 M84,52 L42,96" stroke="#b45309" strokeWidth="1.2" />
        <path d="M32,48 L50,38 L62,48 L74,40 L92,48 L84,64 L72,57 L62,64 L48,57 L36,64 Z" fill="#57534e" stroke="#090705" strokeWidth="2.2" />
        {/* 深阴影战面与络腮胡 */}
        <path d="M50,22 L76,20 L78,44 L64,52 L50,42 Z" fill="#b47c52" stroke="#090705" strokeWidth="2.3" />
        <path d="M50,23 L76,22 L76,34 L50,35 Z" fill="#090705" />
        <path d="M48,20 L78,20 L77,26 L48,27 Z" fill="#dc2626" stroke="#090705" strokeWidth="1.8" />
        <path d="M51,36 L64,54 L76,36 L72,48 L64,58 L55,48 Z" fill="#1c1917" stroke="#090705" strokeWidth="1.6" />
        <line x1="69" y1="30" x2="74" y2="31" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
        {/* 双手紧握巨型新月战斧 */}
        <path d="M34,136 L102,16 L108,20 L40,140 Z" fill="#451a03" stroke="#090705" strokeWidth="2.2" />
        <path d="M84,22 Q126,12 118,58 Q100,44 82,42 L90,32 Z" fill={`url(#${uid}-steel)`} stroke="#090705" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M112,24 Q118,38 113,52" fill="none" stroke="#fef3c7" strokeWidth="1.6" />
        <path d="M76,56 L88,68" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
        <path d="M56,74 L68,86" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'HERO_BEZALEL') {
    // 比撒列：幽蓝圣所兜帽大匠、铜革工匠围裙、双翼基路伯约柜金匣
    return (
      <svg viewBox="0 0 130 165" className="w-28 h-36 max-w-full max-h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.95)]">
        <defs>
          <linearGradient id={`${uid}-robe`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="65%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#050814" />
          </linearGradient>
          <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="45%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#451a03" />
          </linearGradient>
          <radialGradient id={`${uid}-aura`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="64" cy="157" rx="34" ry="5" fill="#090705" opacity="0.65" />
        {/* 长袍下摆与草鞋 */}
        <path d="M46,144 L44,155 L56,155 L58,144 Z M72,144 L74,155 L86,155 L84,144 Z" fill="#1c1917" stroke="#090705" strokeWidth="2" />
        <path d="M36,44 L90,44 L100,148 L78,144 L64,150 L48,144 L26,148 Z" fill={`url(#${uid}-robe)`} stroke="#090705" strokeWidth="2.5" strokeLinejoin="round" />
        {/* 匠人皮围裙与圣衣金边 */}
        <path d="M48,46 L78,46 L82,134 L44,134 Z" fill="#451a03" stroke="#090705" strokeWidth="2.1" />
        <path d="M38,48 L50,140 M88,48 L76,140" stroke="#d97706" strokeWidth="2.2" />
        {/* 深邃兜帽阴影与银须 */}
        <path d="M42,24 Q63,4 84,24 L86,50 L40,50 Z" fill="#0f172a" stroke="#090705" strokeWidth="2.4" />
        <path d="M49,26 Q63,14 77,26 L75,44 L51,44 Z" fill="#090705" />
        <path d="M52,37 L64,56 L74,37 L70,48 L64,54 L57,48 Z" fill="#cbd5e1" stroke="#090705" strokeWidth="1.5" />
        <line x1="56" y1="30" x2="60" y2="30" stroke="#fef08a" strokeWidth="2.1" strokeLinecap="round" />
        <line x1="67" y1="30" x2="71" y2="30" stroke="#fef08a" strokeWidth="2.1" strokeLinecap="round" />
        {/* 圣约光晕与抬扛圣匣 */}
        <circle cx="66" cy="70" r="30" fill={`url(#${uid}-aura)`} />
        <line x1="12" y1="88" x2="118" y2="80" stroke="#78350f" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="12" y1="88" x2="118" y2="80" stroke="#f59e0b" strokeWidth="1.2" />
        <path d="M28,64 L100,58 L98,86 L30,92 Z" fill={`url(#${uid}-gold)`} stroke="#090705" strokeWidth="2.3" />
        <path d="M34,68 L94,63 L93,81 L35,86 Z" fill="#451a03" opacity="0.55" stroke="#090705" strokeWidth="1.4" />
        {/* 双基路伯展翼 */}
        <path d="M36,62 Q48,36 64,58 Q78,34 92,58 L82,58 Q74,48 64,60 Q54,48 44,61 Z" fill={`url(#${uid}-gold)`} stroke="#090705" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }

  if (id === 'HERO_DAVID') {
    // 大卫：伯利恒牧羊行者斗篷、弯角竖琴与回旋蓝石投石索
    return (
      <svg viewBox="0 0 130 165" className="w-28 h-36 max-w-full max-h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.95)]">
        <defs>
          <linearGradient id={`${uid}-cloak`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#065f46" />
            <stop offset="65%" stopColor="#064e3b" />
            <stop offset="100%" stopColor="#021912" />
          </linearGradient>
        </defs>
        <ellipse cx="64" cy="157" rx="32" ry="5" fill="#090705" opacity="0.65" />
        {/* 飞扬墨绿行者斗篷 */}
        <path d="M44,46 L14,132 L26,128 L34,142 L48,130 L56,48 Z" fill={`url(#${uid}-cloak)`} stroke="#090705" strokeWidth="2.3" strokeLinejoin="round" />
        {/* 矫健轻甲步履 */}
        <path d="M50,114 L42,154 L54,154 L60,118 Z" fill="#1c1917" stroke="#090705" strokeWidth="2.1" />
        <path d="M70,114 L82,154 L94,154 L82,116 Z" fill="#292524" stroke="#090705" strokeWidth="2.1" />
        {/* 牧羊短袍与斜挎革囊带 */}
        <path d="M46,48 L82,48 L86,120 L44,122 Z" fill={`url(#${uid}-cloak)`} stroke="#090705" strokeWidth="2.4" />
        <path d="M46,52 L82,92" stroke="#78350f" strokeWidth="5" />
        <path d="M44,90 L84,90" stroke="#92400e" strokeWidth="4" />
        {/* 暗影青年轮廓与披风裹头巾 */}
        <path d="M50,24 L75,22 L76,42 L64,46 L52,40 Z" fill="#d6a374" stroke="#090705" strokeWidth="2.1" />
        <path d="M48,22 Q63,8 78,22 L78,34 L48,34 Z" fill="#090705" />
        <path d="M45,23 Q63,11 80,23 L76,27 L49,27 Z" fill="#b45309" stroke="#090705" strokeWidth="1.8" />
        <line x1="67" y1="30" x2="72" y2="30" stroke="#fef08a" strokeWidth="2" strokeLinecap="round" />
        {/* 金弦圣琴（左胸怀抱） */}
        <path d="M18,52 Q8,80 34,94 L42,88 L40,52 L32,62 Q22,68 24,52 Z" fill="#451a03" stroke="#fbbf24" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="26" y1="58" x2="29" y2="86" stroke="#fef08a" strokeWidth="1.1" />
        <line x1="31" y1="56" x2="34" y2="88" stroke="#fef08a" strokeWidth="1.1" />
        <line x1="36" y1="56" x2="37" y2="89" stroke="#fef08a" strokeWidth="1.1" />
        {/* 右手挥甩投石索与青色约旦河圆石 */}
        <path d="M80,54 L98,42 L103,48 L84,62 Z" fill="#78350f" stroke="#090705" strokeWidth="2" />
        <path d="M98,42 Q122,12 88,16 Q72,18 98,42" fill="none" stroke="#d6d3d1" strokeWidth="1.9" />
        <path d="M78,22 Q100,4 118,22" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="88" cy="16" r="5" fill="#38bdf8" stroke="#090705" strokeWidth="1.8" />
        <circle cx="87" cy="15" r="2" fill="#e0f2fe" />
      </svg>
    );
  }

  if (id === 'HERO_SAMSON') {
    // 参孙：七绺黑发狂狮之姿、断链重臂、巨型驴腮骨棒
    return (
      <svg viewBox="0 0 130 165" className="w-28 h-36 max-w-full max-h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.95)]">
        <defs>
          <linearGradient id={`${uid}-tunic`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#581c87" />
            <stop offset="65%" stopColor="#2e1065" />
            <stop offset="100%" stopColor="#090514" />
          </linearGradient>
        </defs>
        <ellipse cx="64" cy="157" rx="38" ry="5.5" fill="#090705" opacity="0.7" />
        {/* 狂舞七绺黑发背景 */}
        <path d="M46,18 L24,62 M50,16 L32,72 M54,18 L40,76 M76,18 L92,70 M80,20 L102,62" stroke="#090705" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M46,18 L24,62 M76,18 L92,70" stroke="#334155" strokeWidth="1.4" strokeLinecap="round" />
        {/* 粗壮战靴 */}
        <path d="M40,116 L32,155 L50,155 L54,120 Z" fill="#1c1917" stroke="#090705" strokeWidth="2.4" />
        <path d="M74,116 L84,155 L102,155 L88,118 Z" fill="#292524" stroke="#090705" strokeWidth="2.4" />
        {/* 紫金战裙与巨肩躯干 */}
        <path d="M36,46 L94,46 L98,128 L76,120 L65,130 L52,120 L30,128 Z" fill={`url(#${uid}-tunic)`} stroke="#090705" strokeWidth="2.6" />
        <path d="M38,48 L92,48 L86,86 L44,86 Z" fill="#7c2d12" stroke="#090705" strokeWidth="2" />
        <path d="M44,84 L86,84" stroke="#f59e0b" strokeWidth="4" />
        {/* 碎裂青铜镣铐（双腕与垂链） */}
        <path d="M22,64 L38,52 L44,64 L32,76 Z" fill="#b47c52" stroke="#090705" strokeWidth="2.1" />
        <rect x="20" y="68" width="14" height="8" transform="rotate(-24 20 68)" fill="#57534e" stroke="#090705" strokeWidth="1.8" />
        <path d="M22,76 L16,96" stroke="#a8a29e" strokeWidth="2.4" strokeDasharray="3 3" />
        {/* 怒吼刚毅暗影头颅 */}
        <path d="M49,20 L79,20 L80,45 L64,52 L48,44 Z" fill="#b47c52" stroke="#090705" strokeWidth="2.3" />
        <path d="M49,21 L79,21 L79,34 L49,34 Z" fill="#090705" />
        <path d="M51,37 L64,54 L78,37 L73,50 L64,56 L55,50 Z" fill="#090705" />
        <line x1="69" y1="29" x2="75" y2="30" stroke="#fef08a" strokeWidth="2.2" strokeLinecap="round" />
        {/* 右手高举巨型驴腮骨战棒 */}
        <path d="M84,54 L102,74 L92,82 L78,64 Z" fill="#b47c52" stroke="#090705" strokeWidth="2" />
        <path d="M90,74 L112,12 Q126,18 120,34 L98,82 Z" fill="#e7e5e4" stroke="#090705" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M114,22 L119,24 M110,30 L116,32 M106,38 L112,40" stroke="#090705" strokeWidth="2" />
      </svg>
    );
  }

  if (id === 'HERO_DEBORAH') {
    // 士师底波拉：棕树背影轮廓、金冠青金律法袍、判例卷轴与青铜天雷权杖
    return (
      <svg viewBox="0 0 130 165" className="w-28 h-36 max-w-full max-h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.95)]">
        <defs>
          <linearGradient id={`${uid}-teal`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f766e" />
            <stop offset="60%" stopColor="#134e4a" />
            <stop offset="100%" stopColor="#042220" />
          </linearGradient>
        </defs>
        <ellipse cx="64" cy="157" rx="34" ry="5" fill="#090705" opacity="0.65" />
        {/* 棕树圣叶暗影光环 */}
        <path d="M36,64 Q10,32 32,12 Q26,38 42,60 Z" fill="#0d9488" opacity="0.55" stroke="#090705" strokeWidth="1.6" />
        <path d="M90,64 Q116,32 94,12 Q100,38 84,60 Z" fill="#0d9488" opacity="0.55" stroke="#090705" strokeWidth="1.6" />
        {/* 庄重长袍 */}
        <path d="M38,44 L88,44 L98,150 L74,146 L63,152 L50,146 L28,150 Z" fill={`url(#${uid}-teal)`} stroke="#090705" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M54,46 L72,46 L67,150 L59,150 Z" fill="#042f2e" stroke="#f59e0b" strokeWidth="1.5" />
        <path d="M42,50 L84,96" stroke="#f59e0b" strokeWidth="4.2" />
        {/* 金冠头纱与冷冽眼眸 */}
        <path d="M44,24 Q63,8 82,24 L86,46 L40,46 Z" fill="#042f2e" stroke="#090705" strokeWidth="2.2" />
        <path d="M51,24 L75,24 L73,42 L63,46 L53,42 Z" fill="#fde68a" stroke="#090705" strokeWidth="1.8" />
        <path d="M51,24 L75,24 L75,33 L51,33 Z" fill="#090705" />
        <path d="M46,22 L54,14 L63,9 L72,14 L80,22 L73,24 L53,24 Z" fill="#fbbf24" stroke="#090705" strokeWidth="1.8" />
        <line x1="66" y1="30" x2="71" y2="30" stroke="#67e8f9" strokeWidth="2" strokeLinecap="round" />
        <line x1="56" y1="30" x2="60" y2="30" stroke="#67e8f9" strokeWidth="2" strokeLinecap="round" />
        {/* 左手律法卷轴 */}
        <path d="M22,68 L42,66 L40,94 L20,96 Z" fill="#fef3c7" stroke="#090705" strokeWidth="2" />
        <circle cx="30" cy="84" r="3.5" fill="#991b1b" stroke="#090705" strokeWidth="1.2" />
        {/* 右手统帅天雷权杖 */}
        <line x1="98" y1="24" x2="90" y2="152" stroke="#d97706" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M98,10 L108,22 L98,34 L88,22 Z" fill="#fef08a" stroke="#090705" strokeWidth="2" />
        <circle cx="98" cy="22" r="4.5" fill="#22d3ee" stroke="#090705" strokeWidth="1.4" />
      </svg>
    );
  }

  if (id === 'HERO_ELIJAH') {
    // 先知以利亚：驼毛灰烬长袍、乱发银髯、迦密天火木杖
    return (
      <svg viewBox="0 0 130 165" className="w-28 h-36 max-w-full max-h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.95)]">
        <defs>
          <linearGradient id={`${uid}-camel`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7c2d12" />
            <stop offset="55%" stopColor="#431407" />
            <stop offset="100%" stopColor="#140703" />
          </linearGradient>
          <radialGradient id={`${uid}-fire`} cx="0.5" cy="0.6" r="0.5">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#b91c1c" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="64" cy="157" rx="34" ry="5" fill="#090705" opacity="0.65" />
        {/* 烈焰余烬火晕 */}
        <circle cx="100" cy="26" r="24" fill={`url(#${uid}-fire)`} opacity="0.7" />
        {/* 驼毛破损斗篷 */}
        <path d="M36,46 L14,136 L28,128 L34,146 L50,136 L60,148 L96,144 L86,46 Z" fill={`url(#${uid}-camel)`} stroke="#090705" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M48,48 L76,48 L80,144 L44,144 Z" fill="#291206" stroke="#ea580c" strokeWidth="1.4" />
        <path d="M40,86 L82,86" stroke="#78350f" strokeWidth="4.5" />
        {/* 疾风乱发银髯先知头像 */}
        <path d="M44,24 Q30,28 24,42 L44,40 Z" fill="#cbd5e1" stroke="#090705" strokeWidth="1.8" />
        <path d="M48,20 L74,20 L74,40 L62,46 L48,40 Z" fill="#d6a374" stroke="#090705" strokeWidth="2.1" />
        <path d="M48,20 L74,20 L74,32 L48,32 Z" fill="#090705" />
        <path d="M48,34 L62,64 L74,34 L68,54 L62,70 L54,54 Z" fill="#e7e5e4" stroke="#090705" strokeWidth="1.7" />
        <line x1="65" y1="28" x2="71" y2="28" stroke="#fb923c" strokeWidth="2.2" strokeLinecap="round" />
        {/* 迦密天火木杖 */}
        <path d="M90,152 L96,68 L102,42 L98,42 L94,68 L87,152 Z" fill="#291206" stroke="#090705" strokeWidth="2.4" />
        <path d="M100,4 Q120,26 100,46 Q80,26 100,4 Z" fill="#ea580c" stroke="#090705" strokeWidth="2" />
        <path d="M100,15 Q110,28 100,41 Q90,28 100,15 Z" fill="#fde047" />
        <circle cx="114" cy="14" r="2.2" fill="#fbbf24" />
        <circle cx="84" cy="18" r="2" fill="#fb923c" />
      </svg>
    );
  }

  // 以下为敌方剪影：全部朝左侧（英雄阵地）冲锋与瞄准！
  if (id.includes('GIANT') || id.includes('BOSS')) {
    return (
      <svg viewBox="0 0 160 185" className="w-32 h-40 max-w-full max-h-full drop-shadow-[0_14px_18px_rgba(0,0,0,0.95)]">
        <defs>
          <linearGradient id={`${uid}-plate`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#92400e" />
            <stop offset="55%" stopColor="#292524" />
            <stop offset="100%" stopColor="#0c0a09" />
          </linearGradient>
        </defs>
        <ellipse cx="82" cy="176" rx="46" ry="6" fill="#090705" opacity="0.72" />
        {/* 破败王袍与巨甲柱腿 */}
        <path d="M46,126 L36,174 L58,174 L66,128 Z M94,126 L104,174 L126,174 L112,126 Z" fill="#1c1917" stroke="#090705" strokeWidth="2.6" />
        <path d="M38,44 L120,44 L132,148 L104,140 L82,154 L58,140 L28,148 Z" fill={`url(#${uid}-plate)`} stroke="#090705" strokeWidth="3" strokeLinejoin="round" />
        <path d="M46,56 L112,56 L106,122 L52,122 Z" fill="#1c1917" stroke="#b91c1c" strokeWidth="2" />
        {/* 巨型双角肩甲 */}
        <path d="M26,48 L56,36 L58,64 L28,60 Z M132,48 L102,36 L100,64 L130,60 Z" fill="#78350f" stroke="#090705" strokeWidth="2.5" />
        {/* 角盔暴君面甲（左凝视红眸） */}
        <path d="M42,14 Q52,32 60,34 M118,14 Q108,32 100,34" stroke="#d97706" strokeWidth="5.5" strokeLinecap="round" fill="none" />
        <path d="M54,18 L104,18 L102,48 L56,48 Z" fill="#451a03" stroke="#090705" strokeWidth="2.6" />
        <path d="M58,24 L98,24 L94,44 L60,44 Z" fill="#090705" />
        <line x1="65" y1="32" x2="72" y2="33" stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="78" y1="33" x2="84" y2="32" stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round" />
        {/* 左侧高举血锈攻城巨斧/铁锤 */}
        <path d="M26,158 L14,22 L24,20 L36,156 Z" fill="#292524" stroke="#090705" strokeWidth="2.4" />
        <path d="M2,18 L38,14 L34,48 L6,44 Z" fill="#7f1d1d" stroke="#f59e0b" strokeWidth="2.2" />
      </svg>
    );
  }

  if (id.includes('PRIEST') || id.includes('TASKMASTER')) {
    return (
      <svg viewBox="0 0 130 165" className="w-28 h-36 max-w-full max-h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.95)]">
        <defs>
          <linearGradient id={`${uid}-shroud`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#581c87" />
            <stop offset="60%" stopColor="#2e1065" />
            <stop offset="100%" stopColor="#090514" />
          </linearGradient>
        </defs>
        <ellipse cx="66" cy="157" rx="34" ry="5" fill="#090705" opacity="0.65" />
        {/* 异端咒袍 */}
        <path d="M40,46 L94,46 L104,150 L82,144 L66,152 L50,144 L32,150 Z" fill={`url(#${uid}-shroud)`} stroke="#090705" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M54,48 L78,48 L72,148 L60,148 Z" fill="#1e1b4b" stroke="#a855f7" strokeWidth="1.4" />
        {/* 胡狼双角黑兜帽与洋红鬼眸 */}
        <path d="M52,22 L46,4 L58,18 M76,22 L84,4 L70,18" fill="#090705" stroke="#7e22ce" strokeWidth="1.4" />
        <path d="M48,22 Q66,10 84,22 L84,46 L48,46 Z" fill="#090514" stroke="#090705" strokeWidth="2.3" />
        <line x1="55" y1="32" x2="61" y2="33" stroke="#f43f5e" strokeWidth="2.3" strokeLinecap="round" />
        <line x1="67" y1="33" x2="73" y2="32" stroke="#f43f5e" strokeWidth="2.3" strokeLinecap="round" />
        {/* 左侧前伸邪毒紫晶权杖 */}
        <line x1="22" y1="28" x2="32" y2="148" stroke="#291509" strokeWidth="4.2" />
        <path d="M10,24 L22,8 L34,24 L22,36 Z" fill="#a855f7" stroke="#090705" strokeWidth="2" />
        <circle cx="22" cy="22" r="4" fill="#f43f5e" />
      </svg>
    );
  }

  if (id.includes('PHALANX') || id.includes('SHIELD') || id.includes('ELITE')) {
    return (
      <svg viewBox="0 0 130 165" className="w-28 h-36 max-w-full max-h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.95)]">
        <defs>
          <linearGradient id={`${uid}-armor`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#b45309" />
            <stop offset="55%" stopColor="#451a03" />
            <stop offset="100%" stopColor="#140903" />
          </linearGradient>
        </defs>
        <ellipse cx="64" cy="157" rx="34" ry="5" fill="#090705" opacity="0.65" />
        {/* 重步兵腿甲 */}
        <path d="M46,116 L38,154 L52,154 L58,118 Z M74,116 L82,154 L96,154 L86,118 Z" fill="#1c1917" stroke="#090705" strokeWidth="2.2" />
        <path d="M42,48 L92,48 L94,122 L40,122 Z" fill={`url(#${uid}-armor)`} stroke="#090705" strokeWidth="2.5" />
        {/* 红缨青铜战盔 */}
        <path d="M58,12 Q74,4 88,20 L70,22 Z" fill="#dc2626" stroke="#090705" strokeWidth="1.8" />
        <path d="M50,24 Q65,12 80,24 L80,45 L50,45 Z" fill={`url(#${uid}-armor)`} stroke="#090705" strokeWidth="2.3" />
        <path d="M52,29 L72,29 L70,43 L52,43 Z" fill="#090705" />
        <line x1="55" y1="34" x2="61" y2="34" stroke="#fca5a5" strokeWidth="2.1" strokeLinecap="round" />
        {/* 朝左穿刺长矛 */}
        <line x1="16" y1="54" x2="112" y2="76" stroke="#78716c" strokeWidth="3.6" />
        <polygon points="4,51 22,45 20,61" fill="#e7e5e4" stroke="#090705" strokeWidth="1.8" />
        {/* 左侧前护大型青铜塔盾 */}
        <path d="M22,48 L56,52 L54,114 L36,126 L20,112 Z" fill="#291509" stroke="#f59e0b" strokeWidth="2.4" strokeLinejoin="round" />
        <circle cx="38" cy="82" r="6" fill="#d97706" stroke="#090705" strokeWidth="1.6" />
      </svg>
    );
  }

  if (id.includes('ARCHER')) {
    return (
      <svg viewBox="0 0 130 165" className="w-28 h-36 max-w-full max-h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.95)]">
        <ellipse cx="66" cy="157" rx="32" ry="5" fill="#090705" opacity="0.65" />
        {/* 背部箭壶 */}
        <path d="M84,42 L98,38 L92,82 L78,78 Z" fill="#451a03" stroke="#090705" strokeWidth="2" />
        <path d="M88,38 L92,28 M94,40 L99,30" stroke="#e7e5e4" strokeWidth="1.8" />
        {/* 轻甲双腿与沙漠长衣 */}
        <path d="M50,116 L40,154 L52,154 L60,118 Z M72,116 L84,154 L96,154 L84,118 Z" fill="#1c1917" stroke="#090705" strokeWidth="2.1" />
        <path d="M46,48 L86,48 L92,130 L40,130 Z" fill="#3f2e1d" stroke="#090705" strokeWidth="2.4" />
        {/* 裹面暗影狙击手兜帽 */}
        <path d="M48,22 Q64,10 80,22 L82,44 L46,44 Z" fill="#1c1917" stroke="#090705" strokeWidth="2.2" />
        <path d="M48,28 L66,28 L64,38 L48,38 Z" fill="#090705" />
        <line x1="52" y1="33" x2="58" y2="33" stroke="#ef4444" strokeWidth="2.1" strokeLinecap="round" />
        {/* 朝左满张复合战弓 */}
        <path d="M28,42 Q6,78 28,114" fill="none" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
        <line x1="28" y1="42" x2="28" y2="114" stroke="#e7e5e4" strokeWidth="1.2" />
        <line x1="10" y1="78" x2="54" y2="78" stroke="#fca5a5" strokeWidth="2.2" />
        <polygon points="4,78 14,74 14,82" fill="#f87171" />
      </svg>
    );
  }

  // 默认：亚玛力/旷野劫掠者（弯刀面朝左侧）
  return (
    <svg viewBox="0 0 130 165" className="w-28 h-36 max-w-full max-h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.95)]">
      <ellipse cx="66" cy="157" rx="34" ry="5" fill="#090705" opacity="0.65" />
      <path d="M48,116 L40,154 L52,154 L58,118 Z M72,116 L84,154 L96,154 L84,118 Z" fill="#1c1917" stroke="#090705" strokeWidth="2.2" />
      <path d="M42,48 L88,48 L96,136 L74,128 L64,138 L52,128 L34,136 Z" fill="#450a0a" stroke="#090705" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M48,22 Q65,10 82,22 L82,45 L48,45 Z" fill="#7f1d1d" stroke="#090705" strokeWidth="2.2" />
      <path d="M49,28 L68,28 L66,40 L49,40 Z" fill="#090705" />
      <line x1="53" y1="33" x2="59" y2="33" stroke="#fca5a5" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M40,86 Q10,56 22,22 Q32,54 48,80 Z" fill="#d6d3d1" stroke="#090705" strokeWidth="2" />
    </svg>
  );
}
