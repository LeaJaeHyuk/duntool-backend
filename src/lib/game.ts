/** 던파 등급 → CSS 색상 변수 매핑 */
export const RARITY_COLOR: Record<string, string> = {
  태초: 'var(--color-rarity-taechu)',
  에픽: 'var(--color-rarity-epic)',
  레전더리: 'var(--color-rarity-legendary)',
  유니크: 'var(--color-rarity-unique)',
  레어: 'var(--color-rarity-rare)',
  언커먼: 'var(--color-rarity-uncommon)',
  커먼: 'var(--color-rarity-common)',
};

/** 서버 ID → 한국어 이름 */
export const SERVER_NAME: Record<string, string> = {
  cain: '카인',
  diregie: '디레지에',
  siroco: '시로코',
  prey: '프레이',
  casillas: '카시야스',
  hilder: '힐더',
  anton: '안톤',
  bakal: '바칼',
};

/** 포지션 라벨 */
export const POSITION_LABEL: Record<string, string> = {
  D: '딜러',
  B: '버퍼',
};

/** 명성 숫자 포맷 (80508 → "80,508") */
export function formatFame(fame: number): string {
  return fame.toLocaleString('ko-KR');
}

/** 캐릭터 이미지 URL 생성 */
export function getCharacterImageUrl(serverId: string, characterId: string, zoom = 1): string {
  return `https://img-api.neople.co.kr/df/servers/${serverId}/characters/${characterId}?zoom=${zoom}`;
}

/** 아이템 이미지 URL 생성 */
export function getItemImageUrl(itemId: string): string {
  return `https://img-api.neople.co.kr/df/items/${itemId}`;
}

/** 검색 타입이 특정 서버인지 확인 */
export const SERVER_IDS = new Set([
  'cain', 'diregie', 'siroco', 'prey', 'casillas', 'hilder', 'anton', 'bakal',
]);

export function isServerType(type: string): boolean {
  return SERVER_IDS.has(type);
}
