import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Trash2, Plus, Search, Eye, ChevronDown, ChevronUp, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  searchItems,
  getItemDetail,
  registerGeneralBatch,
  registerSimpleBatch,
  getAllStandards,
  deleteStandard,
  getAllTiers,
} from '@/services/adminApi';
import type {
  AnalysisCategory,
  AnalysisStandard,
  BatchFailedItem,
  EnchantOption,
  ItemDetailResponse,
  ItemSearchRow,
  TierInfo,
} from '@/types/api';
import {
  CATEGORY_LABELS,
  ALL_CATEGORIES,
  SLOT_NAMES,
  OPTION_BASED_CATEGORIES,
  detectRegistrableCategory,
  detectSlotFromItem,
  getSlotGroup,
} from '@/lib/analysis';
import { RARITY_COLOR, getItemImageUrl } from '@/lib/game';
import styles from './AdminAnalysisPage.module.css';

// ---- 배치 대기열 아이템 ----
interface BatchQueueItem {
  id: string;
  item: ItemSearchRow | null; // 검색 아이템 (null = 수동 입력)
  itemName: string;
  slotName: string;
  tier: number;
  // 수동 입력 전용 (simple API 사용 불가 시 펴백)
  options: EnchantOption[];
  obtainType: string;
  obtainName: string;
}

// ---- 배치 대기열 패널 ----
function BatchQueuePanel({
  queue,
  category,
  position,
  tiers,
  onCategoryChange,
  onPositionChange,
  onUpdateItem,
  onRemoveItem,
  onClearAll,
  onSubmit,
  onAddManualItem,
  submitting,
  result,
}: {
  queue: BatchQueueItem[];
  category: AnalysisCategory | '';
  position: 'D' | 'B' | 'ALL';
  tiers: TierInfo[];
  onCategoryChange: (c: AnalysisCategory | '') => void;
  onPositionChange: (p: 'D' | 'B' | 'ALL') => void;
  onUpdateItem: (id: string, updates: Partial<Pick<BatchQueueItem, 'slotName' | 'tier' | 'options' | 'obtainType' | 'obtainName'>>) => void;
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
  onSubmit: () => void;
  onAddManualItem: (itemName: string, options: EnchantOption[], obtainType?: string, obtainName?: string) => void;
  submitting: boolean;
  result: { success: number; failed: BatchFailedItem[] } | null;
}) {
  const isEnchant = category === 'ENCHANT_CARD' || category === 'ENCHANT_JEWEL';
  const isOptionBased = OPTION_BASED_CATEGORIES.includes(category as AnalysisCategory);
  const needsSlot = [
    'ENCHANT_CARD', 'ENCHANT_JEWEL', 'FUSION', 'EQUIPMENT',
  ].includes(category);
  const needsTier = category === 'EQUIPMENT';

  // 수동 등록 폼 상태 (옵션 기반 카테고리)
  const [manualName, setManualName] = useState('');
  const [manualOptions, setManualOptions] = useState<EnchantOption[]>([{ name: '', value: '' }]);
  const [manualObtainType, setManualObtainType] = useState('');
  const [manualObtainName, setManualObtainName] = useState('');

  const handleAddOption = () => {
    setManualOptions((prev) => [...prev, { name: '', value: '' }]);
  };

  const handleRemoveOption = (idx: number) => {
    setManualOptions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleOptionChange = (idx: number, field: 'name' | 'value', val: string) => {
    setManualOptions((prev) =>
      prev.map((o, i) => i === idx ? { ...o, [field]: val } : o),
    );
  };

  const handleManualSubmit = () => {
    const trimmedName = manualName.trim();
    const validOptions = manualOptions.filter((o) => o.name.trim() && String(o.value).trim());
    if (!trimmedName || validOptions.length === 0) return;
    onAddManualItem(trimmedName, validOptions.map((o) => ({ name: o.name.trim(), value: String(o.value).trim() })), manualObtainType.trim(), manualObtainName.trim());
    setManualName('');
    setManualOptions([{ name: '', value: '' }]);
    setManualObtainType('');
    setManualObtainName('');
  };

  return (
    <div className={styles.batchPanel}>
      <div className={styles.batchHeader}>
        <p className={styles.batchTitle}>
          배치 대기열 <span className={styles.batchCount}>{queue.length}</span>
        </p>
        <button type="button" className={styles.batchClearBtn} onClick={onClearAll}>
          전체 삭제
        </button>
      </div>

      {/* 카테고리 + 포지션 */}
      <div className={styles.batchConfig}>
        <div className={styles.batchConfigField}>
          <label className={styles.formLabel}>카테고리</label>
          <select
            className={styles.formInput}
            value={category}
            onChange={(e) => {
              const newCat = e.target.value as AnalysisCategory;
              onCategoryChange(newCat);
              // 마법부여는 ALL 불가 → D로, 일반은 ALL 기본
              const isEnch = newCat === 'ENCHANT_CARD' || newCat === 'ENCHANT_JEWEL';
              if (isEnch && position === 'ALL') onPositionChange('D');
              if (!isEnch && position !== 'ALL') onPositionChange('ALL');
            }}
          >
            <option value="">선택</option>
            {ALL_CATEGORIES.map((c) => (
              <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
            ))}
          </select>
        </div>
        <div className={styles.batchConfigField}>
          <label className={styles.formLabel}>포지션</label>
          <select
            className={styles.formInput}
            value={position}
            onChange={(e) => onPositionChange(e.target.value as 'D' | 'B' | 'ALL')}
          >
            {isEnchant ? (
              <>
                <option value="D">딜러 (D)</option>
                <option value="B">버퍼 (B)</option>
              </>
            ) : (
              <>
                <option value="ALL">공통 (ALL)</option>
                <option value="D">딜러 (D)</option>
                <option value="B">버퍼 (B)</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* 옵션 기반 카테고리: 수동 등록 폼 */}
      {isOptionBased && (
        <div className={styles.manualForm}>
          <p className={styles.manualFormTitle}>옵션 기반 등록</p>
          <div className={styles.batchConfigField}>
            <label className={styles.formLabel}>이름</label>
            <input
              className={styles.formInput}
              placeholder="아이템/기준 이름"
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
            />
          </div>
          <div className={styles.optionRows}>
            <label className={styles.formLabel}>옵션 목록</label>
            {manualOptions.map((opt, idx) => (
              <div key={idx} className={styles.optionRow}>
                <input
                  className={styles.optionInput}
                  placeholder="옵션명"
                  value={opt.name}
                  onChange={(e) => handleOptionChange(idx, 'name', e.target.value)}
                />
                <input
                  className={styles.optionInput}
                  placeholder="값"
                  value={opt.value}
                  onChange={(e) => handleOptionChange(idx, 'value', e.target.value)}
                />
                <button
                  type="button"
                  className={styles.batchRemoveBtn}
                  onClick={() => handleRemoveOption(idx)}
                  title="옵션 삭제"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            <button type="button" className={styles.addOptionBtn} onClick={handleAddOption}>
              <Plus className="h-3 w-3" /> 옵션 추가
            </button>
          </div>
          <div className={styles.obtainRow}>
            <div className={styles.batchConfigField}>
              <label className={styles.formLabel}>획득처 유형</label>
              <input
                className={styles.formInput}
                placeholder="예: 레이드, 상점"
                value={manualObtainType}
                onChange={(e) => setManualObtainType(e.target.value)}
              />
            </div>
            <div className={styles.batchConfigField}>
              <label className={styles.formLabel}>획득처 이름</label>
              <input
                className={styles.formInput}
                placeholder="예: 바칼 레이드"
                value={manualObtainName}
                onChange={(e) => setManualObtainName(e.target.value)}
              />
            </div>
          </div>
          <Button
            size="sm"
            onClick={handleManualSubmit}
            disabled={!manualName.trim() || manualOptions.every((o) => !o.name.trim() || !String(o.value).trim())}
            className="w-full gap-1 text-xs"
          >
            <Plus className="h-3 w-3" /> 대기열에 추가
          </Button>
        </div>
      )}

      {/* 대기열 목록 */}
      <div className={styles.batchList}>
        {queue.map((q) => {
          const isManual = !q.item; // 수동 입력 아이템
          return (
            <div key={q.id} className={styles.batchItem}>
              {q.item && (
                <img
                  src={getItemImageUrl(q.item.itemId)}
                  alt={q.itemName}
                  className={styles.itemThumb}
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                />
              )}
              <div className={styles.batchItemInfo}>
                <p className={styles.itemName} style={{ color: q.item ? (RARITY_COLOR[q.item.itemRarity] ?? 'inherit') : 'inherit' }}>
                  {q.itemName}
                  {!isManual && <span className={styles.batchEnchantBadge} style={{ marginLeft: 6 }}>자동</span>}
                </p>
                <div className={styles.batchItemFields}>
                  {needsSlot && (
                    <select
                      className={styles.batchSelect}
                      value={q.slotName}
                      onChange={(e) => onUpdateItem(q.id, { slotName: e.target.value })}
                    >
                      <option value="">부위</option>
                      {SLOT_NAMES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  )}
                  {needsTier && (() => {
                    const sg = getSlotGroup(q.slotName);
                    const filtered = sg ? tiers.filter((t) => t.slotGroup === sg) : [];
                    return (
                      <select
                        className={styles.batchSelect}
                        value={q.tier}
                        onChange={(e) => onUpdateItem(q.id, { tier: Number(e.target.value) })}
                        disabled={!sg}
                      >
                        {!sg && <option value={0}>부위를 먼저 선택</option>}
                        {filtered.length === 0 && sg && (
                          <option value={1}>티어 1</option>
                        )}
                        {filtered.map((t) => (
                          <option key={`${t.slotGroup}_${t.tier}`} value={t.tier}>
                            티어 {t.tier} ({t.tierName})
                          </option>
                        ))}
                      </select>
                    );
                  })()}
                  {isOptionBased && q.options.length > 0 && (
                    <span className={styles.batchEnchantBadge}>
                      옵션 {q.options.length}개
                    </span>
                  )}
                </div>
                {/* 수동 입력 아이템에만 획득처 표시 */}
                {isManual && (
                  <div className={styles.obtainRow}>
                    <input
                      className={styles.batchSelect}
                      value={q.obtainType}
                      onChange={(e) => onUpdateItem(q.id, { obtainType: e.target.value })}
                      placeholder="획득처 유형"
                    />
                    <input
                      className={styles.batchSelect}
                      value={q.obtainName}
                      onChange={(e) => onUpdateItem(q.id, { obtainName: e.target.value })}
                      placeholder="획득처 이름"
                    />
                  </div>
                )}
              </div>
              <button
                type="button"
                className={styles.batchRemoveBtn}
                onClick={() => onRemoveItem(q.id)}
                title="삭제"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* 결과 표시 */}
      {result && (
        <div className={styles.batchResult}>
          <p className={styles.batchResultText}>
            <span style={{ color: 'var(--color-accent-green)' }}>성공 {result.success}건</span>
            {result.failed.length > 0 && (
              <span style={{ color: 'var(--color-accent-red)' }}> · 실패 {result.failed.length}건</span>
            )}
          </p>
          {result.failed.map((f, i) => (
            <p key={i} className={styles.batchFailedText}>
              {f.itemName}: {f.reason}
            </p>
          ))}
        </div>
      )}

      {/* 일괄 등록 버튼 */}
      {queue.length > 0 && (
        <Button
          onClick={onSubmit}
          disabled={submitting || !category}
          className="w-full gap-2"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : `일괄 등록 (${queue.length}건)`}
        </Button>
      )}
    </div>
  );
}

// ---- 아이템 상세 다이얼로그 ----
function ItemDetailDialog({
  open,
  onClose,
  detail,
  loading,
  error,
}: {
  open: boolean;
  onClose: () => void;
  detail: ItemDetailResponse | null;
  loading: boolean;
  error: string | null;
}) {

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>아이템 상세</DialogTitle>
          <DialogDescription>아이템의 상세 정보를 확인합니다.</DialogDescription>
        </DialogHeader>

        {loading && (
          <div className={styles.detailLoading}>
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        )}

        {error && <p className={styles.authError}>{error}</p>}

        {detail && (
          <div className={styles.detailBody}>
            {/* 상단: 이미지 + 기본 정보 */}
            <div className={styles.detailTop}>
              <img
                src={getItemImageUrl(detail.itemId)}
                alt={detail.itemName}
                className={styles.detailImage}
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
              />
              <div className={styles.detailInfo}>
                <p className={styles.detailName} style={{ color: RARITY_COLOR[detail.itemRarity] ?? 'inherit' }}>
                  {detail.itemName}
                </p>
                <p className={styles.detailMeta}>{detail.itemRarity} · {detail.itemType} · {detail.itemTypeDetail}</p>
                <p className={styles.detailMeta}>Lv.{detail.itemAvailableLevel}{detail.fame != null ? ` · 명성 ${detail.fame}` : ''}</p>
              </div>
            </div>

            {/* 설명 */}
            {detail.itemExplainDetail && (
              <div className={styles.detailExplain}>
                <p className={styles.detailExplainText}>{detail.itemExplainDetail}</p>
              </div>
            )}

            {/* 아이템 스탯 */}
            {detail.itemStatus && detail.itemStatus.length > 0 && (
              <div className={styles.detailItemStatus}>
                <p className={styles.detailSectionTitle}>아이템 옵션</p>
                <div className={styles.detailItemStatusList}>
                  {detail.itemStatus.map((s, i) => (
                    <div key={i} className={styles.detailItemStatusRow}>
                      <span className={styles.detailItemStatusName}>{s.name}</span>
                      <span className={styles.detailItemStatusValue}>{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 마법부여 옵션 (카드/보주) */}
            {detail.cardInfo?.enchant && detail.cardInfo.enchant.length > 0 && (
              <div className={styles.detailEnchant}>
                <p className={styles.detailSectionTitle}>마법부여 옵션</p>
                {detail.cardInfo.enchant
                  .slice()
                  .sort((a, b) => a.upgrade - b.upgrade)
                  .map((enc, idx) => (
                    <div key={idx} className={styles.detailEnchantGroup}>
                      <p className={styles.detailEnchantUpgrade}>
                        {enc.upgrade === 0 ? '기본' : `+${enc.upgrade} 업그레이드`}
                      </p>
                      <div className={styles.detailEnchantList}>
                        {enc.status.map((s, si) => (
                          <span key={si} className={styles.detailEnchantStat}>
                            {s.name}: {s.value}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {/* 적용 부위 (카드) */}
            {detail.cardInfo?.slots && detail.cardInfo.slots.length > 0 && (
              <div className={styles.detailSlots}>
                <p className={styles.detailSectionTitle}>적용 부위</p>
                <div className={styles.detailSlotList}>
                  {detail.cardInfo.slots.map((slot) => (
                    <span key={slot.slotId} className={styles.detailSlotTag}>{slot.slotName}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ---- 메인 관리자 페이지 ----
export default function AdminAnalysisPage() {
  // ---- 아이템 검색 ----
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ItemSearchRow[]>([]);
  const [searching, setSearching] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filterRarity, setFilterRarity] = useState('');
  const [filterWordType, setFilterWordType] = useState<'' | 'match' | 'front' | 'full'>('full');
  const [filterMinLevel, setFilterMinLevel] = useState('');
  const [filterMaxLevel, setFilterMaxLevel] = useState('');
  const [filterHashtag, setFilterHashtag] = useState('');
  const [filterLimit, setFilterLimit] = useState('30');

  // ---- 아이템 상세 다이얼로그 ----
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailData, setDetailData] = useState<ItemDetailResponse | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // ---- 배치 등록 ----
  const [batchQueue, setBatchQueue] = useState<BatchQueueItem[]>([]);
  const [batchCategory, setBatchCategory] = useState<AnalysisCategory | ''>('');
  const [batchPosition, setBatchPosition] = useState<'D' | 'B' | 'ALL'>('ALL');
  const [batchSubmitting, setBatchSubmitting] = useState(false);
  const [batchResult, setBatchResult] = useState<{ success: number; failed: BatchFailedItem[] } | null>(null);
  const batchIdCounter = useRef(0);

  // ---- 티어 목록 ----
  const [tierList, setTierList] = useState<TierInfo[]>([]);

  useEffect(() => {
    getAllTiers().then((res) => setTierList(res.tiers)).catch(() => {});
  }, []);

  const openDetail = (itemId: string) => {
    setDetailData(null);
    setDetailError(null);
    setDetailLoading(true);
    setDetailOpen(true);
    getItemDetail(itemId)
      .then(setDetailData)
      .catch(() => setDetailError('아이템 정보를 불러올 수 없습니다.'))
      .finally(() => setDetailLoading(false));
  };

  // ---- 기준 목록 ----
  const [standards, setStandards] = useState<AnalysisStandard[]>([]);
  const [standardsLoading, setStandardsLoading] = useState(false);
  const [filterCategory, setFilterCategory] = useState<AnalysisCategory | 'ALL'>('ALL');

  const loadStandards = useCallback(() => {
    setStandardsLoading(true);
    getAllStandards()
      .then((res) => setStandards(res.standards))
      .catch(() => {})
      .finally(() => setStandardsLoading(false));
  }, []);

  useEffect(() => { loadStandards(); }, [loadStandards]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await searchItems(searchQuery.trim(), {
        limit: filterLimit ? Number(filterLimit) : 30,
        rarity: filterRarity || undefined,
        wordType: filterWordType || undefined,
        minLevel: filterMinLevel ? Number(filterMinLevel) : undefined,
        maxLevel: filterMaxLevel ? Number(filterMaxLevel) : undefined,
        hashtag: filterHashtag || undefined,
      });
      setSearchResults(res.rows);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteStandard(id);
      setStandards((prev) => prev.filter((s) => s.id !== id));
    } catch {
      // 삭제 실패 시 무시
    }
  };

  // ---- 배치 핸들러 ----
  const handleAddToBatch = (item: ItemSearchRow) => {
    // 이미 대기열에 있으면 무시
    if (batchQueue.some((q) => q.item?.itemId === item.itemId)) return;

    const cat = detectRegistrableCategory(item.itemTypeId, item.itemTypeDetailId);
    const queueId = `${item.itemId}_${++batchIdCounter.current}`;

    // 첫 아이템 추가 시 카테고리 자동 세팅
    if (batchQueue.length === 0 && cat) {
      setBatchCategory(cat);
    }

    // 장비 부위 자동 감지 (프론트 힌트용, 서버가 최종 결정)
    const autoSlot = detectSlotFromItem(item.itemTypeDetailId)
      || ((SLOT_NAMES as readonly string[]).includes(item.itemTypeDetail) ? item.itemTypeDetail : '');

    const newItem: BatchQueueItem = {
      id: queueId,
      item,
      itemName: item.itemName,
      slotName: autoSlot,
      tier: 1,
      options: [],
      obtainType: '',
      obtainName: '',
    };

    setBatchQueue((prev) => [...prev, newItem]);
    setBatchResult(null);
  };

  /** 옵션 기반 카테고리 수동 등록 (크리처/오라/칭호 - itemId 없음) */
  const handleAddManualItem = (itemName: string, options: EnchantOption[], obtainType?: string, obtainName?: string) => {
    if (batchQueue.some((q) => q.itemName === itemName)) return;

    const queueId = `manual_${++batchIdCounter.current}`;
    const newItem: BatchQueueItem = {
      id: queueId,
      item: null,
      itemName,
      slotName: '',
      tier: 1,
      options,
      obtainType: obtainType ?? '',
      obtainName: obtainName ?? '',
    };

    setBatchQueue((prev) => [...prev, newItem]);
    setBatchResult(null);
  };

  const handleBatchUpdateItem = (id: string, updates: Partial<Pick<BatchQueueItem, 'slotName' | 'tier' | 'options' | 'obtainType' | 'obtainName'>>) => {
    setBatchQueue((prev) =>
      prev.map((q) => q.id === id ? { ...q, ...updates } : q),
    );
  };

  const handleBatchRemoveItem = (id: string) => {
    setBatchQueue((prev) => prev.filter((q) => q.id !== id));
  };

  const handleBatchClearAll = () => {
    setBatchQueue([]);
    setBatchResult(null);
  };

  const handleBatchSubmit = async () => {
    if (!batchCategory || batchQueue.length === 0) return;
    setBatchSubmitting(true);
    setBatchResult(null);
    try {
      // itemId가 있는 아이템 → simple/batch (서버가 자동 추출)
      const simpleItems = batchQueue.filter((q) => q.item);
      // 수동 입력 아이템 → 기존 general/batch (options 등 프론트에서 전달)
      const manualItems = batchQueue.filter((q) => !q.item);

      let totalSuccess = 0;
      const allFailed: BatchFailedItem[] = [];

      // simple batch 등록
      if (simpleItems.length > 0) {
        const isEquipment = batchCategory === 'EQUIPMENT';
        const res = await registerSimpleBatch({
          category: batchCategory,
          position: batchPosition,
          items: simpleItems.map((q) => ({
            itemId: q.item!.itemId,
            slotName: q.slotName || undefined,
            ...(isEquipment ? { tier: q.tier } : {}),
          })),
        });
        totalSuccess += res.successCount;
        allFailed.push(...res.failed);
      }

      // 수동 입력 아이템 등록 (기존 API 폴백)
      if (manualItems.length > 0) {
        const isOptionBased = OPTION_BASED_CATEGORIES.includes(batchCategory);
        const res = await registerGeneralBatch({
          category: batchCategory,
          position: batchPosition,
          items: manualItems.map((q) => ({
            itemName: q.itemName,
            obtains: (q.obtainType || q.obtainName)
              ? [{ obtainType: q.obtainType, obtainName: q.obtainName }]
              : undefined,
            ...(isOptionBased && q.options.length > 0 ? { options: q.options } : {}),
          })),
        });
        totalSuccess += res.successCount;
        allFailed.push(...res.failed);
      }

      setBatchResult({ success: totalSuccess, failed: allFailed });
      const failedNames = new Set(allFailed.map((f) => f.itemName));
      setBatchQueue((prev) => prev.filter((q) => failedNames.has(q.itemName)));
      loadStandards();
    } catch (err) {
      setBatchResult({
        success: 0,
        failed: [{ itemName: '전체', reason: err instanceof Error ? err.message : '등록 실패' }],
      });
    } finally {
      setBatchSubmitting(false);
    }
  };

  const filteredStandards =
    filterCategory === 'ALL'
      ? standards
      : standards.filter((s) => s.category === filterCategory);

  /** 카테고리·부위별 그룹핑 */
  const groupedStandards = useMemo(() => {
    const SLOT_BASED: string[] = ['EQUIPMENT', 'ENCHANT_CARD', 'ENCHANT_JEWEL', 'FUSION'];

    // 전체 보기 → 카테고리별 그룹
    if (filterCategory === 'ALL') {
      const catMap = new Map<AnalysisCategory, AnalysisStandard[]>();
      for (const s of filteredStandards) {
        if (!catMap.has(s.category)) catMap.set(s.category, []);
        catMap.get(s.category)!.push(s);
      }
      return ALL_CATEGORIES
        .filter((c) => catMap.has(c))
        .map((c) => ({ key: c, label: CATEGORY_LABELS[c], items: catMap.get(c)! }));
    }

    // 부위가 있는 카테고리 → 부위별 그룹
    if (SLOT_BASED.includes(filterCategory)) {
      const slotMap = new Map<string, AnalysisStandard[]>();
      for (const s of filteredStandards) {
        const key = s.slotName || '미분류';
        if (!slotMap.has(key)) slotMap.set(key, []);
        slotMap.get(key)!.push(s);
      }
      const ordered: { key: string; label: string; items: AnalysisStandard[] }[] = [];
      for (const slot of SLOT_NAMES) {
        if (slotMap.has(slot)) {
          ordered.push({ key: slot, label: slot, items: slotMap.get(slot)! });
          slotMap.delete(slot);
        }
      }
      for (const [key, items] of slotMap) {
        ordered.push({ key, label: key, items });
      }
      return ordered;
    }

    // 기타 → 단일 그룹
    return [{ key: filterCategory, label: CATEGORY_LABELS[filterCategory as AnalysisCategory], items: filteredStandards }];
  }, [filteredStandards, filterCategory]);

  return (
    <div className={styles.container}>
      {/* 헤더 */}
      <div className={styles.headerBar}>
        <h1 className={styles.headerTitle}>최종급 기준 관리</h1>
      </div>

      {/* 3단 레이아웃 */}
      <div className={styles.triLayout}>
        {/* 왼쪽: 배치 대기열 */}
        <BatchQueuePanel
          queue={batchQueue}
          category={batchCategory}
          position={batchPosition}
          tiers={tierList}
          onCategoryChange={setBatchCategory}
          onPositionChange={setBatchPosition}
          onUpdateItem={handleBatchUpdateItem}
          onRemoveItem={handleBatchRemoveItem}
          onClearAll={handleBatchClearAll}
          onSubmit={handleBatchSubmit}
          onAddManualItem={handleAddManualItem}
          submitting={batchSubmitting}
          result={batchResult}
        />

        {/* 가운데: 아이템 검색 */}
        <div className={styles.panel}>
          <p className={styles.panelLabel}>아이템 검색</p>
          <div className={styles.searchRow}>
            <input
              className={styles.searchInput}
              placeholder="아이템 이름 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
            />
            <Button onClick={handleSearch} disabled={searching} className="gap-2">
              {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            </Button>
          </div>

          {/* 필터 토글 */}
          <button
            type="button"
            className={styles.filterToggle}
            onClick={() => setFiltersOpen((v) => !v)}
          >
            검색 옵션
            {filtersOpen
              ? <ChevronUp className="h-3.5 w-3.5" />
              : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          {filtersOpen && (
            <div className={styles.filterGrid}>
              <div className={styles.filterField}>
                <label className={styles.filterLabel}>등급</label>
                <select
                  className={styles.filterInput}
                  value={filterRarity}
                  onChange={(e) => setFilterRarity(e.target.value)}
                >
                  <option value="">전체</option>
                  <option value="태초">태초</option>
                  <option value="에픽">에픽</option>
                  <option value="레전더리">레전더리</option>
                  <option value="유니크">유니크</option>
                  <option value="레어">레어</option>
                  <option value="언커먼">언커먼</option>
                  <option value="커먼">커먼</option>
                </select>
              </div>

              <div className={styles.filterField}>
                <label className={styles.filterLabel}>검색 타입</label>
                <select
                  className={styles.filterInput}
                  value={filterWordType}
                  onChange={(e) => setFilterWordType(e.target.value as '' | 'match' | 'front' | 'full')}
                >
                  <option value="full">전문 검색 (full)</option>
                  <option value="match">동일 단어 (match)</option>
                  <option value="front">앞 단어 검색 (front)</option>
                </select>
              </div>

              <div className={styles.filterField}>
                <label className={styles.filterLabel}>최소 레벨</label>
                <input
                  type="number"
                  className={styles.filterInput}
                  placeholder="0"
                  value={filterMinLevel}
                  onChange={(e) => setFilterMinLevel(e.target.value)}
                />
              </div>

              <div className={styles.filterField}>
                <label className={styles.filterLabel}>최대 레벨</label>
                <input
                  type="number"
                  className={styles.filterInput}
                  placeholder="110"
                  value={filterMaxLevel}
                  onChange={(e) => setFilterMaxLevel(e.target.value)}
                />
              </div>

              <div className={styles.filterField}>
                <label className={styles.filterLabel}>해시태그</label>
                <input
                  className={styles.filterInput}
                  placeholder="해시태그"
                  value={filterHashtag}
                  onChange={(e) => setFilterHashtag(e.target.value)}
                />
              </div>

              <div className={styles.filterField}>
                <label className={styles.filterLabel}>결과 수</label>
                <input
                  type="number"
                  className={styles.filterInput}
                  placeholder="30"
                  value={filterLimit}
                  onChange={(e) => setFilterLimit(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className={styles.itemList}>
            {searchResults.length === 0 && !searching && (
              <p className={styles.emptyState}>검색 결과가 없습니다.</p>
            )}
            {searchResults.map((item) => {
              const cat = detectRegistrableCategory(item.itemTypeId, item.itemTypeDetailId);
              const inQueue = batchQueue.some((q) => q.item?.itemId === item.itemId);
              return (
                <div
                  key={item.itemId}
                  className={styles.itemRow}
                  onClick={() => openDetail(item.itemId)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter') openDetail(item.itemId); }}
                >
                  <img
                    src={getItemImageUrl(item.itemId)}
                    alt={item.itemName}
                    className={styles.itemThumb}
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                  />
                  <div className={styles.itemInfo}>
                    <p className={styles.itemName} style={{ color: RARITY_COLOR[item.itemRarity] ?? 'inherit' }}>
                      {item.itemName}
                    </p>
                    <p className={styles.itemMeta}>
                      {item.itemRarity} · {item.itemTypeDetail}
                    </p>
                  </div>
                  {cat && <span className={styles.itemBadge}>{CATEGORY_LABELS[cat]}</span>}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); handleAddToBatch(item); }}
                    className="gap-1 text-xs"
                    disabled={inQueue}
                  >
                    <Plus className="h-3 w-3" /> {inQueue ? '추가됨' : '추가'}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 오른쪽: 등록된 기준 목록 */}
        <div className={styles.panel}>
          <p className={styles.panelLabel}>등록된 기준 목록</p>

          {/* 카테고리 필터 */}
          <div className={styles.categoryTabs}>
            <button
              type="button"
              className={`${styles.categoryTab} ${filterCategory === 'ALL' ? styles.categoryTabActive : ''}`}
              onClick={() => setFilterCategory('ALL')}
            >
              전체
            </button>
            {ALL_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className={`${styles.categoryTab} ${filterCategory === c ? styles.categoryTabActive : ''}`}
                onClick={() => setFilterCategory(c)}
              >
                {CATEGORY_LABELS[c]}
              </button>
            ))}
          </div>

          {/* 목록 */}
          <div className={styles.standardList}>
            {standardsLoading && (
              <div className={styles.emptyState}>
                <Loader2 className="h-5 w-5 animate-spin inline-block" />
              </div>
            )}
            {!standardsLoading && filteredStandards.length === 0 && (
              <p className={styles.emptyState}>등록된 기준이 없습니다.</p>
            )}
            {!standardsLoading && groupedStandards.map((group) => (
              <div key={group.key} className={styles.standardGroup}>
                <div className={styles.standardGroupHeader}>
                  <span className={styles.standardGroupLabel}>{group.label}</span>
                  <span className={styles.standardGroupCount}>{group.items.length}</span>
                </div>
                {group.items.map((s) => (
                  <div key={s.id} className={styles.standardRow}>
                    {s.itemId && (
                      <img
                        src={getItemImageUrl(s.itemId)}
                        alt={s.itemName}
                        className={styles.itemThumb}
                        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                      />
                    )}
                    <div className={styles.standardInfo}>
                      <p className={styles.standardName}>{s.itemName}</p>
                      <p className={styles.standardMeta}>
                        {s.slotName && `${s.slotName} · `}
                        {s.tier && (s.tierName ? `${s.tierName} · ` : `티어 ${s.tier} · `)}
                        {s.position !== 'ALL' && `${s.position} · `}
                        {s.itemRarity ?? ''}
                        {s.setItemName && ` · 세트: ${s.setItemName}`}
                        {s.obtains?.length > 0 && ` · ${s.obtains.map(o => `${o.obtainType}: ${o.obtainName}`).join(', ')}`}
                      </p>
                      {s.options && s.options.length > 0 && (
                        <p className={styles.standardMeta}>
                          {s.options.map((o) => `${o.name}: ${o.value}`).join(', ')}
                        </p>
                      )}
                    </div>
                    <span className={styles.standardBadge}>{CATEGORY_LABELS[s.category]}</span>
                    {s.itemId && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openDetail(s.itemId!)}
                        className="text-xs"
                        title="상세보기"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(s.id)}
                      className="text-[var(--color-accent-red)] hover:text-[var(--color-accent-red)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 아이템 상세 다이얼로그 */}
      <ItemDetailDialog
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        detail={detailData}
        loading={detailLoading}
        error={detailError}
      />
    </div>
  );
}
