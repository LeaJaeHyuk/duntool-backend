import type {
  AdventureCharacterListResponse,
  AdventureClearCountResponse,
  CharacterAnalysisResponse,
  CharacterAvatarResponse,
  CharacterBasicResponse,
  CharacterCreatureResponse,
  CharacterEquipmentResponse,
  CharacterSearchResponse,
  CharacterSkillResponse,
  DnfCharacterFullInfo,
  RankingResponse,
} from '@/types/api';

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string;

/** 공통 fetch 래퍼 — 에러 시 Error throw */
async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      message = body?.message ?? message;
    } catch {
      // json 파싱 실패 시 기본 메시지 사용
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

// ---- 캐릭터 검색 (서버 + 캐릭터명) ----

export function searchCharacter(serverId: string, characterName: string) {
  const params = new URLSearchParams({ serverId, characterName });
  return fetchApi<CharacterSearchResponse>(`/api/dnf/character/search?${params}`);
}

// ---- 모험단 캐릭터 목록 조회 ----

export function getAdventureCharacters(adventureName: string) {
  const params = new URLSearchParams({ adventureName });
  return fetchApi<AdventureCharacterListResponse>(
    `/api/dnf/character/adventure?${params}`
  );
}

// ---- 모험단 클리어 수 조회 ----

export function getAdventureClearCount(adventureName: string) {
  const params = new URLSearchParams({ adventureName });
  return fetchApi<AdventureClearCountResponse>(
    `/api/dnf/character/adventure/clear-count?${params}`
  );
}

// ---- 캐릭터 종합 정보 (DB 우선) ----

export function getCharacterFull(server: string, nickname: string) {
  const params = new URLSearchParams({ server, nickname });
  return fetchApi<DnfCharacterFullInfo>(`/api/dnf/character?${params}`);
}

// ---- 캐릭터 종합 정보 (DB 전용 — server + nickname) ----

export function getCharacterByDb(server: string, nickname: string) {
  const params = new URLSearchParams({ server, nickname });
  return fetchApi<DnfCharacterFullInfo>(`/api/dnf/character/db?${params}`);
}

// ---- 캐릭터 종합 정보 (characterId로 DB 조회) ----

export function getCharacterById(characterId: string) {
  return fetchApi<DnfCharacterFullInfo>(`/api/dnf/character/db/${characterId}`);
}

// ---- 캐릭터 강제 최신화 ----

export function updateCharacter(server: string, nickname: string) {
  const params = new URLSearchParams({ server, nickname });
  return fetchApi<DnfCharacterFullInfo>(`/api/dnf/character/db/update?${params}`, {
    method: 'POST',
  });
}

// ---- 랭킹 ----

export function getRankingAll(page = 0, size = 50) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  return fetchApi<RankingResponse>(`/api/dnf/ranking/all?${params}`);
}

// ---- 캐릭터 분석 ----

export function getCharacterAnalysis(characterId: string) {
  return fetchApi<CharacterAnalysisResponse>(`/api/dnf/analysis/${characterId}`);
}

// ---- 캐릭터 항목별 조회 (DB 전용) ----

export function getCharacterBasic(characterId: string) {
  return fetchApi<CharacterBasicResponse>(`/api/dnf/character/db/${characterId}/basic`);
}

export function getCharacterEquipment(characterId: string) {
  return fetchApi<CharacterEquipmentResponse>(`/api/dnf/character/db/${characterId}/equipment`);
}

export function getCharacterAvatar(characterId: string) {
  return fetchApi<CharacterAvatarResponse>(`/api/dnf/character/db/${characterId}/avatar`);
}

export function getCharacterCreature(characterId: string) {
  return fetchApi<CharacterCreatureResponse>(`/api/dnf/character/db/${characterId}/creature`);
}

export function getCharacterSkill(characterId: string) {
  return fetchApi<CharacterSkillResponse>(`/api/dnf/character/db/${characterId}/skill`);
}
