import type {
  AdminVerifyResponse,
  AnalysisCategory,
  AnalysisStandard,
  AnalysisStandardListResponse,
  BatchEnchantRequest,
  BatchGeneralRequest,
  BatchRegisterResponse,
  EnchantOption,
  ItemDetailResponse,
  ItemSearchResponse,
  ObtainEntry,
  SlotGroup,
  TierCreateRequest,
  TierInfo,
  TierListResponse,
  TierUpdateRequest,
} from '@/types/api';

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string;
const ADMIN_KEY_STORAGE = 'dt_admin_key';

// ---- 키 관리 ----

export function getStoredAdminKey(): string | null {
  return localStorage.getItem(ADMIN_KEY_STORAGE);
}

export function storeAdminKey(key: string): void {
  localStorage.setItem(ADMIN_KEY_STORAGE, key);
}

export function clearAdminKey(): void {
  localStorage.removeItem(ADMIN_KEY_STORAGE);
}

// ---- 공통 fetch 래퍼 ----

async function adminFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const key = getStoredAdminKey();
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(key ? { 'X-Admin-Key': key } : {}),
    },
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

  // 204 No Content
  if (res.status === 204) return undefined as unknown as T;

  return res.json() as Promise<T>;
}

// ---- 인증 확인 ----

export function verifyAdmin(apiKey?: string) {
  const key = apiKey ?? getStoredAdminKey();
  return fetch(`${BASE_URL}/api/admin/verify`, {
    headers: {
      'Content-Type': 'application/json',
      ...(key ? { 'X-Admin-Key': key } : {}),
    },
  }).then(async (res) => {
    const body = (await res.json()) as AdminVerifyResponse;
    if (!res.ok) throw new Error(body.message ?? '인증 실패');
    return body;
  });
}

// ---- 아이템 검색 ----

export interface ItemSearchOptions {
  hashtag?: string;
  limit?: number;
  wordType?: 'match' | 'front' | 'full';
  minLevel?: number;
  maxLevel?: number;
  rarity?: string;
}

export function searchItems(itemName: string, options?: ItemSearchOptions) {
  const params = new URLSearchParams({ itemName });
  if (options?.hashtag) params.set('hashtag', options.hashtag);
  if (options?.limit) params.set('limit', String(options.limit));
  if (options?.wordType) params.set('wordType', options.wordType);
  if (options?.minLevel) params.set('minLevel', String(options.minLevel));
  if (options?.maxLevel) params.set('maxLevel', String(options.maxLevel));
  if (options?.rarity) params.set('rarity', options.rarity);
  return adminFetch<ItemSearchResponse>(`/api/admin/item/search?${params}`);
}

// ---- 아이템 상세 조회 ----

export function getItemDetail(itemId: string) {
  return adminFetch<ItemDetailResponse>(`/api/admin/item/${itemId}`);
}

// ---- 마법부여 기준 등록 ----

export interface EnchantStandardPayload {
  category: 'ENCHANT_CARD' | 'ENCHANT_JEWEL';
  position: 'D' | 'B';
  slotName: string;
  itemId: string;
  itemName: string;
  itemRarity?: string;
  enchantOptions: EnchantOption[];
  obtainType?: string;
  obtainName?: string;
}

export function registerEnchantStandard(payload: EnchantStandardPayload) {
  return adminFetch<AnalysisStandard>('/api/admin/analysis/standard/enchant', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ---- 일반 기준 등록 ----

export interface GeneralStandardPayload {
  category: AnalysisCategory;
  position?: 'D' | 'B' | 'ALL';
  slotName?: string;
  tier?: number;
  itemId?: string;
  itemName: string;
  itemRarity?: string;
  setItemId?: string;
  setItemName?: string;
  options?: EnchantOption[];
  obtains?: ObtainEntry[];
}

export function registerGeneralStandard(payload: GeneralStandardPayload) {
  return adminFetch<AnalysisStandard>('/api/admin/analysis/standard', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ---- 배치(일괄) 등록 ----

export function registerEnchantBatch(payload: BatchEnchantRequest) {
  return adminFetch<BatchRegisterResponse>('/api/admin/analysis/standard/enchant/batch', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function registerGeneralBatch(payload: BatchGeneralRequest) {
  return adminFetch<BatchRegisterResponse>('/api/admin/analysis/standard/batch', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ---- 간편 배치 등록 (서버가 던파 API 호출하여 자동 채움) ----

export interface SimpleBatchItem {
  itemId: string;
  position?: 'D' | 'B' | 'ALL';
  slotName?: string;
  tier?: number;
}

export interface SimpleBatchRequest {
  category: AnalysisCategory;
  position?: 'D' | 'B' | 'ALL';
  items: SimpleBatchItem[];
}

export function registerSimpleBatch(payload: SimpleBatchRequest) {
  return adminFetch<BatchRegisterResponse>('/api/admin/analysis/standard/simple/batch', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ---- 기준 조회 ----

export function getAllStandards() {
  return adminFetch<AnalysisStandardListResponse>('/api/admin/analysis/standard');
}

export function getStandardsByCategory(category: AnalysisCategory) {
  return adminFetch<AnalysisStandardListResponse>(`/api/admin/analysis/standard/category/${category}`);
}

export function getStandardsByCategoryAndSlot(category: AnalysisCategory, slotName: string) {
  const params = new URLSearchParams({ slotName });
  return adminFetch<AnalysisStandardListResponse>(
    `/api/admin/analysis/standard/category/${category}/slot?${params}`,
  );
}

export function getStandardById(id: number) {
  return adminFetch<AnalysisStandard>(`/api/admin/analysis/standard/${id}`);
}

// ---- 기준 삭제 ----

export function deleteStandard(id: number) {
  return adminFetch<void>(`/api/admin/analysis/standard/${id}`, { method: 'DELETE' });
}

// ---- 티어 관리 ----

export function getAllTiers() {
  return adminFetch<TierListResponse>('/api/admin/analysis/standard/tier');
}

export function getTiersBySlotGroup(slotGroup: SlotGroup) {
  return adminFetch<TierListResponse>(`/api/admin/analysis/standard/tier/${slotGroup}`);
}

export function createTier(payload: TierCreateRequest) {
  return adminFetch<TierInfo>('/api/admin/analysis/standard/tier', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateTier(slotGroup: SlotGroup, tier: number, payload: TierUpdateRequest) {
  return adminFetch<TierInfo>(`/api/admin/analysis/standard/tier/${slotGroup}/${tier}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteTier(slotGroup: SlotGroup, tier: number) {
  return adminFetch<void>(`/api/admin/analysis/standard/tier/${slotGroup}/${tier}`, { method: 'DELETE' });
}
