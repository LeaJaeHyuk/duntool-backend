import type { AnalysisCategory } from '@/types/api';

// ---- itemTypeId / itemTypeDetailId 매칭 테이블 ----

/** 마법부여 카드 */
export const ITEM_TYPE_ENCHANT_CARD = {
  itemTypeId: '8bcda5578720a4dc56b1736ccbe06c0f',
  itemTypeDetailId: '0ec40bc4c624e1a4c498a6a99fbf0d19',
} as const;

/** 마법부여 보주 */
export const ITEM_TYPE_ENCHANT_JEWEL = {
  itemTypeId: '8bcda5578720a4dc56b1736ccbe06c0f',
  itemTypeDetailId: '661197ec3628a8476f5121d6209f41aa',
} as const;

/** 융합석 */
export const ITEM_TYPE_FUSION = {
  itemTypeId: 'd1298214d1d03b862d4f22f84f2a3870',
  itemTypeDetailId: '0978137c6e1c6eef452d3095d3231755',
} as const;

/** 장비 (itemTypeId 공통, itemTypeDetailId는 부위별 상이) */
export const ITEM_TYPE_EQUIPMENT_ID = 'b09752bfff1935188ea2735cd925a872';

/** 부위별 장비 itemTypeDetailId */
export const EQUIPMENT_DETAIL_IDS: Record<string, string> = {
  상의: '3da92241d44bdafcf7554057e6479c83',
  하의: '7c4b28699ae7994798289f187d519992',
  머리어깨: 'f2976a25a516451e3e8667bac328b308',
  벨트: '934ed2dea99f55f775df256fc29c5d56',
  신발: 'ef6fcc3b39b2bbcbf09a71da6cbafe06',
  목걸이: '390e3966118b0c466ce9f8eae45e1629',
  팔찌: '80bddf423629c28c7b4459c328fdffaf',
  반지: 'b04c7fb9b29b27b91a0a9e5a1822bc8f',
  보조장비: '2fef5d81b7f59f0c75241890a8d941c9',
  마법석: 'fe5f3db78175f5a3196385c688d29681',
  귀걸이: '601834074c49bb0e48cb65a75a8667bc',
  무기: 'a48f7d6487b35d63cfe676fc1a89f8b8',
  칭호: '691933a06ff114348a7db936fb0aec66',
};

// ---- 카테고리 한글명 ----

export const CATEGORY_LABELS: Record<AnalysisCategory, string> = {
  ENCHANT_CARD: '마법부여 카드',
  ENCHANT_JEWEL: '마법부여 보주',
  FUSION: '융합석',
  EQUIPMENT: '최종급 장비',
  CREATURE: '크리처',
  CREATURE_EQUIP: '크리처 장비',
  AURA_AVATAR: '오라 아바타',
  TITLE: '칭호',
};

export const ALL_CATEGORIES: AnalysisCategory[] = [
  'EQUIPMENT',
  'ENCHANT_CARD',
  'ENCHANT_JEWEL',
  'FUSION',
  'CREATURE',
  'CREATURE_EQUIP',
  'AURA_AVATAR',
  'TITLE',
];

/** 옵션 기반 등록 카테고리 (아이템 검색 대신 수동 옵션 입력) */
export const OPTION_BASED_CATEGORIES: AnalysisCategory[] = [
  'CREATURE', 'AURA_AVATAR', 'TITLE',
];

// ---- 부위 목록 ----

export const SLOT_NAMES = [
  '무기', '머리어깨', '상의', '하의', '벨트', '신발',
  '팔찌', '목걸이', '반지', '보조장비', '귀걸이', '마법석',
] as const;

// ---- 부위 → 장비 부류(slotGroup) 매핑 ----

import type { SlotGroup } from '@/types/api';

const SLOT_TO_GROUP: Record<string, SlotGroup> = {
  상의: 'ARMOR', 하의: 'ARMOR', '머리어깨': 'ARMOR', 벨트: 'ARMOR', 신발: 'ARMOR',
  팔찌: 'ACCESSORY', 목걸이: 'ACCESSORY', 반지: 'ACCESSORY',
  보조장비: 'SPECIAL', 마법석: 'SPECIAL', 귀걸이: 'SPECIAL',
  무기: 'WEAPON',
};

/** 부위명 → slotGroup 반환 */
export function getSlotGroup(slotName: string): SlotGroup | null {
  return SLOT_TO_GROUP[slotName] ?? null;
}

export const SLOT_GROUP_LABELS: Record<SlotGroup, string> = {
  ARMOR: '방어구',
  ACCESSORY: '악세사리',
  SPECIAL: '특수장비',
  WEAPON: '무기',
};

export const ALL_SLOT_GROUPS: SlotGroup[] = ['ARMOR', 'ACCESSORY', 'SPECIAL', 'WEAPON'];

// ---- 아이템 검색 결과에서 등록 가능한 카테고리 판별 ----

export function detectRegistrableCategory(
  itemTypeId: string,
  itemTypeDetailId: string,
): AnalysisCategory | null {
  if (
    itemTypeId === ITEM_TYPE_ENCHANT_CARD.itemTypeId &&
    itemTypeDetailId === ITEM_TYPE_ENCHANT_CARD.itemTypeDetailId
  ) {
    return 'ENCHANT_CARD';
  }
  if (
    itemTypeId === ITEM_TYPE_ENCHANT_JEWEL.itemTypeId &&
    itemTypeDetailId === ITEM_TYPE_ENCHANT_JEWEL.itemTypeDetailId
  ) {
    return 'ENCHANT_JEWEL';
  }
  if (
    itemTypeId === ITEM_TYPE_FUSION.itemTypeId &&
    itemTypeDetailId === ITEM_TYPE_FUSION.itemTypeDetailId
  ) {
    return 'FUSION';
  }
  if (itemTypeId === ITEM_TYPE_EQUIPMENT_ID) {
    return 'EQUIPMENT';
  }
  return null;
}

/** itemTypeDetailId → 부위명 역매핑 */
const EQUIPMENT_DETAIL_ID_TO_SLOT: Record<string, string> = Object.fromEntries(
  Object.entries(EQUIPMENT_DETAIL_IDS).map(([slot, id]) => [id, slot]),
);

/** 장비 아이템의 itemTypeDetailId로 부위명을 반환 */
export function detectSlotFromItem(itemTypeDetailId: string): string {
  return EQUIPMENT_DETAIL_ID_TO_SLOT[itemTypeDetailId] ?? '';
}

/** 부위별로 등록 가능한 추가 카테고리 반환 (수동 등록용) */
export function getSlotExtraCategories(_slotName: string): AnalysisCategory[] {
  // tier 기반으로 통합되어 더 이상 별도 카테고리 없음
  return [];
}
