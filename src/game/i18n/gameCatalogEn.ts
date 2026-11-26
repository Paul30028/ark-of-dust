import { Locale } from './translations';
import { HeroCatalogEntry } from '../combat/entities';
import { RelicDefinition, Skill, Combatant } from '../combat/types';
import { DecreeEvent, MapNode } from '../run/expeditionMap';

export const HERO_TEXT_EN: Record<string, { name: string; title: string; roleDesc: string }> = {
  HERO_JOSHUA: {
    name: 'Joshua',
    title: 'Son of Nun · Vanguard Commander',
    roleDesc: 'Frontline tank / Shielding, Knockback & Stun breach',
  },
  HERO_CALEB: {
    name: 'Caleb',
    title: 'Conqueror of Hebron · Zealot',
    roleDesc: 'Frontline executioner / Backline hook / Martyr poison',
  },
  HERO_LEVITE: {
    name: 'Eleazar',
    title: 'Levite High Priest · Sanctuary Healer',
    roleDesc: 'Backline party heal & stress calm / Altar burn',
  },
  HERO_BEZALEL: {
    name: 'Bezalel',
    title: 'Master Artisan · Guardian of the Ark',
    roleDesc: 'Backline party shield / Mercy Seat AOE burst',
  },
  HERO_DAVID: {
    name: 'David',
    title: 'Shepherd of Bethlehem · Psalm Sniper',
    roleDesc: 'Full-range sling sniper / Zero-cost harp stress relief',
  },
  HERO_DEBORAH: {
    name: 'Deborah',
    title: 'Judge of Israel · Palm Prophetess',
    roleDesc: 'Backline party Blessing / Ally reposition / Team stress calm',
  },
  HERO_SAMSON: {
    name: 'Samson',
    title: 'Nazarite Strongman · Wrathful Breaker',
    roleDesc: 'Frontline physical cleave AOE / High-risk burst',
  },
  HERO_ELIJAH: {
    name: 'Elijah',
    title: 'Prophet of Tishbe · Herald of Fire',
    roleDesc: 'Mid/Backline Burn stacking & detonation / Heaven Fire burst',
  },
};

export const SKILL_TEXT_EN: Record<string, { name: string; description: string }> = {
  SK_SUN_STAND_STILL: {
    name: 'Blade of Gibeon',
    description: '[Pos 1-2 -> Enemy 1-2] Deal 120% DMG and gain 8 Shield.',
  },
  SK_HOLY_CHARGE: {
    name: 'Fiery Charge',
    description: '[Pos 1-3 -> Enemy 1-2] Advance 1 Pos, deal 145% DMG & inflict 2 Burn.',
  },
  SK_JERICHO_BREACH: {
    name: 'Jericho Breach',
    description: '[Pos 1 -> Enemy 1] Deal 160% DMG, Knockback 2 Pos & Stun 1 turn.',
  },
  SK_COMMANDER_RALLY: {
    name: 'Sun Stand Still',
    description: '[Pos 1-4] Cost 15 Faith: Party +14 Shield and -12 Stress.',
  },
  SK_GIANT_SLAYER: {
    name: 'Giant Slayer Cleave',
    description: '[Pos 1-2 -> Enemy 1-2] Deal 140% DMG (+50% vs afflicted enemies).',
  },
  SK_MARTYR_TAUNT: {
    name: 'Martyr Burden',
    description: '[Pos 1-3] Endure 2 Poison to grant Party +15 Faith & +10 Shield.',
  },
  SK_GRAPE_HOOK: {
    name: 'Eshcol Chain Hook',
    description: '[Pos 1-2 -> Enemy 2-4] Pull target 2 Pos forward & deal 110% DMG.',
  },
  SK_HEBRON_FURY: {
    name: 'Oath of Hebron',
    description: '[Pos 1 -> Enemy 1-2] Sacrifice 8 HP to deal 210% crushing DMG.',
  },
  SK_INCENSE_PRAYER: {
    name: 'Golden Censer Prayer',
    description: '[Pos 3-4] Cost 12 Faith: Heal Party 14 HP & calm 15 Stress.',
  },
  SK_PURIFYING_FLAME: {
    name: 'Altar Purifying Fire',
    description: '[Pos 2-4] Deal 60% AOE DMG, inflict 2 Burn & gain +8 Faith.',
  },
  SK_URIM_JUDGMENT: {
    name: 'Oracle of Urim',
    description: '[Pos 3-4 -> Enemy 2-4] Deal 150% DMG & calm self -10 Stress.',
  },
  SK_ATONEMENT_BLOOD: {
    name: 'Atonement Sprinkle',
    description: '[Pos 3-4] Cost 18 Faith: Heal entire Party for 24 HP.',
  },
  SK_ARK_BARRIER: {
    name: 'Acacia Wood Aegis',
    description: '[Pos 3-4] Grant Party 14 Shield & generate +6 Faith.',
  },
  SK_BLINDING_GLORY: {
    name: 'Mercy Seat Radiance',
    description: '[Pos 4] Cost 20 Faith: Deal 180% AOE DMG & calm Party -20 Stress.',
  },
  SK_CHERUBIM_GUST: {
    name: 'Cherubim Gale',
    description: '[Pos 2-4 -> Enemy 1-3] Deal 110% DMG, Knockback 1 Pos & 1 Burn.',
  },
  SK_MENORAH_LIGHT: {
    name: 'Eternal Menorah',
    description: '[Pos 3-4] Retreat 1 Pos & restore +18 Ark Faith.',
  },
  SK_DAVID_SLING_SHOT: {
    name: 'Brook Stone Sling',
    description: '[Pos 3-4 -> Enemy 1-4] Unstoppable full-range 135% DMG snipe.',
  },
  SK_DAVID_HARP_PSALM: {
    name: 'Bethlehem Harp Psalm',
    description: '[Pos 2-4] Calm Party -18 Stress & gather +10 Ark Faith.',
  },
  SK_DAVID_GOLIATH_FALL: {
    name: 'Fall of Goliath',
    description: '[Pos 3-4 -> Enemy 1-4] Cost 14 Faith: 230% lethal brow strike.',
  },
  SK_SAMSON_JAWBONE: {
    name: 'Jawbone Sweep',
    description: '[Pos 1-2] Advance 1 Pos & deal 95% physical AOE DMG.',
  },
  SK_SAMSON_LION_TEAR: {
    name: 'Timnah Lion Rend',
    description: '[Pos 1 -> Enemy 1] Deal 175% brutal DMG (+8 self Stress).',
  },
  SK_SAMSON_PILLAR_COLLAPSE: {
    name: 'Collapse of Dagon Temple',
    description: '[Pos 1] Cost 20 Faith & 20 HP: Deal 240% devastating AOE DMG.',
  },
  SK_DEBORAH_PALM_DECREE: {
    name: 'Palm Tree Command',
    description: '[Pos 2-4 -> Ally] Pull ally 2 Pos, +12 Shield, +1 Blessing, -10 Stress & +6 Faith.',
  },
  SK_DEBORAH_SONG_OF_VICTORY: {
    name: 'Song of Deborah',
    description: '[Pos 3-4] Grant Party 2 Blessing (+15%/stack), 8 Shield & -16 Stress.',
  },
  SK_DEBORAH_KISHON_DELUGE: {
    name: 'Torrent of Kishon',
    description: '[Pos 3-4] 115% AOE DMG, strip enemy Shields, Party +1 Blessing & -14 Stress.',
  },
  SK_ELIJAH_CARMEL_EMBER: {
    name: 'Carmel Embers',
    description: '[Pos 2-4 -> Enemy 1-4] 95% DMG, inflict 3 Burn & +5 Faith.',
  },
  SK_ELIJAH_FIRE_DETONATE: {
    name: 'Fire Detonation',
    description: '[Pos 2-4 -> Enemy 1-3] 120% DMG & detonate all Burn (12 True DMG/stack).',
  },
  SK_ELIJAH_HEAVEN_FIRE: {
    name: 'Call Heaven Fire',
    description: '[Pos 2-4] Cost 22 Faith: 200% AOE DMG & inflict 3 Burn to all.',
  },
};

export const RELIC_TEXT_EN: Record<string, { name: string; description: string }> = {
  RELIC_PILLAR_OF_FIRE: {
    name: 'Embers of Sinai Pillar',
    description: '[Fire Core] Applying Burn triggers 6 True DMG to burning enemies & +3 Party Shield.',
  },
  RELIC_BRONZE_SERPENT: {
    name: 'Bronze Serpent of Moses',
    description: '[Martyr Core] Turn start: cleanse Party Poison/Burn; deal 12 DMG & +2 Faith per stack.',
  },
  RELIC_RAM_HORN: {
    name: 'Shofar of Jericho',
    description: '[Shofar Core] Every 3 skills: shatter enemy Shields & calm Party -12 Stress.',
  },
  RELIC_AARON_BREASTPLATE: {
    name: "Aaron's Gem Breastplate",
    description: 'When Stress reaches 80+, spend 5 Faith to calm -25 Stress.',
  },
  RELIC_BUDDING_ROD: {
    name: "Aaron's Budding Rod",
    description: '[Vitality Core] Turn start: heal Party +5 HP; Max Ark Faith raised to 120.',
  },
  RELIC_GIDEON_TORCH: {
    name: "Gideon's Jar & Torch",
    description: 'Battle start: inflict 2 Burn on all enemies & grant Party +10 Shield.',
  },
  RELIC_DAVID_SLING: {
    name: 'Elah Valley Sling',
    description: 'Every 3 skills: hurl a stone at the highest-HP enemy for 24 True DMG.',
  },
  RELIC_MERCY_SEAT: {
    name: 'Mercy Seat Wing Shard',
    description: 'Increases Virtuous Awakening chance at 100 Stress by +35%.',
  },
  RELIC_CHERUBIM_SWORD: {
    name: 'Flaming Sword of Eden',
    description: '[Fire High] Enemy Burn stacks deal +4 extra damage on tick and detonation.',
  },
  RELIC_JORDAN_STONES: {
    name: 'Twelve Jordan Stones',
    description: 'Battle start: Party +15 Shield; first tactical advance costs 0 moves.',
  },
  RELIC_ELIJAH_CHARIOT: {
    name: "Elijah's Chariot of Fire",
    description: 'Invoking any Ark Miracle deals 18 AOE True DMG & refunds 10 Faith.',
  },
  RELIC_MIRIAM_TIMBREL: {
    name: "Miriam's Victory Timbrel",
    description: 'On enemy kill: Party -15 Stress & +12 Ark Faith.',
  },
  RELIC_SOLOMON_RING: {
    name: "Solomon's Seal of Wisdom",
    description: 'Skills costing 15+ Faith refund 6 Faith after casting.',
  },
  RELIC_CAPTURED_ARK: {
    name: 'Shattered Dagon Idol',
    description: 'Elites/Bosses start with -15% ATK and suffer 15 True DMG when using Stress attacks.',
  },
  RELIC_MOSES_VEIL: {
    name: 'Veil of Moses',
    description: 'Backline heroes (Pos 3-4) take 25% less physical & stress damage.',
  },
  RELIC_SCARLET_CORD: {
    name: "Rahab's Scarlet Cord",
    description: 'Heroes below 35% HP deal +40% DMG and gain +8 Shield at turn start.',
  },
  RELIC_DEBORAH_PALM: {
    name: 'Crown Under the Palm',
    description: '[Blessing] Repositioning an ally or advancing grants Party +1 Blessing & +4 Faith.',
  },
  RELIC_CARMEL_ALTAR: {
    name: 'Twelve-Stone Carmel Altar',
    description: '[Fire] Detonating Burn or hitting a burning foe restores +4 Faith & inflicts +1 Burn.',
  },
  RELIC_SAMSON_CHAINS: {
    name: 'Shattered Etam Chains',
    description: 'Inflicting Stun or 2+ rank Knockback deals 18 True DMG & calms Party -8 Stress.',
  },
  RELIC_MANNA_JAR: {
    name: 'Golden Jar of Manna',
    description: 'Battle start: +12 Faith. Using a Supply grants Party +10 Shield & -10 Stress.',
  },
};

export const PLAGUE_TEXT_EN: { name: string; desc: string }[] = [
  { name: 'Standard Covenant (No Plagues)', desc: 'Baseline expedition balanced for learning synergies.' },
  { name: 'Plague I: Waters of Blood', desc: 'All enemy ATK increased by +15%.' },
  { name: 'Plague II: Swarm of Frogs', desc: 'All enemy Stress attacks deal +20% Stress.' },
  { name: 'Plague III: Gnats & Flies', desc: 'Starting Ark Faith reduced by 10 (starts at 25).' },
  { name: 'Plague IV: Pestilence', desc: 'Sabbath Altar Anointing Oil heal reduced from 40% to 25%.' },
  { name: 'Plague V: Festering Boils', desc: 'Elite & Boss Max HP increased by +25%.' },
  { name: 'Plague VI: Hail & Fire', desc: 'Party suffers +8 Stress at the start of every battle.' },
  { name: 'Plague VII: Swarming Locusts', desc: 'Negative HP costs in Law Decrees are doubled.' },
  { name: 'Plague VIII: Three Days of Darkness', desc: 'Normal enemies gain +25% Max HP and 8 starting Shield.' },
  { name: 'Plague IX: Night of the Firstborn', desc: 'All plagues combined: Bosses gain +40% HP & +25% ATK.' },
];

export const CHAPTER_TEXT_EN: Record<1 | 2 | 3, { name: string; subtitle: string; bossTitle: string }> = {
  1: {
    name: 'Chapter I: Exodus & Red Sea Crossing',
    subtitle: 'Flee the house of bondage under the pursuit of Pharaoh',
    bossTitle: 'Red Sea Choke · Grand Commander of Pharaoh',
  },
  2: {
    name: 'Chapter II: Trials of the Sinai Wilderness',
    subtitle: 'Endure thirst, murmuring, and the Anakim giants',
    bossTitle: 'Hebron Bastion · King of the Anakim',
  },
  3: {
    name: 'Chapter III: Jordan & Cities of Canaan',
    subtitle: 'Sound the shofar and breach the walls of Promise',
    bossTitle: 'Inner Citadel of Jericho · Canaanite Coalition Lord',
  },
};

export const NODE_TITLE_EN: Record<string, string> = {
  疏割外围哨卡: 'Succoth Outpost',
  利非订荒原前哨: 'Rephidim Forward Camp',
  吉甲渡口先锋营: 'Gilgal Crossing Camp',
  沙暴巡逻队: 'Sandstorm Patrol',
  峡谷伏击圈: 'Canyon Ambush',
  荒野异教营地: 'Pagan Encampment',
  精锐战车方阵: 'Elite Chariot Phalanx',
  亚衲族巨灵斥候: 'Anakim Giant Vanguard',
  重装青铜卫队: 'Heavy Bronze Guard',
  安息日云柱营地: 'Sabbath Cloud Sanctuary',
  磐石清泉祭坛: 'Spring of the Rock Altar',
  会幕祷告圣所: 'Tabernacle Prayer Altar',
  摩西律法颁布处: 'Mosaic Law Tribunal',
  长老会争端裁决: 'Elders Council Dispute',
  先知启示石碑: 'Prophet Stele Decree',
};

export const NODE_SUB_EN: Record<string, string> = {
  '遭遇战 · 击溃敌军先遣队并研习新神术卷轴': 'Skirmish · Defeat vanguard to draft a Scripture Scroll',
  '遭遇战 · 赢得新神术卷轴': 'Skirmish · Earn a new Scripture Scroll',
  '精英战 · 必得稀有立约圣物': 'Elite Battle · Guaranteed Covenant Relic draft',
  '神圣祭坛 · 疗伤 / 降压 / +1淬炼技能': 'Sacred Altar · Heal / Calm Stress / +1 Skill Refine',
  '律法抉择 · 以代价换取圣约祝福': 'Law Decree · Trade sacrifice for Covenant blessings',
  '章节首领决战 · 击败首领迈向下一历史篇章！': 'Chapter Boss · Vanquish to advance!',
};

export const DECREE_TEXT_EN: Record<
  string,
  { title: string; description: string; options: { label: string; effectDesc: string }[] }
> = {
  DEC_GOLDEN_CALF: {
    title: 'Idolatry Beneath Mount Sinai',
    description: 'Long waiting breeds panic; some forge golden earrings into an idol. How do you judge?',
    options: [
      {
        label: '[Shatter the Idol] Grind the gold into dust and restore order',
        effectDesc: 'Party -35 Stress, gain 1 random Relic (Party -10 HP)',
      },
      {
        label: '[Intercede in Fasting] Plead for mercy to quiet the camp',
        effectDesc: 'Party +22 HP, -15 Stress',
      },
    ],
  },
  DEC_QUAIL_FEAST: {
    title: 'Quail Feast & Temptation of Greed',
    description: 'Clouds of quail descend upon the dunes; starving soldiers gorge without discipline.',
    options: [
      {
        label: '[Ration Strictly] Distribute measured portions for the march',
        effectDesc: 'Party +18 HP, -20 Stress',
      },
      {
        label: '[Offer Firstfruits] Consecrate the finest catch at the altar',
        effectDesc: 'Gain 1 random Relic (Party +12 Stress)',
      },
    ],
  },
  DEC_GIBEON_TREATY: {
    title: 'Worn Wineskins of Gibeon',
    description: 'Envoys in patched sandals bearing moldy bread request a peace treaty from afar.',
    options: [
      {
        label: '[Accept Treaty] Assign them to draw water and chop wood for supply',
        effectDesc: 'Party +28 HP, -10 Stress',
      },
      {
        label: '[Consult Urim] Expose their ruse before the Ark and seize their relic',
        effectDesc: 'Gain 1 random Relic, Party -15 Stress (-6 HP)',
      },
    ],
  },
  DEC_MARAH_WATERS: {
    title: 'Bitter Waters of Marah',
    description: 'Three days without water lead to a bitter spring; murmurs erupt across the ranks.',
    options: [
      {
        label: '[Cast the Sacred Wood] Sweeten the waters and steady morale',
        effectDesc: 'Party -30 Stress, +14 HP',
      },
      {
        label: '[Endure & Temper] Harden the vanguard through ascetic drill',
        effectDesc: 'Party +2 permanent ATK, +10 Stress',
      },
    ],
  },
  DEC_REPHIDIM_ROCK: {
    title: 'Striking the Rock at Rephidim',
    description: 'Thirst parches the camp as Amalekite scouts gather on the ridge.',
    options: [
      {
        label: '[Living Water] Let weary champions drink deeply from the spring',
        effectDesc: 'Party +26 HP, -15 Stress',
      },
      {
        label: '[Inscribe on Stone] Carve battle runes from the split rock',
        effectDesc: 'Upgrade 1 random Skill to +1 (Party -8 HP)',
      },
    ],
  },
  DEC_TWELVE_SPIES: {
    title: 'Report of the Twelve Spies',
    description: 'Ten scouts dread the Anakim giants, while Caleb and Joshua urge an immediate advance.',
    options: [
      {
        label: "[Caleb's Boldness] Swear an oath to conquer the giants!",
        effectDesc: 'Party +3 permanent ATK, +1 random Skill Refine (+12 Stress)',
      },
      {
        label: '[Tabernacle Vigil] Fast and pray to banish fear from the ranks',
        effectDesc: 'Party -40 Stress, +10 HP',
      },
    ],
  },
  DEC_ACHAN_TREASURE: {
    title: 'Devoted Spoils of Shinar',
    description: 'Under scorched pagan tents, scouts uncover fine Shinar robes and a sealed relic.',
    options: [
      {
        label: '[Consecrate to the Treasury] Burn pagan gold, claim only the sacred vessel',
        effectDesc: 'Gain 1 random Relic, Party -12 Stress',
      },
      {
        label: '[Total Burnt Offering] Purge every trace of greed in holy fire',
        effectDesc: 'Upgrade 1 random Skill to +1, Party +16 HP & -10 Stress',
      },
    ],
  },
  DEC_BRONZE_SERPENT_CAMP: {
    title: 'Fiery Serpents in the Dunes',
    description: 'Venomous vipers strike camp sentries at nightfall. Act swiftly to save the host.',
    options: [
      {
        label: '[Lift the Bronze Serpent] Rally the afflicted to look and live',
        effectDesc: 'Party +20 HP, -25 Stress',
      },
      {
        label: '[Raid the Viper Den] Brave the venomous sands for buried treasure',
        effectDesc: 'Gain 1 random Relic, Party +2 ATK (Party -12 HP)',
      },
    ],
  },
};

export const ENEMY_NAME_EN: Record<string, { name: string; title: string }> = {
  ENEMY_EGYPT_SPEARMAN: { name: 'Pharaoh Spearman', title: 'Royal Guard' },
  ENEMY_EGYPT_TASKMASTER: { name: 'Egyptian Taskmaster', title: 'Oppressor' },
  ENEMY_EGYPT_SHIELD: { name: 'Memphis Shieldbearer', title: 'Frontline Guard' },
  ENEMY_EGYPT_ARCHER: { name: 'Chariot Bowman', title: 'Backline Sniper' },
  ENEMY_EGYPT_PRIEST: { name: 'Nile Cult Priest', title: 'Shadow Chanter' },
  ENEMY_CHARIOT_VANGUARD: { name: 'Iron Chariot Vanguard', title: 'Shock Elite' },
  ENEMY_BAAL_PRIEST_CH1: { name: 'Heliopolis Sorcerer', title: 'Court Warlock (Elite)' },
  BOSS_PHARAOH_GENERAL: { name: "Pharaoh's Grand General", title: 'Ch.1 Boss · Red Sea Pursuer' },
  ENEMY_BAAL_PRIEST_GUARD: { name: 'Solar Temple Priest', title: 'Boss Escort' },
  ENEMY_AMALEK_RAIDER: { name: 'Amalekite Raider', title: 'Desert Outrider' },
  ENEMY_BAAL_PRIEST: { name: 'Baal Hex Priest', title: 'Idol Tempter' },
  ENEMY_AMALEK_ELITE: { name: 'Amalekite Heavy Guard', title: 'Wilderness Zealot' },
  ENEMY_AMALEK_ARCHER: { name: 'Amalekite Javelineer', title: 'Ambush Hunter' },
  ENEMY_ANAK_GIANT: { name: 'Anakim Giant Scout', title: 'Hebron Titan (Elite)' },
  BOSS_ANAK_KING: { name: 'King of the Anakim', title: 'Ch.2 Boss · Titan of Hebron' },
  ENEMY_CANAAN_PHALANX: { name: 'Canaanite Phalanx', title: 'Citadel Garrison' },
  ENEMY_BAAL_HIGH_PRIEST: { name: 'Asherah High Priest', title: 'Mind Corrupter' },
  ENEMY_CANAAN_SHIELD: { name: 'Ai Bronze Warden', title: 'Battlement Guard' },
  ENEMY_CANAAN_ARCHER: { name: 'Jericho Arbalest', title: 'Wall Marksman' },
  BOSS_JERICHO_GUARD: { name: 'Jericho Bronze Sentinel', title: 'Inner Keep Guard' },
  BOSS_JERICHO_COMMANDER: { name: 'Jericho Iron Commander', title: 'Final Boss · Canaanite Overlord' },
};

export function getHeroText(hero: HeroCatalogEntry, locale: Locale) {
  if (locale === 'zh') return hero;
  const en = HERO_TEXT_EN[hero.id];
  return en ? { ...hero, ...en } : hero;
}

export function getSkillText(skill: Skill, locale: Locale) {
  if (locale === 'zh') return { name: skill.name, description: skill.description };
  const baseId = skill.id;
  const en = SKILL_TEXT_EN[baseId];
  if (!en) return { name: skill.name, description: skill.description };
  return {
    name: skill.level > 0 ? `${en.name} +1` : en.name,
    description: skill.level > 0 ? `[Refined +1] ${en.description} (Boosted power, -3 Faith cost)` : en.description,
  };
}

export function getRelicText(relic: RelicDefinition, locale: Locale) {
  if (locale === 'zh') return { name: relic.name, description: relic.description };
  return RELIC_TEXT_EN[relic.id] || { name: relic.name, description: relic.description };
}

export function getPlagueText(level: number, fallback: { name: string; desc: string }, locale: Locale) {
  if (locale === 'zh') return fallback;
  return PLAGUE_TEXT_EN[level] || fallback;
}

export function getChapterText(chapter: 1 | 2 | 3, fallback: { name: string; subtitle: string; bossTitle: string }, locale: Locale) {
  if (locale === 'zh') return fallback;
  return CHAPTER_TEXT_EN[chapter] || fallback;
}

export function getNodeText(node: MapNode, locale: Locale) {
  if (locale === 'zh') return { title: node.title, subtitle: node.subtitle };
  if (node.type === 'BOSS') {
    const ch = node.id.startsWith('C1_') ? 1 : node.id.startsWith('C2_') ? 2 : 3;
    return {
      title: CHAPTER_TEXT_EN[ch].bossTitle,
      subtitle: NODE_SUB_EN[node.subtitle] || node.subtitle,
    };
  }
  return {
    title: NODE_TITLE_EN[node.title] || node.title,
    subtitle: NODE_SUB_EN[node.subtitle] || node.subtitle,
  };
}

export function getDecreeText(decree: DecreeEvent, locale: Locale): DecreeEvent {
  if (locale === 'zh') return decree;
  const en = DECREE_TEXT_EN[decree.id];
  if (!en) return decree;
  return {
    ...decree,
    title: en.title,
    description: en.description,
    options: decree.options.map((opt, idx) => ({
      ...opt,
      label: en.options[idx]?.label || opt.label,
      effectDesc: en.options[idx]?.effectDesc || opt.effectDesc,
    })),
  };
}

export function getCombatantDisplay(unit: Combatant, locale: Locale) {
  if (locale === 'zh') return { name: unit.name, title: unit.title };
  if (unit.isPlayer) {
    const en = HERO_TEXT_EN[unit.id];
    return en ? { name: en.name, title: en.title } : { name: unit.name, title: unit.title };
  }
  const en = ENEMY_NAME_EN[unit.id];
  return en || { name: unit.name, title: unit.title };
}
