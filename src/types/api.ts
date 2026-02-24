/* ========================================================
 * DunTool API 타입 정의
 * API_DOCS.md 기준
 * ======================================================== */

// ---- 공통 ----

export interface StatusEntry {
  name: string;
  value: number | string;
}

// ---- 캐릭터 검색 (API #2) ----

export interface CharacterSearchItem {
  characterId: string;
  characterName: string;
  serverId: string;
  serverName: string;
  adventureName: string;
  fame: number;
  level: number;
  jobId: string;
  jobName: string;
  jobGrowId: string;
  jobGrowName: string;
  guildId: string | null;
  guildName: string | null;
  position: 'D' | 'B' | null;
  isRegistered: boolean;
  updatedAt: string;
}

export interface CharacterSearchResponse {
  success: boolean;
  message: string;
  isNew: boolean;
  adventureNameChanged: boolean;
  previousAdventureName: string | null;
  character: CharacterSearchItem;
}

// ---- 모험단 캐릭터 조회 (API #3) ----

export interface AdventureCharacter {
  characterId: string;
  characterName: string;
  serverId: string;
  serverName: string;
  position: 'D' | 'B' | null;
  fame: number;
  combatPower: number | null;
  level: number;
  jobId: string;
  jobName: string;
  jobGrowId: string;
  jobGrowName: string;
  guildId: string | null;
  guildName: string | null;
  updatedAt: string;
}

export interface AdventureCharacterListResponse {
  adventureName: string;
  totalCount: number;
  characters: AdventureCharacter[];
}

// ---- 모험단 클리어 수 (API #4) ----

export interface RaidSummary {
  raidName: string;
  totalNormal: number;
  totalSingle: number;
  totalHard: number;
  totalMatching: number;
  grandTotal: number;
}

export interface CharacterRaidClear {
  raidName: string;
  clearNormal: number;
  clearSingle: number;
  clearHard: number;
  clearMatching: number;
  total: number;
  lastClearedAt: string | null;
  updatedAt: string;
}

export interface CharacterClearDetail {
  characterId: string;
  characterName: string;
  fame: number;
  jobGrowName: string;
  raidClears: CharacterRaidClear[];
  totalClears: number;
}

export interface AdventureClearCountResponse {
  adventureName: string;
  characterCount: number;
  raidSummaries: RaidSummary[];
  characterDetails: CharacterClearDetail[];
}

// ---- 캐릭터 종합 정보 (API #1) ----

export interface BuffStatus {
  name: string;
  level: number;
  status: StatusEntry[];
}

export interface CharacterStatus {
  hp: number;
  mp: number;
  strength: number;
  intelligence: number;
  vitality: number;
  spirit: number;
  physicalAttack: number;
  magicalAttack: number;
  independentAttack: number;
  physicalCritical: number | null;
  magicalCritical: number | null;
  attackSpeed: number | null;
  castingSpeed: number | null;
  moveSpeed: number | null;
  cooldownReduction: number | null;
  cooldownRecovery: number | null;
  finalCooldownReduction: number | null;
  fireEnhancement: number | null;
  waterEnhancement: number | null;
  lightEnhancement: number | null;
  darkEnhancement: number | null;
  attackPowerIncrease: number | null;
  finalDamageIncrease: number | null;
  buffPower: number | null;
  fame?: number;
  buff: BuffStatus[] | null;
  rawStatus: StatusEntry[] | null;
}

export interface EnchantSkill {
  jobId: string;
  jobName: string;
  skills: { skillId: string; name: string; value: number }[];
}

export interface EquipEnchant {
  status: StatusEntry[];
  reinforceSkill: EnchantSkill[];
}

export interface FusionOption {
  buff: number | null;
  explain: string;
  explainDetail: string;
  buffExplain: string | null;
  buffExplainDetail: string | null;
}

export interface EquipUpgradeInfo {
  itemId: string;
  itemName: string;
  itemRarity: string;
  setItemId: string | null;
  setItemName: string | null;
  setPoint: number;
}

export interface EquipTune {
  level: number;
  upgrade: boolean;
  setPoint: number;
  status: StatusEntry[];
}

export interface Equipment {
  slotId: string;
  slotName: string;
  itemId: string;
  itemName: string;
  itemTypeId: string;
  itemType: string;
  itemTypeDetailId: string;
  itemTypeDetail: string;
  itemAvailableLevel: number;
  itemRarity: string;
  setItemId: string | null;
  setItemName: string | null;
  reinforce: number;
  itemGradeName: string | null;
  amplificationName: string | null;
  refine: number;
  enchant: EquipEnchant | null;
  fusionOption: { options: FusionOption[] } | null;
  upgradeInfo: EquipUpgradeInfo | null;
  tune: EquipTune[] | null;
  itemImageUrl: string;
  itemDetail: unknown;
}

export interface SetItemSlot {
  itemNo: string;
  slotId: string;
  slotName: string;
  itemRarity: string;
  fusionStone: boolean;
}

export interface SetItemActive {
  explain: string;
  explainDetail: string;
  buffExplain: string | null;
  buffExplainDetail: string | null;
  status: StatusEntry[];
  setPoint: { current: number; min: number; max: number } | null;
}

export interface SetItemInfo {
  setItemId: string;
  setItemName: string;
  setItemRarityName: string;
  active: SetItemActive;
  slotInfo: SetItemSlot[];
}

export interface AvatarEmblem {
  slotNo: number;
  slotColor: string;
  itemId: string;
  itemName: string;
  itemRarity: string;
  itemDetail: unknown;
}

export interface Avatar {
  slotId: string;
  slotName: string;
  itemId: string;
  itemName: string;
  itemRarity: string;
  clone: { itemId: string; itemName: string; itemDetail?: unknown } | null;
  optionAbility: string | null;
  emblems: AvatarEmblem[];
  itemImageUrl: string;
  itemDetail: unknown;
}

export interface CreatureArtifact {
  slotColor: string;
  itemId: string;
  itemName: string;
  itemAvailableLevel: number;
  itemRarity: string;
  itemImageUrl: string;
  itemDetail: unknown;
}

export interface Creature {
  itemId: string;
  itemName: string;
  itemRarity: string;
  clone: { itemId: string; itemName: string; itemDetail?: unknown } | null;
  artifact: CreatureArtifact[];
  itemImageUrl: string;
  itemDetail: unknown;
}

export interface FlagGem {
  slotNo: number;
  itemId: string;
  itemName: string;
  itemRarity: string;
  itemImageUrl: string;
  itemDetail: unknown;
}

export interface Flag {
  itemId: string;
  itemName: string;
  itemRarity: string;
  reinforce: number;
  reinforceStatus: StatusEntry[];
  gems: FlagGem[];
  itemImageUrl: string;
  itemDetail: unknown;
}

export interface MistAssimilation {
  level: number;
  expRate: string;
  status: StatusEntry[];
}

export interface Skill {
  skillId: string;
  name: string;
  level: number;
  requiredLevel: number;
}

export interface SkillStyle {
  hash: string;
  active: Skill[];
  passive: Skill[];
}

export interface RaidClearCount {
  raidName: string;
  clearNormal: number;
  clearSingle: number;
  clearHard: number;
  clearMatching: number;
  totalClears: number;
  lastClearedAt: string | null;
}

export interface DnfCharacterFullInfo {
  serverId: string;
  characterId: string;
  characterName: string;
  level: number;
  jobId: string;
  jobGrowId: string;
  jobName: string;
  jobGrowName: string;
  fame: number;
  adventureName: string;
  guildId: string | null;
  guildName: string | null;
  characterImageUrl: string;
  position: 'D' | 'B' | null;
  combatPower: number | null;
  status: CharacterStatus | null;
  equipment: Equipment[];
  setItemInfo: SetItemInfo[];
  avatar: Avatar[];
  creature: Creature | null;
  flag: Flag | null;
  mistAssimilation: MistAssimilation | null;
  skillStyle: SkillStyle | null;
  buffSkillEquip: BuffSkillEquip | null;
  combatStats: unknown;
  raidClearCount: RaidClearCount[];
}

// ---- 캐릭터 항목별 조회 응답 타입 ----

/** 1. 기본정보 조회 응답 */
export interface CharacterBasicResponse {
  serverId: string;
  characterId: string;
  characterName: string;
  level: number;
  jobId: string;
  jobGrowId: string;
  jobName: string;
  jobGrowName: string;
  fame: number;
  adventureName: string;
  guildId: string | null;
  guildName: string | null;
  characterImageUrl: string;
  position: 'D' | 'B' | null;
  combatPower: number | null;
  status: CharacterStatus | null;
  raidClearCount: RaidClearCount[];
}

/** 버프 스킬 정보 */
export interface BuffSkillInfo {
  skillId: string;
  name: string;
  option: {
    level: number;
    desc: string;
    values: string[];
  } | null;
}

/** 버프 스킬 장비 (스위칭) */
export interface BuffSkillEquip {
  skillInfo: BuffSkillInfo | null;
  equipment: Equipment[];
  avatar: Avatar[];
  creature: Creature | null;
}

/** 장비 엔드포인트 전용 세트 아이템 슬롯 (풀 응답의 SetItemSlot과 구조 상이) */
export interface EquipSetItemSlot {
  slotId: string;
  slotName: string;
  itemId: string;
  itemName: string;
  itemRarity: string;
}

/** 장비 엔드포인트 전용 세트 아이템 정보 (풀 응답의 SetItemInfo와 구조 상이) */
export interface EquipSetItemInfo {
  setItemId: string;
  setItemName: string;
  slotInfo: EquipSetItemSlot[];
  statusInfo: StatusEntry[];
}

/** 2. 장착장비 조회 응답 */
export interface CharacterEquipmentResponse {
  characterId: string;
  equipment: Equipment[];
  setItemInfo: EquipSetItemInfo[];
  buffSkillEquip: BuffSkillEquip | null;
}

/** 3. 아바타 조회 응답 */
export interface CharacterAvatarResponse {
  characterId: string;
  avatar: Avatar[];
}

/** 4. 크리처 조회 응답 */
export interface CharacterCreatureResponse {
  characterId: string;
  creature: Creature | null;
  flag: Flag | null;
  mistAssimilation: MistAssimilation | null;
}

/** 5. 스킬 스타일 조회 응답 */
export interface CharacterSkillResponse {
  characterId: string;
  skillStyle: SkillStyle | null;
}

// ---- 랭킹 (API #ranking) ----

export interface RankingItem {
  rank: number;
  characterId: string;
  serverId: string;
  serverName: string;
  characterName: string;
  level: number;
  jobName: string;
  jobGrowName: string;
  fame: number;
  combatPower: number | null;
  position: 'D' | 'B' | null;
  adventureName: string;
  guildName: string | null;
  characterImageUrl: string;
}

export interface RankingResponse {
  rankingType: 'ALL' | 'DEALER' | 'BUFFER' | 'JOB';
  filterValue: string | null;
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  rankings: RankingItem[];
}

// ---- 관리자 인증 ----

export interface AdminVerifyResponse {
  success: boolean;
  message: string;
  error?: string;
}

// ---- 아이템 검색 (관리자) ----

export interface ItemSearchRow {
  itemId: string;
  itemName: string;
  itemRarity: string;
  itemTypeId: string;
  itemType: string;
  itemTypeDetailId: string;
  itemTypeDetail: string;
  itemAvailableLevel: string;
  fame: number | null;
}

export interface ItemSearchResponse {
  rows: ItemSearchRow[];
}

export interface EnchantUpgrade {
  status: StatusEntry[];
  upgrade: number;
}

export interface CardInfo {
  slots: { slotId: string; slotName: string }[];
  enchant: EnchantUpgrade[];
}

export interface ItemDetailResponse {
  itemId: string;
  itemName: string;
  itemRarity: string;
  itemType: string;
  itemTypeDetail: string;
  itemAvailableLevel: string;
  itemExplain: string;
  itemExplainDetail: string;
  itemFlavorText: string;
  fame: number | null;
  setItemId?: string | null;
  setItemName?: string | null;
  cardInfo?: CardInfo;
  itemStatus?: StatusEntry[];
  obtainInfo?: ObtainInfo;
}

// ---- 획득처 정보 ----

export interface ObtainDungeonRow {
  name: string;
  details?: string[];
}

export interface ObtainDungeonEntry {
  type: string;
  rows: ObtainDungeonRow[];
}

export interface ObtainShopRow {
  name: string;
  details?: string[];
}

export interface ObtainShopEntry {
  rows: ObtainShopRow[];
}

export interface ObtainInfo {
  dungeon?: ObtainDungeonEntry[];
  shop?: ObtainShopEntry[];
}

// ---- 분석 기준 (관리자) ----

export type AnalysisCategory =
  | 'ENCHANT_CARD'
  | 'ENCHANT_JEWEL'
  | 'FUSION'
  | 'EQUIPMENT'
  | 'CREATURE'
  | 'CREATURE_EQUIP'
  | 'AURA_AVATAR'
  | 'TITLE';

export interface EnchantOption {
  name: string;
  value: string | number;
}

export interface ObtainEntry {
  obtainType: string;
  obtainName: string;
}

export interface AnalysisStandard {
  id: number;
  category: AnalysisCategory;
  position: string;
  slotName: string | null;
  tier: number | null;
  tierName: string | null;
  itemId: string | null;
  itemName: string;
  itemRarity: string | null;
  setItemId: string | null;
  setItemName: string | null;
  obtainType?: string | null;
  obtainName?: string | null;
  obtains: ObtainEntry[];
  createdAt: string;
  enchantOptions: EnchantOption[] | null;
  options: EnchantOption[] | null;
}

export interface AnalysisStandardListResponse {
  totalCount: number;
  standards: AnalysisStandard[];
}

// ---- 티어 관리 (관리자) ----

/** 장비 부류 */
export type SlotGroup = 'ARMOR' | 'ACCESSORY' | 'SPECIAL' | 'WEAPON';

export interface TierInfo {
  id: number;
  slotGroup: SlotGroup;
  tier: number;
  tierName: string;
  description: string | null;
  createdAt: string;
}

export interface TierListResponse {
  totalCount: number;
  tiers: TierInfo[];
}

export interface TierCreateRequest {
  slotGroup: SlotGroup;
  tier: number;
  tierName: string;
  description?: string;
}

export interface TierUpdateRequest {
  tierName: string;
  description?: string;
}

// ---- 배치 등록 (관리자) ----

export interface BatchEnchantItem {
  slotName: string;
  itemId: string;
  itemName: string;
  itemRarity?: string;
  enchantOptions: EnchantOption[];
  obtains?: ObtainEntry[];
}

export interface BatchEnchantRequest {
  category: 'ENCHANT_CARD' | 'ENCHANT_JEWEL';
  position: 'D' | 'B';
  items: BatchEnchantItem[];
}

export interface BatchGeneralItem {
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

export interface BatchGeneralRequest {
  category: AnalysisCategory;
  position?: 'D' | 'B' | 'ALL';
  items: BatchGeneralItem[];
}

export interface BatchFailedItem {
  itemName: string;
  reason: string;
}

export interface BatchRegisterResponse {
  successCount: number;
  failedCount: number;
  registered: AnalysisStandard[];
  failed: BatchFailedItem[];
}

// ---- 캐릭터 분석 결과 ----

export interface RegisteredStandard {
  standardId: number;
  itemId?: string;
  itemName: string;
  itemRarity: string | null;
  setItemId?: string | null;
  setItemName?: string | null;
  tier?: number | null;
  options?: EnchantOption[];
  obtains?: ObtainEntry[];
}

export interface BaseAnalysisResult {
  matched: boolean;
  analysisType: string;
  currentItemId: string | null;
  currentValue: string | null;
  currentRarity: string | null;
  matchedStandardItemId: string | null;
  matchedStandardName: string | null;
  registeredStandards: RegisteredStandard[];
}

export interface EnchantAnalysisResult {
  matched: boolean;
  currentOptions: EnchantOption[];
  matchedStandard: {
    standardId: number;
    itemId?: string;
    itemName: string;
    options: EnchantOption[];
  } | null;
  registeredStandards: RegisteredStandard[];
}

// ---- 티어 기반 장비 분석 ----

export interface TierResult {
  tier: number;
  tierName: string;
  matched: boolean;
  autoPassedByHigherTier: boolean;
  currentItemId: string | null;
  currentValue: string | null;
  currentRarity: string | null;
  matchedStandardItemId: string | null;
  matchedStandardName: string | null;
  registeredStandards: RegisteredStandard[];
}

export interface TierEquipmentAnalysis {
  overallMatched: boolean;
  highestMatchedTier: number | null;
  tierResults: TierResult[];
}

export interface SlotAnalysis {
  slotId: string;
  slotName: string;
  currentItemId: string;
  currentItemName: string;
  currentItemRarity: string;
  equipmentAnalysis: TierEquipmentAnalysis | null;
  enchantAnalysis: EnchantAnalysisResult | null;
  fusionAnalysis: BaseAnalysisResult | null;
}

export interface CreatureAnalysis {
  creatureResult: OptionBasedAnalysisResult | null;
  creatureEquipResults: BaseAnalysisResult[];
}

export interface OptionBasedAnalysisResult {
  matched: boolean;
  analysisType: string;
  currentItemId: string | null;
  currentItemName: string | null;
  currentOptions: EnchantOption[];
  matchedStandard: {
    standardId: number;
    itemId?: string;
    itemName: string;
    options: EnchantOption[];
  } | null;
  registeredStandards: RegisteredStandard[];
}

export interface AuraAvatarAnalysis {
  result: OptionBasedAnalysisResult | null;
}

export interface TitleAnalysis {
  result: OptionBasedAnalysisResult | null;
}

export interface AnalysisSummary {
  totalItems: number;
  matchedItems: number;
  unmatchedItems: number;
  achievementRate: number;
  unmatchedSlots: string[];
}

export interface CharacterAnalysisResponse {
  characterId: string;
  characterName: string;
  serverId: string;
  position: string;
  jobGrowName: string;
  fame: number;
  dominantSetId: string | null;
  dominantSetName: string | null;
  slotAnalysisList: SlotAnalysis[];
  creatureAnalysis: CreatureAnalysis | null;
  auraAvatarAnalysis: AuraAvatarAnalysis | null;
  titleAnalysis: TitleAnalysis | null;
  summary: AnalysisSummary;
}
