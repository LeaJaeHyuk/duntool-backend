import type { Equipment, StatusEntry, EquipTune } from '@/types/api';

// 아이템 등급 색상 (태초/신화는 그라데이션으로 별도 처리)
export const RARITY_COLORS: Record<string, string> = {
  '커먼': '#FFFFFF',
  '언커먼': '#68D5ED',
  '레어': '#B36BFF',
  '유니크': '#FF00FF',
  '에픽': '#FFB400',
  '크로니클': '#FF6666',
  '레전더리': '#FF7800',
  '신화': '#FF00AA',
  '태초': '#5aff62',
};

// 강화/증폭 색상
export const REINFORCE_COLOR = '#68D5ED'; // 강화 - 푸른색 계열
export const AMPLIFICATION_COLOR = '#FF69B4'; // 증폭 - 진한 분홍색

// 장비 슬롯 순서 (이미지 구조 참고)
// 왼쪽 2x3 그리드: 머리어깨/상의, 하의/허리, 신발
export const LEFT_SLOTS_GRID: (string | null)[][] = [
  ['SHOULDER', 'JACKET'],  // 1행: 머리어깨, 상의
  ['PANTS', 'WAIST'],      // 2행: 하의, 허리
  ['SHOES', null]          // 3행: 신발
];

// 오른쪽 2열 그리드: 무기/칭호, 팔찌/목걸이, 보조장비/반지, 귀걸이/마법석
export const RIGHT_SLOTS_COL1 = ['WEAPON', 'WRIST', 'SUPPORT', 'EARRING'];
export const RIGHT_SLOTS_COL2 = ['TITLE', 'AMULET', 'RING', 'MAGIC_STON'];

// ===== 이미지 URL 생성 =====

/**
 * 캐릭터 이미지 URL 생성 (폴백용)
 */
export const getCharacterImageUrl = (serverId: string | null, characterId: string | null, zoom: number = 3): string => {
  if (!serverId || !characterId) return '';
  return `https://img-api.neople.co.kr/df/servers/${serverId}/characters/${characterId}?zoom=${zoom}`;
};

/**
 * 아이템 이미지 URL 생성 (API 문서 참고)
 */
export const getItemImageUrl = (itemId: string): string => {
  if (!itemId) return '';
  return `https://img-api.neople.co.kr/df/items/${itemId}`;
};

/**
 * 아바타 이미지 URL 생성
 */
export const getAvatarImageUrl = (itemId: string): string => {
  if (!itemId) return '';
  return `https://img-api.neople.co.kr/df/items/${itemId}`;
};

// ===== 텍스트 유틸리티 =====

/**
 * 글자 수 제한 함수
 */
export const truncateText = (text: string | null | undefined, maxLength: number): string => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '…';
};

// ===== 등급 관련 =====

/**
 * 등급이 그라데이션인지 확인
 */
export const isGradientRarity = (rarity: string): boolean => {
  return rarity === '태초' || rarity === '신화';
};

/**
 * 등급별 그라데이션 스타일 (아래에서 위로)
 */
export const getRarityGradient = (rarity: string): string => {
  if (rarity === '태초') {
    return 'linear-gradient(to top, #5aff62, #59e99d, #58c8fa, #3a67bf)';
  }
  if (rarity === '신화') {
    return 'linear-gradient(to top, #FFB400, #ddad3f, #b834ae, #ce00ce)';
  }
  return '';
};

/**
 * 등급 색상 가져오기
 */
export const getRarityColor = (rarity: string): string => {
  return RARITY_COLORS[rarity] || '#FFFFFF';
};

// ===== 장비 관련 =====

/**
 * 슬롯 ID로 장비 찾기
 */
export const getEquipmentBySlot = (equipment: Equipment[], slotId: string): Equipment | undefined => {
  return equipment.find(e => e.slotId === slotId);
};

/**
 * 마법부여 이름 간소화 함수
 * 스킬공격력증가 → 스증, 힘/지능/체력/정신 → 스탯 +N, 크리티컬 → 크리, 모든속성강화 → 모속강
 */
export const shortenEnchantName = (name: string, value: number | string): string => {
  // 스탯 능력치 통합 (힘, 지능, 체력, 정신력)
  if (['힘', '지능', '체력', '정신력'].includes(name)) {
    return `스탯 +${value}`;
  }
  // 스킬공격력 증가
  if (name.includes('스킬') && (name.includes('공격력') || name.includes('데미지'))) {
    return `스증 +${value}%`;
  }
  // 크리티컬
  if (name.includes('크리티컬') || name.includes('크리')) {
    return `크리 +${value}%`;
  }
  // 모든속성강화
  if (name.includes('모든속성강화') || name === '모든 속성 강화') {
    return `모속강 +${value}`;
  }
  // 속도 관련
  if (name.includes('속도')) {
    const shortName = name.replace('이동 속도', '이속').replace('공격 속도', '공속').replace('캐스팅 속도', '캠속').replace('캐스트 속도', '캠속');
    return `${shortName} +${value}%`;
  }
  // 그 외 기본
  return `${name} +${value}`;
};

/**
 * 스탯 능력치들을 통합하는 함수
 */
export const groupStatEnchants = (
  enchantStatus: StatusEntry[], 
  tuneInfo?: EquipTune[]
): { grouped: string[]; hasStats: boolean } => {
  const statNames = ['힘', '지능', '체력', '정신력'];
  const attackNames = ['물리 공격력', '마법 공격력', '독립 공격력'];
  const criticalNames = ['물리 크리티컬 히트', '마법 크리티컬 히트'];
  
  const stats = enchantStatus.filter(s => statNames.includes(s.name));
  const attacks = enchantStatus.filter(s => attackNames.includes(s.name));
  const criticals = enchantStatus.filter(s => criticalNames.includes(s.name));
  const finalDamage = enchantStatus.find(s => s.name === '최종 데미지');
  const others = enchantStatus.filter(s => 
    !statNames.includes(s.name) && 
    !attackNames.includes(s.name) && 
    !criticalNames.includes(s.name) &&
    s.name !== '최종 데미지'
  );
  
  const grouped: string[] = [];
  let hasStats = false;
  
  // 스탯 통합 (하나라도 있으면)
  if (stats.length > 0) {
    const values = stats.map(s => s.value);
    const allSame = values.every(v => v === values[0]);
    if (allSame) {
      grouped.push(`스탯 +${values[0]}`);
    } else {
      stats.forEach(s => grouped.push(`${s.name} +${s.value}`));
    }
    hasStats = true;
  }
  
  // 공격력 통합 (물리/마법/독립 공격력 -> 공격력)
  if (attacks.length > 0) {
    const values = attacks.map(s => s.value);
    const allSame = values.every(v => v === values[0]);
    if (allSame) {
      grouped.push(`공격력 +${values[0]}`);
    } else {
      // 값이 다르면 가장 큰 값으로 표시
      const maxVal = Math.max(...values.map(v => typeof v === 'number' ? v : parseInt(String(v)) || 0));
      grouped.push(`공격력 +${maxVal}`);
    }
  }
  
  // 크리티컬 통합 (물리/마법 크리티컬 히트 -> 크리)
  if (criticals.length > 0) {
    const values = criticals.map(s => s.value);
    const allSame = values.every(v => v === values[0]);
    if (allSame) {
      grouped.push(`크리 +${values[0]}`);
    } else {
      // 값이 다르면 가장 큰 값으로 표시
      grouped.push(`크리 +${values[0]}`);
    }
  }
  
  // 최종 데미지 (enchant.status에서)
  if (finalDamage) {
    grouped.push(`최종 데미지 +${finalDamage.value}`);
  }
  
  // 튜닝 정보에서 최종 데미지, 크리티컬 추출 (enchant에 없는 경우)
  if (tuneInfo && tuneInfo.length > 0) {
    tuneInfo.forEach(tune => {
      if (tune.status) {
        tune.status.forEach((s: StatusEntry) => {
          if (s.name === '최종 데미지' && !finalDamage) {
            grouped.push(`최종 데미지 ${s.value}`);
          } else if (s.name.includes('크리티컬') && criticals.length === 0) {
            grouped.push(`크리 ${s.value}`);
          }
        });
      }
    });
  }
  
  // 그 외 인챈트
  others.forEach(s => {
    grouped.push(shortenEnchantName(s.name, s.value));
  });
  
  return { grouped, hasStats };
};
