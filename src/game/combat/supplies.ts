export interface SupplyDefinition {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  faithGain?: number;
  healAmount?: number;
  shieldAmount?: number;
  stressDelta?: number;
  blessingStacks?: number;
  cleanseDots?: boolean;
}

export const ALL_SUPPLIES: SupplyDefinition[] = [
  {
    id: 'SUP_MANNA_BREAD',
    name: '天降玛拿',
    nameEn: 'Heavenly Manna',
    description: '立即恢复 25 点约柜信力（不消耗英雄行动次数）',
    descriptionEn: 'Restore +25 Ark Faith immediately (free action).',
    faithGain: 25,
  },
  {
    id: 'SUP_GILEAD_BALM',
    name: '基列乳香膏',
    nameEn: 'Balm of Gilead',
    description: '全队恢复 16 点生命并净化中毒与灼烧（不消耗英雄行动次数）',
    descriptionEn: 'Heal party +16 HP and cleanse Poison/Burn (free action).',
    healAmount: 16,
    cleanseDots: true,
  },
  {
    id: 'SUP_MERIBAH_WATER',
    name: '磐石净水',
    nameEn: 'Waters of Meribah',
    description: '安抚全队 25 点灵性压力（不消耗英雄行动次数）',
    descriptionEn: 'Calm party -25 Stress (free action).',
    stressDelta: -25,
  },
  {
    id: 'SUP_ANOINTING_OIL',
    name: '立约膏油角',
    nameEn: 'Horn of Anointing Oil',
    description: '全队获得 14 点圣盾与 1 层【祝福】（不消耗英雄行动次数）',
    descriptionEn: 'Grant party +14 Shield & 1 Blessing (free action).',
    shieldAmount: 14,
    blessingStacks: 1,
  },
];

export const MAX_SUPPLIES = 3;
